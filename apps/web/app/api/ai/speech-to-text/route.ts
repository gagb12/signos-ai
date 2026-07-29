import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@signos/auth';
import { speechToTextService } from '@signos/ai';
import { prisma } from '@signos/database';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const audio = formData.get('audio') as File;
    const language = formData.get('language') as string;

    if (!audio) {
      return NextResponse.json({ error: 'No audio provided' }, { status: 400 });
    }

    // Convert File to Buffer
    const bytes = await audio.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Process with AI
    const result = await speechToTextService.transcribe({
      audioBuffer: buffer,
      language,
      model: 'whisper',
    });

    // Log usage
    await prisma.usageRecord.create({
      data: {
        userId: session.user.id,
        type: 'SPEECH_TO_TEXT',
        units: 1,
        tokens: result.text.split(' ').length,
        model: 'whisper-1',
        provider: 'openai',
        metadata: {
          language,
          duration: result.duration,
          confidence: result.confidence,
        },
      },
    });

    return NextResponse.json({
      text: result.text,
      confidence: result.confidence,
      language: result.language,
      duration: result.duration,
      words: result.words,
    });
  } catch (error: any) {
    console.error('Speech to text error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}