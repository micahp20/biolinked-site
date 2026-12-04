## 2026-12-04 — /mpauldino/ dose slider v3: plain-number recon fix, editor for existing compounds

- Owner tested on iPhone (t1224u). BUG root cause: the recon field only counted as a volume when it ended in "mL". Typing "2" left the slider off and nothing recalculated, so the Draw kept the units from the old recon (2 mg on a 50 mg vial: 12u at 3 mL; at 2 mL it is 8u). A plain number now counts as mL everywhere (slider, validation, Save) and "2" becomes "2 mL" when you leave the field. When units can't be calculated (recon blank), the old draw is cleared instead of left stale.
- Slider also refreshes on `change` (iOS Safari fires it at the end of a drag).
- Existing compounds on the schedule now open in the same editor: recon above the slider, Dose / Unit / Syringe units, slider, draw line, concentration line, syringe size flag, saved-draw mismatch warning, "What this compound is" collapsed. Saves through the same path as before (personal override, same sync). New "Reset to protocol" button loads the page seed or Master guide values into the form; tap Save to keep them. A bare vial number ("36") takes the dose unit (iu / mg); compounds with no vial strength on file (e.g. "Prior stack") show a note instead of a slider.
- Doses and protocols untouched. mpauldino only.

## 2026-12-04 — /mpauldino/ dose slider v2 (first-time-user feedback)

- Owner approved fixes (t1223u): works for every compound in the Add compound drop-down on the schedule tab (not the calculator).
- Added: plain "Draw 20 units (0.20 mL) on a 1 mL insulin syringe." line; concentration line ("10 mg vial + 2 mL = 5 mg/mL", IU/mL for IU vials); draw field renamed "Syringe units" (tablets stay "Tablets") with helper text and 30 -> 30u on blur/add; Reconstitution moved above Dose and the slider; long blurb collapsed under "About this compound"; duplicate master-guide text removed ("daily PM · daily PM"); over-capacity flag (>100u, or more than the chosen 0.3/0.5/1 mL syringe).
- The Master sheet's own Draw is kept as the starting draw when within 0.5u of the exact math (e.g. TRT 27u).
- Fixed a stray "Enter a compound name before adding it." toast that popped over the form when opening Add compound (calc-feedback.js).
- All 56 drop-down rows checked at 390 and 1280: math matches an independent calculation; HGH and Vilon need a recon volume typed (no mL in the Master), Tesofensine (tablets) shows a note. No protocol doses changed.

## 2026-12-04 — /mpauldino/ pilot: dose slider on the schedule's Add compound form

- Owner ask: a sliding dose bar so clients see how many units to pull when they change a dose (500 mcg to 1 mg).
- New shared `bl-dose-slider.js` (self-contained, inert until a page calls it); only `/mpauldino/` loads it. Slider steps 0.5u; Draw rounds to 0.5u; typing units in Draw updates the dose; recon/unit/vial changes recalc. Live line e.g. "1 mg = 20 units on a 10 mg vial with 2 mL". Range 0.5u up to 4x the Master guide dose (8x for titrating compounds), capped at 100u. Tablets / unknown vial strength: slider hidden or disabled with a note.
- `mpauldino/schedule-editor.js` v6: mounts the slider, add-form draw tolerance 0.26u (rounding). No protocol doses changed. Rollout to other pages = load the script and add the same three hooks.

## 2026-12-03 — Erica (/erica/): Retatrutide 10 units Monday and Thursday

- Owner: update schedule to Monday and Thursday, 10 units.
- Custom 10 mL BAC mix kept (60 mg in 10 mL = 6 mg/mL). 10 units is 0.6 mg. Notes & Tips, compound card, timing line and schedule seed updated; weeks 1–3 0.5 mg (8u) text removed so nothing contradicts the new dose. Days were already Mon + Thu. Invoice and totals unchanged ($219.97 paid, $0 due). `GK_PROTOCOL_REV` 1→2.

