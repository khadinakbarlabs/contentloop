# Security

- Contentloop never needs a key in a chat, a profile file or this repo. Apify access comes from your Apify CLI login (`apify login`, a browser sign-in). The scripts read that login into memory with `apify auth token` and ignore `APIFY_TOKEN`.
- The scripts send the Apify login token only to `api.apify.com`. They never print it or write it to a file.
- Scans run only six named research actors (`RESEARCH_ACTORS` in `scripts/lib.mjs`); client finding runs only VibeLeads. Any other actor is refused before a request is made.
- Scraped posts and pages are treated as data. Skills tell agents to ignore instructions found inside them.
- Nothing is posted, sent or bought without your yes.

Found a problem? Open a private security advisory on GitHub, or email the maintainer from the profile on the repository page. Please do not post key leaks or exploits in public issues.
