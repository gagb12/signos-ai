import OpenAI from 'openai';
import ElevenLabs from 'elevenlabs-node';

export interface TextToSpeechOptions {
  text: string;
  voice?: string;
  language?: string;
  model?: 'openai' | 'elevenlabs';
  speed?: number;
}

export interface TextToSpeechResult {
  audioUrl: string;
  audioBuffer: Buffer;
  duration: number;
  size: number;
}

export class TextToSpeechService {
  private openai: OpenAI;
  private elevenlabs: any;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    this.elevenlabs = new ElevenLabs({
      apiKey: process.env.ELEVENLABS_API_KEY,
    });
  }

  async synthesize(
    options: TextToSpeechOptions
  ): Promise<TextToSpeechResult> {
    const { model = 'openai' } = options;

    switch (model) {
      case 'elevenlabs':
        return this.synthesizeWithElevenLabs(options);
      default:
        return this.synthesizeWithOpenAI(options);
    }
  }

  private async synthesizeWithOpenAI(
    options: TextToSpeechOptions
  ): Promise<TextToSpeechResult> {
    const startTime = Date.now();

    const response = await this.openai.audio.speech.create({
      model: 'tts-1-hd',
      voice: (options.voice as any) || 'alloy',
      input: options.text,
      speed: options.speed || 1.0,
    });

    const audioBuffer = Buffer.from(await response.arrayBuffer());
    const duration = (Date.now() - startTime) / 1000;

    // Upload to storage
    const audioUrl = await this.uploadAudio(audioBuffer);

    return {
      audioUrl,
      audioBuffer,
      duration,
      size: audioBuffer.length,
    };
  }

  private async synthesizeWithElevenLabs(
    options: TextToSpeechOptions
  ): Promise<TextToSpeechResult> {
    const startTime = Date.now();

    const audio = await this.elevenlabs.textToSpeech({
      voiceId: options.voice || 'EXAVITQu4vr4xnSDxMaL',
      text: options.text,
      modelId: 'eleven_multilingual_v2',
    });

    const audioBuffer = Buffer.from(audio);
    const duration = (Date.now() - startTime) / 1000;

    const audioUrl = await this.uploadAudio(audioBuffer);

    return {
      audioUrl,
      audioBuffer,
      duration,
      size: audioBuffer.length,
    };
  }

  private async uploadAudio(buffer: Buffer): Promise<string> {
    // Implementar upload a S3/R2/etc
    // Por ahora retornamos un URL temporal
    return `https://storage.signos.ai/audio/${Date.now()}.mp3`;
  }
}

export const textToSpeechService = new TextToSpeechService();