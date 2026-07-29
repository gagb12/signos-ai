import OpenAI from 'openai';
import { createClient } from '@deepgram/sdk';
import Anthropic from '@anthropic-ai/sdk';

export interface SpeechToTextOptions {
  audioUrl?: string;
  audioBuffer?: Buffer;
  language?: string;
  model?: 'whisper' | 'deepgram' | 'google';
}

export interface SpeechToTextResult {
  text: string;
  confidence: number;
  language: string;
  duration: number;
  words?: Array<{
    word: string;
    start: number;
    end: number;
    confidence: number;
  }>;
}

export class SpeechToTextService {
  private openai: OpenAI;
  private deepgram: ReturnType<typeof createClient>;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    this.deepgram = createClient(process.env.DEEPGRAM_API_KEY!);
  }

  async transcribe(
    options: SpeechToTextOptions
  ): Promise<SpeechToTextResult> {
    const { model = 'whisper', language = 'es' } = options;

    switch (model) {
      case 'whisper':
        return this.transcribeWithWhisper(options);
      case 'deepgram':
        return this.transcribeWithDeepgram(options);
      default:
        return this.transcribeWithWhisper(options);
    }
  }

  private async transcribeWithWhisper(
    options: SpeechToTextOptions
  ): Promise<SpeechToTextResult> {
    const startTime = Date.now();

    let audioFile: File;

    if (options.audioBuffer) {
      audioFile = new File([options.audioBuffer], 'audio.mp3', {
        type: 'audio/mp3',
      });
    } else if (options.audioUrl) {
      const response = await fetch(options.audioUrl);
      const blob = await response.blob();
      audioFile = new File([blob], 'audio.mp3', { type: 'audio/mp3' });
    } else {
      throw new Error('Se requiere audioUrl o audioBuffer');
    }

    const response = await this.openai.audio.transcriptions.create({
      file: audioFile,
      model: 'whisper-1',
      language: options.language,
      response_format: 'verbose_json',
      timestamp_granularities: ['word'],
    });

    const duration = (Date.now() - startTime) / 1000;

    return {
      text: response.text,
      confidence: 0.95, // Whisper no provee confidence score directo
      language: response.language || options.language || 'es',
      duration,
      words: response.words?.map((w: any) => ({
        word: w.word,
        start: w.start,
        end: w.end,
        confidence: 0.95,
      })),
    };
  }

  private async transcribeWithDeepgram(
    options: SpeechToTextOptions
  ): Promise<SpeechToTextResult> {
    const startTime = Date.now();

    let audioSource: any;

    if (options.audioUrl) {
      audioSource = { url: options.audioUrl };
    } else if (options.audioBuffer) {
      audioSource = options.audioBuffer;
    } else {
      throw new Error('Se requiere audioUrl o audioBuffer');
    }

    const { result, error } = await this.deepgram.listen.prerecorded.transcribeUrl(
      audioSource,
      {
        model: 'nova-2',
        language: options.language || 'es',
        smart_format: true,
        punctuate: true,
        diarize: true,
      }
    );

    if (error) throw error;

    const duration = (Date.now() - startTime) / 1000;
    const channel = result.results?.channels[0];
    const alternative = channel?.alternatives[0];

    return {
      text: alternative?.transcript || '',
      confidence: alternative?.confidence || 0,
      language: result.results?.channels[0].detected_language || 'es',
      duration,
      words: alternative?.words?.map((w) => ({
        word: w.word,
        start: w.start,
        end: w.end,
        confidence: w.confidence,
      })),
    };
  }
}

export const speechToTextService = new SpeechToTextService();