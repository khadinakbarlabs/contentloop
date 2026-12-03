---
name: carousel
description: >
  Makes carousels and slide posts for Instagram, LinkedIn and TikTok photo mode, plus quote
  cards and one-page infographics: slide plan, copy, HTML slides rendered to PNG (or a brief
  for a design tool), and the caption. Use for "carousel", "slides post", "LinkedIn
  document post", "infographic", "quote card", "turn this into slides".
---

# Contentloop: carousel

Read `profile.md` (brand look, reading level, CTA, Never list) and `lessons.md`.

Output: `<workspace>/Carousels/YYYY-MM-DD-<slug>/` with `slides.html`, `slide-01.png`…, a PDF for LinkedIn if asked, and `caption.md`.

## Sizes

| Platform | Size | Slides |
|---|---|---|
| Instagram | 1080×1350 (4:5) | up to 20; 7–10 works best |
| LinkedIn document | 1080×1350, exported as one PDF | 6–12 |
| TikTok photo mode | 1080×1920 (9:16) | 4–12 |
| Quote card / infographic | 1080×1350 or 1080×1080 | 1 |

## Slide plan

1. **Cover:** the promise in ≤ 8 words, big. A number if there is a real one.
2. **Problem or "why this matters":** one slide.
3. **Steps or points:** one idea per slide, ≤ 25 words, a big number or label, one visual.
4. **Proof:** a real screenshot, chart or result, tagged [REAL].
5. **Summary:** the steps in one view (the slide people save).
6. **CTA:** save, share, or the profile's keyword.

## Flow

1. Slide plan as a table (slide, headline, body, visual) (STOP 1).
2. Build `slides.html`: one section per slide at the exact size, the profile's colours and fonts, text ≥ 40 px for body and ≥ 80 px for headlines at 1080 wide.
3. Render each slide to PNG with a headless browser screenshot (Playwright, or the host's browser tool). Combine to PDF for LinkedIn.
4. Glance test: each slide readable in 2 seconds at phone size; text inside a 60 px safe margin.
5. Caption in `caption.md` using the `distribution` shapes (STOP 2).

If the user prefers a design tool (Canva, Figma), write the slide plan and copy only, as a brief.

## Rules

- Real screenshots only after a privacy check (emails, names, keys, paths blurred in the image file itself).
- Charts use real data with the source and date on the slide.
- Never copy another creator's carousel design or text.
