# Supabase current state

Project ref: `binsgfuzkxylonppiohb`

Project URL verified through Supabase MCP: `https://binsgfuzkxylonppiohb.supabase.co`

## MCP tools used for inspection

- `get_project_url`
- `list_tables`
- `list_migrations`
- `list_extensions`
- `list_edge_functions`
- `execute_sql`
- `get_logs`
- `get_advisors`
- `get_publishable_keys`

## Initial state

The project is not empty. Existing public tables are from a learning/course domain, including:

- `profiles`
- `user_roles`
- `courses`
- `modules`
- `lessons`
- `lesson_progress`
- `quizzes`
- `quiz_questions`
- `quiz_attempts`
- `tracking_events`
- `recommendations`
- `resources`

The existing `profiles` table is linked to `auth.users` and already has RLS policies for owner read, insert, and update. It did not include a `phone` column during inspection.

## Schemas

Schemas observed through MCP include:

- `auth`
- `extensions`
- `graphql`
- `graphql_public`
- `private`
- `public`
- `realtime`
- `storage`
- `supabase_migrations`
- `vault`

## Migrations

Existing remote migrations:

- `20260610122237`
- `20260616144212_remote_security_hardening_private_functions_and_rls`
- `20260616151458_courses_catalog_schema_and_policies`
- `20260616151545_courses_table_data_api_grants`
- `20260616151751_grant_has_role_execute_for_policies`

No local `supabase/migrations/001_initial.sql` file existed before this work.

## Extensions

Installed extensions include:

- `pgcrypto` in `extensions`
- `pg_stat_statements` in `extensions`
- `supabase_vault` in `vault`
- `uuid-ossp` in `extensions`
- `plpgsql` in `pg_catalog`

Many optional extensions are available but not installed.

## Functions and triggers

Existing public function:

- `public.update_updated_at_column()`

Existing public trigger:

- `profiles_updated_at` on `public.profiles`

Storage system functions and triggers are present in the `storage` schema.

## Storage

No buckets existed during inspection.

## Policies

Existing RLS policies cover the course-domain tables and `profiles`. No DañoListo VE tables or policies existed before this work.

## Advisors

Security advisor returned no lints during initial inspection.

Performance advisor returned informational warnings on existing course-domain objects, including unindexed foreign keys and unused indexes. These were pre-existing and were not changed.

## Notes

The MCP `list_branches` call returned an internal error indicating the project reference was missing when validating permissions. Other project-scoped MCP tools successfully accessed `binsgfuzkxylonppiohb`.
