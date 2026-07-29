import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@signos/auth';
import { prisma } from '@signos/database';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q');
    const type = searchParams.get('type');
    const location = searchParams.get('location');
    const remote = searchParams.get('remote') === 'true';
    const deafFriendly = searchParams.get('deafFriendly') === 'true';
    const signLanguage = searchParams.get('signLanguage');

    const where: any = {
      status: 'PUBLISHED',
    };

    if (q) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ];
    }

    if (type) {
      where.type = type;
    }

    if (location) {
      where.location = { contains: location, mode: 'insensitive' };
    }

    if (remote) {
      where.isRemote = true;
    }

    if (deafFriendly) {
      where.deafFriendly = true;
    }

    if (signLanguage) {
      where.signLanguage = { has: signLanguage };
    }

    const jobs = await prisma.job.findMany({
      where,
      include: {
        organization: {
          select: {
            name: true,
            logo: true,
          },
        },
        _count: {
          select: {
            applications: true,
          },
        },
      },
      orderBy: { publishedAt: 'desc' },
      take: 50,
    });

    // Calculate match score if user is logged in
    let jobsWithScore = jobs;
    if (session) {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { preferredLanguage: true, hearingStatus: true },
      });

      jobsWithScore = jobs.map((job) => {
        let matchScore = 70; // Base score

        // Increase if deaf friendly
        if (job.deafFriendly && user?.hearingStatus === 'DEAF') {
          matchScore += 20;
        }

        // Increase if matches preferred sign language
        if (user?.preferredLanguage && job.signLanguage.includes(user.preferredLanguage)) {
          matchScore += 10;
        }

        return {
          ...job,
          matchScore: Math.min(matchScore, 100),
        };
      });

      // Sort by match score
      jobsWithScore.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
    }

    return NextResponse.json({
      jobs: jobsWithScore.map((job) => ({
        id: job.id,
        title: job.title,
        organization: job.organization,
        type: job.type,
        location: job.location,
        isRemote: job.isRemote,
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        salaryCurrency: job.salaryCurrency,
        deafFriendly: job.deafFriendly,
        signLanguage: job.signLanguage,
        description: job.description,
        publishedAt: job.publishedAt,
        applicants: job._count.applications,
        matchScore: job.matchScore,
      })),
    });
  } catch (error: any) {
    console.error('Jobs API error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}