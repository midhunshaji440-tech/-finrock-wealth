import 'dotenv/config';
import { z } from 'zod';

const EnvSchema = z.object({
  ELEVENLABS_API_KEY: z
    .string()
    .min(1, 'ELEVENLABS_API_KEY is missing. Add it to .env (see .env.example).'),
  ELEVENLABS_VOICE_ID: z.string().default('JBFqnCBsd6RMkjVDRZzb'),
  ELEVENLABS_MODEL_ID: z.string().default('eleven_multilingual_v2'),
  ELEVENLABS_OUTPUT_FORMAT: z.string().default('mp3_44100_128'),

  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default('gpt-4o-mini'),

  VISUAL_PROVIDER: z.string().default('local'),
  OPENAI_IMAGE_MODEL: z.string().default('gpt-image-1'),
  RUNWAY_API_KEY: z.string().optional(),
  REPLICATE_API_TOKEN: z.string().optional(),

  VIDEO_WIDTH: z.coerce.number().int().positive().default(1920),
  VIDEO_HEIGHT: z.coerce.number().int().positive().default(1080),
  VIDEO_FPS: z.coerce.number().int().positive().default(30),
  BURN_CAPTIONS: z
    .enum(['true', 'false'])
    .default('true')
    .transform((v) => v === 'true'),
});

export type Config = {
  elevenlabs: {
    apiKey: string;
    voiceId: string;
    modelId: string;
    outputFormat: string;
  };
  script: {
    openaiApiKey?: string;
    model: string;
  };
  visuals: {
    provider: string;
    openaiImageModel: string;
    runwayKey?: string;
    replicateToken?: string;
  };
  video: {
    width: number;
    height: number;
    fps: number;
    burnCaptions: boolean;
  };
};

export class ConfigError extends Error {}

/** Loads and validates configuration from the environment / .env. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = EnvSchema.safeParse(env);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new ConfigError(`Invalid configuration:\n${details}`);
  }

  const v = parsed.data;
  return {
    elevenlabs: {
      apiKey: v.ELEVENLABS_API_KEY,
      voiceId: v.ELEVENLABS_VOICE_ID,
      modelId: v.ELEVENLABS_MODEL_ID,
      outputFormat: v.ELEVENLABS_OUTPUT_FORMAT,
    },
    script: {
      openaiApiKey: v.OPENAI_API_KEY || undefined,
      model: v.OPENAI_MODEL,
    },
    visuals: {
      provider: v.VISUAL_PROVIDER,
      openaiImageModel: v.OPENAI_IMAGE_MODEL,
      runwayKey: v.RUNWAY_API_KEY || undefined,
      replicateToken: v.REPLICATE_API_TOKEN || undefined,
    },
    video: {
      width: v.VIDEO_WIDTH,
      height: v.VIDEO_HEIGHT,
      fps: v.VIDEO_FPS,
      burnCaptions: v.BURN_CAPTIONS,
    },
  };
}

/** Shows enough of a secret to recognize it without leaking it. */
export function maskKey(key: string | undefined): string {
  if (!key) return '(not set)';
  if (key.length <= 8) return '****';
  return `${key.slice(0, 5)}…${key.slice(-4)} (${key.length} chars)`;
}
