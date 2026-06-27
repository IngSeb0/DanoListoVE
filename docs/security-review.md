# Security review

Supabase project ref: `binsgfuzkxylonppiohb`

Security controls implemented:

- RLS enabled on DañoListo private tables.
- Owner-based policies use `auth.uid()` and verified case ownership.
- Public verification uses RPC by public code, not UUID.
- Anonymous statistics apply a minimum group threshold of five cases.
- Evidence bucket remains private.
- Signed URLs are short-lived and generated server-side only.
- Environment validation fails when `DATA_MODE=supabase` is missing required variables.

Known advisor warnings:

- Supabase security advisor warns that the two public RPCs are `SECURITY DEFINER` and executable by `anon`/`authenticated`. This is intentional for public verification and aggregate statistics, with fixed `search_path` and restricted return shape.
- Performance advisor reports unused-index warnings on new tables because the schema currently has no production traffic. Pre-existing course-domain warnings remain untouched.
