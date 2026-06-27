begin;

alter table public.damage_cases enable row level security;
alter table public.damage_items enable row level security;
alter table public.evidence_files enable row level security;
alter table public.needs enable row level security;
alter table public.case_consents enable row level security;
alter table public.deletion_requests enable row level security;
alter table public.external_publications enable row level security;
alter table public.sync_outbox enable row level security;
alter table public.audit_events enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'damage_cases' and policyname = 'damage_cases_select_own') then
    create policy damage_cases_select_own on public.damage_cases for select to authenticated using (owner_id = (select auth.uid()));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'damage_cases' and policyname = 'damage_cases_insert_own') then
    create policy damage_cases_insert_own on public.damage_cases for insert to authenticated with check (owner_id = (select auth.uid()));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'damage_cases' and policyname = 'damage_cases_update_own') then
    create policy damage_cases_update_own on public.damage_cases for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'damage_cases' and policyname = 'damage_cases_delete_own') then
    create policy damage_cases_delete_own on public.damage_cases for delete to authenticated using (owner_id = (select auth.uid()));
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'damage_items' and policyname = 'damage_items_select_own_case') then
    create policy damage_items_select_own_case on public.damage_items for select to authenticated using (exists (select 1 from public.damage_cases c where c.id = damage_items.case_id and c.owner_id = (select auth.uid())));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'damage_items' and policyname = 'damage_items_insert_own_case') then
    create policy damage_items_insert_own_case on public.damage_items for insert to authenticated with check (exists (select 1 from public.damage_cases c where c.id = damage_items.case_id and c.owner_id = (select auth.uid())));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'damage_items' and policyname = 'damage_items_update_own_case') then
    create policy damage_items_update_own_case on public.damage_items for update to authenticated using (exists (select 1 from public.damage_cases c where c.id = damage_items.case_id and c.owner_id = (select auth.uid()))) with check (exists (select 1 from public.damage_cases c where c.id = damage_items.case_id and c.owner_id = (select auth.uid())));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'damage_items' and policyname = 'damage_items_delete_own_case') then
    create policy damage_items_delete_own_case on public.damage_items for delete to authenticated using (exists (select 1 from public.damage_cases c where c.id = damage_items.case_id and c.owner_id = (select auth.uid())));
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'evidence_files' and policyname = 'evidence_files_select_own_case') then
    create policy evidence_files_select_own_case on public.evidence_files for select to authenticated using (exists (select 1 from public.damage_cases c where c.id = evidence_files.case_id and c.owner_id = (select auth.uid())));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'evidence_files' and policyname = 'evidence_files_insert_own_case') then
    create policy evidence_files_insert_own_case on public.evidence_files for insert to authenticated with check (exists (select 1 from public.damage_cases c where c.id = evidence_files.case_id and c.owner_id = (select auth.uid())) and storage_path like ((select auth.uid())::text || '/%'));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'evidence_files' and policyname = 'evidence_files_update_own_case') then
    create policy evidence_files_update_own_case on public.evidence_files for update to authenticated using (exists (select 1 from public.damage_cases c where c.id = evidence_files.case_id and c.owner_id = (select auth.uid()))) with check (exists (select 1 from public.damage_cases c where c.id = evidence_files.case_id and c.owner_id = (select auth.uid())) and storage_path like ((select auth.uid())::text || '/%'));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'evidence_files' and policyname = 'evidence_files_delete_own_case') then
    create policy evidence_files_delete_own_case on public.evidence_files for delete to authenticated using (exists (select 1 from public.damage_cases c where c.id = evidence_files.case_id and c.owner_id = (select auth.uid())));
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'needs' and policyname = 'needs_select_own_case') then
    create policy needs_select_own_case on public.needs for select to authenticated using (exists (select 1 from public.damage_cases c where c.id = needs.case_id and c.owner_id = (select auth.uid())));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'needs' and policyname = 'needs_insert_own_case') then
    create policy needs_insert_own_case on public.needs for insert to authenticated with check (exists (select 1 from public.damage_cases c where c.id = needs.case_id and c.owner_id = (select auth.uid())));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'needs' and policyname = 'needs_update_own_case') then
    create policy needs_update_own_case on public.needs for update to authenticated using (exists (select 1 from public.damage_cases c where c.id = needs.case_id and c.owner_id = (select auth.uid()))) with check (exists (select 1 from public.damage_cases c where c.id = needs.case_id and c.owner_id = (select auth.uid())));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'needs' and policyname = 'needs_delete_own_case') then
    create policy needs_delete_own_case on public.needs for delete to authenticated using (exists (select 1 from public.damage_cases c where c.id = needs.case_id and c.owner_id = (select auth.uid())));
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'case_consents' and policyname = 'case_consents_select_own') then
    create policy case_consents_select_own on public.case_consents for select to authenticated using (owner_id = (select auth.uid()) and exists (select 1 from public.damage_cases c where c.id = case_consents.case_id and c.owner_id = (select auth.uid())));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'case_consents' and policyname = 'case_consents_insert_own') then
    create policy case_consents_insert_own on public.case_consents for insert to authenticated with check (owner_id = (select auth.uid()) and exists (select 1 from public.damage_cases c where c.id = case_consents.case_id and c.owner_id = (select auth.uid())));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'deletion_requests' and policyname = 'deletion_requests_select_own') then
    create policy deletion_requests_select_own on public.deletion_requests for select to authenticated using (owner_id = (select auth.uid()) and exists (select 1 from public.damage_cases c where c.id = deletion_requests.case_id and c.owner_id = (select auth.uid())));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'deletion_requests' and policyname = 'deletion_requests_insert_own') then
    create policy deletion_requests_insert_own on public.deletion_requests for insert to authenticated with check (owner_id = (select auth.uid()) and exists (select 1 from public.damage_cases c where c.id = deletion_requests.case_id and c.owner_id = (select auth.uid())));
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'external_publications' and policyname = 'external_publications_select_own_case') then
    create policy external_publications_select_own_case on public.external_publications for select to authenticated using (exists (select 1 from public.damage_cases c where c.id = external_publications.case_id and c.owner_id = (select auth.uid())));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'sync_outbox' and policyname = 'sync_outbox_select_own') then
    create policy sync_outbox_select_own on public.sync_outbox for select to authenticated using (owner_id = (select auth.uid()));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'sync_outbox' and policyname = 'sync_outbox_insert_own') then
    create policy sync_outbox_insert_own on public.sync_outbox for insert to authenticated with check (owner_id = (select auth.uid()) and (case_id is null or exists (select 1 from public.damage_cases c where c.id = sync_outbox.case_id and c.owner_id = (select auth.uid()))));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'audit_events' and policyname = 'audit_events_select_own_case') then
    create policy audit_events_select_own_case on public.audit_events for select to authenticated using ((actor_id = (select auth.uid())) or exists (select 1 from public.damage_cases c where c.id = audit_events.case_id and c.owner_id = (select auth.uid())));
  end if;
end $$;

commit;
