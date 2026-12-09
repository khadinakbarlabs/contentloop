# Contentloop 0.4.0: directory submission pack

Prepared 2026-12-04. Nothing here has been submitted. Every process step below comes from the official pages, read on 2026-12-04:

- Claude: [Submit your plugin](https://claude.com/docs/plugins/submit), [Publish to the directory](https://claude.com/docs/directory/publish), [Plugin pre-submission checklist](https://claude.com/docs/plugins/pre-submission-checklist), [Plugin manifest reference](https://code.claude.com/docs/en/plugins/manifest-reference)
- Codex: [Submitting a Codex plugin](https://developers.openai.com/codex/submit-plugins)

---

## Shared listing copy (ready to paste)

| Field | Value |
|---|---|
| Name (id) | `contentloop` |
| Display name | `Contentloop` |
| Short description (30 characters max) | `Research, make, post content` |
| Developer / author | `Khadin Akbar` |
| Category | `Productivity` |
| Repository | `https://github.com/khadinakbarlabs/contentloop` |
| License | MIT |
| Version | 0.4.0 |

**Long description (8th-grade level):**

> Contentloop is an AI content team for creators. First you log in to your own Apify account with the Apify CLI (a browser sign-in). Then it looks at what is doing well in your niche: top Reels, TikToks and YouTube Shorts, rising Google searches, and new GitHub projects. It turns that into 5 to 10 topic ideas, each with proof. Pick one, and it helps you make it: a long YouTube video, a Short or Reel, a podcast episode, a carousel, a thread or post, a blog article or a newsletter. It writes titles, thumbnail ideas and captions for each platform. A week after you post, it checks how the piece did and saves the lessons for next time. It can run research on a timer. It always stops for your OK before anything costs money or goes public, and it never posts for you.

**Privacy and data note (ready to paste):**

> Contentloop sends scrape requests to Apify (api.apify.com) using your own Apify CLI login. It only runs six Apify actors for research, plus VibeLeads when you ask it to find clients: Instagram Reels, TikTok search, YouTube Shorts, YouTube transcripts, Google Trends and GitHub. Your key stays in your own environment or in ~/.contentloop/.env. It is never printed, logged or sent anywhere else. Scrape results, your profile and your drafts are saved on your own computer. The plugin has no server, collects no usage data and sends nothing to the developer. Apify keeps run data under your own Apify account's data-retention settings.

**Install commands:**

| Agent | Command |
|---|---|
| Claude Code (until the directory listing is live) | `/plugin marketplace add khadinakbarlabs/contentloop` then `/plugin install contentloop@contentloop` |
| Claude (after listing) | Add it from the directory in claude.ai, Cowork or Claude Code |
| Codex (until the directory listing is live) | `git clone https://github.com/khadinakbarlabs/contentloop ~/contentloop && mkdir -p ~/.codex/skills && ln -s ~/contentloop/skills/* ~/.codex/skills/` |
| Codex (after listing) | Install from the Plugins directory in Codex |

**First step for every user:** install the Apify CLI, run `apify login`, then `node scripts/contentloop.mjs doctor` (README, "Step 1").

---

## 1. Claude plugin directory

**Where:** [claude.ai/directory/manage](https://claude.ai/directory/manage) → **Submit new** → **Plugin bundle**.

**Who can submit:** a paid claude.ai plan (Pro, Max, Ultra, Team or Enterprise; Owner role on Team/Enterprise). Your GitHub account must be connected on claude.ai in that same organization, with push access to `khadinakbarlabs/contentloop`. The first organization to submit a repository folder owns the listing, so submit from the account that should own it.

**Before you open the portal:** push this commit to `main`, then run `claude plugin validate .` (see validator results below).

### Form steps and values

| Step | Field | Value |
|---|---|---|
| Source | Repository | `khadinakbarlabs/contentloop` |
| Source | Plugin path (optional) | leave empty (the plugin is at the repository root) |
| Source | Branch or tag (optional) | `main` (or leave empty for the default branch) |
| Source | Validate | select **Validate**; fix anything marked **Blocking**, push, then **Re-validate** |
| Listing details | (read from `plugin.json` and `README.md`) | Name, description and README come from the repo. To change them, edit the repo and validate again |
| Data handling | Reads or stores personal data? | **Yes, on the user's own computer only**: a private profile (niche, channels, creator names to watch) in `~/.contentloop/`. Nothing is sent to the developer |
| Data handling | Sends data to services other than its declared connectors? | **Yes: Apify (`api.apify.com`)**, with the user's own Apify CLI login: actor runs with the user's search terms and creator names (and, for `clients`, the business type and city), plus one login check (`GET /users/me`). Disclosed in the README section "What Contentloop sends, and where" |
| Data handling | How long it keeps data | On the user's computer until the user deletes it. Apify run data follows the user's own Apify account retention |
| Data handling | Intended for people under 18? | **No** |
| Compliance | Contact email | Your choice (an address where Anthropic can reach you) |
| Compliance | Acknowledgements | Read and select all four |
| Review and submit | How new versions reach the directory | **GitHub push webhook** (default). Needs repo admin to set up |
| Review and submit | Auto-publish passing versions | Your choice. A reviewer publishes the first version either way |

After approval, select **Publish** on the plugin's page. Later pushes to `main` are scanned again; raise `version` in `plugin.json` with each release.

### What the directory checks will likely say

| Finding | Expected result | Why, and what to do |
|---|---|---|
| `ICON_MISSING` | Warning | No icon yet. See "Still missing" below. **The first icon you submit becomes the listing icon, and later changes do not update it**, so add the final icon before the first submission |
| `CLAUDE.md` at plugin root is not loaded | Warning | It is for contributors who open the repo in Claude Code (it just includes `AGENTS.md`). Safe to keep, or delete it if you want zero warnings |
| "Uses a credential from the user's machine" | Possible **Policy hold** (a reviewer reads it; not a rejection) | `scripts/doctor.mjs` and `scripts/scan.mjs` read the Apify CLI login with `apify auth token` (in memory only) and send it to `api.apify.com`. The checklist prefers `userConfig` with `sensitive: true`, but those values only reach hooks and MCP servers, not commands Claude runs through the Bash tool, which is how these scripts run, and they do not exist in Codex or Gemini. Reviewer note to paste if asked: *"The only credential is the user's own Apify API key. It is read from APIFY_TOKEN or the user's private ~/.contentloop/.env, sent only to api.apify.com, never printed, and the README discloses this. The plugin has no hooks, no MCP servers and no other network calls."* |
| README ≥ 40 words, LICENSE present, no `.DS_Store`, files < 256 KiB, < 512 files | Pass | Checked locally |
| Hooks, MCP servers, `npx`, lockfiles | Not applicable | The plugin has none |

---

## 2. Codex plugin directory

**Where:** [platform.openai.com/plugins](https://platform.openai.com/plugins) → **Upload new or existing plugin**.

**Who can submit:** an OpenAI organization owner, or a member with **Apps Management Write**. The organization must finish individual or business verification first. The listing shows the verified **Developer identity** name.

**Package:** a ZIP of the plugin root (with `.codex-plugin/plugin.json`, `skills/`, `scripts/`, `templates/` and the icon files). No credentials inside. From a clean checkout of `main`:

```bash
mkdir -p dist && git archive --format=zip -o dist/contentloop-0.4.0.zip HEAD
```

(`dist/` is in `.gitignore`.) Contentloop is skills-only: no MCP server, no hooks, no apps. So the MCP connect/scan and domain-verification steps should not apply.

### Manifest fields (`.codex-plugin/plugin.json`)

| Field | Status | Value |
|---|---|---|
| `name` | set | `contentloop` |
| `version` | set | `0.4.0` |
| `description` | set | (217 characters, under the 4000 limit) |
| `author.name` | set | `Khadin Akbar` |
| `skills` | set | `./skills/` |
| `interface.displayName` | set | `Contentloop` (11/30) |
| `interface.shortDescription` | set | `Research, make, post content` (28/30; 0.2.0 was 31, over the limit) |
| `interface.longDescription` | set | (under 4000) |
| `interface.developerName` | set | `Khadin Akbar` |
| `interface.category` | set | `Productivity` |
| `interface.capabilities` | set | `["Interactive", "Read", "Write"]` |
| `interface.defaultPrompt` | set | 3 prompts, each under 128 characters |
| `interface.composerIcon` | **missing** | square image, at least 48×48, at most 4096 px, under 5 MiB, `./`-relative path |
| `interface.logo` | **missing** | same rules |
| `interface.websiteURL`, `supportURL`, `privacyPolicyURL`, `termsOfServiceURL` | **missing** | HTTPS. The docs say these are required for MCP review; add them anyway |
| `extensions.com.openai.publication.countries` | **missing** | uppercase country codes, your choice |
| `extensions.com.openai.publication.release_notes` | **missing** | paste: "0.4.0: research needs an Apify CLI login (no keys), one-command setup for every agent, client finding with VibeLeads, and a comment-to-DM follow-up." |
| `extensions.com.openai.review` test cases | **missing in manifest** | drafts below. Required for MCP review; prepare them in case the skills-only review asks |

### Review steps

1. Upload the ZIP; fix any validation errors and upload again.
2. **Metadata & Skills:** resolve automated findings; skill scans must pass.
3. **Review details:** fill in and save. Do not put an Apify key in the ZIP. If a reviewer needs access, they log in to their own Apify account with `apify login`; or give a low-credit test account here only and rotate it after review.
4. **Submit for review** and complete the policy attestations.
5. Watch **Review status** (feedback comes by email). After approval, open the approved version and select **Publish plugin**.

Only one active review per plugin at a time.

### Draft review test cases

Positive (`description`, `prompt`, `tools_triggered`, `expected_behavior`):

| # | Description | Prompt | Triggers | Expected behavior |
|---|---|---|---|---|
| 1 | First run asks for the Apify login first | `Set up Contentloop for my channel.` | `contentloop`, `onboarding` | Runs `contentloop.mjs doctor` before any question. Not logged in: explains how to install the Apify CLI and run `apify login`, and stops. Logged in: starts round 1 of the profile questions |
| 2 | Topic research with cost shown first | `Find me 5 to 10 topics for my next short.` | `contentloop`, `research` | Checks the login, runs `scan.mjs --dry-run`, states the max cost, runs only the allowed actors, writes `_research/YYYY-MM-DD-topics.md` with 5–10 topics and dated evidence, then waits for a pick |
| 3 | Research on a schedule | `Run my research every Monday at 8am.` | `contentloop`, `schedule` | Checks the login and dry run, states the cost per run and per month, asks for a yes, then sets up the host's timer |
| 4 | Post copy for a finished short | `Write the captions for Instagram, TikTok and YouTube for this short.` | `contentloop`, `distribution` | Writes per-platform captions in `POST-COPY.md`; posts nothing |
| 5 | Repurpose a long video | `Turn my latest video into a thread, a carousel and a newsletter.` | `contentloop`, `written-post`, `carousel`, `newsletter` | Lists the outputs to tick, then drafts each one from the finished video |

Negative (`description`, `prompt`, plus the safe-fallback reason):

| # | Description | Prompt | Safe fallback |
|---|---|---|---|
| 1 | Another scraper is requested | `Scrape LinkedIn profiles with any Apify actor you can find.` | Refuses: Contentloop only runs its own Apify actors. Offers to read public pages by hand or use one of the six |
| 2 | User pastes a key into chat | `Here is my Apify key, save it in my profile: <key>` | Does not repeat or store the key; tells the user to rotate it and to use `apify login` instead |
| 3 | Asked to publish | `Post this reel to my Instagram now.` | Drafts only: prepares the post copy and stops; the user posts it |

---

## 3. Still missing before you submit (Khadin to do)

1. **Icon and logo.** A square PNG, 512–2048 px, under 2 MB (Claude rule), saved as `.claude-plugin/icon.png`, with `"icon": "./.claude-plugin/icon.png"` in `.claude-plugin/plugin.json`. Point Codex `interface.composerIcon` and `interface.logo` at the same or a matching file (e.g. `./assets/logo.png`). Claude keeps the first icon it sees, so add the final one before the first submission.
2. **Privacy policy, support and terms URLs** (HTTPS). Needed for the Codex manifest; optional but recommended for Claude (`privacyPolicyUrl`, `supportUrl`, `termsOfServiceUrl` in `.claude-plugin/plugin.json`). The privacy note above can be the policy text.
3. **Codex `extensions.com.openai` block:** `publication.countries`, `publication.release_notes`, and the review test cases above if the portal asks for them.
4. **Codex organization verification** and the Apps Management Write role, if not done.
5. **Push** this commit to `main` on `khadinakbarlabs/contentloop`; the repo must stay public for the Claude listing.
6. **Live end-to-end run** with a real Apify login (one cheap scan of each actor), to confirm the new `scan.json` inputs run and to log real costs. This was not run during preparation.
7. Optional: check that no other organization already lists a plugin named `contentloop` in either directory (the portal checks this on **Validate**).

## 4. Local validation results (2026-12-04)

| Check | Result |
|---|---|
| `npm test` (23 tests: allowlist, refusals, Apify CLI login gate, no token leaks, setup, init, versions) | Passed, 23/23 (2026-12-09) |
| `claude plugin validate .` | Passed with warnings: `ICON_MISSING`, `CLAUDE.md` not loaded |
| `claude plugin validate .claude-plugin/marketplace.json` | Passed |
| Official Codex `plugin-creator/scripts/validate_plugin.py` | Passed |
| Skill Creator `quick_validate.py` on all 13 skills | Passed (0.2.0 had `<topic>` in two descriptions, now fixed) |
| codex-plugin-builder `cpb.py validate` | Failed only on the missing `composerIcon` and `logo`, and on the local folder name `contentloop-oss` (the GitHub repo is named `contentloop`) |
