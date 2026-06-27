# Storage security

Bucket: `private-evidence`

Properties:

- Private bucket.
- No permanent public URLs.
- Maximum file size: 20 MB.
- Allowed MIME types: JPEG, PNG, WebP, PDF.

Path format:

```text
{owner_id}/{case_id}/{evidence_id}.{extension}
```

Storage policies allow authenticated users to select, insert, update, and delete only objects whose first path segment equals `auth.uid()`.

Signed URLs are generated server-side through `/api/evidence/[id]/signed-url` after validating that the evidence row is visible to the current user through RLS. URLs expire after 120 seconds and are returned with `Cache-Control: no-store`.
