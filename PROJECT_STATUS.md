## 2026-11-29 — BioLinked health-check fixes (Index duplicate, Cheat Sheet wording, © 2026, small UI)
- Request: owner (Micah) asked for a health check on biolinkedsolutions.com, then approved "Fix all of them". Health check found: Index 118 entries / 112 unique (5-Amino-1MQ ×3), /cheat-sheet redirecting to /index/ with homepage promising a separate Cheat Sheet, © 2025 footers, and small layout issues.
- Paths: `index/index.html` (mergeCheatSheet dedupe guard), `index.html` (removed duplicate .home-skip + dead CSS, "Cheat Sheet" card retitled "Reference Figures" pointing to /index/, step 2 link /cheat-sheet → /index/), `peptide-tracker.html`, `bl-tools-access.html`, `biomarker-landing.html`, `nav.js`, `profit-loss.html` (© 2025 → © 2026), `stacks-blends.html` (right padding + fade mask on .dir-grp-wrap / .filter-row / mobile filter rows), `public-gold.css` (≤600px nav logo shrinks/ellipsizes so the theme button cannot clip off), `sw.js` (root cache …-cartcard1128-health1129), `public-gold.css?v=7→8` and `public-consistency.css?v=1→2` in edited pages.
- Checks: dedupe simulation against real data (base 107 cards + 11 appended = 118 old; new 117, Energy/NAD+ 4→3, unique stays 112, only the appended 5-Amino-1MQ 1mg card removed, other 10 appended cards kept); node --check on nav.js + sw.js; inline-script syntax check on all 7 edited HTML files — all OK.
- Deliberately unchanged: GHK-Cu, MOTS-c, Thymalin, Thymagen cross-listings (documented as deliberate in code); Wolverine 2.0 vs BPC/TB-500 blend and Semaglutide vs Semaglutide 5mg (Bronze 1) (genuinely distinct); cheat-sheet.html redirect (kept — ~119 client pages link to /cheat-sheet); *-legacy.html © 2025 files; "April 2025" sample report data in biomarker-landing.html; no cart/Stripe/payment code, prices, or medical claims touched.
- Status: branch/PR to be recorded after push; live verification after merge (homepage, /index/ re-count, /cheat-sheet redirect, tracker, stacks, bl-tools-access) with cache-busted fetches.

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

