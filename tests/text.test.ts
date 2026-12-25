import { describe, expect, it } from 'vitest';
import { ensureQuestion, premiseOf, slugify, toCaption, wrapText } from '../src/util/text.js';

describe('ensureQuestion', () => {
  it('adds a question mark once', () => {
    expect(ensureQuestion('what if the sea was glass')).toBe('What if the sea was glass?');
    expect(ensureQuestion('What if the sea was glass?')).toBe('What if the sea was glass?');
    expect(ensureQuestion('  what   if  gravity doubled ')).toBe('What if gravity doubled?');
  });

  it('falls back for empty input', () => {
    expect(ensureQuestion('   ')).toMatch(/\?$/);
  });
});

describe('premiseOf', () => {
  it('strips the "what if" frame', () => {
    expect(premiseOf('What if the moon vanished?')).toBe('the moon vanished');
    expect(premiseOf('gravity doubled')).toBe('gravity doubled');
  });
});

describe('slugify', () => {
  it('produces filesystem-safe names', () => {
    expect(slugify('What if the moon VANISHED?!')).toBe('what-if-the-moon-vanished');
    expect(slugify('')).toBe('what-if');
    expect(slugify('é'.repeat(80)).length).toBeLessThanOrEqual(80);
  });
});

describe('wrapText', () => {
  it('wraps on word boundaries', () => {
    const wrapped = wrapText('one two three four five six', 9, 3);
    expect(wrapped.split('\n').every((line) => line.length <= 9)).toBe(true);
  });

  it('caps at maxLines and ellipsizes', () => {
    const wrapped = wrapText('a b c d e f g h i j k l', 3, 2);
    expect(wrapped.split('\n')).toHaveLength(2);
    expect(wrapped).toMatch(/…$/);
  });
});

describe('toCaption', () => {
  it('keeps short first sentences', () => {
    expect(toCaption('The tide still moves. Then it stops.')).toBe('The tide still moves.');
  });

  it('truncates long text', () => {
    const caption = toCaption('word '.repeat(60), 40);
    expect(caption.length).toBeLessThanOrEqual(41);
    expect(caption.endsWith('…')).toBe(true);
  });
});
