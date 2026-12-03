# Style: Stickman explainer

Why it works: small stickman channels regularly get views far above their subscriber count, and the look is cheap to make in code. Viewers often ask for finance and psychology examples.

## Format
- Short: 9:16, 30–90 s. Long: 16:9, 3–8 min explainer. One concept per video.
- Niches that fit: money/finance (add "not financial advice"), psychology, productivity, "how X works".
- Title: concrete contrast or number ("Why $1 a Day Beats $1,000 Once").

## Story recipe
1. Hook question or contrast in line 1.
2. Setup: stickman protagonist with a relatable problem.
3. Concept in 3 visual steps (each one drawable).
4. Number/visual proof (chart drawn on the whiteboard; numbers tagged [EXAMPLE] unless sourced).
5. Takeaway line + soft question for comments.
- ~3.5–4 words/s. One-line prompt: `Same workflow, stickman style: <concept>.`

## Character
- Classic stick figure: circle head, single-line limbs (stroke 6–8 px at 1080 w), round line caps. One identifying prop/colour (cap, scarf) for the recurring lead.
- Expressions via eyes/brows/mouth only; poses carry emotion (slump, jump, point).

## World & look
- Paper/whiteboard world: off-white paper (#F3EADB-ish) or whiteboard, black marker lines, 1–2 accent colours for money/highlight.
- Props and charts "drawn on" with stroke-dashoffset reveals.
- Captions: 1–3 bold words, low centre; numbers big in the accent colour.

## Motion
- Draw-on reveals (stroke-dashoffset), pose-to-pose keyframes with slight overshoot (`back.out(1.6)`), quick 0.2–0.3 s cuts between poses.
- Camera: gentle push-ins on key numbers; whip/slide transitions between steps.
- Visual change at least every 2–3 s.

## Audio
- Calm narrator; marker squeaks/pops on draw-ons; light music bed ~-27 dB.

## HyperFrames build notes
- Stickman as SVG `<g>` with named limb paths; pose library (stand, walk, point, think, celebrate) as GSAP `to` presets.
- Charts as SVG paths drawn with stroke-dashoffset, values from a data object in the composition.
- Voice first, scenes timed to word timestamps; `npx hyperframes check`; snapshot every beat.

## Quality checks
- Line weight consistent across scenes; lead character's prop always present.
- Numbers legible at phone size; finance claims sourced or marked [EXAMPLE] + "not financial advice".
- Originality test before publish.
