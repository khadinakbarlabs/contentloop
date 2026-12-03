# Contentloop

**An AI content team in one plugin.** It finds what's trending in your niche on a schedule, helps you make any kind of content from it, writes the titles and post copy, and checks the results a week later so your next topic is better.

It works in Claude Code, Codex, Gemini CLI, Cursor, GitHub Copilot, OpenCode and any agent that reads `AGENTS.md`. It stops for your OK before anything costs money or goes public.

```
 research ──▶ pick a topic ──▶ make it ──▶ package ──▶ post copy ──▶ 7-day check
    ▲              (you)                     (you OK the script and the final file)        │
    └─────────────────────────────── lessons feed the next scan ◀───────────────────────────┘
```

## What it makes

| Content | Skill | You get |
|---|---|---|
| Topic ideas | `research` | 5–10 topics with real evidence: top posts, rising searches, new projects |
| Long YouTube videos | `long-video` | research, outline, then a filming plan, a code-built video, or an editor brief |
| Shorts, Reels, TikToks | `short-reel` | 5 scored hooks, a script in a proven format, then film / build / editor brief |
| Podcasts | `podcast` | episode outline, interview questions, show notes, chapters, the best clips |
| Carousels | `carousel` | slide plan, slides rendered to PNG / PDF, caption |
| Threads, posts, articles | `written-post` | X threads and articles, LinkedIn, Threads, Bluesky, Reddit, blog / SEO |
| Newsletters | `newsletter` | weekly issue or written companion, subject lines, pre-send check |
| Titles and thumbnails | `packaging` | ranked titles, thumbnail briefs or covers, descriptions, tags, chapters |
| Post copy | `distribution` | captions for every platform, pinned comments, DM replies, a repurpose plan |
| Learning | `loop` | a stats check 7 days after posting, and lessons for next time |
| Research on a timer | `schedule` | daily or weekly scans that leave a ready topic list |

You don't need to remember skill names. Say what you want ("make a short about this", "turn my last video into a thread and a carousel") and the `contentloop` front door picks the right skill.

## Before you start: an Apify key (required)

Contentloop's research runs on [Apify](https://apify.com?fpr=khadin), a service that collects public posts, transcripts and trends. **Research and scheduled scans will not run without a key.**

1. Make an account at [apify.com](https://apify.com?fpr=khadin). The free plan includes monthly credit.
2. Copy your key: Apify Console → Settings → API & Integrations.
3. Save it on your computer, **not in an AI chat**:
   ```bash
   echo 'export APIFY_TOKEN="paste-your-key-here"' >> ~/.zshrc   # or ~/.bashrc
   ```
   For scheduled scans, also put `APIFY_TOKEN=...` in `~/.contentloop/.env` and run `chmod 600 ~/.contentloop/.env`.
4. Check it:
   ```bash
   node scripts/check-setup.mjs
   ```

**What it costs:** a weekly scan of about 7 creators with transcripts plus Google Trends cost $0.30 in our test. Every job has a hard dollar cap in `scan.json`, and the whole run has one too.

## Install

You need [Node.js 18+](https://nodejs.org). Pick your agent:

**Claude Code** (also Claude desktop and Cowork)
```
/plugin marketplace add khadinakbarlabs/contentloop
/plugin install contentloop@contentloop
```

**Gemini CLI**
```bash
gemini extensions install https://github.com/khadinakbarlabs/contentloop
```

**Codex**
```bash
git clone https://github.com/khadinakbarlabs/contentloop ~/contentloop
mkdir -p ~/.codex/skills && ln -s ~/contentloop/skills/* ~/.codex/skills/
```

**Cursor, GitHub Copilot, OpenCode, Windsurf and others**
```bash
npx skills add khadinakbarlabs/contentloop
```
Or clone the repo and open it: these agents read `AGENTS.md`, which points them to the skills.

## First run

Tell your agent:

> Set up Contentloop for my channel.

It checks your Apify key, then asks a few short rounds of questions (at most 4 at a time): your niche, your channels, creators you look up to, how you make videos (film yourself, code-built, or an editor), your spend caps, and whether research should run on a schedule. Your answers go into a **private profile** at `~/.contentloop/`. Nothing personal is ever written into the plugin.

Then try:

> Find me 5 to 10 topics for my next short.
> Make a short about topic 2.
> Write the captions for Instagram, TikTok and YouTube.
> Turn this video into a thread, a carousel and a newsletter.
> How did last week's short do?

## Research on a schedule

> Run my research every Monday at 8am.

The `schedule` skill sets it up with whatever your computer and agent support: Claude desktop scheduled tasks, Codex automations, or cron / launchd. Each run does two things:

1. `scripts/scan.mjs` scrapes your sources with Apify. No AI needed, safe for timers, stops at your dollar caps.
2. Your agent reads the results and writes `_research/latest.md` with the top topics.

A timer never posts, renders or buys anything. Try it by hand first:

```bash
node scripts/scan.mjs --dry-run   # what would run and the most it can cost
node scripts/scan.mjs             # run it now
```

## Built-in safety

- **Stops for your OK** at the topic, the script, the final file and before anything is posted.
- **Drafts only.** Nothing is posted, sent or scheduled on a platform without your yes for that post.
- **Spend caps** per scan, per job and per piece. Every paid step is logged in `costs.csv`.
- **True claims only.** Real results are marked [REAL], examples [EXAMPLE]. No "trends" from the AI's memory.
- **Privacy checks** on screenshots and drafts. Keys never go in a chat, a profile or the repo.
- **Resume anywhere.** Every piece has a `STATUS.md`, so a new session or a different agent can pick up where the last one stopped.

## Make videos your way

Set `make` in your profile:

| Mode | For | Contentloop gives you |
|---|---|---|
| `film` | you record yourself | script by take, teleprompter text, shot list, b-roll list, edit notes |
| `build` | code-built video, no camera | voice, captions timed to each word, scenes built with [HyperFrames](https://www.npmjs.com/package/hyperframes) (or Remotion), render |
| `editor` | you work with an editor | a full edit brief per section |

## What's in the repo

```
skills/            one folder per skill (SKILL.md + references/ + agents/openai.yaml)
scripts/           check-setup.mjs (key check), scan.mjs (scheduled scans), lib.mjs
templates/profile/ starting files for your private profile, including scan.json
AGENTS.md          instructions for any AI agent
.claude-plugin/    Claude Code plugin + marketplace
.codex-plugin/     Codex plugin
gemini-extension.json
```

Your data lives outside the repo:

```
~/.contentloop/    profile.md, sources.md, scan.json, lessons.md, costs.csv, raw/ scans, .env
<your workspace>/  the pieces you make, with STATUS.md in each
```

Set `CONTENTLOOP_HOME` to keep the profile somewhere else (for example inside a sandboxed app's working folder).

## FAQ

**Do I need to know how to code?** No. You talk to your agent in plain words. The scripts run for you.

**Does it post for me?** No, on purpose. It writes everything and stops. You post.

**Which niches does it work for?** Any. The examples lean toward tech and AI tools, but the formats (stories, how-tos, before/after, myth vs fact, lists) work everywhere.

**Can I use it without Apify?** The writing, packaging and post-copy skills work on your own topics, but research and scheduled scans need the key, and setup asks for it first.

**Where's my data?** On your computer, in `~/.contentloop/` and your workspace. The plugin sends your Apify key only to Apify.

## Contributing

New formats, content types and verified scraper inputs are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT © Khadin Akbar. The Apify links in this README are affiliate links; a plain [apify.com](https://apify.com) link works the same.
