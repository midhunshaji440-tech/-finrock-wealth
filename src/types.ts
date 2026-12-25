/** A single beat of the narration + the visual that accompanies it. */
export type Scene = {
  /** Zero-based position in the script. */
  index: number;
  /** Words spoken by the narrator. */
  narration: string;
  /** Prompt / description for the visual generator. */
  visualPrompt: string;
  /** Optional short on-screen text. Defaults to a trimmed narration. */
  caption?: string;
};

export type Script = {
  title: string;
  /** The "What if ...?" question that opens the video. */
  hook: string;
  scenes: Scene[];
};

export type RenderedScene = Scene & {
  audioPath: string;
  audioDurationSec: number;
  visualPath: string;
  visualKind: 'image' | 'video';
  clipPath: string;
  durationSec: number;
};

export type RenderManifest = {
  prompt: string;
  title: string;
  hook: string;
  createdAt: string;
  videoPath: string;
  durationSec: number;
  scenes: RenderedScene[];
};
