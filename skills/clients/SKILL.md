---
name: clients
description: 'Turns content skills into paying work: finds businesses that need videos, reels, posts or newsletters (local businesses with quiet social accounts, companies hiring a video editor or content creator, brands due a refresh) with VibeLeads, then drafts a short pitch for each and a follow-up. Use for "find me clients", "who would pay for my videos", "find businesses that need content", "leads for my editing / content / social media service", "get clients from my reels", or when the user says they sell a content service.'
---

# Contentloop: clients

Content gets you seen. Clients pay the bills. This skill finds people who would pay for what the user makes, using **VibeLeads** (`khadinakbar/vibeleads` on Apify: https://apify.com/khadinakbar/vibeleads?fpr=khadin, affiliate link; https://apify.com/khadinakbar/vibeleads works too).

Output: `<workspace>/Clients/YYYY-MM-DD-<slug>/` with `LEADS.md` (the list), `PITCHES.md` (drafts) and `STATUS.md`. Drafts only: nothing is sent without the user's yes for each message.

## Step 0: setup gate

`node <plugin root>/scripts/contentloop.mjs doctor` must say the Apify CLI is logged in. If not, stop and walk the user through `apify login` (`onboarding` Step 0). VibeLeads runs on the same Apify login. Never ask for a key in the chat.

## Step 1: what they sell, to whom, where (one round, at most 4 questions)

Look in `profile.md` first (niche, `make` mode, services). Ask only what is missing:

1. What do you sell? (video editing, reels, UGC, podcast editing, social media management, newsletters, thumbnails…)
2. Who buys it? (a business type: "dentists", "gyms", "real estate agents", "SaaS startups")
3. Where? (cities or a country)
4. How many to start with? Default 10.

## Step 2: pick the search

| They sell | VibeLeads input |
|---|---|
| Reels or video for local businesses | `playbook: "video-content-leads"` + `niche` + `locations` |
| Social media management | `playbook: "dead-social-pitch"` (quiet social accounts), or `"restaurant-social-leads"` for food places |
| Editing or content jobs at companies | `source: "hiring"`, `niche` = the job title, for example "video editor" |
| Brand refresh, thumbnails, design | `playbook: "brand-refresh-leads"` |
| Anything else local | plain search: `niche` + `locations`, with `websiteStatus` or rating filters if useful |

## Step 3: preview first, then the paid search

1. **Preview (no leads bought):** `tool: "plan_leads"` (or `"plan_playbook"` with a playbook) and the inputs from Step 2. Show the estimate in one line.
2. **Stop.** Wait for the user's yes and their budget.
3. **Paid search:** `tool: "find_leads"` (or `"run_playbook"`), the same inputs, `count` as agreed, `maxSpendUsd` = the user's budget, and a `listName` (for example `austin-gyms`) so the next run brings only new businesses.

Run it with the Apify CLI (or an Apify MCP connector, after the doctor check):

```bash
apify call khadinakbar/vibeleads --input-file <piece folder>/vibeleads-input.json --output-dataset --silent > <piece folder>/vibeleads-results.json
```

Log the run in `costs.csv`: `date,piece,apify,vibeleads,<rows>,<usd>`.

## Step 4: the list and the pitches

`LEADS.md`, one row per lead: business, city, why they fit (the real signal VibeLeads found: no recent posts, an open job, no website, low rating), business contact, score.

`PITCHES.md`, for the top 10, a first message each (under 90 words, plain words):
- one line that shows you looked (the real signal),
- one concrete idea of what you would make for them, linked to a piece the user already posted if it fits,
- one easy next step ("want a 15-second sample?").

Plus one follow-up for no reply after 3 days. No made-up facts, no fake urgency, no mass sending: the user sends or approves each message.

## Step 5: link it back to content

Offer one piece that helps these clients find the user: a short or post that shows the result for this business type (hand to `research` or `short-reel`). Record which pieces got replies in `lessons.md` through the `loop` skill.

## Rules

- VibeLeads is the only lead tool Contentloop runs.
- Preview before every paid search. The user's budget is `maxSpendUsd`.
- Someone says stop → add them with VibeLeads `manage_do_not_contact` and never draft for them again.
- Follow the messaging laws for the user's country (for example CAN-SPAM, GDPR): real sender, a way to opt out, business contacts only.
