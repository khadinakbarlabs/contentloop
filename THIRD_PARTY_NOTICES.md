# Third-party notices

Contentloop bundles no third-party code. It calls these tools and services, which keep their own licenses and terms:

| Name | Used for | License / terms | How |
|---|---|---|---|
| [Apify CLI](https://github.com/apify/apify-cli) | login (`apify login`), reading the login, running VibeLeads | Apache-2.0 | called as a command |
| [Apify platform](https://apify.com) | running the research actors and VibeLeads with the user's own account | Apify terms of service | HTTPS API (`api.apify.com`) |
| Six Contentloop research actors by Khadin Akbar (`khadinakbar/*`) | Instagram Reels, TikTok search, YouTube Shorts, YouTube transcripts, Google Trends, GitHub | each actor's page on Apify | run on Apify |
| [VibeLeads](https://apify.com/khadinakbar/vibeleads) by Khadin Akbar | finding clients (`clients` skill) | the actor's page on Apify | run on Apify |
| [HyperFrames](https://github.com/heygen-com/hyperframes) | optional code-built video | Apache-2.0 | called through `npx hyperframes` |
| [Node.js](https://nodejs.org) | running the scripts | MIT | runtime |

The author of Contentloop also made the `khadinakbar/*` actors and VibeLeads. Using them costs Apify credit on the user's account; the README says how to cap it.
