# Legal compliance research (status: NOT a legal opinion)

**DRAFT — REQUIRES REVIEW BY QUALIFIED ALGERIAN LEGAL COUNSEL BEFORE PRODUCTION USE.**

Nothing in this repository has been verified against official primary sources (Journal Officiel) by the development team. The texts below come from the owner's brief (CLAUDE.md §10) and from secondary notes in `docs/01-legal-guardrails.md` (itself marked "reported, secondary sources"). They are listed so counsel can verify them. **No legal conclusion is settled.**

## Confirmed requirements
None confirmed by primary source.

## Reported by the owner / secondary notes (to verify)
| Topic | Reported text | Why it matters | Product behaviour today |
|---|---|---|---|
| Personal data | Law 18-07, reportedly amended by Law 25-11 (24 Jul 2025) — verify; ANPDP guidance | Identity/medical documents, hosting, transfers, rights, declaration | Data minimisation, private evidence, consent records, access/correction/deletion requests, audit log. Retention periods undefined. |
| E-commerce | Law 18-05 | Legal notices, applicability to a donation platform is an interpretation | Business information page with placeholders only |
| Consumer protection | Law 09-03 (amended) | Refund/cancellation, information duties | Sandbox only; refund policy states real rules are undefined |
| Associations / public fundraising | Law 12-06; Ordinance 77-03 on public collection (reported) | May individuals or the platform publish appeals? Authorisation needed? | Not decided; ADR 0001 (associations collect) from the earlier prototype is **not** adopted by this codebase |
| Copyright | Ordinance 03-05 | Takedown, image rights | Rights confirmation + draft takedown policy; no workflow yet |
| Payments / banking / FX | Law 23-09, Bank of Algeria regulations (reported) | Holding or moving funds for others may be licensed activity | **No real payments, no provider, no custody.** Sandbox only |
| AML | Law 05-01 as amended (reported) | Obligations of fundraising actors | Not implemented; real payments blocked |
| Investment crowdfunding | COSOB Regulation 23-01 | Do not assume it applies to donations | Product is donation-only: no equity/repayment/return |
| Territory | 69 wilayas (Law 26-06, reported) | Codes 59-69 from secondary sources | Flagged in `open-questions.md` #9 |

## Interpretation (ours, unverified)
- A donation-only, sandbox-only platform that moves no money avoids payment-institution questions *today*; this changes the moment real payments are considered.
- Publishing campaign appeals online may still need authorisation; unknown.

## Open questions for counsel
See `docs/legal/legal-review-checklist.md` (12 items) and `docs/open-questions.md`. In particular: may 3AWIN and/or campaign owners publish public fundraising appeals; collect contributions; settle directly to beneficiaries; accept foreign contributions; host or transfer personal data abroad; process identity and medical documents; required retention periods; cookie rules.

## Requirement #20
The owner's 20th requirement was unreadable and has **not** been guessed or implemented.
