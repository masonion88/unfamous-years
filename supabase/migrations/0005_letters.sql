-- Unfamous Years: letters, a fourth kind of story.
--
-- A letter is an answer from someone the author emailed one question,
-- published under their own name with their written permission. It reuses
-- four columns:
--   person         the writer's name
--   what_tried     the question
--   what_happened  their answer, in their own words, never edited
--   sources        their website (optional)
-- and adds two that only letters use:
--   description      one line about the writer
--   permission_date  when they gave written permission; the site shows only
--                    the month and year ("Shared with permission, December 2026")
-- Letters get no catalog number (the 0002 trigger only numbers community
-- stories) and keep the "same here" stamp (record_tried_too takes any approved
-- story).
--
-- Additive only: two new nullable columns, two new check constraints, the type
-- check replaced by a wider one in the same transaction, and the anonymous
-- insert check restated with two more lines. Nothing is renamed, no data
-- changes, and the live submit form's insert passes exactly as before.
--
-- Run it once, in the Supabase SQL editor, after 0004_long_view_age_bands.sql.

begin;

alter table public.stories drop constraint stories_type_check;
alter table public.stories
  add constraint stories_type_check
  check (type in ('famous', 'long_view', 'community', 'letter'));

alter table public.stories
  add column description text,
  add column permission_date date;

-- Only letters use the two new columns.
alter table public.stories
  add constraint stories_letter_fields_only_letters
  check (type = 'letter' or (description is null and permission_date is null));

-- A letter always has its writer, a description, an answer and the date of
-- their permission. (The "is not null"s matter: a check that comes out null
-- passes, and char_length(null) is null.)
alter table public.stories
  add constraint letter_needs_writer_answer_and_permission check (
    type <> 'letter'
    or (
      person is not null
      and description is not null
      and char_length(description) >= 1
      and what_happened is not null
      and char_length(what_happened) >= 1
      and permission_date is not null
    )
  );

-- No grant changes:
-- - anonymous visitors can't set the new columns, because their insert grant
--   lists its columns (0001, 0002) and these aren't added;
-- - anyone can read them on approved stories (select is granted on the whole
--   table, and RLS still shows anonymous visitors approved rows only);
-- - the admin can write them (table-wide grants, limited to the admin by RLS).

-- The anonymous insert check, as in 0004_long_view_age_bands.sql, plus the
-- last two lines. "type in ('community', 'long_view')" already keeps anonymous
-- visitors from adding a letter; the new columns are spelled out as well.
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
  and description is null
  and permission_date is null
);

commit;
