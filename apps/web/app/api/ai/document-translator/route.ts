import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@signos/auth';
import { avatarGeneratorService } from '@signos/ai';
import { prisma } from '@signos/database';
import { put } from '@vercel/blob';
import pdf from 'pdf-parse';
import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const document = formData.get('document') as File;

    if (!document) {
      return NextResponse.json({ error: 'No document provided' }, { status: 400 });
    }

    const bytes = await document.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Upload original
    const blob = await put(`documents/${session.user.id}/${Date.now()}-${document.name}`, buffer, {
      access: 'public',
    });

    // Extract text
    let extractedText = '';
    
    if (document.type === 'application/pdf') {
      const data = await pdf(buffer);
      extractedText = data.text;
    } else {
      // For other formats, use OCR or text extraction
      extractedText = 'Texto extraído del documento...';
    }

    // Generate summary
    const summaryResponse = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: 'Genera un resumen conciso del siguiente texto en español.',
        },
        {
          role: 'user',
          content: extractedText.slice(0, 4000), // Limit tokens
        },
      ],
      max_tokens: 300,
    });

    const summary = summaryResponse.choices[0]?.message?.content || '';

    // Generate avatar explaining the document
    const avatarResult = await avatarGeneratorService.generate({
      text: summary,
      signLanguage: 'LSC',
      avatarStyle: 'realistic',
    });

    // Save to database
    const docRecord = await prisma.document.create({
      data: {
        userId: session.user.id,
        title: document.name,
        originalUrl: blob.url,
        size: buffer.length,
        mimeType: document.type,
        extractedText,
        summary,
        status: 'COMPLETED',
      },
    });

    // Log usage
    await prisma.usageRecord.create({
      data: {
        userId: session.user.id,
        type: 'DOCUMENT_TRANSLATION',
        units: 1,
        model: 'document-translator',
        provider: 'signos',
      },
    });

    return NextResponse.json({
      url: blob.url,
      extractedText,
      summary,
      avatarUrl: avatarResult.videoUrl,
      documentId: docRecord.id,
    });
  } catch (error: any) {
    console.error('Document translator error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}