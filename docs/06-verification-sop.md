# 06 · Verification procedures (SOP)

The UI (`/verify`) turns each checklist below into required checkboxes + notes. A check can't be marked `passed` until every box is ticked and evidence is attached.

## Association (`check = association`)
- [ ] Registration receipt matches name and number on statutes
- [ ] President's national ID matches the receipt
- [ ] Phone call to the association's listed number; the person named answers
- [ ] Confirmation with the commune/wilaya associations office (record the date and the person)
- [ ] Bank/CCP account holder name = association name (never a personal account)

## Collection authorization (`check = authorization`)
- [ ] Document is from the competent authority (wali or Ministry of the Interior)
- [ ] Reference number, dates and scope typed exactly as on the document
- [ ] Authority confirmed by phone or letter when the format is unfamiliar

## Organizer identity (`check = identity`, subject `profile`)
- [ ] ID photo is clear and valid; the name matches the profile
- [ ] Phone verified by OTP; video call or in-person check if the campaign is above the threshold set in `config/site.ts`

## Beneficiary / case (`beneficiary`, `medical_case`)
- [ ] Signed consent from the beneficiary or legal guardian
- [ ] Medical report and quote from an identifiable hospital or clinic
- [ ] **Phone call to the hospital/doctor** confirms the patient and the amount
- [ ] Reverse-image search on photos (catches photos lifted from the web)
- [ ] Duplicate check: same ID, phone or account in other cases
- [ ] **Second verifier** reviews independently (database-enforced for medical)

## Expense (`expense`)
- [ ] Invoice names the payee and amount; date after campaign start
- [ ] Paid to the hospital/supplier, not to a person (unless justified and noted)
- [ ] Redacted public copy created (no patient name or ID numbers)

## Reports (fraud)
Answer within **48h**: `open → investigating`. If credible: suspend the campaign (admin), contact the association, record the outcome. Repeat offenders: suspend the association.
