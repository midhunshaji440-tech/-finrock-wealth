# what-if-animation

Turns a **"What if ...?"** question into a narrated, captioned short video:

```
"What if the ocean was made of glass?"
        │
        ▼
  script writer  ──►  ElevenLabs TTS  ──►  visual provider  ──►  ffmpeg
  (LLM or local)      (per scene)          (local or AI image)    (Ken Burns + captions + concat)
        │                                        │                      │
   script.json                              scene PNGs            output/<slug>.mp4
```

Everything runs locally: audio, frames, encoding. Only the script writer (optional) and the
visual provider (optional) need external API keys. ffmpeg/ffprobe are bundled through npm, so
there is nothing to install system-wide.

---

## Quick start

```bash
npm install            # if you cloned fresh
npm run doctor         # env + ffmpeg + API key check
npm run smoke:elevenlabs   # real key check + 1 sample mp3

npm run dev -- run "what if the moon disappeared for one night"
```

Result: `output/<slug>-<timestamp>.mp4` plus a matching `.json` manifest.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev -- run "<question>"` | Full pipeline: script → narration → visuals → mp4 |
| `npm run dev -- run -n 6 "<question>"` | Same, with 6 scenes (3–8) |
| `npm run dev -- run -p openai "<question>"` | Use the OpenAI image provider for this run |
| `npm run dev -- run -w template "<question>"` | Force the offline script writer |
| `npm run dev -- run --no-captions "<question>"` | Skip burned-in captions |
| `npm run dev -- script "<question>"` | Only generate the script (JSON to stdout) |
| `npm run dev -- voice "hello there"` | Quick TTS preview → `output/voice-preview.mp3` |
| `npm run dev -- voices` | List voices on your account (`*` = configured one) |
| `npm run dev -- doctor` | Environment/dependency/API diagnostics |
| `npm run dev -- smoke` | Verify the ElevenLabs key end to end |
| `npm run build` | Compile to `dist/` (`node dist/cli.js …` works too) |
| `npm test` | Unit tests (Vitest) |

After `npm run build` you can also install the CLI globally with `npm link` and use `whatif run "…"`.

## Configuration (`.env`)

`.env` is git-ignored and holds your real secrets. `.env.example` documents every option.

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `ELEVENLABS_API_KEY` | yes | – | Narration. |
| `ELEVENLABS_VOICE_ID` | no | George (`JBFqnCBsd6RMkjVDRZzb`) | Narrator voice. |
| `ELEVENLABS_MODEL_ID` | no | `eleven_multilingual_v2` | `eleven_turbo_v2_5` is cheaper/faster. |
| `ELEVENLABS_OUTPUT_FORMAT` | no | `mp3_44100_128` | TTS container/bitrate. |
| `OPENAI_API_KEY` | no | – | Enables the LLM script writer and the `openai` image provider. |
| `OPENAI_MODEL` | no | `gpt-4o-mini` | Script model. |
| `VISUAL_PROVIDER` | no | `local` | `local` (gradients) or `openai` (images). |
| `OPENAI_IMAGE_MODEL` | no | `gpt-image-1` | Image model for `VISUAL_PROVIDER=openai`. |
| `VIDEO_WIDTH` / `VIDEO_HEIGHT` | no | `1920` / `1080` | Output resolution. |
| `VIDEO_FPS` | no | `30` | Output frame rate. |
| `BURN_CAPTIONS` | no | `true` | Burn captions into the frame. |

## How it works

1. **Script** (`src/script/`) — `auto` uses OpenAI when `OPENAI_API_KEY` is set, otherwise the
   deterministic offline template writer. Output shape: `{ title, hook, scenes[] }`.
2. **Narration** (`src/providers/elevenlabs.ts`) — one request per scene, retries on 429/5xx,
   duration measured with ffprobe.
3. **Visuals** (`src/providers/visuals/`) — a provider returns an image or a video clip per
   scene. `local` paints a seeded gradient plate; `openai` calls the Images API.
4. **Render** (`src/render/`) — per scene: slow Ken Burns zoom (alternating in/out), fades,
   caption via `drawtext`, audio padded to the clip length, H.264/AAC 1080p.
5. **Concat** (`src/render/ffmpeg.ts`) — identical encodes are stitched with the concat demuxer
   (stream copy, no re-encode) into `output/<slug>-<ts>.mp4`.

Intermediate assets live in `build/<slug>-<ts>/` (`script.json`, `audio/`, `visuals/`, `clips/`)
so a failed run can be inspected and re-rendered without re-billing TTS.

## Adding a visual provider

1. Implement `VisualProvider` in `src/providers/visuals/` (`generate()` returns
   `{ kind: 'image' | 'video', path, provider }`).
2. Register it in `src/providers/visuals/index.ts`.
3. Add its key to `src/config.ts` and `.env.example`.

Video providers (Runway, Replicate, Luma…) can return `kind: 'video'`; the renderer already
loops the clip to the narration length.

## Notes

- **Keep the key out of git.** `.env` is ignored; the key is only read at runtime and never
  printed unmasked (`doctor` shows `sk_11…8a7b`).
- ElevenLabs bills per character. A 5-scene video is roughly 150–250 characters per scene.
- The `local` provider is a placeholder: it proves the pipeline works but is not "animation".
  Switch `VISUAL_PROVIDER=openai` (or add a video provider) for real footage.
- Long captions are wrapped to 3 lines and auto-ellipsized.
- `build/` and `output/` are git-ignored and safe to delete.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `401 Unauthorized` from ElevenLabs | Key revoked/mistyped — regenerate it and update `.env`. |
| `Bundled ffmpeg not found` | `npm rebuild ffmpeg-static` (or reinstall after approving install scripts). |
| Voice sounds wrong | `npm run dev -- voices`, then set `ELEVENLABS_VOICE_ID`. |
| Scripts all sound the same | Expected with the offline writer; set `OPENAI_API_KEY` for the LLM writer. |
| Captions missing | No usable font found — install one of the fonts listed in `src/render/ffmpeg.ts`. |
