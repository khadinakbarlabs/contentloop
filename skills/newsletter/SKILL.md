---
name: newsletter
description: >
  Writes newsletter content from the shared topic research or from a finished video: the weekly
  issue, or a written companion to a short or long video, with subject lines, preview text and a
  pre-send check. Use for "newsletter issue", "this week's newsletter", "write this up for the
  newsletter", "turn the video into a post", "subject lines".
---

# Contentloop: newsletter

Read `profile.md` (newsletter name, tool, tone, links, Never list), the newsletter bio file in the profile home if there is one, `lessons.md`, and the latest research file. No research from the last 7 days → run `research` first.

Output: `<workspace>/Newsletter/YYYY-MM-DD-<slug>.md`. Draft only. Nothing is loaded into the email tool or sent without the user's yes.

## Rule zero

Cited, never invented. Every fact, number, quote and "someone did X" has a link in the draft's source list. No made-up readers, results or stories. Tools described as "I tried it" were really run (same proof rule as videos).

## Two kinds

**Weekly issue** (default):

| Block | Content |
|---|---|
| Subject A / B + preview text | see below |
| Opener | 2–3 lines, first person, why this week matters to the reader |
| Main piece | the week's picked topic: what it is, the real test, the result, how to do it in 3–5 steps, the catch |
| 2–3 quick finds | from research: a plugin, a capability, an open-source project; one line what, one line why it matters, link |
| Try this | one copy-paste prompt or 5-minute task |
| From the channel | the latest video or short, one line, link (only if one exists) |
| Sign-off | one question that invites a reply |

**Companion post** (written version of one video or short): hook, the result, the steps with the exact prompts, the links, what to watch next. Works alone for someone who never sees the video.

## Voice

Plain words, short sentences, reader-first ("you" more than "I"), the profile's tone. One stance per issue: what the writer actually thinks about the main item. No hype words, no filler openers.

## Subject lines

Write 6, pick an A/B pair that differs in angle (a result vs. a curiosity gap). ≤ 45 characters, lowercase is fine, no clickbait the issue does not pay off. Preview text continues the subject instead of repeating it.

## Pre-send check

- every link opens; tag rules from the profile applied; affiliate note present if needed
- every claim has a source; dates and prices are current
- one clear main action
- no spam triggers: all caps, many exclamation marks, link-only sections, image-only email
- plain-text version reads well
- unsubscribe and sender details are handled by the email tool

## Sending and stats

If the session has the user's email-tool connector (Beehiiv, Kit, Mailchimp, Substack, or another): create a **draft** there only after the user approves the file, and never schedule or send on your own. Open and click numbers for past issues come from the same connector and belong to the `loop` skill.
