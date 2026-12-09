---
name: short-reel
description: 'Makes a vertical short (YouTube Shorts, Instagram Reels, TikTok, X, LinkedIn or Facebook video) from a picked topic: real test, ~150-word script in a proven format with scored hooks, then either a filming plan, a code-built video (HyperFrames or Remotion) at 1080×1920, or an editor brief. Use for "new short", "new reel", "TikTok about X", "make a short about X", "turn this video or podcast clip into a short".'
---

# Contentloop: short / reel

No topic given → run `research` first and wait for the pick. Read `profile.md` and `lessons.md` before anything else. Work in `<workspace>/Shorts/short-NN-X/` and keep `STATUS.md` current.

## Flow and stops

1. **Topic** picked (STOP 1, from research).
2. **Prove it.** Try the tool, method or claim for real. Keep the real screens and the real number. It does not work → say so, offer the next topic.
3. **Format.** Pick one from the table; load its file.
4. **Style + hooks.** Read the last 3 scripts for a style note, write 5 hooks and score them (`references/hook-scoring.md`). The top hook opens the script.
5. **Script** (~150 words for ~50 s) + shot list, numbers tagged [REAL]. Show the style note, hook table and script together. Ask which versions to make unless the profile sets a default. (STOP 2)
6. **Make it**, by the profile's `make` setting:
   - **film:** a filming plan: script split into takes, teleprompter text, shot list with framing (face, screen, b-roll), on-screen text per shot, edit notes (cut points, captions, sound effects). The user films; then offer to write captions from their transcript.
   - **build:** voice per the profile under the voice cap, transcribe for word times, build in the profile's engine (HyperFrames `hyperframes` skill by default; [MotionFrames](https://github.com/khadinakbarlabs/motionframes) for animated cartoon shorts; or Remotion). Check, snapshot, open the preview. (STOP 3: preview)
   - **editor:** an edit brief: script, shot list, timing, caption style, references, deliverables and sizes.
7. **Render** (build mode) only on the user's "render". Verify.
8. Hand to `packaging` (title + cover) and `distribution` (post copy) if asked.
9. **After it goes live** with a "comment KEYWORD" call to action: run the comment-to-DM follow-up every 1–2 days for 7 days (`distribution` → `references/comment-dm-followup.md`), logged in `DM-LOG.md`.

## Formats

| Format | Use for | File |
|---|---|---|
| Tool demo with result | one tool, one prompt, one real result | `references/formats/tool-demo.md` |
| Hidden reason / story explainer | surprising cause, quick fix, "why X" | `references/formats/hidden-reason.md` |
| Listicle | "N tools / tips / mistakes" | `references/formats/listicle.md` |
| New project spotlight | a rising open-source project or product | `references/formats/repo-spotlight.md` |
| Talking-head story, before/after, myth vs fact, how-to in 3 steps, behind the scenes, reaction / commentary | any niche | `references/formats/more-formats.md` |

What high-performing short-form reels share (measured): `references/reel-teardown-formats.md`. Shared spine:

- 30–60 s. Hook in 0–3 s: subject + outcome + a number or a surprise. Subject on screen from frame 0.
- "Here's how it works" by 5–13 s. Three beats, each one action + one visual.
- Second hook ("the best part") at 70–75%. One hard number as proof.
- Call to action in the last 3–5 s, per the profile.
- New visual every 3–5 s. Captions 2–4 words at a time, the spoken word bright.
- Sound effect on visible actions. Audio rules from the profile.
- Voice pace 3–4 words per second.

## Folder

```
<workspace>/Shorts/short-NN-X/
  SCRIPT.md  STATUS.md  POST-COPY.md  DM-LOG.md
  1-<platform>/        first version; holds the real assets/
  2-<platform>/        other versions link to ../1-<platform>/assets
  renders/             finished MP4s and covers only
```

Make only the versions asked for.

## Layout (1080×1920)

- Keep text and faces between 250 px and 1550 px from the top; platform buttons cover the rest.
- With a presenter or avatar: screens in the top half, presenter below, captions low (top ≈ 1450–1600 px).
- Faceless: screens and motion fill the frame. **Voice and captions stay** unless the user says "silent".
- Typed prompts appear letter by letter, key sounds in sync.
- Every on-screen link is the real public one, opened logged out first.

## End cards

| Platform | End card |
|---|---|
| Instagram, TikTok, X, LinkedIn | Follow + comment or DM the keyword |
| YouTube Shorts | Comment the keyword + Subscribe + "link in pinned comment" |

## Render and verify (build mode)

```bash
npx --yes hyperframes@<pinned> render . --quality delivery --workers auto -o "../renders/<Name> - <Version>.mp4"
```

Versions one after another. Then `ffprobe` each file: 1080×1920, 30 fps, audio present, voice loudness about -14 to -16 LUFS. Old renders go to the Trash (list them); emptying it needs the user's yes.

## Cover (9:16)

Built as an HTML page and snapshotted to a 1080×1920 PNG: a main cover plus 3 variations that differ in idea, not colour. Facts on the cover match the video.

## Cost

Log every paid action in `costs.csv` so "what did this short cost" has an answer.
