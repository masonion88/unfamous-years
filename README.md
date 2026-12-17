# Unfamous Years

Small, unglamorous attempts count, whether or not they lead anywhere.

Next.js 16 (App Router) · Supabase (Postgres, RLS, Auth) · Cloudflare Turnstile · Vercel.

## Setup

### 1. Supabase

1. Create a project. (`npm run test:supabase` needs a second, separate project: see Tests.)
2. **SQL Editor** → paste and run each file in `supabase/migrations/`, in order (`0001_init.sql`, `0002_catalog_no_and_paper.sql`, `0003_went_nowhere.sql`, `0004_long_view_age_bands.sql`, then `0005_letters.sql`).
3. **Authentication → Sign In / Providers**: turn **off** "Allow new users to sign up".
4. **Authentication → Users → Add user**: create your admin user with email and password.
5. Copy that user's id, then in the SQL Editor run:
   ```sql
   insert into private.admins (user_id) values ('<your user id>');
   ```
6. **Project Settings → API Keys**: copy the URL, the publishable key and a secret key.

### 2. Turnstile

Cloudflare dashboard → Turnstile → add a widget for your domain (and `localhost`).
Copy the site key and the secret key.

### 3. Environment

```bash
cp .env.example .env.local
```

Fill it in. `.env.example` ships with Cloudflare's always-pass test keys for local dev.
`SITE_URL` is optional: social cards, `robots.txt` and the sitemap use it for
absolute links, and on Vercel they fall back to the production domain Vercel
sets (`VERCEL_PROJECT_PRODUCTION_URL`). Set it if you add a custom domain.
Set the same variables in Vercel → Project → Settings → Environment Variables,
with the **real** Turnstile keys.

### 4. Run

```bash
npm install
npm run dev
```

`/design-preview` shows every component and state with sample stories. It is
development-only: production builds answer it with the 404 page.

## Tests

```bash
npm test
```

Runs every test except `tests/*.supabase.test.ts`. The database tests run the
real migrations in an in-process Postgres (PGlite), with Supabase's roles and
default grants stubbed in. It needs no Docker and no Supabase project, and it
never reaches one, even with keys in `.env.local`. It proves that anon:

- cannot read pending or rejected rows
- cannot insert an approved or famous row, or set `tried_too_count`, `approved_at`, `person`, `sources`, `catalog_no` or `went_nowhere`
- cannot update or delete any row
- cannot call the server-only RPCs

It also checks the admin and non-admin signed-in cases, the admin's delete (only
the admin, never a famous clipping, stamps go too, catalog numbers never reused),
the tap cap, the 3-a-day limit and the feed mix.

```bash
npm run test:supabase
```

The only command that runs `tests/*.supabase.test.ts`: the same anon checks over
the real Data API. It creates and then deletes rows tagged `rls-test-…`, and the
approved one takes a catalog number that is never given back, so it runs only
against a **separate** Supabase project, never the one the site uses. It refuses
to start, and says why, unless `SUPABASE_TEST_URL` is set and is a different
project from `NEXT_PUBLIC_SUPABASE_URL`, with that project's own keys
(`vitest.supabase.config.ts`, checked again in the test file;
`tests/hosted-guard.test.ts` proves it).

To set up the test project:

1. In the Supabase dashboard, create a **new** project (the free plan is fine).
   Give it a name you won't mistake for the live one, e.g. `unfamous-years-test`.
2. **SQL Editor** → run every file in `supabase/migrations/`, in order, exactly
   as for the live project (Setup, step 2). It needs no admin user and no data.
3. **Project Settings → API Keys**: copy that project's URL, publishable key and
   a secret key into `.env.local`:
   ```bash
   SUPABASE_TEST_URL=https://<test-project-ref>.supabase.co
   SUPABASE_TEST_PUBLISHABLE_KEY=sb_publishable_...
   SUPABASE_TEST_SECRET_KEY=sb_secret_...
   ```
4. Run `npm run test:supabase`. Free projects are paused after a while without
   use; if it can't connect, restore the project from the dashboard first.

The test never reads the live keys, and `npm test` never runs it.

## Admin

`/admin` (sign in as the admin user from Setup) has the pending queue, the
weekly prompt, forms for famous and long view stories and letters, the newest 30 approved
stories and the newest 30 rejected ones.

- **Approve** publishes a pending story. A community story gets the next catalog
  number on its first approval and keeps it.
- **Save edits** overwrites the text. No history is kept.
- **Reject** (pending) and **Unpublish** (approved) both set the status to
  `rejected`. The story leaves the site but stays in the database, listed under
  Rejected.
- **Delete permanently** removes a community or long view story, or a letter, for
  good, in any status. It takes two presses on the page, with no browser dialog: the first
  asks "Really delete No. 0012? This can't be undone." (or quotes the first few
  words if there's no number), and only Delete sends it. The story's stamps go
  with it (`on delete cascade`). Its catalog number leaves a gap and is never
  handed out again.
- Famous clippings can't be deleted, only unpublished.
- **Long view interview** adds a story from an interview: the text, the
  person's age band (60+, 70+, 80+ or 90+), and at most a first name and
  decade. It needs the "I have this person's consent to publish" box, and it
  goes to the pending queue like every story; approve it there. Bands above 60+
  need `0004_long_view_age_bands.sql`. Until that runs, the form says so and
  only 60+ saves.
- **Letter** adds someone's answer to an emailed question: their name, one line
  about them, the question, their answer, a link (optional) and the month they
  gave permission. It needs the "I have their written permission to publish
  this" box. **Publish now** puts it on the pile; otherwise it waits in the
  pending queue. A letter can't be edited afterwards, only approved, unpublished
  or deleted. To fix a wrong paste, delete it and add it again. Letters need
  `0005_letters.sql`; until that runs, the form says so and saves nothing.

Every admin action checks the signed-in user on the server with
`requireAdmin()` (`lib/admin.ts`), and RLS checks again in the database
(`private.admins`), so a request from anyone else changes nothing.

## How it fits together

| Piece | Where | Notes |
|---|---|---|
| Schema, RLS, RPCs | `supabase/migrations/` (run in order) | Column-level grants plus RLS. The admin is whoever is in `private.admins`. |
| Feed | `app/page.tsx`, `lib/feed.ts` | Reads as anon. "All" never looks empty (`mixPile`): scraps (community and long-view stories) lead, newest first, and clippings and the week's letter sit between them as inserts (`withInserts`: the first after the 2nd scrap, the rest spread across the scraps, leftovers after the last). With 0 scraps, the empty-state strip and 8 clippings; with 1 to 9, clippings up to 8 strips (at least 2); from 10, 1 clipping for every 4 scraps. Fill-in clippings change with the issue week and include at least 2 `went_nowhere` stories, one in the first 3; from 10, the clippings mixed in are the week's shuffle too (not the newest), and at least one of them went nowhere. Harper Lee's and Ralph Ellison's clippings never share a week's pile (`KEPT_APART`); the Clippings filter lists both. At most one letter joins the pile, as the first insert, picked by the weekly shuffle; the Letters filter lists them all. |
| Submit | `app/submit/*` | Turnstile → 3/day per IP hash → insert **as anon**, so RLS is the final gate. |
| I tried something too | `components/TriedTooButton.tsx`, `app/api/tried-too/route.ts` | localStorage plus a server cap through the `record_tried_too` RPC. |
| Admin | `app/admin/*`, `proxy.ts` | Supabase password auth. The proxy only runs on `/admin`. |

IP addresses are HMAC-hashed with `IP_HASH_SECRET` and never stored raw
(`lib/ip.ts`). The submission limit hashes `"submit:" + ip` and stamps hash
`"stamp:" + ip`, so the two can't be matched to each other. There are no
analytics and no cookies outside `/admin`.

## Known trade-offs

- **Turnstile and the rate limit run in the app, not the database.** The
  publishable key is public, so someone could POST straight to the Supabase API
  and skip both. They still can only create a **pending** row, which only you
  see. If the queue ever gets spammed, revoke anon's insert grant and insert with
  the secret key in `app/submit/actions.ts`.
- Long-view interviews reuse `person`/`period` for "first name, decade". The spec
  lists those columns as famous-only.
- The feed shows the newest 100 stories, with no pagination yet.
- The admin lists only the newest 30 approved and 30 rejected stories. Older
  ones need the Supabase dashboard.
