---
name: loop
description: 'The learning step: records lessons from each piece, runs a stats check about 7 days after posting (views, retention, comments, newsletter opens and clicks), compares results with the research that led to the topic, and feeds winners into the next topic picks. Use for "how did the video / short do", "7-day check", "what worked", "update the lessons", "what should we repeat", or when a piece has just been published.'
---

# Contentloop: loop

## 1. When a piece is published

Add a row to `<profile home>/posted.md` (create with this header if missing):

```
| Date posted | Piece | Type | Format | Topic source | Links | Check due | Checked |
```

`Check due` = posting date + 7 days. Then offer a reminder for that date if the session can schedule one. Do not schedule without a yes.

## 2. Lessons (every piece, no stats needed)

Go through the session's corrections and redo's. For each, add to `lessons.md`: what happened, the date, why it matters, how to apply next time. Group under the piece's name. Skip one-off details that will not recur. If a lesson contradicts an older one, replace the older one.

## 3. The 7-day check

For each row in `posted.md` past its due date and not yet checked, pull numbers from the profile's stats sources:

| Source | Gives |
|---|---|
| Public-page scrape, by post link, with the `research` actors only: `khadinakbar/instagram-reels-scraper` (`directUrls`), `khadinakbar/youtube-shorts-scraper` (`startUrls`), `khadinakbar/youtube-transcript-extractor` (`videoUrls`) | views or plays, likes, comments per post. TikTok has no by-link actor: use the user's numbers |
| Video studio in the signed-in browser | retention curve, average view duration, click-through rate, traffic sources |
| Email tool connector | opens, clicks, top link, unsubscribes |
| Podcast host or blog analytics | downloads, listen-through, page views, time on page |
| The user | anything a tool cannot reach (pasted numbers or screenshots) |

Reading a signed-in dashboard is read-only: change no setting there. Scrapes need the Apify login check (`contentloop doctor`) to pass first, run under the research cap and are logged in `costs.csv`. No other scraper or actor.

## 4. Read the result

- Compare each piece with the creator's own median for that type, not with other creators.
- Retention: where does the curve drop? Match the time to the script beat.
- Comments: what do people ask for, or say is missing?
- Against research: did the evidence that picked the topic (creator outlier, rising term, repo) predict the result?

## 5. Write it down

Append to `<profile home>/what-worked.md`:

```
## <Piece>, checked YYYY-MM-DD
- Result vs own median:
- Hook and format: keep / change, why
- Drop-off point and likely cause:
- Audience asks:
- Do next: (repeat the format, a follow-up topic, a fix)
```

The `research` skill reads this file before proposing topics. Follow-up topics for long videos go to `backlog.md` as `idea`.

Mark the row checked. Report in five lines or fewer, numbers first.
