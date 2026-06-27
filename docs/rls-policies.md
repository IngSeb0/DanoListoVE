# RLS policies

RLS is enabled on every DañoListo table containing user data.

Policy model:

- `damage_cases`: authenticated users can read, create, update, and delete only rows where `owner_id = auth.uid()`.
- `damage_items`, `evidence_files`, `needs`: access is allowed only when the related `damage_cases.owner_id` matches `auth.uid()`.
- `case_consents` and `deletion_requests`: users can read and create only records for their own cases.
- `sync_outbox`: users can read and insert only their own sync events.
- `audit_events` and `external_publications`: users can read only records associated with their own cases.

Anonymous users cannot list private tables directly.

Public access is limited to RPCs:

- `get_public_case_verification(public_code text)`
- `anonymous_statistics()`
