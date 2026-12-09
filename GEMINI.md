# Contentloop

This extension is an AI content team. For any content request (topics, a video, a short or reel, a
podcast, a carousel, a thread or post, a newsletter, titles, captions, DM follow-ups, finding clients,
"how did my post do"), read `AGENTS.md` in this extension's folder (`~/.gemini/extensions/contentloop/`)
and follow it. It sends you to `skills/contentloop/SKILL.md` first.

First time on this computer: run `node ~/.gemini/extensions/contentloop/scripts/contentloop.mjs setup`.
It installs the Apify CLI if it can, asks the user to sign in with `apify login` (browser, no key to
paste), makes the private profile and prints "setup: ready". Research does not run before that.
