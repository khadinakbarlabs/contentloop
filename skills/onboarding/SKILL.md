---
name: onboarding
description: 'First-run setup and later updates for Contentloop: gets and checks the Apify API key first, then asks about channels, content types, niche, sources, voice, how pieces get made, stops, spend caps and the research schedule, and saves a private profile every branch reads. Use when no Contentloop profile exists, or the user says "set up Contentloop", "add a creator to my sources", "change my spend cap", "change my schedule", "update my profile", "add a topic".'
---

# Contentloop: onboarding and profile

Profile home = `$CONTENTLOOP_HOME` if set, else `~/.contentloop/`. Templates: `<plugin root>/templates/profile/`.

## Step 0: the Apify key (required before anything else)

Contentloop's research runs on Apify, using six Apify actors made for it (listed in `research/references/trend-scan.md`). The user's own Apify key pays for them. Set it up before any other question, every time onboarding runs.

1. Run `node <plugin root>/scripts/check-setup.mjs`.
2. Apify line OK → say "Your Apify key works" and go on.
3. Apify line NEED → explain in plain words, then wait:
   - Apify is the service that collects public posts, trends and transcripts for research. New accounts get free monthly credit. The default weekly scan is capped at $1.00, because every job and the whole scan have dollar caps.
   - Sign up: https://apify.com?fpr=khadin (affiliate link; plain https://apify.com works too).
   - Copy the key from Apify Console → Settings → API & Integrations.
   - Save it in a shell profile (`export APIFY_TOKEN="…"`) or in `<profile home>/.env` with `chmod 600`. Scheduled scans need the `.env` file, because timers do not read the shell profile.
   - **Do not paste the key into this chat.** If the user pastes it anyway: do not repeat it, do not write it into any file for them, tell them to save it themselves and rotate it in Apify Console.
4. Re-run the check. Continue only when the Apify line is OK. An Apify MCP connector does not replace this step: the key must be set and working first.

In a sandboxed app that cannot read the home folder (for example Cowork), put the profile folder in the working folder and set `CONTENTLOOP_HOME` to it.

## First run: questions

Ask in short rounds: at most 4 questions each, choices where possible, the recommended choice first. Skip anything you can find yourself (existing folders, past pieces, connected tools) and show what you found for a yes or no.

**Round 1, who and where**
1. Name or brand, and the niche in one line: what it is about and for whom.
2. Channels in use (tick all): YouTube long, Shorts, Instagram Reels, TikTok, podcast, carousels, X, LinkedIn, Threads/Bluesky, blog, newsletter (which tool).
3. How pieces get made: film yourself, code-built video (HyperFrames or Remotion), or a brief for an editor.
4. Workspace folder for projects and finished files.

**Round 2, inspiration**
5. Instagram creators and YouTube channels to watch (3–10 is plenty), plus podcasts, blogs or newsletters.
6. Search terms for Google Trends (up to 5), YouTube and TikTok (TikTok is searched by keyword or hashtag, not by creator), and GitHub searches if the niche is technical.
7. Where topics come from per content type: research, or the user's own backlog.

**Round 3, voice and look**
8. Voice: own recording, cloned voice (provider and voice name), text-to-speech, or none. On camera: face, avatar or faceless.
9. Tone, reading level, and words or claims never to use.
10. Audio rules (music or not, sound effects) and brand look (colours, fonts), if any.

**Round 4, how to run**
11. Stops: where to wait for an OK (default: topic, script, final file, publish).
12. Spend caps: research per run, voice per piece, other per piece.
13. Research schedule: off, daily or weekly (which day and time). Default: weekly, Monday 8am.
14. Default call to action, links to always include, tag rules, and stats sources for the 7-day check.

## What to write

| File | Holds |
|---|---|
| `profile.md` | the answers, laid out like the template |
| `sources.md` | creators, search terms, podcasts, newsletters, GitHub queries, with dates |
| `scan.json` | from the template, filled from `sources.md`; jobs without sources set to `"enabled": false`. Keep each job's `actor` as it is in the template: no other actors are allowed |
| `backlog.md` | the user's own topics: idea, researching, scripted, published |
| `content-map.md` | past pieces found in the workspace: type, format, folder |
| `lessons.md` | starts empty |
| `costs.csv` | header `date,piece,service,what,units,usd` |

Then:
1. Run `node <plugin root>/scripts/scan.mjs --dry-run` and show which jobs will run and the max cost. Fix anything it skips.
2. Show the finished `profile.md` and get a yes.
3. If a schedule was picked, hand over to the `schedule` skill to turn it on.
4. Offer the first research run now.

## Update mode

Change only the field asked for. Show before and after. A new source goes into `sources.md` with today's date **and** into the matching `scan.json` job. A new topic is a row in `backlog.md` with status `idea`.

## Rules

- Keys, passwords and tokens never go in the profile, a script, a draft or the chat. Only the variable name is recorded.
- The profile is private and is never committed to the plugin's repository.
