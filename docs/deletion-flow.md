# Deletion flow

Implemented user-facing entrypoint:

- `POST /api/cases/[id]/deletion-request`

Current behavior:

1. Authenticates the user.
2. Validates the case UUID.
3. Inserts a `deletion_requests` row using the authenticated user's ID.
4. RLS ensures the request can only target the user's own case.

Pending work:

- Background/server-side processor to remove private Storage objects.
- Anonymization or deletion policy for related records.
- Audit event recording for completed deletion.
- Partial failure recovery and retries.

No public administrative deletion endpoint exists.
