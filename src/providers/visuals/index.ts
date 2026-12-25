import type { Config } from '../../config.js';
import { LocalGradientProvider } from './local.js';
import { OpenAIImageProvider } from './openai.js';
import type { VisualProvider } from './types.js';

export * from './types.js';
export { LocalGradientProvider } from './local.js';
export { OpenAIImageProvider } from './openai.js';

/**
 * Registry of visual providers. Add a new one here (Runway, Replicate, Luma,
 * ...) and expose its key in src/config.ts + .env.example.
 */
export function createVisualProvider(name: string, config: Config): VisualProvider {
  switch (name.toLowerCase()) {
    case 'local':
    case 'placeholder':
      return new LocalGradientProvider();
    case 'openai':
    case 'gpt-image':
      return new OpenAIImageProvider(config);
    default:
      throw new Error(
        `Unknown VISUAL_PROVIDER "${name}". Available: local, openai. Add new providers in src/providers/visuals/index.ts.`,
      );
  }
}

export function listVisualProviders(): string[] {
  return ['local', 'openai'];
}
