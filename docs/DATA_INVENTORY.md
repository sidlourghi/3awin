# Data inventory
| Data | Purpose | Visible to | Retention (proposed, unvalidated) |
|---|---|---|---|
| Email, name, language | Account | user, staff | while account exists |
| Password hash (Argon2) | Auth | nobody | while account exists |
| Campaign text | Fundraising | public once approved | until removed |
| Evidence files (identity/medical/other) | Verification | owner, moderators | see DATA_RETENTION.md |
| Simulated contributions | Sandbox demo | contributor only (amount public only as totals) | while campaign exists |
| Consent records | Proof of choice | staff | indefinitely (proof) |
| Privacy requests | Rights handling | user, staff | until resolved + period TBD |
| Audit log | Security | staff | period TBD |
| Cookies | sessionid, csrftoken, 3awin_consent | browser | session / 180 days |
No analytics, advertising or third-party embeds are used. No real payment data is collected.
