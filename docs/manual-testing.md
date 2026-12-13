# Manual launch checks

Run these on the live site, https://unfamous-years.vercel.app, after each deploy.
Each takes a minute or two. Use a private window for the visitor steps so you're
signed out.

## 1. The 988 line is on the submit page

1. Open `/submit`.
2. Above the form you should see: "If you're struggling or thinking about ending
   your life, call or text 988 (US)."
3. On a phone, tap **988**. It should open the dialer.
4. After you submit (step 2 below), the line should still be there above the
   thanks message. It sits outside the form, so it never disappears.

## 2. Submit a post, then find it in the admin queue

1. On `/submit`, type something into **What did you try?** that starts with
   `[TEST]`.
2. Tick **This will be public and anonymous. Don't name other people.**
3. Press **Share it**. The Cloudflare check runs invisibly; if a **Verify you
   are human** box appears above the button, tick it first.
4. Expected: "Thanks, a human reads every post before it goes up."
5. In a normal window, open `/admin` and sign in.
6. Expected: under **Pending (n)**, your `[TEST]` post appears with **Approve**,
   **Save edits** and **Reject**.

## 3. Approve it, then see it in the feed

1. In `/admin`, press **Approve** on the `[TEST]` post.
2. Open `/` (All) and `/?type=community`. The post should be the first card.
3. Clean up: back in `/admin`, find the post under **Recently approved** and
   press **Unpublish**. It should leave the feed.

Famous stories show in **All** at most once per 5 cards, and only after 4
community or long-view posts. Until then they appear only on the **Famous** tab.
That is by design, not a bug.

## 4. The Turnstile bot check

The check is invisible unless Cloudflare needs a click, so to see it refuse a
post you have to stop it from running:

1. On a computer, open `/submit` in Chrome, open DevTools → **Network**,
   right-click any row and choose **Block request domain** for
   `challenges.cloudflare.com` (or use an ad blocker that blocks it). Reload.
2. Fill in the form, tick the consent box and press **Share it**.
3. Expected: "We couldn't confirm you're human. Please try the check again." No
   post is created and the Pending count doesn't change.
4. Unblock the domain afterwards.
5. If a Cloudflare box ever shows "For testing only", the live site has the test
   keys, which let every bot through. Fix `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and
   `TURNSTILE_SECRET_KEY` in Vercel.

## 5. The rate limit (3 posts per day per network)

This uses up your own network's slots for 24 hours, so do it last.

1. From one network, submit 3 `[TEST]` posts, passing the check each time.
2. Submit a 4th.
3. Expected: "You've shared 3 attempts today, which is the daily limit. Come back
   tomorrow."
4. Try again from your phone on mobile data (not Wi-Fi). It should go through,
   because the limit is per network.
5. Press **Reject** on each `[TEST]` post in `/admin`.

## 6. The weekly prompt shows on the feed

1. In `/admin`, under **Weekly prompt → New prompt**, enter the prompt text. Leave
   the date as next Monday or set this week's Monday, tick **Make it the active
   prompt now**, and press **Add prompt**.
2. Open `/`. Expected: a **This week's prompt** box under the intro, above the
   tabs.
3. Tap **Answer it →**. Expected: `/submit` opens with "I'm answering this
   week's prompt" already ticked. Opening `/submit` from the top menu leaves it
   unticked.
4. To switch prompts later, use **Set active** next to another prompt under
   **All prompts**. Only one can be active at a time.
