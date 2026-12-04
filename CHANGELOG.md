# Changelog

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
