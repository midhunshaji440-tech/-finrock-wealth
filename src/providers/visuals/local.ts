import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { clamp255, encodePng, hslToRgb, mix, type Rgb } from '../../render/png.js';
import { hashString } from '../../util/text.js';
import type { VisualAsset, VisualProvider, VisualRequest } from './types.js';

/**
 * Deterministic, dependency-free placeholder renderer.
 *
 * It paints a moody gradient plate per scene so the pipeline (TTS + ffmpeg +
 * captions) can be exercised without any image/video API. The AI providers in
 * this folder replace it once their keys are configured.
 */
export class LocalGradientProvider implements VisualProvider {
  readonly name = 'local';

  async generate(request: VisualRequest): Promise<VisualAsset> {
    const { scene, width, height, outputDir, fileStem } = request;
    const seed = hashString(scene.visualPrompt || scene.narration);

    const hue = seed % 360;
    const top = hslToRgb(hue, 0.45, 0.1);
    const bottom = hslToRgb((hue + 55) % 360, 0.7, 0.38);
    const glow = hslToRgb((hue + 180) % 360, 0.85, 0.62);

    const glowX = 0.2 + ((seed >>> 8) % 60) / 100;
    const glowY = 0.15 + ((seed >>> 16) % 45) / 100;
    const horizonY = 0.58 + ((seed >>> 24) % 14) / 100;

    const paint = (x: number, y: number): Rgb => {
      const nx = x / width;
      const ny = y / height;

      const base = mix(top, bottom, Math.min(1, ny * 0.85 + nx * 0.15) ** 1.6);

      const dx = (nx - glowX) * 1.6;
      const dy = ny - glowY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const halo = Math.max(0, 1 - distance * 1.9) ** 2 * 0.5;

      const band = Math.exp(-((ny - horizonY) ** 2) * 900) * 0.18;

      const vignette = 1 - 0.32 * Math.min(1, ((nx - 0.5) ** 2 + (ny - 0.5) ** 2) * 2.2);

      let n = Math.imul(x + seed, 374761393) ^ Math.imul(y + 7, 668265263);
      n = (n ^ (n >>> 13)) >>> 0;
      const grain = ((n % 1000) / 1000 - 0.5) * 7;

      const lift = halo + band;
      return [
        clamp255((base[0] + glow[0] * lift) * vignette + grain),
        clamp255((base[1] + glow[1] * lift) * vignette + grain),
        clamp255((base[2] + glow[2] * lift) * vignette + grain),
      ];
    };

    await mkdir(outputDir, { recursive: true });
    const filePath = path.join(outputDir, `${fileStem}.png`);
    await writeFile(filePath, encodePng(width, height, paint));

    return { kind: 'image', path: filePath, provider: this.name };
  }
}
