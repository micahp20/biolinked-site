## 2027-01-02 — /wsonmore/: MOTS-c order paid

- Following Micah's confirmation, logged Wesley Sonmore's Dec 18, 2026 card payment ($69.98 base; site_order dbd741a6) in pl_sales 1107–1109 and deducted one MOTS-c 40 mg and one BAC Water 30 mL. Marked the invoice paid and shipped (UPS, Dec 22; delivered Dec 23). Paid $219.98, due $0.
- Removed /wsonmore/ from both cart configs and bumped its service-worker cache. Existing protocol, schedule, notes, and Cycle 1 invoice unchanged.
- Checks: inline JavaScript and service-worker syntax passed; Chromium at 1280 and 390 showed the paid and shipped invoice, no invoice Pay now, no overflow, and an unchanged schedule. WebKit could not launch on this box.

## 2026-12-31 — /quote-builder/: shareable quotes and invoices with payment

- Published with owner approval. Unlisted page (noindex, nofollow), absent from navigation and sitemaps. Share links encode a read-only quote; existing client pages and protected client pages are unchanged.
- Paths: quote-builder/index.html, applepay.js (quote-builder-only payload and message), supabase/functions/create-payment-intent/index.ts. The new quote-builder payment path recalculates totals from validated line items, with limits, and reuses existing confirmation and email handling.
- Checks: JavaScript syntax, Deno type check, mocked backend tests for pricing, limits, legacy checkout and itemized emails; Chromium desktop and phone tests for sharing, read-only view, payment buttons, Venmo/Zelle and printing. No real charge.
- This entry precedes PR, merge, GitHub Pages deployment and edge function redeployment. Remaining: publish and verify live.

## 2026-12-31 — /pblottiaux/: 12-month review page, pending prescriber plan

- New page at Micah's request, approved to go live 2026-12-31. Follows the 12-month structure (foundation, six 8-week cycles, 4-week close) with plain descriptions, prescription status and prescriber questions. No doses, prices, schedule, store or checkout until the prescriber's written plan is supplied.
- Added to the Share page. No invoice, cart config, inventory or P/L change.
- Paths: pblottiaux/index.html, pblottiaux/manifest.json, share/index.html.
- Checks: Chromium 390 and 1280 px, no page errors or overflow; Share search finds the entry. Not checked: WebKit. This entry precedes publish.

## 2026-12-30 — /kyleemiller/: quote changed to 2 vials of Retatrutide

- Micah clarified 2 vials: Retatrutide 30 mg × 2 $100 + BAC Water 10 mL × 1 $4.99 (6 mL needed) + shipping $9.99 = $114.98. Supply wording updated to about 18 weeks. Doses and timing unchanged. Still unpaid; no inventory or P/L change.
- Paths: kyleemiller/index.html, kyleemiller/sw.js, both cart-config.json copies. This entry precedes publish and the create-payment-intent redeploy.
- Published and deployed: create-payment-intent v124, pinned to commit ddd8f65. Live probes (no order, email or charge) match the repo for every quote; only this quote changed. Live page matches the repo. Real card payment not tested.

## 2026-12-30 — /kyleemiller/: Retatrutide only

- At Micah's request, the client is going with Retatrutide only. Protocol, schedule, calculator list, notes and cycle text trimmed to Retatrutide; its existing dose steps, draws, mixing and Monday timing are unchanged. Other compounds and Cycles 2–6 quotes removed (kept in git history).
- Quote: Retatrutide 30 mg × 1 $50 + BAC Water 10 mL × 2 $9.98 + shipping $9.99 = $69.97 (was six quotes, $1,499.82). Still unpaid. No inventory or P/L change.
- Paths: kyleemiller/index.html, kyleemiller/sw.js, both cart-config.json copies.
- Checks: Chromium 390 and 1280 px, no page errors or overflow; removed compounds absent from Protocol, Schedule and Invoice; Pay now opens the right amount; only this client changed in the cart config. Not checked: WebKit. This entry precedes publish and the create-payment-intent redeploy.
- Published and deployed: create-payment-intent v123, pinned to commit 71f1564. Live probes (no order, email or charge) match the repo for all 143 quotes; only this client changed. Live page matches the repo. Real card payment not tested.

## 2026-12-30 — /pblottiaux/: page removed

- Deleted the review page and its Share entry at Micah's request, the same day it was published. No invoice, cart config, inventory or P/L was involved. The page remains in git history.
- Paths: pblottiaux/ (removed), share/index.html. This entry precedes publish.

## 2026-12-30 — /pblottiaux/: new review page, pending prescriber plan

- New client page at Micah's request, approved to go live 2026-12-30. Lists the ten Master Cycles groupings with plain descriptions, prescription status and prescriber questions. No doses, prices, schedule, store or checkout until a prescriber's written plan is supplied. Women-only Kisspeptin row left off.
- Added to the Share page. No invoice, cart config, inventory or P/L change.
- Paths: pblottiaux/index.html, pblottiaux/manifest.json, share/index.html.
- Checks: Chromium 390 and 1280 px, no page errors or overflow; all ten cycles render; Share search finds the entry. Not checked: WebKit. This entry precedes publish.

## 2026-12-30 — /dholm/: Order 6 changed back to unpaid (Micah: never paid)

- Micah said Order 6 was never paid, correcting the 12/27 paid entry. Status paid → due, delivered 12/27 kept, line items and total unchanged ($264.98). PAID 3089.98 → 2825.00; DUE 2499.82 → 2764.80. Schedule and protocol unchanged.
- P/L rows from 12/27 (tag DHOLM-ORDER6-PAID-PULL-20261227) and inventory were not changed; P/L correction needs Micah's OK. Inventory stays down because the order was delivered.
- Paths: dholm/index.html, dholm/sw.js, both cart-config.json copies.
- Checks: paid and due sums match the invoices; Chromium 390 and 1280 px with no page errors or overflow; Pay now opens the right quote and amount. This entry precedes publish and the create-payment-intent redeploy.
- Published and deployed: create-payment-intent v122, pinned to commit cc2eb74. Live probes (no order, email or charge) match the repo for every quote; only Order 6 was added. Live page matches the repo. Real card payment not tested.

## 2026-12-30 — /dholm/: HGH changed to 40 IU × 23 on the open 12-month quote

- At Micah's request, replaced HGH 24 IU × 22 with HGH 40 IU × 23 at the Master Dosing sell price. Protocol, schedule and calculator now use 3 mL BAC water, 2 IU = 15u, Mon–Fri AM (sheet values). BAC water goes from 16 to 17 × 10 mL so every vial can be mixed. Both Tesamorelin entries stay, as Micah asked. Paid history unchanged.
- Quantity note: 23 × 40 IU at 2 IU Mon–Fri is about 92 weeks of supply; 13 vials cover 52 weeks. Quantity is as Micah stated.
- Schedule storage key, protocol revision and cloud schedule revision bumped so devices holding the 24 IU version switch over.
- Paths: dholm/index.html, dholm/sw.js, both cart-config.json copies.
- Checks: invoice lines sum to the total; Chromium 390 and 1280 px with no page errors or overflow; mocked checkout sends the right quote and amount; cart config check and service-worker syntax passed. Not checked: WebKit. This entry precedes the main-branch publish and the create-payment-intent redeploy (pinned to the published commit, as in v120).
- Published and deployed: create-payment-intent v121, pinned to commit 13c2928. Live probes with no order, email or charge: all 147 quotes match the repo and only this quote changed. Live page and cart config match the repo. Real card / Apple Pay payment not tested.

## 2026-12-30 — /dholm/: match the master 12-month page and add its quote

- Micah asked for this portal to match the 12-month protocol and for invoicing to be updated. Draft aligns the nine compounds with /twelve-month/ (testosterone and NAD+ dose, draw and days corrected; three extras copied from the source page removed) and adds one unpaid 12-month quote at Master Dosing sell prices. Paid history unchanged.
- Paths: dholm/index.html, dholm/sw.js, both cart-config.json copies. Branch claude/dholm-12mo-match, based on 3215679.
- Checks: rendered in Chromium at 390 px with no page errors or overflow; invoice lines sum to the total; service worker syntax passed. Not checked: desktop, WebKit, live checkout.
- Micah then asked that the client's own earlier schedule items stay because they are still being taken. Eleven items active before the copy and not covered by the plan were restored exactly as before; where a compound is in both, the 12-month version is used. Schedule storage key and revision bumped so devices that loaded the copied schedule pick them up.
- Micah confirmed Master Dosing sheet prices. Checkout tested with mocked services: card and Apple Pay amounts, quote id and the server pricing rule agree. Live payment function not tested.
- State: owner approved publishing 2026-12-30. This entry precedes the main-branch publish. Remaining after publish: redeploy create-payment-intent (card / Apple Pay return unknown_quote until then), live-verify checkout, run the health check. Open: two Tesamorelin vial entries are both active, as before the copy.
- Deployed after publish: create-payment-intent v120 (verify_jwt off, as before). Live probes with no order, email or charge: all 147 quotes return the repo total, and only this quote changed. Real card / Apple Pay payment not tested.
- Deployment note: v120's index.ts is a one-line import of the repo function pinned to commit 38d1581dd (bundled at deploy), so the deployed source looks different from the repo file. A later normal deploy of the repo files replaces it; pushing to main alone does not update it.

## 2026-12-30 — /chenry/ and /shenry/: mark confirmed orders paid

- Following Micah's confirmation of payment, recorded both completed orders in P/L and deducted inventory once. Marked only the existing invoices paid, with zero balance due; regenerated both cart configs to remove these two clients from checkout and bumped the two client service-worker caches.
- Dosing schedules, protocols, notes, and invoice line items are unchanged. No shipping claim was added and no client email was sent.
- Paths: chenry/index.html, chenry/sw.js, shenry/index.html, shenry/sw.js, cart-config.json, supabase/functions/create-payment-intent/cart-config.json.
- Checks on branch henry-paid-1230, based on 321567919: inline JavaScript and service-worker syntax passed; Chromium and WebKit at 1280 and 390 passed all 8 checks, including no invoice Pay now, no overflow, and unchanged schedules compared with the previous pages.
- Evidence and publication/deployment status: /workspace/ledger/notes/barry-paid-1230.txt. This pre-publish entry precedes commit, PR, merge, edge-function deployment, and live verification.

## 2026-12-30 — /dholm/: copied 12-month protocol, reset to Cycle 1

- At Micah's direct request, replaced Drew Holm's protocol/schedule with an exact copy of Michael Bahl's 12-month protocol: year-round foundation, Cycles 1-6, and the 4-week close, including compounds, strengths, doses, recon, draw amounts, timing, descriptions, calculator entries, and cycle explanations. Drew's identity, slug, invoices/orders, paid/due totals, labs, nutrition, and workout data were preserved; Michael's labs, invoices, orders, payment history, and personal information were not copied. Inventory, P&L, cart/checkout configuration, and balances were not changed.
- Copy decisions recorded for this replacement: tadalafil uses the source protocol/schedule entry (5 mg), not the source order-record tablet strength; Drew starts at Cycle 1 current (Weeks 1-8), with Cycles 2-6 and Close (Weeks 49-52) future, rather than inheriting the source client's completed/current progress.
- Saved-state migration: Drew's GK schedule storage moved to a new Drew-specific key at protocol revision 3, the inline schedule moved to a new Drew-specific key, pre-copy cloud schedule payloads are ignored/reset to Cycle 1 defaults and rewritten at revision 3, calculator-added compound storage was preserved, and the old 5-Amino-1MQ 5 mg switch-on migration was removed. Drew's service-worker cache was bumped.
- Paths: dholm/index.html, dholm/sw.js, PROJECT_STATUS.md, CHANGELOG.md. Local checks on 2026-12-30 against base 1f51202 on branch dholm-copy-mbahl-12mo: copied CMP/NOTES/MINE/ALL/CYCABOUT matched the source exactly; CYC reset verified; Drew INV/LABS/PAID-DUE preserved by hash/value; no source-client name remained on Drew's page; inline JavaScript and service-worker syntax passed. No local browser was available for rendered desktop/phone checks.
- This pre-publish entry precedes commit, push, merge, deployment, and live verification; those states are reported separately in the task handoff and must not be inferred from this entry.

## 2026-12-30 — Detailed owner email for paid online orders

- At Micah's direct request, updated the existing owner notification for successful card / Apple Pay orders to include client contact details, phone when known, page link, quote or cart, itemized totals, shipping address, payment method and America/Denver payment time. Recipient remains the intake-alert address, admin@biolinkedsolutions.com.
- Paths: supabase/functions/create-payment-intent/index.ts, supabase/functions/portal-stripe-checkout/index.ts, supabase/functions/_shared/order-email.ts, supabase/functions/_shared/paid-owner-email.ts.
- Branch site-owner-order-email-1230, based on ca76f7172. Deno type checks and mocked tests for quote, inline cart, hosted cart and product-line checkout passed; client receipts and manual-payment owner emails are unchanged. Tests covered retries, unpaid orders and isolated email failures.
- This pre-publish entry precedes commit, PR, merge and edge-function deployment. Deployment and live verification: /workspace/ledger/notes/barry-owner-order-email.txt.

## 2026-12-30 — /cmyers/: confirmed installment recorded

- At Micah's direct request, recorded an installment against his existing payment plan and left the remaining balance payable. Updated cmyers/index.html, cmyers/sw.js and both cart-config.json copies. Schedule, historical paid invoices and inventory unchanged.
- Local checks on 2026-12-30 against base d27a80fc6 on branch cmyers-installment-1230: inline JavaScript and service worker syntax passed; cart configuration rebuilt; Chromium and WebKit at 1280 and 390 px passed with no overflow. Local health check differed only because the payment function had not yet been redeployed.
- This pre-publish entry precedes the commit, PR, merge, edge-function deployment and live verification. Payment and post-publish results: /workspace/ledger/notes/barry-cmyers.txt.

## 2026-12-29 — /cespinoza/: new customized protocol with intake fee credit

- At Micah's direct request, added one unpaid quote, Cycle 1 · Customized: Retatrutide 30 mg ×1, Tesamorelin 20 mg ×2, MOTS-c 40 mg ×1, BPC-157 + TB-500 10 mg ×1, BAC water 10 mL ×2 and shipping. Applied a $19.99 credit for the paid intake fee. Subtotal $269.97; total $249.98; card or Apple Pay $257.48.
- Added cespinoza/index.html, cespinoza/manifest.json and cespinoza/sw.js; added the client to share/index.html and both cart-config.json copies. No P/L or inventory changes.
- Local checks on 2026-12-29 against base ed7995d8f on branch add-cespinoza-1229: inline JavaScript and service worker syntax passed; cart configuration rebuilt; Chromium and WebKit at 1280 and 390 px passed with no overflow.
- This pre-publish entry precedes the commit, PR, merge, edge-function deployment and live verification. Post-publish results: /workspace/ledger/notes/barry-cespinoza.txt.

## 2026-12-29 — /jmcmillan/: new Jason McMillan Fat Loss protocol

- At Micah's direct request, added one unpaid quote, Cycle 1 · Fat Loss, from the saved Fat Loss cycle using Master Dosing and prices. Total $339.98 including 30 mL BAC water and shipping; $350.18 by card or Apple Pay.
- Added jmcmillan/index.html, jmcmillan/manifest.json and jmcmillan/sw.js; added the client to share/index.html and both cart-config.json copies. No P/L or inventory changes.
- Local checks on 2026-12-29 against base 599eed708 on branch add-jmcmillan-1229: inline JavaScript and service worker syntax passed; cart configuration rebuilt; Chromium and WebKit at 1280 and 390 px passed 55 checks each, with no overflow.
- This pre-publish entry precedes the commit, PR, merge, edge-function deployment and live verification. Post-publish results: /workspace/ledger/notes/barry-jmcmillan.txt.

## 2026-12-29 — /lsantos/, /tgarofalo/, /jdauper/: confirmed orders marked paid

- Micah confirmed payment on 12/29 and asked to update inventory and P/L. Marked the confirmed invoices paid; no amount is due on these three invoices.
- Updated the three client pages and their service-worker caches; removed the paid clients from both cart-config.json copies. /lsantos/ and /tgarofalo/ schedules unchanged. /jdauper/ Cycle 3 is now on the schedule, including saved schedules; historical paid cycles are preserved.
- Local checks: inline and service-worker JavaScript syntax passed; invoice items and totals preserved; Chromium and WebKit at 1280 and 390 px passed for invoices and schedules. Saved-storage tests blocked write requests as intended.
- Prepared on branch paid-1229-orders before commit, push, edge deployment and live verification. Sales and post-publish verification are recorded in /workspace/ledger/notes/barry-paid-1229.txt.

## 2026-12-29 — /creed/: new two-cycle client protocol with unpaid quotes

- At Micah's direct request, added a new client protocol. Cycle 1 · Fat Loss & Muscle combines the full saved Fat Loss and Muscle Building cycles because Master Cycles has no combined cycle; Cycle 2 · Energy Stack uses the saved Energy Stack. Both quotes include BAC water by volume and standard shipping.
- Added creed/index.html, creed/manifest.json and creed/sw.js; added the client to share/index.html and both cart-config.json copies. No P/L or inventory changes.
- Local checks on 2026-12-29 against base 5f894607e on branch add-creed-1229: inline JavaScript and service worker syntax passed; cart configuration rebuilt; Chromium and WebKit at 1280 and 390 px passed 95 checks each, with no overflow.
- This pre-publish entry precedes the commit, PR, merge, edge-function deployment and live verification. Post-publish results: /workspace/ledger/notes/barry-creed.txt.

## 2026-12-29 — /shenry/: previous unpaid quotes replaced with one unpaid cycle

- At Micah's direct request, replaced the previous unpaid quotes with a single unpaid Cycle 1 · Muscle Building & Energy containing MOTS-c, CJC-1295 / Ipamorelin and KLOW, plus standard BAC water and shipping.
- Updated shenry/index.html (invoice, protocol cards, schedule, notes, calculator list and saved-schedule migration), shenry/sw.js cache, cart-config.json and supabase/functions/create-payment-intent/cart-config.json. No P/L or inventory changes.
- Local checks on 2026-12-29 against base fff5a971a on branch shenry-rebuild-1229: inline JavaScript and service worker syntax passed; cart configuration rebuilt; Chromium and WebKit at 1280 and 390 px passed functional checks with fresh light/dark and saved storage, with no overflow. Saved Chromium tests logged only requests blocked by the read-only test.
- This pre-publish entry precedes the commit, PR, merge, edge-function deployment and live verification. Post-publish results: /workspace/ledger/notes/barry-shenry.txt.

## 2026-12-29 — /jdauper/: BAC water removed from unpaid Cycle 3 quote

- Micah: "Remove BAC water". Removed the BAC water charge from Cycle 3 only; shipping remains. The unpaid quote is now $409.99; card and Apple Pay are $422.29 including the 3% fee.
- Updated jdauper/index.html, jdauper/sw.js cache, cart-config.json and supabase/functions/create-payment-intent/cart-config.json. Cycles 1–2, protocol details and schedule are unchanged. No P/L or inventory changes.
- Local checks on branch jdauper-rmbac-1229: inline JavaScript and service worker syntax passed; cart configuration rebuilt; Chromium and WebKit at 1280 and 390 px passed with no overflow.
- This pre-publish entry precedes the commit, PR, merge, edge-function deployment and live verification. Post-publish results: /workspace/ledger/notes/barry-jdauper.txt.

## 2026-12-29 — /jdauper/: new unpaid Cycle 3 Fat Loss & Recomp quote

- Micah asked for a reorder of Cycle 1 without Tesamorelin, using Retatrutide 60 mg. Added Cycle 3 with standard BAC water and shipping; previous paid invoices and the active schedule are unchanged.
- Updated jdauper/index.html (invoice, Cycle 3 protocol cards, notes, calculator list, inactive future schedule entries), jdauper/sw.js cache, cart-config.json and the create-payment-intent copy.
- Local checks: inline JS and service worker syntax passed; cart config rebuilt; Chromium and WebKit at 1280 and 390 px passed with fresh storage. Saved-storage checks passed apart from write requests deliberately blocked by the read-only test.
- Committed on branch jdauper-reorder-1229; see that branch's PR for merge status. This entry precedes edge-function deployment and live verification; post-publish results are recorded in /workspace/ledger/notes/barry-jdauper.txt.
- No P/L row and no inventory pull.

## 2026-12-28 — /tgarofalo/: shipping charge removed, unpaid quote $240.00

- Micah: "Dont charge tony for shipping remove". Removed the Shipping · 2-Day UPS $9.99 line from Tony Garofalo's Cycle 1 · TRT quote.
- Quote: TRT Cypionate 250 mg/mL · 10 mL × 2 @ $120 = $240.00, unpaid. No BAC water, no shipping charge. Total and DUE $249.99 → $240.00.
- cart-config.json tgarofalo cycle-1 ship true → false. sw.js CACHE suffixed -noship. Dosing unchanged. No P/L row and no inventory pull.

## 2026-12-28 — /lsantos/: Retatrutide 30 mg changed from client-supplied ($0) to unpaid quote $64.98

- Micah: "Update Reta 30 mg $50 add shipping and bac water".
- INV: Cycle 1 · Fat Loss, status due: Retatrutide · 30 mg x1 $50.00, BAC Water 10 mL x1 $4.99 (3 mL needed), Shipping 2-Day UPS $9.99 = $64.98. PAID 0.00, DUE 64.98.
- Removed client-supplied / no-charge wording from the invoice, Notes & Tips starting point, compound notes and cycle label. Larry's dosing and schedule unchanged (0.5 mg = 5u, Mon + Thu AM, slow step-up by feel).
- schDefault switched from the paid/free invoice gate to the standard CMP list (CMP = Larry's Retatrutide entry) so the quoted Retatrutide stays on his schedule.
- Shared quote checkout via cart config (lsantos added, 52 clients): Apple Pay / card (+3% line), Venmo (Consulting, Make private!), Zelle, no Cash App, shipping address required. sw.js cache bumped.
- No P/L row and no inventory pull (unpaid quote).
## 2026-12-28 — /tgarofalo/: new Tony Garofalo TRT protocol page, unpaid quote $249.99

- Micah asked for a protocol for Tony Garofalo: 2 bottles TRT 250 mg/mL 10 mL at $120 each, Mon/Wed/Fri, 180 mg total for the week (he first wrote 205 mg/mL, then confirmed 250). No intake found (Jotform, BioLinked Gmail).
- Compound label: TRT Cypionate 250 mg/mL · 10 mL. Dose: 180 mg/week over Mon/Wed/Fri = 60 mg (0.24 mL, 24u) per shot, AM per Master Dosing (Master default is 66.7 mg / 27u; Micah's 180 mg/week is used). Pre-mixed oil, no BAC water.
- Quote "Cycle 1 · TRT": TRT Cypionate 250 mg/mL · 10 mL × 2 @ $120 = $240.00 + Shipping 2-Day UPS $9.99 = $249.99, unpaid. Shared quote checkout (portal-extras.js?v=9). Added to share/index.html and cart config.
- No P/L row and no inventory pull.

## 2026-12-28 — /glillard/: new Gil Lillard protocol page, Recovery & Healing saved cycle, unpaid quote $179.97

- Micah asked for a protocol for healing and recovery under the saved cycles for Gil Lillard. No intake found (Jotform, BioLinked Gmail), so the standard Recovery & Healing saved cycle is used.
- Master Cycles (Recovery & Healing): BPC-157 / TB-500 10 mg x2, Cartalax 20 mg x1, KPV 10 mg x2, GHK-Cu 50 mg x1.
- Master Dosing: BPC-157 + TB-500 2 mL BAC, 1 mg (20u), Mon–Fri PM, $30; Cartalax 2 mL, 1 mg (10u), Mon–Fri PM, $25; KPV 2 mL, 1 mg (20u), Mon–Fri PM, $25; GHK-Cu 3 mL, ~1.67 mg (10u), Mon–Fri AM fasted, $25.
- Quote: $60 + $25 + $50 + $25 + BAC Water 10 mL x2 $9.98 (13 mL needed) + Shipping $9.99 = $179.97, unpaid. Shared quote checkout (portal-extras.js?v=9). Added to share/index.html and cart config (50 clients).
- Note: Master Cycles lists BPC-157 / TB-500 as 500 mcg (10u) daily PM and KPV as 500 mcg, titrate; the page follows Master Dosing, matching /swald/ Recovery & Healing.
- No P/L row and no inventory pull.

## 2026-12-27 — /dholm/: Order 6 marked paid, $264.98 (Micah confirmed)

- Micah confirmed Drew Holm Order 6 paid (hand delivery, $0 shipping): 2× 5-Amino-1MQ 5 mg ($50), 3× KLOW 80 mg ($180), 1× PT-141 10 mg ($25), 2× BAC Water 10 mL ($9.98) = $264.98.
- Invoice: Order 6 status quote → paid, label "✔ Paid · Order 6 · 5-Amino-1MQ 5 mg + KLOW + PT-141", delivered/paid 12/27. PAID 2825 → 3089.98; DUE 264.98 → 0.0.
- Notes & Tips Order 6 entry updated from quote wording to paid. Schedule unchanged: 5-Amino-1MQ 5 mg stays on (Mon/Wed/Fri AM fasted); KLOW and PT-141 from this order stay as they were (notes say they are not added). GK_PROTOCOL_REV unchanged.
- sw.js CACHE suffixed -ord6paid-1227. cart-config.json and the create-payment-intent copy drop dholm (nothing due).
- P/L: pl_sales 1074–1077 tagged DHOLM-ORDER6-PAID-PULL-20261227. Inventory: KLOW 80 mg 8 → 5, PT-141 10 mg 13 → 12, BAC Water 10 mL 97 → 95. 5-Amino-1MQ 5 mg is retired (inventory_id null), sale logged only, no stock pull.

## 2026-12-27 — /mpauldino/: HGH is the 40 IU vial, 2 IU (15u) daily PM before bed (Micah: "My HGH is 40iu")

- Micah corrected his HGH vial from 36 IU to 40 IU. Master Dosing (Micah 12/4): 40 IU vial + 3 mL BAC water = 13.33 IU/mL; men 2 IU = 15u.
- His active HGH (custom entry) on the saved schedule: 36 IU vial, 2 mL, 2 iu (11u), daily PM → 40 IU vial, 3 mL BAC water, 2 IU (15u), daily PM before bed.
- Page: CMP/ALL HGH card "HGH (Somatropin) · 40 IU", 15u, 3 mL BAC water; MINE HGH vial 40 IU, 3 mL BAC water, 15u; gkSeed HGH "HGH · 40 IU", 15u, 3 mL BAC water, PM.
- GK_PROTOCOL_REV 2 → 3; the one-time migration updates the active HGH on saved/synced schedules to 40 IU / 3 mL BAC water / 2 IU / 15u / PM / daily, and sets the inactive built-in HGH draw to 15u. sw.js CACHE suffixed -hgh40iu-1227.
- BPC-157 injectable (1 mg, 20u, Mon–Fri PM) unchanged. No other pages, P/L, inventory or cart-config changed.

## 2026-12-27 — /mpauldino/: BPC-157 injectable Mon–Fri PM before bed, HGH moved to PM before bed (Micah)

- Micah: "move bpc157 m-f PM bed 1mg and move hgh to pm bed".
- BPC-157 · Injectable: 1 mg (20u), PM, Nightly (daily) → 1 mg (20u), PM before bed, Mon–Fri. His saved schedule had it off; it is now back on the schedule.
- HGH: his active HGH (36 IU vial, 2 iu, 11u, Daily) moved from AM to PM before bed; dose, draw and days unchanged. Seed HGH · Somatropin block AM → PM.
- CMP/ALL cards, Notes & Tips (timing note and "How The Stack Is Built") and the About timing line updated to match.
- GK_PROTOCOL_REV 1 → 2 with a one-time migration so the saved/synced schedule adopts the change; protocolRev is now saved with the schedule. sw.js CACHE suffixed -bpc-hgh-pm-1227.
- No other pages, P/L, inventory or cart-config changed.

## 2026-12-27 — /shenry/: new Stephanie Henry 2-cycle protocol page, unpaid quotes $309.97 + $144.97

- Micah asked: "Build protocol for STEPHANIE Henry - cycle 1 (customized) Reta 60mg, mots 40mg, cjc/ipa, 5-amino 1mq and beauty skin cycle 2". No existing page (chenry = Chris Henry, thenry = Tayla Henry). No intake found (Jotform, BioLinked Gmail).
- Cycle 1 · Customized ($309.97): Retatrutide 60 mg × 1 $100 (3 mL BAC, Monday AM ramp 0.5 mg 2.5u wk 1–2 → 1 mg 5u wk 3 → 2 mg 10u wk 4 → 3 mg 15u wk 5 → 4 mg 20u wk 6+); MOTS-c 40 mg × 1 $50 (3 mL, ~1.67 mg 12.5u, M/W/F AM); CJC-1295 / Ipamorelin 10 mg (5/5) × 2 $90 (2 mL, 500 mcg 10u, Mon–Fri PM fasted; qty not given, 2 vials per Master Cycles Muscle Building and Misha's stack); 5-Amino-1MQ 50 mg × 1 $50 (3 mL, ~1.67 mg 10u, M/W/F AM); BAC Water 10 mL × 2 $9.98 (13 mL); Shipping $9.99.
- Cycle 2 · Skin & Beauty ($144.97), Master Cycles #10: AHK-Cu 50 mg × 2 $50 (M/W/F, 10u); GHK-Cu 50 mg × 2 $50 (Mon–Fri AM fasted, 10u); Melanotan I 10 mg × 1 $25 (Mon/Thu, 500 mcg 10u); BAC Water 10 mL × 2 $9.98 (14 mL); Shipping $9.99.
- Cycle 1 active on the weekly Schedule; Cycle 2 compounds inactive until Cycle 1 is done (Notes & Tips states the start order). Checkbox cart for both quotes; both selected = $444.95 with one shipping charge.
- Built from /mbrower/ (multi-cycle template with the saved Skin & Beauty cycle). GK_STORAGE biolinked-sched-shenry-gk-v1, sw cache shenry-protocol-v1-20261227. Added to share/index.html and cart config (50 clients).
- Unpaid quotes: no P/L row and no inventory pull.

## 2026-12-27 — /nbrown/: Retatrutide 30 mg now 2 mg (20u) Monday & Thursday AM (Micah)

- Micah: "Natalie she's going to do Monday and Thursday Reta dosage 20nits each day and make sure mots is on her schedule".
- Retatrutide 30 mg (3 mL BAC, 10 mg/mL): Monday-only ramp (0.5 mg → 4 mg) replaced with 2 mg (20u) Monday & Thursday AM, 4 mg/week; 15 doses per vial (~7.5 weeks). Updated CMP, ALL, INV item description, MINE, CYC, CYCABOUT, Notes & Tips, and gkSeed.
- MOTS-c 40 mg unchanged and active: ~1.67 mg (12.5u), Mon / Wed / Fri AM.
- GK_PROTOCOL_REV 3 → 4 (gkSeed.protocolRev 4); the page's saved-schedule migration now moves to rev 4 and sets Retatrutide to 20u Mon/Thu and keeps MOTS-c active. nbrown/sw.js cache bumped (-reta20u-1227).
- Pricing, paid status ($100 paid / $0 due), cart config, P/L and inventory unchanged.

## 2026-12-27 — /chenry/: new Chris Henry protocol page, unpaid quote $164.98

- Micah asked for a protocol for Chris Henry: MOTS-c 40 mg and Retatrutide 60 mg. No intake found (Jotform, BioLinked Gmail), so 1 vial each is assumed.
- Retatrutide 60 mg: 3 mL BAC water (20 mg/mL), Monday AM, standard ramp: weeks 1–2 0.5 mg (2.5u), week 3 1 mg (5u), week 4 2 mg (10u), week 5 3 mg (15u), week 6+ 4 mg (20u). Schedule starts at 0.5 mg (2.5u).
- MOTS-c 40 mg: 3 mL BAC water, ~1.67 mg (12.5u), Mon / Wed / Fri AM.
- Quote: Retatrutide 60 mg $100 + MOTS-c 40 mg $50 + BAC Water 10 mL $4.99 + Shipping $9.99 = $164.98, unpaid. Shared quote checkout (portal-extras.js?v=9). Added to share/index.html and cart config (49 clients).
- No P/L row and no inventory pull.

## 2026-12-27 — Tesamorelin storage note on client pages (Micah: "Yes all")

- Master standard (Dec 27, 2026): do not refrigerate Tesamorelin due to gelling; leave it in dry storage.
- Added the storage sentence to each Tesamorelin compound card and a "Tesamorelin storage" entry in Notes & Tips on 42 client pages: /ahartman/, /aquintana/, /cgutierrez/, /cirilo/, /clanman/, /cmakowiecki/, /creidle/, /dbarajas/, /dbejar/, /demery/, /dholm/, /dianamaes/, /dmaynes/, /elarrea-castro/, /jcollins/, /jcress/, /jdauper/, /jhall/, /jmaynes/, /jmyers/, /knelson/, /kwells/, /kyleemiller/, /lcanino/, /lesparza/, /losborne/, /mgeramanis/, /mhartman/, /mholm/, /mjohnson/, /mnevermann/, /msalenti/, /mwilson/, /rgreen/, /rhurst/, /sbowers/, /scastellanos/, /sderby/, /skingsford/, /slindner/, /sstarr/, /swald/.
- Also added the note to the earlier linked pages /dmaynes/protocol-1.html and /jmaynes/protocol-1.html.
- /kwells/: the Tesamorelin card's own line "Refrigerate active vial. Keep unreconstituted vials frozen." now says "Do not refrigerate Tesamorelin due to gelling; keep in dry storage." Other compounds' refrigeration lines were left as they were.
- Doses, units, days, recon, gkSeed, invoices, prices, and cart-config.json unchanged. sw.js CACHE bumped with -tesa1227.
- Skipped protected /rterry/ (Tesamorelin appears only in its compound index) and /vbernal-quintana/ (editor placeholder only). /cpauldino/ does not mention Tesamorelin.
- Not changed: pages that only mention Tesamorelin as a possible future add-on, a past order, or a removed compound (aluna, annaleah, nbrown, aburr, bdelorenzo, ejirikils), the /gmahan/ portal catalog, and the sample/workout-demo pages.

## 2026-12-27 — Paid & shipped orders: /mberto/, /nbernal/, /jcress/ (Micah confirmed)

- Marked paid & shipped (12/27), logged P/L (pl_sales 1059–1073), and pulled inventory for 3 confirmed orders (Natalie deferred pending Zoho Mail browser lookup — no Dec 24–27 site_orders row; Dec 23 Natalie Brown & Natalie Alperin orders already logged):
  - /mberto/ (Misha Roland): Cycle 1 Basic Muscle Building Stack marked paid ($259.97 via Stripe orders 44c279f9 + 9c4368e7; 2× CJC-1295/Ipamorelin 5/5 mg, 1× MOTS-c 40 mg, 1× Retatrutide 60 mg, 2× BAC 10 mL, shipping). PAID $150.00 -> $409.97, DUE $0.00; Retatrutide 60 mg activated on Schedule (GK_PROTOCOL_REV 3 -> 4, sw cache -paid1227).
  - /nbernal/ (Nate Bernal): Cycle 1 Retatrutide & MOTS-c marked paid ($164.98 via Venmo order 3a71e96d; 1× Retatrutide 60 mg, 1× MOTS-c 40 mg, 1× BAC 10 mL, shipping). PAID $0.00 -> $164.98, DUE $0.00; GK_PROTOCOL_REV 3 -> 4, sw cache nbernal-protocol-v3-20261227-paid.
  - /jcress/ (Jamie Cress): Add-On order added & marked paid ($309.99 via Venmo order 92418956; 1× MOTS-c 40 mg, 2× Tesamorelin 20 mg, 2× Cartalax 20 mg, 1× BPC-157 + TB-500 10 mg, 2× KPV 10 mg, shipping). PAID $959.99 -> $1,269.98, DUE $0.00; Tesamorelin 20 mg, Cartalax 20 mg, and BPC-157 + TB-500 10 mg added to CMP, MINE, and active Schedule (GK_PROTOCOL_REV 1 -> 2, sw cache -paid1227).
- Cart config rebuilt (48 clients; mberto and nbernal dropped). Inline scripts and sw.js pass node --check.

## 2026-12-27 — /nbernal/: Retatrutide 60 mg changed to 20u (4 mg) Monday AM (Micah confirmed)

- Retatrutide 60 mg on /nbernal/ changed from 30u (6 mg) to 20u (4 mg, 0.20 mL) Monday only AM, still continuing with no step-up. Vial now 15 doses / 15 weeks (was 10). MOTS-c 40 mg unchanged (3 mL, ~1.67 mg, 12.5u, Mon / Wed / Fri AM). Pricing and cart unchanged at $164.98.
- Paths: nbernal/index.html (CMP, ALL, INV line, MINE, CYC, CYCABOUT, NOTES, gkSeed dose 4.0 / draw 20u; GK_PROTOCOL_REV 2 -> 3), nbernal/sw.js (cache nbernal-protocol-v2-20261227-reta20u).
- Checks: no remaining Retatrutide 30u / 6 mg / 10 weeks / 10 doses text; the only "30 units" left is the shared calculator's 0.3 mL syringe option. Inline scripts and sw.js pass node --check.

## 2026-12-27 — /nbernal/: new Nate Bernal protocol, one unpaid quote $164.98 (Micah: "Build proptocl for Nate Bernal...")

- New client page /nbernal/ built from /kmiller/ on origin/main (shared checkout portal-extras.js?v=9), reset to the unpaid-quote state. No intake or earlier record found for Nate Bernal.
- Protocol: Retatrutide 60 mg, 3 mL BAC, 6 mg (30u), Monday only AM, continuing with no step-up (already on Reta); MOTS-c 40 mg, 3 mL BAC, ~1.67 mg (12.5u), Mon / Wed / Fri AM (Master Dosing).
- Quote: Retatrutide 60 mg x 1 $100 + MOTS-c 40 mg x 1 $50 + BAC Water 10 mL $4.99 (6 mL needed) + Shipping $9.99 = $164.98. Quantity not given, so 1 vial each. Unpaid quote only: no P/L row, no inventory pull.
- Paths: nbernal/index.html, nbernal/manifest.json, nbernal/sw.js (cache nbernal-protocol-v1-20261227), share/index.html (CLIENTS), cart-config.json + supabase/functions/create-payment-intent/cart-config.json (nbernal cycle-1 merch 15000, bac true, ship true).
- Checks before publish: inline scripts + sw.js pass node --check; local Chromium + WebKit at 1280/390 show no overflow; Monday shows Reta 30u + MOTS-c 12.5u, Wed/Fri MOTS-c only; invoice and checkout $164.98 with card, 3% line once, Venmo (Consulting, Make private!), Zelle, no Cash App.

## 2026-12-25 — /sbahl/: $400 payment on 12-Month Protocol (Micah: "Stephen Bahl made a $400 payment")

- Micah reported Stephen Bahl made a $400 payment (12/25). 12-Month Protocol invoice gains line "Payment · paid 12/25" (-$400.00) after "Month 1 payment" (-$200.00). Invoice total/balance $2,200.00 -> $1,800.00; summary now "52 weeks · 9 compounds · 52 vials · $600 paid · $1,800 balance"; status stays Quoted (due). PAID $400.00 -> $800.00, DUE $2,200.00 -> $1,800.00.
- Paths: sbahl/index.html (INV, PAID/DUE), sbahl/sw.js (cache -pay400-1225), cart-config.json + supabase/functions/create-payment-intent/cart-config.json (sbahl 12-month-protocol merch 220000 -> 180000). Schedule, doses and compounds unchanged.

## 2026-12-24 — /ttomlinson/: labs review shows TRT 75 mg (30u) Mon / Wed / Fri

- Follow-up to #508. ttomlinson/labs-dec2026.js still told Thomas "Your lower TRT dose: 50 mg (20 units) on Mondays and Thursdays"; now "Your TRT dose: 75 mg (30 units) on Mondays, Wednesdays and Fridays". The dated Dec 15 summary keeps its history and gains "Update Dec 24, 2026: the testosterone dose is now 75 mg (30 units) on Mondays, Wednesdays and Fridays".
- labs-dec2026.js?v=3 -> v=4 (index.html + sw.js); sw cache -labstrt1224. No dose, price, invoice or schedule-data change.

## 2026-12-24 — /ttomlinson/: TRT back to 30u (75 mg) Mon / Wed / Fri AM

- Micah: "Update Thomas 30units m/w/f". Testosterone Cypionate 250 mg/mL · 10 mL now 30u (0.30 mL / 75 mg) Mon / Wed / Fri AM (225 mg/week); was 20u (50 mg) Mon / Thu.
- Paths: ttomlinson/index.html (CMP + ALL card, protocol notes, Note 05, MINE, CYC, CYCABOUT timingReference, gkSeed dose 75 / draw 30u / days [1,3,5]; GK_PROTOCOL_REV 3 -> 4), ttomlinson/sw.js (cache -trt30u1224). Invoices, cart config, P/L and inventory unchanged; other compounds unchanged.

## 2026-12-24 — mmccarthy: Adamax + Modafinil listed on Schedule as PRN; scastellanos: pickup note on paid TRT line

- Follow-up to #506. Paths: mmccarthy/index.html, mmccarthy/sw.js, scastellanos/index.html, scastellanos/sw.js, CHANGELOG.md, PROJECT_STATUS.md.

## 2026-12-24 — mmccarthy Cycle 3 Cognitive Stack $164.98 + scastellanos TRT reorder $100 marked paid

- Micah confirmed both paid. Pages show paid invoices, $0 due, no Pay now. McCarthy shipped 12/23 USPS 9300111043900541049491; Adamax + Modafinil on schedule as PRN (gkSeed active false, GK_PROTOCOL_REV 2). Santino pickup; TRT already active.
- Paths: mmccarthy/index.html, mmccarthy/sw.js, scastellanos/index.html, scastellanos/sw.js, cart-config.json, supabase/functions/create-payment-intent/cart-config.json, CHANGELOG.md, PROJECT_STATUS.md.
- P/L rows 1053-1057; inventory pulled once.

## 2026-12-23 — scastellanos: testosterone reorder quote set to $100 (Micah confirmed)

- Micah confirmed: testosterone is $150, with his $50 holiday discount, so $100 total. Quote now: TRT Cypionate 250 mg/mL · 10 mL × 1 vial @ $150.00, Holiday Discount -$50.00, total / DUE $100.00, pickup (no shipping, no BAC), same amounts as cdaca49 but keeping the TRT Cypionate naming. Reverts #503 ($50). PAID stays $1,290.00; paid invoices, protocol, schedule and GK_PROTOCOL_REV unchanged; no P/L or inventory change.
- Paths: `scastellanos/index.html`, `scastellanos/sw.js` (cache suffix `-q100`), `cart-config.json`, `supabase/functions/create-payment-intent/cart-config.json` (scastellanos merch 10000, bac false, ship false), `PROJECT_STATUS.md`, `CHANGELOG.md`. Inline scripts and sw.js pass `node --check`.

## 2026-12-23 — scastellanos: testosterone reorder quote set to $50

- Micah asked for a testosterone reorder quote, $100 minus $50 holiday discount. Quote now: TRT Cypionate 250 mg/mL · 10 mL × 1 vial @ $100.00, Holiday Discount -$50.00, total / DUE $50.00 (no BAC water, oil; no shipping, none of his prior paid orders include shipping). This replaces the earlier $150 / $100 "pickup" version from cdaca49. PAID stays $1,290.00; paid invoices, protocol, schedule and GK_PROTOCOL_REV unchanged; no P/L or inventory change.
- Paths: `scastellanos/index.html`, `scastellanos/sw.js` (cache suffix `-q50`), `cart-config.json`, `supabase/functions/create-payment-intent/cart-config.json` (scastellanos merch 5000, bac false, ship false), `PROJECT_STATUS.md`, `CHANGELOG.md`. Inline scripts and sw.js pass `node --check`.
## 2026-12-23 — Shared quote checkout: clean payment buttons, Venmo note "Consulting", "Make private!" (Micah approved)

- `portal-extras.js` shared quote / checkbox-cart Pay sheet (used by the 50 cart-config clients with an open quote) rebuilt to match the page's own payButtons: "Pay with card", "Pay with Venmo", "Send via Zelle to 720-938-0698" with no dollar amounts on any button; Venmo href `https://venmo.com/Micahp20?txn=pay&note=Consulting` plus the page's payVenmo app hand-off (note Consulting); "Venmo: Make private!" reminder under the buttons; one small line "Apple Pay and card include a 3% fee" under the card button. Apple Pay slot, card data attributes/amount, address form and "I sent payment" flow unchanged. Zelle status lookup updated for the new markup.
- `product-line/index.html` store confirmation: Venmo/Zelle buttons no longer show the dollar amount ("Pay with Venmo", "Pay via Zelle"). Shop cart (`bl-portal-shop.js`) already complied.
- `portal-extras.js?v=8` -> `?v=9` on 163 client pages + their sw.js (CACHE suffix -vmpriv1223). Off-limits `/rterry/` and `/vbernal-quintana/` left on `?v=8` (untouched per standing rule); they pick up the new file only when their own `?v=` changes.
- Known, not changed: `/ngillan/` and `/bcrider/` page-level card buttons still read "Pay with card · $…" (page-specific markup, not shared JS).

## 2026-12-23 — mjohnson: paid Order BL-A246650E added, Wolverine on protocol

- Owner-confirmed paid (Venmo, local pickup): Retatrutide 30 mg × 1 $50 + BPC-157 + TB-500 10 mg × 3 @ $30 = $140.00, no shipping/BAC lines. Added as paid "Order 4" invoice; PAID $1,120 -> $1,260, DUE $0 (no open quote existed; cart config unchanged).
- Retatrutide already active (Monday AM, ~1.33 mg / 10u, 3 mL recon) — unchanged. BPC-157 + TB-500 (Wolverine) added to CMP/ALL/MINE/gkSeed from Master Dosing: 10 mg vial, 2 mL BAC water, 1 mg / 20u, Mon-Fri PM. GK_PROTOCOL_REV 2 -> 3 with one-time migration adding Wolverine (ON) to saved/cloud schedules without resetting other compounds. Master portal layout unchanged; mjohnson SW cache bumped (-wolverine1223).
- Paths: `mjohnson/index.html`, `mjohnson/sw.js`, `PROJECT_STATUS.md`, `CHANGELOG.md`. Baseline main: `cdaca49`. Inventory deduction (Retatrutide 30 mg -1, BPC-157+TB-500 10 mg -3), P/L sale rows and site_orders paid status handled in Supabase separately. Deployment/live verification follow commit/push.

## 2026-12-23 — scastellanos: testosterone reorder quote corrected to $100 pickup

- Owner correction: testosterone was originally $150 with a $50 holiday discount; pickup, so no shipping and no BAC water. Quote "Quote · Testosterone Reorder · Holiday Discount" now: Testosterone Cypionate · 250 mg/mL · 10 mL × 1 vial @ $150, Holiday discount -$50.00, total / DUE $100.00 exactly; PAID unchanged $1,290.00. Card/Apple Pay base x 1.03 = $103.00.
- Protocol, schedule, calculator, GK_PROTOCOL_REV and paid invoices unchanged. No P&L or inventory change (unpaid quote).
- Paths: `scastellanos/index.html`, `scastellanos/sw.js` (cache suffix `-trtreorder1223-fix`), `cart-config.json`, `supabase/functions/create-payment-intent/cart-config.json`, `PROJECT_STATUS.md`, `CHANGELOG.md`. Baseline main: `bf08250`. Cart config regenerated (scastellanos merch 10000, bac false, ship false).
- Remaining: redeploy `create-payment-intent` with the corrected bundled cart config, then live-verify quote and checkout. Deployment/live verification follow commit/push.

## 2026-12-23 — scastellanos: testosterone reorder quote with holiday discount

- Owner request: add a reorder quote for testosterone, $100 minus $50 holiday discount. New unpaid quote "Quote · Testosterone Reorder · Holiday Discount" (INV[0], status quote): Testosterone Cypionate · 250 mg/mL · 10 mL × 1 vial @ $100 (strength/size from the client's prior paid testosterone line on the same page), Holiday discount -$50.00, BAC Water · 10 mL $4.99, Shipping · 2-Day UPS $9.99. Total / DUE $64.98; PAID unchanged $1,290.00. Card/Apple Pay base x 1.03 = $66.93.
- Testosterone was already active in CMP/ALL/MINE/gkSeed (60 mg / 24u, Mon/Wed/Fri AM), so protocol, schedule, calculator and GK_PROTOCOL_REV are unchanged; existing paid invoices preserved exactly. No P&L or inventory change (unpaid quote).
- Paths: `scastellanos/index.html`, `scastellanos/sw.js` (cache suffix `-trtreorder1223`), `cart-config.json`, `supabase/functions/create-payment-intent/cart-config.json`, `PROJECT_STATUS.md`, `CHANGELOG.md`. Baseline main: `f0e83ba`. Checks: invoice math reconciled (items sum to total; paid sum unchanged), extracted inline scripts + service worker pass `node --check`, `build_cart_config.py --check` clean (scastellanos added, merch 5000, bac/ship true).
- Remaining: redeploy `create-payment-intent` so the bundled cart config knows this quote (no Supabase CLI/connector in this environment; health-check script lives on the owner's box), then live-verify the quote and checkout. Deployment/live verification follow commit/push.

## 2026-12-23 — Rocky Holm schedule timing shows AM fasted

- Follow-up to the Cagrilintide AM-fasted wording: Rocky's expanded Schedule entry now labels timing "Morning (fasted)" (detail panel Time row, schedule-engine TIMING button, schedule-editor Timing button), derived from the existing "Mon + Fri, AM fasted" cadence in CMP. Dose (0.5 mg / 10u), days (Mon/Fri), reconstitution (2 mL BAC water), invoices, P&L and inventory unchanged. GK_PROTOCOL_REV unchanged (rholm 4) and gkSeed untouched, so saved dose/days/block are not reset — the label is display-only. Shared engine/editor label logic is gated on a fasted cadence in the page's CMP, so other compounds/portals are unaffected; rholm script versions and service-worker cache bumped (`-cagfast2-1223`).
- Paths: `rholm/index.html`, `rholm/sw.js`, `schedule-engine-ds.js`, `schedule-editor-ds.js`, `PROJECT_STATUS.md`, `CHANGELOG.md`. Baseline main: `ed86872`. Checks: node --check on shared scripts, rholm service worker and extracted inline scripts. Deployment and live verification follow commit/push.

## 2026-12-23 — Add AM fasted timing to Cagrilintide on two portals

- Owner-confirmed timing added directly (no ChatGPT): Cagrilintide cadence, protocol notes, Starting Slow note and cycle timing reference now read Monday/Friday AM fasted on both portals. Dose (0.5 mg / 10u), days (Mon/Fri) and reconstitution (2 mL BAC water) unchanged; invoices, P&L and inventory untouched.
- MOTS-c verified present and active on both schedules (CMP/ALL/gkSeed, Mon/Wed/Fri AM); no duplicates added. GK_PROTOCOL_REV unchanged (rholm 4, melissaholm 2) because seed schedule fields did not change, so saved client schedules are not reset; both portal service-worker caches bumped (`-cagfast1223`).
- Paths: `rholm/index.html`, `rholm/sw.js`, `melissaholm/index.html`, `melissaholm/sw.js`, `PROJECT_STATUS.md`, `CHANGELOG.md`. Baseline main: `a129fd6475f67bb2213c7af79edc0ee180e2aa59`. Checks: extracted inline scripts and both service workers pass `node --check`; parsed CMP/ALL/NOTES/CYCABOUT/gkSeed confirm fasted wording and unchanged dose/days/recon. Deployment and live verification follow commit/push.

## 2026-12-23 — Reconcile settled portal invoice

- Reflected owner-confirmed and database-verified payment; removed settled quote from checkout configuration, preserved existing schedule and historical invoices, and bumped scoped and shared cache names. Ledger and stock verified separately.
- Paths: `rholm/index.html`, `rholm/sw.js`, `cart-config.json`, `supabase/functions/create-payment-intent/cart-config.json`, `sw.js`, `PROJECT_STATUS.md`, `CHANGELOG.md`. Baseline main: `8a6ee6ee23ac123cb589843e2221050e97ed8aa5`. Deployment, live verification and edge function deployment follow commit.

## 2026-12-23 — Reconcile paid portal invoice

- Owner-confirmed payment reflected in the existing portal and removed its settled checkout option; existing schedule and clinical review status preserved. Bumped portal and shared cache names. Verified ledger and inventory independently before website change.
- Paths: `nbrown/index.html`, `nbrown/sw.js`, `cart-config.json`, `supabase/functions/create-payment-intent/cart-config.json`, `sw.js`, `PROJECT_STATUS.md`, `CHANGELOG.md`. Baseline: `08f307b70347c791ad91c98bdf95b084c572c35d`. Invoice totals and unchanged schedule data verified; deployment and live-page check follow merge.

## 2026-12-23 — Record personal portal morning timing

- Added an owner-confirmed morning medication entry and kept the dose from a matching saved entry when available. Bumped the portal offline cache.
- Paths: `mpauldino/index.html`, `mpauldino/sw.js`, `PROJECT_STATUS.md`, `CHANGELOG.md`. Baseline: `477d916cc1d740b30ffb26b3863db3b154a927f0`. GitHub Pages verification follows merge.

## 2026-12-23 — Update personal portal medication entries

- Updated timing in the personal portal and added an as-needed entry across Schedule, Vitamins & Supplements, and Notes & Tips. Updated the portal service-worker cache.
- Paths: `mpauldino/index.html`, `mpauldino/sw.js`, `PROJECT_STATUS.md`, `CHANGELOG.md`. Baseline: `main` at `f86c71ff96c88d7357efbe72b27b6d0e9a55fcdd`. Inline JavaScript and service-worker syntax, medication rendering, existing saved IDs, and billing data checks passed. GitHub Pages verification follows merge.

## 2026-12-23 — Revise latest unpaid portal quote

- Owner-requested removal of one item from the latest quote and matching protocol/calculator/notes; updated checkout configuration. Existing paid invoices and schedule preserved. No P&L or inventory changes.
- Paths: `mmccarthy/index.html`, `mmccarthy/sw.js`, `cart-config.json`, `supabase/functions/create-payment-intent/cart-config.json`, `sw.js`. Data reconciliation and inline JavaScript syntax checks passed. PR #499 merged to main (`64a507c259ed2e01d8f05f5040e5830b23788ed6`); Pages run 2649 succeeded, live protocol and invoice verified. Payment function v92 active with matching cart configuration. No real payment tested; 390 px check not performed.

## 2026-12-22 — mmccarthy: new quote Cycle 3 · TRT + Cognitive Stack, $764.98

- Micah: TRT year supply like Ryan Green (5 × $120), Adamax 10 mg × 2 @ $25 (Micah set $25), Modafinil 300 mg × 50 tablets @ $2, BAC 10 mL, 2-Day UPS; total $764.98 quoted. PAID $1,769.91 unchanged. Schedule unchanged (unpaid quote stays off it). No P/L or inventory changes.

## 2026-12-22 — mpauldino: Tesofensine archived; Modafinil + Armodafinil As needed (PRN), AM

- Micah (via Heath): Tesofensine archived from Notes & Tips (Wake — Fasted), Vitamins & Supplements, and the Schedule meds list (kept in MEDS at its index with archived:true so saved med-seed ids stay aligned; hidden everywhere, including the meds off-list). Command Center: Tesofensine -> archived.
- Modafinil 200 mg relabeled "As needed (PRN), AM". Armodafinil added (was missing): 250 mg (1 tablet), As needed (PRN), AM, from Master Dosing. GK_PROTOCOL_REV=1 added; sw.js CACHE -stack1222. No P/L, inventory or billing changes.

## 2026-12-22 — annaleah: Cycle 1 balance $69.98 paid and shipped

- Invoice marked ✔ Paid, shipped 12/22 UPS 1Z2JF4390325745619; PAID $259.98 / DUE $0. P/L 1037-1039 logged, KLOW and Ipamorelin pulled once.

## 2026-12-21 — wporter: complimentary MOTS-c 40 mg on protocol + schedule

- MOTS-c 40 mg (~1.67 mg / 12.5u, 3 mL BAC water, Mon/Wed/Fri AM) added as a complimentary mailed bottle. $0 gift entry on invoice; PAID $600 / DUE $1,159.96 unchanged.

## 2026-12-21 — nbrown (Natalie Brown): NAD+ removed entirely, discount dropped, quote $100.00 (Micah "Remove nad all together asap")

- Supersedes the -$50.00 discount from pt1564u (#493).
- Unpaid Cycle 1 · Fat Loss quote: removed NAD+ 1000 mg x1 $50 and the Discount -$50.00 line. BAC 10 mL x2 FREE (11 mL) -> x1 FREE (6 mL needed: Reta 3 + MOTS-c 3). 2-Day UPS Shipping stays FREE. Lines: Reta 30 mg $50, MOTS-c 40 mg $50. Total / DUE $100.00; Venmo/Zelle $100.00, card/Apple Pay $103.00.
- NAD+ removed from CMP/ALL, gkSeed, NOTES, MINE, CYC, CYCABOUT. GK_PROTOCOL_REV 2 -> 3; saved-schedule migration now drops Tesamorelin and NAD+ only. sw.js CACHE nbrown-protocol-v4-20261221-nonad. cart-config nbrown merch 10000. No P/L or inventory change (unpaid).

## 2026-12-21 — nbrown (Natalie Brown): discount -$50.00, quote $100.00 even (Micah pt1564u)

- Micah: "Also give her discount to get to $100 even".
- Unpaid Cycle 1 · Fat Loss quote: added "Discount" -$50.00 after the existing lines (Reta 30 mg $50, MOTS-c 40 mg $50, NAD+ 1000 mg $50, BAC 10 mL x2 FREE, 2-Day UPS Shipping FREE). Total / DUE $150.00 -> $100.00; Venmo/Zelle $100.00, card/Apple Pay $103.00. PAID 0.0.
- cart-config.json regenerated: nbrown merch 15000 -> 10000 with a Discount line of -5000. sw.js CACHE nbrown-protocol-v3-20261221-discount100. No P/L or inventory change (unpaid).

## 2026-12-21 — nbrown (Natalie Brown): Tesamorelin removed, NAD+ 1 vial, free BAC + free shipping, quote $150.00 (Micah pt1561u + follow-ups)

- Micah: "Remove Tesa https://biolinkedsolutions.com/nbrown/", then "Only do one nad" and "Free shipping and free BAC".
- Unpaid quote (no pl_sales rows for Natalie Brown). Cycle 1 · Fat Loss: removed Tesamorelin 20 mg x2 $120; NAD+ 1000 mg 2 vials $100 -> 1 vial $50; BAC 10 mL 3 x $4.99 ($14.97, 22 mL) -> 2 x 10 mL FREE ($0, 11 mL needed); Shipping $9.99 -> FREE $0. Total / DUE $344.96 -> $150.00 (card/Apple Pay +3% = $154.50). PAID 0.0.
- Tesamorelin removed from CMP/ALL cards, gkSeed schedule, NOTES (start, mixing, supply), MINE, CYC and CYCABOUT. GK_PROTOCOL_REV 1 -> 2 with a one-time migration that drops only Tesamorelin from saved device/cloud schedules.
- cart-config.json regenerated: nbrown merch 33497 -> 15000, bac false, ship false. sw.js CACHE nbrown-protocol-v2-20261221-notesatesa. No P/L or inventory change (unpaid).

## 2026-12-21 — Kisspeptin-10 new standard: 3 mL BAC water, 250 mcg (7.5u), Mon / Wed / Fri (Micah pt1554u)

- Micah: "Kisseptine anybody who bought this from me and it's on the protocol we need to change it needs to be reconstituted 3ml only taken Monday, Wednesday Friday 250 MCG's. And make sure you update the master protocol spreadsheet."
- Master Dosing row 55 (Kisspeptin-10, 10 mg vial): recon 2 mL -> 3 mL, dose 500 mcg -> 250 mcg, draw 10u -> 7.5u; timing kept "Mon / Wed / Fri, PM". Master Cycles row 20: recon 2 mL -> 3 mL, 500 mcg -> 250 mcg, draw blank -> 7.5u, "run straight; WOMEN clients only" -> "Mon / Wed / Fri, PM; WOMEN clients only".
- Buyers (pl_sales, KissPeptin-10mg) who have it on protocol: cpeters (Corrina Peters), mwilson (Maria Wilson), eprice (Elizabeth Price). Updated Kisspeptin in CMP/ALL/MINE/NOTES/CYC/gkSeed; paid invoice prices/qty untouched. GK_PROTOCOL_REV bumped with a Kisspeptin-only migration so saved device/cloud schedules keep their other compounds. sw.js CACHE + -kiss1221; bl-dosing.js?v=6 on those pages.
- Shared: bl-dosing.js, cheat-sheet-data.js, peptide-data.js (vial 5mg -> 10mg to match Master), intake-protocol-email.ts reconMl 2 -> 3.
- Kisspeptin on protocol but no Kisspeptin sale in P/L (left unchanged, flag for Micah): gpadilla, losborne, sstarr. Quoted/unpaid Kisspeptin cycles left unchanged. Protected pages have no Kisspeptin protocol.

## 2026-12-21 — annaleah (Annaleah): Tesamorelin removed, free Ipamorelin 10 mg trial, balance $69.98 (Micah pt1550u–pt1552u)

- Micah: "Update protocol remove Tesa and add ipa … IPA 10mg try it for free. Recon 2ml dosage 500mg M-f pm before bed" and "She just wants two bottles of Klow and IPA i will be free plus shipping".
- Invoice "Cycle 1 · KLOW + Ipamorelin": shipped Tesa 20 mg x1 $60 + KLOW 80 mg x3 $180 + BAC 30 mL $9.99 + free Ipamorelin 10 mg $0 + shipping $9.99 − $190 paid 11/15 = balance $69.98 (was $189.98). PAID 190.0, DUE 69.98. Unpaid: no P/L or inventory change.
- Protocol cards (ALL/CMP), MINE, CYC, CYCABOUT, NOTES and gkSeed: Tesamorelin removed, Ipamorelin 10 mg added (2 mL BAC water = 5 mg/mL, 500 mcg / 10u, Mon–Fri PM before bed, fasted). KLOW unchanged. GK_PROTOCOL_REV 6->7.
- Her schedule is driven by editor-added rows (payload.add: KLOW, Tesamorelin 2 mg), so a small page script tombstones the Tesamorelin add and adds Ipamorelin once (skipped if an Ipamorelin add already exists). SW cache suffixed -ipa1221. Cart config rebuilt.

## 2026-12-21 — rholm / melissaholm: MOTS-c quote $114.98 (Rocky) + MOTS-c on both schedules

- /rholm/ open quote Cycle 3 MOTS-c 40 mg x2 $100 + BAC 10 mL $4.99 + shipping $9.99 = $114.98 (unpaid). MOTS-c ~1.67 mg (12.5u) Mon/Wed/Fri AM on Rocky and Melissa schedules. Melissa has no quote.

## 2026-12-21 — jlillard (Jennifer Lillard): 6-Month Protocol $509.98 marked paid and pulled (Micah pt1542u, pt1543u)

- Micah 9:34 AM: "Jennifer Lillard is paid and pulled please up P/L" and "And her protocol. And add compounds to her schedule."
- site_orders 009f88f8 (Stripe card, $509.98, paid 12/20 6:51 PM MT) was already status paid.
- P/L: pl_sales 1029-1035, date 2026-12-20, tag JLILLARD-PAID-PULL-20261221, total $509.98 (Reta 60 mg x2 $200, MOTS-c 40 mg x2 $100, Glutathione x8 $200, BAC 30 mL x2 $19.98, Modaxcel x4 $0, intake fee credit -$19.99, shipping $9.99). Card 3% fee $15.30 not booked as a line (card-order convention).
- Inventory: Retatrutide 60mg 107->105, Mots-C 40mg 16->14, Glutathione 1500 mg 38->30, BAC Water 30ml 259->257; no shortfall. Modaxcel has no inventory SKU, so no tablet pull (flagged).
- Page: INV "✔ Paid · Cycle 1 · 6-Month Protocol", status paid; PAID 509.98, DUE 0.0; MINE Quoted -> Paid; two "quote" -> "order" wording fixes in Notes.
- Protocol cards, Schedule, Notes & Tips already carry all three paid compounds (MOTS-c, Retatrutide, Glutathione; all start week 1), and Modaxcel stays PRN off the schedule, so schedule data and GK_PROTOCOL_REV 3 unchanged.
- SW cache suffix -paid1221. Cart config rebuilt; jlillard dropped.

## 2026-12-21 — ejirikils (Edward Jirikils): Paid Order 5 is local pickup, shipping removed, now $249.94 (Micah 9:20 AM)

- Micah 9:20 AM: "Without shipping he's picking up".
- Paid Order 5 label/summary now "$249.94 · paid in full · Local pickup"; shipping line ($9.99) removed; PAID $2,022.92 -> $2,012.93, DUE $0.
- P/L: shipping row 1028 ($9.99) deleted; rows 1024-1027 remain, tag EJIRIKILS-PAID-PULL-20261221, total $249.94. Inventory unchanged by this fix.
- HGH 40 IU + KLOW 80 mg stay on protocol and schedule. SW cache suffix -pickup1221. Cart config unchanged.

## 2026-12-21 — ejirikils (Edward Jirikils): Paid Order 5 $259.93 paid and pulled; HGH 40 IU + KLOW 80 mg added to protocol and schedule (Micah pt1537u, pt1539u)

- Micah 8:48 AM: "Update Ed's invoice this is paid for and pulled - 6 vials of water 10ml vials - 2 vials Thymosin - 2 vials HGH - 1 vial KLOW". 9:11 AM: "Ed's everything add to schedule and paid invoice and p/l".
- New INV entry "✔ Paid Order 5 · BAC Water + Thymosin Alpha-1 + HGH + KLOW $259.93 · paid in full · shipped": BAC Water 10 mL x6 $29.94, Thymosin Alpha-1 x2 $70, HGH 40 IU x2 $90, KLOW 80 mg x1 $60, Shipping 2-Day UPS $9.99. PAID $1,762.99 -> $2,022.92, DUE $0.
- HGH · 40 IU (3 mL BAC, 2 IU / 15u, Mon–Fri AM fasted) and KLOW · 80 mg (3 mL BAC, 4 mg / 15u, Mon–Fri AM) added to CMP/ALL, gkSeed, MINE and Notes & Tips (Tip 09). Thymosin Alpha-1 and other compounds unchanged. GK_PROTOCOL_REV 1 -> 2. One-time switch-on (blHkMigrate) so schedules already saved on a device or in the cloud pick up the two new compounds.
- P/L pl_sales 1024-1028 tag EJIRIKILS-PAID-PULL-20261221, total $259.93. Inventory: BAC Water 10 mL (55) 109->103, Thymosin Alpha-1 (85) 16->14, HGH 40 IU (127) 140->138, KLOW 80 mg (82) 11->10.
- SW cache suffix -paid1221. Cart config rebuilt: unchanged (no open quote).

## 2026-12-21 — znelson (Zack Nelson): 12-month quote $1,339.99 marked paid and pulled (Micah pt1538u)

- Micah 8:49 AM: "Zack Nelson is paid for and pulled please updates". Direct ask, approved to update and publish.
- Invoice label "✔ Paid · 12-Month Protocol · Holy Trinity + SS-31 & MOTS-c", status paid, summary notes paid and pulled 12/21; PAID $1,339.99, DUE $0.00 (no Pay now). MINE "Quoted" -> "Paid". Schedule unchanged (Reta 2 mg Monday AM; HGH, Tadalafil, SS-31 active; MOTS-c held until week 9).
- P/L pl_sales 1018-1023 tag ZNELSON-PAID-PULL-20261221, total $1,339.99. Inventory: Reta 30 mg (11) 115->111, HGH 40 IU (127) 153->140, Vidalista 5 mg (152) 340->80 (Tadalafil 260 tabs), SS-31 50 mg (81) 34->30, MOTS-c 40 mg (22) 19->16.
- SW cache znelson-protocol-v1-20261221-paid. Cart config rebuilt: znelson dropped.

## 2026-12-21 — znelson (Zack Nelson): removed TRT and BAC Water from the 12-month quote, now $1,339.99 (Micah pt1533u)

- Micah 8:00 AM: "Remove Trt and bac water". Direct ask, approved to update and publish.
- TRT Cypionate 250 mg/mL · 10 mL x5 ($600) removed from CMP/ALL, MINE, CYC, CYCABOUT, gkSeed, Notes & Tips and the invoice. BAC Water 30 mL x3 ($29.97) removed from the invoice; Notes & Tips mixing note now says BAC water is not included in the quote; invoice summary says "BAC water not included".
- Quote now: Retatrutide 30 mg x4 $200 + HGH 40 IU (12-month supply) x13 $585 + Tadalafil 5 mg x260 $195 + SS-31 50 mg x4 $200 + MOTS-c 40 mg x3 $150 + 2-Day UPS $9.99 = $1,339.99 (card/Apple Pay +3% = $1,380.19). Reta and MOTS-c vial counts unchanged pending Micah.
- GK_PROTOCOL_REV 1 -> 2. SW cache znelson-protocol-v1-20261221-notrt. Cart config rebuilt (merch 133000). Still unpaid: no P/L, no inventory.

