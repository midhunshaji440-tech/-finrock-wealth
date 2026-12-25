import { createWriteStream } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import type { ReadableStream as WebReadableStream } from 'node:stream/web';
import { pipeline } from 'node:stream/promises';
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';
import { probeDurationSec } from '../render/ffmpeg.js';

export type VoiceInfo = {
  voiceId: string;
  name: string;
  category?: string;
  description?: string;
};

export type SynthesisResult = {
  path: string;
  durationSec: number;
  bytes: number;
};

type ConvertRequest = Parameters<ElevenLabsClient['textToSpeech']['convert']>[1];

export class ElevenLabsAuthError extends Error {}

export function createElevenLabsClient(apiKey: string): ElevenLabsClient {
  return new ElevenLabsClient({ apiKey });
}

function statusOf(err: unknown): number | undefined {
  const maybe = err as { statusCode?: number; body?: unknown };
  return typeof maybe?.statusCode === 'number' ? maybe.statusCode : undefined;
}

async function withRetry<T>(label: string, fn: () => Promise<T>, attempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const status = statusOf(err);
      const retryable = status === undefined || status === 429 || status >= 500;
      if (!retryable || attempt === attempts) break;
      const delayMs = 800 * attempt * attempt;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      console.warn(`  retrying ${label} (attempt ${attempt + 1}/${attempts})…`);
    }
  }
  throw lastError;
}

/** Validates the API key and returns the account name / tier when available. */
export async function verifyApiKey(apiKey: string): Promise<string> {
  const client = createElevenLabsClient(apiKey);
  try {
    const user = await client.user.get();
    const name =
      (user as { first_name?: string }).first_name ??
      (user as { username?: string }).username ??
      'account';
    const tier = (user as { subscription?: { tier?: string } }).subscription?.tier;
    return tier ? `${name} (${tier})` : name;
  } catch (err) {
    const status = statusOf(err);
    if (status === 401) {
      throw new ElevenLabsAuthError(
        'ElevenLabs rejected the API key (401 Unauthorized). It may be revoked, mistyped, or from a different account.',
      );
    }
    if (status === 403) {
      throw new ElevenLabsAuthError(
        'ElevenLabs accepted the key but denied access (403). Check the key permissions in your ElevenLabs dashboard.',
      );
    }
    throw err;
  }
}

export async function listVoices(apiKey: string): Promise<VoiceInfo[]> {
  const client = createElevenLabsClient(apiKey);
  const response = await client.voices.getAll();
  return (response.voices ?? []).map((voice) => ({
    voiceId: voice.voiceId ?? '(unknown)',
    name: voice.name ?? voice.voiceId ?? '(unnamed voice)',
    category: voice.category,
    description: voice.description,
  }));
}

export type SynthesizeOptions = {
  apiKey: string;
  voiceId: string;
  modelId: string;
  outputFormat: string;
  text: string;
  outPath: string;
  /** 0..1, maps to ElevenLabs stability. */
  stability?: number;
};

/** Synthesizes narration to disk and returns its measured duration. */
export async function synthesizeSpeech(options: SynthesizeOptions): Promise<SynthesisResult> {
  const client = createElevenLabsClient(options.apiKey);
  await mkdir(path.dirname(options.outPath), { recursive: true });

  const stream = await withRetry('ElevenLabs text-to-speech', () =>
    client.textToSpeech.convert(options.voiceId, {
      text: options.text,
      modelId: options.modelId,
      outputFormat: options.outputFormat as ConvertRequest['outputFormat'],
      voiceSettings: {
        stability: options.stability ?? 0.5,
        similarityBoost: 0.75,
        style: 0,
        useSpeakerBoost: true,
      },
    }),
  );

  await pipeline(
    Readable.fromWeb(stream as unknown as WebReadableStream<Uint8Array>),
    createWriteStream(options.outPath),
  );

  const { size } = await import('node:fs/promises').then((fs) => fs.stat(options.outPath));
  if (size < 1024) {
    throw new Error(
      `ElevenLabs returned an unexpectedly small audio file (${size} bytes) for ${options.outPath}.`,
    );
  }

  const durationSec = await probeDurationSec(options.outPath);
  return { path: options.outPath, durationSec, bytes: size };
}
