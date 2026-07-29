import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@signos/auth';
import { signLanguageDetectionService } from '@signos/ai';
import { prisma } from '@signos/database';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const video = formData.get('video') as File;
    const signLanguage = formData.get('signLanguage') as string;

    if (!video) {
      return NextResponse.json({ error: 'No video provided' }, { status: 400 });
    }

    // Convert File to Buffer
    const bytes = await video.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Process with AI (extract frames and analyze)
    const result = await signLanguageDetectionService.detect({
      videoBuffer: buffer,
      signLanguage: signLanguage as any,
      model: 'gpt-4-vision',
    });

    // Log usage
    await prisma.usageRecord.create({
      data: {
        userId: session.user.id,
        type: 'SIGN_TO_TEXT',
        units: 1,
        model: 'gpt-4-vision',
        provider: 'openai',
        metadata: {
          signLanguage,
          confidence: result.confidence,
          duration: result.duration,
        },
      },
    });

    return NextResponse.json({
      text: result.text,
      confidence: result.confidence,
      signs: result.signs,
      duration: result.duration,
    });
  } catch (error: any) {
    console.error('Sign to text error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}