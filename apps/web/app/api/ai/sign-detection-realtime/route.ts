import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@signos/auth';
import { signLanguageDetectionService } from '@signos/ai';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { frame, signLanguage } = await req.json();

    if (!frame) {
      return NextResponse.json({ error: 'No frame provided' }, { status: 400 });
    }

    // Convert base64 to buffer
    const base64Data = frame.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');

    // Quick detection for real-time (lower quality but faster)
    const result = await signLanguageDetectionService.detect({
      imageBuffer: buffer,
      signLanguage: signLanguage as any,
      model: 'gpt-4-vision',
    });

    return NextResponse.json({
      text: result.text,
      confidence: result.confidence,
    });
  } catch (error: any) {
    console.error('Real-time detection error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}