## 2026-11-28 — Schedule editor day changes save; no save on open (jemery, ttomlinson)
- Schedule editor (`schedule-editor.js`): when only days, timing or planned weeks change, the stored dose, unit, draw and reconstitution are kept exactly and are no longer re-validated, so stored protocol values (IU vials, blends, oils, "units" doses) no longer block a day change. Dose fields are still validated when the client edits one. Health check found 52 pages blocked; local re-test of affected pages: 0 blocked.
- jemery, ttomlinson: a fresh device no longer pushes the default schedule to the cloud on open (the one-time "added compounds" migration only persists for devices that already had a saved schedule).
- `?v=5` for schedule-editor.js and a scoped sw.js cache bump on all 155 portals. No doses, vials, invoices, ledger or inventory changed.

## 2026-11-27 — Ryan Green $100 payment toward HGH + Sleep quote
- /rgreen/ open quote was $289.99 (HGH 40 IU ×5 at 20% friends-and-family off + Epithalon + Pinealon + shipping). After a $100 payment on 2026-11-27: paid to date $2,255.00, balance due $189.99. Card/Apple Pay charges $195.69 (balance + 3% fee).
- Paths: `rgreen/index.html`, `rgreen/sw.js`, `supabase/functions/create-payment-intent/index.ts`. Cache bumped with `pay100-20261127`.
- Ledger: $100 was already logged on 2026-11-20 as pl_sales 854–855 (Epithalon 50 mg ×1 @ $50 and Pinealon 10 mg ×2 @ $25, tag RGREEN-HGH-SLEEP-PAID-PULL-20261120, note said $189.99 due). No second sales row was added, and no inventory was deducted for this page update. The 11/20 note also named a full pull of 5 HGH 40 IU, but no HGH sales row exists.
- State: branch `rgreen-100-partial-20261127`.

## 2026-11-26 — John Emery protocol groups and eprice-style quote cart
- /jemery/ protocol is grouped as Gut Healing Protocol and Holy Trinity Stack (Semax/Selank ungrouped; Cycle 1 past and Cycle 2 unchanged). Two unpaid quotes use the /eprice/ checkbox cart: Gut Healing $144.98 or Holy Trinity $1,589.99 alone (each includes shipping); both checked = $1,724.98 with shipping charged once. Paid $820.00 unchanged.
- Paths: `jemery/index.html`, `jemery/sw.js`, `portal-extras.js`. Cache bumped with `cart1`. No inventory, ledger, P/L, or payment-allowlist changes.

## Multi-quote shipping rule (all future pages)
- Any client page with more than one unpaid quote must use the same checkbox cart as /eprice/ (`portal-extras.js`). Each quote may include a $9.99 2-Day UPS line so a single selected quote is priced with shipping. When the client checks more than one quote, the cart adds merchandise only and charges shipping once ($9.99). Never add $9.99 per selected quote in a combined cart.

## 2026-11-26 — John Emery Holy Trinity added to open quote
- Added Holy Trinity line items to the existing unpaid Gut Health & Recovery quote on /jemery/ and added those compounds to Protocol/Schedule with /ngillan/ doses. Paid history, BAC and single shipping line preserved. Quote total $1,724.98. Due $1,724.98. Paid $820.00 unchanged.
- Paths: `jemery/index.html`, `jemery/sw.js`. Cache bumped with `trinity1`. No database, inventory, ledger or payment-allowlist changes.
- State: branch `jemery-holy-trinity-20261126`.

## 2026-11-26 — Client portal protocol and quote update
- Added three owner-approved compound entries to one existing client portal's Protocol and active weekday Schedule, plus a separate unpaid quote. Existing paid invoices and prior schedule selections are preserved; a one-time schedule migration adds the new entries and queues the schedule sync.
- Paths: `jemery/index.html`, `jemery/sw.js`. Cache: `jemery-master-sched1-v9-context-v1-controls-v1-calcact1-sgk1-extras1-dedupe1-legacy1-nostore1-nopriceBtns1-sheet1-sheet2-gutstack1-20261126`. PR #312; branch commit `3f939c9edba4b3d17883f827553486745daddb4b`.
- Checks: source arrays parsed; quote line arithmetic reconciled; existing paid invoice count and paid total preserved; only the requested portal and its scoped cache changed. JavaScript syntax, rendered 390 px review, and live Pages verification remain pending. No production database, inventory, ledger, payment or client-submission writes.
- State: PR #312 squash-merged to `main` as `03dd93e36e87ef818a825ad6e13c07330f0442d9`. Main source and scoped cache verified after merge. GitHub Pages run and live page/iPhone rendering could not be independently verified in this session.

# Bio Linked Solutions — project status

## 2026-11-24 — Master sheet values filled in; catalog regenerated
- Owner filled in Master Dosing rows (NAD+ 1000 mg added; GHK-Cu, KPV, HCG, Tirzepatide 30 mg completed; testosterone cypionate listed brand-neutral as one "TRT Cypionate · 250 mg/mL · 10 mL" entry). Regenerated `bl-dosing.js` (56 entries; duplicate same-product rows merge into one). `?v=3` on 153 portals; root and portal SW caches bumped. No protocol, invoice, ledger or inventory changes.

## 2026-11-24 — Cloud sync turned on for one client portal
- Owner approved turning on cross-device sync (schedule, nutrition, calculator) on `msalenti/`, which had it stubbed off since 2026-11-18. The cloud had no saved state for this slug, so existing on-device data is lifted up on first load (verified with a mocked backend). `msalenti/sw.js` and root `sw.js` caches bumped. No protocol, invoice, ledger or inventory changes.

## 2026-11-24 — Dosing catalog matches the Master Dosing sheet; schedule and calculator adds save fully

- `bl-dosing.js` is now generated from the Master Dosing Google Sheet (owner's source of truth) by a private script outside this repo. Names, vial sizes, recon, dose, draw and timing/schedule are copied verbatim; blank sheet cells stay blank; no prices or notes. The schedule Add compound list, the calculator dropdown and the Index tab on every protocol page read this one file.
- Schedule Add compound (`schedule-editor.js`, `schedule-engine.js`): the master pick keeps the vial in the name and prefills dose and days from the sheet (Mon–Fri when the sheet has no schedule). The vial and planned weeks are saved with the added compound. Editing or removing an added compound after a reload now updates that compound itself (previously it saved only to a local cache and could affect a protocol row with the same name).
- Calculator (`bl-schedule-days.js`, new, loaded last on every portal): the vial stays with the compound name, and "+ Add to My List" continues to the weekday picker (sheet days, else Mon–Fri). Day choices are a personal override; protocol content is unchanged.
- Older-family copies updated the same way: `mpauldino/`, `nprince/`, `rhurst/` editors; calculator day defaults on `mpauldino/`, `cpauldino/`, `mp-gold/`. Root and portal service worker caches bumped. No invoice, price, lab, ledger or inventory changes.

## 2026-11-23 — Invoice tab line-item layout and Apple Pay button size
- Updated a client Invoice tab to the standard line-item invoice layout (serif header, Line Items rows, gold order total, payment buttons and the payment-app note). Sized the shared Apple Pay button to match the other payment buttons (full width, same height and radius). Root and portal service worker caches bumped. No ledger or inventory changes.


## 2026-11-23 — Client portal layout match and quote update
- Rebuilt a client portal from the Michael Johnson master layout so tabs, nav, sections, styles and shared scripts match. Updated an unpaid quote to drop shipping on a hand-delivered order and refreshed payment amounts including the card 3% fee. Root and portal service worker caches bumped. No ledger or inventory changes.


## 2026-11-23 — Settled annual invoice display
- Clarified paid-in-full invoice summary and distinguished historical complimentary order from current settled annual program. Paths: `ttomlinson/index.html`, `ttomlinson/sw.js`. Main commits `80b9c4e`, `ee588f9`. Existing ledger entries verified; no duplicate ledger or inventory writes. Cache refreshed in source; live deployment and mobile check pending.

## 2026-11-23 — Visible Invoice tab on a client portal
- Added a visible Invoice tab to a client portal's main nav, welcome list and phone menu. The unpaid quote and payment buttons now render on that tab. Root and portal service worker caches bumped. No ledger or inventory changes.

## 2026-11-23 — Portal invoice reconciliation
- Updated two existing portal invoice statuses and paid/quoted totals to match confirmed payments; preserved unpaid quotes and item prices. Bumped both portal service worker caches. Paths: `lprice/index.html`, `lprice/sw.js`, `eprice/index.html`, `eprice/sw.js`. Main commits: `5187358`, `f1c1b46`, `a66afd1`, `e8c3c3e`. Invoice JSON parsed and totals recomputed; live deployment and mobile rendering not yet verified. No further ledger or inventory changes.

## 2026-11-23 — Client portal rebuilt on the master layout
- Rebuilt a client portal from the mpauldino master layout so shared layout scripts, chrome, tabs and styling match. Client-specific protocol and quote data were preserved. Owner-only labs, DNA results, personal supplements and dose-editing were omitted. Root service worker cache bumped. No ledger or inventory changes.


## 2026-11-23 — New member portal
- Added a master-layout member portal and Share entry with an unpaid quote. Protocol details were copied from existing member pages. Registered the Apple Pay quote on the payment-function allowlist and bumped the root service worker cache. No ledger or inventory changes. Inline JavaScript validated. Deployment and live verification pending.


## 2026-11-23 — Portal calculator and schedule-control repair
- Fixed shared schedule edit controls for legacy/current-cycle row matches and legacy calculator-added entries; clarified mg/mcg/IU choices on iPhone without permitting incompatible conversions.
- Shared files: `schedule-engine.js`, `schedule-editor.js`, `calc-feedback.js`. Refreshed `ejirikils/sw.js` and root `sw.js` caches; all portals loading shared scripts receive the fixes.
- No client dose, prescribed schedule, invoice, stock, storage key or database changes. PR: fix-portal-calc-edit-20261123; deployment and iPhone verification pending.


## 2026-11-22 — Portal cycle update
- Updated invoice status, active schedule and portal cache.

## 2026-11-22 — Confirmed weekday schedule
- Updated the protocol card and daily schedule to reflect confirmed weekdays. Preserved unspecified time of day. Inline syntax validated.

## 2026-11-22 — Protocol card correction
- Filled documented preparation and dose fields on the card and calculator. Unspecified schedule fields remain pending. Inline JavaScript validated.

## 2026-11-22 — New member portal
- Added a master-layout member portal and Share entry. Validated invoice data and inline JavaScript.

## 2026-11-22 — Tablet strength label
- Updated the confirmed strength on one protocol card and its weekday schedule. Refreshed the portal cache.

## 2026-11-22 — Expanded card layout
- Matched the reference card paragraph structure and compact four-row facts. Preserved deferred scheduling. Inline syntax passed.

## 2026-11-22 — Standard protocol fact rows
- Reused the master compound card renderer for annual and deferred entries. Verified renderer parity and inline syntax.

## 2026-11-22 — Protocol instructions
- Added mixing and timing fields to two protocol cards and linked the weekday entry to its details. Inline syntax passed. Deferred regimen awaits confirmation.

## 2026-11-22 — Protocol labeling
- Clarified tablet strengths and timing, added a deferred protocol entry and refreshed the portal cache. Inline script syntax passed.

## 2026-11-22 — Weekday schedule and compound descriptions
- Updated the portal schedule and protocol explanations and refreshed its service worker. Individual doses await confirmation.

## 2026-11-22 — Annual program update
- Updated one portal’s annual supply summary, nutrition defaults and local service worker. Verified the invoice arithmetic.

## 2026-11-21 — Schedule editor asset refresh
- Refreshed scoped schedule engine, editor and controls asset URLs in rholm/index.html and its service-worker asset list. Cache rholm-schedule-editor-v4-20261121. Fresh-load testing already opened rows, so the reported stuck state was not reproduced. Isolated 390 px browser checks passed expansion, draft edit, calculated draw, save, reload and reopen using mocked networking. User's existing device cache and cloud save remain unverified. No production member data changed. Publishing the cache refresh via GitHub.


## 2026-11-21 — Invoice card selection presentation
- Moved cycle selection into individual invoice headers with Quote badges, itemized rows and Pay now footers, following the supplied visual reference. Removed the separate picker. Cycle headings use Master Cycles categories and numbers. Updated AGENTS.md and scoped cache gmahan-invoice-v117. Files: gmahan/index.html, gmahan/sw.js, AGENTS.md. Mock checkout checks passed at 390 and 1200 px, including multi-select, deselection, combined totals and duplicate handling. Inline script syntax and diff checks passed. Publishing through GitHub connector.


## 2026-11-21 — Combined cycle selection on invoices
- Added titled checkboxes and combined checkout to one portal, with shared quantities, one standard water and one shipping charge. Saved the convention in AGENTS.md. Mock catalog checks passed at 390 and 1200 px, including deselection, totals and repeat adds. Files: gmahan/index.html, gmahan/sw.js, bl-portal-shop.js, sw.js. Deployment verification follows the push.


## Optional shipping / local pickup in client cart — 2026-11-20
- Updated the Johnson Shop & Reorder checkout to offer a checked shipping option ($9.99 UPS 2-Day) with required street, city, state, ZIP, and optional suite; unchecking selects free local pickup and removes shipping from subtotal, Apple Pay/card amount, and manual-payment total. Both `portal-stripe-checkout` and `order-confirm` validate fulfillment and store fulfillment/address server-side with the order (not in static files). Manual-payment confirmation emails now include pickup or shipping instructions. Files: `bl-portal-shop.js`, `bl-portal-shop.css`, `mjohnson/index.html`, `mjohnson/sw.js`, `sw.js`, `supabase/functions/portal-stripe-checkout/index.ts`, `supabase/functions/order-confirm/index.ts`. Assets `bl-portal-shop.js?v=13`, `bl-portal-shop.css?v=7`; affected scoped/root service-worker cache suffix `-shipChoice1`. JS syntax and source-path checks passed. No customer submissions, card charges, inventory pulls, or P&L writes used as tests. PR #273 merged into `main` (`e75d1d11f75e029cead846ee9a0fd24630b090df`). Supabase `portal-stripe-checkout` ACTIVE v6 (`verify_jwt=false`), `order-confirm` ACTIVE v5 (`verify_jwt=true`). GitHub source and JS syntax verified; live GitHub Pages and iPhone shipping/cart interaction could not be confirmed (external live domain unreachable). No production orders or charges were used as tests. Remaining: Stripe paid-order notification/webhook reconciliation, iPhone manual checkout review.


## R Holm Pages republish request — 2026-11-20 (America/Denver)
- Confirmed `rholm/index.html` on `main` contains the tap-to-expand daily Schedule rows from PR #272. Triggered a fresh GitHub Pages publish by updating only `rholm/sw.js` cache from `rholm-paid-v1-20261119-nopriceBtns1-doseExpand1` to `rholm-paid-v1-20261119-nopriceBtns1-doseExpand1-publish2` (commit `6c26b1fa97d446f8cc325a6eaa0520521e7d3858`). No treatment, invoices, schedule values, inventory or database changes. GitHub content confirmed; GitHub Pages workflow-green status and live iPhone behavior could not be independently confirmed because live domain access failed in this session. Next: open cache-busted `/rholm/?v=273`, verify Schedule compound expands on iPhone.


## R Holm schedule compound expansion — 2026-11-20
- Fixed the Schedule daily compound rows so tapping a row expands native HTML details with the compound's existing description, reconstitution, draw, site and timing. Previous daily rows were static divs with no click handler. Client protocol values, dosing, paid invoices, stored schedule and inventory unchanged. Files: `rholm/index.html`, `rholm/sw.js`; cache `rholm-paid-v1-20261119-nopriceBtns1-doseExpand1`. All inline JS blocks passed syntax checks; iPhone/browser interaction and GitHub Pages deployment not yet verified. Branch `rholm-schedule-expand-20261120`; PR/commit verification to be recorded after merge.


## In-page portal payments — 2026-11-20
- Request: cart Apple Pay should open the native payment sheet on the same client page; card entry and Pay should stay in cart. Added Stripe PaymentIntent actions with server-validated current product prices, quantities, shipping and 3% fee, and verification against site_orders before marking paid. Cash App and Venmo retain prefilled base amount; Zelle now copies recipient and amount instructions. Paths: `bl-portal-shop.js`, `supabase/functions/portal-stripe-checkout/index.ts`, `mjohnson/index.html`, `erica/index.html`, `mjohnson/sw.js`, `erica/sw.js`, `sw.js`, `PROJECT_STATUS.md`, `CHANGELOG.md`. Script version 12; scoped/root caches append `-inlinePay1`. Shared JS syntax checked. No real payment, customer submission, P&L, or inventory writes tested. PR #271 squash-merged (`e1c466d6630bbaf9289767ef41cf4183100b0458`); Supabase `portal-stripe-checkout` active v5. GitHub main file contents and JS syntax verified. Attempts to access the deployed custom-domain pages failed from available verification tools, so Pages deployment/iPhone wallet or card charging are NOT verified. No test charges/orders. Stripe webhook reconciliation remains pending.


## Portal cart pay-now correction — 2026-11-20
- Changed the checkout action on Erica and Johnson portals: selecting Apple Pay or card now shows the 3% fee-inclusive total and `Pay now securely`; manual methods show `Submit order — Pay separately`. An order is marked paid only after Stripe verifies payment, never simply on form submission. Files: `bl-portal-shop.js`, `erica/index.html`, `mjohnson/index.html`, `erica/sw.js`, `mjohnson/sw.js`, `sw.js`; script v11 and scoped/root cache suffix `-paynow1`. No real payments, database or inventory writes were performed for testing. GitHub Pages and iPhone payment flow still require independent verification. Previous PR #269 conflicted with newly merged edits; rebuilt on latest main and merged PR #270 as commit `266ebacee8324e617ae7c12f10c477c86777efe3`. GitHub main and JavaScript syntax were checked. Live Pages delivery/iPhone checkout unverified; no charge performed.


## Erica checkout parity with Johnson — 2026-11-20
- Screenshot review confirmed cart was on `/erica/`, not `/mjohnson/`; prior Stripe integration was explicitly limited to Johnson. Extended secure checkout selection and server allowlist to both portals, preserving the existing manual methods and 3% card fee. Paths: `bl-portal-shop.js`, `erica/index.html`, `mjohnson/index.html`, `erica/sw.js`, `mjohnson/sw.js`, `sw.js`, `supabase/functions/portal-stripe-checkout/index.ts`. Shared script v10; caches append `-ericaCheckout2`. JS syntax checked. No orders, payments, ledger rows, or inventory writes as tests. PR #268 squash-merged to `main` (`39a2f741`), Supabase Edge Function `portal-stripe-checkout` deployed ACTIVE v4. GitHub Pages completion and live iPhone checkout remain unverified; no real charges were used for testing. Webhook reconciliation remains a follow-up.


## Portal cart Stripe Checkout — 2026-11-20
- Follow-up hardening: Stripe Checkout is restricted to card payment methods (eligible Apple Pay included), rather than potentially offering unrelated methods. Source: `supabase/functions/portal-stripe-checkout/index.ts`; no database writes or test charges. Checkout PR #266 and hardening PR #267 squash-merged to main (commits `74b9fc1`, `5ffe612`). Edge Function `portal-stripe-checkout` deployed active v3. GitHub Pages green deployment and iPhone rendering are not independently verified; no real card charge or customer order was submitted.
- Request: add card and eligible-device Apple Pay to one client portal's in-app Shop & Reorder cart without changing existing manual payment options. Source edits on branch `mjohnson-stripe-checkout-20261120`: `bl-portal-shop.js`, `mjohnson/index.html`, `mjohnson/sw.js`, `sw.js`, `supabase/functions/portal-stripe-checkout/index.ts`. Server recalculates totals against Supabase, records a pending order before redirect, and checks Stripe before marking paid on return; it does NOT write P&L or pull stock. Cache names end in `-jcheckout1`. JavaScript parse check passed; deployment and real payment were not tested. Follow-up: verify live checkout flow at iPhone width and implement Stripe notification/webhook reconciliation; a paid order is marked paid only after the customer returns for verification.


## Client welcome headline correction — 2026-11-20
- Replaced the draft-status hero title with the full-name welcome greeting to match Ryan's master. Files: `dbarajas/index.html`, `dbarajas/sw.js`; cache `dbarajas-welcome-header-v4-20261120`. No other page copy, clinical data, quotes, schedules or inventory changed. Source verified; live iPhone confirmation pending.


## Master-cycle reference details on client protocol — 2026-11-20
- Replaced placeholder dose/reconstitution fields in one portal with exact values from the linked Master Cycles sheet for all 26 catalog compounds, retaining client-specific clinician-review caveats and keeping all seven cycles off the schedule. Paths: dbarajas/index.html, dbarajas/sw.js; cache dbarajas-master-dose-reference-v3-20261120. Paid status, invoice totals, lab data and cloud schedule untouched. Source match complete; live iPhone rendering and deployment not confirmed.


## Ryan-master portal alignment — 2026-11-20
- Aligned two client portals to the Ryan Green layout: msalenti replaces a hardcoded overview with Ryan's compound renderer, preserves all paid schedule entries and displays quoted choices as inactive; dbarajas uses Ryan's presentation rules and honors ?tab=labs. Files: msalenti/index.html, msalenti/sw.js, dbarajas/index.html, dbarajas/sw.js, AGENTS.md. Cache: msalenti-ryan-master-v4-20261120 / dbarajas-ryan-parity-v2-20261120. No billing, ledger, stock or treatment changes. Script syntax and Ryan renderer checked on both portals; deployment/browser testing remains unconfirmed.

## Client portal mobile layout repair — 2026-11-20
- Repaired malformed script placement within an HTML comment and stacked long dosing instructions at full card width on iPhone. Paths: msalenti/index.html, msalenti/sw.js; cache msalenti-layout-fix-v2-20261120. Existing protocol numbers, schedule, quotes, paid invoices and inventory untouched. Source checks done; live iPhone confirmation pending.


## Portal master-source directions — 2026-11-20
- Request: replace generic active-cycle directions with the recorded master-sheet recon, dose, draw and timing in `msalenti/index.html`. Added `msalenti/sw.js` (`msalenti-master-notes-v1-20261120`) and `msalenti/manifest.json`. Paid invoices, inventory and existing schedule values unchanged. Checked four active compounds against both master sheets; live GitHub Pages/iPhone confirmation pending.

Last reviewed: 2026-11-12 (America/Denver).

## BioLinked promo video embed — 2026-11-20
- Request: owner asked for the approved promo video on the home page and embedded on the intake form. Paths: assets/video/biolinked-promo.mp4 (6.4 MB, H.264/AAC, faststart), assets/video/biolinked-promo-poster.jpg, promo-embed.css, index.html (section after hero), intake.html and intake/index.html (below cover lead). Root sw.js cache bumped (promo1); video not precached. Form logic, promo code and fields untouched.
- Checks: 390px and desktop headless screenshots of all three pages, no horizontal overflow. Merge/deploy state recorded in the PR.

## 3% card fee on open card links — 2026-11-19
- Open card links now charge base x 1.03: rgreen (done earlier) and vbernal-quintana remaining balance ($220.98 -> $227.61). Paid-order links (rhurst $309.99, vbernal $299) untouched. No ledger or inventory change. See AGENTS.md for the standing rule.

## Epithalon / Pinealon 20-day cycles — 2026-11-19
- rgreen/index.html + sw.js: Pinealon 10 mg x 2 vials, 2 mL BAC, 1 mg / 20u daily PM, 20 days; Epithalon 50 mg x 1, 3 mL, ~2.5 mg / 15u, 20 days. Master sheets and AGENTS.md updated. Other clients untouched.

## rgreen Sleep Stack quote — 2026-11-19
- Quote "HGH 40 IU x 5 + Sleep Stack": HGH 5 x $45, 20% friends & family off HGH only, Epithalon 50 mg x 1 @ $50, Pinealon 10 mg x 2 @ $25, shipping $9.99 = $289.99 (no extra BAC water or shipping). Card button uses a separate payment link that includes a 3% card fee; the page total stays $289.99. Quote only: no ledger or inventory change.
- Protocol: cycle "The Deep Reset" (Epithalon ~2.5 mg / 15u, Pinealon 2 mg / 20u, PM daily, run straight, from the master Sleep & Stress cycle). Quoted compounds start off the schedule (same as eprice) until added back.
- Source: `rgreen/index.html`, `rgreen/sw.js`. Checks: inline render at phone width (protocol, schedule, invoice), no page errors. Publishing: merged via PR on branch rgreen-sleep-stack-quote.

## Invoice supply durations — 2026-11-18
- On the edited client portal, all five quotes show their supply duration above the cycle title in the invoice list and detail view. The two year-long quotes say “12-month supply,” and the three optional quotes say “8-week cycle.” Existing quantities, totals, quote status, and schedule data are preserved.
- Source: `lprice/index.html`. Based on `main` at `d465e497`. Checked inline script syntax, all five rendered card and detail labels, and invoice data equivalence apart from summary text.
- Publishing: this change targets `main` for GitHub Pages. Check the Pages run and the live invoice views after the commit lands.

## Private Customers page — 2026-11-13
- /admin-customers.html is the only place client cell/email/text consent are read or edited. Real auth: Supabase email+password; admins = app_private.bl_admins (micahpauldino@gmail.com, biolinkedsolutions@gmail.com, admin@biolinkedsolutions.com). Never put contact info in static files; never grant anon select on pl_clients phone/email/sms_* columns. Texting (Twilio) is a later task: only text rows with sms_consent = true and sms_opted_out = false.
- The Admin Hub's own password gate (admin.html) is client-side only and is not security; the P&L tables other than pl_clients contact columns are still fully open to the anon key (see tools/supabase/02_pl_tables_lockdown_OPTIONAL.sql).

## Standing rule: every compound gets a real explanation — 2026-11-12
- Owner: one-word "What this compound is" text is unacceptable. The schedule editor reads /protocol-copy.js (BLProtocolCopy.find by name regex); only if nothing matches does it fall back to the one-word BL_DOSING purpose. When a client gets a compound with no protocol-copy.js entry, add one: 2–3 plain-English sentences (what it is, what it is used/studied for, evidence caveat), no doses. Vilon added and the mpauldino compounds expanded (PR #196); all 58 entries brought to standard on 2026-11-13. compound-library.js still lists 52 compounds with no protocol-copy entry (none on any client schedule yet): add one before that compound goes on a schedule.

## Standing rule: Tesamorelin is always Mon–Fri — 2026-11-12
- Owner (per prescriber): Tesamorelin is always Monday–Friday, never daily or 7 days. Applies to every new protocol, quote cycle and schedule default. Master Dosing (G13) and Master Cycles (H3) say Mon-Fri.
- 2026-11-12: creidle, dholm (10 mg and 20 mg) and dianamaes changed from daily to Mon–Fri; doses, draws and AM/PM unchanged. Only cards, schedule defaults and notes changed; saved-data keys (GK_STORAGE / GK_PROTOCOL_REV) not bumped, so client-saved schedules are kept; sw caches end in -tesamf1. dholm keeps its existing "Daily" group heading (Ipamorelin, also Mon–Fri, sits under it too).

## New client portal: Elvira Larrea Castro — 2026-11-12
- Owner request: new protocol page in the mpauldino layout; Cycle 1 Fat Loss only, add Cagrilintide. Started from origin/main 1d65f4e. Slug elarrea-castro (first initial + full hyphenated last name, like vbernal-quintana).
- Paths: elarrea-castro/index.html, elarrea-castro/manifest.json, elarrea-castro/sw.js (cache elarrea-castro-cycle1-quote-v1-20261112), share/index.html, protocols/index.html (card + count 39), sw.js (root cache -elarrea1). Built by copying tlefree/index.html and replacing only the client data lines (names, nutrition defaults, CMP/ALL/MINE/NOTES/INV/PAID/DUE/CYCABOUT, KP/SCHKEY/CS_SLUG/edit key, GK_STORAGE biolinked-sched-elarrea-castro-gk-v1 and gkSeed); bio-age.js include, BIOAGE_CFG (no markers) and render hook copied from mdowland.
- Protocol: Retatrutide 30 mg / 3 mL, 0.5 mg (5u) Mon + Thu AM, hold at least 4 weeks; Tesamorelin 20 mg / 2 mL, 1 mg (10u) daily AM; MOTS-c 40 mg / 3 mL, ~1.33 mg (10u) M/W/F AM; NAD+ 1000 mg / 5 mL, 50 mg (25u) M/W/F AM, push slowly; Cagrilintide 10 mg / 2 mL, 500 mcg (10u) Monday AM (timing from mdowland; the master sheet has none), titrate.
- Quote · Order 1 $379.98: Retatrutide $50, Tesamorelin 2 × $60, MOTS-c $50, NAD+ 2 × $50, Cagrilintide $40, BAC Water 30 mL $9.99 (22 mL recon total), shipping $9.99. Quote only; no ledger, inventory or Supabase write.
- Note for owner: existing Shred pages (jcollins, lcanino, mgeramanis) run Retatrutide Monday only and Tesamorelin Mon–Fri PM; this page follows the master sheet (Mon + Thu, daily AM) instead.
- Checks: see the PR. Remaining: none known.
- Update 2026-11-12: owner said "Remove NAD". NAD+ removed everywhere on the page; quote now $279.98 (12 mL recon, one 30 mL BAC). Schedule key gk-v2 / rev 2; sw cache elarrea-castro-nonad-v2-20261112. The shared shop catalog and the calculator category label "Energy / NAD+" are sitewide and unchanged.
- Update 2026-11-12: Tesamorelin is Mon–Fri AM per the prescriber (page default + master sheets). GK_STORAGE/rev left at gk-v2 / 2 so saved schedule edits survive; sw cache elarrea-castro-tesamf-v3-20261112. Other pages still showing Tesamorelin every day (not changed, awaiting owner): creidle, dholm, dianamaes.

## Portal extras rollout (Add to Home Screen + Easy reading) — 2026-11-12
- Owner approved rolling the mpauldino nudge and Nutrition Easy reading card out to all 142 client protocol pages. Files: portal-extras.css, portal-extras.js, each client index.html (appended tags only) and sw.js (cache -extras1).
- cpauldino loads bl-client-skin.css twice (its --gold-soft is #f1f1f1) and lacks the shared schedule CSS. portal-extras.css pins the light-theme nudge tint to the reference #e5e1d8 and lets the Schedule day strip shrink, so cpauldino matches and no longer scrolls sideways at 320px.
- Checks and PR: see the PR "Portal extras: Add to Home Screen nudge + Easy reading on all client portals".

## Protocol layout parity with mpauldino — 2026-11-12
- Owner report: /ejirikils/ Protocol layout differs from /mpauldino/ (the reference). Started from origin/main 4a9cb7b.
- Rendered audit of all 142 client protocol pages (excludes sample, workout-demo, mp-gold and redirect/picker folders) at 390px compared each tab's structure with mpauldino. Only ejirikils and cpauldino used the old collapsed group-tile Protocol renderer; the other 140 already used the inline compound-card layout.
- Fix: shared /protocol-layout.js loaded at the end of ejirikils/index.html and cpauldino/index.html; sw.js cache names bumped (-layout1). Client data untouched (index.html = old file + one script line, byte-verified).
- Remaining known differences that are data or pilot features, not layout: mpauldino has no Invoice tab/card and a Vitamins & Supplements tab (its own data); mpauldino and cpauldino show an Add-to-Home-Screen nudge and mpauldino's Nutrition tab has an Easy-reading toggle card that other pages do not have; tabs with no data show their standard empty states.
- Commit/PR/deploy: see PR "Protocol view parity with mpauldino" on branch protocol-layout-parity.

## Public iPhone scroll no longer locks on a direction change — 2026-11-10
- Owner report: on the public site, including the homepage, scrolling down or up on an iPhone 17 then freezes and will not scroll back. Started from origin/main b45ec48d.
- The November 4 fixed header (5f736e0e) was left in place. The lock that remained was on the document: at phone width, bl-theme.css set `html, body { overflow-x: clip !important }`, and the homepage also set `overflow-y: auto` with `overflow-x: hidden`. Beside a non-visible axis, clip computes to hidden, so html became a scrollport. The fixed bar’s `translateZ(0)` / `will-change: transform` layer can catch the same reversed pan. Body on `.bl-public-gold` was already `overflow: visible`.
- Public html and body now stay `overflow: visible`. The bar stays `position: fixed` with the existing `--blnav-h` and safe-area offset, and no compositing layer. Wide tables and tab strips still use their own `overflow-x: auto`. Stylesheet links are `bl-theme.css?v=45` and `public-gold.css?v=7`. The root service-worker cache name ends in `iosscroll1`. The current homepage does not register `/sw.js`; index-legacy.html still does.
- Client protocol shells such as thenry were not edited. thenry still uses `overflow: hidden` on html/body plus an inner `.scroll`, and it does not load these stylesheets. admin.html and suppliers.html still have their own inline `overflow-x: clip` and are not in the public nav.
- Checks on 2026-11-10, headless Chrome, phone widths 390 and 402 and desktop 1280: homepage, Peptide Index, Stacks, Tracker, Analyzer, Bloodwork, intake, and the product line compute overflow-x and overflow-y `visible` on html and body. The document (html) is the scroller. The nav is `position: fixed` with transform `none`. Body padding-top is 74px at phone width and 78px at 1280, and the first heading sits below the bar. Document scrollWidth matches the viewport. Scroll down and back to the top succeeds. The phone menu opens and closes. Stacks’ filter strip still scrolls sideways inside itself. Light and dark homepage overflow values match. Headless Chrome does not reproduce the iOS Safari touch-gesture freeze, so a real iPhone pass is still the owner’s confirmation.
- Commit c5e81316 is on origin branch cursor/ios-public-scroll-5684. Pull request creation was rejected: the GitHub identity is not a collaborator. Compare: https://github.com/micahp20/biolinked-site/compare/main...cursor/ios-public-scroll-5684?expand=1. Not merged. Not deployed.

## Tayla Henry Order 2 marked paid — 2026-11-10
- Owner request: mark the latest thenry invoice, Order 2, paid in full. Leave Paid Order 1 and the protocol unchanged. No ledger, inventory, payment method, or other client page.
- Started from origin/main ad9890b3, which already includes the Order 2 quote (PR #155). Paths: thenry/index.html and thenry/sw.js.
- Order 2 is now ✔ Paid Order 2 $119.98, status paid, total 119.98. The three lines are unchanged: Retatrutide 60 mg × 1 at $100, BAC Water 30 mL × 1 at $9.99, Shipping 2-Day UPS $9.99. The old “quoted” summary was cleared so the card matches Paid Order 1. PAID is 219.98. DUE is 0. Order 1 is still ✔ Paid Order 1 $100.00 with the single 40 mg line at $100 and total 100.0.
- Protocol is unchanged: Monday morning, SubQ, 1.4 mg, 7 units, reconstituted with 3 mL. Cache name is thenry-order2-paid-v1-20261110.
- This page change does not write the ledger or deduct stock. Quoted-to-paid on the portal is not an inventory pull.
- Checks on 2026-11-10: line cents are 10000 + 999 + 999 = 11998, and 10000 + 11998 = 21998. node --check passed on thenry/sw.js and the three inline scripts. Headless Chrome at 1440 and 390, light and dark, with Supabase and non-GET requests blocked. Both invoices render Paid in full, Order 2’s sheet has no pay buttons, and Monday still opens to 1.4 mg / 7u / 3 mL. No page exception. Commit bdf2e894 on branch cursor/thenry-order2-paid-9ebe. Not merged. Not deployed.

## Tayla Henry Retatrutide 60 mg quote — 2026-11-10
- Owner request: add an open quote on thenry only and move the active Retatrutide card from the 40 mg vial to 60 mg in 3 mL without jumping her milligram dose. Paid Order 1 stays $100. No ledger, inventory, or other client page.
- Paths: thenry/index.html, thenry/sw.js. Order 2 is a quote for $119.98: Retatrutide 60 mg × 1 at $100, BAC Water 30 mL × 1 at $9.99, Shipping 2-Day UPS $9.99. PAID 100.0, DUE 119.98. Protocol and calculator: Monday AM, SubQ, Active, 1.4 mg, 7 units, 3 mL. Notes step 7 units, ceiling 40 units. Cache thenry-reta60-v1-20261110.
- Checks: line cents sum to 11998; node --check passed on thenry/sw.js and the page's inline script. No browser pass, per this request. Commit 1e7253a3 on branch cursor/thenry-reta60-quote-c79a. Not merged. Not deployed.

## Annaleah quote replaced with Retatrutide and KLOW — 2026-11-10
- Owner request: the open Cycle 1 quote on annaleah should contain only Retatrutide, two KLOW vials, one 10 mL BAC water, and shipping. Quote only. No ledger, inventory, Supabase, or other client page.
- Started from origin/main 9379b651. Paths: annaleah/index.html and annaleah/sw.js, plus these two memory files.
- The previous $434.96 quote is replaced. Lines are Retatrutide · 30 mg × 1 at $50, KLOW · 80 mg × 2 at $60, BAC Water · 10 mL × 1 at $4.99, and Shipping · 2-Day UPS at $9.99. Total $184.98. Status stays quote. PAID is 0. DUE is 184.98. The label stays Cycle 1 · Fat Loss. The summary names only those four lines.
- Retatrutide · 30 mg is unchanged: morning, Monday and Thursday, start 0.5 mg and titrate, 5 units, 3 mL, with her existing start-slow note. KLOW · 80 mg uses the catalog dose: evening, Monday / Wednesday / Friday, 4 mg, 15 units, 3 mL. The card uses the standard blend definition (GHK-Cu, BPC-157, TB-500, and KPV) and notes that 80 mg in 3 mL is 26.7 mg/mL. Tesamorelin, MOTS-c, NAD+, KPV, and Cagrilintide are off her protocol arrays and her page calculator list. The shared dosing catalog that the calculator dropdown still loads is unchanged. Her older Tirzepatide history note was left in place. This portal was already on the Share page.
- An unpaid quote still opens with nothing on the day schedule. After both compounds are switched on, Monday and Thursday mornings show Retatrutide and Monday, Wednesday, and Friday evenings show KLOW.
- Cache name is annaleah-reta-klow-v1-20261110.
- Checks on 2026-11-10: the four line amounts sum to 18498 cents. node --check passed on annaleah/sw.js and the four inline scripts. Headless Chrome at 1440 and 390, light and dark, with Supabase and every non-GET blocked. The invoice card, the pay sheet at $184.98, and both protocol cards rendered. No page exception. Aborted network calls produced resource errors only. A desktop screen recording of the same flow is saved with this change. No other client file changed.
- Commit a54d3883 is on origin branch cursor/annaleah-reta-klow-quote-e201. Pull request creation was rejected: the GitHub identity is not a collaborator, so no PR number exists. Compare: https://github.com/micahp20/biolinked-site/compare/main...cursor/annaleah-reta-klow-quote-e201?expand=1. Not merged. Not deployed.

## Mike McCarthy add-on marked paid — 2026-11-09
- Owner request: the latest quoted add-on is paid, the unsold optional add-on block comes off the page, and the protocol matches what was purchased. Inventory and the ledger were already recorded. This change writes no database, stock, or ledger row.
- Started from origin/main d971f076. Only mmccarthy/index.html, mmccarthy/sw.js, and these two memory files change.
- The $219.98 quote is now ✔ Paid Add-on · Wolverine + KLOW + Cartalax. Lines are unchanged: Wolverine BPC-157/TB-500 10 mg × 2 at $30, KLOW 80 mg × 2 at $60, Cartalax 20 mg × 1 at $25, BAC water 10 mL × 1 at $4.99, 2-Day UPS $9.99. Paid to date is $1,769.91. Quoted is $0.00. Pay now is gone. Order 1 stays $164.99 and the Prime Stack stays $1,384.94, including the Prime Stack BAC line “BAC Water 3 mL × 17 vials” at $24.95.
- The Prime Stack optional block is gone: IGF-1 LR3, KLOW, AOD-9604, 5-Amino-1MQ, N-Acetyl Adamax, the extra BAC line, the add-ons subtotal, and the with-all-add-ons total. Those unsold protocol cards are gone with it.
- Wolverine’s protocol card is Wolverine · BPC-157/TB-500 10 mg. Dose 1 mg, draw 20 units, recon 2 mL BAC water per vial, nightly, daily, SubQ. Those draw figures are the ones saved on the first mmccarthy page (b8278e25), not a new calculation. The description paragraph is the one already on the card.
- KLOW · 80 mg is an active Cycle 2 card: 4 mg, 15 units, 3 mL BAC water per vial · 26.7 mg/mL, Monday / Wednesday / Friday evening, SubQ. Those figures were already on the optional card. Cartalax · 20 mg was already active and is unchanged: 1 mg, 10 units, 2 mL BAC water per vial, daily 20-day course, night. No dose was left blank for lack of a source.
- Monday’s day list is still the Rebuild cycle: GHK-Cu 10 units in the morning, Wolverine 20 units and Cartalax 10 units at night. KLOW is one of the 8 active compounds and stays on the Prime Stack card. The day list does not show Prime Stack compounds. No start or end date field. No internal cost on the page.
- Checks on 2026-11-09: line cents match the headers. Inline scripts passed node --check. Headless Chrome at 1440 and 390, light and dark, with Supabase and every non-GET blocked. Leaked requests: 0. Console exceptions: 0. Opened the paid add-on, the Wolverine and KLOW and Cartalax cards, and the Monday Wolverine row.
- Commit ddfd6050 is on origin branch cursor/mmccarthy-paid-addon-472b. Pull request creation was rejected: the GitHub identity is not a collaborator, so no PR number exists. Not merged. Not deployed.

## mpauldino labs scoring expanded to the earlier draws — 2026-11-09
- Owner-requested expansion on mpauldino only, following the same day's re-grade. Paths: mpauldino/labs-nov2026.js, mpauldino/sw.js, tools/tests/mpauldino-labs-nov2026.mjs. No protocol, schedule, invoice, paid/due, ledger or stock change; mpauldino/index.html was not touched.
- Thirteen markers moved from the unscored and earlier buckets into scored groups: the five differential percentages and the calculated average glucose from the 11/02/2026 panel, plus estradiol, morning cortisol, DHEA-S, IGF-1, random growth hormone, 25-hydroxy vitamin D and the triglyceride / HDL ratio carried over from earlier draws. A one-marker Vitamins group was added so the Metabolic group stays glycemic rather than mixing a nutrient marker into glucose and A1c.
- Each carried-over marker now names its own draw in its note instead of the previous "earlier value, not a trend" framing, so the mixed timepoints are visible on the marker and not only in the banner. Those draws span 01/2025 to 09/2026. One marker's draw date was never recorded on this page, and its note says so rather than asserting a date. The five differential percentages state that their range is a standard reference range because the report printed none.
- IGF-1 is above its reference range and therefore scores 1 under the existing 4/3/1 rule. Its note and the caption both state that a result above the untreated reference range is the expected and intended effect of growth-hormone therapy and a periodic monitoring point with a clinician, not a disease finding. This single marker is the reason the score fell rather than rose. Whether the rubric should recognise an on-therapy target range is an open question for the owner.
- The triglyceride / HDL ratio was scored at the owner-specified earlier value. The 11/02/2026 panel's own triglycerides and HDL would give a lower ratio, but that figure is not printed on the report, so it was not substituted; the note records this. Open for the owner to switch to the current figure.
- The now-empty "Earlier results already on this page" section was removed. "Shown and not scored" keeps only the unreported BUN/creatinine ratio and the duplicate testosterone-panel albumin, each with a one-line reason.
- Buckets went from 43/5/2 to 54/6/3, so the file's own tally recomputed 189 to 237 points over 50 to 63 scored results, and the score moved 95 to 94. Updated to match: the header comment math, the banner math and its new scope sentences, the caption's out-of-range list, the grade line, the in-file guard, and the numeric assertions in the test harness.
- Checks on 2026-11-09: node --check passed on both changed scripts. The labs file was executed under node and its own guard passed, returning score 94, 237 points, 63 scored, buckets 54/6/3. Domain scores recomputed to Metabolic 100, Lipids 100, Thyroid 100, Vitamins 100, Kidney/electrolytes/liver 94, Hematology 93, Hormones 90, Inflammation 75. The harness's pure-JavaScript assertion block passed; its headless-Chrome half could not run in this session because it requires /usr/bin/google-chrome and /opt/cursor/artifacts, so no browser device-width render pass was performed. The file was also swept clear of the owner's banned client-copy phrasing and of the harness's forbidden-wording tokens.
- Commit 8f799a46, on origin/main. Its Pages run 42656041741 built and uploaded the artifact but the deploy job stalled in syncing_files and GitHub aborted it on timeout, publishing nothing, exactly as 008ce1f8 had failed earlier the same day. Commit 489f49a3 bumped the mpauldino cache name to force a fresh run, which built in 24737 ms.
- Deployed and verified on 2026-11-09: a no-cache read of the live labs script is byte-identical to the origin/main blob, executes with its guard passing, and reports 94 of 100 with 237 points over 63 scored results and buckets 54/6/3; the live domain and section lists match the computed ones, the earlier-results section is absent, and the live service worker serves the bumped cache name. Merged to main. No remaining work on this request beyond the two owner decisions noted above.

## GitHub Pages deploy reliability — observed 2026-11-09
- Four pushes to main on this date produced two deploy failures. In both, the build job succeeded and uploaded its artifact and only the deploy job failed, stalling on "Current status: syncing_files" until the action's own timeout aborted and cancelled the deployment. Affected runs: 42555722454 for commit 008ce1f8 and 42656041741 for commit 8f799a46.
- The two successful runs in the same window took 296188 ms and 201781 ms, against 22150 to 24737 ms for builds immediately before and after. This is a hosting-side condition, not a repository or content fault: the same artifacts deployed cleanly on retry with no content change.
- A failed deploy aborts instead of publishing, so the previously deployed version stays live and nothing is left half-published. A green push therefore still proves nothing about what is being served; the existing rule to verify the live URL holds.
- Retrying the failed workflow run republishes the same artifact without a new commit and is the cheaper remedy. The two recoveries here used a trivial cache-name commit because that was the instruction at the time, which is why the mpauldino cache name now ends in rescore4.

## mpauldino labs re-graded on functional ranges — 2026-11-09
- Owner-requested re-grade of the November 2026 panel scoring on mpauldino only. Paths: mpauldino/labs-nov2026.js, mpauldino/sw.js, tools/tests/mpauldino-labs-nov2026.mjs. No protocol, schedule, invoice, paid/due, ledger or stock change; mpauldino/index.html was not touched.
- Thirty-three in-range markers named by the owner moved from the mid() helper to opt(), so each scores 4 instead of 3, and each row's generic "Inside the printed range" rationale was replaced with an optimal rationale. Five markers were held at 3 and the two laboratory flags were left at 1, as the owner specified.
- Buckets went from 10/38/2 to 43/5/2, so the file's own tally recomputed 156 to 189 points and the score 78 to 95 of 100. The scored count stays 50. Updated to match the new total: the header comment math block, the banner rubric and math sentence, the grade line, the in-file guard, and the numeric assertions in the test harness.
- Two wording changes beyond the row list, both recorded for owner review. The banner previously said a 4 requires an optimal cutoff printed on the report or already used on the page; it now also allows a functional window inside the laboratory range, because most of the promoted markers have no printed optimal cutoff. The mid() helper's trailing "No separate optimal cutoff is applied" was dropped, as it was already untrue for the inflammation marker and is not the reason any of the five remaining 3s score 3; MCV gained a clause stating why it stays a 3.
- Checks on 2026-11-09: node --check passed on both changed scripts. The labs file was executed under node and its own guard passed, returning score 95, 189 points, 50 scored, buckets 43/5/2. Domain scores recomputed to Metabolic 100, Lipids 100, Hormones 100, Thyroid 100, Kidney/electrolytes/liver 94, Hematology 90, Inflammation 75. The test harness's pure-JavaScript assertion block passed; its headless-Chrome half could not run in this session because it requires /usr/bin/google-chrome and /opt/cursor/artifacts. No browser device-width regression pass was run.
- Commit 008ce1f8, on origin/main. Pages run 42555722454 built and uploaded the artifact but its deploy job stalled in syncing_files and GitHub aborted it on timeout, so nothing published. Commit 528e4faf bumped the mpauldino cache name to force a fresh run; Pages build 528e4faf reported built after 296188 ms, far slower than the 22-24 s of neighbouring builds but successful.
- Deployed and verified on 2026-11-09: a no-cache read of the live labs script is byte-identical to the origin/main blob, executes with its guard passing, and reports 95 of 100 with 189 points and buckets 43/5/2; the live service worker serves the bumped cache name. Merged to main. No remaining work on this request.

## Mike McCarthy add-on quote — 2026-11-08
- New unpaid quote on mmccarthy only. Paid Order 1 stays $164.99 and the Prime Stack stays paid $1,384.94. Paid to date stays $1,549.93. Quoted balance is $219.98. No paid status, ledger, or stock change.
- Quote rows: standard Wolverine, BPC-157 / TB-500 · 10 mg, 2 vials at $30 ($60); KLOW Blend · 80 mg, 2 vials at $60 ($120); Cartalax · 20 mg, 1 vial at $25 ($25); BAC water · 10 mL, 1 bottle at $4.99; Shipping · 2-Day UPS $9.99. Total $219.98.
- The current protocol title now reads Wolverine · 20 mg. The dose is still 1 mg, 10 units, and 2 mL. The description paragraph and the timing sentence were not edited. The paid Order 1 line still says Wolverine 2.0. Which physical vial was delivered is still not confirmed by a sale. Cartalax stays 1 mg, 10 units, 2 mL, daily 20-day course. KLOW stays the existing optional card, 4 mg, 15 units, 3 mL.
- The Prime Stack BAC line still reads “BAC Water 3 mL × 17 vials” at $24.95. That amount matches five bottles at $4.99. The paid line was not rewritten.
- Checks: invoice cents match the header. Desktop and phone loaded the invoice, opened a Monday schedule row, and opened a protocol card, with Supabase and every non-GET blocked. No date field. Pull request #142 is merged. A public no-cache read on 2026-11-09 showed the $219.98 quote and the protocol title Wolverine · 20 mg.
- The Prime Stack optional KLOW offer was still 2 vials at $40 ($80). That offer is not part of the paid $1,384.94. It is now 2 vials at $60 ($120). The optional subtotal is $369.97 and the with-all-add-ons figure is $1,754.91. Paid totals, the $219.98 quote, and the KLOW dose stay unchanged.





## Vial labels filled from the catalog where the source was single — 2026-11-08
- Started from main aadab7eb. Labels only. Doses, recon, timing, prices, paid totals, and the plan-date controls were compared and left as they were. No ledger or stock write.
- A single catalog size was added only where the page had no size and the same client had no contrary size. Matt Hartman’s Wolverine stays the 10 mg BPC/TB blend. Known 30 mL BAC lines stay 30 mL. Known 60 mg tirzepatide stays 60 mg. Historical Tesamorelin 10 mg stays 10 mg. Jamie Cress’s unsized Wolverine line was named Wolverine 2.0 · 20 mg because that is the product already recorded on his page. Mama P’s oxytocin card is labeled 10 mg because her recon already says 10 mg in 10 mL; the 0.05 mg / 5-unit dose is unchanged.
- Filled: Tirzepatide 30 mg, HCG 5000 IU, DSIP 10 mg, KPV 10 mg, injectable 5-Amino-1MQ 50 mg, Vesugen 20 mg, Epithalon 50 mg, and Pinealon 20 mg on mpauldino, mpauldino/hb, and mp-gold. Pinealon 20 mg is the size already written in that recon (1 mL at 20 mg/mL). Epithalon 50 mg matches the recon already written as 2 mL at 25 mg/mL. Also KLOW 80 mg and GHK-Cu 50 mg on jmaynes, CJC-1295 / Ipamorelin 10 mg (5/5) and 5-Amino-1MQ 50 mg on jmyers, Becky’s CJC/Ipamorelin blend 10 mg (5/5), Melanotan I 10 mg on dfrohling, and unsized BAC bottles labeled 10 mL on aarchuleta, aluna, eluna, and jjohnston.
- Still unresolved after the catalog and the same-client records: Ameris’s older Retatrutide line (the page has both 30 mg and 40 mg); cpauldino Retatrutide named “10 units”; Brittany Hartman’s KLOW, whose recon is 2 mL and 25 mg/mL of GHK, not the 80 mg catalog vial; gpadilla’s KLOW named “80 units”; jmaynes Tesamorelin and Tirzepatide, whose existing draws do not match the current 20 mg and 30 mg catalog vials; and on mpauldino, mpauldino/hb, and mp-gold: HGH, Retatrutide, MOTS-c, plain Ipamorelin, unspecified Melanotan, injectable BPC-157, oral BPC-157, and oral Dihexa. Bundle receipt lines that are not one compound stay unlabeled: cpeters, jckelley, losborne, jmaynes’s 8-week bundle, and two rgreen receipts. Oral capsule strengths are not in the catalog except Tesofensine 3 mcg tablets, which does not match the existing 300 mcg capsule, so that capsule was not rewritten.
- The catalog check is not a claim that every future source row was applied. These are the labels still open after this pass.
- Checks on 2026-11-08: parsed doses, recon, timing, invoice amounts, and paid totals matched the pre-edit pages. The label scan then showed 1,176 protocol labels with 29 still unsized, and 1,106 compound invoice lines with 7 still unsized. Headless Chrome rechecked all 149 pages at desktop and phone width with Supabase and every non-GET blocked. Failures: none. Leaked non-GET: 0. Labs score stayed 78 with no date field. Branch cursor/vial-label-sources-8977. Not merged. Not deployed.

## Plan dates removed — 2026-11-08
- Branch cursor/remove-plan-dates-8977, merged with main 04d5a46c so the published labs page and the three paid invoices stay intact. Matt remains paid 2043.99 due 0, Ameris paid 1500 due 0, Becky paid 364.98 due 0. Order 2 on Becky is still 134.98 paid. GHK-Cu 50 mg, AHK-Cu 100 mg, and BAC water 10 mL are on that order. The BAC line stays $4.99. No ledger or stock write.
- Shared portal-plan-controls.js no longer renders a start date, an end date, or Plan dates. Remove and restore stay on the device. Saved dates are dropped unless the record is a removal, and a removal is the only thing that hides a compound. If the schedule row unmounts after removal, a restore button remains on the schedule. The script and stylesheet URLs are version 2.
- Client protocol pages no longer show a start, end, or plan date field. That includes kwells.html, jsanders.html, gorilla-stack-2, renewal-year, twelve-month, dmaynes/protocol-1.html, dholm/protocol-1.html, knelson/gorilla-stack.html, and jmaynes/protocol-1.html. Kristin, Justin, dholm, and knelson still use a start date already saved on that device for the tracker or calendar file. The other calendar pages do not create a file, because no start date is recorded on the page. No start date was invented. profit-loss.html and peptide-tracker.html still have date fields; those are bookkeeping and log tools, not a client protocol plan.
- Augustus’s schedule uses the existing edit panel. The control sits inside the panel. Computer and phone screenshots show a Monday row open with dose and recon, and the protocol card open with Remove from my plan and no date fields.
- Coverage on 2026-11-08: 149 portal and template pages, 144 with an invoice renderer. Headless Chrome checked each at desktop and phone width with Supabase and every non-GET blocked. Failures: none. Non-GET requests leaked: 0. Labs score on mpauldino remained 78 with no date field. Where a Monday row exists, open, close, keyboard reopen, remove, and restore passed, and the catalog and invoice JSON did not change. Add to My List, where the calculator fields exist, saved the fixture in the calculator store and did not change the catalog or invoice.
- Vial-strength scan after the sourced label fill: 1,176 protocol labels, 59 without a unit; 1,106 invoice lines counted as compounds, 14 without a unit. Shipping, discounts, credits, and fees are not counted as compounds. Labels were filled only from the same client’s existing protocol or invoice record. Amounts were compared before and after and did not change.
- Strengths still not on the page, so they were not guessed: Becky’s CJC-1295 + Ipamorelin blend; Ameris’s older Retatrutide line of 2 vials at $100, because that page has both 30 mg and 40 mg; Brittany Hartman’s KLOW blend, which lists ingredients and no mg; cpauldino Retatrutide “10 units” and Oxytocin “5 units”; gpadilla KLOW “80 units”; dfrohling Melanotan I; jcress “4× Wolverine”, because the sourced name is Wolverine 2.0 · 20 mg; jmaynes KLOW, GHK-Cu, Tesamorelin, Tirzepatide, and the 8-week bundle line; jmyers CJC-1295 / Ipamorelin and 5-Amino-1MQ. mpauldino, mpauldino/hb, and mp-gold share the same unsized protocol names: Tirzepatide, HGH, BPC-157 oral, Dihexa oral, HCG, DSIP, BPC-157 injectable, KPV, Ipamorelin, MOTS-c, 5-Amino-1MQ, Melanotan, Retatrutide, Vesugen, Epithalon, Pinealon. Bacteriostatic water bottles with no mL remain on aarchuleta, aluna, eluna, and jjohnston. Bundle receipt lines that are not one compound: cpeters Full Stack Bundle, jckelley’s cycle payment line, losborne Cycle 1, and two rgreen paid multi-compound lines.
- Not merged. Not deployed. The live site still serves portal-plan-controls.js?v=1 until this branch is published.



## Paid add-on invoices — 2026-11-08
- Started from main 223687c6. Only the latest invoice on mhartman, ahartman, and bdelorenzo changed, plus each portal’s cache name.
- Matt: Add-On Order · KLOW + Wolverine was quote 249.99 with PAID 1794.0 and DUE 249.99. It is now paid. PAID 2043.99. DUE 0. Line amounts unchanged: KLOW 80 mg × 2 at $60, Wolverine 10 mg × 4 at $30, BAC 30 mL included, shipping $9.99. Marker recorded by bookkeeping: MHARTMAN-ADDON-KLOW-WOLVERINE-PAID-PULL-20261108. This change did not write the ledger or stock.
- Ameris: Add-On Order · Retatrutide was quote 100.00 with PAID 1400.0 and DUE 100.0. It is now paid. PAID 1500.0. DUE 0. The line remains Retatrutide 30 mg × 2 at $50. Marker: AHARTMAN-ADDON-RETA30-PAID-PULL-20261108. This change did not write the ledger or stock.
- Becky: Order 2 was quote 134.98 with PAID 230.0 and DUE 134.98. It is now paid. PAID 364.98. DUE 0. Confirmed strengths are on the labels: GHK-Cu 50 mg × 2 at $25 and AHK-Cu 100 mg × 2 at $35, plus shipping $9.99 and BAC water $4.99. Recon, draw, and timing were not changed. The “vial strength is not confirmed” sentence was removed only on those two cards. Marker recorded by the parent: BDELORENZO-ORDER2-PAID-PULL-20261108. This change did not write the ledger or stock.
- Earlier orders on each page were compared and are unchanged. No other client was edited. Pay now no longer renders because none of these three portals has a remaining quote.
- Checks: line cents match the header totals. Headless Chrome loaded all three invoice views with Supabase and every non-GET blocked before the network.
- Branch cursor/paid-addon-invoices-8977. Not merged. Not deployed. The plan-date removal audit is a separate branch and was not included.



## mpauldino labs update — 2026-11-08
- Started from main 99df49a7. Only mpauldino bloodwork changed. The published plan-date controls, compact layout, and invoice summary cleanup stay in place. Protocol, invoices, payments, and other clients were not edited.
- The current panel is the supplied Quest report collected 11/02/2026 08:49 and reported 11/05/2026 17:14, with no time zone added. Values and ranges are the ones printed on that report. The raw report and its contact fields are not in the repository.
- The score is a custom wellness score, not a diagnosis: 4 for a printed or already-used optimal cutoff, 3 inside the laboratory range without that cutoff, 1 outside the laboratory range. Duplicate albumin, calculated eAG, the unreported BUN/creatinine ratio, and differential percentages without a printed range are shown and not scored. The arithmetic is in mpauldino/labs-nov2026.js and tools/tests/mpauldino-labs-nov2026.mjs. Two laboratory flags and the repeat-with-a-clinician note are on the page.
- Checks on 2026-11-08: node confirmed 50 scored results, 156 points, score 78. Headless Chrome at phone and desktop, light and dark, with Supabase and every non-GET blocked before the network. The labs card, flag rows, and formula rendered. Invoice totals stayed at zero on this page and the existing protocol list was still present. No account, payment, or inventory write.
- Publishing: branch cursor/mpauldino-labs-nov2026-8977. Not merged. Not deployed.

Repository: https://github.com/micahp20/biolinked-site
Production domain recorded in CNAME: https://biolinkedsolutions.com
Inspected main baseline: 0bd7f7117ee38a5e3693f35b0125705df589277b.
Memory branch: docs/project-memory-2026-11-05.

## Current assignment and handoff
Establish permanent repository instructions, status and change history without changing the live website.
Deliverables are root AGENTS.md, PROJECT_STATUS.md and CHANGELOG.md, stored in documentation-only commits on the memory branch and exposed through an unmerged draft PR.
No website feature development is authorized by this setup request.
Next session: read AGENTS.md and this file from the memory branch, fetch current main/history, then take the owner's next business request. Do not silently merge this setup into main.

## Recovery evidence and limits
Reviewed the complete recursive repository tree, 20 latest main commits, 40 earlier commits covering the previous evening, 20 recent closed issue/PR records, open PR list, main branch metadata, the five latest Pages runs and selected source files.
No AGENTS.md, PROJECT_STATUS.md or CHANGELOG.md existed in the inspected baseline tree. There was no root package.json or checked-in general test runner.
No open PRs were returned at inspection time; repository metadata reported zero open issues. This does not establish that all work is finished.
Recovered task summaries include previous Cursor PR descriptions and Git commit messages. Full earlier ChatGPT, Cursor and Claude conversations, local scratch files, private design approvals, and uncommitted work from other machines were not accessible. PR test claims below are historical reports, not tests rerun here.

## Completed in repository history
- Intake: pay-first cover, legal acknowledgement before questions, seven package benefits and four client-portal preview cards. Current paid fee is $19.99 with $20 credit toward a stack/protocol. Both intake.html and intake/index.html carry the flow. Evidence: PRs #118–120; 78b9080.
- Promo waiver: labeled code field, Apply/Enter submission, inline blank/invalid handling, full waiver opening the legal gate, distinct zero-paid metadata rather than Stripe/paid-credit metadata. Evidence: PR #123; baseline 0bd7f71. Source inspected; no payment or real submission made in this session.
- Public navigation hides Intake while retaining direct intake URLs; Stack Analyzer has request timeout and button recovery changes. Evidence: PR #117; 34abdf3. Existing public nav source inspected.
- Client layout migration and shared enhancements: quote payment buttons, calculator compound-name recovery, read-only schedule expansion and invoice-preservation gates were committed in batches on the previous evening. Evidence: 73b90fc, 89b714c, f76e27f and their following batch commits.
- Client-specific schedule/free-invoice fixes and shared Erica theme path/cache-prefix corrections were recorded in PRs #115–116. Other recent commits retain client-supplied item scheduling and correct recognized cadence values. Existing customizations must be preserved.
- Recent client quote, billing-display and nutrition-profile corrections are in main. These are committed source changes, not independently verified accounting transactions. No client financial or health details are copied into this general handoff.

## Structure and design
- Static public pages at root plus index/; many individual client portal folders; shared CSS/JS and local service workers/manifests.
- Public design uses the existing BL mark, gold identity, Cormorant Garamond/Montserrat typography, responsive cards, theme support and iOS header fixes. Later protocol/consistency CSS overrides parts of public-gold.css; read actual inclusion order.
- Client theme dependency: erica/protocol-theme.css. Conversion tooling currently uses dcoone/index.html as a template. Do not assume a single page can replace every client's data or custom behavior.
- Worker entry: worker/ask-worker.js through root wrangler.toml. Backend integration source/SQL is present separately. This setup did not access or change backend records.

## Outstanding issues and unknowns
1. Default-branch adoption: these memory files are intentionally on a non-publishing branch. Until merged, a default main checkout does not automatically see them. Future Codex tasks must select the memory branch or fetch/read these files explicitly. Merge later only under authorization that permits a Pages build.
2. Deployment/content mismatch has happened before: PRs #121–122 describe stale intake content after Pages build success and a queued build. The latest five Pages runs now report success, including baseline 0bd7f71. Live content was not independently checked in this documentation setup; do not declare that old issue fully resolved.
3. tools/github/README.md says the Supabase keepalive workflow needed manual installation because earlier credentials lacked workflow scope. The recursive tree contains tools/github/supabase-keepalive.yml but no .github/workflows/ directory. Installation/alternate keepalive and actual backend availability remain unverified.
4. tools/convert/run_wave.py references an old machine's private scratch directory. It cannot be treated as a portable ready-to-run test/migration command without preparing its inputs and reviewing its write behavior.
5. Complete design approvals, unfinished business requests from earlier chats, and a full production regression baseline are missing. Do not infer new business priorities from commit messages.
6. Current intake source recognizes a browser query/session flag as the paid-return unlock. End-to-end server-side payment verification was not audited here; source presence is not proof a payment was verified. Preserve existing behavior during unrelated work and assess it before a future payment-flow change.

## Next priorities
1. Keep this documentation visible through the draft PR; use its branch for the next session's memory.
2. When authorized to allow a publishing-branch update, merge the documentation so ordinary main checkouts receive AGENTS.md automatically.
3. Take the owner's next requested feature or fix. Do not invent a feature backlog.
4. For that request, confirm affected dependencies, establish relevant behavior checks, make the change, and update this file and CHANGELOG.md before finishing.
5. Investigate the recorded deployment/keepalive/tool portability questions only as relevant to the next authorized task.

## Verification and release record for this setup
- Scope: exactly three new Markdown files; no HTML, JavaScript, CSS, client data, service worker, domain, backend or hosting configuration changes intended.
- Required verification: compare the new tree with baseline and ensure every existing path retains its original blob SHA; fetch all three documents from the remote commit/branch; verify main remains at baseline; inspect runs for the documentation SHA.
- Application tests: not needed for documentation-only changes; no runtime test or live behavior validation claimed.
- Delivery method: GitHub API tree/commit and non-publishing branch, not a local git push.
- Merge: intentionally not performed. Production deployment: not requested or initiated. A later session must verify its own current branch, commit and deployment state rather than relying on this historical record.

## Owner workflow preferences saved — 2026-11-06 UTC
- Added permanent AGENTS.md instructions to include every new protocol in /share/ and ask before inventory deductions.
- Scope: documentation only; no Share page, client page or inventory changes in this preference-saving task.
- AGENTS.md saved directly on main under the owner's current request. Earlier documentation-setup branch restrictions above describe that historical setup.
- Checked existing instructions, status and changelog; content-only documentation checks apply. Main documentation commits may trigger Pages; no live behavior change is claimed.

## Schedule pilot — 2026-11-06 UTC / 2026-11-05 America/Denver
- Owner explicitly authorized deployment on the existing /mmoritz/ portal only before wider rollout. Added a current-cycle card, transition preview, Undo and completed history, foundation-only phase, unique compound count, and client schedule editing on the normal link.
- Paths: mmoritz/index.html, mmoritz/schedule-pilot.js, mmoritz/schedule-pilot.css, mmoritz/sw.js. Billing, compound definitions, storage ownership and other portals are preserved. Cycle state uses the existing versioned schedule payload; no database/schema changes or inventory actions are part of this pilot.
- Source baseline on main: 782dcdb00af88095755ae0c789e7e83793a78b6d. Publishing as one GitHub API commit on main, not a local git push or separate merge. Earlier no-deployment wording describes the historical documentation setup, not this explicitly authorized pilot deployment.
- Checks: all inline and pilot JavaScript syntax passed. Headless Chromium smoke verified initial phone view, Cycle 2 preview/transition and mocked schedule sync with no page errors. Model checks passed preview/cancel, advance/Undo, ongoing foundation, personal additions, pause/restore, synced hydration, Cycle 6 KLOW, foundation-only, completion history, empty schedule and unchanged protocol data. Full follow-up browser coverage was limited by the execution sandbox; do not claim complete device regression coverage.
- Release validation pending: inspect the main Pages run for this exact commit and read live assets if reachable. Report deployment and live-verification status separately. Wider rollout remains unapproved.

### Pilot release result — 2026-11-06 UTC
- Feature commit e7010bcc30d30ed4760c710abc130ae63889d7a4 is saved directly on main via GitHub API (no local push or PR merge).
- GitHub Pages run 42157523372 completed successfully for that exact main SHA; build and deployment reported success. https://github.com/micahp20/biolinked-site/actions/runs/42157523372
- Remote pilot asset was fetched back and verified. The web-reading tool could not access the production domain, so independent live-page retrieval remains unavailable; do not claim a live-browser test.
- Scope remains the existing mmoritz/ portal only. No wider rollout or production schedule-state migration was performed. Test sync used a mock, with no live member-state writes.

## Quote-only revision — 2026-11-06 UTC
- Owner requested a single-item quote on existing nprince/ portal; revised quote line items and total, retaining quote status. No inventory, paid ledger, dosing, schedule or historical clinical data changes.
- Paths: nprince/index.html and nprince/sw.js. Arithmetic and preserved-data checks passed; publishing directly to main via GitHub API under the website update request. See the corresponding main commit/Pages run for release result; live deployment not yet verified at this entry.

## Existing quote add-on — 2026-11-06 UTC
- Added the requested Cagrilintide line to the existing nprince/ quote and retained its existing protocol entry. Preserved quote status, shipping, BAC allocation, dosing, and schedule state; no inventory movement.
- Paths: nprince/index.html and scoped service-worker cache. Verified exact line-item sum; committed through GitHub API on main under the owner's update request. Deployment result must be checked separately.

## Protocol/quote alignment correction — 2026-11-06 UTC
- Owner identified the nprince/ protocol still showing the earlier multi-compound recommendation after the quote was narrowed. Corrected the protocol list and cycle/handling notes to the two selected compounds and updated the changed vial-strength draw conversion, preserving the existing dose/timing and quote data.
- Paths: nprince/index.html and scoped service worker. Checks passed: all inline JS syntax; actual aboutCompound/renderAbout output contains exactly two selected cards; removed items absent from client notes/overview; concentration arithmetic; unchanged quote total/status and inactive schedule defaults.
- No inventory, paid status or live schedule-state changes. Source baseline: f2fbe2133cb5c59f49f3f9c2f42fbddeccc53478. Saved through GitHub API on main; deployment must be verified separately from source.

## Protocol explanations and second schedule pilot — 2026-11-06 UTC
- Owner requested the accepted schedule pilot on arasche/ only, keeping wider schedule rollout deferred. Reused the client-scoped implementation with the existing local and cloud identity; no production schedule-state writes.
- Updated explanatory prose across 141 data-driven portals and added definition/rationale adapters to five legacy protocol layouts (146 pages total). Compound descriptions lead with a plain definition and role, while existing notes remain expandable. Cycle rationale is based on actual listed membership and separates proposed complementary mechanisms from demonstrated combination benefits. Dose/timing facts remain in their original fields.
- Shared assets: protocol-copy.js (editorial definitions/rationale), protocol-context.js, protocol-context.css. Updated each affected scoped worker cache. Existing active schedules, invoices, payment states, calculator entries, patient notes and client keys preserved by per-page checks; no inventory movement.
- Validation: 146 page preservation checks and 473 inline-script syntax checks passed; 132 standard render checks passed (two customized renderers require their existing extra helpers, not treated as failures of production code); all 144 worker scripts parsed. Editorial lookup covers every one of the 201 observed compound labels. August pilot model passed transitions, preview/cancel, Undo, current/future distinction, personal additions, pause/restore, synced hydration, foundation-only phase and empty schedules. Full browser regression across all clients was not performed.
- Definition/claim checks consulted https://medlineplus.gov/druginfo/meds/a622022.html, https://www.lilly.com/news/stories/what-to-know-about-retatrutide and https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks. These sources distinguish hormone definitions, receptor mechanisms and evidence limits; no combined-efficacy claim is inferred.
- Release baseline main 131bbca00c00ce552c09f88fece0959c10d0f4bc; publishing through one GitHub API commit. No local git push or separate PR merge. Pages/live verification remains a separate release step. General memory intentionally excludes client financial and clinical particulars.

## New protocol quote, instructions pending — 2026-11-06 UTC
- Built a new mmenkveld/ quote portal from the current shell with per-client identity/storage isolation and added its link to share/. The requested schedule applies only to the second blend; missing first-blend instructions and dose-basis clarification are explicitly pending rather than inferred.
- Cleared inherited health notes, compound/invoice/cycle data and demographic measurements. Quotes remain inactive and unbilled; no paid flag, sales entry, inventory deduction or external message was created.
- Paths: mmenkveld/index.html, manifest.json, sw.js and share/index.html. Inline JS syntax, quote arithmetic, item count, absence of excluded charges, old-client identity removal, storage keys, schedule defaults, and recon/day fields passed. Shipping/BAC excluded as requested.
- Baseline main 91c38f2493a8512786a8afd9499b710ff6816489. Publishing reviewable quote/protocol with clearly pending instructions; dependent dosing fields must be completed when the owner replies. This does not represent finalized dosing instructions. Deployment checked separately.

## Pending protocol instruction clarification — 2026-11-06 UTC
- Owner confirmed CJC/IPA weekday evenings on mmenkveld/. Updated its protocol days/time and notes; recon and dose remain explicitly pending. Preserved quote, payment and inactive schedule defaults; no inventory action.
- Verified invoice data unchanged and weekday array. Saved to main via GitHub API; deployment is a separate check.

## Existing quote quantity revision — 2026-11-06 UTC
- Owner reduced mmenkveld/ quantities to two of each selected blend. Updated quote summary, line amounts, due total and quantity note; retained quote status and excluded shipping/BAC. Clinical fields and Share entry unchanged; no inventory action.
- Checked line-item sum and clinical-data equality. Saved to main through GitHub API; publishing status checked separately.

## Confirm dosing and enable requested schedule — 2026-11-06 UTC
- Updated mmenkveld/ with owner-confirmed CJC/IPA recon/dose and clearer compound/cycle explanations. Checked the existing shared master dosing guide before applying the values. The second blend follows the owner's client-specific dose rather than replacing the shared guide.
- Added both selected compounds to protocol defaults and calculator entries at the owner's explicit request, independently of quote/payment status. No inventory action or billing change. Existing schedule state is to be updated after deployment while preserving unrelated client edits.
- Paths: mmenkveld/index.html and scoped worker. All inline syntax, dose conversion, weekday membership/shot counts, calculator entries, absence of pending clinical fields and unchanged quote status/total passed. Saved through GitHub API on main; deployment and synced-state verification are separate release checks.


## Profit-and-loss phone layout — 2026-11-06 UTC
- Owner requested a mobile-first operations page matching the public site. Added scoped presentation assets to profit-loss.html: labeled phone cards, bottom tabs, mobile sorting, larger controls and bounded dialogs. Desktop tables remain available. Original accounting, data access and inventory scripts are byte-for-byte unchanged; no database/inventory writes performed.
- Paths: profit-loss.html, profit-loss-mobile.css, profit-loss-mobile.js. Source baseline main f570f45cca0b976d05c898325c8ef85a6b6e768a. All inline/new script syntax passed. DOM interaction checks passed for five tabs, labels, sort, search, and six form open/close flows. Original inline-script equality passed.
- Visual browser checks at phone/desktop widths remain unverified: Chromium launch requires sandbox network permission; attempts did not complete approval. DOM tests do not establish visual correctness. Release saved via GitHub API; verify hosting SHA/result separately.
- The requested all-protocol Schedule/Calculator audit remains active. Current mock-DOM checks have identified saved-calculator unit/count errors; no blanket functionality claim has been made. Next: fix confirmed defects, extend persistence checks, and complete per-page audit.

## Protocol Schedule/Calculator control audit — 2026-11-06 UTC
- Owner requested controls checked across protocols. Audited 142 current portals plus six older layouts using mock DOM/storage/network data. Fixed saved-unit/count errors, edit-before-save data loss, restored calculator units, capacity validation, syringe input persistence, intentional empty schedules, and lost recon context in added schedule rows.
- Preserved per-client protocol/billing data and storage identities on all 142 modified pages; did not write production client state or inventory. Three existing advanced schedule layouts and both cycle pilots passed their applicable model flows. Wider cycle-pilot rollout remains deferred.
- Paths: 142 individual portal index.html files and their scoped sw.js versions; tools/tests/protocol-controls-audit-2026-11-06.md. Exact-patch and remote baseline SHA checks passed. Staged tree was checked against main a2af9c3a37cde8962488d12ecc586d471c279307: only the expected 284 implementation files changed before documentation.
- All-page interaction/persistence and per-page data comparisons passed after two isolated retests. These are DOM/model checks; rendered mobile/desktop/light/dark and live backend tests remain unverified because Chromium sandbox permission attempts did not complete. Do not claim every button was visually verified.
- Saved remotely via GitHub API on main; hosting SHA/result must be verified separately. The preceding profit-loss release a2af9c3a37cde8962488d12ecc586d471c279307 built successfully but its Pages deployment was still in progress at the last check; live HTTP fetch was blocked by the workspace proxy.

## Member portal visual consistency — 2026-11-06 UTC
- Owner requested mpauldino/ match the other portals while retaining the personal vitamins/supplements tools and changing the displayed nickname. Added a page-scoped style adapter for the existing schedule engine, using shared portal typography, colors, cards, control sizing and theme tokens. Removed a duplicate older skin reference.
- Added clear vitamins/supplements navigation in the sidebar, menu and More view. Updated welcome/browser/app naming and schedule greeting, including when older local state has the previous display name. Preserved existing authorization behavior, all compound/billing/lab/note data, medication/supplement definitions, schedule state schema and client storage identity.
- Paths: mpauldino/index.html, protocol-consistency.css, manifest.json and sw.js. Source baseline main 2951e5038a3864c0da81e9ce18ecbadcbaba31e9. Mock-DOM tests passed for data equality, navigation, all existing medication entries, supplement add/remove/restore, custom schedule entries, existing-storage reopening, calculator and inline handler/script syntax. No production state or inventory writes.
- Rendered desktop/phone/light/dark browser verification remains unavailable under the workspace sandbox; tests do not establish visual correctness. Saved to main via GitHub API; verify hosting SHA/result separately. The previous control-audit release 2951e5038a3864c0da81e9ce18ecbadcbaba31e9 completed Pages deployment successfully before this request.

## Compact personal portal typography — 2026-11-06 UTC
- Owner reported the mpauldino/ Schedule type and cards were too large in a phone screenshot. Reduced compound names, dose labels, metadata, block headings, welcome/greeting type and supplement rows; tightened card padding. Kept input text and touch targets usable.
- Paths: mpauldino/protocol-consistency.css, index.html asset version and scoped sw.js cache version. Baseline main 51db3177518d09c1a12b9ddcc79cd940380027eb. HTML changes are limited to the stylesheet version; all scripts, client data, doses and timing are unchanged. No inventory or backend writes. CSS delimiter and worker syntax checks passed; rendered phone verification remains unavailable in this workspace.
- Saved through GitHub API on main; deployment checked separately.

## Personal expandable schedule editor pilot — 2026-11-06 UTC
- Owner requested mpauldino/ as the corrected pilot: compound row expands to a definition and editable dose, draw, recon, weekdays and AM/PM controls, plus remove/restore. Added staged Save/Cancel behavior so removing the displayed weekday does not dismiss an unfinished edit.
- Added master-list and manual entries using the same expandable editor. Preserved the existing supplement-aware schedule engine, all static protocol/billing/lab/notes data, permission gates, member identity/storage namespace and all existing vitamin/medication entries. Matt and Natasha pages were inspected as references and not changed.
- Paths: mpauldino/index.html, schedule-editor.js, schedule-editor.css and scoped sw.js. Added optional recon metadata to the existing payload/hydration path; no database/schema/function changes. Read-only inspection confirmed the existing RPC JSON contract; a read-only fixture query matched its validation. No production client-state or inventory writes.
- Baseline main 2d4d48972922e2871a794ac458dc38b199fc1074. Mock-DOM tests passed: definitions and expansion; staged edits/save/cancel; dose/draw arithmetic where concentration is known; unknown-concentration draw confirmation; weekdays/time; add/edit/remove/restore; local reopening; payload hydration; recon clear; incompatible units/invalid inputs; stale-edit protection; permissions; data equality and supplement retention. All inline/new JS syntax and CSS delimiter checks passed.
- Rendered phone/desktop/light/dark and actual cross-device browser behavior remain unverified under the workspace browser restrictions. Do not equate these DOM/model and contract checks with live browser testing. See tools/tests/personal-schedule-editor-2026-11-06.md. Saved to main via GitHub API; verify hosting SHA/result separately.

## Correct layout, remove unlock and verify real Schedule controls — 2026-11-06 UTC
- Owner rejected the prior partial layout change and explicitly requested removing the unlock feature. Rebuilt mpauldino/ Protocol into the shared inline card layout and Schedule into the reference Morning/Night list structure. Removed the frontend unlock gate/badge; kept backend credential checks and existing storage ownership. All existing clinical/billing/lab/notes data and supplement entries are preserved.
- Fixed nprince/ default and added-row editing/removal using staged fields and timestamped removals, including the existing manually saved entry. Calculator additions now retain vial/recon context. Custom vial mass/IU selection and master-list calculated draws were checked.
- Real native Chromium click tests passed for default-row move/remove/restore, My List add/edit/delete, calculator-to-schedule edit/remove, master/manual flows, persisted reopening and stale-cloud removal protection. Phone/desktop light/dark screenshots were reviewed. Fixed a banner covering controls and a sideways frame shift found during this browser pass.
- Paths: mpauldino/index.html, schedule-editor.js, protocol-layout.js, sw.js; nprince/index.html, schedule-controls.js, sw.js; client-schedule-controls.css. Baseline main ce2f15b96653251eff5244605f7678f1d73670bb. All inline/new script syntax, clinical/invoice/identity preservation and scoped cache checks passed. No production state or inventory writes.
- Browser checks used isolated mocked requests/storage, including a private read-only saved-state fixture. Not a Safari/device or live backend write test. See tools/tests/schedule-controls-repair-2026-11-06.md. Saved remotely on main through GitHub API; hosting SHA/result checked separately.

## Complete older installation-banner mount correction — 2026-11-06 UTC
- The older nprince/ shell mounted installation help outside its scroller. Moved that existing banner into the scroll flow so the shared non-overlay styling covers both repaired pages. Bumped only the local script URL and scoped cache version.
- Repeated the full native browser suite after this correction, including the delayed banner and the read-only saved-state fixture: all ten flows passed with no JavaScript errors. The broader repair is in 3e2619424232f7296487d00dbb09d13e1a731fe2; this follow-up completes the banner mount. No clinical, billing, inventory or production client-state writes.
- Saved to main via GitHub API; verify the final hosting SHA/result separately.

## Calculator add buttons — 2026-11-06
- Clients reported that Add to My List and Add compound / Add to schedule did nothing on every protocol, using nprince as the example. The handlers were present. On a phone the new row, the day picker, and the error text render outside the visible area, and there is no toast. A capture-phase guard also cancels Add to my schedule when the draw is incomplete and only fills a warning above the button. The schedule confirm control is disabled until a weekday is chosen, so that tap never fires. On some portals a fixed install banner sits over the bottom of the calculator and takes the tap.
- Added calc-feedback.js and loaded it from the head of all 143 calculator pages, including the dcoone template used for new portals. It does not change doses, weekday overrides, invoices, nutrition, workouts, or saved lists. It scrolls the result or the error into view, shows a toast, lets a disabled confirm button explain a missing day, and keeps the install banner in the page flow instead of over the buttons. Each affected portal service worker (142) now caches that script and uses a new cache name so installed apps pick up the page without clearing saved protocol data. mpauldino/hb has the script and no service worker of its own.
- Browser checks, with Supabase and payment hosts blocked, covered six implementations at desktop and phone width: nprince (schedule-controls), erica (standard), dbejar (older schedule list), cpauldino (gk schedule), mpauldino (gk editor), and mpauldino/hb (legacy silent save). 11 of 12 real mouse flows passed: empty entries show a visible message, a valid draw is added to the list and is still there after reload, and schedule/compound actions show the new row or the day picker. Protocol arrays, invoice totals, and a weekday storage probe stayed unchanged. The legacy hb phone case named the button as the hit target but headless Chrome did not emit a click; the same page passed on desktop. The other 137 calculator pages were not opened in a browser; each received the same script tag and was counted statically.
- cpauldino and mp-gold still hide Add to Schedule and Add compound until the existing edit unlock. Add to My List is available without that unlock and was exercised on cpauldino. The schedule button was checked after turning that local unlock flag on in the test browser only.
- Local reproduction against nprince reached the live member sync. A test calculator row was removed and the calculator form was set back to the prior saved compound, because the earlier form values had already been overwritten. Two test schedule rows were tombstoned, including one that landed during a later local run whose block did not stop every write. The client's other schedule rows were left in place. The live browser check blocked member sync, including save attempts, and did not add another row. No payment, message, inventory, or profit-and-loss change was made.
- Checked branch cursor/calculator-add-actions-33c5. Publishing follows the owner's request to merge and deploy. Live browser confirmation is a separate step after the Pages run.

## Static invoices marked paid — 2026-11-07
- Owner confirmed the existing nprince and mmenkveld quotes are paid in full and that inventory and profit-and-loss were already recorded. This session updates only those two static portal paid states. Supabase, the ledger, inventory counts, calculator and saved schedule state, charges, and messages were not touched.
- Paths: nprince/index.html and mmenkveld/index.html invoice records and paid/outstanding totals; each portal's scoped sw.js cache name. Protocol, dosing, notes, and calculator code were not edited. Historical line amounts were left as already published, including the mmenkveld exclusion of shipping and BAC water. Each worker still deletes only its own previous cache names and does not clear saved protocol data.
- A fresh device with no saved schedule still follows the existing rule that a paid order seeds the starting schedule. Saved or synced schedule state continues to win and is not rewritten by this page change.
- Local checks on cursor/nprince-paid-invoice-0c42, 2026-11-07: both worker scripts and all inline scripts passed node --check. Invoice arithmetic and preserved line amounts matched the published quotes, including the mmenkveld shipping/BAC exclusion. Headless Chrome rendered both invoice pages at desktop and phone widths, including the mmenkveld schedule-ready URL, with external hosts blocked. Each summary showed the existing total paid to date, a zero outstanding balance, a Paid pill, Paid in full, and no payment button. No non-GET request reached the local server, and Supabase preflights were aborted before a call completed.
- Published: PR https://github.com/micahp20/biolinked-site/pull/127 merged. Main SHA 5852295ae1ea7719b71339146bee147ad849449f. GitHub Pages run https://github.com/micahp20/biolinked-site/actions/runs/42380385622 completed successfully for that SHA; the Pages build for 5852295 reported built.
- Live read-only check the same day: fetched both portal pages and service workers. Each invoice status was paid, the outstanding total was zero, and the scoped cache names included the new suffix. Headless Chrome opened both invoice views, including the mmenkveld schedule-ready URL, at desktop and phone width. Supabase and every non-GET request were blocked; none were allowed through. Detail sheets had a Paid tag and no payment control. This was not a write to inventory, the ledger, or saved client state.

## Joe Labs educational review — 2026-11-07
- Owner asked for the supplied screenshot panel to be added on the existing jdelorenzo portal, ranked qualitatively like the Labs layout, and published through a normal pull request. The review spec was content, not the publishing authorization. This request authorizes the site update.
- Outcome: Labs no longer shows the empty state. It shows an educational read of 25 markers, with the source-app badge separate from the educational label, no numeric or letter score, collection date marked not provided, and review date November 7, 2026. Protocol, calculator, invoices, paid state, other clients, inventory, and ledger code were not changed.
- Paths: jdelorenzo/index.html (Labs styles and renderer hook only), jdelorenzo/labs-review.js, jdelorenzo/sw.js cache name, tools/tests/joe-labs-review.mjs. Clinical particulars stay in the portal file, not in this handoff.
- Checks on branch cursor/joe-labs-review-c89a, 2026-11-07: node --check passed for the new script, the service worker, and the page's inline scripts. Headless Chrome rendered Labs at desktop and phone widths in light and dark. All 25 markers, both higher-priority items, and the ratio/remnant wording assertions passed. The invoice view still showed paid in full and a zero quote balance. Every Supabase call the page attempted, including POST member-state reads and GET inventory/product calls, was rejected in the page before the network, and no non-GET request was allowed to continue. No email, charge, or production client-state write was made.
- Publishing: committed 1ce06caa41205502ce8e0e2a6e226690a2873d0c on cursor/joe-labs-review-c89a and pushed. PR https://github.com/micahp20/biolinked-site/pull/129 is open, mergeable, and has no GitHub checks. This session's pull-request tool can open the PR and cannot merge it, and the GitHub CLI is read-only here, so the branch was not merged and main was not pushed. Deployed: no. Live page was not updated.


## Additional quote on existing portal — 2026-11-07 UTC
- Owner requested an additional quote on bdelorenzo/. Added a separate quote record and updated the displayed quoted balance, preserving the original paid order byte-for-byte. No vial strengths, dosing, schedules, clinical fields, inventory, ledger or backend state were changed. Prices interpreted per vial, matching the existing line-item convention.
- Paths: bdelorenzo/index.html and scoped sw.js cache suffix. Baseline main ca6a86732407f8a40104c0c1ee00663ddcf648ea. Page committed directly to main through GitHub API as a8f72ce903f8285c9c5729c625ec537054ff72cc; scoped cache refresh 11528349873617e8c9f59afc7879666e917e294b. Saved remotely; no separate merge.
- Checks: all inline JS and worker syntax passed; line arithmetic passed; exact diff outside INV and PAID/DUE declarations is empty. Isolated invoice-renderer checks confirmed quote tag, quoted summary, line/total display and preserved paid record. Full browser verification attempted: bundled Playwright browser absent, system Chromium exits with sandbox setsockopt permission error. No live client-state or inventory writes used for testing.
- Deployment: main triggers Pages automatically; hosting result and read-only live content are checked separately. No claim of a verified live change until those checks pass.


## Standard shipping and BAC charges — 2026-11-07 UTC
- Owner confirmed a standing rule to always add standard shipping and one BAC water to new quotes/orders. Saved permanently in AGENTS.md, including duplicate prevention and preservation of settled historical orders; a specific owner override takes precedence.
- Applied the rule to the current additional quote in bdelorenzo/index.html; original paid order, clinical fields, schedule and saved client state unchanged. No inventory or ledger action. Scoped worker cache refreshed.
- Verified arithmetic in cents, quote status, display renderer including both fee lines, paid-record equality and exact source equality outside invoice/totals. Syntax was checked on the preceding invoice-only version; this follow-up changes JSON values and strings only. Browser preview remained blocked by the previously recorded sandbox restriction.
- Saved remotely on main: permanent rule 07e250f689f9bcc617a30d02f464ecdbd93432b8; quote f3475d80803a154c3464bf20ccb7e49b96eaf1f9; cache 01767af76fb2ff847abeba987604c3d1f1b22afb. No separate merge. Pages publishing and live verification checked separately; live HTTP attempt could not connect to proxy and the additional-network retry was cancelled by the user.

## Joe Labs score card — 2026-11-07
- Owner rejected the separate source-app / educational-read cards and asked for the existing portal Labs pattern: overall score, domain chips, and lean rows. Branched from current main. mpauldino was inspected only; its values and scores were not copied, and that page was not edited.
- jdelorenzo Labs uses the shared score-card renderer. All 25 transcribed results remain. The score is a provisional source-app tally: 8 optimal, 11 average, 5 out of range, albumin unscored. 70 points over 24 markers is 73/100. Average is not treated as a verified laboratory in-range result. Protocol, dosing, calculator, invoices, and the paid $610 / zero quote balance were not edited.
- Paths: jdelorenzo/labs-review.js, the qualitative-renderer removal in jdelorenzo/index.html, jdelorenzo/sw.js cache suffix, tools/tests/joe-labs-review.mjs.
- Checks: node --check on the data script and worker. Headless Chrome at desktop and phone, light and dark, with Supabase and every non-GET blocked in the page. Score math is 70/96 rounded to 73, with 25 rows and albumin unscored. The paid invoice view stayed $610 and $0. No production client-state write.
- Publishing: pull request only. Not merged in this session. Live site still shows the prior Labs presentation until a later publish.

## Complete protocol entries for quoted additions — 2026-11-07
- Owner identified that the prior bdelorenzo/ update changed only the invoice. Added separate quoted compound entries and plain-language descriptions to the actual Protocol data (ALL), preserving the existing active GHK entry and the rest of CMP/MINE, billing, clinical history and saved schedule state.
- Transcribed the supplied recon/draw into both new quoted reference entries. Asked whether the instructions apply to both additions and what days/AM-PM timing are intended; timing, vial strengths and mass-dose conversion remain unconfirmed. Entries are explicitly quoted, have no schedule days, and are excluded from CMP defaults. No new active schedule, inventory deduction or ledger entry.
- Permanent AGENTS.md rule now requires protocol entries/descriptions alongside future compound quote additions. Verified actual aboutCompound output includes each description and supplied recon/draw; all inline scripts parse; exact source diff outside ALL is empty. Browser preview remains limited by the previously recorded Chromium sandbox restriction.
- Saved directly to main through GitHub API; no local push or separate merge. Publishing/live confirmation checked separately. Next: resolve instruction applicability/timing and vial strength before any schedule or calculated mass-dose work. Client-specific numbers remain in the portal rather than this general handoff.

## Annaleah portal draft — 2026-11-07
- The earlier edit on /jcress/ was the wrong client. Those jcress and service-worker changes are removed. jcress/ and pcress/ match origin/main byte for byte. Jamie’s published page was not modified in the final tree.
- New portal: /annaleah/, display name Annaleah, no surname. Layout shell came from the published jcress page. Jamie invoice, payment, protocol history, bloodwork, storage keys, and member slug were not copied. Calculator and nutrition imports from another client prefix were disabled. Share lists the new slug.
- The Protocol screen transcribes Master Cycle 1 and the two requested add-ons from the supplied master sheets, including the source dose, draw, timing, and prescriber note cells. It is labeled a supplied prescriber reference, not an active schedule. Blank timing stays unspecified. The schedule tab stays empty. Invoice is quote pending with quantities only: no prices, no paid flag, no inventory deduction. Bloodwork and DNA say none on file. Client particulars stay in annaleah/index.html.
- Paths: annaleah/index.html, annaleah/manifest.json, annaleah/sw.js, share/index.html, tools/tests/annaleah-portal.mjs. Removed tools/tests/jcress-cycle1-request.mjs.
- Checks on cursor/jcress-cycle1-request-8977, 2026-11-07: node --check passed for annaleah/sw.js and the page’s inline scripts. Headless Chrome at desktop and phone, light and dark, confirmed the reference heading, source dose and timing text, Annaleah identity, empty Monday schedule, and quote-pending invoice with no dollar amount or paid state. Nutrition did not calculate a calorie target. Every Supabase call was rejected before the network, and no non-GET request was allowed to continue. No production client-state write was made.
- Publishing: committed 9af4d3b395746e8a9764236b8d9dbb18f8491b77 and pushed to cursor/jcress-cycle1-request-8977. The pull-request tool refused once: GitHub returned "must be a collaborator" (Validation Failed, resource Issue, code custom). The owner later merged that branch as PR #131. The live page from that merge used a custom reference layout that was rejected. See the layout correction below.

## Annaleah layout correction — 2026-11-07
- Rebuilt /annaleah/ on a new branch from main 1e58ec85 so it uses Jamie’s existing cycle cards, invoice rows, tabs, and type. The custom reference block and its extra headings were removed. Jamie’s and Paul’s pages were not edited.
- Cycle 1 · Fat Loss uses the same compound cards as /jcress/. Source dose, draw, timing, and note text sit in those cards. Blank timing stays “Timing not provided” and is not given weekdays. The quote uses the existing invoice cards with Pending amounts, no paid flag, and no dollar total. Nutrition stays age 32, 5 ft 8 in, weight unset within the stated 158–163 lb range, sex unset, and no calculated calorie target. Bloodwork and DNA remain none on file. Storage keys stay annaleah-only.
- Paths: annaleah/index.html, annaleah/sw.js, tools/tests/annaleah-portal.mjs.
- Checks: node --check on inline scripts and the service worker. Headless Chrome at desktop and phone, light and dark, with Supabase and every non-GET blocked before the network. Computed card, heading, and title styles matched /jcress/ in the same light theme. The Monday schedule stayed empty because the quote is not paid. No production client-state write.
- Publishing: committed 2f0407f8cb0a26de765b82fa6c01c2f3a14251de and pushed to cursor/annaleah-layout-match-8977. The pull-request tool refused once: GitHub returned "must be a collaborator" (Validation Failed, resource Issue, code custom). The owner later merged that branch as PR #132. The quote on that release had no prices. See the priced quote below.

## Annaleah priced quote and expanded cards — 2026-11-07
- Started from main 682bcc80. Annaleah only. Jamie and Paul were not edited.
- Expanded cards use the existing definition, role, notes, recon, schedule, and dose/draw rows. Educational wording is the shared compound copy already used on the site. Source dose and timing stay as supplied. KPV has no draw and no weekday. Injection site is omitted because the source sheets do not give one. Jamie’s patient doses were not copied.
- Quote is unpaid. Sell prices: Retatrutide 30 mg ×1 $50, Tesamorelin 20 mg ×2 $120, MOTS-c 40 mg ×1 $50, NAD+ 1000 mg ×2 $100, KPV 10 mg ×2 $50, Cagrilintide 10 mg ×1 $40. Product subtotal $410. NAD+ is not on the live Master Dosing sheet; $50 is the confirmed local master sell. BAC is charged, not Jamie’s free line: 3 mL + 4 mL + 3 mL + 10 mL + 4 mL + 2 mL = 26 mL, three 10 mL vials at $4.99 = $14.97. Shipping is 2-Day UPS at $9.99. Total $434.96. Pay now uses the existing Venmo, Cash App, and Zelle handoff with that amount. No payment was sent and inventory was not changed.
- Checks: node --check on inline scripts. Headless Chrome desktop and phone, light and dark, with Supabase and every non-GET blocked. All six cards have a definition and a role. Invoice lines and $434.96 matched. Pay now opened, closed, and reopened. Venmo href is https://venmo.com/u/Micahp20 with note BioLinked — Annaleah — Cycle 1. Cash App href is https://cash.app/$micahpauldino/434.96. Zelle button names 720-938-0698. No production write.
- Publishing: committed 34c44b5673c10613e6c3d0750aec0cedf2ed9cee and pushed to cursor/annaleah-invoice-cards-8977. The owner later merged that branch as PR #133.

## Annaleah invoice summary card removed — 2026-11-07
- Started from main 81cea7a1. Removed only the top Quoted summary card on /annaleah/. The detailed invoice still shows every line price, $434.96, Pay now, and the payment sheet. Protocol content, prices, and math are unchanged. Other client pages were not edited. AGENTS.md now says new client invoices should not add that second summary card.
- Paths: annaleah/index.html, annaleah/sw.js cache suffix, tools/tests/annaleah-portal.mjs, AGENTS.md.
- Checks: headless Chrome desktop and phone, light and dark, with Supabase and every non-GET blocked. The invoice view has no top quote card and one detailed card. Pay now still opens the payment sheet. No production write.
- Publishing: committed 72bf412b82454c50d0c1af4c2ed186a27755ac8a and pushed to cursor/annaleah-invoice-hero-8977. The owner later merged that branch as PR #134.

## Annaleah invoice item summary removed — 2026-11-07
- Started from main db190bb7. Removed only the repeated product-and-shipping paragraph under the cycle heading on /annaleah/, and the same paragraph in the payment sheet. Heading, quote badge, priced rows, $434.96, and Pay now stay. Prices and protocol content were not edited. Other client pages were not edited.
- Paths: annaleah/index.html, annaleah/sw.js cache suffix, tools/tests/annaleah-portal.mjs, AGENTS.md.
- Publishing: committed d66c05de84e4786fa06f868062d0f8cebee66079 and pushed to cursor/annaleah-invoice-summary-8977. The owner later merged that work as PR #135 at fe4939efa4afe00204f933adb8835030494650bc.

## Portal plan dates and invoice summary strip — 2026-11-08
- Started from main db190bb7 (PR #134), then merged origin/main fe4939ef (PR #135) into cursor/portal-plan-controls-8977. Annaleah keeps the source-level summary removal from that main commit, including cache annaleah-c1-quote-v5. Shared portal-plan-controls.js and portal-plan-controls.css still load on 149 portal and template pages. All 144 pages that render an invoice, including paid and historical orders and the legacy builders, load that script. The public homepage, the peptide index, the shop, and _app-prototype-reference.html do not.
- The script removes the top Quoted card, the paragraph under each order heading, and the same paragraph in the payment sheet. It does not edit invoice JSON. Order names, status badges, priced rows, totals, and the one-line paid or quoted balance remain.
- Each expanded protocol card and schedule row can save a start date, an end date, clear them, or remove and restore the compound on this device. The key is the client slug plus the cycle name plus the compound name. An end date before the start date is rejected. Cancel puts the last saved dates back. A removed compound or a date window outside today leaves the schedule only. The catalog, invoice amounts, ledger, and inventory are not written.
- Phone layout at 480px and below tightens the protocol title, Explore button, program cards, and Back/Home to a 44px tap height. Desktop sizes stay. Colors are unchanged.
- dcoone/index.html is the future client template and is included, so a page built from it loads the same script. Five pages load the script and have no invoice renderer: gorilla-stack-2, renewal-year, twelve-month, kwells.html, and jsanders.html. The legacy mpauldino/hb page has no cycle cards; its invoice strip is covered, and schedule rows get a Plan dates disclosure.
- Checks on 2026-11-08 after merging main, headless Chrome, Supabase and every non-GET blocked before the network: paid mmccarthy orders still show The Rebuild at $164.99 and The Prime Stack at $1,384.94 with Paid badges and line prices, and the repeated summary paragraphs are gone. Annaleah still shows the unpaid $434.96 quote and Pay now, and tools/tests/annaleah-portal.mjs passed desktop and phone, light and dark. dbejar’s paid $380 order keeps its name and drops its summary paragraph. An in-memory hb fixture confirmed the older builder’s paragraph is removed and was then discarded. Date save, invalid range, cancel, reload, remove, restore, clear, two-cycle keys, and mmccarthy/annaleah storage isolation passed. Invoice and protocol arrays were unchanged in the page. Layout checks at 360, 390, 430, and desktop, light and dark, found no horizontal overflow. Coverage recount: 149 script pages, 144 invoice pages, none missing the script. The older Add compound calculator bug was not retested and is not claimed fixed. No ledger, payment, or stock write.
- Publishing: pull request https://github.com/micahp20/biolinked-site/pull/136 is open on cursor/portal-plan-controls-8977. Not merged. Not deployed. Live pages do not yet serve portal-plan-controls.js or portal-plan-controls.css.

## rhurst and dbejar layout migration — 2026-11-09
- Request: the owner found /rhurst/ still on the old layout after being told every protocol had been updated. Audit every client portal and rebuild any that are outdated.
- Audit fingerprint: erica/protocol-theme.css, bl-connected-path.css, bl-client-skin.css v5, the lx-title "Welcome back" hero and Explore my protocol, plus a line diff against dcoone/index.html. 136 pages plus creidle and lsantos (local theme copy) match the master and differ only in client lines. Outdated client portals: rhurst and dbejar, both on the pre-migration shell. cpauldino and mpauldino are intentional custom builds on the new shell. mp-gold is an unlinked experiment. sample and workout-demo are demos. ameris-daughter, dpacello-lcianciullo, dford and jraes are hub, redirect or retired pages.
- Change: rhurst/index.html and dbejar/index.html were rebuilt from dcoone/index.html with the client lines swapped in, verbatim. dbejar compounds gain cy arrays derived only from that page's CYCABOUT k lists, so the Protocol tab shows its three existing groups. CYC stays empty, so the Schedule is not filtered by cycle. Both sw.js files are now the scoped master worker with new cache names: rhurst-master-layout-v1-20261109 and dbejar-master-layout-v1-20261109.
- Checks: the data variables match main byte-for-byte, except dbejar cy and the rhurst empty CYCABOUT. node --check passes on every inline script. Headless Chrome ran at desktop 1366 and phone 390 with Supabase and non-GET requests aborted. Rendered invoice money lines match the pre-change page exactly, as do the compound rows on the Monday schedule. There is no horizontal overflow and there are no date inputs.
- Remaining at the time: jsanders.html and kwells.html were standalone legacy documents (both are listed on Share as .html entries). They were converted later the same day; see below. tools/convert gate.assess rejects both because no compounds or invoices are extractable. Converting them needs a hand-checked extraction, so they were not changed.
- Publishing: branch cursor/rhurst-dbejar-master-layout-1109. Not merged. Not deployed.

## jsanders and kwells folder portals — 2026-11-09
- Request: the owner approved converting the legacy standalone jsanders.html and kwells.html into current-layout portals. Branched from main d956900 (#147).
- Paths: jsanders/{index.html,manifest.json,sw.js}, kwells/{index.html,manifest.json,sw.js}. jsanders.html and kwells.html are now redirect stubs in the same format as ejirikils.html. In share/index.html, both entries changed from 'h' to 'f'.
- Data was transcribed by hand from the old page text and checked by script against it. That covers vial, dose, draw units, BAC volume and schedule for every compound, and every invoice amount. The about field is the shared protocol-copy.js definition, with the old card's subtitle, "Why it's in your protocol" text, reconstitution steps and timing kept under the existing protocol notes. CYC is empty, LABS is null, and the nutrition defaults are the template's.
- Billing: neither old page states a payment, so PAID=0, DUE=0 and each invoice is status quote. jsanders has one quote, Level 1 Presidential, for all 9 compounds at $1,408. Levels 2–5 were alternative options, so they are kept verbatim on a "Protocol Investment" Notes card rather than shown as invoices. Adding them would sum to a total nobody was quoted. kwells has one Full Stack Bundle quote: five lines totalling $1,070, less a $575 bundle discount line, for $495. No shipping or BAC lines were added because the old pages had none.
- Open items for the owner: KLOW strength and dose are as the source states them ("80 units" vial, "4 units" dose, 10-unit draw); the unit is probably wrong. CJC + Ipamorelin is written "5mg+5mg". HGH timing reads "AM fasted / Pre-sleep" and is placed in the AM block, which the weekly table also uses. Kristin's Tesamorelin timing reads "AM or pre-bed, fasted" and is placed in the PM block, the time the card calls ideal. Retatrutide is "3–4× per week" and is scheduled Mon/Wed/Fri per the weekly table; the optional Saturday dose is in Notes. Dose checkmarks saved by the old trackers lived in that page's localStorage and are not carried over.
- Checks: node --check passes on every inline script and on both sw.js files. Headless Chrome ran at desktop 1366 and phone 390 with Supabase and non-GET requests aborted. Invoice lines and totals match the source. Justin's Monday schedule matches the old weekly table: 8 AM shots and 2 PM shots. There is no horizontal overflow and there are no date inputs. Both old .html URLs redirect to the folders and keep the query string.
- Publishing: branch cursor/jsanders-kwells-portals-1109. Not merged. Not deployed.


## Existing portal compound grouping correction — 2026-11-18 UTC
- Owner requested an existing compound appear inside the anti-aging cycle on eprice/. Added its cycle membership in both page-owned compound arrays; retained its foundation flag, all instructions, calculator entries, schedule seed, invoices and client storage identities. Refreshed only that portal's scoped cache name. No inventory, billing or production state writes.
- Baseline main 378ec4d12daf42d49aeb52d8d920e81456826504. Exact before/after checks confirm only the two membership fields changed in the HTML; inline script compilation and isolated Protocol rendering pass. Full browser navigation timed out waiting for public network resources, so no rendered browser result is claimed.
- Publishing: saved to main through GitHub API in this change; hosting result and live delivery checked separately.


## Existing quote grouping correction — 2026-11-18 UTC
- Owner clarified that eprice/ must group the existing foundation product into the anti-aging invoice as well as the Protocol. Moved its existing product line into that quote, combined the identical BAC-water lines with the exact existing quantities and charges, and removed the separate quote card. No new charges or changes to the overall balance, unpaid status, clinical data, schedule or inventory.
- Baseline main 80b779ec2d77b345c16e8f538cd68f009d6d6aaa. Verified every quote equals its item sum, combined total equals the prior total, and only INV changed in the HTML. All inline JavaScript compiles. Scoped cache version refreshed. Publishing through main via GitHub API; hosting and live source checked separately.


## Invoice supply-duration label — 2026-11-18 UTC
- Owner requested an explicit supply-duration label on the existing eprice/ invoice product line. Changed only that line's display name and refreshed its scoped cache. Quantity, line amount, invoice totals, instructions and storage are unchanged. Exact parsed before/after invoice comparison confirms one label-only change.
- Publishing: main via GitHub API; hosting and live label checked separately. No inventory or production client-state writes.


## Saved cycle-name clarification — 2026-11-18 UTC
- Owner requested a portal using referenced client layouts and a reusable cycle name. Read-only review found lprice/ already exists and is already linked once on Share. No duplicate portal was created, and no existing client doses, schedules, quotes, inventory or records were changed.
- Saved the owner's Holy Trinity name and three-component grouping in AGENTS.md as proposed, non-prescriptive metadata. No regimen or safety validation was inferred. Client-specific clinical confirmation remains outstanding; asked the owner about prescriptions.
- Checks: existing portal title and Share membership inspected on main b6b016532b1317d7edfb507ab4e5047fed980b3e. Documentation-only change; runtime tests not applicable. Saved remotely through GitHub API; this does not complete or clinically approve the existing treatment plan.


## Requested additions as a sourced review page — 2026-11-18 UTC
- Found the saved native Master Cycles and Master Dosing sheets via connected Drive; recorded their verified locations in AGENTS.md. Read Untitled A1:N70 from both. Earlier requests to resend these sources were unnecessary.
- Added lprice/provider-review.html and a visible link beside Protocol cards. Includes the saved Muscle Building compound list and a clearly separated source-reference table, the requested cognitive substitution for provider consideration, and NAD+/glutathione reference entries. Does not represent another client's dose or a generic master cycle as a new prescription. Source gaps and conflicting timing are explicit; no hangover treatment or prevention claims.
- Existing lprice/ treatment arrays, schedule state/seed, calculator entries and invoice remain byte-for-byte unchanged. No other client data, inventory, quote or production state changes. This is a provider-review draft, not a completed medication revision. Existing Adamax remains in the live plan pending the actual replacement instructions.
- Checks: source-table values compared with connector reads; exact HTML mount-only comparison passed; static reference page has no script or write behavior. Scoped cache name refreshed. Baseline main 74f8cd7c931a4e75b5b27ab36df3a24907edc52b. Publishing through GitHub API; hosting result and live content checked separately.


## Main protocol additions and substitution completed — 2026-11-18 UTC
- Owner corrected the review-only delivery and stated the requested instructions came from the prescriber. Updated lprice/ itself: added the saved Muscle Building entries and a NAD+/glutathione cycle, replaced the removed cognitive entry with the requested oral medication across Protocol, calculator defaults, schedule seed and the unpaid quote. Removed the review-only banner; the previous review URL now redirects to the main portal.
- Source transcription: saved Master Cycles and Master Dosing tables, the requested oral-medication reference, and the requested NAD+ reference. The latter portal's paid invoice also records glutathione frequency and reference product quantities, although it is absent from that portal's ALL list. Source timing gaps remain explicit; the conflicting frequency in the two muscle references is stated, not silently resolved. No Friday/Sunday or alcohol-protection treatment was introduced.
- Quote quantities and existing reference prices were used; totals reconcile to item sums. Preserved prior quoted sections, paid/unpaid status and the single existing shipping charge. No inventory, ledger, payments or production state writes.
- Added a page-scoped saved-state reconciliation that removes the obsolete default entry and adds new inactive defaults without resetting unrelated doses, days or custom additions. Existing storage identities remain unchanged; protocol revision stays unchanged to avoid broad seed overwrite.
- Checks: all inline JavaScript syntax, 17-card Protocol renderer, before/after scope, every quote item sum, calculator/default replacement and saved-state migration passed. Native Chromium with all network blocked passed 17 cards, five muscle cards, two NAD+/glutathione cards, oral replacement, accordion interaction and 320/390/1280 layouts with no JS errors. This was not live backend or Safari testing.
- Baseline main 81b076afa2c39f5853647f8051a13ec47f7a5099. Updated only lprice/index.html, provider-review.html, sw.js and project docs. Saved to main via GitHub API; hosting/live verification checked separately.


## Existing quote and future-cycle addition — 2026-11-18
- Updated vbernal-quintana/index.html from main 335a126e using the owner-selected reference cycle. Added two priced product lines to the existing open quote; kept prior orders, payment status, saved schedules, and charges unchanged. Added a future Protocol group reusing the existing compound records and descriptions. No inventory or ledger write.
- Checks: exact scope comparison, prior-invoice equivalence, line-sum arithmetic, inline JavaScript compilation, isolated invoice/detail rendering and all three payment choices passed. Publishing through main via GitHub API; hosting and live delivery are checked separately. Full browser/Safari testing not performed.


## Combined quote refresh — 2026-11-18
- vbernal-quintana/ already served both requested add-on lines in the same open quote, verified by a fresh live read against main ab82ff44. The owner screenshot showed the previous version. Made the quote heading name all additions explicitly and refreshed only this portal's scoped service-worker cache.
- Checks: quote cents sum, inline and worker syntax, and preservation of all invoice lines/totals passed. Earlier orders, payment renderer, protocol, and saved schedules unchanged. Publishing via main; hosting/live delivery checked separately.


## 2026-11-20 — New saved-cycle review portal
- Added dbarajas/index.html, sw.js and manifest.json using the cirilo layout; registered the portal on share/index.html and protocols/index.html. Root cache refreshed.
- Seven catalog-reference cycles are quoted separately; no active schedule, individualized prescription, payment, laboratory score or inventory/ledger write. Contact information excluded. Bloodwork and clinician approval remain pending.
- Checks: inline JavaScript compilation, quote arithmetic, contact/identity isolation and empty schedule passed. Native iPhone/browser verification not performed. Publishing via PR; hosting and live content checked separately.

## 2026-11-21 — Portal cycle quote
- Added source-backed Muscle Building Cycle 1 and one Retatrutide 60 mg vial as an unpaid, inactive quote; existing paid history and active schedule preserved. No inventory, ledger or payment writes.
- Files: mberto/index.html; mberto/sw.js; PROJECT_STATUS.md; CHANGELOG.md. Master Cycles/Dosing checked; $524.98 quote arithmetic checked. Unassigned timing left blank; BAC quantity requires review before fulfillment. Publish/live verification pending.

## 2026-11-21 — Two muscle-building options
- Renamed the existing unpaid cycle to Advanced Muscle Building Stack and created an alternative Basic Muscle Building Stack excluding IGF-1 LR3 and AOD-9604, with separate quotes of $524.98 and $374.98. Existing $150 paid invoice and active schedule unchanged; research items remain inactive. No ledger, stock or payment changes.
- Files: mberto/index.html, mberto/sw.js, PROJECT_STATUS.md, CHANGELOG.md. Master-derived entries preserved; basic quote arithmetic checked. Clinician review and BAC quantity review remain necessary. Deployment to be checked separately.

## 2026-11-21 — Misha checkout parity with Michael Johnson
- Enabled the existing inline Stripe card/Apple Pay cart checkout plus delivery address and pickup choice only for mberto. Added two Misha-specific alternative cycle add-to-cart presets, including one BAC Water 10 mL, using live catalog prices/stock and server-verified amounts. Advanced and Basic are mutually exclusive when added from the cycle controls.
- Updated portal-stripe-checkout client allowlist and validated fulfillment for mberto, preserving the existing server-side price/stock verification and payment confirmation into site_orders. No live payment or stock/P&L write performed as a test; existing paid invoice unchanged.
- Files: bl-portal-shop.js; mberto/index.html; mberto/sw.js; sw.js; supabase/functions/portal-stripe-checkout/index.ts; PROJECT_STATUS.md; CHANGELOG.md. Client/browser check and server deployment verification are separate release steps; order payment confirmation does not itself authorize inventory or pl_sales deductions.

## 2026-11-21 — Misha BAC checkout eligibility correction
- Allowed only Misha's existing BAC Water 10 mL $4.99 SKU through the portal cart's $5 product minimum and its Stripe backend guard; all other restrictions remain unchanged. This lets the two prefilled quote carts include exactly one 10 mL BAC bottle. Portal and root caches bumped.
- Files: bl-portal-shop.js, supabase/functions/portal-stripe-checkout/index.ts, mberto/index.html, mberto/sw.js, sw.js, PROJECT_STATUS.md, CHANGELOG.md. No test orders, charges, inventory or ledger writes. Live UI and card payment verification remain owner-side.

## 2026-11-21 — Saved-cycle portal and order form

Added the member page, manifest, scoped worker and directory links. The saved catalog options and itemized quotes are separate from the empty schedule. The order form supports shipping or pickup, checks current price and quantity before adding a full quote, and keeps one standard water line per order. First visits use only member-scoped calculator and nutrition storage.

Files: `gmahan/index.html`, `gmahan/manifest.json`, `gmahan/sw.js`, `share/index.html`, `protocols/index.html`, `sw.js`, `bl-portal-shop.js`, `supabase/functions/portal-stripe-checkout/index.ts`, `PROJECT_STATUS.md`, `CHANGELOG.md`. Caches: `gmahan-order-v1-20261121` and `biolinked-root-portal-orders-v113`.

Verified JavaScript syntax, quote math, duplicate handling, and the checkout UI at 390 and 1200 px with external requests mocked. Checkout function version 9 returned ACTIVE. No production orders, charges, ledger or inventory changes were used in testing. Physical-device wallet authorization remains untested. Release and merge record: [PR #278](https://github.com/micahp20/biolinked-site/pull/278).

## 2026-11-21 — Master portal layout correction

Restored the master landing screen, menu order access, program tile positions and inline expandable compound cards. Restored tappable invoice cards and kept the existing quote actions. Changed `gmahan/index.html`, `gmahan/sw.js`, `AGENTS.md`, `PROJECT_STATUS.md` and `CHANGELOG.md`. Scoped cache `gmahan-layout-v2-20261121`. Compared the live reference with the corrected layout at 390, 768 and 1200 px. Header, tiles, first cycle heading and compound rows matched in position and typography. Mocked checkout and disclosure checks passed on phone and desktop, including delivery selection and card totals. No payment or customer writes. [PR #279](https://github.com/micahp20/biolinked-site/pull/279) tracks merge and deployment evidence.

## 2026-11-21 — Additional saved review option

Added an existing three-component grouping beneath the primary cycle in the master layout, using separate expandable cards. It is marked for clinician review. No client-specific strengths, quantities, instructions, pricing or transactions were imported. The active schedule and existing quotes were preserved. Changed `gmahan/index.html`, `gmahan/sw.js`, `PROJECT_STATUS.md` and `CHANGELOG.md`; scoped cache `gmahan-layout-v3-20261121`. At 390 and 1200 px, checked all three descriptions, review status, empty schedule, absence of a payable quote, existing quote and checkout calculations. Reference layout compared at 390, 768 and 1200 px. [PR #280](https://github.com/micahp20/biolinked-site/pull/280) tracks release verification.
