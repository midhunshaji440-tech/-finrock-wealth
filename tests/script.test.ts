import { describe, expect, it } from 'vitest';
import { buildTemplateScript } from '../src/script/templateWriter.js';

describe('buildTemplateScript', () => {
  it('is deterministic for the same prompt', () => {
    const a = buildTemplateScript('what if the ocean was made of glass');
    const b = buildTemplateScript('what if the ocean was made of glass');
    expect(a).toEqual(b);
  });

  it('starts with the hook and always ends with a closing beat', () => {
    const script = buildTemplateScript('what if gravity doubled', 5);
    expect(script.scenes).toHaveLength(5);
    expect(script.scenes[0]!.narration).toBe(script.hook);
    expect(script.scenes.at(-1)!.narration).not.toBe(script.hook);
  });

  it('respects the requested scene count', () => {
    expect(buildTemplateScript('what if time ran backwards', 3).scenes).toHaveLength(3);
    expect(buildTemplateScript('what if time ran backwards', 8).scenes).toHaveLength(6);
  });

  it('gives every scene a unique index, narration, caption and visual prompt', () => {
    const script = buildTemplateScript('what if trees could talk', 5);
    script.scenes.forEach((scene, index) => {
      expect(scene.index).toBe(index);
      expect(scene.narration.length).toBeGreaterThan(10);
      expect(scene.caption?.length).toBeGreaterThan(0);
      expect(scene.visualPrompt.length).toBeGreaterThan(10);
    });
    expect(new Set(script.scenes.map((scene) => scene.narration)).size).toBe(script.scenes.length);
  });
});
