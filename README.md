# Contentloop

**An AI content team in one plugin.** It finds what's working in your niche, helps you make the piece, writes the titles and post copy, and checks the results a week later so your next topic is better.

![License: MIT](https://img.shields.io/badge/license-MIT-e2552b) ![Node 20+](https://img.shields.io/badge/node-20%2B-151515) ![Works in](https://img.shields.io/badge/works%20in-Claude%20Code%20·%20Codex%20·%20Gemini%20CLI%20·%20Cursor%20·%20any%20AGENTS.md%20agent-6f6c66)

It stops for your OK before anything costs money or goes public. It never posts for you.

```mermaid
flowchart LR
    R["🔎 Research<br/>what's working now"] --> P{"🧑 You pick<br/>a topic"}
    P --> M["🎬 Make it<br/>video · short · post · newsletter"]
    M --> OK{"🧑 You OK<br/>script + final file"}
    OK --> K["🏷️ Package<br/>titles · covers · post copy"]
    K --> C["📈 7-day check<br/>what worked"]
    C -- "lessons feed the next scan" --> R
```

---

## Start in 3 steps

| | Do this | Time |
|---|---|---|
| **1** | [Install Contentloop for your agent](#1-install-for-your-agent): one command, or paste one prompt | 1 min |
| **2** | [Log in to Apify](#2-log-in-to-apify) with `apify login`: your browser opens, no key to copy | 3 min |
| **3** | Open a new chat and say **"Set up Contentloop for my channel."** | 5 min of questions |

Then ask for anything: *"Find me 5 to 10 topics for my next short."*

---

## 1. Install for your agent

### Easiest: paste one prompt

Works in any coding agent (Claude Code, Codex, Gemini CLI, Cursor, Windsurf, Cline). Paste this into a chat:

```text
Set up Contentloop on this computer. Contentloop is a free, open-source (MIT) AI content team plugin:
https://github.com/khadinakbarlabs/contentloop

1. Check `node --version`. If Node is missing or older than 20, install Node 20+ first
   (macOS: brew install node, Windows: winget install -e --id OpenJS.NodeJS.LTS, Linux: https://nodejs.org).
2. Run this (it needs internet). Replace AGENT with claude, codex or gemini if that is what you are,
   otherwise with other:
   npx -y github:khadinakbarlabs/contentloop setup --agent AGENT
   It installs the Apify CLI if it can, checks my Apify login, makes my private profile and installs the plugin.
3. If it says the Apify login is missing, tell me to run  apify login  in my own terminal
   (my browser opens, I sign in). Never ask me for an API key. Then run step 2 again.
4. When the last line says "setup: ready", tell me to start a new chat and say
   "Set up Contentloop for my channel."
```

### Or pick your agent

<details open>
<summary><b>Claude Code</b> (also Claude desktop and Cowork)</summary>

Type these inside Claude Code, one at a time:

```text
/plugin marketplace add khadinakbarlabs/contentloop
```

```text
/plugin install contentloop@contentloop
```

From a terminal instead: `claude plugin marketplace add khadinakbarlabs/contentloop && claude plugin install contentloop@contentloop`

Start a new session so the skills load.
</details>

<details>
<summary><b>Codex</b></summary>

```bash
codex plugin marketplace add khadinakbarlabs/contentloop && codex plugin add contentloop@contentloop
```

Start a new Codex session. You can also call a skill by name, for example `$contentloop` or `$short-reel`.
</details>

<details>
<summary><b>Gemini CLI</b></summary>

```bash
gemini extensions install https://github.com/khadinakbarlabs/contentloop
```

Restart Gemini CLI. It reads `GEMINI.md`, which sends it to the skills.
</details>

<details>
<summary><b>Cursor, GitHub Copilot, OpenCode, Windsurf, Cline and others</b></summary>

```bash
npx skills add khadinakbarlabs/contentloop
```

Or clone the repo and open the folder: these agents read `AGENTS.md`, which points them to the skills.
</details>

<details>
<summary><b>Terminal only (no agent yet)</b></summary>

```bash
npx -y github:khadinakbarlabs/contentloop setup
```

Add `--agent claude`, `--agent codex` or `--agent gemini` to install the plugin too. Add `--no-install` to print install commands instead of running them, or `--no-login` to skip the `apify login` step.
</details>

---

## 2. Log in to Apify

**Research needs this.** Contentloop finds trends with [Apify](https://apify.com?fpr=khadin), using **your own** account, so you see every run and charge in your Apify Console. You log in once with the Apify CLI: no key to copy, nothing to paste into an AI chat.

1. Make an account at [apify.com](https://apify.com?fpr=khadin). The free plan comes with monthly credit.
2. Install the Apify CLI:
   ```bash
   brew install apify-cli        # macOS
   npm install -g apify-cli      # Windows, Linux, or any system with Node 20+
   ```
3. Log in. Your browser opens; sign in and approve:
   ```bash
   apify login
   ```
4. Check everything:
   ```bash
   npx -y github:khadinakbarlabs/contentloop doctor
   ```

The doctor prints one line per check. When the last line says **Ready**, you're set:

```text
OK   Node.js: 22.12.0
OK   Apify CLI: apify-cli 1.13.0
OK   Apify login: works (account yourname, plan FREE)
OK   Profile: /Users/you/.contentloop
OK   Scan config: scan.json found, every job uses an allowed actor
OK   ffmpeg (optional, video checks): found

Ready. Research and scheduled scans can run.
```

Your agent runs the doctor at the start of every session too. If the login is missing or expired, it stops and asks you to run `apify login` again.

---

## 3. First chat

Open a new chat and say:

> Set up Contentloop for my channel.

It checks your Apify login, then asks a few short rounds of questions (never more than 4 at a time): your niche, your channels, creators you look up to, how you make videos, your spend caps, and whether research should run on a schedule. Your answers go into a **private profile** at `~/.contentloop/`. Nothing personal goes into the plugin.

---

## What to say

You don't need skill names. Say what you want, and the `contentloop` front door picks the skill.

| Say this | You get | Skill |
|---|---|---|
| "Find me 5 to 10 topics for my next short." | topics with proof: top posts, rising searches, new projects | `research` |
| "Make a short about topic 2." | 5 scored hooks, a ~150-word script, then a filming plan, a built video or an editor brief | `short-reel` |
| "Make a YouTube video about this." | research, outline, then film / build / editor brief, section by section | `long-video` |
| "Plan a podcast episode with [guest]." | outline, questions, show notes, chapters, best clips | `podcast` |
| "Turn this into a carousel." | slide plan, slides as PNG / PDF, caption | `carousel` |
| "Turn my last video into a thread." | X threads and articles, LinkedIn, Threads, Bluesky, Reddit, blog posts | `written-post` |
| "Write this week's newsletter." | the issue, subject lines, a pre-send check | `newsletter` |
| "Give me titles and a thumbnail idea." | ranked titles, cover briefs, description, tags, chapters | `packaging` |
| "Write the captions for Instagram, TikTok and YouTube." | captions per platform, pinned comment, DM replies, which file goes where | `distribution` |
| "Who commented SYSTEM on my last reel but got no DM?" | a checked list of people still waiting, with drafts for you to send | `distribution` |
| "Find me 10 gyms in Austin that need short videos." | businesses that need your service, why each fits, a short pitch for each | `clients` |
| "How did last week's short do?" | a 7-day stats check and one lesson for next time | `loop` |
| "Run my research every Monday at 8am." | a timer that leaves a fresh topic list | `schedule` |

### Make videos your way

Set `make` in your profile (onboarding asks):

| Mode | For | You get |
|---|---|---|
| `film` | you record yourself | script by take, teleprompter text, shot list, b-roll list, edit notes |
| `build` | no camera, built in code | voice, word-timed captions, scenes in [HyperFrames](https://www.npmjs.com/package/hyperframes), [MotionFrames](https://github.com/khadinakbarlabs/motionframes) (animated) or Remotion, then render |
| `editor` | you work with an editor | a full edit brief per section |

---

## Find clients with VibeLeads

Reels get you seen. Clients pay the bills. If you sell a content service (editing, reels for local businesses, social media, newsletters), say:

> Find me 10 local businesses that need short videos.

The `clients` skill uses [VibeLeads](https://apify.com/khadinakbar/vibeleads?fpr=khadin), a lead finder on Apify, through the same Apify login. It:

1. asks what you sell, to whom and where (or reads your profile),
2. shows the price of the search **before** buying any leads, and waits for your yes and budget,
3. saves `LEADS.md` (each business with the real reason it fits: quiet social account, an open job, no website) and `PITCHES.md` (a short first message and one follow-up each).

Nothing is sent for you. You send or approve every message.

---

## Research on a schedule

> Run my research every Monday at 8am.

1. `scan.mjs` checks your Apify login, then runs the research actors on your sources.
2. The `research` skill reads the scan and writes `<workspace>/_research/latest.md`.
3. Next time you say "find me topics", the list is ready.

Try it by hand first:

```bash
node scripts/contentloop.mjs scan --dry-run   # what would run, and the most it can cost
node scripts/contentloop.mjs scan             # run it now
```

<details>
<summary><b>The six research actors, and what they cost</b></summary>

Research runs only these six actors, made by Khadin Akbar for this kind of research. The list is built into the code (`RESEARCH_ACTORS` in `scripts/lib.mjs`), and any other actor is refused.

| Actor | What it gets you | Price per result (Apify Free plan, checked 2026-12-04) |
|---|---|---|
| [Instagram Reels Scraper](https://apify.com/khadinakbar/instagram-reels-scraper?fpr=khadin) | Reels from creators you watch: plays, likes, comments, caption | $0.0015 per reel |
| [TikTok Video Search Scraper](https://apify.com/khadinakbar/tiktok-video-search-scraper?fpr=khadin) | TikTok videos for a keyword or hashtag, with views and likes | $0.0005 per video |
| [YouTube Shorts Scraper](https://apify.com/khadinakbar/youtube-shorts-scraper?fpr=khadin) | Shorts for a keyword or channel, with views and transcripts | $0.02 per Short, plus $0.005 per transcript |
| [YouTube Transcript Extractor](https://apify.com/khadinakbar/youtube-transcript-extractor?fpr=khadin) | Long videos: what was said, plus views and dates | $0.005 per transcript |
| [Google Trends Scraper](https://apify.com/khadinakbar/google-trends-scraper?fpr=khadin) | Searches that are rising fast for your terms | $0.003 per row |
| [GitHub Deep Scraper](https://apify.com/khadinakbar/github-deep-scraper?fpr=khadin) | New projects getting stars fast (for tech niches) | $0.00015 per repo |

Each actor also charges a tiny start fee. Paid Apify plans pay the same or less. Prices can change; the actor pages show today's price.

Every job in your `scan.json` has a dollar cap, and so does the whole scan. With the starting settings one scan is capped at **$1.00**, and Apify stops each job at its cap. Most jobs start switched off, so a first scan (Instagram + Google Trends) is capped at $0.40.
</details>

---

## If something goes wrong

Run the doctor first. It tells you which line to fix.

```bash
npx -y github:khadinakbarlabs/contentloop doctor
```

| The doctor says | Do this |
|---|---|
| `NEED Node.js` | Install Node 20+ from [nodejs.org](https://nodejs.org) (macOS: `brew install node`). |
| `NEED Apify CLI: not installed` | `brew install apify-cli` or `npm install -g apify-cli` |
| `NEED Apify login: not logged in` | Run `apify login` in your own terminal. |
| `NEED Apify login: Apify rejected the login` | Your login expired. Run `apify login` again. |
| `NEED Scan config` | `scan.json` names an actor Contentloop doesn't run, or isn't valid JSON. Ask your agent to "fix my scan.json". |
| Your agent doesn't know Contentloop | Start a new chat after installing. In Cursor and others, open the cloned folder so the agent reads `AGENTS.md`. |

---

## Built-in safety

- **Stops for your OK** at the topic, the script, the final file and before anything is posted.
- **Drafts only.** Nothing is posted, sent or scheduled without your yes for that post.
- **Spend caps** per scan, per job and per piece. Every paid step is logged in `costs.csv`.
- **Only its own actors.** Research runs only the six actors above, and client finding only VibeLeads. Anything else is refused.
- **No keys to handle.** Apify access is your `apify login`. Contentloop never asks for, stores or prints a key.
- **True claims only.** Real results are marked [REAL], examples [EXAMPLE]. No "trends" from the AI's memory.
- **Resume anywhere.** Every piece has a `STATUS.md`, so a new session or a different agent picks up where the last one stopped.

<details>
<summary><b>What Contentloop sends, and where</b></summary>

- **To Apify only** (`api.apify.com`): the token of your Apify CLI login (read with `apify auth token`, kept in memory), one login check (`GET /users/me`), and the runs you allow: the actor name, its inputs from your `scan.json` (creator names, search terms) and a dollar cap. Results are saved on your computer in `~/.contentloop/raw/`.
- **Nowhere else.** The scripts make no other network calls, collect no usage data, and never print your token.
- **What your agent does** (reading public pages, writing files) happens in your own agent session, under its own rules.
</details>

<details>
<summary><b>Where your files live</b></summary>

```
~/.contentloop/    profile.md, sources.md, scan.json, lessons.md, costs.csv, raw/ scans
~/.apify/          your Apify CLI login (made by apify login, not by Contentloop)
<your workspace>/  the pieces you make, with STATUS.md in each
```

Set `CONTENTLOOP_HOME` to keep the profile somewhere else (for example inside a sandboxed app's working folder).
</details>

<details>
<summary><b>What's in the repo</b></summary>

```
skills/            one folder per skill (SKILL.md + references/ + agents/openai.yaml)
scripts/           contentloop.mjs (setup, doctor, init, scan), doctor.mjs, setup.mjs, scan.mjs,
                   lib.mjs (Apify CLI login, allowed actors), check-setup.mjs (old name for doctor)
tests/             npm test
templates/profile/ starting files for your private profile, including scan.json
AGENTS.md          instructions for any AI agent
.claude-plugin/    Claude Code plugin + marketplace
.codex-plugin/     Codex plugin
.agents/plugins/   Codex marketplace
gemini-extension.json, GEMINI.md   Gemini CLI extension
```
</details>

---

## FAQ

**Do I need to know how to code?** No. You talk to your agent in plain words. The scripts run for you.

**Does it post for me?** No, on purpose. It writes everything and stops. You post.

**Which niches does it work for?** Any. The examples lean toward tech and AI tools, but the formats (stories, how-tos, before/after, myth vs fact, lists) work everywhere.

**Can I use it without Apify?** Not for research. Logging in with the Apify CLI is step 2, and Contentloop waits until it works.

**Why the Apify CLI and not an API key?** `apify login` signs you in through your browser, so no key passes through a chat, a file or your shell history. Log out any time with `apify logout`.

**Can I switch agents halfway?** Yes. Your profile and every piece's `STATUS.md` live on your computer, so Codex can finish what Claude Code started.

---

## Contributing

New formats, content types and better inputs for the six actors are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT © Khadin Akbar. See `NOTICE` and `THIRD_PARTY_NOTICES.md` for the tools Contentloop calls. The Apify and VibeLeads links in this README are affiliate links; a plain [apify.com](https://apify.com) link works the same. VibeLeads and the six research actors are made by the author of Contentloop.

Sister project: [MotionFrames](https://github.com/khadinakbarlabs/motionframes), animated shorts from one spec file. Contentloop can use it as the build engine for animated reels.
