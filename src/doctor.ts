import { existsSync } from 'node:fs';
import { access, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { ConfigError, loadConfig, maskKey, type Config } from './config.js';
import { dim, error, green, info, red, success, warn, yellow } from './logger.js';
import { listVoices, verifyApiKey } from './providers/elevenlabs.js';
import { listVisualProviders } from './providers/visuals/index.js';
import { ffmpegVersion, ffprobeVersion } from './render/ffmpeg.js';

export type DoctorOptions = {
  /** Skip network calls (useful offline / in CI). */
  offline?: boolean;
};

export async function runDoctor(options: DoctorOptions = {}): Promise<boolean> {
  let failures = 0;

  const line = (ok: boolean | 'warn', label: string, detail = ''): void => {
    const mark = ok === true ? green('✔') : ok === 'warn' ? yellow('!') : red('✖');
    console.log(`  ${mark} ${label.padEnd(22)} ${dim(detail)}`);
    if (ok === false) failures++;
  };

  console.log(`\n${dim('environment')}`);
  const nodeMajor = Number.parseInt(process.version.replace(/^v/, '').split('.')[0] ?? '0', 10);
  line(nodeMajor >= 20, 'node', process.version);

  try {
    line(true, 'ffmpeg', await ffmpegVersion());
  } catch (err) {
    line(false, 'ffmpeg', (err as Error).message);
  }

  try {
    line(true, 'ffprobe', await ffprobeVersion());
  } catch (err) {
    line(false, 'ffprobe', (err as Error).message);
  }

  const envPath = path.resolve('.env');
  line(existsSync(envPath) ? true : 'warn', '.env', existsSync(envPath) ? envPath : 'missing — copy .env.example');

  console.log(`\n${dim('configuration')}`);

  let config: Config | undefined;
  try {
    config = loadConfig();
    line(true, 'config', 'valid');
  } catch (err) {
    if (err instanceof ConfigError) {
      line(false, 'config', 'invalid');
      console.log(err.message);
    } else {
      line(false, 'config', (err as Error).message);
    }
  }

  if (config) {
    line(config.elevenlabs.apiKey.startsWith('sk_') ? true : 'warn', 'elevenlabs key', maskKey(config.elevenlabs.apiKey));
    line(true, 'voice id', config.elevenlabs.voiceId);
    line(true, 'tts model', config.elevenlabs.modelId);
    line(
      listVisualProviders().includes(config.visuals.provider) ? true : false,
      'visual provider',
      config.visuals.provider,
    );
    line(
      config.script.openaiApiKey ? true : 'warn',
      'openai (script)',
      config.script.openaiApiKey ? maskKey(config.script.openaiApiKey) : 'not set — template writer',
    );
    line(
      config.script.openaiApiKey ? true : 'warn',
      'openai (visuals)',
      config.visuals.provider === 'openai'
        ? config.script.openaiApiKey
          ? 'ready'
          : 'VISUAL_PROVIDER=openai needs OPENAI_API_KEY'
        : 'not used',
    );
    line(true, 'video', `${config.video.width}x${config.video.height} @ ${config.video.fps}fps`);

    try {
      await mkdir(path.resolve('build'), { recursive: true });
      await access(path.resolve('build'));
      line(true, 'build folder', path.resolve('build'));
    } catch (err) {
      line(false, 'build folder', (err as Error).message);
    }

    const canCheck = !options.offline;

    console.log(`\n${dim('elevenlabs api')}`);
    if (!canCheck) {
      line('warn', 'key check', 'skipped (--offline)');
    } else {
      try {
        const who = await verifyApiKey(config.elevenlabs.apiKey);
        line(true, 'key accepted', who);
        const voices = await listVoices(config.elevenlabs.apiKey);
        const match = voices.find((voice) => voice.voiceId === config.elevenlabs.voiceId);
        line(match ? true : 'warn', 'voice available', match ? `${match.name}` : `${voices.length} voices, configured id not found`);
      } catch (err) {
        line(false, 'key', (err as Error).message);
      }
    }
  }

  console.log('');
  if (failures > 0) {
    error(`${failures} check(s) failed.`);
    return false;
  }
  success('All required checks passed.');
  if (!options.offline) {
    info(dim('Run `npm run dev -- run "what if ..."` to render a video.'));
  }
  return true;
}

/** Shared by the CLI and `npm run smoke:elevenlabs`. */
export async function runElevenLabsSmokeTest(config: Config): Promise<boolean> {
  console.log(`\n${dim('elevenlabs smoke test')}`);
  console.log(`  key:   ${maskKey(config.elevenlabs.apiKey)}`);
  console.log(`  voice: ${config.elevenlabs.voiceId}`);
  console.log(`  model: ${config.elevenlabs.modelId}`);

  try {
    const who = await verifyApiKey(config.elevenlabs.apiKey);
    success(`API key accepted — ${who}`);
  } catch (err) {
    error((err as Error).message);
    warn('Nothing else can work until ElevenLabs accepts this key.');
    return false;
  }

  try {
    const voices = await listVoices(config.elevenlabs.apiKey);
    info(`${voices.length} voices on this account`);
    for (const voice of voices.slice(0, 5)) {
      console.log(`   ${dim('·')} ${voice.voiceId}  ${voice.name}${voice.category ? dim(` (${voice.category})`) : ''}`);
    }
    if (!voices.some((voice) => voice.voiceId === config.elevenlabs.voiceId)) {
      warn(`Configured ELEVENLABS_VOICE_ID (${config.elevenlabs.voiceId}) is not in the list; synthesis may fail.`);
    }
  } catch (err) {
    warn(`Could not list voices: ${(err as Error).message}`);
  }

  const { synthesizeSpeech } = await import('./providers/elevenlabs.js');
  const outPath = path.resolve('output', 'smoke-elevenlabs.mp3');
  await mkdir(path.dirname(outPath), { recursive: true });

  try {
    const result = await synthesizeSpeech({
      apiKey: config.elevenlabs.apiKey,
      voiceId: config.elevenlabs.voiceId,
      modelId: config.elevenlabs.modelId,
      outputFormat: config.elevenlabs.outputFormat,
      text: 'What if the ocean was made of glass? On the first morning, almost nothing looks different.',
      outPath,
    });
    success(`Synthesized ${(result.bytes / 1024).toFixed(0)} KB, ${result.durationSec.toFixed(1)}s`);
    info(dim(outPath));
    return true;
  } catch (err) {
    error(`Synthesis failed: ${(err as Error).message}`);
    return false;
  }
}
