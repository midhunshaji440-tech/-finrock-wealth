import type { Scene } from '../../types.js';

export type VisualRequest = {
  scene: Scene;
  width: number;
  height: number;
  /** How long the visual will be on screen (used by video providers). */
  durationSec: number;
  /** Directory the provider should write its asset into. */
  outputDir: string;
  /** Absolute path stem (no extension) the provider may use. */
  fileStem: string;
};

export type VisualAsset = {
  kind: 'image' | 'video';
  /** Absolute path to the generated asset. */
  path: string;
  provider: string;
};

export interface VisualProvider {
  readonly name: string;
  generate(request: VisualRequest): Promise<VisualAsset>;
}

export class VisualProviderError extends Error {}
