## 2026-12-04 — /mpauldino/ pilot: dose slider on the schedule's Add compound form

- Owner ask: a sliding dose bar so clients see how many units to pull when they change a dose (500 mcg to 1 mg).
- New shared `bl-dose-slider.js` (self-contained, inert until a page calls it); only `/mpauldino/` loads it. Slider steps 0.5u; Draw rounds to 0.5u; typing units in Draw updates the dose; recon/unit/vial changes recalc. Live line e.g. "1 mg = 20 units on a 10 mg vial with 2 mL". Range 0.5u up to 4x the Master guide dose (8x for titrating compounds), capped at 100u. Tablets / unknown vial strength: slider hidden or disabled with a note.
- `mpauldino/schedule-editor.js` v6: mounts the slider, add-form draw tolerance 0.26u (rounding). No protocol doses changed. Rollout to other pages = load the script and add the same three hooks.

## 2026-12-03 — Erica (/erica/): Retatrutide 10 units Monday and Thursday

- Owner: update schedule to Monday and Thursday, 10 units.
- Custom 10 mL BAC mix kept (60 mg in 10 mL = 6 mg/mL). 10 units is 0.6 mg. Notes & Tips, compound card, timing line and schedule seed updated; weeks 1–3 0.5 mg (8u) text removed so nothing contradicts the new dose. Days were already Mon + Thu. Invoice and totals unchanged ($219.97 paid, $0 due). `GK_PROTOCOL_REV` 1→2.

