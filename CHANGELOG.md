# Changelog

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
