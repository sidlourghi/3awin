# 04 · Design system: the graph-paper ledger

**Idea:** graph paper is the public ledger. **Orange = money in.** **Green = money verifiably spent.** Every campaign shows both bars.

## Tokens (CSS variables, light / dark)
| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#FBFBF7` | `#0C1628` | page |
| `--card` | `#FFFFFF` | `#13213A` | surfaces |
| `--ink` | `#13233F` | `#E9EDF5` | text, structure |
| `--muted` | `#4A5873` | `#A7B2C8` | secondary text (≥ 4.5:1) |
| `--in` | `#D9480F` | `#FF8A4C` | raised bar, primary button |
| `--out` | `#2B8A3E` | `#5CC97A` | spent bar, verified badges |
| `--alert` | `#B42318` | `#FF7B72` | reports, errors, suspended |
| `--grid-minor` / `--grid-major` | ink 7% / 13% | white 5% / 10% | 8px / 40px grid |

Grid background only on page ground and hero bands, never behind long text blocks (readability).

## Type
Arabic: **IBM Plex Sans Arabic** (UI, headings), **Noto Naskh Arabic** (stories). Latin: **Archivo** (UI, headings), **Source Serif 4** (stories), **JetBrains Mono** (amounts, references). Self-host with `next/font`. Body 17px / 1.6; minimum 13px.

## Components
`Button` `Input` `Select` `Textarea` `FileDrop` `Badge` (tooltip on hover **and** focus, text label always visible) `DualProgress` `CampaignCard` `CampaignHeader` `DonateSheet` (amount → pay → receipt) `UpdateTimeline` `InvoiceGallery` `AssociationCard` (authorization ref + validity) `ReportDialog` `TestModeBanner` `EmptyState` `DataTable` `VerificationChecklist` `Stepper` `Toast`.

### DualProgress spec
- Orange bar: `raised_dzd / goal_dzd`. Green bar: `spent_verified_dzd / goal_dzd`. Each is capped at 100% visually, with exact numbers below.
- Text: "جُمع 744,000 دج من 1,200,000" / "صُرف 492,000 دج بفواتير موثّقة".
- `role="img"` with a full aria-label in the current locale.

## UX rules
- Mobile-first; 44px targets; pages usable on slow 3G (SSR, WebP, lazy images, no heavy client JS on public pages).
- RTL with logical properties only (`ms-`, `pe-`, `start-`, `end-`). Icons that show direction flip in RTL.
- Numbers: Western digits in all locales; DZD formatting via `lib/format` (`1 200 000 DA` fr, `1,200,000 دج` ar).
- Dignity: no shocking photos, faces only with consent, initials by default.
- Every empty state explains the next action. Every error says what to do.
- `prefers-reduced-motion` respected. Visible focus ring (`--in`, 3px).
- GoFundMe is a functional reference only; never copy its branding or layout.
