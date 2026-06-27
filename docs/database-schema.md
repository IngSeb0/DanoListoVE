# Database schema

DañoListo VE adds these tables to the existing Supabase project:

- `damage_cases`
- `damage_items`
- `evidence_files`
- `needs`
- `case_consents`
- `deletion_requests`
- `external_publications`
- `sync_outbox`
- `audit_events`

The existing `profiles` table was preserved and extended with nullable `phone`.

Private identifiers are stored in `id` columns. Public verification uses only `damage_cases.public_code`.

Applied migrations:

- `20260627_001_core_schema`
- `20260627_002_rls_policies`
- `20260627_003_public_rpcs`
- `20260627_004_private_storage`
