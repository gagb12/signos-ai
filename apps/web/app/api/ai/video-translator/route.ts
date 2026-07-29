import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@signos/auth';
import { speechToTextService, avatarGeneratorService } from '@signos/ai';
import { prisma } from '@signos/database';
import { put } from '@vercel/blob';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const video = formData.get('video') as File;
    const sourceLanguage = formData.get('sourceLanguage') as string;
    const targetLanguage = formData.get('targetLanguage') as string;

    if (!video) {
      return NextResponse.json({ error: 'No video provided' }, { status: 400 });
    }

    // Convert to buffer
    const bytes = await video.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // 1. Upload to storage
    const videoBlob = await put(`videos/${session.user.id}/${Date.now()}.mp4`, buffer, {
      access: 'public',
    });

    // 2. Extract audio and transcribe
    const transcription = await speechToTextService.transcribe({
      audioBuffer: buffer, // In real scenario, extract audio from video first
      language: sourceLanguage === 'auto' ? undefined : sourceLanguage,
    });

    // 3. Generate avatar video
    const avatarResult = await avatarGeneratorService.generate({
      text: transcription.text,
      signLanguage: targetLanguage as any,
      avatarStyle: 'realistic',
      gender: 'neutral',
    });

    // 4. Create video record
    const videoRecord = await prisma.video.create({
      data: {
        userId: session.user.id,
        title: video.name,
        originalUrl: videoBlob.url,
        processedUrl: videoBlob.url,
        avatarUrl: avatarResult.videoUrl,
        status: 'COMPLETED',
        sourceLanguage,
        targetLanguage,
        transcription: transcription.text,
        duration: Math.ceil(transcription.duration),
        size: buffer.length,
      },
    });

    // Log usage
    await prisma.usageRecord.create({
      data: {
        userId: session.user.id,
        type: 'VIDEO_TRANSLATION',
        units: 1,
        model: 'video-translator',
        provider: 'signos',
        metadata: {
          sourceLanguage,
          targetLanguage,
          duration: transcription.duration,
        },
      },
    });

    return NextResponse.json({
      transcription: transcription.text,
      subtitledVideoUrl: videoBlob.url,
      avatarVideoUrl: avatarResult.videoUrl,
      videoId: videoRecord.id,
    });
  } catch (error: any) {
    console.error('Video translator error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}