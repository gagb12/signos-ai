import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@signos/auth';
import OpenAI from 'openai';
import { prisma } from '@signos/database';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_PROMPT = `Eres un asistente de IA especializado en accesibilidad, discapacidad auditiva y lengua de señas. Tu conocimiento incluye:

- Lenguas de señas: LSC (Colombia), LSM (México), LIBRAS (Brasil), ASL (USA), entre otras
- Normativas de accesibilidad: WCAG, ADA, legislación latinoamericana
- Tecnologías de asistencia para personas sordas
- Mejores prácticas de comunicación inclusiva
- Educación y cultura sorda

Responde de manera clara, empática y técnicamente precisa. Si no sabes algo, admítelo. Siempre proporciona fuentes cuando sea posible.`;

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Invalid messages' }, { status: 400 });
    }

    // Call OpenAI
    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...messages,
      ],
      temperature: 0.7,
      max_tokens: 1000,
    });

    const responseMessage = completion.choices[0]?.message?.content || '';

    // Log usage
    await prisma.usageRecord.create({
      data: {
        userId: session.user.id,
        type: 'AI_CHAT',
        units: 1,
        tokens: completion.usage?.total_tokens || 0,
        model: 'gpt-4-turbo',
        provider: 'openai',
        cost: ((completion.usage?.total_tokens || 0) * 0.00003).toFixed(4),
        metadata: {
          promptTokens: completion.usage?.prompt_tokens,
          completionTokens: completion.usage?.completion_tokens,
        },
      },
    });

    return NextResponse.json({
      message: responseMessage,
      usage: completion.usage,
    });
  } catch (error: any) {
    console.error('AI chat error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}