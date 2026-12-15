-- Unfamous Years: permanent catalog numbers and the paper a scrap is on.
--
-- Additive only: two new nullable columns, a sequence, a trigger, two check
-- constraints, one column grant and a stricter anonymous insert check. Nothing
-- is renamed or dropped, and an insert without the new columns (the live
-- submit form today) passes exactly as before.
--
-- Run it once, in the Supabase SQL editor, after 0001_init.sql.

begin;

-- ---------------------------------------------------------------------------
-- Catalog numbers
-- ---------------------------------------------------------------------------
-- A community story gets the next number the first time it is approved, and
-- keeps it for good: unpublishing leaves a gap, re-approving keeps the same
-- number, and nobody (admin included) can change or clear it. Famous and long
-- view stories don't get one; the site only shows numbers on community strips.

alter table public.stories
  add column catalog_no integer
  constraint stories_catalog_no_unique unique;

-- Lives in the private schema, so no API role can draw or reset numbers.
create sequence private.catalog_no_seq as integer;
revoke all on sequence private.catalog_no_seq from public, anon, authenticated;

-- Number the community stories already on the pile, oldest approval first.
update public.stories s
set catalog_no = numbered.n
from (
  select id, row_number() over (order by approved_at, created_at, id) as n
  from public.stories
  where status = 'approved' and type = 'community'
) numbered
where s.id = numbered.id;

select setval(
  'private.catalog_no_seq',
  coalesce((select max(catalog_no) from public.stories), 0) + 1,
  false
);

create function private.assign_catalog_no()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    -- Permanent: whatever an update says, the old number stays.
    new.catalog_no := old.catalog_no;
  else
    -- Only this trigger hands out numbers.
    new.catalog_no := null;
  end if;

  if new.catalog_no is null and new.status = 'approved' and new.type = 'community' then
    new.catalog_no := nextval('private.catalog_no_seq');
  end if;

  return new;
end;
$$;

revoke execute on function private.assign_catalog_no() from public, anon, authenticated;

create trigger stories_assign_catalog_no
before insert or update on public.stories
for each row execute function private.assign_catalog_no();

-- ---------------------------------------------------------------------------
-- Paper
-- ---------------------------------------------------------------------------
-- The surface a community scrap is printed on. Null means plain paper.

alter table public.stories
  add column paper text
  constraint stories_paper_check check (paper in ('receipt', 'notebook', 'index', 'sticky'));

-- Paper is for community stories only (a 60+ scrap becomes a long view story).
alter table public.stories
  add constraint stories_paper_only_community check (paper is null or type = 'community');

-- Anonymous submitters may now choose a paper. They still can't set status,
-- catalog_no, tried_too_count or anything else outside this grant.
grant insert (paper) on public.stories to anon;

-- The anonymous insert check, as in 0001_init.sql, plus the two new columns.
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
);

commit;
