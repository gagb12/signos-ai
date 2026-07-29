import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@signos/auth';
import { textToSpeechService } from '@signos/ai';
import { prisma } from '@signos/database';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { text, voice, speed } = await req.json();

    if (!text) {
      return NextResponse.json({ error: 'No text provided' }, { status: 400 });
    }

    // Generate speech
    const result = await textToSpeechService.synthesize({
      text,
      voice,
      speed,
      model: 'openai',
    });

    // Log usage
    await prisma.usageRecord.create({
      data: {
        userId: session.user.id,
        type: 'TEXT_TO_SPEECH',
        units: 1,
        tokens: text.split(' ').length,
        model: 'tts-1-hd',
        provider: 'openai',
        metadata: {
          voice,
          speed,
          duration: result.duration,
        },
      },
    });

    // Return audio file
    return new NextResponse(result.audioBuffer, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': result.size.toString(),
      },
    });
  } catch (error: any) {
    console.error('Text to speech error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}