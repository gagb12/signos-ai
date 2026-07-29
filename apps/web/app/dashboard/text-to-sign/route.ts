import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@signos/auth';
import { avatarGeneratorService } from '@signos/ai';
import { prisma } from '@signos/database';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { text, signLanguage, avatarStyle, gender } = await req.json();

    if (!text) {
      return NextResponse.json({ error: 'No text provided' }, { status: 400 });
    }

    // Generate avatar video
    const result = await avatarGeneratorService.generate({
      text,
      signLanguage,
      avatarStyle,
      gender,
    });

    // Log usage
    await prisma.usageRecord.create({
      data: {
        userId: session.user.id,
        type: 'TEXT_TO_SIGN',
        units: 1,
        model: 'avatar-3d',
        provider: 'signos',
        metadata: {
          signLanguage,
          avatarStyle,
          gender,
          frames: result.frames,
        },
      },
    });

    return NextResponse.json({
      videoUrl: result.videoUrl,
      duration: result.duration,
      frames: result.frames,
      size: result.size,
    });
  } catch (error: any) {
    console.error('Text to sign error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}