import { z } from 'zod';
import type { Config } from '../config.js';
import type { Script } from '../types.js';
import { ensureQuestion, premiseOf, toCaption } from '../util/text.js';

const LlmScriptSchema = z.object({
  title: z.string().min(1).max(140),
  scenes: z
    .array(
      z.object({
        narration: z.string().min(1).max(600),
        visualPrompt: z.string().min(1).max(800),
        caption: z.string().max(140).optional(),
      }),
    )
    .min(3)
    .max(8),
});

/**
 * Script writer backed by an OpenAI-compatible chat completion endpoint.
 * Requires OPENAI_API_KEY; the caller is expected to fall back to the
 * template writer when it is missing or the request fails.
 */
export async function writeScriptWithLlm(
  prompt: string,
  sceneCount: number,
  config: Config,
): Promise<Script> {
  if (!config.script.openaiApiKey) {
    throw new Error('OPENAI_API_KEY is not set, so the LLM writer cannot be used.');
  }

  const hook = ensureQuestion(prompt);
  const premise = premiseOf(hook);

  const system = [
    'You write short-form narrated "What if ...?" explainer videos.',
    'The narrator speaks calmly and concretely. No hype, no exclamation marks.',
    'Each scene gets 1-2 spoken sentences (max ~45 words) and one visual prompt.',
    'Visual prompts must describe a single cinematic still: subject, setting, lighting, style.',
    'Never mention that this is a video, a scene, or a script inside the narration.',
    'Return strict JSON only.',
  ].join(' ');

  const user = [
    `Question: ${hook}`,
    `Write exactly ${sceneCount} scenes. Scene 1 speaks the question itself as the hook.`,
    'Move from the ordinary, to the first visible change, to the consequences, to how daily life looks a generation later.',
    'Scene 1 opens the question. The final scene lands a thought-provoking close.',
    'The last scene must not repeat the question verbatim.',
    'JSON shape: {"title": string, "scenes": [{"narration": string, "visualPrompt": string, "caption": string}]}',
  ].join('\n');

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${config.script.openaiApiKey}`,
    },
    body: JSON.stringify({
      model: config.script.model,
      temperature: 0.9,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    }),
    signal: AbortSignal.timeout(90_000),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(
      `OpenAI request failed (${response.status} ${response.statusText}). ${body.slice(0, 300)}`,
    );
  }

  const payload = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = payload.choices?.[0]?.message?.content;
  if (!content) throw new Error('OpenAI returned an empty completion.');

  const parsedJson: unknown = JSON.parse(content);
  const parsed = LlmScriptSchema.parse(parsedJson);

  return {
    title: parsed.title || `What if ${premise}`,
    hook,
    scenes: parsed.scenes.map((scene, index) => ({
      index,
      narration: scene.narration.trim(),
      visualPrompt: scene.visualPrompt.trim(),
      caption: (scene.caption ?? toCaption(scene.narration)).trim(),
    })),
  };
}
