# Contributing

Thanks for helping. Contentloop is plain Markdown skills plus a small Node command line (`scripts/contentloop.mjs`), so most changes are writing changes.

## Good contributions
- A new short or long-video format, with a script shape, shots and checks (add a file under `skills/<branch>/references/`).
- A new content type as its own skill (`skills/<name>/SKILL.md` + `agents/openai.yaml`), and a row in the router table.
- Better inputs for the six Contentloop actors in `skills/research/references/trend-scan.md` and `templates/profile/scan.json`. Check the actor's input schema and price first and say the date. Contentloop only runs the `khadinakbar/*` actors listed in `RESEARCH_ACTORS` and VibeLeads (`scripts/lib.mjs`); a pull request that adds another scraper will not be merged.
- Fixes for agents that read the skills wrong.

## Rules
- No personal data, real API keys, private paths or someone else's scraped content in the repo.
- Skills are written in plain words (8th-grade level), short sentences, tables over long paragraphs.
- Keep each `SKILL.md` under about 250 lines; move detail into `references/`.
- Every skill keeps the safety rules: stops before paid or public steps, drafts only, true claims only.
- Scripts: Node 20+, no dependencies, never print secrets. Apify access only through the Apify CLI login.

## Before you open a pull request
```bash
npm run check
npm test
node scripts/contentloop.mjs scan --dry-run --config templates/profile/scan.json
```
Then describe what you changed and how you tested it with a real agent.
