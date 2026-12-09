# Changelog

## 0.4.0
- **Apify CLI login is required for research.** Install the Apify CLI and run `apify login` (a browser sign-in). The scripts read that login with `apify auth token`, check it with Apify, and ignore `APIFY_TOKEN`, so no key is ever copied, pasted or kept in a `.env` file.
- **One command line, set up in one step** (the MotionFrames way): `npx -y github:khadinakbarlabs/contentloop setup --agent claude|codex|gemini` checks Node 20+, installs the Apify CLI when it can (Homebrew, or npm when its global folder is yours), opens `apify login`, makes the private profile from the templates (never overwrites), keeps a stable copy when run through npx, and installs the plugin for your agent. `contentloop doctor` replaces `check-setup.mjs` (still works), `contentloop scan` runs `scan.mjs`, `contentloop init` makes the profile.
- **New `clients` skill with VibeLeads** (`khadinakbar/vibeleads`): finds businesses that need your videos, reels, posts or newsletters, previews the price before any paid search, and drafts short pitches. VibeLeads is allowed only for client finding; `scan.json` still takes only the six research actors (`RESEARCH_ACTORS`).
- **Comment-to-DM follow-up** in `distribution` (`references/comment-dm-followup.md`): after a "comment KEYWORD" post, check every 1–2 days for 7 days, search each commenter in Instagram Direct before any DM (Business Suite's "Send message" button is not reliable), treat a public "Sent!" reply as true, never send a second private reply, default to not sending, and log everyone in `DM-LOG.md`. `short-reel` points to it.
- Packaging for every agent: `package.json` with a `contentloop` bin and a files list, Codex marketplace (`.agents/plugins/marketplace.json`), `GEMINI.md` for Gemini CLI, `NOTICE` and `THIRD_PARTY_NOTICES.md`.
- MotionFrames is listed as a build engine for animated shorts.
- Node 20+ (the Apify CLI needs it).

**Upgrading:** install the Apify CLI, run `apify login`, then `node scripts/contentloop.mjs doctor`. You can delete `APIFY_TOKEN` from your shell profile and `~/.contentloop/.env`; Contentloop no longer reads it.

## 0.3.0
- Scraping now uses only six Apify actors by Khadin Akbar: `khadinakbar/instagram-reels-scraper`, `khadinakbar/tiktok-video-search-scraper`, `khadinakbar/youtube-shorts-scraper`, `khadinakbar/youtube-transcript-extractor`, `khadinakbar/google-trends-scraper`, `khadinakbar/github-deep-scraper`.
- One allowlist (`ALLOWED_ACTORS` in `scripts/lib.mjs`). `scan.mjs` and `check-setup.mjs` refuse a `scan.json` that names any other actor; the skills refuse too.
- The Apify key is the first step in every session. `scan.mjs` checks the key with Apify before any paid run, and an Apify MCP connector no longer skips the check.
- GitHub scans run through `khadinakbar/github-deep-scraper`; the built-in `github` job type and `GITHUB_TOKEN` are gone. Old `scan.json` files stop with a message that says what to change.
- New `scan.json` template with inputs checked against each actor's schema (2026-12-04), `$daysAgo:N` dates, and lower caps (at most $1.00 per scan).
- Instagram transcripts are no longer collected (the new actor has none). YouTube Shorts and long videos now come with transcripts.
- Tests: `npm test` (or `node --test tests/*.test.mjs`).

**Upgrading:** copy the jobs from `templates/profile/scan.json` into your `scan.json` and fill the placeholders again. TikTok is now searched by keyword or hashtag, not by creator.

## 0.2.0 — first public release
- Apify key required before research; `scripts/check-setup.mjs` checks it without printing it.
- Scheduled research: `scripts/scan.mjs` (hard spend caps, cron-safe) and the `schedule` skill.
- New content types: `podcast`, `carousel`, `written-post` (X threads and articles, LinkedIn, Threads, Bluesky, Reddit, blog / SEO).
- Six more short formats for any niche; film / build / editor modes for videos.
- Works across agents: Claude Code plugin + marketplace, Codex plugin, Gemini CLI extension, `AGENTS.md` for everyone else.
- Resume from `STATUS.md` in every piece folder.
- Generic keyword ranker with optional allow / block / boost config.

## 0.1.x — private
- Router, onboarding, research, long video, short / reel, packaging, distribution, newsletter, loop.
