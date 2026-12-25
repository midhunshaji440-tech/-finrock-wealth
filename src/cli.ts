#!/usr/bin/env node
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Command, InvalidArgumentError } from 'commander';
import { ConfigError, loadConfig, type Config } from './config.js';
import { runDoctor, runElevenLabsSmokeTest } from './doctor.js';
import { dim, error, formatDuration, info, success } from './logger.js';
import { runPipeline } from './pipeline.js';
import { listVoices, synthesizeSpeech, verifyApiKey } from './providers/elevenlabs.js';
import { writeScript } from './script/index.js';
import { slugify } from './util/text.js';

const VERSION = '0.1.0';

function positiveInt(value: string): number {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 3 || parsed > 8) {
    throw new InvalidArgumentError('Scene count must be an integer between 3 and 8.');
  }
  return parsed;
}

function configOrThrow(offline = false): Config {
  try {
    return loadConfig();
  } catch (err) {
    if (err instanceof ConfigError) {
      if (offline) throw err;
      error(err.message);
      info(dim('Tip: copy .env.example to .env and fill in ELEVENLABS_API_KEY.'));
      process.exit(1);
    }
    throw err;
  }
}

const program = new Command();

program
  .name('whatif')
  .description('Turn a "What if ..." question into a narrated animated short.')
  .version(VERSION, '-v, --version')
  .showHelpAfterError();

program
  .command('run')
  .description('Render a full video: script -> narration -> visuals -> mp4')
  .argument('<prompt...>', 'the question, e.g. "what if the ocean was made of glass"')
  .option('-n, --scenes <count>', 'number of scenes (3-8)', positiveInt, 5)
  .option('-w, --writer <kind>', 'script writer: auto | llm | template', 'auto')
  .option('-p, --provider <name>', 'visual provider: local | openai')
  .option('--voice <id>', 'ElevenLabs voice id (overrides .env)')
  .option('--no-captions', 'do not burn captions into the video')
  .addHelpText(
    'after',
    `\nExamples:\n  $ whatif run "what if the moon disappeared for one night"\n  $ whatif run --scenes 6 --provider openai "what if gravity doubled"`,
  )
  .action(async (promptParts: string[], opts: Record<string, unknown>) => {
    const config = configOrThrow();
    const writer = String(opts.writer ?? 'auto');
    if (!['auto', 'llm', 'template'].includes(writer)) {
      throw new Error(`Unknown writer "${writer}". Use auto, llm or template.`);
    }

    const manifest = await runPipeline(
      {
        prompt: promptParts.join(' '),
        sceneCount: opts.scenes as number,
        writer: writer as 'auto' | 'llm' | 'template',
        provider: opts.provider as string | undefined,
        voiceId: opts.voice as string | undefined,
        captions: opts.captions as boolean,
      },
      config,
    );

    info(`manifest: output/${path.basename(manifest.videoPath, '.mp4')}.json`);
  });

program
  .command('script')
  .description('Only write the script (no audio, no video)')
  .argument('<prompt...>', 'the question')
  .option('-n, --scenes <count>', 'number of scenes (3-8)', positiveInt, 5)
  .option('-w, --writer <kind>', 'script writer: auto | llm | template', 'auto')
  .option('-o, --out <file>', 'write the script JSON to a file instead of stdout')
  .action(async (promptParts: string[], opts: Record<string, unknown>) => {
    const config = configOrThrow();
    const script = await writeScript({
      prompt: promptParts.join(' '),
      sceneCount: opts.scenes as number,
      writer: String(opts.writer ?? 'auto') as 'auto' | 'llm' | 'template',
      config,
    });

    const json = JSON.stringify(script, null, 2);
    if (opts.out) {
      const outPath = path.resolve(String(opts.out));
      await mkdir(path.dirname(outPath), { recursive: true });
      await writeFile(outPath, json, 'utf8');
      success(`Script written to ${outPath}`);
    } else {
      console.log(json);
    }
  });

program
  .command('voice')
  .description('Synthesize arbitrary text with ElevenLabs (quick check)')
  .argument('<text...>', 'text to speak')
  .option('--voice <id>', 'voice id (overrides .env)')
  .option('-o, --out <file>', 'output path', 'output/voice-preview.mp3')
  .action(async (textParts: string[], opts: Record<string, unknown>) => {
    const config = configOrThrow();
    const outPath = path.resolve(String(opts.out));
    const result = await synthesizeSpeech({
      apiKey: config.elevenlabs.apiKey,
      voiceId: (opts.voice as string | undefined) ?? config.elevenlabs.voiceId,
      modelId: config.elevenlabs.modelId,
      outputFormat: config.elevenlabs.outputFormat,
      text: textParts.join(' '),
      outPath,
    });
    success(`${outPath} ${dim(`· ${formatDuration(result.durationSec)}`)}`);
  });

program
  .command('voices')
  .description('List the voices available on your ElevenLabs account')
  .action(async () => {
    const config = configOrThrow();
    const who = await verifyApiKey(config.elevenlabs.apiKey);
    info(dim(`account: ${who}`));
    const voices = await listVoices(config.elevenlabs.apiKey);
    for (const voice of voices) {
      const marker = voice.voiceId === config.elevenlabs.voiceId ? '*' : ' ';
      console.log(`${marker} ${voice.voiceId}  ${voice.name}${voice.category ? dim(` (${voice.category})`) : ''}`);
    }
    info(dim('* = configured ELEVENLABS_VOICE_ID'));
  });

program
  .command('doctor')
  .description('Check environment, dependencies, and API access')
  .option('--offline', 'skip network checks')
  .action(async (opts: Record<string, unknown>) => {
    const ok = await runDoctor({ offline: Boolean(opts.offline) });
    process.exitCode = ok ? 0 : 1;
  });

program
  .command('smoke')
  .description('Verify the ElevenLabs key end to end (key, voices, synthesis)')
  .action(async () => {
    const config = configOrThrow();
    const ok = await runElevenLabsSmokeTest(config);
    process.exitCode = ok ? 0 : 1;
  });

program.action(() => {
  program.help();
});

program.parseAsync(process.argv).catch((err: unknown) => {
  error((err as Error).message ?? String(err));
  process.exitCode = 1;
});

export { slugify };
