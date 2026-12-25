import type { Scene, Script } from '../types.js';
import { ensureQuestion, pickStable, premiseOf, toCaption } from '../util/text.js';

/**
 * Offline script writer.
 *
 * It needs no API key, is fully deterministic (same prompt -> same script) and
 * exists so the whole pipeline can be exercised end to end before you plug in
 * a real language model.
 */

const FIRST_SIGN = [
  'On the first day, almost nothing looks different.',
  'The first morning feels ordinary. That is the trick.',
  'Nobody notices it at first. Notices come later.',
];

const FIRST_CHANGE = [
  'Then somebody looks up at the wrong moment and cannot look away.',
  'Then a detail slips out of place, and the whole picture tilts with it.',
  'Then the thing you assumed was permanent simply stops being permanent.',
];

const CASCADE = [
  'The news travels faster than the explanation. By evening, every screen shows the same impossible frame, and by morning people have already started to make plans around it.',
  'Within a week, the old routines have been quietly rewritten. Work, weather, rules and small talk all bend toward the change, because the world does not wait for permission to adapt.',
  'Overnight, the arguments stop being about whether it is real and start being about who controls it. Markets move first, governments second, and ordinary people last.',
];

const GENERATION = [
  'A generation later, nobody remembers the before clearly. The change is not history anymore. It is simply the way things are.',
  'Give it twenty years and textbooks will explain it in one calm paragraph, as if the world had always been arranged this way.',
  'The children born afterward will find the old footage strange, the way we find silent films strange: technically real, emotionally foreign.',
];

const CLOSING = [
  'Because the honest answer to every what-if is the same: the world adapts, then calls it normal. The only question that matters is what you would do on day one.',
  'That is the part the imagination always skips. Not the spectacle of the change, but the quiet, ordinary way we get used to it.',
  'And that is why the question is worth asking. Not to predict the future, but to notice how much of the present we take for granted.',
];

const VISUAL_STYLES = [
  'cinematic wide shot, volumetric light, 35mm film grain, teal and amber palette, photoreal',
  'elegant editorial illustration, soft gradients, deep shadows, muted color palette, high detail',
  'documentary still, natural light, shallow depth of field, slightly desaturated, photoreal',
];

export function buildTemplateScript(prompt: string, sceneCount = 5): Script {
  const hook = ensureQuestion(prompt);
  const premise = premiseOf(hook);
  const style = pickStable(VISUAL_STYLES, premise);
  const total = Math.min(8, Math.max(3, Math.round(sceneCount)));
  const seed = premise.toLowerCase();

  const beats: { narration: string; visualPrompt: string }[] = [
    {
      narration: hook,
      visualPrompt: `An empty, quiet landscape on the edge of a vast change: ${premise}. ${style}.`,
    },
    {
      narration: `${pickStable(FIRST_SIGN, seed)} The world is still doing exactly what it did yesterday, just slightly wrong.`,
      visualPrompt: `An ordinary street scene with one subtle detail out of place, hinting at: ${premise}. ${style}.`,
    },
    {
      narration: pickStable(FIRST_CHANGE, `${seed}:change`),
      visualPrompt: `A close-up of the moment people realize something fundamental has changed: ${premise}. Faces lit by unnatural light. ${style}.`,
    },
    {
      narration: pickStable(CASCADE, `${seed}:cascade`),
      visualPrompt: `A wide establishing shot of a city reorganizing itself around the new reality of: ${premise}. Crowds, movement, scale. ${style}.`,
    },
    {
      narration: pickStable(GENERATION, `${seed}:generation`),
      visualPrompt: `A calm future scene where the impossible is now routine: everyday life shaped by ${premise}. ${style}.`,
    },
    {
      narration: pickStable(CLOSING, `${seed}:closing`),
      visualPrompt: `A single person standing at the edge of the changed world, looking back over their shoulder. ${style}.`,
    },
  ];

  const middle = beats.slice(1, -1);
  const middleCount = Math.max(1, total - 2);
  const selectedMiddle = middle.slice(0, middleCount);

  const chosen = [beats[0]!, ...selectedMiddle, beats[beats.length - 1]!];

  const scenes: Scene[] = chosen.map((beat, index) => ({
    index,
    narration: beat.narration,
    visualPrompt: beat.visualPrompt,
    caption: toCaption(beat.narration),
  }));

  return {
    title: `What if ${premise}`,
    hook,
    scenes,
  };
}
