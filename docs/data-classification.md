# Data classification

Public data:

- `public_code`
- Created date
- Property type
- State
- Municipality
- Evidence count
- Case status
- Whether integrity evidence is available
- Aggregated statistics with groups of at least five cases

Private data:

- Internal UUIDs
- `owner_id`
- Full name
- Phone
- Exact address
- Sector
- Storage paths
- File hashes
- Evidence files
- Consent records
- Sync payloads
- Audit metadata

Private data is protected by RLS and must not be returned by public routes.
