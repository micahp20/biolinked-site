## 2026-11-28 — Todocia Gonzales: new /tgonzales/ portal (12-month Retatrutide + GHK-Cu)
- New client page /tgonzales/ (Todocia Gonzales, 49, wife of Jason Estrada), built from the /jestrada/ layout with its own storage keys, manifest and service worker. Added to Share, Protocols and admin-customers.
- Two unpaid quotes with the checkbox cart (shipping once): Cycle 1 · 12-Month Retatrutide $369.98 (30 mg x7 @ $50, BAC 30 mL x1 @ $9.99, shipping $9.99) and Cycle 2 · 12-Month GHK-Cu $144.97 (50 mg x5 @ $25, BAC 10 mL x2 @ $4.99, shipping $9.99); both together $504.96. Prices, vial sizes and recon from the Master Dosing sheet.
- Reta M/W/F AM, wk 1-2 1.5 mg/wk (0.5 mg, 5u), wk 3-4 3 mg/wk (1 mg, 10u), wk 5+ 4 mg/wk max (~1.33 mg, ~13.3u); may ramp down to 3 mg/wk. 201 mg needed, 7 x 30 mg = 210 mg, 21 mL BAC. GHK-Cu Mon-Fri AM ~1.67 mg (10u), 8 on / 8 off: on weeks 1-8, 17-24, 33-40, 49-52 (28 weeks, 140 doses, ~233 mg, 5 vials), 15 mL BAC.
- The "Energizer stack" was NOT built: no definition exists in the repo, Master Dosing, Master Cycles or ledger. Left out until the owner supplies it.
- cart-config.json regenerated (card/Apple Pay off for this client). No ledger, inventory or payment records touched.

## 2026-11-28 — Jason Estrada: moved to /jestrada/, 12-month Retatrutide protocol
- Page moved from /jrasmussen/ to /jestrada/ (name already showed Jason Estrada). /jrasmussen/ is now a redirect page (meta refresh + JS, keeps ?query/#hash) and a retiring service worker, same pattern as /jesse/ -> /jbrown/. Share, Protocols and admin-customers lists point to the new slug.
- Saved data kept under the old name on purpose: `CS_SLUG`, `KP`, `SCHKEY`, `GK_STORAGE` and the `jrasmussen-edit` flag still read `jrasmussen`, so his cloud rows (member_state, calculator) and any local data carry over untouched. Health check lists /jestrada/ as an intentional alias (like /jbrown/).
- All three open quotes (Holy Trinity + Tadalafil $1,609.97, Cycle 1 Advanced Muscle Building $424.98, Cycle 2 Basic Muscle Building $274.98) removed; no paid invoices existed, nothing in the ledger touched. Old TRT / HGH / tadalafil / IGF-1 LR3 / 5-Amino-1MQ protocol entries went with them; old devices with a saved schedule are migrated once (rev 3).
- New single quote "Cycle 1 · 12-Month Retatrutide Protocol", $989.95: Retatrutide 60 mg x7 @ $100, CJC-1295/Ipamorelin 10 mg x2 @ $45, KLOW 80 mg x2 @ $60, AOD-9604 5 mg x2 @ $25, BAC 10 mL x4 @ $4.99, shipping $9.99. Prices/vials/recon from the Master Dosing sheet. Reta M/W/F AM: wk 1-2 1 mg (5u), wk 3-4 2 mg (10u), wk 5+ ~2.67 mg (13.3u), 8 mg/week max; may ramp down to 6 mg/week. 402 mg needed -> 7 x 60 mg (420 mg). BAC 35 mL -> 4 bottles. Add-ons stay unscheduled where the sheet gives no days.
- Single quote, so Jason is out of cart-config.json (regenerated). The deployed create-payment-intent still holds his old (card-off) entry; harmless, redeploy not required.
- Files: `jestrada/*`, `jrasmussen/index.html`, `jrasmussen/sw.js`, `cart-config.json`, `supabase/functions/create-payment-intent/cart-config.json`, `share/index.html`, `protocols/index.html`, `admin-customers.html`. Cache `jestrada-protocol-v1-20261128-reta12`.

## 2026-11-27 — Ryan Green $100 payment toward HGH + Sleep quote
- Recorded a $100 payment dated 2026-11-27 on /rgreen/ toward the open HGH 40 IU (20% friends & family) + Sleep Stack quote of $289.99. Paid to date is now $2,255.00; balance due is $189.99. Payment-history line and partly-paid invoice card follow the existing pattern; card/Apple Pay amount is the remaining balance plus the 3% fee ($195.69). Paid invoices unchanged. No inventory deducted.
- Files: `rgreen/index.html`, `rgreen/sw.js`, `supabase/functions/create-payment-intent/index.ts` (new allowlist key; prior $289.99 key removed so a stale page cannot charge the old total).

## 2026-11-26 — John Emery protocol groups and eprice-style quote cart
- Split /jemery/ protocol cards into Gut Healing Protocol (KPV, BPC-157, VIP) and Holy Trinity Stack (TRT Cypionate, Retatrutide 30 mg, HGH 40 IU, Tadalafil). Semax/Selank stay ungrouped; Cycle 1 and Cycle 2 stay in place.
- Replaced the combined unpaid quote with two quotes on the same checkbox cart used on /eprice/: Gut Healing Protocol $144.98 and Holy Trinity Stack $1,589.99 when paid alone (each includes $9.99 shipping). Checking both charges shipping once; cart total $1,724.98. Paid invoices ($820.00) unchanged. No inventory, ledger or P/L changes.
- Files: `jemery/index.html`, `jemery/sw.js`, `portal-extras.js` (jemery added to the cart allowlist; Cycle-label quote ids unchanged for existing cart pages).

## 2026-11-26 — John Emery Holy Trinity added to open quote
- Added the Holy Trinity (TRT Cypionate 250 mg/mL · 10 mL ×5 at $120, Retatrutide 30 mg ×4 at $50, HGH 40 IU ×13 at $45, Tadalafil 5 mg 260 tablets at $195) to John Emery's existing unpaid gut-stack quote. Gut lines, BAC and the single shipping line were kept. Quote total is $1,724.98. Paid invoices unchanged. Protocol/schedule doses copied from /ngillan/. No inventory, ledger or P/L changes.
- Files: `jemery/index.html`, `jemery/sw.js`; scoped cache refreshed.

## 2026-11-26 — Client portal protocol and quote update
- Added the owner-confirmed gut-health compounds to the client-facing Protocol and active Monday–Friday Schedule, plus a separate unpaid quote. Existing paid history remains unchanged. A one-time schedule migration preserves prior selections while adding the new compounds and syncing the schedule.
- Files: `jemery/index.html`, `jemery/sw.js`; scoped cache refreshed. PR #312 squash-merged to `main` as `03dd93e36e87ef818a825ad6e13c07330f0442d9`. Source-array parsing, quote arithmetic and inline JavaScript syntax checks passed. GitHub Pages completion, live rendering and iPhone review could not be independently verified. No database, inventory, P&L or payment changes.

# Changelog

## 2026-11-28 — Order button: shared cart config, card buttons, lprice shipping
- `cart-config.json` (generated by `tools/cart/build_cart_config.py`, identical copy in `supabase/functions/create-payment-intent/`) is now the ONE list of checkbox-cart clients (27: the 4 pilots + 23 pages with 2+ unpaid quotes), each quote's merchandise total, and which clients get card/Apple Pay. `portal-extras.js` and the edge function both price from it: merchandise + standard $4.99 BAC water once + $9.99 shipping once (each only if a selected quote carries it).
- Order button: exact amounts on every button (card shows base + 3%), fee line states both amounts, cart bar sticky on phones, 44 px targets, View cart ignores a second tap while the sheet is open, card button shows "Opening…" and a retry message if the form fails. Card buttons only where card checkout works (non-card cart clients get Venmo/Cash App/Zelle only).
- lprice: Cycle 2–5 quotes now carry the $9.99 shipping line, so card totals match the charge ($179.98/$144.98/$429.97/$564.96); summary Quoted updated to $1,319.89.
- bcrider, ngillan: expired Stripe link replaced by the in-page card form backed by the already-deployed allowlist entry. vbernal-quintana: unreachable wrong-amount ($299) link removed. rhurst link is for an already-paid amount and was left alone (AGENTS.md).
- DEPLOY ORDER: the edge function must be redeployed with the new cart-config.json at the same time this merges; otherwise multi-quote card carts on dbarajas/lprice/jemery are rejected by the old server.
- Checks: node --check on changed JS; esbuild parse of the edge function; local health check with --assume-deployed on cart pages (0 cart/order failures).


## 2026-11-28 — Schedule editor day changes save; no save on open (jemery, ttomlinson)
- Schedule editor (`schedule-editor.js`): when only days, timing or planned weeks change, the stored dose, unit, draw and reconstitution are kept exactly and are no longer re-validated, so stored protocol values (IU vials, blends, oils, "units" doses) no longer block a day change. Dose fields are still validated when the client edits one. Health check found 52 pages blocked; local re-test of affected pages: 0 blocked.
- jemery, ttomlinson: a fresh device no longer pushes the default schedule to the cloud on open (the one-time "added compounds" migration only persists for devices that already had a saved schedule).
- `?v=5` for schedule-editor.js and a scoped sw.js cache bump on all 155 portals. No doses, vials, invoices, ledger or inventory changed.

## 2026-11-24 — Master sheet values filled in; catalog regenerated
- Owner filled in Master Dosing rows (NAD+ 1000 mg added; GHK-Cu, KPV, HCG, Tirzepatide 30 mg completed; testosterone cypionate listed brand-neutral as one "TRT Cypionate · 250 mg/mL · 10 mL" entry). Regenerated `bl-dosing.js` (56 entries; duplicate same-product rows merge into one). `?v=3` on 153 portals; root and portal SW caches bumped. No protocol, invoice, ledger or inventory changes.

## 2026-11-24 — Cloud sync turned on for one client portal
- Owner approved turning on cross-device sync (schedule, nutrition, calculator) on `msalenti/`, which had it stubbed off since 2026-11-18. The cloud had no saved state for this slug, so existing on-device data is lifted up on first load (verified with a mocked backend). `msalenti/sw.js` and root `sw.js` caches bumped. No protocol, invoice, ledger or inventory changes.

## 2026-11-24 — Dosing catalog matches the Master Dosing sheet; schedule and calculator adds save fully

- `bl-dosing.js` is now generated from the Master Dosing Google Sheet (owner's source of truth) by a private script outside this repo. Names, vial sizes, recon, dose, draw and timing/schedule are copied verbatim; blank sheet cells stay blank; no prices or notes. The schedule Add compound list, the calculator dropdown and the Index tab on every protocol page read this one file.
- Schedule Add compound (`schedule-editor.js`, `schedule-engine.js`): the master pick keeps the vial in the name and prefills dose and days from the sheet (Mon–Fri when the sheet has no schedule). The vial and planned weeks are saved with the added compound. Editing or removing an added compound after a reload now updates that compound itself (previously it saved only to a local cache and could affect a protocol row with the same name).
- Calculator (`bl-schedule-days.js`, new, loaded last on every portal): the vial stays with the compound name, and "+ Add to My List" continues to the weekday picker (sheet days, else Mon–Fri). Day choices are a personal override; protocol content is unchanged.
- Older-family copies updated the same way: `mpauldino/`, `nprince/`, `rhurst/` editors; calculator day defaults on `mpauldino/`, `cpauldino/`, `mp-gold/`. Root and portal service worker caches bumped. No invoice, price, lab, ledger or inventory changes.

## 2026-11-24 — Mark Dustin Cycle 1 paid

- Set Cycle 1 · Fat Loss ($334.98) to paid on `dbarajas/` and left Cycles 2–7 as quotes. Paid-to-date $334.98, quoted $1,309.88. Paths: `dbarajas/index.html`, `dbarajas/sw.js`, root `sw.js`. No ledger or inventory changes.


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
- Added a master-layout member portal and Share entry with an unpaid quote. Protocol details were copied from existing member pages. Registered the Apple Pay quote on the payment-function allowlist and bumped the root service worker cache. No ledger or inventory changes. Inline JavaScript validated.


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


## 2026-11-20 — Optional shipping and local pickup in portal checkout
- Added shipping checkbox and address form to Johnson's cart. Shipping checked: $9.99 UPS 2-Day plus address required. Pickup unchecked: shipping $0 and no address. Server-side Stripe and manual order totals now match the choice, with fulfillment/address kept in the order record; manual confirmation emails include fulfillment information. Updated shared cart CSS/JS, payment Edge Functions, portal assets, and root/scoped caches. No invoice, client protocol, inventory, or ledger changes; PR #273 merged; Supabase checkout v6 and order-confirm v5 deployed. Source/JS checks passed; live Pages/iPhone and real payment remain unverified.


## 2026-11-20 — Re-trigger R Holm Pages publish
- Bumped only `rholm/sw.js` scoped cache to `rholm-paid-v1-20261119-nopriceBtns1-doseExpand1-publish2` (commit `6c26b1fa97d446f8cc325a6eaa0520521e7d3858`) to trigger a fresh GitHub Pages deployment for PR #272's existing schedule expansion fix. Live deployment/iPhone interaction remains unverified; no client protocol or financial changes.


## 2026-11-20 — Repair R Holm schedule row expansion
- Replaced inert daily schedule compound rows with tap-to-expand native details, reusing the page's recorded description/recon/draw/site/timing. Bumped `rholm/sw.js` cache. No client treatment, invoice, inventory or saved schedule data changed. Live iPhone verification pending.


## 2026-11-20 — In-cart Apple Pay and card payments
- Replaced hosted checkout redirects on two client carts with native Apple Pay payment sheet and in-cart Stripe card field. Server verifies item prices and payment success before marking orders paid. Venmo/Cash App amounts remain prefilled; Zelle copies recipient and amount. Updated shared script and root/client caches, no ledger or stock changes. PR #271 merged and Edge Function v5 deployed; main JS syntax passed. Public-domain page could not be reached from verification tools and no payment was tested; iPhone verification remains pending.


## 2026-11-20 — Clarify portal single-payment checkout
- Apple Pay and card now use a `Pay now securely` action and show the exact 3% fee-inclusive amount before checkout; manual payment methods remain `Submit order — Pay separately`. Preserves Stripe verification before marking paid; updates both portal script versions and scoped/root caches. Merged PR #270 (`266ebace`), with source and JS syntax checked; live browser checkout pending. No customer orders or inventory changes.


## 2026-11-20 — Erica's cart gains secure checkout
- Extended card and eligible Apple Pay choices to Erica's Shop & Reorder form, alongside Johnson, preserving Venmo/Cash App/Zelle. Corrected server-side client allowlist and return URLs, refreshed shared script references and scoped/root caches. No invoice, protocol, ledger or stock changes. PR #268 merged; Supabase checkout function active v4. GitHub Pages and mobile checkout not independently verified; no real payments tested.


## 2026-11-20 — Add Stripe-hosted checkout to a client cart
- Hardening follow-up: limit checkout to card payment method (including eligible Apple Pay) and exclude unrelated payment methods.
- Added Apple Pay (on supported devices) and card choices to an existing portal's Shop & Reorder cart, keeping manual payment methods. Added a server-validated checkout endpoint and a paid-session return check; no P&L or inventory writes. Refreshed root and scoped service-worker caches. PRs #266 and #267 merged; Edge Function active v3. Live Pages deployment and iPhone checkout remain unverified. Payment reconciliation without a customer return still needs a webhook follow-up.


## 2026-11-20 — Restore full-name welcome heading
- Updated the client portal hero to match the Ryan master greeting; bumped its scoped cache. No other protocol or ledger changes.


## 2026-11-20 — Master Cycles reference details in client portal
- One portal now displays recorded master-source dose, reconstitution, draw and timing values rather than repeated placeholders, while keeping the quote-only/clinician-review state. Bumped scoped service-worker cache; no changes to invoice totals, labs, stock or schedule.


## 2026-11-20 — Restore Ryan Green master portal presentation
- msalenti: removed hard-coded protocol panels, restored the shared compound renderer, and separated quoted options from active scheduled items. dbarajas: standardized the master cycle presentation and direct Labs deep link. Updated both page caches and permanent project instructions. No inventory, invoice or dose changes.

## 2026-11-20 — Client portal layout and script repair
- Removed inadvertently embedded script markup from a source comment, restored service-worker registration in its intended script block and fixed mobile compound detail labels/text wrapping. Files: msalenti/index.html, msalenti/sw.js. No treatment data, payments or stock changed.


## 2026-11-20 — Client protocol master-source note alignment
- Corrected one portal's active-cycle overview to show the exact recorded reconstitution, dose, draw and schedule from Master Dosing / Master Cycles; introduced its missing scoped service worker and manifest. Paths: `msalenti/index.html`, `msalenti/sw.js`, `msalenti/manifest.json`. Existing paid invoice, calculator and schedule values unchanged; no sales or stock writes. Source comparison done; production iPhone verification remains.

Dates use America/Denver. Recovered entries describe repository evidence, not work performed by the memory-setup session. This is a selected history, not an exhaustive reconstruction.

## 2026-11-20 — Promo video on home page and intake
- Added the BioLinked promo video (no autoplay, controls, poster) after the home hero and on both intake entry points above the form content. Shared styling in promo-embed.css.

## 2026-11-19 — Epithalon / Pinealon 20-day cycles (rgreen + masters)
- rgreen Deep Reset: Pinealon now 2 mL BAC, 1 mg / 20u, 20 days (2 vials); Epithalon and Pinealon labelled 20-day cycles. Prices, quote ($289.99) and card link unchanged. Master Dosing and Master Cycles sheets updated; rule recorded in AGENTS.md. Other client pages unchanged. No ledger or inventory changes.

## 2026-11-19 — 3% card fee on open Stripe card links
- vbernal-quintana: the "Pay remaining balance" card link moved from $220.98 to $227.61 (3% fee) with an "includes 3% card fee" note; invoice totals and the other payment methods are unchanged. rhurst's only card link is for an already-paid order and was left as is. Rule recorded in AGENTS.md.

## 2026-11-19 — rgreen: Sleep Stack added to the HGH quote and the protocol
- Added the Deep Reset sleep cycle (Epithalon 50 mg and Pinealon 10 mg only, doses from the master cycles/dosing sheets) to the protocol, and added both to the open HGH quote: $289.99 total. Card payments carry a 3% fee through a new payment link; Venmo, Cash App and Zelle stay at the quote total. Evidence: PR on branch rgreen-sleep-stack-quote.

## 2026-11-18 — Sitewide: Home Screen apps keep the newest saved schedule
- Client pages sync their schedule, nutrition and calculator by page address (slug) with no key, so a Home Screen app on any client page already loads that client's saved plan on first open. The gap: an edit saved on the phone but not yet sent (offline, or the app closed first) was overwritten by the older cloud copy on the next open. Each of the 148 slug-synced client pages now remembers, on the device, which kinds have an unsent edit and pushes that edit on the next open instead of overwriting it (cloud still wins when nothing is unsent, and on a version conflict). The 154 standard client service workers now fetch HTML with cache: no-store (network first) and their cache names end -nostore1. The manifest start_url is unchanged: a static manifest is public, so a key can never go in it. mpauldino is the only member with a key (see the mpauldino entries above). No compounds, doses, invoices or ledger rows changed.

## 2026-11-18 — mpauldino: connect link keeps the key so Add to Home Screen connects the app
- In a normal browser tab the ?k= key now stays on the address (the installed app still wipes it), so choosing Add to Home Screen from that page gives an app that opens already connected. Prompt wording changed from "personal link" to "connect link". The key was delivered by hand when the pilot member was set up on 2026-10-08 (single row in app_private.member, no email/SMS/admin flow, no sign-in flow on client pages). mpauldino sw cache -key1. No compounds, doses or ledger changed.

## 2026-11-18 — mpauldino home-screen app kept resetting to the page default schedule
- Cause: the schedule syncs through a member key that arrives once as ?k= and is saved in the browser's localStorage. An iPhone Home Screen app has its own storage, so it opens with no key, reads nothing from the server, shows the page default schedule, and keeps edits on that device only. The "saved on this device only" notice was switched off on this page, so nothing said so. Server row (v69, last written 2026-11-12) held the real schedule; backup in /workspace/backups/mpauldino-state/.
- Fix (mpauldino/index.html, mpauldino/sw.js): the app now says when it is not linked and lets the member paste their personal link to link it; a keyed browser tab has a "Copy my link" helper; an edit that was saved locally but never reached the server is pushed on next open instead of being overwritten by the older server copy; the service worker fetches HTML with cache: no-store (network first). No compounds, doses, ledger or database rows changed.

## 2026-11-18 — Invoice supply durations
- Show the owner-confirmed supply duration above each cycle name on the invoice card and detail view. Two quotes show “12-month supply” and three show “8-week cycle.” See the source diff in `lprice/index.html` and the check record in PROJECT_STATUS.md.

## 2026-11-18 — Rocky Holm (rholm) client portal
- Added rholm from the elarrea-castro shell (mpauldino layout), Cycle 1 only: Retatrutide 60 mg (3 mL, 0.5 mg start, 3u, Mon + Thu AM, titrate) and Cagrilintide 10 mg (2 mL, 500 mcg, 10u, Monday AM, titrate), per Master Dosing and the elarrea-castro precedent. Unpaid quote $159.98 (Reta $100, Cagrilintide $40, BAC Water 30 mL $9.99, shipping $9.99). No intake on file, so no Health Profile, and the nutrition calculator keeps the neutral defaults. Page uses rholm-only copies of compound-library.js and protocol-copy.js without the word "prescription". No ledger, inventory or sales write.
- Update 2026-11-18: owner is hand-delivering, so the $9.99 shipping line is replaced by a $0 "Hand-delivered" line. Quote is now $149.99 (Reta 60 $100 + Cagrilintide $40 + BAC Water 30 mL $9.99). rholm sw cache bumped.
- Update 2026-11-18: owner switched Retatrutide 60 mg x1 to Retatrutide 30 mg x2 (Master Dosing Reta 30: 3 mL, 0.5 mg start, 5u, Mon + Thu AM, $50). Quote stays $149.99 (Reta 30 x2 $100 + Cagrilintide $40 + BAC Water 30 mL $9.99; 8 mL recon, hand-delivered $0). rholm sw cache bumped.

## 2026-11-17 — Luke Price (lprice) client portal
- Added lprice from the elarrea-castro shell: Cycle 1 Holy Trinity (testosterone x5 vials @ $120 as on rgreen, retatrutide 30 mg x4 vials with 2 mg Mondays as on cmyers, HGH 40 IU x13 vials 2 IU Mon–Fri AM fasted as on mhartman) plus optional Recovery & Healing and Cognitive cycles. Unpaid quote $1,704.95. Health Profile has no phone or email. Page uses lprice-only copies of protocol-copy.js and compound-library.js with no 'prescri' wording. Holy Trinity added to the builder catalog and Master Cycles sheet. Ledger and inventory untouched.

## 2026-11-15 — Texts OK checkbox actually saves on phone
- Owner: the Texts OK checkbox on /admin-customers.html did not stay checked. The box was disabled (with no explanation) until a cell was already saved, and taps on the "Texts OK" label on iPhone never called the save. The box is now tappable, shows "Add a cell first" when needed, and saves on the checkbox change event. No consent values were changed. No database change.

## 2026-11-13 — Private Customers page (contacts + text consent)
- Owner: a back-end customer profile to add cells (email optional) so reorder/promo texts can be launched later (Twilio not set up; nothing sent). New /admin-customers.html (noindex, linked from the Admin Hub): Supabase email+password sign-in, admin allowlist in app_private.bl_admins. Lists all pl_clients with search and filters, inline cell/email/slug edit (cell normalised to E.164 +1), Texts-OK checkbox (sets sms_consent, method 'verbal', time now), opt-out, protocol-page link (saved or suggested from the slug list), lifetime spend and last order from pl_sales, and Add client.
- DB (tools/supabase/04_customers_admin.sql, additive): pl_clients gains sms_consent, sms_consent_at, sms_consent_method, sms_opted_out, portal_slug. phone/email/consent columns are no longer readable or writable with the anon key (column-level grants); the page reaches them only through admin_* SECURITY DEFINER RPCs that require a confirmed allowlisted login.
- P&L (profit-loss.html, profit-loss-legacy.html) now asks pl_clients for explicit public columns and no longer edits client email/phone; it points to the Customers page instead. Ledger and inventory untouched.

## 2026-11-13 — Every compound explanation brought to full standard
- Owner: bring the remaining /protocol-copy.js entries up to the PR #196 standard. The other 36 definitions (Cortagen, Cartalax, KLOW, GLOW, Wolverine, CJC/Ipamorelin, Tesamorelin, Semax, Selank, SS-31, PT-141, etc.) are now 2–3 plain-English sentences: what it is, what it is used/studied for, and how strong the evidence is. No doses. Same keys, regexes, labels, roles and groups. All 58 entries now meet the standard.
- Scan: every compound name in every client page's schedule seed and calculator lists (144 pages), BL_DOSING, and the saved schedules (read-only SELECTs on public and app_private member_state) resolves to an entry. Only unmatched names are deleted test rows (ZZTestPeptide, Test Draw, demo). No page, seed, storage key or client data touched; pages pick up the shared file through its 10-minute cache.

## 2026-11-12 — Full "What this compound is" explanations (mpauldino and all schedule pages)
- Owner: mpauldino's schedule showed one-word explanations (Vilon said only "Bioregulator"). Shared /protocol-copy.js now has a Vilon entry and 2–3 sentence plain-English definitions (what it is + what it is used/studied for, no doses) for every compound on mpauldino's seed and saved schedule: Testosterone/TRT, Tirzepatide, HGH, BPC-157, Dihexa, HCG, DSIP, KPV, Ipamorelin, MOTS-c, 5-Amino-1MQ, Melanotan, Retatrutide, Vesugen, Epitalon, Pinealon, Vilon, AHK-Cu, NAD+, Glutathione, SLU-PP-332, Mazdutide. Same keys, roles and groups. mpauldino loads protocol-copy.js?v=2 and its cache is -explain1. No dose, schedule, seed, storage-key or client-data change. Saved schedule read read-only only.

## 2026-11-12 — Tesamorelin Mon–Fri on creidle, dholm, dianamaes
- Owner: "Tesa should always be M-F." Tesamorelin moved from daily to Mon–Fri on creidle, dholm (both vials) and dianamaes: protocol cards, schedule defaults and notes. Same dose, draw and time of day. Saved-schedule keys unchanged; page caches bumped (-tesamf1). Standing rule recorded in PROJECT_STATUS.md.

## 2026-11-12 — Elvira Larrea Castro: Tesamorelin Mon–Fri
- Owner (per prescriber): Tesamorelin is Monday–Friday, not daily. elarrea-castro card, calculator list, schedule default and cycle explainer now say Mon–Fri AM, 1 mg (10u). Master Dosing and Master Cycles sheets updated the same way. Quote unchanged (sheet still says 2 vials, $279.98). Schedule storage key and protocol revision deliberately NOT bumped, so the owner's own saved edit on her schedule is kept. Cache elarrea-castro-tesamf-v3-20261112. No other client page touched.

## 2026-11-12 — Elvira Larrea Castro: NAD+ removed
- Owner request ("Remove NAD"): NAD+ 1000 mg is off elarrea-castro entirely (protocol card, schedule seed, calculator list, notes, cycle explainer, quote). Quote · Order 1 is now $279.98: Retatrutide $50, Tesamorelin 2 × $60, MOTS-c $50, Cagrilintide $40, BAC Water 30 mL $9.99 (12 mL recon), shipping $9.99. Schedule store bumped to gk-v2 / rev 2 so any saved copy reseeds; cache elarrea-castro-nonad-v2-20261112. No ledger or inventory write.

## 2026-11-12 — New client portal: Elvira Larrea Castro (/elarrea-castro/)
- Owner request: build Elvira's protocol in the mpauldino layout, Cycle 1 Fat Loss only, plus Cagrilintide. New folder elarrea-castro/ (index.html, manifest.json, sw.js) built from the current shared-schedule portal shell (tlefree/index.html, same shell as the other 140 portals), with the bio-age include from the lab pages. Only the page data lines differ.
- Cycle 1 is the saved Fat Loss goal cycle (The Shred Protocol) from the master sheet: Retatrutide 30 mg ×1, Tesamorelin 20 mg ×2, MOTS-c 40 mg ×1, NAD+ 1000 mg ×2, plus Cagrilintide 10 mg ×1. Vial, recon, dose, draw and timing come from Master Dosing / Master Cycles; Cagrilintide has no timing on the sheet, so its Monday AM slot is copied from mdowland.
- One open Quote (not an invoice) at master sell prices plus BAC Water 30 mL $9.99 and 2-Day UPS $9.99; total $379.98. PAID 0. No ledger or inventory write. Schedule default turns on all Cycle 1 compounds (quotes do not gate it). No bloodwork, so Labs shows the standard empty state.
- Registered on /share/ and /protocols/. Root sw.js cache name ends in -elarrea1. See PROJECT_STATUS.md.

## 2026-11-12 — Add to Home Screen nudge and Easy reading card on every client portal
- Owner-approved rollout of the two mpauldino-only extras. New shared /portal-extras.css and /portal-extras.js. 140 client pages gain two tags at the end (CSS + JS); mpauldino and cpauldino, which already had both features, gain only the CSS line. No other byte of any index.html changed (byte-verified for all 142). Every touched sw.js cache name ends in -extras1.
- Nudge: the page's existing #a2hs element moves to the top of the scroller and uses mpauldino's wording and styling; it shows outside an installed app until dismissed. The dismissal uses each page's existing KP+'a2hs' key.
- Easy reading: Nutrition gets mpauldino's "Easy reading · same setting as Workout" card above the research-use note. Bigger text / High contrast apply to Nutrition and Workout. Stored only on this device under the client's own prefix (KP+'easyread'), so pages never share it and nothing syncs to the backend.
- Layout fixes in the shared CSS: on desktop the nudge clears the fixed header (was tucked 2px under it, mpauldino included); the Nutrition "numbers" row no longer pushes the page sideways at 320px (pre-existing on every page). See PROJECT_STATUS.md.

## 2026-11-12 — ejirikils and cpauldino protocol view now matches mpauldino
- Owner report: ejirikils' Protocol page did not look like mpauldino. Root cause: mpauldino draws its Protocol view with mpauldino/protocol-layout.js (inline compound cards grouped under section headings, notes in a closed "About this protocol" panel). 139 client pages draw the same card layout inline. ejirikils and cpauldino still drew the older collapsed "About This Protocol" group tiles (cgrp) because their pages carry ABOUT_GROUPS and nothing replaced the old renderer. Earlier audits only checked asset tags, overlap and errors, never the rendered structure.
- Added a shared /protocol-layout.js (mpauldino's renderer, generalized to honor each page's own group rules: name lists, "rest" and tag). ejirikils/index.html and cpauldino/index.html each gain one script tag at the end; no other byte changed. sw.js cache names end in -layout1. mpauldino was not edited.
- Checks: a rendered 142-page structural audit against mpauldino found only these two pages on the old renderer. Before/after headless Chrome comparison of both pages: Schedule, Invoice, Labs, Nutrition, Workout and More text identical; Protocol group membership identical; every card's recon, schedule, dose/draw and site equal the page's own ALL data; notes text identical. See PROJECT_STATUS.md.

## 2026-11-10 — Public pages can scroll back up on iPhone
- Removed the phone-width `overflow-x: clip` / `hidden` lock on the public document and the compositing layer on the fixed header. The header stays `position: fixed` with the existing notch offset. Shared CSS is now `bl-theme.css?v=45` and `public-gold.css?v=7`. Client protocol shells were not rewritten. Headless Chrome confirmed the document scrolls and the first heading clears the bar; it cannot reproduce the iOS gesture itself. Commit c5e81316 on origin branch cursor/ios-public-scroll-5684. Pull request creation was rejected because the GitHub identity is not a collaborator. Not merged. Not deployed. See PROJECT_STATUS.md.

## 2026-11-10 — Tayla Henry Order 2 is paid
- thenry only: Order 2 is paid at $119.98 (Retatrutide 60 mg, BAC Water 30 mL at $9.99, shipping $9.99). Paid to date is $219.98 and due is $0. Paid Order 1 and the Monday 1.4 mg / 7u / 3 mL protocol are unchanged. No ledger or inventory write. Cache thenry-order2-paid-v1-20261110. Commit bdf2e894 on branch cursor/thenry-order2-paid-9ebe. Not merged. Not deployed. See PROJECT_STATUS.md.

## 2026-11-10 — Tayla Henry open quote for Retatrutide 60 mg
- thenry only: Order 2 quote $119.98 (Retatrutide 60 mg, BAC Water 30 mL at $9.99, shipping $9.99). Paid Order 1 unchanged. Active draw is 60 mg / 3 mL / 7u / 1.4 mg Monday AM, and the unit ladder is converted so the milligram steps stay the same. Cache thenry-reta60-v1-20261110. Commit 1e7253a3 on branch cursor/thenry-reta60-quote-c79a. Not merged. Not deployed.

## 2026-11-10 — Annaleah quote is Retatrutide and KLOW only
- Replaced the open Cycle 1 quote on annaleah with Retatrutide 30 mg × 1 at $50, KLOW 80 mg × 2 at $60, BAC water 10 mL × 1 at $4.99, and 2-Day UPS at $9.99. Total $184.98. Status stays quote. Paid is 0 and due is 184.98.
- Retatrutide dosing is unchanged. KLOW is the catalog Monday / Wednesday / Friday evening dose, 4 mg, 15 units, 3 mL. Tesamorelin, MOTS-c, NAD+, KPV, and Cagrilintide are off her protocol and her page calculator list. No ledger, inventory, or other client page. Cache name is annaleah-reta-klow-v1-20261110.
- Checks: line cents, node --check, and headless Chrome at desktop and phone width in light and dark, with non-GET requests blocked. Commit a54d3883 is on origin branch cursor/annaleah-reta-klow-quote-e201. Pull request creation was rejected because the GitHub identity is not a collaborator. Not merged. Not deployed. See PROJECT_STATUS.md.

## 2026-11-09 — jsanders and kwells moved into current-layout client portals
- With the owner's approval, the two standalone legacy protocol pages became folder portals at /jsanders/ and /kwells/. Each was built from dcoone/index.html and has its own manifest.json and a scoped sw.js.
- Compounds, vial strengths, doses, draw units, BAC volumes, schedules, timing and invoice lines were copied by hand from the old pages. A script then checked each one against the old page text. Original explanations, reconstitution steps, weekly schedules, storage and monitoring notes are kept in each compound's notes and on the Notes cards.
- Neither old page stated a payment, so PAID and DUE are 0 and each invoice is a Quote.
- jsanders.html and kwells.html now redirect to the new folders. Both Share entries now point to the folder URLs. See PROJECT_STATUS.md for values that need owner review.

## 2026-11-09 — rhurst and dbejar moved to the current portal layout
- Root cause: the Nov 4 fleet migration to the master layout (pilot 98c5474 plus batches 19e9c89–8c807c8) never included rhurst or dbejar. Later sitewide passes (#136, #140, #141) only added shared scripts and styles to every page, so asset-tag checks passed while these two pages kept the older shell.
- Rebuilt both from dcoone/index.html, the current template, the same way the fleet pages were. The client data lines were carried over exactly: compounds, notes, invoices, PAID/DUE, labs, storage keys and slug. The dbejar cycle explainer keeps its own groupings, which are copied from that page's existing CYCABOUT member lists. Its schedule behavior did not change.
- sw.js for each page now uses the scoped fleet worker with a new cache name, so installed phones pick up the new layout.
- Not converted: jsanders.html and kwells.html are standalone legacy documents that the converter gate rejects (no extractable compounds or invoices). mp-gold, sample, workout-demo and the hub pages are not client protocols. See PROJECT_STATUS.md.

## 2026-11-09 — Mike McCarthy add-on is paid and on the protocol
- Marked the $219.98 Wolverine + KLOW + Cartalax quote paid on mmccarthy. Paid to date is $1,769.91 and the quoted balance is $0.00. Earlier paid orders were not rewritten. The unsold optional add-on block is off the invoice and the protocol.
- The Wolverine card is the standard 10 mg BPC-157/TB-500 vial, with the original saved 1 mg / 20 unit / 2 mL directions. KLOW 80 mg is an active Prime Stack card using the directions already on that page. Cartalax 20 mg stays 1 mg daily for a 20-day course. No ledger or stock write.
- Commit ddfd6050 is on branch cursor/mmccarthy-paid-addon-472b. Pull request creation was rejected because the GitHub identity is not a collaborator. Not merged. Not deployed. See PROJECT_STATUS.md.

## 2026-11-09 — mpauldino labs scoring expanded to earlier draws
- Scored 13 markers that had been displayed but excluded: the differential percentages and calculated average glucose from the November 2026 panel, and seven hormone, vitamin and lipid-ratio results carried over from earlier draws. Added a small Vitamins domain. Removed the now-empty earlier-results section; the not-scored section keeps only an unreported ratio and a duplicate analyte.
- Each carried-over marker names its draw date in its own note, so the mixed timepoints are transparent. One out-of-range marker is explained as the expected effect of ongoing therapy and a monitoring point while still scoring 1 under the existing rule.
- Score recomputed by the file's own tally from 95 to 94 of 100 as the scored count grew from 50 to 63. Paths: mpauldino/labs-nov2026.js, mpauldino/sw.js and tools/tests/mpauldino-labs-nov2026.mjs. No protocol, invoice, paid/due, ledger or stock change.
- Commits 8f799a46 and 489f49a3 on main. The first Pages run built the artifact but its deploy job timed out and published nothing; the second commit forced a fresh run that succeeded.
- Checks: node --check on both scripts, the labs file executed with its in-file guard passing, and the harness's pure-JavaScript assertions. The harness's headless-Chrome half could not run in this environment. Deployed and verified live byte-identical to origin. Two scoring decisions are left open for the owner; see PROJECT_STATUS.md.
- Also recorded in PROJECT_STATUS.md: two of four Pages deploys on this date failed in the hosting platform's publish step while the builds themselves succeeded.

## 2026-11-09 — mpauldino labs re-graded on functional ranges
- Re-graded the November 2026 panel scoring on one portal: 33 in-range markers promoted from the in-range helper to the optimal helper, five markers held and the two laboratory flags left as they were, per owner instruction. Score recomputed by the file's own tally from 78 to 95 of 100.
- Paths: mpauldino/labs-nov2026.js, mpauldino/sw.js and tools/tests/mpauldino-labs-nov2026.mjs. No protocol, invoice, paid/due, ledger or stock change.
- Commits 008ce1f8 and 528e4faf on main. The first Pages run built the artifact but its deploy job timed out in syncing_files and published nothing; the second commit forced a fresh run that succeeded.
- Checks: node --check on both scripts, the labs file executed with its in-file guard passing, and the harness's pure-JavaScript assertions. The harness's headless-Chrome half could not run in this environment. Deployed and verified live byte-identical to origin. See PROJECT_STATUS.md for the wording changes flagged for owner review.

## 2026-11-05 — Permanent project memory setup
- Added root AGENTS.md with mandatory session startup, dependency protection, existing design/functionality requirements, verification rules and honest publishing reports.
- Added PROJECT_STATUS.md with source-backed recovery, project structure, outstanding questions and next-session instructions.
- Added this changelog; future significant website changes must update both status and history.
- Documentation-only branch docs/project-memory-2026-11-05; no website code changes, merge into main or deployment requested. See the branch commit and draft PR for actual delivery evidence.

## 2026-11-05 — Recovered: intake and public tools
- Added full-waiver promo-code flow to both intake entry points with separate zero-paid metadata; preserved paid Stripe path and legal gate. PR #123; 0bd7f71.
- Changed paid intake to $19.99, described the $20 stack credit and added four portal preview cards. PR #120; 78b9080. This supersedes the earlier $49.99 cover.
- Recorded republish attempts for stale intake output despite Pages build success. PRs #121–122; 6a6dd65 and e50f654. Live resolution not independently verified in this setup.
- Added pay-first cover and package benefits; removed Intake from public navigation/footer; added Stack Analyzer timeout and button recovery. PRs #117–119; 34abdf3, 5929646 and 9dfe329.
- Recorded client quote/profile/billing-display and client-supplied schedule corrections in main; individual details remain in the source/commit history.
- Fixed a client free-invoice schedule initialization and isolated client service-worker cache cleanup. PR #116; 2b958d4.

## 2026-11-04 — Recovered: portal layout and shared controls
- Migrated client portals to the shared layout while retaining individual content, billing, special states and storage identity. Examples: 19157b1, 03d47e3, 13d877a and following migration commits.
- Added quote payment buttons, calculator compound-name recovery and read-only schedule expansion, followed by preservation-gated client batches. 73b90fc, 89b714c, f76e27f and batch commits.
- Added/corrected a client portal with shared Erica stylesheet reference and client-only cache cleanup. PRs #114–115; 981d821 and a9dd6f0.
- Additional client quotes, invoice status changes and protocol corrections were committed; consult history for exact data and authority. No financial or clinical action is inferred from a commit alone.

## Future entry template
### YYYY-MM-DD — Short business outcome
- Request and resulting behavior.
- Main paths and commit/PR evidence.
- Checks actually performed and any limits.
- Commit/remote branch/merge/deployment status; link PROJECT_STATUS.md for remaining work.

## 2026-11-05 — Owner workflow preferences (2026-11-06 UTC)
- Saved in AGENTS.md: include each new protocol in /share/ and confirm proposed inventory deductions with the owner first.
- Documentation-only changes saved on main; no application behavior or inventory changes. See PROJECT_STATUS.md for scope and verification limits.

## 2026-11-05 — Single-portal schedule pilot (2026-11-06 UTC)
- Added current-cycle controls, transition preview, Undo/history, foundation-only phase, unique compound count and client editing/pause/restore on the existing mmoritz/ portal.
- Personal additions and ongoing compounds persist between cycles; cycle state uses existing versioned schedule sync. Preserved billing and scoped offline caching.
- Syntax, browser smoke and model checks passed; full device regression coverage remains limited. Deployment explicitly authorized for this portal only; see PROJECT_STATUS.md for release verification and rollout limits.

## 2026-11-05 — Existing portal quote revision (2026-11-06 UTC)
- Reduced the nprince/ quote to the selected compound, one BAC water vial and shipping; retained quote status and updated the scoped cache.
- Verified line-item arithmetic. No inventory or clinical/schedule changes; release verification is separate from saved source.

## 2026-11-05 — Quote add-on (2026-11-06 UTC)
- Added requested Cagrilintide add-on to nprince/ quote. Existing protocol entry and quote-only state retained; no inventory or scheduling changes. Verified arithmetic and updated scoped cache.

## 2026-11-05 — Correct protocol to match selected quote (2026-11-06 UTC)
- Removed obsolete compounds from the nprince/ protocol and notes, corrected the selected vial strength and corresponding syringe conversion without changing the existing dose/timing, and preserved the quote.
- Verified rendered cards, data invariants, dose arithmetic and inline script syntax. No inventory movement; scoped cache refreshed.

## 2026-11-06 — Client explanations and second cycle pilot
- Extended the accepted cycle manager only to arasche/, preserving its identity and existing clinical/billing data.
- Added plain compound definitions and role-based cycle explanations across 146 current and legacy protocol pages; retained operational notes under an expandable heading. Qualified unproven research combinations and kept dosing facts separate.
- Verified per-page data preservation, all changed inline/worker syntax, standard rendering and the second pilot's model. Scoped cache updates included; no inventory or live schedule-state mutations. See PROJECT_STATUS.md for verification limits and release baseline.

## 2026-11-06 — New client quote portal
- Added mmenkveld/ with its own identity, scoped PWA/cache and storage keys, and registered it on share/.
- Used the requested two-line quote without excluded charges; unconfirmed dosing remains visibly pending. Kept quote/inventory/payment states separate and cleared inherited client data.
- Syntax, data-isolation and quote checks passed. See PROJECT_STATUS.md for missing instructions and publishing state.

## 2026-11-06 — Confirm weekday-evening schedule
- Updated CJC/IPA days/time on mmenkveld/ from pending to the owner's confirmed weekdays/evenings. Other unconfirmed dosing remains pending; billing and inventory unchanged.

## 2026-11-06 — Quote quantity reduction
- Updated mmenkveld/ to the owner's revised two-vials-per-blend quantities, preserving unit pricing, schedules and pending instructions. Quote arithmetic verified; no inventory changes. Scoped cache refreshed.

## 2026-11-06 — Complete client dosing and schedule
- Completed mmenkveld/ dosing from the owner's instructions, checked the existing CJC/IPA master guide, expanded plain-language explanations and enabled the requested schedule defaults/calculator entries.
- Verified syntax, dose arithmetic and daily schedule membership. Quote retained; inventory unchanged. Synced-state confirmation follows deployment.


## 2026-11-06 — Mobile operations presentation
- Added scoped phone cards, bottom tabs, sortable lists and touch-friendly forms to profit-loss.html using the established public typography/palette. Accounting scripts preserved exactly; no production record changes.
- Syntax and DOM interaction checks passed; visual Chromium verification remains blocked by sandbox permissions. See PROJECT_STATUS.md for limits and the ongoing protocol control audit.

## 2026-11-06 — Preserve calculator edits and schedule choices
- Audited current portal controls and applicable older layouts. Fixed calculator saved units/counts, edit/reopen persistence, invalid-capacity saves, empty schedules and recon context; preserved all per-client protocol/billing data and namespaces.
- Updated only each affected portal and its scoped cache version. Mock DOM/model checks passed across all modified pages, advanced schedule variants and both pilots. No production record writes; rendered/live verification remains incomplete. See tools/tests/protocol-controls-audit-2026-11-06.md and PROJECT_STATUS.md.

## 2026-11-06 — Align personal portal with shared client design
- Applied shared visual tokens to the existing mpauldino/ schedule without replacing its supplement-aware engine; added vitamins/supplements navigation and consistent display/app naming.
- Preserved all existing protocol, supplement, lab, billing, notes and storage data. Mock-DOM flows and syntax/data-preservation checks passed; rendered browser verification remains unavailable. See PROJECT_STATUS.md for deployment evidence and limits.

## 2026-11-06 — Reduce personal protocol text size
- Responded to phone screenshot feedback by shrinking mpauldino/ Schedule and welcome typography, supplement rows and card spacing. Clinical data and scripts unchanged; bumped only the local stylesheet/cache versions. See PROJECT_STATUS.md for verification limits.

## 2026-11-06 — Personal schedule editing pilot
- Made mpauldino/ compound rows expand to a definition and staged dose/day/timing editor with remove/restore. Master-list and manual additions use the same editor. Kept the compact styling and supplement tools.
- Preserved static client data and existing permissions/save path; added optional recon metadata without database changes. DOM/model tests, read-only save-contract validation and syntax checks passed. Rendered/live browser checks remain unverified. See PROJECT_STATUS.md and tools/tests/personal-schedule-editor-2026-11-06.md.

## 2026-11-06 — Correct personal layout and remove unlock; repair saved schedule controls
- Replaced the personal Protocol/Schedule layouts with shared card/list structures and removed its frontend unlock requirement while preserving supplement tools and backend authorization.
- Fixed default/added editing/removal on nprince/ and calculator-to-schedule context on both pages. Native Chromium flows passed, including a saved manual-entry fixture, phone/desktop light/dark layouts, and reload/removal persistence. Fixed banner interception and hidden-sheet horizontal scrolling found during browser review.
- Static clinical/billing/identity data preserved; no inventory or production state writes. See PROJECT_STATUS.md and tools/tests/schedule-controls-repair-2026-11-06.md.

## 2026-11-06 — Calculator add buttons show a result or a reason
- Add to My List, Add to my schedule, and Add compound now bring the new row or a plain-language error into view, with a toast, on every calculator protocol page. Incomplete draws and a missing weekday no longer fail silently. The install banner no longer covers the buttons. Doses, weekday overrides, invoices, and saved lists are unchanged.
- Shared script calc-feedback.js on 143 pages; 142 portal cache names updated. Browser evidence is in PROJECT_STATUS.md. One legacy phone case did not receive a headless click. Test rows written to the nprince member sync during local checks were removed or tombstoned.

## 2026-11-06 — Complete older banner mount correction
- Moved nprince/ installation help into the scroll flow and bumped its script/cache versions. The complete real-browser Schedule/Calculator regression passed again. See PROJECT_STATUS.md for evidence and limits.

## 2026-11-07 — Existing portal invoices marked paid
- Marked the current nprince and mmenkveld invoices paid in full on the static pages after the owner confirmed payment and that inventory and profit-and-loss were already recorded.
- Preserved the published line amounts, including the mmenkveld exclusion of shipping and BAC water. Left protocol, dosing, and calculator code unchanged. Refreshed only each portal's scoped cache name. No database, ledger, inventory, charge, or message action in this change.
- See PROJECT_STATUS.md for checks and publishing status. Merged in PR #127 at 5852295ae1ea7719b71339146bee147ad849449f. Pages run 42380385622 succeeded for that SHA, and a blocked-network live read of both invoice pages matched the paid state.

## 2026-11-07 — Educational Labs review on one existing portal
- Added a qualitative Labs walkthrough for the existing jdelorenzo portal from the supplied screenshot panel. Twenty-five markers are grouped, each with the source-app badge separate from an educational label. There is no overall numeric or letter score. Collection date is shown as not provided. The review date is November 7, 2026.
- Protocol, dosing, calculator, invoices, and paid state on that portal were left as already published. Other clients, inventory, and the ledger were not edited. The portal cache name was refreshed so an installed copy can pick up the page.
- Local blocked-network browser checks passed at desktop and phone size. Opened as PR #129 on cursor/joe-labs-review-c89a. Not merged in this session. See PROJECT_STATUS.md.

## 2026-11-07 — Joe Labs uses the shared score card
- Replaced the separate source-app and educational-read cards on jdelorenzo with the existing portal Labs score card, domain chips, and lean rows. The displayed tally is a provisional source-app rating, 73/100 from 24 of 25 markers. Albumin stays unscored because its badge was cropped. Protocol and the paid invoice were not changed.
- See PROJECT_STATUS.md for the score basis, checks, and pull-request state.


## 2026-11-07 — Additional quote on an existing protocol
- Added the requested separate quote to bdelorenzo/ while retaining the paid order, protocol and schedule. Updated the displayed quote balance and only that portal's cache version. No inventory or ledger action.
- Source/data-preservation, arithmetic, syntax and isolated invoice-renderer checks passed; rendered browser check was blocked by the Chromium sandbox. Saved on main in a8f72ce and 1152834. See PROJECT_STATUS.md for release status and verification limits.


## 2026-11-07 — Remember standard quote charges
- Saved the owner's recurring shipping and one-BAC-water pricing rule in AGENTS.md and applied it once to the existing additional quote on bdelorenzo/. Preserved the earlier paid order and all protocol/schedule data; no inventory or ledger changes.
- Arithmetic, isolated renderer and source-preservation checks passed. Saved to main; see PROJECT_STATUS.md for commit references and publishing limits.


## 2026-11-07 — Annaleah portal from the supplied master sheets
- Removed the earlier pending section from the jcress portal so Jamie’s page matches the published baseline. Added a separate /annaleah/ portal for Annaleah, with no surname and no copied Jamie billing, protocol history, labs, or storage identity.
- The new page transcribes the supplied Cycle 1 reference and two add-on rows, including source dose, draw, timing, and prescriber notes. The schedule is not activated. The invoice is quote pending, without prices or a paid flag. Branch cursor/jcress-cycle1-request-8977 at 9af4d3b395746e8a9764236b8d9dbb18f8491b77. The owner merged that branch as PR #131. The custom reference layout on that release was later rejected. See the layout correction.

## 2026-11-07 — Annaleah uses the same cycle cards as Jamie
- Rebuilt /annaleah/ from current main so the protocol, invoice, and navigation use the existing Jamie components. Removed the separate reference page and its extra headings. Source dose and timing stay in the cycle cards. Blank timing is not given a weekday. The quote stays unpaid and unpriced. Jamie and Paul were not edited. Branch cursor/annaleah-layout-match-8977 at 2f0407f8cb0a26de765b82fa6c01c2f3a14251de. The owner merged that branch as PR #132.

## 2026-11-07 — Annaleah invoice drops the repeated item list
- Removed the compound-and-shipping paragraph under the cycle heading on Annaleah’s invoice card and in the payment sheet. The heading, quote badge, priced rows, $434.96 total, and Pay now stay. Future new-client invoices should not repeat that list. Existing client pages were not edited.

## 2026-11-07 — Annaleah invoice drops the extra quote summary
- Removed only the standalone Quoted summary card above Annaleah’s detailed invoice. Line prices, the $434.96 total, Pay now, and the payment sheet stay. A note for future new-client invoices is in AGENTS.md. Existing client pages were not edited.

## 2026-11-07 — Annaleah quote has sell prices and expanded cards
- Filled the six Cycle 1 cards with the shared educational descriptions and the supplied dose and timing. Replaced the unpriced quote with sell prices, three charged BAC vials, and 2-Day UPS shipping. Total $434.96, still unpaid. Pay now uses the existing payment handoff. Jamie’s free BAC and paid history were not copied. See PROJECT_STATUS.md.

## 2026-11-07 — Complete quoted compound Protocol descriptions
- Corrected the invoice-only bdelorenzo/ addition by adding both quoted copper-peptide Protocol cards, descriptions and the owner's supplied recon/draw. Preserved the earlier active protocol and quote total. No active schedule or inventory change.
- Saved a permanent completeness rule in AGENTS.md. Instruction applicability/timing clarification is pending; no vial strength or converted dose was invented. Renderer, syntax and source-preservation checks passed. See PROJECT_STATUS.md for limits and publishing state.

## 2026-11-08 — Mike McCarthy optional KLOW price
- Changed the still-offered Prime Stack KLOW add-on from 2 vials at $40 ($80) to 2 vials at $60 ($120). The optional subtotal is $369.97 and the with-all-add-ons figure is $1,754.91. The paid $1,384.94 order, the $219.98 quote, and the dose were not changed.

## 2026-11-08 — Mike McCarthy add-on quote
- Added one unpaid quote on mmccarthy for standard Wolverine (BPC-157 / TB-500 10 mg) × 2 at $30, KLOW 80 mg × 2 at $60, Cartalax 20 mg × 1 at $25, one 10 mL BAC bottle at $4.99, and 2-Day UPS at $9.99. Total $219.98. Paid orders stay as written. The current protocol title dropped the “2.0” and still shows 20 mg, 1 mg, 10 units, and 2 mL. The description text was not edited. See PROJECT_STATUS.md.

## 2026-11-08 — Vial labels filled where the catalog had one size
- Added a vial size to protocol and invoice labels that had none, only when the catalog lists one size for that exact product and the same client’s page does not already record a different size. Doses, recon, timing, prices, and paid history were not changed.
- Matt Hartman’s 10 mg Wolverine, known 30 mL BAC lines, known 60 mg tirzepatide, and historical 10 mg Tesamorelin were left as recorded. Jamie Cress’s unsized Wolverine line now matches the Wolverine 2.0 · 20 mg already on his page.
- Compounds with more than one catalog size, oral capsules, standalone BPC-157 or TB-500, plain Ipamorelin, and unspecified Melanotan stay unlabeled. The remaining list is in PROJECT_STATUS.md.

## 2026-11-08 — Plan dates removed from every portal
- Removed start, end, save, cancel, clear, and Plan dates from the shared portal controls and from the remaining client protocol pages, including the older tracker and calendar pages. Remove and restore remain on the device. A previously saved start or end date no longer hides a compound. A calendar file is created only when that device already has a saved start date. No start date was invented.
- Schedule rows expand again because the control is inside the detail panel. If removal unmounts the row, the schedule keeps a restore button. Add to My List stays in the calculator store.
- Same-client records were copied onto invoice labels that were missing a vial strength, including Becky’s Order 2 BAC water at 10 mL. The $4.99 amount, paid totals, doses, and earlier orders were not changed. Compounds with no same-client strength stay unlabeled. The short list is in PROJECT_STATUS.md.
- Augustus Rasche’s Monday schedule and protocol card were checked on a computer and a phone. All 149 portal pages were rechecked at desktop and phone width with the network guard. The shared script is version 2. Not merged and not deployed.

## 2026-11-08 — Three latest add-on invoices marked paid
- Matt Hartman’s KLOW + Wolverine add-on, Ameris Hartman’s Retatrutide add-on, and Becky Delorenzo’s Order 2 are marked paid on the static pages. Earlier orders, line amounts, and clinical directions were not changed. Inventory and the ledger were not written from this change. Becky’s Order 2 labels now use the confirmed GHK-Cu 50 mg and AHK-Cu 100 mg strengths.

## 2026-11-08 — Current labs replaced on one portal
- Replaced the current bloodwork summary on mpauldino with the supplied Nov 2026 panel. The page uses the existing score card, domain chips, and tap-to-read rows. The score is the documented 4 / 3 / 1 custom wellness tally, labeled as not a diagnosis. Earlier results already stored on the page stay in a separate history section. No other client, protocol, invoice, payment, or stock data was edited.

## 2026-11-08 — Main merged into the portal plan branch
- Merged origin/main fe4939ef (PR #135, Annaleah’s source-level invoice summary removal and cache v5) into cursor/portal-plan-controls-8977 with a merge commit. Kept that Annaleah cleanup and the sitewide plan-date and invoice-summary script. No invoice amounts, paid states, or clinical text were changed in the conflict resolution.

## 2026-11-08 — Plan dates on every portal, duplicate invoice summaries removed
- Every client portal, including paid and historical invoices, now hides the repeated compound-and-price paragraph under the order heading and in the payment sheet. Order names, Paid/Quote badges, priced rows, totals, and the one-line paid/quoted balance stay. Invoice JSON is unchanged.
- Expanded protocol and schedule compounds can take a start date, an end date, and remove/restore. That choice is stored on the device for that client and cycle. It does not change the catalog, the invoice, the ledger, or inventory.
- Phone headings, program cards, and Back/Home are tightened. Gold, black, and gray stay as they are.
- See PROJECT_STATUS.md for the page count, the pages left out, the checks, and the unpublished branch.

## 2026-11-17
- Added kburr (Katrina Burr) client portal from the annaleah template: Cycle 1 Accelerated Fat Loss quote, Retatrutide 30 mg x2 @ $50, MOTS-c 40 mg x1 @ $50, BAC water 30 mL x1 @ $9.99, hand delivery with no shipping fee. Total $159.99 due, unpaid. Ledger, sales and inventory untouched. Registered in admin-customers and share lists.

## 2026-11-17
- Added eprice (Elizabeth Price) client portal from the elarrea-castro shell: three saved cycles (Sexual Health & Hormonal Balance, Longevity & Anti-Aging, Sleep & Stress) with testosterone left out (male-only), Health Profile from the intake, unpaid quotes $549.94 total (one $9.99 shipping charge). Ledger, sales and inventory untouched.


## 2026-11-18 — Existing compound shown in its requested cycle
- Corrected eprice/ Protocol grouping using the existing compound record. Instructions, year-round behavior, quote and storage ownership remain unchanged. Updated only its scoped cache version. See PROJECT_STATUS.md for checks and browser verification limits.


## 2026-11-18 — Quote matches Protocol grouping
- Consolidated the existing separate foundation quote into eprice/ anti-aging invoice, preserving all quantities, charges and the overall quote balance. No clinical, inventory or payment changes. Arithmetic, source preservation and inline syntax passed; see PROJECT_STATUS.md.


## 2026-11-18 — Explicit invoice supply label
- Made the existing eprice/ invoice supply duration visible in the product line. Pricing, quantities and instructions are unchanged. See PROJECT_STATUS.md.


## 2026-11-18 — Save proposed cycle name
- Recorded the owner's Holy Trinity name as non-prescriptive grouping metadata, with client-specific confirmation required. Existing portal and Share entry already exist; no clinical, billing or inventory files changed.


## 2026-11-18 — Sourced protocol review additions
- Added a linked provider-review page to lprice/ using the recovered master-sheet references. Saved sheet locations for future sessions. Active medication, schedule, calculator and invoice data remain unchanged; unresolved source gaps are stated in the draft. See PROJECT_STATUS.md.


## 2026-11-18 — Requested additions on the main protocol
- Completed lprice/ main-page cycles and requested cognitive substitution rather than leaving the changes only on a review page. Synchronized source-backed Protocol entries, calculator, inactive schedule defaults and unpaid quotes. Preserved existing state and corrected the retired default locally. No inventory or payment changes. Static, isolated renderer/state and native Chromium checks passed; see PROJECT_STATUS.md.


## 2026-11-18 — Add reference cycle to an existing quote
- Added the requested reference cycle to the existing vbernal-quintana/ quote and future Protocol grouping. Preserved earlier orders, active instructions and schedules; kept standard charges once. Arithmetic, preservation, syntax and isolated invoice/payment rendering passed. See PROJECT_STATUS.md for release verification limits.


## 2026-11-18 — Refresh combined-quote delivery
- Made the existing combined quote heading explicit on vbernal-quintana/ and refreshed its scoped cache after an older invoice screenshot was reported. Invoice amounts and contents unchanged; live source confirmed the requested products were together. See PROJECT_STATUS.md.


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

Added a member portal and directory entries with saved cycle options, stock-checked quotes, pickup or shipping and inline checkout. Both scoped and root caches refreshed. Mobile-width and desktop-width checkout checked with mocks. See [PR #278](https://github.com/micahp20/biolinked-site/pull/278) and PROJECT_STATUS.md for the changed paths and release checks.

## 2026-11-21 — Master portal layout correction

Restored the master client landing, expandable compound rows and tappable invoice layout on the affected portal. Updated the master layout reference in AGENTS.md and refreshed the scoped worker. The 390 px visual comparison and checkout checks passed. [PR #279](https://github.com/micahp20/biolinked-site/pull/279).

## 2026-11-21 — Additional saved review option

Added a saved clinician-review option to the portal using the master compound cards. Existing billing and schedule state are preserved. Updated the scoped service worker. Mobile and desktop checks passed. [PR #280](https://github.com/micahp20/biolinked-site/pull/280).
