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

