import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import ffmpegStatic from 'ffmpeg-static';
import ffprobeStatic from 'ffprobe-static';
import { warn } from '../logger.js';
import { wrapText } from '../util/text.js';

const execFileAsync = promisify(execFile);

export class FfmpegError extends Error {}

let cachedFfmpeg: string | undefined;
let cachedFfprobe: string | undefined;

export function ffmpegPath(): string {
  if (cachedFfmpeg) return cachedFfmpeg;
  const candidate =
    typeof ffmpegStatic === 'string'
      ? ffmpegStatic
      : // some bundlers give { default: path }
        (ffmpegStatic as unknown as { default?: string } | null)?.default;
  if (!candidate || !existsSync(candidate)) {
    throw new FfmpegError(
      'Bundled ffmpeg not found. Run `npm rebuild ffmpeg-static` (or `npm install` again).',
    );
  }
  cachedFfmpeg = candidate;
  return candidate;
}

export function ffprobePath(): string {
  if (cachedFfprobe) return cachedFfprobe;
  const candidate =
    typeof ffprobeStatic === 'string'
      ? ffprobeStatic
      : (ffprobeStatic as { path?: string }).path;
  if (!candidate || !existsSync(candidate)) {
    throw new FfmpegError(
      'Bundled ffprobe not found. Run `npm rebuild ffprobe-static` (or `npm install` again).',
    );
  }
  cachedFfprobe = candidate;
  return candidate;
}

/** Runs ffmpeg, throwing a readable error with the tail of stderr on failure. */
async function runFfmpeg(args: string[]): Promise<void> {
  try {
    await execFileAsync(ffmpegPath(), args, {
      cwd: process.cwd(),
      windowsHide: true,
      maxBuffer: 16 * 1024 * 1024,
    });
  } catch (err) {
    const stderr = (err as { stderr?: string }).stderr ?? '';
    const tail = stderr.trim().split(/\r?\n/).slice(-12).join('\n');
    throw new FfmpegError(`ffmpeg failed:\n${tail || (err as Error).message}`);
  }
}

/** Version banner, used by `doctor`. */
export async function ffmpegVersion(): Promise<string> {
  const { stdout } = await execFileAsync(ffmpegPath(), ['-version'], { windowsHide: true });
  return stdout.split(/\r?\n/)[0] ?? 'unknown';
}

export async function ffprobeVersion(): Promise<string> {
  const { stdout } = await execFileAsync(ffprobePath(), ['-version'], { windowsHide: true });
  return stdout.split(/\r?\n/)[0] ?? 'unknown';
}

export async function probeDurationSec(file: string): Promise<number> {
  const { stdout } = await execFileAsync(
    ffprobePath(),
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', file],
    { windowsHide: true },
  );
  const value = Number.parseFloat(stdout.trim());
  if (!Number.isFinite(value) || value <= 0) {
    throw new FfmpegError(`Could not determine duration of ${file}`);
  }
  return value;
}

/** Relative, forward-slashed path for use inside ffmpeg filter strings. */
function filterPath(absolute: string): string {
  return path.relative(process.cwd(), absolute).split(path.sep).join('/');
}

/** Escapes a Windows drive colon for ffmpeg filter option values. */
function escapeFilterValue(value: string): string {
  return value.replace(/\\/g, '/').replace(/:/g, '\\:').replace(/'/g, "\\'");
}

const FONT_CANDIDATES = [
  'C:/Windows/Fonts/seguibl.ttf',
  'C:/Windows/Fonts/segoeuib.ttf',
  'C:/Windows/Fonts/arialbd.ttf',
  'C:/Windows/Fonts/arial.ttf',
  '/System/Library/Fonts/Supplemental/Arial Bold.ttf',
  '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
];

function findFont(): string | undefined {
  return FONT_CANDIDATES.find((font) => existsSync(font));
}

export type RenderSceneClipOptions = {
  visual: { kind: 'image' | 'video'; path: string };
  audioPath: string;
  /** Final on-screen length of the clip in seconds. */
  durationSec: number;
  caption?: string;
  width: number;
  height: number;
  fps: number;
  burnCaptions: boolean;
  outPath: string;
  /** Alternates the Ken Burns direction for visual variety. */
  direction?: 'in' | 'out';
};

export async function renderSceneClip(options: RenderSceneClipOptions): Promise<void> {
  const {
    visual,
    audioPath,
    durationSec,
    caption,
    width,
    height,
    fps,
    burnCaptions,
    outPath,
    direction = 'in',
  } = options;

  await mkdir(path.dirname(outPath), { recursive: true });

  const frames = Math.max(1, Math.round((durationSec + 0.05) * fps));
  const fade = Math.min(0.35, durationSec / 6);
  const fadeOutStart = Math.max(0, durationSec - fade);

  const filters: string[] = [];

  if (visual.kind === 'image') {
    const zoomExpr =
      direction === 'in'
        ? `min(1+0.0016*on,${(1 + 0.12).toFixed(3)})`
        : `max(${(1 + 0.12).toFixed(3)}-0.0016*on,1)`;
    filters.push(
      `scale=${width * 2}:${height * 2}:force_original_aspect_ratio=increase`,
      `crop=${width * 2}:${height * 2}`,
      `zoompan=z='${zoomExpr}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${width}x${height}:fps=${fps}`,
    );
  } else {
    filters.push(
      `scale=${width}:${height}:force_original_aspect_ratio=increase`,
      `crop=${width}:${height}`,
      `fps=${fps}`,
    );
  }

  filters.push('setsar=1', 'format=yuv420p');

  if (fade > 0.05) {
    filters.push(`fade=t=in:st=0:d=${fade.toFixed(2)}`);
    filters.push(`fade=t=out:st=${fadeOutStart.toFixed(2)}:d=${fade.toFixed(2)}`);
  }

  if (burnCaptions && caption && caption.trim()) {
    const font = findFont();
    if (font) {
      const fontSize = Math.round(width / 26);
      const maxChars = Math.max(18, Math.floor((width * 0.86) / (fontSize * 0.56)));
      const captionFile = outPath.replace(/\.mp4$/i, '.caption.txt');
      await writeFile(captionFile, wrapText(caption, maxChars, 3), 'utf8');

      filters.push(
        `drawtext=fontfile='${escapeFilterValue(font)}':textfile='${escapeFilterValue(filterPath(captionFile))}':fontsize=${fontSize}:fontcolor=white:line_spacing=${Math.round(fontSize * 0.28)}:borderw=${Math.max(2, Math.round(fontSize / 22))}:bordercolor=black@0.75:x=(w-text_w)/2:y=h-text_h-h*0.10:box=1:boxcolor=black@0.25:boxborderw=${Math.round(fontSize * 0.45)}`,
      );
    } else {
      warn('No usable system font found — skipping burned-in captions for this scene.');
    }
  }

  const args = ['-y'];

  if (visual.kind === 'video') args.push('-stream_loop', '-1');
  args.push('-i', filterPath(visual.path), '-i', filterPath(audioPath));

  const videoFilter = `[0:v]${filters.join(',')}[v]`;
  const audioFilter = `[1:a]apad=whole_dur=${durationSec.toFixed(3)},aresample=48000,afade=t=in:st=0:d=0.05[a]`;

  args.push(
    '-filter_complex',
    `${videoFilter};${audioFilter}`,
    '-map',
    '[v]',
    '-map',
    '[a]',
    '-t',
    durationSec.toFixed(3),
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    '20',
    '-pix_fmt',
    'yuv420p',
    '-r',
    String(fps),
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-ar',
    '48000',
    '-ac',
    '2',
    '-movflags',
    '+faststart',
    filterPath(outPath),
  );

  await runFfmpeg(args);
}

/** Concatenates clips that share identical codec parameters. */
export async function concatClips(clips: string[], outPath: string): Promise<void> {
  if (clips.length === 0) throw new FfmpegError('No clips to concatenate.');

  await mkdir(path.dirname(outPath), { recursive: true });
  const listPath = outPath.replace(/\.mp4$/i, '.concat.txt');
  // ffmpeg resolves the paths inside a concat list relative to the list file,
  // so use absolute (forward-slashed) paths to stay independent of location.
  const listBody = clips
    .map((clip) => {
      const absolute = path.resolve(clip).split(path.sep).join('/');
      return `file '${absolute.replace(/'/g, "'\\''")}'`;
    })
    .join('\n');
  await writeFile(listPath, `${listBody}\n`, 'utf8');

  try {
    await runFfmpeg([
      '-y',
      '-f',
      'concat',
      '-safe',
      '0',
      '-i',
      filterPath(listPath),
      '-c',
      'copy',
      '-movflags',
      '+faststart',
      filterPath(outPath),
    ]);
  } finally {
    await rm(listPath, { force: true });
  }
}
