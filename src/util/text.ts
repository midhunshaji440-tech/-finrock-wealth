/** Small text helpers shared by the script writers and the renderer. */

/** "What if X" -> "What if X?" without double punctuation. */
export function ensureQuestion(prompt: string): string {
  const trimmed = prompt.trim().replace(/\s+/g, ' ');
  if (!trimmed) return 'What if everything changed overnight?';
  const cased = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  if (/[?!.]$/.test(cased)) return cased;
  return `${cased}?`;
}

/** Turns a question into a readable premise: "What if X?" -> "X". */
export function premiseOf(question: string): string {
  return question
    .replace(/^\s*what\s+if\s+/i, '')
    .replace(/[?.!]+\s*$/, '')
    .trim();
}

export function slugify(input: string, maxLength = 48): string {
  const slug = input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
  return (slug || 'what-if').slice(0, maxLength).replace(/-+$/g, '');
}

/** Wraps text on word boundaries so ffmpeg's drawtext (no auto-wrap) looks sane. */
export function wrapText(text: string, maxCharsPerLine: number, maxLines = 3): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  let truncated = false;

  const flush = () => {
    if (current) {
      lines.push(current);
      current = '';
    }
  };

  for (const word of words) {
    if (lines.length === maxLines) {
      truncated = true;
      break;
    }
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
      continue;
    }
    flush();
    if (lines.length === maxLines) {
      truncated = true;
      break;
    }
    current = word.length > maxCharsPerLine ? word.slice(0, maxCharsPerLine) : word;
  }

  if (!truncated) flush();

  if (truncated && lines.length > 0) {
    const lastIndex = Math.min(lines.length, maxLines) - 1;
    const last = lines[lastIndex]!.slice(0, Math.max(1, maxCharsPerLine - 1)).trimEnd();
    lines[lastIndex] = `${last.replace(/[,;:.!?]$/, '')}…`;
  }

  return lines.join('\n');
}

/** Short, caption-friendly version of a narration line. */
export function toCaption(narration: string, maxChars = 110): string {
  const firstSentence = narration.match(/^.*?[.!?](\s|$)/)?.[0]?.trim() ?? narration.trim();
  const base = firstSentence.length <= maxChars ? firstSentence : narration.trim();
  if (base.length <= maxChars) return base;
  const cut = base.slice(0, maxChars);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 20 ? lastSpace : maxChars).replace(/[,;:.!?]$/, '')}…`;
}

/** Stable 32-bit hash, used for deterministic "random" choices. */
export function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Picks a stable entry from a list based on a seed string. */
export function pickStable<T>(items: readonly T[], seed: string): T {
  if (items.length === 0) throw new Error('pickStable requires at least one item');
  return items[hashString(seed) % items.length]!;
}
