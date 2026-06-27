# Offline sync

Offline state uses IndexedDB through Dexie.

Flow:

```text
IndexedDB
  -> Next.js API
  -> Supabase with RLS
```

The browser never writes directly to private Supabase tables.

Implemented local concepts:

- Device UUIDs.
- Idempotency keys.
- Local outbox.
- States: `local`, `pending`, `syncing`, `synced`, `error`.
- Limited retry backoff.
- Draft preservation after sync failure.

External publishing integrations remain disabled.
