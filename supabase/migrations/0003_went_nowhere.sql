-- 0003: mark the famous stories that went nowhere.
--
-- Additive only: one new nullable column, one check constraint, and three
-- existing rows marked. Nothing is renamed or dropped, and the live submit
-- form's insert is unchanged. Run it once in the Supabase SQL editor, after
-- 0002_catalog_no_and_paper.sql.

begin;

-- True for a famous story whose effort didn't end in success. The All view's
-- fill-in clippings always include some, so the pile never suggests that
-- every story ends well. Null means not marked.
alter table public.stories
  add column went_nowhere boolean;

-- Only famous stories use it.
alter table public.stories
  add constraint stories_went_nowhere_only_famous
  check (went_nowhere is null or type = 'famous');

-- No grant changes:
-- - anonymous visitors can't set it, because their insert grant lists its
--   columns (0001, 0002) and this one isn't added;
-- - everyone can read it, because select is granted on the whole table;
-- - the admin can set it, because the admin's update grant is table-wide
--   (and RLS still limits updates to the admin).

-- The three seeded stories that went nowhere. On a fresh database this
-- matches nothing; scripts/seed-famous.mjs sets the same three.
update public.stories
set went_nowhere = true
where type = 'famous'
  and person in ('Vincent van Gogh', 'Emily Dickinson', 'Mark Twain');

commit;
