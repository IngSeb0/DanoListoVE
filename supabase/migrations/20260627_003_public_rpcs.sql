begin;

create or replace function public.get_public_case_verification(p_public_code text)
returns table (
  public_code text,
  created_at timestamptz,
  property_type text,
  state text,
  municipality text,
  evidence_count bigint,
  status text,
  integrity_available boolean
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    c.public_code,
    c.created_at,
    c.property_type,
    c.state,
    c.municipality,
    count(e.id)::bigint as evidence_count,
    c.status,
    bool_or(e.file_hash is not null) as integrity_available
  from public.damage_cases c
  left join public.evidence_files e on e.case_id = c.id
  where p_public_code ~ '^DLV-[A-F0-9]{12}$'
    and c.public_code = p_public_code
    and c.status in ('finalized', 'archived')
  group by c.public_code, c.created_at, c.property_type, c.state, c.municipality, c.status
  limit 1;
$$;

create or replace function public.anonymous_statistics()
returns table (
  state text,
  municipality text,
  property_type text,
  case_count bigint,
  evidence_count bigint,
  need_count bigint
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    c.state,
    c.municipality,
    c.property_type,
    count(distinct c.id)::bigint as case_count,
    count(distinct e.id)::bigint as evidence_count,
    count(distinct n.id)::bigint as need_count
  from public.damage_cases c
  left join public.evidence_files e on e.case_id = c.id
  left join public.needs n on n.case_id = c.id
  where c.status = 'finalized'
    and (c.finalized_at is not null or c.sync_status = 'synced')
  group by c.state, c.municipality, c.property_type
  having count(distinct c.id) >= 5
  order by c.state, c.municipality, c.property_type;
$$;

revoke all on function public.get_public_case_verification(text) from public;
revoke all on function public.anonymous_statistics() from public;
grant execute on function public.get_public_case_verification(text) to anon, authenticated;
grant execute on function public.anonymous_statistics() to anon, authenticated;

commit;
