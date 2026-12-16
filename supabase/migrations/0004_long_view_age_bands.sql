-- Unfamous Years: finer age bands for long view interviews.
--
-- The long view label reads "The long view / age 70+" (DESIGN.md), but
-- stories.age_range only allowed the public form's four bands. This lets the
-- admin record 70+, 80+ and 90+ for interviews.
--
-- Safe for the live site: every existing value stays valid, nothing is
-- renamed or dropped except the one check constraint, which is replaced by a
-- wider one in the same transaction. The anonymous insert check gets one more
-- condition so the public form still can only send its own four bands (without
-- it, anon could post a community story with "70+" straight to the API).
--
-- Run it once, in the Supabase SQL editor, after 0003_went_nowhere.sql.

begin;

alter table public.stories drop constraint stories_age_range_check;
alter table public.stories
  add constraint stories_age_range_check
  check (age_range in ('under 25', '25–39', '40–59', '60+', '70+', '80+', '90+'));

-- The anonymous insert check, as in 0002_catalog_no_and_paper.sql, plus the
-- last line: anon may only use the public form's age ranges.
alter policy "Anonymous visitors can submit pending stories"
on public.stories
with check (
  status = 'pending'
  and type in ('community', 'long_view')
  -- A 60+ submission is a long view story, and only a 60+ one is.
  and (type = 'long_view') = (age_range is not distinct from '60+')
  and char_length(what_tried) <= 280
  and (what_happened is null or char_length(what_happened) <= 280)
  and tried_too_count = 0
  and approved_at is null
  and person is null
  and period is null
  and sources is null
  and catalog_no is null
  and (paper is null or type = 'community')
  and (age_range is null or age_range in ('under 25', '25–39', '40–59', '60+'))
);

commit;
