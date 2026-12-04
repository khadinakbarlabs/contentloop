---
name: long-video
description: 'Makes a long YouTube video from a topic: intake questions, keyword and competitor research, story and outline, then a filming plan, a section-by-section code-built video (HyperFrames or Remotion) or an editor brief, full review and delivery. Stops for approval at each gate. Use for "new video", "next episode", "tutorial video", "video essay", "make a video about X", or a topic taken from the backlog.'
---

# Contentloop: long video

The user gives only the topic. Run the phases in order and stop at every GATE. Never build ahead of a gate.

Read first: `profile.md`, `lessons.md`, the piece's `STATUS.md`, and `backlog.md` (set the topic's status as you go: researching → scripted → published).
Work in `<workspace>/Long Videos/<Video name>/`. Update `STATUS.md` at every gate.

**How it gets made** follows the profile's `make` setting:
- **film** — Phases 0–2 as written, then Phase 3 becomes a filming plan (A-roll script by section, teleprompter text, b-roll and screen-recording list, on-screen text, edit notes). Phase 4 becomes caption and chapter work from the user's edit.
- **build** — all phases as written, in the profile's video engine (HyperFrames by default).
- **editor** — Phases 0–3, then an edit brief per section (script, shots, timing, motion and caption style, references, deliverables).

**Styles:** `references/styles/` holds reusable video styles (`tutorial-explainer.md` is the default; `stickman-explainer.md` for concept demos). Pick at Phase 0–2, load the file before scripting and again before building. A new style learned from research becomes a new file there with the same section layout.

**Motion (build mode, HyperFrames):** start from `references/motion/fx.js` in section 1, not on request: word-by-word titles, drawn underline, rays and ghost step number on section cards, card flips, phone pop, slow push on recordings, chip shine, scene exit fades, glow, grain, vignette. A sound effect on every visible action. Audio follows the profile's audio rules.

## Working rules (each one cost a redo)

1. **Copy the winners' structure.** The script follows the competitor videos in RESEARCH (hook, result early, what went wrong and the fix, steps, recap). No asides the viewer cannot act on.
2. **Plain words.** Every technical term gets a plain line; keep the expert term in brackets. Easiest setup path only.
3. **Required steps are spoken.** Never "the steps are on screen / in the description". Not proven needed → leave it out. Test a setup step before scripting it.
4. **Confirm the platform path at intake** (desktop app on Mac or Windows, or the web app) and record on that path.
5. **"Improve" means keep and refine.** Keep what the user liked, ask which part is wrong.
6. **Late narration change "without visual changes"** → re-voice and retime only.

## Phase 0: Intake (one round, at most 4 questions)

Ask only what you cannot find:
1. Who is the viewer and what result do they leave with?
2. Which tools must appear, and are they live today? (No "coming soon". Confirm every feature shown works now.)
3. Paid steps during recording, and the budget.
4. Variants and look: dark / light / mixed, palette, reference videos, style file.

Defaults: standalone video, English, 9–11 min, 1920×1080 build, 4K delivery, voice and tone from the profile.

## Phase 1: Research (before any outline; subagents in parallel are fine)

- **Keywords:** YouTube autocomplete and volume signals; pick the head term the title starts with. The `research` skill's keyword lane has the banks.
- **Competitors:** top 15–20 videos from the last 12 months, ranked by views per subscriber per day with fresh subscriber counts. Find them and get transcripts of the top 8–12 with `khadinakbar/youtube-transcript-extractor` (`searchQuery`, then `videoUrls`; inputs in `research/references/trend-scan.md`). Say the cost first; no other scraper. Record length, hook (first 30 s), when the first tool appears, roadmap timing, calls to action, what comments say is missing.
- **Gaps:** what none of them show that this video can (real run, real numbers, full setup, free and paid path).
- **Fact check:** every product claim against official pages, dated.

Write `RESEARCH.md`.
**GATE 1:** 10-line summary + 3 title directions. Wait.

## Phase 2: Story and outline

- Offer 3 storylines (different films, words only). The user picks.
- Lock the **core promise**. No reframing after this gate without re-planning.
- Write `OUTLINE.md` by section with time budgets; every on-screen number tagged [REAL] or [EXAMPLE]. Checklist:
  - hook shows the real result in ≤ 25 s; roadmap by ~0:35; first tool on screen by ~1:00
  - setup shown for every tool used (account → connector link → added in the AI app)
  - free path and paid path with real public prices, dated
  - the most automated path is taught (scheduled tasks, the AI sends); other AI apps mentioned only if tested
  - one-line prompts; the AI does the checking
  - numbers are one example of something that scales
  - legal line where relevant; no claim the video cannot back
- Lock palette, fonts, variants and working title.

**GATE 2:** outline approved. Wait.

## Phase 3: Recording prep

- Check sign-ins, connectors and tool health. List paid actions with cost.
- Capture at 2560×1600 in a signed-in browser. Record the exact prompts that appear on screen.
- Keep the computer awake during takes (`caffeinate -dimsu` on macOS).
- Privacy: frame-strip every clip (`fps=3,tile`) and look for usage banners, sidebars, emails, paths. Blur in the image files themselves; trim or crop clips.
- On screen, nothing is sent to real people or businesses without the user's OK; tests go between the user's own addresses.
- Check every result (people, companies, numbers) before it goes on screen.

## Phase 4: Build, section by section (build mode)

For each section:
1. **Voice** with the provider, voice ID and model in the profile; verify them before every call. One line at a time. Voice for approved script lines runs under the profile's voice cap; a re-voice or anything over the cap needs an OK. Log credits.
2. Transcribe the line; set cues to the real word times.
3. Build scenes in the profile's engine (`hyperframes` skill by default):
   - J-cuts: next voice leads the picture by 0.6 s; voice gap 0.3 s; scene holds +2 s
   - 0.45 s dissolve between scenes (hosts alternate tracks 1/2, voices 5/6)
   - trim empty and dead frames from every clip
4. `npx hyperframes check`, snapshots of changed beats, start the preview server, then ask for review.

**GATE 3 (per section):** approved in the preview. Cut anything said twice.

## Phase 5: Full review, then render

- Lint clean, snapshot every scene, listen end to end.
- Rebuild chapters from the final timeline.
- Proofread captions against the script (speech-to-text errors, brand names), then build SRT, VTT and the embedded track from the same fixed text.

**GATE 4:** full preview approved and the user says render. Then:

```bash
npx --yes hyperframes@<pinned> render . --resolution landscape-4k --quality delivery --workers auto -o "../<Name> - FINAL (<variant>) 4K.mp4"
```

Variants one after another, in the background. Verify with ffprobe and frame grabs. If `--workers auto` gives frame errors on a heavy project, fall back to `--workers 1` and say it will be slow.

## Phase 6: Hand over

Run `packaging` (title, thumbnail brief, description, tags, subtitles, resource doc), then `distribution` if post copy was asked for. After publish, set the backlog status and let `loop` schedule the 7-day check.
