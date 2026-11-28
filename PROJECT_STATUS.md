## 2026-11-28 — Compound definitions (shared file)
- Edit definitions ONLY in `tools/defs/defs_part*.py`, then run `python3 tools/defs/build_definitions.py && python3 tools/defs/apply_definitions.py`, bump `protocol-copy.js?v=` and sw.js caches. New client pages should take the `short` + `role` from `assets/bl-definitions.json` instead of writing their own blurbs. Never put doses or timing in the definitions file.
- Status: built, applied to 157 pages, PR merged and deployed (see CHANGELOG 2026-11-28).

## 2026-11-28 — Todocia Armodafinil quote line
- Request: owner said to price Armodafinil the same as Elizabeth’s page (50 tablets at $1) and set the Master Dosing sell price to match.
- Paths: `tgonzales/index.html`, `tgonzales/sw.js`, `cart-config.json`. Sheet cell Untitled!I60 = $1 (cost still blank).
- Checks: node --check; 390 px invoice/cart totals; health check --only tgonzales; live verification after merge.

