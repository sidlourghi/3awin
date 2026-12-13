# 01 · Legal guardrails (why the hard rules exist)

> Research summary from December 2026, **not legal advice**. Confirm every point with an Algerian lawyer. Record answers in `open-questions.md`.

| Rule in code | Legal reason | Status |
|---|---|---|
| Campaign needs a valid collection authorization | **Ordonnance 77-03 (19 Feb 1977)**: any collection of donations needs prior authorization (wali for one wilaya, Interior minister for several). Collecting without one: 1 month–2 years prison + fine. Enforced by courts. | Reported (secondary sources); how it applies online is unclear |
| Only associations collect | **Loi 12-06 (12 Jan 2012)** on associations: registered associations may run charitable activities. Foreign funding needs prior approval (art. 30). A replacement law is on the 2026–27 parliamentary agenda. | Confirmed / pending reform |
| Platform never holds funds | **Loi 23-09** (monetary and banking law, 2023) + **BA Règlement 25-02** (14 Apr 2025): holding and moving funds for others is a licensed payment-service activity | Confirmed |
| No crypto, AML records, suspicious flags | **Loi 25-10** (July 2025) amending AML law 05-01: non-profits that collect funds are supervised and must refuse funds of unknown origin; crypto-assets banned | Reported |
| Data in Algeria, DPO, impact assessment, breach procedure | **Loi 18-07** amended by **Loi 25-11** (24 Jul 2025); supervisor: ANPDP. Transfers abroad need authorization. Health data is sensitive. | Confirmed |
| Registered company, legal notices, local hosting | **Loi 18-05** (10 May 2018) on e-commerce (whether it applies to a donation platform is an interpretation) | Confirmed / interpretation |
| 69 wilayas | **Loi 26-06 (4 Apr 2026)**, JO n° 25 (5 Apr 2026): 69 wilayas, 1,541 communes | Confirmed |

## Consequences for features
- **No "withdraw funds" feature exists.** An association already has the money; it uploads **expenses with invoices** instead.
- **Authorization validity drives campaign life.** It auto-closes on expiry (`close_expired_campaigns()`, daily).
- **Diaspora:** an Algerian CIB/Edahabia card works like a resident's. Otherwise show the association's official account details and an honest explanation. No foreign card acceptance until a bank or licensed PSP confirms it in writing.
- **Public pages show** the association name, authorization reference, issuing authority and validity. They never show beneficiary identity or medical details beyond consented, redacted text.
