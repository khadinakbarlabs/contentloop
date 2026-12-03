# Format: hidden reason / story explainer

Use for: the surprising reason behind something ordinary in history, science, money, tech or daily life ("Why bridges have gaps"). Works animated (characters, diagrams) or filmed.

## Format
- 9:16, 1080×1920, 45–60 s, one story per short.
- Title: short "Why X / How Y worked / This Z saved W". ≤ 6 words. Never reuse another channel's title.

## Story recipe
1. Paradox line (sounds wrong): "Engineers leave gaps in every bridge. On purpose."
2. Escalation (2–3 lines): stakes, what went wrong before.
3. "You see…" pivot: the hidden reason in plain words.
4. Payoff: the clever fix, shown visually.
5. One-line twist or dry joke to end.
- ~4 words/s, no dead air, 180–220 words for 50–55 s.
- Facts must be checkable; cite a source in the script notes.
- One-line prompt: `Write a 50-second "hidden reason" story about <topic>. Start with a paradox.`

## Character (animated version)
- One recurring original character per series. Character sheet: front, side, 3/4 pose, palette, 3 expressions, outfit.
- About 3.5 heads tall, thin limbs, round head, simple outfit. Chunky bodies read as clip art.
- No faces of real people.

## World and look (animated version)
- 2D characters in a 2.5D world with black ink outlines (2–4 px at 1080 wide).
- Warm highlights, cool shadows; light shifts with the beats (warm setup → blue explanation → warm payoff).
- 3–5 parallax layers, far layers blurred.
- Captions: 1–2 bold words, centred low, white with a dark stroke; key word in the accent colour.

## Motion
- Slow eased camera glides and pushes (~0.8–1.0 s, ease-in-out), few hard cuts.
- Idle breathing, blinks every 2–4 s, squash on landings.
- A visual change at least every 3 s.

## Audio
- Calm narrator, the same voice every episode. Soft sound effects on actions; music per the profile's audio rules.

## Build notes (code-built video)
- One composition per beat (5 beats) plus a master timeline; voice first, then time scenes to word timestamps.
- Characters as inline SVG groups (head, torso, arms, legs) so they can be posed; outlines with SVG stroke, not filters.
- Deterministic timelines only (no random numbers, no clock time); run the engine's check before rendering.
- Be honest about the look: this reaches a convincing 2.5D cartoon, not a 3D render. Don't call it "3D".
- Put mood tint layers under the character so skin colours stay true.

## Quality bar
1. Proportions right, thin limbs. 2. Ink outlines and warm/cool light. 3. Eased camera and depth blur. 4. 1–2 word captions. 5. ~4 words/s, no gaps. Snapshot each beat and compare.

## Originality
- Use the genre, never another channel's characters, worlds, titles or footage.
- New story, character pose and script each time; no templated mass uploads.
