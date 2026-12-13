# 09 · Content, i18n and terminology

Arabic is the source language; write keys in `ar.json` first, then `fr.json`, then `en.json`. Keys are namespaced: `campaign.donate.button`, `badge.collection_authorized.label`.

## Glossary (use exactly)
| Concept | ar | fr | en |
|---|---|---|---|
| Campaign | حملة تبرع | Cagnotte solidaire | Fundraiser |
| Association | جمعية | Association | Association |
| Collection authorization | ترخيص جمع التبرعات | Autorisation de collecte | Collection authorization |
| Raised | جُمع | Collecté | Raised |
| Spent (documented) | صُرف بفواتير موثّقة | Dépensé (justifié) | Spent (documented) |
| Verified association | جمعية موثّقة | Association vérifiée | Verified association |
| Collection authorized | ترخيص جمع ساري | Collecte autorisée | Authorized collection |
| Case verified | حالة موثّقة | Cas vérifié | Case verified |
| Expenses documented | مصاريف موثّقة | Dépenses justifiées | Expenses documented |
| Report | إبلاغ | Signaler | Report |
| Test mode | وضع تجريبي — لا أموال حقيقية | Mode test — aucun argent réel | Test mode, no real money |

## Badge tooltips (shown on hover and focus)
- association_verified: "تحققنا من وصل تسجيل الجمعية وهوية رئيسها واتصلنا بها."
- collection_authorized: "للجمعية ترخيص ساري لجمع التبرعات في هذه الولاية."
- case_verified: "تحقق شخصان من فريقنا من الوثائق واتصلا بالمستشفى."
- expenses_documented: "نشرت الجمعية فواتير تثبت صرف التبرعات."

## Tone
Respectful, calm, factual. No guilt pressure ("before it's too late"), no countdown timers, no shocking images. Explain the law simply where it affects users ("We work only with licensed associations so your donation is legal and traceable").

## Formats
Western digits everywhere. Dates: `13 ديسمبر 2026` / `13 décembre 2026`. Amounts via `lib/format`.
