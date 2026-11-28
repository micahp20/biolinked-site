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

