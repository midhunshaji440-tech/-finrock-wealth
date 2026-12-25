import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Config } from '../../config.js';
import { VisualProviderError, type VisualAsset, type VisualProvider, type VisualRequest } from './types.js';

type ImageSize = '1024x1024' | '1536x1024' | '1024x1536';

function closestSize(width: number, height: number): ImageSize {
  const ratio = width / height;
  if (ratio > 1.2) return '1536x1024';
  if (ratio < 0.83) return '1024x1536';
  return '1024x1024';
}

/**
 * Image generation through OpenAI's image API (gpt-image-1 by default).
 * Requires OPENAI_API_KEY. The returned stills are animated with a slow
 * Ken Burns move in the renderer, so no video model is needed.
 */
export class OpenAIImageProvider implements VisualProvider {
  readonly name = 'openai';

  constructor(private readonly config: Config) {}

  async generate(request: VisualRequest): Promise<VisualAsset> {
    const apiKey = this.config.script.openaiApiKey;
    if (!apiKey) {
      throw new VisualProviderError(
        'VISUAL_PROVIDER=openai requires OPENAI_API_KEY in .env. Use VISUAL_PROVIDER=local to render placeholders.',
      );
    }

    const { scene, width, height, outputDir, fileStem } = request;
    const prompt = [
      'A single cinematic still frame for a short "What if" video.',
      scene.visualPrompt,
      'No text, no watermarks, no borders, no collage, no split screen.',
      '16:9 composition with room at the bottom for a caption.',
    ].join(' ');

    const response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: this.config.visuals.openaiImageModel,
        prompt,
        n: 1,
        size: closestSize(width, height),
        quality: 'medium',
        output_format: 'png',
      }),
      signal: AbortSignal.timeout(180_000),
    });

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new VisualProviderError(
        `OpenAI image request failed (${response.status} ${response.statusText}). ${body.slice(0, 300)}`,
      );
    }

    const payload = (await response.json()) as { data?: { b64_json?: string }[] };
    const b64 = payload.data?.[0]?.b64_json;
    if (!b64) throw new VisualProviderError('OpenAI image response contained no image data.');

    await mkdir(outputDir, { recursive: true });
    const filePath = path.join(outputDir, `${fileStem}.png`);
    await writeFile(filePath, Buffer.from(b64, 'base64'));

    return { kind: 'image', path: filePath, provider: this.name };
  }
}
