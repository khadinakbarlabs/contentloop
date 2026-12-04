# Contributing

Thanks for helping. Contentloop is plain Markdown skills plus two small Node scripts, so most changes are writing changes.

## Good contributions
- A new short or long-video format, with a script shape, shots and checks (add a file under `skills/<branch>/references/`).
- A new content type as its own skill (`skills/<name>/SKILL.md` + `agents/openai.yaml`), and a row in the router table.
- Better inputs for the six Contentloop actors in `skills/research/references/trend-scan.md` and `templates/profile/scan.json`. Check the actor's input schema and price first and say the date. Contentloop only runs `khadinakbar/*` actors listed in `ALLOWED_ACTORS` (`scripts/lib.mjs`); a pull request that adds another scraper will not be merged.
- Fixes for agents that read the skills wrong.

## Rules
- No personal data, real API keys, private paths or someone else's scraped content in the repo.
- Skills are written in plain words (8th-grade level), short sentences, tables over long paragraphs.
- Keep each `SKILL.md` under about 250 lines; move detail into `references/`.
- Every skill keeps the safety rules: stops before paid or public steps, drafts only, true claims only.
- Scripts: Node 18+, no dependencies, never print secrets.

## Before you open a pull request
```bash
node --check scripts/*.mjs
node --test tests/*.test.mjs
node scripts/scan.mjs --dry-run --config templates/profile/scan.json
```
Then describe what you changed and how you tested it with a real agent.
