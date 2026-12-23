# Database schema (Django migrations are the source of truth)

| App | Model | Notes |
|---|---|---|
| accounts | User | email login, UUID `public_id`, role (user/moderator/admin) server-assigned, `email_verified`, `deletion_requested_at` |
| campaigns | Category, Campaign, CampaignReview | Campaign: UUID id, owner PROTECT, goal integer DZD, CHECK goal>=1000 and wilaya 1-69, status enum; Review: decision, notes, checks_performed JSON |
| verification | CampaignDocument | private file, server-generated path, SHA-256, size, type |
| contributions | Contribution | Decimal(12,2) DZD, status enum, UNIQUE(contributor, idempotency_key), UNIQUE provider_reference, CHECK amount>0, CHECK is_simulation |
| privacy | ConsentRecord, PrivacyRequest | consent append-only (purpose, granted, version, timestamp, no IP); requests: access/correction/deletion + status |
| audit | AuditLog | append-only (save/delete blocked), actor, action, target, metadata |
Indexes: campaigns (status, category, wilaya), contributions (campaign, status), consents (user, purpose, created_at).
PostgreSQL 16.2 verified by the test suite; SQLite used only for quick local runs.
