begin;

create extension if not exists pgcrypto with schema extensions;

alter table public.profiles
  add column if not exists phone text;

create or replace function public.danolisto_set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.damage_cases (
  id uuid primary key default gen_random_uuid(),
  public_code text not null default ('DLV-' || upper(encode(gen_random_bytes(6), 'hex'))),
  owner_id uuid not null references auth.users(id) on delete cascade,
  property_type text not null,
  state text not null,
  municipality text not null,
  sector text,
  exact_address text,
  affected_people integer not null default 1 check (affected_people >= 0),
  damage_date date,
  status text not null default 'draft' check (status in ('draft', 'finalized', 'archived', 'deleted')),
  sync_status text not null default 'local' check (sync_status in ('local', 'pending', 'syncing', 'synced', 'error')),
  sync_version integer not null default 1 check (sync_version >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  finalized_at timestamptz,
  constraint damage_cases_public_code_key unique (public_code)
);

create table if not exists public.damage_items (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.damage_cases(id) on delete cascade,
  category text not null,
  declared_severity text not null check (declared_severity in ('low', 'medium', 'high', 'critical')),
  description text not null,
  observations text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.evidence_files (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.damage_cases(id) on delete cascade,
  damage_item_id uuid references public.damage_items(id) on delete set null,
  storage_path text not null,
  file_hash text,
  mime_type text not null,
  file_size bigint not null check (file_size >= 0),
  description text,
  captured_at timestamptz,
  uploaded_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.needs (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.damage_cases(id) on delete cascade,
  category text not null,
  declared_priority text not null check (declared_priority in ('low', 'medium', 'high', 'urgent')),
  description text not null,
  quantity numeric(12,2) check (quantity is null or quantity >= 0),
  status text not null default 'open' check (status in ('open', 'in_progress', 'fulfilled', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.case_consents (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.damage_cases(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  consent_type text not null,
  granted boolean not null default false,
  policy_version text not null,
  granted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.deletion_requests (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.damage_cases(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'processing', 'completed', 'failed', 'cancelled')),
  requested_at timestamptz not null default now(),
  processed_at timestamptz,
  last_error text
);

create table if not exists public.external_publications (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.damage_cases(id) on delete cascade,
  destination text not null,
  external_id text,
  status text not null default 'disabled' check (status in ('disabled', 'pending', 'published', 'failed')),
  payload_hash text,
  published_at timestamptz,
  last_error text
);

create table if not exists public.sync_outbox (
  id uuid primary key default gen_random_uuid(),
  case_id uuid references public.damage_cases(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null,
  destination text not null default 'supabase' check (destination in ('supabase', 'internal')),
  payload jsonb not null default '{}'::jsonb,
  idempotency_key text not null,
  status text not null default 'pending' check (status in ('pending', 'processing', 'completed', 'failed', 'cancelled')),
  attempts integer not null default 0 check (attempts >= 0),
  next_attempt_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  processed_at timestamptz,
  constraint sync_outbox_owner_idempotency_key unique (owner_id, idempotency_key)
);

create table if not exists public.audit_events (
  id uuid primary key default gen_random_uuid(),
  case_id uuid references public.damage_cases(id) on delete set null,
  actor_id uuid references auth.users(id) on delete set null,
  event_type text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists damage_cases_owner_id_idx on public.damage_cases(owner_id);
create index if not exists damage_cases_public_code_idx on public.damage_cases(public_code);
create index if not exists damage_cases_state_municipality_idx on public.damage_cases(state, municipality);
create index if not exists damage_items_case_id_idx on public.damage_items(case_id);
create index if not exists evidence_files_case_id_idx on public.evidence_files(case_id);
create index if not exists evidence_files_damage_item_id_idx on public.evidence_files(damage_item_id);
create unique index if not exists evidence_files_case_file_hash_key
  on public.evidence_files(case_id, file_hash)
  where file_hash is not null;
create index if not exists needs_case_id_idx on public.needs(case_id);
create index if not exists case_consents_case_id_idx on public.case_consents(case_id);
create index if not exists case_consents_owner_id_idx on public.case_consents(owner_id);
create index if not exists deletion_requests_case_id_idx on public.deletion_requests(case_id);
create index if not exists deletion_requests_owner_status_idx on public.deletion_requests(owner_id, status);
create index if not exists external_publications_case_id_idx on public.external_publications(case_id);
create index if not exists sync_outbox_pending_idx on public.sync_outbox(status, next_attempt_at, created_at)
  where status in ('pending', 'failed');
create index if not exists sync_outbox_case_id_idx on public.sync_outbox(case_id);
create index if not exists audit_events_case_id_idx on public.audit_events(case_id);
create index if not exists audit_events_actor_id_idx on public.audit_events(actor_id);

drop trigger if exists damage_cases_set_updated_at on public.damage_cases;
create trigger damage_cases_set_updated_at
before update on public.damage_cases
for each row execute function public.danolisto_set_updated_at();

drop trigger if exists damage_items_set_updated_at on public.damage_items;
create trigger damage_items_set_updated_at
before update on public.damage_items
for each row execute function public.danolisto_set_updated_at();

drop trigger if exists needs_set_updated_at on public.needs;
create trigger needs_set_updated_at
before update on public.needs
for each row execute function public.danolisto_set_updated_at();

commit;
