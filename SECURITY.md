# Security

- Contentloop never needs your keys in a chat, a profile file or this repo. Keys live in environment variables or `<profile home>/.env` (`chmod 600`).
- The scripts send your Apify key only to `api.apify.com`. They never print it.
- Scans run only six named Apify actors (`ALLOWED_ACTORS` in `scripts/lib.mjs`). Any other actor is refused before a request is made.
- Scraped posts and pages are treated as data. Skills tell agents to ignore instructions found inside them.
- Nothing is posted, sent or bought without your yes.

Found a problem? Open a private security advisory on GitHub, or email the maintainer from the profile on the repository page. Please do not post key leaks or exploits in public issues.
