---
name: research
description: >
  Finds what to make next: reads the latest scheduled scan (or runs a fresh one) of top posts
  and transcripts from the creators in the profile, Google Trends, YouTube search, TikTok,
  GitHub and more, then proposes 5–10 topics with evidence. Use for "find me topics", "what's
  trending", "ideas for a short / reel / podcast / newsletter", "analyse today's scan",
  "keyword research", or at the start of any new piece when no topic was given.
---

# Contentloop: research

Output: `<workspace>/_research/YYYY-MM-DD-topics.md` and 5–10 topics for the user to pick from. **Stop there.** No script until a topic is picked.

Needs a working Apify key (`scripts/check-setup.mjs`). Without one, stop and run the key step from `onboarding`.

Read first: `profile.md` (niche, caps), `sources.md`, the last research file (to avoid repeats), and `what-worked.md` from the `loop` skill.

**Never propose a trend from memory.** Every topic needs evidence from a scan with its date.

## Step 1: get fresh data

- **A scan from the last 24 hours exists** in `<profile home>/raw/<date>/` → use it. Say its date.
- **Otherwise** → run `node <plugin root>/scripts/scan.mjs --dry-run`, tell the user the max cost, then run `node <plugin root>/scripts/scan.mjs`. If the session has an Apify MCP connector instead, run the same actors with the same inputs (`references/trend-scan.md`).
- Sources not covered by `scan.json` (X accounts, newsletters, subreddits, podcasts): check them by hand or with a matching Apify actor, under the research cap.

| Scan | Look-back |
|---|---|
| Instagram, TikTok creators (posts + transcripts) | 14–21 days |
| YouTube search and outliers | 7 and 30 days (`references/windows.md`) |
| Google Trends | 30 days, rising queries |
| GitHub (technical niches) | 14–30 days, stars per day |
| X, LinkedIn, podcasts, newsletters, subreddits (if listed) | 7–14 days |

## Step 2: read the winners

- Rank posts by views, and by views against that creator's own median (an outlier on a small account counts).
- For the top 10–15, read the transcript or text: the hook sentence, format, the one number, the call to action.
- Mark topics several creators already made as **crowded**.

## Step 3: cross-check and find gaps

A strong topic has at least two of: a creator outlier, a rising search term, a fast-growing repo or product, a new official feature or news item. A **gap** is a rising term or project nobody watched has covered yet. Drop anything outside the niche, anything that cannot be shown or backed up, and anything on the profile's Never list.

## Step 4: propose 5–10 topics

At the profile's reading level. Recommended one first, with one line of why. For each:

| Field | Content |
|---|---|
| Topic | one line |
| Hook | the first sentence as it would be said |
| Why now | the evidence, with numbers and dates |
| Best format | long video, short, podcast, carousel, thread, article, newsletter (one or more) |
| What to show | the real thing on screen or on the slide |
| To test first | what must be tried before scripting |
| Risk | crowded, hard to show, may not work |

Then wait for the pick.

## Scheduled mode

When started by a timer (the prompt says "scheduled" or no user is present):
- Do not ask questions. Do not run paid scans beyond what `scan.json` already ran.
- Write the research file as usual, plus `<workspace>/_research/latest.md`: the top 5 topics, one line each, and the date.
- Never start a script, build or post. The user picks next time they open a session.

## YouTube keyword lane (optional)

If the user exports keyword CSVs from a YouTube tool into `<profile home>/keyword-banks/`:

```bash
python3 scripts/rank_keywords.py --top 25
python3 scripts/rank_keywords.py --bank <file-name-without-.csv> --json
```

Optional filters live in `<profile home>/keyword-banks/config.json` (see the script's help). Report with `references/output-brief.md`.

## Mark the use

Mark each finding `video`, `short`, `written`, `newsletter` or `all`. A news item with nothing to show is written or newsletter only.
