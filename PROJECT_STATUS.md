## 2026-12-03 — Rocky Holm 2× Reta 60 mg quote + Tesamorelin 20 mg 3 mL (branch rholm-reta60-tesa3ml-1203)
- Request: owner (Micah) t1217u: quote Rocky two Reta 60 mg vials; Master Tesamorelin 20 mg recon 3 mL.
- Paths: `rholm/index.html`, `rholm/sw.js`, both `cart-config.json`, `bl-dosing.js`, `peptide-data.js`, Tesamorelin 20 mg client pages listed in CHANGELOG, root `sw.js`, Master Dosing row 14. create-payment-intent redeploy after merge.
- Rocky quote $214.98 (card $221.43). Paid $149.99 untouched. Cycle 2 Reta 60 mg 3 mL / 5u = 1 mg MWF. `GK_PROTOCOL_REV` 2→3.
- Flagged: jmaynes, sample, Vanessa's page, Tesamorelin 10 mg. Mixed-at-2 mL under/over-dose note in CHANGELOG.
- Checks: node --check on changed JS/sw.js and inline scripts; live 1280/390 after merge.

## 2026-12-02 — Reta 60 mg recon 3 mL (branch reta60-3ml-1202)
- Request: owner (Micah) t1213u/t1214u: Master Reta 60 mg recon 3 mL, update every sent page with 60 mg, Collin 10u Mon/Thu with default notes.
- Paths: `bl-dosing.js`, `creidle/index.html`, `dmaynes/index.html`, `mberto/index.html`, root + three client `sw.js` (`-reta3ml1202`), Master Dosing sheet row 4 (draw 2.5u + note).
- Behavior: see CHANGELOG 2026-12-02. Saved phone schedules refresh via `GK_PROTOCOL_REV` 1 to 2 on creidle and dmaynes.
- Flagged, unchanged: jcress, erica, scastellanos.
- Checks: node --check on changed JS/sw.js and inline scripts; live 1280/390 after merge.

## 2026-12-01 — Jaron Castellanos (/jcastellanos/): client-provided Selank 30 mg on protocol and schedule (branch jaron-selank-cp-20261201)
- Request: owner (Micah), add Selank 30 mg and NAD+ to Jaron's protocol and schedule as client-provided (he sourced them himself). Do not invoice, quote, cart, ledger or inventory.
- Paths: `jcastellanos/index.html`, `jcastellanos/sw.js` (cache suffix `-selankcp1201`), CHANGELOG.md, PROJECT_STATUS.md.
- Behavior: N-Acetyl Selank Amidate 30 mg added to protocol cards, calculator mine list, and schedule at Master Dosing (Untitled tab): 1 mg / 10u, 3 mL BAC, as needed. Labeled Client-provided. `GK_PROTOCOL_REV` bumped 1→2; missing seed rows are appended to an old saved schedule and switched on. Invoice and totals unchanged.
- NAD+ was already on the paid Opening Stack and already scheduled at Master standard (1000 mg vial, 50 mg / 25u, Mon / Wed / Fri AM). Not duplicated, not relabeled, doses unchanged. No other compounds or doses changed.
- Checks: node --check on jcastellanos/sw.js and all inline scripts — OK. Live 1280 / 390 verification after merge.

## 2026-12-01 — Order-form catalog: retired items, one TRT Cypionate card, Master prices (branch order-form-catalog-1201)
- Request: owner (Micah) list of items to remove, combine cypionate into one card, match prices to the Master Dosing sheet (the default), on every order form.
- Paths: `order-catalog.json`, `supabase/functions/portal-stripe-checkout/{index.ts,order-catalog.json}`, `tools/cart/build_order_catalog.py`, `bl-portal-shop.js` (v=21 on 156 client pages; `/vbernal-quintana/` and `/rterry/` page files not edited), `product-line/index.html`, root `sw.js` and each client `sw.js` cache suffix `-orderform1201`.
- Behavior: overlay (hide ids, Master prices by pl_products id, one merged TRT card) applied in the browser and in portal-stripe-checkout; vbernal-quintana exempt on both sides. Cypionate merge keeps the gmahan no-testosterone rule.
- Flagged (left as-is): items on the order form with no Master price row or no exact row: BAM15 50 mg, CJC/Ipamorelin 20 mg, HCG 500 iu, Methylene Blue 20 mg, MitoPrime 120 mg, NAD+ 1000 mg (Master Sell is blank), SLU-PP-332 1000 mcg, Tesofensine 500 mcg, BPC-157 500 mcg, Tesamorelin 10 mg (Master says retired), Test Blend Cyp/Enanthate, BAC Water 3 mL (backup size). N-Acetyl Semax Amidate 50 mg has a Master price ($60) but no catalog price, so it is not on the form.
- Checks: node --check shop JS and product-line inline scripts, deno check, local 1280/390 on /product-line/, /mjohnson/, /jckelley/, /gmahan/; full health check after merge. No ledger/inventory/pl_products writes.

## 2026-12-01 — Quote Pay now: shipping address required + order emails to client and Micah
- Request: owner (Micah), "when they hit pay now through a quote it should email me and email them just like it's on the order form", and collect their shipping address; add it to the health check.
- Found missing: (1) Venmo / Cash App / Zelle on a quote recorded + emailed on the first tap, before any payment, then opened Venmo after a network wait (iPhone can block that); (2) Nic Gillan's own-sheet quote could not be recorded at all (server 404), so no email; (3) quote emails listed one summary line per quote, not the items; (4) `portal-stripe-checkout` called undefined `resendKey`/`sendMail`, so paid Shop / store card orders sent NO email to the client or Micah; (5) Apple Pay sheet label carried the quote title (product names); (6) cart-config.json on main was stale (tgonzales paid quotes still chargeable).
- Paths: `portal-extras.js` (v=6), `applepay.js` (cart4), `supabase/functions/create-payment-intent/index.ts`, `supabase/functions/portal-stripe-checkout/index.ts`, `supabase/functions/_shared/order-email.ts`, `tools/cart/build_cart_config.py`, both `cart-config.json`, client `index.html`/`sw.js` cache bumps (`-quotesent1201`, not vbernal-quintana / rterry), root `sw.js`. Health check: `/workspace/ledger/scripts/bl_quote_pay_check.py` + `bl-healthcheck.py` area `quotepay`.
- Behavior: address + email required before any quote payment; Venmo / Cash App open natively; "I sent my <method> payment" records the order and emails the itemized order + ship-to to the client and admin@, marked pending verification. Card / Apple Pay email both on confirm with the 3% fee and total charged. Stripe stays generic ("BioLinked Solutions", no items). Prefill: this device's saved quote or Shop address (no address is ever put on a page).
- Checks: deno check on the three functions; local harness (record, probe, no-address 400, records-only quote refused for card, Stripe params have no item names); local browser 1280 / 390 on jckelley, ngillan, cgarofalo (cart of 2); node --check on JS, sw.js and every changed page's inline scripts.

## 2026-12-01 — JC Kelley 12-month quote: SS-31 and MOTS-c removed
- Request: owner, "Remove ss-31 and mots and update."
- Paths: `jckelley/index.html`, `jckelley/sw.js`, both `cart-config.json` files.
- New unpaid total $2,414.94 (BAC 5×30 mL $49.95). Paid August $910 kept.
- Checks: node --check; local and live desktop 1280 / phone 390, fresh and old saved storage; healthcheck --only jckelley. No ledger/inventory. No real charge.

## 2026-12-01 — JC Kelley 12-month quote (DRAFT PR, not merged)
- Request: owner asked for a 12-month Holy Trinity + NAD+/Glutathione + SS-31/MOTS-c quote for JC Kelley.
- Paths: `jckelley/index.html`, `jckelley/sw.js`, `cart-config.json`, `supabase/functions/create-payment-intent/cart-config.json`.
- Checks: node --check on all inline scripts and sw.js; local desktop 1280 and phone 390, fresh and old-saved storage: schedule per weekday, invoice sheet totals $2,774.93, Apple Pay slot + card + Venmo + Cash App + Zelle, no console errors, no horizontal scroll.
- Not done: merge, deploy, edge-function redeploy, ledger/inventory, live verification. Owner approval required first.
## 2026-11-30 — Blood and DNA Analyzer 2.0
- Request: owner spec for Analyzer 2.0, plus a mobile-first cleanup of the blood and DNA screens (iPhone width first).
- Paths: `bl-tools-access.html`, `assets/analyzer/` (catalog, variants, engine, page, layout), `tools/tests/analyzer-2.test.js`, `tools/tests/analyzer-layout.js`, `sw.js`, `supabase/functions/claude/index.ts`, `cheat-sheet-legacy.html` (removed the retired Netlify app link).
- Behavior: 212 markers scored 4/3/1 out of 100; Levine PhenoAge only when all nine inputs exist; DNA zip/5-column/strand/APOE fixes; no automatic compound or dose from labs or DNA; AI text escaped and sent only after consent. Phone layout is one column, stacked review cards, collapsible findings, sticky Analyze button.
- Checks: `node tools/tests/analyzer-2.test.js` 28 passed; `node tools/tests/analyzer-layout.js` phone 390 and desktop 1280 passed with no sideways scroll. Screenshots in the agent artifacts folder.
- Not in this entry: client portal pages, Vanessa, prices, Stripe product names. Claude edge function version 3 was deployed to project bfjydzealeethhcpdfxl (rate limit table `analyzer_ai_quota`, raw genotype dumps rejected). Page publish follows the GitHub Pages merge.
- 2026-11-30 follow-up: marker history comparison and multi-marker PDF lines. Browser test `tools/tests/analyzer-extract.js` passed on a synthetic Quest PDF (value 108 held for review, no auto-score).

- Follow-up PRs after #354: history and PDF lines, checked PubMed numbers, downloadable PDFs, combined clinician notes, the privacy/explanation pass, lab-photo reading, DNA citations, checked star alleles, and six more category variants with a checked plus-strand base. The privacy disclosure moved off the top of the page into a closed privacy chip. Branded PDFs embed Cormorant Garamond and Montserrat. If the explanation quota table errors, that server instance allows 8 explanations an hour in memory and then refuses, instead of allowing unlimited requests.

## 2026-11-29 — BAC 10 mL first choice, 3 mL backup only when 10 mL is out
- Request: owner (Micah) said clients ordering through the app should not see the tiny 3 mL BAC; 10 mL is first choice and 3 mL is the backup when 10 mL is out of stock.
- Paths: `bl-portal-shop.js` (in-portal Order / Shop cart), `product-line/index.html` (store catalog), `supabase/functions/portal-stripe-checkout/index.ts` (server pricing). Shop script `?v=19`; sw.js caches `-bac10first1129` on client pages except `/vbernal-quintana/` and `/rterry/`.
- Unchanged: prices, inventory counts, P/L, invoice/quote carts, `create-payment-intent`, Vanessa's and Roman Terry's page files, 30 mL BAC, payment methods (card, Apple Pay, Venmo, Cash App, Zelle).
- Checks: node --check on shop JS; unit tests in `tools/tests/bac-10ml-first.js` (including a simulated 10 mL out-of-stock catalog, no inventory writes); full health check and cache-busted live verify after merge.

## 2026-11-29 — BioLinked health-check fixes (Index duplicate, Cheat Sheet wording, © 2026, small UI)
- Request: owner (Micah) asked for a health check on biolinkedsolutions.com, then approved "Fix all of them". Health check found: Index 118 entries / 112 unique (5-Amino-1MQ ×3), /cheat-sheet redirecting to /index/ with homepage promising a separate Cheat Sheet, © 2025 footers, and small layout issues.
- Paths: `index/index.html` (mergeCheatSheet dedupe guard), `index.html` (removed duplicate .home-skip + dead CSS, "Cheat Sheet" card retitled "Reference Figures" pointing to /index/, step 2 link /cheat-sheet → /index/), `peptide-tracker.html`, `bl-tools-access.html`, `biomarker-landing.html`, `nav.js`, `profit-loss.html` (© 2025 → © 2026), `stacks-blends.html` (right padding + fade mask on .dir-grp-wrap / .filter-row / mobile filter rows), `public-gold.css` (≤600px nav logo shrinks/ellipsizes so the theme button cannot clip off), `sw.js` (root cache …-cartcard1128-health1129), `public-gold.css?v=7→8` and `public-consistency.css?v=1→2` in edited pages.
- Checks: dedupe simulation against real data (base 107 cards + 11 appended = 118 old; new 117, Energy/NAD+ 4→3, unique stays 112, only the appended 5-Amino-1MQ 1mg card removed, other 10 appended cards kept); node --check on nav.js + sw.js; inline-script syntax check on all 7 edited HTML files — all OK.
- Deliberately unchanged: GHK-Cu, MOTS-c, Thymalin, Thymagen cross-listings (documented as deliberate in code); Wolverine 2.0 vs BPC/TB-500 blend and Semaglutide vs Semaglutide 5mg (Bronze 1) (genuinely distinct); cheat-sheet.html redirect (kept — ~119 client pages link to /cheat-sheet); *-legacy.html © 2025 files; "April 2025" sample report data in biomarker-landing.html; no cart/Stripe/payment code, prices, or medical claims touched.
- Status: PR #335 (branch healthcheck-1129, commit eff89ea6) squash-merged to main as f1139c56 on 2026-11-29. Live verification after merge (cache-busted fetches, 2026-11-29 ~19:20 UTC): homepage step 2 now reads "Open any compound card in the Peptide Index for its reference figures…", Tracker footer shows © 2026 live, /cheat-sheet still redirects to the Index ("The Cheat Sheet is now the Index"). /index/ count could not be re-verified by text fetch (JS-rendered page shows "0 results" in a static fetch, same as before the fix); the dedupe was verified by simulation against the real data (118 → 117, Energy/NAD+ 4 → 3, unique 112) and the merged diff. No remaining work on these four issues.

## 2026-11-28 — Jason Renewal Year (Cycle 2 on /jestrada/)
- Request: owner said to add the 12-month protocol like Chris Myers' to Jason, minus TRT (Jason has TRT from his primary).
- Paths: `jestrada/index.html`, `jestrada/sw.js`, `cart-config.json`, `supabase/functions/create-payment-intent/cart-config.json`. Build script: `/workspace/ledger/scripts/build_jestrada_renewal.py`.
- Checks: node --check (sw + inline scripts); local health check --only jestrada; live health check and cache-busted verify after merge.

## 2026-11-28 — Compound definitions (shared file)
- Edit definitions ONLY in `tools/defs/defs_part*.py`, then run `python3 tools/defs/build_definitions.py && python3 tools/defs/apply_definitions.py`, bump `protocol-copy.js?v=` and sw.js caches. New client pages should take the `short` + `role` from `assets/bl-definitions.json` instead of writing their own blurbs. Never put doses or timing in the definitions file.
- Status: built, applied to 157 pages, PR merged and deployed (see CHANGELOG 2026-11-28).

## 2026-11-28 — Todocia Armodafinil quote line
- Request: owner said to price Armodafinil the same as Elizabeth’s page (50 tablets at $1) and set the Master Dosing sell price to match.
- Paths: `tgonzales/index.html`, `tgonzales/sw.js`, `cart-config.json`. Sheet cell Untitled!I60 = $1 (cost still blank).
- Checks: node --check; 390 px invoice/cart totals; health check --only tgonzales; live verification after merge.

