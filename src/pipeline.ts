import { mkdir, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import type { Config } from './config.js';
import { bold, cyan, dim, formatDuration, info, step, success } from './logger.js';
import { synthesizeSpeech } from './providers/elevenlabs.js';
import { createVisualProvider } from './providers/visuals/index.js';
import { concatClips, probeDurationSec, renderSceneClip } from './render/ffmpeg.js';
import { writeScript, type ScriptWriterName } from './script/index.js';
import type { RenderManifest, RenderedScene } from './types.js';
import { slugify } from './util/text.js';

export type RunOptions = {
  prompt: string;
  sceneCount?: number;
  writer?: ScriptWriterName;
  /** Overrides VISUAL_PROVIDER for this run. */
  provider?: string;
  voiceId?: string;
  captions?: boolean;
  /** Root folder for intermediate assets (default: ./build). */
  buildRoot?: string;
  /** Root folder for finished videos (default: ./output). */
  outputRoot?: string;
};

function timestamp(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
    '-',
    pad(date.getHours()),
    pad(date.getMinutes()),
    pad(date.getSeconds()),
  ].join('');
}

async function exists(filePath: string): Promise<boolean> {
  try {
    await stat(filePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Full pipeline: script -> narration -> visuals -> per-scene clips -> final video.
 * Intermediate assets stay in ./build so failures are debuggable.
 */
export async function runPipeline(options: RunOptions, config: Config): Promise<RenderManifest> {
  const prompt = options.prompt.trim();
  if (prompt.length < 8) {
    throw new Error('Give me a fuller "what if" question (at least 8 characters).');
  }

  const providerName = (options.provider ?? config.visuals.provider).toLowerCase();
  const provider = createVisualProvider(providerName, config);

  const slug = slugify(prompt.replace(/^what\s+if\s+/i, ''));
  const runId = `${slug}-${timestamp()}`;
  const buildDir = path.resolve(options.buildRoot ?? 'build', runId);
  const outputDir = path.resolve(options.outputRoot ?? 'output');
  const audioDir = path.join(buildDir, 'audio');
  const visualDir = path.join(buildDir, 'visuals');
  const clipDir = path.join(buildDir, 'clips');

  await Promise.all(
    [buildDir, audioDir, visualDir, clipDir, outputDir].map((dir) => mkdir(dir, { recursive: true })),
  );

  const totalSteps = 2; // script + final render (per-scene work is logged separately)
  let stepIndex = 0;
  const nextStep = () => `${++stepIndex}/${totalSteps}`;

  console.log(`\n${bold(cyan('What-if animation'))} ${dim(`· ${prompt}`)}`);
  console.log(`${dim('workspace:')} ${buildDir}\n`);

  step(nextStep(), 'Writing the script…');
  const script = await writeScript({
    prompt,
    sceneCount: options.sceneCount ?? 5,
    writer: options.writer,
    config,
  });
  await writeFile(path.join(buildDir, 'script.json'), JSON.stringify(script, null, 2), 'utf8');
  info(`${bold(script.title)} — ${script.scenes.length} scenes`);

  const rendered: RenderedScene[] = [];
  const voiceId = options.voiceId ?? config.elevenlabs.voiceId;
  const burnCaptions = options.captions ?? config.video.burnCaptions;

  for (const [index, scene] of script.scenes.entries()) {
    const label = `Scene ${index + 1}/${script.scenes.length}`;
    const stem = `scene-${String(index + 1).padStart(2, '0')}`;
    console.log('');
    step(label, `narrating ${dim(`(${scene.narration.split(/\s+/).length} words)`)}…`);

    const audioPath = path.join(audioDir, `${stem}.mp3`);
    const audio = await synthesizeSpeech({
      apiKey: config.elevenlabs.apiKey,
      voiceId,
      modelId: config.elevenlabs.modelId,
      outputFormat: config.elevenlabs.outputFormat,
      text: scene.narration,
      outPath: audioPath,
    });

    const durationSec = Math.max(2.6, audio.durationSec + 0.55);

    step(label, `generating visual via ${bold(provider.name)}…`);
    const visual = await provider.generate({
      scene,
      width: config.video.width,
      height: config.video.height,
      durationSec,
      outputDir: visualDir,
      fileStem: stem,
    });

    step(label, 'rendering clip…');
    const clipPath = path.join(clipDir, `${stem}.mp4`);
    await renderSceneClip({
      visual: { kind: visual.kind, path: visual.path },
      audioPath: audio.path,
      durationSec,
      caption: scene.caption ?? scene.narration,
      width: config.video.width,
      height: config.video.height,
      fps: config.video.fps,
      burnCaptions,
      outPath: clipPath,
      direction: index % 2 === 0 ? 'in' : 'out',
    });

    info(
      `${dim('audio')} ${formatDuration(audio.durationSec)} ${dim('· clip')} ${formatDuration(durationSec)}`,
    );

    rendered.push({
      ...scene,
      audioPath: audio.path,
      audioDurationSec: audio.durationSec,
      visualPath: visual.path,
      visualKind: visual.kind,
      clipPath,
      durationSec,
    });
  }

  console.log('');
  step(nextStep(), 'Stitching scenes into the final video…');
  const videoPath = path.join(outputDir, `${slug}-${timestamp()}.mp4`);
  await concatClips(
    rendered.map((scene) => scene.clipPath),
    videoPath,
  );

  const durationSec = await probeDurationSec(videoPath);
  const manifest: RenderManifest = {
    prompt,
    title: script.title,
    hook: script.hook,
    createdAt: new Date().toISOString(),
    videoPath,
    durationSec,
    scenes: rendered,
  };

  await writeFile(
    path.join(outputDir, `${path.basename(videoPath, '.mp4')}.json`),
    JSON.stringify(manifest, null, 2),
    'utf8',
  );

  const sizeMb = (await stat(videoPath)).size / (1024 * 1024);
  success(
    `${bold(path.basename(videoPath))} ${dim(`· ${formatDuration(durationSec)} · ${sizeMb.toFixed(1)} MB`)}`,
  );
  info(dim(videoPath));

  if (await exists(buildDir)) {
    info(dim(`intermediate assets kept in ${buildDir} (delete ./build to clean up)`));
  }

  return manifest;
}
