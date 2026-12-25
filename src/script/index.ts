import type { Config } from '../config.js';
import { warn } from '../logger.js';
import type { Script } from '../types.js';
import { writeScriptWithLlm } from './llmWriter.js';
import { buildTemplateScript } from './templateWriter.js';

export type ScriptWriterName = 'auto' | 'llm' | 'template';

export type WriteScriptOptions = {
  prompt: string;
  sceneCount?: number;
  writer?: ScriptWriterName;
  config: Config;
};

/**
 * Chooses between the LLM writer and the offline template writer.
 * `auto` prefers the LLM and degrades gracefully.
 */
export async function writeScript(options: WriteScriptOptions): Promise<Script> {
  const { prompt, config } = options;
  const sceneCount = options.sceneCount ?? 5;
  const writer = options.writer ?? 'auto';

  if (writer === 'template') {
    return buildTemplateScript(prompt, sceneCount);
  }

  if (!config.script.openaiApiKey) {
    if (writer === 'llm') {
      throw new Error(
        'OPENAI_API_KEY is not set. Add it to .env, or use --writer template for the offline writer.',
      );
    }
    warn('No OPENAI_API_KEY found — using the offline template writer.');
    return buildTemplateScript(prompt, sceneCount);
  }

  try {
    return await writeScriptWithLlm(prompt, sceneCount, config);
  } catch (err) {
    if (writer === 'llm') throw err;
    warn(`LLM writer failed (${(err as Error).message}) — falling back to the template writer.`);
    return buildTemplateScript(prompt, sceneCount);
  }
}
