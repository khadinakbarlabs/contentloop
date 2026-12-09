---
name: schedule
description: 'Turns on research that runs by itself: a daily or weekly scan of the user''s creators, trends and searches with Apify, then an AI analysis that leaves a ready topic list. Works with the host''s scheduled tasks (Claude desktop, Codex), or with cron / launchd on any computer. Use for "run research every Monday", "schedule the scan", "daily trends", "automate my research", "stop the schedule", "is my schedule running".'
---

# Contentloop: schedule

Two parts run on a timer:
1. **Scan** — `node <plugin root>/scripts/scan.mjs`. No AI needed, hard spend caps, saves raw data to `<profile home>/raw/<date>/`.
2. **Analyse** — the `research` skill in scheduled mode reads the scan and writes `<workspace>/_research/latest.md`.

## Before turning it on

1. `node <plugin root>/scripts/contentloop.mjs doctor` must say Ready. Timers run as the same user, so they use the same `apify login`: no key file is needed. If the timer runs on another machine or account, that account must run `apify login` once too. Never write a key yourself.
2. `node <plugin root>/scripts/scan.mjs --dry-run` must list at least one job, with no skips the user cares about.
3. Say the max cost per run (from the dry run) times runs per month, and get a yes.

## Pick the timer the host supports

Ask which one if more than one fits. Recommended first.

| Host | How |
|---|---|
| Claude desktop / Cowork | Create a scheduled task with the prompt below and the chosen time. The computer must be awake. |
| Codex app | Create an automation with the prompt below. |
| Claude Code CLI on a computer that stays on | cron or launchd running the scan, then `claude -p "<prompt below>"` |
| Codex CLI | cron running the scan, then `codex exec "<prompt below>"` |
| Any computer, scan only | cron or launchd running the scan; analyse when the user next opens a session |

Scheduled prompt:

```
Use the Contentloop research skill in scheduled mode. Read today's scan in my profile home's raw folder, write the topics file and _research/latest.md. Do not ask questions, do not spend beyond scan.json, do not post anything.
```

### cron (macOS / Linux), weekly Monday 8:00

```cron
0 8 * * 1 cd "<plugin root>" && /usr/bin/env node scripts/scan.mjs >> "$HOME/.contentloop/scan.log" 2>&1
```

Use the full path to `node` (`which node`) if cron cannot find it. Add the AI step on another line 15 minutes later only if the user wants headless analysis and accepts that it uses their AI plan.

### launchd (macOS, catches up after sleep)

Write `~/Library/LaunchAgents/com.contentloop.scan.plist` with `ProgramArguments` = node path + `<plugin root>/scripts/scan.mjs`, `StartCalendarInterval` = the chosen day and time, and `StandardOutPath` = `~/.contentloop/scan.log`. Show the file to the user, then load it with `launchctl load`.

## After turning it on

- Record in `profile.md`: `schedule: weekly Mon 08:00 via <timer>`.
- Run the scan once now so the user sees real output and real cost.
- Status check ("is it running?"): read the newest `raw/<date>/_summary.json` and `scan.log`; report the last run date, items and cost.
- Stop: remove the task, cron line or launchd job, and set `schedule: off`.

## Rules

- A timer never posts, sends, renders or buys anything. It only scans and writes files.
- Spend stays under `maxRunUsd` in `scan.json`. Raising it needs the user's yes.
- If a run fails twice in a row, the next interactive session reports it first.
