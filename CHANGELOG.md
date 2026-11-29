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

