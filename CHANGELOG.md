## 2026-12-03 — Rocky Holm Cycle 2 quote (2× Reta 60 mg); Tesamorelin 20 mg recon 3 mL

- Owner: quote Rocky two vials of Reta 60 mg; update Master memory / Google sheet so Tesamorelin 20 mg reconstitutes in 3 mL.
- `/rholm/`: new unpaid Cycle 2 quote $214.98 (2× Retatrutide 60 mg @ $100, BAC Water 10 mL @ $4.99, shipping $9.99 once). Paid Cycle 1 ($149.99, Reta 30 mg + Cagrilintide, hand-delivered) unchanged. Cycle 2 schedule: 1 mg (5u) Mon/Wed/Fri, 3 mL / 20 mg/mL; Cycle 1 30 mg 10u left as-is. `GK_PROTOCOL_REV` 2→3. Notes warn not to use the Cycle 1 10u draw on a 60 mg vial. Both cart-config.json files regenerated (rholm added only). create-payment-intent must be redeployed. Card total is $214.98 × 1.03 = $221.43. Stripe description stays generic.
- Master Dosing (tab Untitled) Tesamorelin 20 mg: recon 2 mL→3 mL, draw 10u→15u (6.67 mg/mL, 15u = 1 mg). Dose, days and sell price unchanged. `bl-dosing.js` and `peptide-data.js` 20 mg row only (10 mg rows left alone).
- Client pages with Tesamorelin 20 mg updated to 3 mL and recomputed units (1 mg 15u, 2 mg 30u), protocol revs bumped: annaleah, cirilo, clanman, creidle, dbarajas, dbejar, dholm (20 mg only; 10 mg 2 mL / 20u kept), dmaynes/protocol-1 (2 mg 30u), elarrea-castro, jcollins, jhall, jmyers, lcanino, losborne, mgeramanis, mhartman, mholm, mjohnson, msalenti, rhurst (incl. page schedule-engine.js), sbowers, sderby, skingsford, slindner, sstarr, workout-demo. Already 3 mL / 15u, not edited: dmaynes/index, lesparza, mnevermann.
- Flagged, unchanged: jmaynes (1 mg = 20u at 2 mL, 10 mg math, no 20 mg vial), sample (as prescribed), Tesamorelin 10 mg anywhere, vbernal-quintana (Vanessa). Paid invoice history left as written (including dbejar's paid 2 mL / 10u line).
- Clients who already mixed a 20 mg vial at 2 mL: the new 15u draw on that vial is 1.5 mg (over-dose). A new 3 mL mix with the old 10u draw is 0.67 mg (under-dose). Tell them to use 15u only on vials mixed at 3 mL.

## 2026-12-02 — Retatrutide 60 mg reconstitution: 3 mL everywhere it is sent out

- Owner: "Update master protocol Reta 60mg recon 3ml, and update any we sent out with 60mg including /creidle/." Plus: Collin's Reta is 10 units Mon and Thu, notes and tip to the default.
- Master Dosing (tab Untitled) Retatrutide 60 mg row: recon 3 mL (already), draw 3u corrected to 2.5u (0.5 mg start), note added: 60 mg + 3 mL = 20 mg/mL, 5u = 1 mg (0.5 mg 2.5u, 1 mg 5u, 2 mg 10u, 3 mg 15u, 4 mg 20u). Mg doses, days and price unchanged. Reta 30 mg and other strengths untouched.
- `bl-dosing.js` (Add compound / calculator / Index): only the Reta 60 mg draw 3 to 2.5 changed by hand; other sheet drift was not pulled in.
- `/creidle/` (Collin): recon 6 mL to 3 mL; schedule Reta 2 mg = 10u Mon + Thu; Notes & Tips (dose tip, mix tip, tirzepatide note) and the compound card use the default ramp at 3 mL (0.5 mg 2.5u, 1 mg 5u, 2 mg 10u, 3 mg 15u, 4 mg 20u). `GK_PROTOCOL_REV` 1 to 2.
- `/dmaynes/`: 6 mL to 3 mL; 1 mg M/W/F is now 5u (was 10u) in schedule, compound card, tips, calculator list. `GK_PROTOCOL_REV` 1 to 2.
- `/mberto/`: quoted/inactive Reta 60 mg unit text 3u to 2.5u (already 3 mL).
- Already 3 mL with correct units, not touched: arasche, cfry, jckelley, jestrada, knelson, mmoritz, nprince, ogarza, tlefree, thenry.
- Left alone, flagged: jcress (60 mg vials deliberately mixed in 6 mL so 10u = 1 mg matches his 30 mg vials), erica (custom 60 mg into a 10 mL BAC bottle, 0.5 mg = 8u), scastellanos (arrives pre-mixed). Invoices, prices, mg doses, armodafinil and Vanessa's page untouched.

## 2026-12-01 — Jaron Castellanos (/jcastellanos/): add client-provided Selank 30 mg to protocol and schedule

- Owner: "Jaron add selank 30mg and nad to his protocol and schedule client provided by him self."
- Added N-Acetyl Selank Amidate 30 mg, labeled Client-provided, from the Master Dosing sheet: 1 mg (10u), 3 mL BAC, as needed (shown every day on the schedule). Not added to the invoice, quote, cart, ledger or inventory. Paid Opening Stack and totals unchanged ($810 paid, $0 due).
- NAD+ 1000 mg was already on his protocol and schedule at the Master standard (50 mg / 25u, Mon / Wed / Fri AM, 5 mL BAC) from the paid Opening Stack, so it was not duplicated and was not relabeled client-provided.
- Other compounds and doses unchanged. `GK_PROTOCOL_REV` 1→2 with a seed backfill so an old saved phone schedule picks up Selank. sw suffix `-selankcp1201`.

## 2026-12-01 — Dominic Bejar (/dbejar/): Cognitive Enhancement reorder paid in full $145 (owner: "It was a reorder")

- New paid invoice card dated Dec 1, 2026. August Cognitive Enhancement card left unchanged. Paid to date $944.99 → $1,089.99; Cycle 2 quote $295 unchanged.
- Line items: N-Acetyl Semax Amidate 30 mg × 1 @ $50; N-Acetyl Selank Amidate 10 mg × 3 @ $15 (substituted for 30 mg); N-Acetyl Adamax Amidate 5 mg × 2 @ $25; BAC water 10 mL × 1 free; shipping free. Total $145.
- Schedule unchanged (existing Semax 30 / Selank 30 / Adamax 5 stay on the plan). sw suffix `-cognreorder1201`.

## 2026-12-01 — Every order form: retired items removed, one TRT Cypionate card, prices = Master Dosing sheet
- Owner: "remove these items ... cypionate create one card and combine ... double check the prices on the Google master spreadsheet ... this needs to be updated on every single order form."
- Removed from /product-line/ and the Order / Shop cart on every client page: 5-Amino-1MQ 5 mg and 10 mg, Cerebrolysin, Cortagen, FOXO4, GLOW (exact match; KLOW untouched), HGH 24 IU and 36 IU, Humanin, Mazdutide, MOTS-c 10 mg and 20 mg, Retatrutide 20 mg and 40 mg, L-Carnitine, SS-31 10 mg, Tirzepatide 10 mg, Wolverine 2.0. The pre-built "The Fountain" cycle (only retired items) is gone; "The Alpha Drive" uses the new TRT card.
- All testosterone cypionate cards (Cypiomax, Powerbolic Testo-C, generic Testosterone cypionate) are ONE card, "TRT Cypionate 250 mg/mL · 10 mL", $75 (Master), no brand names. Stock is the sum of the three; Test Blend (Cyp/Enanthate) is a different product and was left alone.
- Prices now equal the Master sheet. Changed: Adamax 10 mg $60→$45, Adamax 5 mg $45→$25, AHK-Cu 100 mg $50→$25, BAC Water 30 mL $10→$9.99, BPC-157 10 mg $50→$25, Tirzepatide 30 mg $75→$50, Cypiomax $100→$75 (inside the TRT card).
- How: `order-catalog.json` (built by `tools/cart/build_order_catalog.py`) is an overlay on the live pl_products rows, embedded in `bl-portal-shop.js` and `product-line/index.html` and bundled into `portal-stripe-checkout`, which now prices from it and refuses retired ids. No pl_products, inventory or ledger writes. Quotes, invoices, paid history, schedules and the Add Compound / calculator lists are untouched. `/vbernal-quintana/` keeps its old catalog (owner: do not touch).
- Health check: new `ordercat` area (`bl_order_catalog_check.py`) fails any order form that offers a retired item, shows more than one TRT card or a brand name, or a price that differs from Master.

## 2026-12-01 — JC Kelley (/jckelley/): drop SS-31 and MOTS-c from the 12-month quote (owner: "Remove ss-31 and mots and update")
- Unpaid quote retitled `12-Month Protocol · Holy Trinity + NAD+ & Glutathione`, now $2,414.94: same TRT ×5, Reta 60 mg ×4, HGH 40 IU ×13, Tadalafil 260, NAD+ ×6, Glutathione ×11; SS-31 and MOTS-c removed; BAC 30 mL 6→5 vials @ $9.99 (136 mL needed: 12+39+30+55); shipping $9.99 once. Paid Order 1 ($910) untouched, including its historical SS-31/MOTS lines.
- Schedule/protocol simplified to a single year-round plan (the 8-cycle SS-31/MOTS rotation is gone). Notes & Tips rewritten to match. `SCHKEY` → `biolinked-sched-jckelley-r3`, `GK_PROTOCOL_REV` 3, sw suffix `-nossmots1201`.
- Both `cart-config.json` files updated by hand (jckelley quote only; merch 240495¢, ship once). create-payment-intent must be redeployed. No ledger or inventory writes.

## 2026-12-01 (quote Pay now: address + emails to client and Micah)

- Every quote Pay now (single quote, checkbox cart, own-sheet pages) requires an email and shipping address before Apple Pay, card, Venmo, Cash App or Zelle. The form prefills from this device's saved quote or Shop address; the client confirms or edits it.
- Venmo / Cash App / Zelle: the app or copy opens right away; the client then taps "I sent my <method> payment", which saves the order and emails the itemized order and ship-to to the client and to admin@biolinkedsolutions.com, marked "payment pending verification". If Venmo opened in the same tab, the page offers the button again when they come back.
- Card / Apple Pay quote payments email both on confirm with the 3% card fee and total charged. Apple Pay sheet label is now just "BioLinked Solutions". Stripe still gets no item names.
- Fixed: Shop / store card and Apple Pay payments were not sending either confirmation email (missing helpers in portal-stripe-checkout).
- Quote emails are itemized from the page's invoice lines (cart-config.json "items"; own-sheet / no-card quotes in "records", never charged from there). cart-config.json rebuilt from current pages.
- Health check area "quotepay" fails any page whose quote Pay now lacks the address step, the "I sent payment" step, or a server that emails both recipients.

## 2026-12-01 — JC Kelley (/jckelley/): DRAFT 12-month quote (owner spec; not published)
- New quote `12-Month Protocol · Holy Trinity + Longevity`, $2,774.93 (unpaid): TRT Cypionate 250 mg/mL · 10 mL ×5 @ $120, Retatrutide 60 mg ×4 @ $100, HGH 40 IU ×13 @ $45, Tadalafil 5 mg ×260 tablets $195, NAD+ 1000 mg ×6 @ $50, Glutathione 1500 mg ×11 @ $25, SS-31 50 mg ×4 @ $50, MOTS-c 40 mg ×3 @ $50, BAC 30 mL ×6 @ $9.99, shipping $9.99 once. Paid Order 1 ($910) untouched.
- Doses/days from Master Dosing and the Matt Hartman (HGH), Ryan Green (TRT) and Nic Gillan (NAD+/Glutathione) pages; NAD+/Glutathione at Mon + Fri only (104 shots). Retatrutide 4 mg every Monday all year (owner spec). SS-31 and MOTS-c rotate in one-vial cycles (SS-31 6 wk, MOTS-c 8 wk), both rest weeks 49-52: an assumption to confirm.
- Schedule now shows the new plan (old Aug compounds removed from schedule/protocol; paid invoice kept); `SCHKEY` -> `biolinked-sched-jckelley-r2`, `GK_PROTOCOL_REV` 2, `schDefault` = CMP default (as ngillan/jemery) so saved phone schedules reset. sw cache suffix `-jc12mo1201`.
- `jckelley` entry added by hand to both `cart-config.json` files (the rest of the generated config was already out of date on main and was left alone). create-payment-intent must be redeployed before card/Apple Pay can charge this quote. No ledger or inventory writes.
- Status: draft PR only, not merged, not deployed.

## 2026-11-30 (explanation limit)

- If the explanation quota table cannot be read or written, the function no longer allows unlimited requests. It allows a few explanations an hour in memory on that server instance, then refuses. Turning every request away when the table is down would take the explainer offline, so the limit shrinks instead.

## 2026-11-30 (branded reports)

- Blood, DNA, and combined PDFs now embed Cormorant Garamond and Montserrat, draw the gold hexagon, and use gold rules and bars. Blood reports chart category scores and each scored marker, and still include the earlier draw, evidence, clinician questions, and references.

## 2026-11-30 (DNA categories)

- Six more variants were added only where the plus-strand base matches dbSNP and a paper names the variant: MTHFD1 R653Q, TCN2 Pro259Arg, AGTR1 A1166C, ADRB3 Trp64Arg, PPARGC1A Gly482Ser, and TP53 Pro72Arg. The curated set is 93. Alleles that could not be tied to a paper were left out.

## 2026-11-30 (privacy chip)

- The analyzer no longer opens with a block of privacy text above the hero. A “Your privacy” lock chip beside the upload and the explanation consent opens the same disclosure, closed until asked. The consent checkbox stays next to Explain.

## 2026-11-30 (DNA citations and star alleles)

- The seven genetic findings that had no paper now cite a PubMed record whose title or abstract names that variant. Ten array SNPs were added only where the plus-strand base matches dbSNP and a paper: CYP3A5*3, CYP2B6 516G>T, CYP2D6*4 and *41, CYP3A4*22, TPMT*3B and *3C, DPYD 2846A>T, ABCG2 Q141K, and OPRM1 A118G. CYP2D6, CYP2C9, CYP3A5, and TPMT summaries tell a prescriber what was read and say they are not a dose. Alleles that could not be checked, including CYP2D6*10, TPMT*2, and CYP2C19*4, were left out.

## 2026-11-30 (lab photo reading)

- A photo or screenshot of a lab report is cleaned up in the browser (scaled, contrast-stretched, and straightened) and then read on the device. Straight PNG and skewed JPEG copies of a synthetic Quest-style report both fill the review form before any score is run.

## 2026-11-30 (analyzer privacy and explanations)

- The analyzer page states where a file is read, when a summary is sent, and that saved draws stay on the device. DNA and combined results can request an explanation only after the same consent checkbox. If that request fails, the calculated result stays on the page.

## 2026-11-30 (combined blood and DNA notes)

- Each combined section now says whether the link is established or preliminary, and adds a plain note for a clinician about food, activity, or the blood test that matters. None of those notes is a dose or a compound.

## 2026-11-30 (analyzer PDF reports)

- Blood, DNA, and combined analyses each download a PDF. The blood report has the score, category scores, critical results, a simple bar for each marker, an earlier draw when one is saved, clinician questions, and the PhenoAge citation.

## 2026-11-30 (DNA citations)

- Twenty genetic findings now show a PubMed number whose title was checked against that variant. Variants without a confirmed paper still show the finding and the limitation, with no citation rather than a wrong one.

## 2026-11-30 (analyzer history and PDF lines)

- A saved draw on this device is compared marker by marker with the current result. An identical save is not treated as a change.
- Lab text that puts several results on one line, which is how many PDFs extract, keeps each marker. A synthetic Quest-style PDF is read in the browser and waits for review before scoring.

## 2026-11-30 (Analyzer 2.0 and phone layout)

- The blood and DNA analyzer scores 212 markers with the 4/3/1 wellness score, uses Levine PhenoAge only when the nine published inputs are present, and reads 23andMe, Ancestry, MyHeritage, FamilyTreeDNA, and zip files in the browser. Unknown genotypes are not called typical. APOE needs both SNPs. Abnormal labs and DNA do not generate a compound or a dose.
- The analyzer layout is mobile-first: one column at phone width, stacked review cards, collapsible result sections, and a sticky Analyze button. Desktop keeps two columns.
- The Claude explanation function now refuses raw genotype dumps, caps requests, and rate-limits by a hashed hourly bucket. The retired Netlify app link on the legacy cheat sheet now points at the site home.

## 2026-11-29 (card fee on confirmation emails)

- Card and Apple Pay confirmation emails (client and admin@) now include a "Card fee (3%)" line and a "Total charged" line under the order total. Venmo, Cash App and Zelle emails are unchanged.

## 2026-11-29 (stripe generic, itemized email)

- Stripe PaymentIntents, Checkout line items, metadata, and descriptions are generic only (client slug, order_id, amounts, source). Product names, doses, and item lists are not sent to Stripe. Stripe customer receipts are not requested (receipt_email off).
- Itemized confirmation (items, quantities, totals, payment method, shipping address, order ID) is emailed by Resend to the client and a copy to admin@biolinkedsolutions.com for Shop/store, quote Pay now, and manual-pay orders.

## 2026-11-29 (stripe payment description)

- PaymentIntent description and metadata now include the item list (name × qty) and ship-to address (or pickup) for Shop/store inline card, Stripe Checkout, and quote Pay now / Apple Pay, so Stripe's payment email to admin@ shows what was ordered.

## 2026-11-29 (shipaddr own-sheet fix)

- Quote Pay now shipping-address form now mounts on pages that are not in cart-config.json (own-sheet Pay now, e.g. bcrider, jbrown, rgreen). The form already existed for checkbox-cart clients.
- portal-extras.js?v=5. Vanessa and Roman Terry pages were not bumped.

## 2026-11-29 — Order confirmation email and shipping address at checkout (owner: collect address when shipping is selected, email what they ordered)
- Every checkout that includes shipping now requires a shipping address (name, street, city, state, ZIP) before paying with card, Apple Pay, Venmo, Cash App or Zelle: the invoice/quote Pay now sheet, the in-portal Order/Shop cart, and the /product-line/ store. Pickup remains available only for the three existing pickup clients, and unchecking shipping hides the address fields.
- Confirmation emails are sent automatically to the client (from BioLinked Solutions <admin@biolinkedsolutions.com> via the existing Resend hook already used by order-confirm). The email lists items, quantities, prices, shipping, total, payment method, and shipping address. Card / Apple Pay also set Stripe receipt_email and the Stripe shipping object. Manual Shop/store orders still copy Micah on the existing owner notification; new owner mail was not added for quote-cart or Stripe payments.
- Addresses are stored on the order (site_orders.shipping_address plus the existing emails.fulfillment payload) and on the Stripe PaymentIntent / Checkout Session, for Pirate Ship. They are not written onto public pages. Name and email/address prefill from this device only (and the name already shown on the portal page).
- `order-confirm`, `portal-stripe-checkout`, and `create-payment-intent` updated. Shared assets: `bl-portal-shop.js?v=19→20`, `portal-extras.js?v=3→4`, `applepay.js?v=cart2→cart3`. Client service-worker caches suffixed `-shipaddr1129` (Vanessa’s and Roman Terry’s page files were not edited; they load shared scripts only after a later cache bump). Health check now fails if shipping is selected and no address field is present.
- BAC 10 mL first-choice behavior from #343 is unchanged.

## 2026-11-29 — BAC 10 mL is first choice on every client order screen (owner: hide the tiny 3 mL unless 10 mL is out)
- Client-facing Shop / Order and the /product-line/ store now offer **BAC Water - 10ml** as the default size. **BAC Water - 3ml** is hidden unless 10 mL is out of stock, then it appears as the backup. 30 mL is unchanged.
- Cause: 10 mL is priced at $4.99, and both catalogs hid anything under $5, so clients only saw the $5 3 mL vial. The $4.99 price is unchanged; 10 mL is now allowed through that filter, and `portal-stripe-checkout` accepts it for every client (not just mberto/gmahan) so card and Apple Pay still work.
- Checkout still refuses a 3 mL line when 10 mL is in stock. Existing invoices and quotes, inventory counts, and the P/L are untouched. Vanessa's and Roman Terry's page files were not edited; they load the same shared shop script.
- `bl-portal-shop.js?v=18→19`; client service-worker caches suffixed `-bac10first1129` (except the two pages above).

## 2026-11-29 — BioLinked health-check fixes (owner: "Fix all of them")
- Peptide Index dedupe: mergeCheatSheet now skips appending a card when the same name is already listed in that category. Removes exactly the duplicate 5-Amino-1MQ (1 mg) card in Energy/NAD+: Index 118 → 117 entries, Energy/NAD+ 4 → 3, unique names stay 112. Cross-listings (GHK-Cu, MOTS-c, Thymalin, Thymagen) kept as deliberate.
- Homepage: duplicate "Skip to content" link removed (site-wide .gold-skip from public-nav.js remains); "02 · Cheat Sheet" card retitled "Reference Figures" and step 2 now points to the Peptide Index, since /cheat-sheet is an intentional redirect to /index/ (kept — ~119 client pages link to it).
- Footers: © 2025 → © 2026 in peptide-tracker.html (×2), bl-tools-access.html, biomarker-landing.html, nav.js, profit-loss.html. Legacy files and "April 2025" sample data untouched.
- Small UI: Stacks chip rows get right padding + a right-edge fade so they read as scrollable; at ≤600 px the nav wordmark shrinks/ellipsizes so the Dark/theme button cannot be pushed off the right edge. public-gold.css?v=7→8, public-consistency.css?v=1→2 in edited pages; root sw.js cache suffixed -health1129.
- No cart/Stripe/payment code, prices, or medical claims changed. Checks: dedupe simulation vs real data, node --check, inline-script syntax check — all OK. Merged as PR #335 (squash, f1139c56, 2026-11-29); live verification: homepage wording and Tracker © 2026 confirmed live, /cheat-sheet redirect confirmed; /index/ re-count verified by simulation only (static text fetch cannot render the JS index).

## 2026-11-28 — Jason (/jestrada/): Renewal Year added as Cycle 2 (owner: copy Chris Myers' 12-month protocol, no TRT)
- New quote `Cycle 2 · The Renewal Year · 12 Months`, $1,359.94: HGH 24 IU ×22 @ $25, SS-31 50 mg ×3 @ $50, Glutathione 1500 mg ×6 @ $25, MOTS-c 40 mg ×3 @ $50, NAD+ 1000 mg ×4 @ $50, 5-Amino-1MQ 50 mg ×2 @ $50, BAC 30 mL ×5 @ $9.99 (140 mL needed), shipping $9.99. Doses, timing and vial counts copied from /cmyers/ (Master Dosing sell prices; NAD+ $50 matches the other NAD+ quotes, the sheet cell is blank).
- Left out: Retatrutide and KLOW (already on Jason's Cycle 1 quote; not doubled). Chris's page has no TRT/testosterone item, so nothing TRT was copied. Cycle 1 quote ($989.95) untouched. Both quotes in the checkbox cart; shipping once (header total $2,339.90 for both). Card (3%) + Apple Pay via cart-config (`cycle-2`); create-payment-intent redeployed (v18).
- `hgh` removed from the retired-rows list in the jestrada schedule migration (HGH is a real Cycle 2 row now). Cache suffix `-renewal1128`.

## 2026-11-28 — Compound definitions rewritten from the Skool Peptide Protocols course (owner: "please update all protocols")
- New shared source: `assets/bl-definitions.json` (138 compounds, keyed by compound; `short` for protocol cards, `long` what / how / benefits / evidence for the Peptide Index, plus a plain `role` line). Built by `tools/defs/build_definitions.py` from `tools/defs/defs_part*.py`; also writes `assets/bl-definitions.js` and the generated entries in `protocol-copy.js` (+ eprice, rholm, melissaholm, lprice copies).
- `tools/defs/apply_definitions.py` rewrote the baked-in `.bl-compound-definition` text on 157 client pages/templates, replaced templated and "Unpaid research reference" role lines, removed clinician-review / "not established" filler, and set `SubQ · clinician review required` to `SubQ`. Doses, units, schedules, recon, invoices, cart and payment code untouched (verified: every page identical outside definition prose).
- Peptide Index (`index/index.html`) now loads `/assets/bl-definitions.js` and shows What it is / How it works / Benefits / What the research shows for all compounds; card subtitles use the first sentence of `short`.
- Source: Skool "Peptide of The Week" classroom (Peptide Protocols + Anabolics). Their dosing was ignored. Compounds not in that source are marked `"source": "not from Skool"` in the JSON.
- protocol-copy.js ?v=3, every touched sw.js cache suffixed `-defs1128`, root sw v138.

## 2026-11-28 — Todocia Energy Stack: add Armodafinil 50 tablets @ $1
- Cycle 3 now includes Armodafinil · 250 mg × 50 tablets @ $1 (50 tablets × $1 = $50), same line as /eprice/. Cycle 3 total is $164.98. Combined cart and invoice header (shipping once) are $634.95.
- Master Dosing row 60 Armodafinil sell (I60) set to $1; cost left blank. Dosing and timing notes were not changed. No eprice files touched.
- Cache `tgonzales-protocol-v2-20261128-armo`. cart-config regenerated (card still off).

