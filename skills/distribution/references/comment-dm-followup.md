# Comment-to-DM follow-up

Use after a reel or short goes live with "comment KEYWORD and I'll DM you…". Comment-to-DM auto-replies can miss people. This check finds the ones who really got nothing, without sending anyone the guide twice. It is written for Instagram and Facebook (Meta Business Suite); use the same steps with any other tool that sends DMs from comments.

**Default: do not send.** A second DM to someone who already has the guide looks like spam and annoys a fan. When in doubt, skip and write down why.

You never send a DM or post a reply yourself. You build the list and draft the message. The user sends each one, or says yes to each one before you send it.

## 1. Before or right after posting: check the automation

In Meta Business Suite → Inbox → Automations, find a "Comment to message" automation for this keyword.

- It covers **Instagram and Facebook**. The Messenger box is ticked.
- The keyword matches the end card and caption (same spelling).
- The guide link is in the **first** private message, not a later one. Meta allows only one private reply per comment, and only within 7 days of the comment.
- The link opens logged out.

Missing or wrong → tell the user what to fix. Do not change it without their yes.

## 2. Every 1–2 days: list the keyword comments

Do this until 7 days after the last keyword comment.

1. Business Suite → Inbox → **Instagram comments**. Open the reel.
2. Click **"View more comments"** until no more load. Every comment must be on screen.
3. List each comment that has the keyword (any case, small typos OK), with the handle and the date.
4. Do the same in **Facebook comments** for the same post.

**Do not use the "Send message" / "See Chat" button to decide who got a DM.** It is not reliable: people whose row says "Send message" often already got the guide as a private reply from the automation. A missing row in the inbox list proves nothing either. On one real reel, 11 people showed "Send message" and had no thread in the inbox list, yet all 11 had the guide from 4 days earlier. Their old thread only showed up after a second DM went out.

## 3. Check each person in Instagram Direct, one by one

For every name on the list, before any DM:

1. Open `instagram.com/direct`.
2. Type their handle or name into the **search box** at the top of the inbox. Do not just scroll Primary and General: the thread may be hidden or in Requests.
3. Open the thread if one comes up. Look for the guide link or the automation's message.
   - Guide is there → they have it. Take them off the list.
   - No thread comes up in search → still not proof. Go to the next checks.
4. Their comment has a public reply that says the DM went out ("Sent! Check your DMs", "In your DMs now", …) → **treat it as true**. Take them off the list.
5. Any doubt left → skip them. Write "skipped: not sure" in the log.

## 4. Check who follows

Business Suite shows no follow info, and the automation cannot check follows. Open `instagram.com/<your handle>/followers` and search each name still on the list.

## 5. Who gets a DM

DM a person only if **all** of these are true:

- They asked: their comment has the keyword.
- They follow the account.
- Search in Instagram Direct found no thread with the guide (step 3).
- Their comment has no public "Sent!" reply.
- They have never had a private reply to that comment. Meta allows **one private reply per comment**; never send a second one.

Skip:

- Emoji-only comments, or comments without the keyword.
- People who don't follow. Write them down; don't DM them.
- Anyone who already has the guide, or might have it.

Use the **exact same first message** as the automation, word for word, with the same link. No new wording.

## 6. Public replies

Never post "Sent! Check your DMs" (or any reply that says a DM went out) unless the DM really went out. Don't add a second public reply under a comment that already has one.

## 7. Log it

Keep `DM-LOG.md` in the piece's folder. Add a block each time you check:

```markdown
## <YYYY-MM-DD> check — keyword <KEYWORD>
Comments loaded: <n> (Instagram <n>, Facebook <n>)
Keyword comments: <n>

| Handle | Platform | Comment date | Direct search found guide? | Public "Sent!" reply? | Follows? | Action | Sent by / date |
|---|---|---|---|---|---|---|---|
| @example_one | IG | 2026-01-04 | no | no | yes | DM sent | user, 2026-01-05 |
| @example_two | IG | 2026-01-04 | yes | yes | yes | skipped: has guide | — |
| @example_three | IG | 2026-01-04 | no | no | no | skipped: not following | — |
| @example_four | IG | 2026-01-05 | no | yes | yes | skipped: public reply says sent | — |
```

Next check: read the log first so no one gets the DM twice.

## Report to the user

After each check, say in a few lines: how many keyword comments, how many already have the guide, who is left to DM (handles), who was skipped and why, and the date of the next check (or "window closed" after day 7).
