## 2026-12-18 — mbrower: new Michelle Brower portal, 3 saved-cycle quotes (Micah pt1523u)

- /mbrower/ live: Cycle 1 Longevity & Anti-Aging $1,004.95, Cycle 2 Skin & Beauty $119.97, Cycle 3 Cognitive Enhancement $229.98. Unpaid. Notes: /workspace/ledger/notes/barry-mbrower.txt.

## 2026-12-18 — tbrower: new Tim Brower portal, 4 saved-cycle quotes (Micah pt1522u)

- Request: "Build protocol for Tim Brower off protocol skills and saved cycles. Muscle building and holy trinity stack and energy stack and sleep stack / stress".
- /tbrower/ built from /kyleemiller/ multi-cycle checkbox-cart layout via /workspace/ledger/scripts/build_tbrower.py. Cycle make-up from live Master Cycles; doses/recon/timing/prices from live Master Dosing (Holy Trinity Retatrutide 2 mg (20u) Monday AM per Master Cycles).
- Cycle 1 Muscle Building $379.97 (CJC/Ipa x2, IGF-1 LR3 x2, KLOW x2, 5-Amino-1MQ x1, BAC 10 mL x2, shipping). Cycle 2 Holy Trinity (men) $1,609.97 (TRT x5 @ $120, Reta 30 x4, HGH 40 IU x13 (12-month supply), Tadalafil 260 tabs $195, BAC 30 mL x2, shipping). Cycle 3 Energy Stack $214.98 (MOTS-c 40 x1, SS-31 x1, Armodafinil 50 tabs @ $2, BAC 10 mL, shipping). Cycle 4 Sleep & Stress $184.97 (DSIP, Epithalon, Pinealon x2, Selank PRN, BAC 10 mL x2, shipping). All unpaid quotes; DUE $2,389.89.
- Schedule shows Cycle 1; IGF-1 LR3 (right after workouts) shown on the day view every day. Selank and Armodafinil PRN, off fixed days. Added to share CLIENTS. cart-config + edge create-payment-intent updated. No P/L, no inventory.

## 2026-12-17 — Biological age calibrated to the Average Adult baseline (Micah, after PR #469)

- Request: Micah reviewed PR #469 and approved switching bio-age.js from the healthy-optimal baseline (which added ~11-12 years and penalized good labs) to the Average Adult baseline on every client page.
- `bio-age.js`: `phenoAge()` unchanged (Levine 2018; original self-test kept). New `AVG_ADULT_VEC` = albumin 4.1, creatinine 0.9, glucose 98, crp 2.0, lymph 29, mcv 90, rdw 13.4, alp 75, wbc 7.0 (REF_VEC now aliases it). Displayed BioLinked Biological Age = age + (phenoAge(client, age) - phenoAge(AVG_ADULT_VEC, age)). Per-marker contributions now measured against AVG_ADULT_VEC (exact, Estimated and /swald/ custom cards), so good markers show younger years and the breakdown sums to delta. Rows show "avg adult <v> · optimal <META ref>"; header "years vs average adult". Card note: "Levine (2018) PhenoAge biomarker weights, calibrated to an average adult baseline so typical adult labs equal your chronological age and strong bloodwork scores younger."
- Estimated fallback kept. Missing hs-CRP default 2.0 now equals the average adult CRP, so it is neutral (0.0 yrs); Estimated card text says so when every default equals the baseline.
- Self-tests: Levine; average adult at 32 and 54 -> bioAge === age; missing CRP -> estimated and older than CRP 0.5, CRP contribution 0; Micah panel -> albumin/glucose/wbc/crp/alp negative and contrib sum within 1.0 yr of delta (actual difference 0.00).
- New (PR #469): /mpauldino/ 41.9 (50.9); /lcanino/ 47.8 est (56.8); /annaleah/ 21.5 est (30.5); /cpauldino/ 26.8 (35.8); /bcox/ 40.5 est (49.5); /mdowland/ 14.7 est (23.6); /rhurst/ 59.0 est (68.0); /rsuttle/ 33.3 est (42.3); /swald/ ~44 custom est (~53); /mbahl/ 33.3 (42.2); /ttomlinson/ 45.3 (54.3).
- bio-age.js?v=7 on all 37 non-protected pages that load it + their sw.js; CACHE + -bioage7. Protected /cpauldino/, /vbernal-quintana/, /rterry/ files untouched.

## 2026-12-18 — /slindner/ + /lcanino/ MOTS-c added to household quotes; quoted compounds on schedules (Micah pt1513u)

- Request: Micah Dec 18 7:38 AM: add MOTS-c to both orders and add everything just quoted to their schedules.
- /slindner/ Cycle 8 quote now "Cycle 8 · Retatrutide + Wolverine + MOTS-c": Reta 30 mg x2 $100 + Wolverine 10 mg x2 $60 + MOTS-c 40 mg x1 $50 + $0 ship-together = $210.00 (card $216.30).
- /lcanino/ Cycle 9 quote now "Cycle 9 · Tirzepatide + MOTS-c": Tirz 30 mg x2 $100 + MOTS-c 40 mg x1 $50 + 2-Day UPS $9.99 = $159.99 (card $164.79). No BAC on either.
- Schedules: Scott adds Retatrutide 30 mg (Monday AM, 0.5 mg 5u, 3 mL) and MOTS-c 40 mg (Mon/Wed/Fri AM, ~1.67 mg 12.5u, 3 mL); Wolverine 500 mcg M-F PM stays. Lisa adds MOTS-c; Tirz stays. New rows use distinct names so existing cycle rows (and their old MOTS-c 10u entries) are untouched. One-time switch-on extended with a second key; existing saved/cloud entries kept. GK_PROTOCOL_REV 4; sw.js CACHE bumped.
- cart-config regenerated. No P/L or inventory.

## 2026-12-18 — /slindner/ Cycle 8 $0 ship-together line label (health check fix)

- The $0 line "Ships together with Lisa's order · no shipping charge" was counted as a shipping row by the health check. Relabelled "Ships together with Lisa's order · no charge"; amount $0 and total $160.00 unchanged. cart-config regenerated; slindner sw.js CACHE + -ship0.

## 2026-12-18 — /slindner/ + /lcanino/ new household quotes (Micah pt1508u)

- Outcome: added Scott Cycle 8 quote (Reta 30 mg x2 + Wolverine 10 mg x2, $160.00, no shipping) and Lisa Cycle 9 quote (Tirzepatide 30 mg x2 + 2-Day UPS, $109.99). No BAC on either. Both note the orders ship together.
- Paths: slindner/index.html, slindner/sw.js, lcanino/index.html, lcanino/sw.js, cart-config.json, supabase/functions/create-payment-intent/cart-config.json.
- Checks: node --check inline JS OK; local Chromium 1280/390 quotes, totals, schedule entries OK. Live checks recorded after deploy in ledger notes.
- Commit/push/deploy: see PR.

## 2026-12-17 — Biological age re-centered to healthy optimal baseline (Micah pt1503u)

- Request: Micah Dec 17: biological ages (Lisa 44.7, Annaleah 20.8) were "very, very good ... crazy"; "I think we should be a little bit more strict" -> "Yes, let's do that".
- `bio-age.js`: `phenoAge()` stays the exact published Levine (2018) formula (original self-test kept). New `REF_VEC` = META[k].ref (albumin 4.5, creatinine 0.9, glucose 85, crp 0.5, lymph 30, mcv 90, rdw 12.5, alp 70, wbc 5.5). Displayed BioLinked Biological Age = age + (phenoAge(client, age) - phenoAge(REF_VEC, age)), so labs at every healthy reference target equal real age; only markers beating those targets score younger. `compute()` returns `pheno`/`bioAge` (re-centered, displayed), `rawPheno`, `refPheno`, `delta` (= rawPheno - refPheno). Per-marker contributions unchanged (differences of PhenoAge values). Conservative 1-2 missing-marker Estimated fallback (crp 2.0 etc.) kept and re-centered the same way. /swald/ opt-in custom estimate re-centered too for consistency.
- Card note now explains the re-centering vs 1990s general-population averages.
- New self-tests: `selfTestCentered()` (all-reference at 32 and 54 -> bioAge === age), `selfTestCenteredEstimated()` (missing CRP -> ok + estimated, older than CRP 0.5).
- New numbers (old raw): /lcanino/ 56.8 Estimated (44.7, age 54); /annaleah/ 30.5 Estimated (20.8, age 32); /mpauldino/ 50.9 (39.7, age 45.5); /bcox/ 49.5 (38.4); /mdowland/ 23.6 (15.2); /rhurst/ 68.0 (55.5); /rsuttle/ 42.3 (31.5); /swald/ ~53 custom estimate (~42); /mbahl/ 42.2 (31.7); /ttomlinson/ 54.3 (43.2); /cpauldino/ 35.8 (25.2, protected page files untouched, shared JS only).
- bio-age.js?v=6 on all 37 non-protected pages that load it + their sw.js; CACHE + -bioage6. Protected /cpauldino/ and /vbernal-quintana/ files untouched.

## 2026-12-17 — /krenton/ Cycle 1 paid; /cwilson/ Retatrutide 60 mg added, paid + shipped (Micah pt1497u)

- Request: Micah Dec 17: "Vaness and Kyle and chase are paid …update chase protocol with Reta 60mg recon 3ml dosage 10 units Monday only".
- /krenton/: Cycle 1 · Holy Trinity INV status quote -> paid ("✔ Paid · Cycle 1 · Holy Trinity"), PAID=1369.96, DUE=0 (no Pay now); MINE purpose drops "Quoted · "; schedule seed unchanged (paid compounds now show). sw.js CACHE krenton-protocol-v6-paid-20261217. cart-config: krenton removed (create-payment-intent redeployed).
- /cwilson/: Retatrutide · 60 mg added (3 mL BAC = 20 mg/mL, 2 mg = 10u, Monday AM only, 30 doses/vial) to ALL (protocol card + condensed bl-definitions short), MINE, CYC, gkSeed (reta60, days [1], AM), NOTES (Tip 01 schedule + Tip 02 mixing, matches schedule), INV new paid line $109.99 (Reta 60 mg $100 + 2-Day UPS $9.99, shipped 12/16 UPS 1Z2JF4390302826495). SS-31 order/schedule untouched. GK_PROTOCOL_REV 1 -> 2. sw.js CACHE + -reta60-1217.
- Fix (#467, same day): Retatrutide was hidden on the Schedule because it sat in its own cycle while SS-31 was the current cycle; both now share one "Current Protocol" cycle (ALL cy, CYC, CYCABOUT). GK_PROTOCOL_REV 2 -> 3, sw.js CACHE + -reta60-1217b. Live Chromium+WebKit 1280/390: Monday shows SS-31 + Retatrutide 2 mg (10u) AM; no errors, no overflow.
- P/L (Supabase): pl_sales 994-996 Vanessa (VBERNAL-ARMO-PAID-PULL-20261216), 997-1002 Kyle (KRENTON-C1-PAID-PULL-20261216), 1003-1004 Chase (CWILSON-RETA60-PAID-PULL-20261216); inventory pulled once. /vbernal-quintana/ page not edited (protected).

## 2026-12-17 — Biological age: Estimated card when 1–2 markers are missing (Micah pt1495u)

- Request: Micah Dec 17: "Can we do biological age and if we don't have all the bowel markers always air on the side of being older" -> "Yes please do".
- `bio-age.js`: when age is known and only 1 or 2 of the 9 PhenoAge markers are missing, each missing marker is filled with a conservative, older-leaning default (crp 2.0 mg/L, albumin 4.1, creatinine 1.05, glucose 98, lymph 25, mcv 93, rdw 13.4, alp 85, wbc 7.0) and the card is badged "Estimated biological age" with pill "Estimated · missing <marker> (conservative default used)"; imputed breakdown rows read "Not tested · conservative default used (<val> <unit>)". `compute()` returns `estimated: true`, `imputed: [...]`, `delta`. All 9 present: exact card unchanged (only two unused CSS rules added). Age missing or 3+ markers missing: existing "Needs X" card. Pages with their own opt-in `cfg.estimate` (/swald/, CRP 5 / lymph 20 per pt1338u) keep that estimate unchanged.
- New `selfTestEstimated()` (missing CRP -> ok + estimated, older than CRP 0.5; 2 missing estimated; age missing and 3 missing stay not ok).
- `/annaleah/`: bio-age.js wired with age 32 + her 06/19/2026 CBC/CMP values (8 of 9, no hs-CRP). `/lcanino/` picks up the Estimated card automatically (age 54, 8 of 9).
- Other non-protected pages newly showing an Estimated card (age known, missing only hs-CRP): /bcox/ 38.4 (45), /mdowland/ 15.2 (20), /rhurst/ 55.5 (58.0), /rsuttle/ 31.5 (42).
- bio-age.js?v=5 on all non-protected pages that load it + their sw.js; CACHE + -bioage5. Protected /cpauldino/ and /vbernal-quintana/ untouched (full panel / no labs, output unchanged).

## 2026-12-17 — /lcanino/: new 12/07/2026 bloodwork added to Labs tab (Micah pt1493u)

- Request: Micah Dec 17: "Update Lisa Canino Labs please". Labcorp draw collected 12/07/2026 07:52 (fasting: yes): TSH + Free T4, Free T3, CBC with differential, CMP, estradiol (MS) + free estradiol + SHBG, total/free testosterone, estradiol (Roche), IGF-1.
- New `lcanino/labs-dec2026.js` (window.LC_LABS + earlier labs copied unchanged as window.LC_PREV_LABS), loaded before the page script; `LABS=window.LC_LABS`. The earlier Labs content (02/25/2026 full panel + 06/10/2026 hormone recheck, earlier score 80) is kept below the new results, marked "Earlier", not re-scored.
- Custom wellness score 33x4 + 8x3 + 4x1 = 160 / 180 = 88.89 -> 89. Not scored: Roche estradiol (duplicate measurement), free estradiol %, BUN/creatinine ratio, globulin (calculated).
- Out of range: total testosterone 101 (4-50, high; earlier 89), hematocrit 47.1 (34.0-46.6, high; earlier 48.6), RBC 5.29 (3.77-5.28, high), free estradiol 0.54 (0.6-7.1, low). Kidney improved: creatinine 0.91 (was 1.04), eGFR 75 (was 64).
- Biological age card now uses the 12/07/2026 inputs + age 54 from the report; still "Needs CRP (hs-CRP)", so no PhenoAge.
- Home Bloodwork tile shows the real sub-line and score 89. sw.js CACHE + -labs1217, labs file added to ASSETS. No protocol, schedule or invoice changes. No new PHI.
- Tests: node --check labs JS, inline JS, sw.js OK; local Chromium+WebKit 1280/390: Labs opens, 82/82 tips open with definitions, banner math matches, earlier labs shown, no errors, no overflow.

## 2026-12-16 — /annaleah/: bloodwork added to Labs tab (Micah pt1486u)

- Request: Micah Dec 16: "Add her blood work please". Two LabCorp draws: 06/19/2026 (CBC with differential, CMP, lipid panel) and 12/07/2026 (estradiol, prolactin, 17-OH progesterone, total testosterone, FSH).
- New `annaleah/labs-dec2026.js` (window.AL_LABS), loaded before the page script; `LABS=window.AL_LABS`. Custom wellness score 34x4 + 9x3 + 2x1 = 165 / 180 = 91.67 -> 92. Not scored: BUN/creatinine ratio, globulin, VLDL (calculated). PhenoAge not estimated (no hs-CRP).
- Out of range: prolactin 4.7 (4.8-23.4, low), LDL 100 (0-99, high). Total testosterone 10 at premenopausal floor (scored 3).
- Home Bloodwork tile shows the real sub-line and score. sw.js CACHE + -labs1216, labs file added to ASSETS. No protocol, schedule or invoice changes. No PHI on page.
- Tests: node --check labs JS, inline JS, sw.js OK; local Chromium+WebKit 1280/390: Labs opens, 52/52 tips open with definitions, banner math matches, no errors, no overflow.

## 2026-12-16 — Intake: AOD-9604 off Muscle Building, Kisspeptin-10 women only, Holy Trinity men only (Micah pt1477u)

- Master Cycles (sheet, tab Untitled): deleted the Muscle Building AOD-9604 5 mg row (no blank row); Kisspeptin-10 10 mg notes now "run straight; WOMEN clients only"; Holy Trinity renamed "Holy Trinity (Men Only)" on all 4 rows with "MEN clients only" in Timing / Notes.
- intake/index.html and intake.html (in sync): "👑 Holy Trinity" -> "👑 Holy Trinity (Men Only)" in Research Focus Areas and Primary Focus.
- intake-confirm auto-email: Muscle Building without AOD-9604 ($429.97 -> $379.97 / card $391.37); Sexual Health men without Kisspeptin-10 ($619.97 -> $569.97 / card $587.07), women unchanged ($119.97); Holy Trinity labeled "(Men Only)", matches old and new labels; men and unspecified sex get the men's quote ($1,609.97 / card $1,658.27); women who check it get a polite men-only note instead of a quote.
- Tests: tools/intake-auto-email-test.ts all pass; node --check inline JS OK; Chromium 1280/390 both intake URLs: no errors, no overflow.

## 2026-12-16 — Intake: 6/12 Months + 12-month commitment checkbox; auto-email Armo $2/tab, AHK-Cu 50 mg, commitment badge (Micah approved, pt1475u/pt1476u)

- intake/index.html and intake.html (in sync): Preferred Cycle Length gains "6 Months" and "12 Months" (8 options, 4x2 on desktop). New gold-bordered checkbox under it: "I'm serious about my health and ready to commit — show me a full 12-month protocol". Submit records 12-Month Commitment (Yes — show me a full 12-month protocol / No) in answers, so it appears in the owner intake email; the Goals collector excludes this checkbox.
- intake-confirm auto-email: Armodafinil 250 mg 50 tablets $2/tab ($100) in Cognitive Enhancement ($229.98 / card $236.88) and Energy Stack ($214.98 / card $221.43); Skin & Beauty AHK-Cu 100 mg -> AHK-Cu 50 mg ($25, total unchanged $119.97). When the 12-month box is checked, a gold "12-Month Commitment Requested" pill shows in the email header.
- Sheets: Master Dosing Armodafinil sell $1 -> $2, AHK-Cu 100 mg -> 50 mg (dose ~3.33 mg -> ~1.67 mg, 3 mL, 10u); Master Cycles Skin & Beauty AHK-Cu 50 mg, ~1.67 mg.
- Tests: tools/intake-auto-email-test.ts all pass (62 checks); Chromium 1280/390 on both intake URLs: no console errors, no overflow.

## 2026-12-16 — Intake form: Research Focus Areas and Primary Focus now list all 10 Master Cycles (Micah pt1464u)

- Request: Micah Dec 16: "Also need to update intake form with new cycles please fix."
- Master Cycles has 10 cycles; the intake listed 7. Added "👑 Holy Trinity", "⚡ Energy Stack" and "💎 Skin & Beauty" to both Research Focus Areas (checkboxes) and Primary Focus (radio, topgoal) in intake/index.html and intake.html (kept in sync per AGENTS.md).
- Same .ci markup and handlers; 10 items make the 2-column grid an even 5x2 on desktop, single column on phones. Submission reads labels from the DOM, so no JS change. No pricing, dose or payment change.
## 2026-12-16 — intake-confirm automated client quote email (Micah approved)

- New `_shared/intake-protocol-email.ts` builds the client starting-quote email from Master Cycles / Master Dosing (read 2026-12-16). `intake-confirm` sends it after the owner notification and records both results in `intake_submissions.emails`. Tests in `tools/intake-auto-email-test.ts`.

## 2026-12-16 — /jlillard/: $19.99 intake fee credited on the unpaid 6-Month Protocol quote, $529.97 -> $509.98 (card $525.28) (Micah pt1445u)

- Request: Micah Dec 16: "Make sure she gets a credit on here protocol please" — apply her paid $19.99 intake fee as a credit.
- New line "Intake fee credit" -$19.99 before shipping. Total $509.98 (card $525.28). Summary updated. PAID stays $0.00 (quote unpaid), DUE 529.97 -> 509.98. Schedule and Notes unchanged.
- cart-config: jlillard merch 51998 -> 49999, "Intake fee credit" -1999 email item; 70,909 -> 70,977 B; only jlillard changed. sw CACHE jlillard-protocol-v6-20261216.

## 2026-12-16 — /dholm/: 5-Amino-1MQ 5 mg moved to Morning, AM fasted (Micah pt1443u)

- Micah: Drew's 5-Amino-1MQ 5 mg is "AM fasted". Card block set to AM, timing "Mon / Wed / Fri · AM fasted"; it now shows in the Morning section on Mon / Wed / Fri.
- Removed the page-only "MON / WED / FRI" group code from #455 (nothing else used it). The existing timing-label code now also labels this card.
- Protocol card and Order 6 Notes & Tips say AM fasted. Master Dosing, Order 6 quote, prices and cart-config unchanged.

## 2026-12-16 — /dholm/: 5-Amino-1MQ 5 mg added to the schedule (Micah pt1442u)

- 500 mcg = 20u, Mon / Wed / Fri, 2 mL BAC. Master Dosing 5-Amino row says only "M/W/F" and the quote card has no AM/PM, so no time of day is set.
- The schedule only draws Morning and Night blocks, so a compound with no AM/PM would not show. Page-only code shows it on Mon / Wed / Fri in its own "MON / WED / FRI" group with no time-of-day heading.
- Saved/synced schedules list only previously switched-on compounds, so a one-time step switches 5-Amino-1MQ 5 mg on (key biolinked-sched-dholm-5amino5-1216). Added to CMP for new devices.
- Protocol card and Order 6 Notes & Tips no longer say it is off the schedule. Order 6 stays an unpaid quote ($264.98); no P/L, no inventory; cart-config unchanged.

## 2026-12-16 — /dholm/: IGF-1 LR3 and L-Carnitine now show on the schedule + Notes & Tips (Micah pt1441u)

- Both were already on Drew's saved schedule and protocol cards but never displayed: the page's due() returned false for as-needed (PRN) compounds. due() now shows PRN compounds every day (same as /eprice/).
- IGF-1 LR3 1 mg: 1 mL BAC, 50 mcg = 5u, right after workouts (Master Dosing + BioLinked standard). Card timing "As needed · workout" -> "Right after workouts"; old "thirty minutes after training" note updated.
- L-Carnitine 6,000 mg / 10 mL: no Master Dosing row; reused Drew's existing page values: pre-mixed, 500 mg = 0.85 mL, AM, as needed on workout days, IM.
- Page-only card label shows each compound's timing text instead of "Daily" (limited to these two; other cards unchanged).
- New Notes & Tips entry. Schedule change only: no quote, no P/L, no inventory. INV and Order 6 unchanged; cart-config unchanged.

## 2026-12-16 — New /nbrown/: Natalie Brown, one unpaid Fat Loss saved-cycle quote (Micah pt1439u/pt1440u)

- New client page /nbrown/ built from /kyleemiller/ with only Cycle 1 · Fat Loss kept. No intake on file (Micah: "I don't have an intake"), so no stats or goals; wording is a neutral "Goal: fat loss". /jbrown/ (Jesse Brown) untouched.
- Saved Fat Loss cycle: Retatrutide 30 mg x1 $50 (Monday AM step-up 0.5 mg wk 1–2 -> 4 mg from wk 6), Tesamorelin 20 mg x2 $120 (Mon–Fri PM fasted), MOTS-c 40 mg x1 $50 (M/W/F AM), NAD+ 1000 mg x2 $100 (M/W/F AM), BAC 10 mL x3 $14.97, Shipping · 2-Day UPS $9.99. Total $344.96, card $355.31. No out-of-stock items in this cycle. Master Dosing has no women's/men's split for these compounds.
- Notes suggest baseline labs and telling the clinician about any medications before starting. Unpaid: no P/L, no inventory.
- share/index.html CLIENTS entry added. cart-config.json adds nbrown only.

## 2026-12-16 — /dholm/: Order 6 quote, shipping removed for hand delivery, $264.98 (card $272.93) (Micah pt1438u)

- Removed "Shipping · 2-Day UPS" $9.99; added "Hand delivery · $0" line. Total 274.97 -> 264.98; card 272.93. Notes & Tips quote entry updated. Schedule, compounds and paid orders unchanged; unpaid, no P/L or inventory. sw CACHE +hand1216.
- cart-config dholm: ship true -> false, merch 26498.
- Quote Pay now still asks for a shipping address: shared checkout (portal-extras.js) always requires it and the server rejects pickup, so skipping it would need a shared-code change.

## 2026-12-16 — /dholm/: Order 6 unpaid quote, 5-Amino-1MQ 5 mg x2 + KLOW x3 + PT-141 x1, $274.97 (card $283.22) (Micah pt1436u/pt1437u)

- Lines: 5-Amino-1MQ 5 mg x2 @ $25 = $50 (Micah price; 2 mL BAC, 500 mcg = 20u, Mon / Wed / Fri; Master 5-Amino row has no AM/PM); KLOW 80 mg x3 @ $60 = $180 (3 mL, 4 mg = 15u, Mon-Fri); PT-141 10 mg x1 @ $25 (2 mL, 500 mcg = 10u, PRN 30-60 min before); BAC Water 10 mL x2 @ $4.99 = $9.98 (15 mL needed); Shipping 2-Day UPS $9.99.
- Unpaid quote: schedule, gkSeed, existing compounds and paid orders unchanged; no P/L or inventory. Added a 5-Amino-1MQ 5 mg protocol card (Quote tag, appended at end of ALL) and a Notes & Tips quote entry. DUE 0 -> 274.97. sw CACHE +q6-1216.
- cart-config: dholm added (merch 26498, ship). create-payment-intent redeployed with full cart-config.
## 2026-12-16 — New /kyleemiller/: Kylee Miller, 6 saved-cycle quotes, Cycle 1 Fat Loss first (Micah pt1434u)

- New client page /kyleemiller/ built from Jennifer Lillard's 7-saved-cycle layout (526770b7b). /kmiller/ is Ken Miller, so the slug is kyleemiller. No contact details on the page; no bloodwork (Labs shows the empty state).
- Cycles from Master Cycles, doses/days/recon/prices from Master Dosing: Cycle 1 Fat Loss (Retatrutide 30 mg x1, Monday AM step-up 0.5 -> 4 mg; Tesamorelin 20 mg x2; MOTS-c 40 mg x1; NAD+ x2) $344.96; Cycle 2 Cognitive (Semax, Selank, Adamax, all PRN AM) $129.98; Cycle 3 Longevity $289.97; Cycle 4 Sexual Health (Kisspeptin, Oxytocin, PT-141; no testosterone, male only) $119.97; Cycle 5 Muscle Building $429.97; Cycle 6 Sleep & Stress $184.97. All totals include BAC and $9.99 shipping. All quotes unpaid: no P/L, no inventory.
- Schedule shows Cycle 1 only (Retatrutide Mon AM; Tesamorelin Mon-Fri PM; MOTS-c and NAD+ Mon/Wed/Fri AM). Recovery & Healing omitted (not an intake goal). Modafinil/armodafinil not included.
- share/index.html CLIENTS entry added. cart-config.json 66,590 -> 69,695 B (kyleemiller added only).

## 2026-12-16 — /jlillard/: complimentary Modaxcel (modafinil) x 4 tablets ($0) added to the quote + Notes & Tips (Micah 10:38)

- Line "Modaxcel (modafinil) × 4 tablets, complimentary, $0" added to the 6-Month Protocol quote (shows as FREE). Totals unchanged: $529.97 with shipping, card $545.87.
- Notes & Tips "Note 06 — Complimentary": as needed (PRN), mornings only, start with half a tablet, max 5 days in a row then a 48-hour break, not on the same day as Vyvanse. PRN, so not on the schedule. Storage note renumbered 07.
- sw CACHE jlillard-protocol-v5-20261216. Master Dosing unchanged. cart-config: $0 item added to jlillard email items; merch unchanged 51998; file 66,491 -> 66,590 B.
- Also pending from #448: create-payment-intent still on v63 (pre-#448 config) at the time of this change; redeployed together.

## 2026-12-16 — /jlillard/: Glutathione to 8 vials (6-month supply), BAC 2 x 30 mL, renamed "Cycle 1 · 6-Month Protocol", $519.98 product / $529.97 with shipping (Micah pt1428u)

- Request: Micah approved (Dec 16, 10:35): Glutathione 1500 mg 10 -> 8 vials @ $25 = $200 (80 doses, M/W/F AM 150 mg / 50u, about 26 weeks); BAC 3 -> 2 x 30 mL @ $9.99 = $19.98 (52 mL). Reta 60 mg x2 and MOTS-c x2 unchanged.
- Totals: product $519.98 (the $519.97 in the request is 1 cent low: 200 + 100 + 200 + 19.98), with shipping $529.97, card $545.87.
- Notes & Tips, compound cards, invoice, CYC/CYCABOUT durations updated. Schedule unchanged (same 3 compounds and days). sw CACHE jlillard-protocol-v4-20261216. Unpaid: no P/L, no inventory.
- cart-config: label renamed, merch 57997 -> 51998; file 66,494 -> 66,491 B.

## 2026-12-16 — /jlillard/: quote changed to Retatrutide 60 mg x2 + MOTS-c x2 + Glutathione x10 only, "7½-Month Protocol", $579.97 product / $589.96 with shipping (Micah pt1424u)

- Request: Micah Dec 16, 2026: Jennifer wants only Reta, glutathione and MOTS-c, stretched as far as the budget goes; add one more Reta vial. NAD+, GHK-Cu and CJC-1295 / Ipamorelin removed from cards, notes, schedule and quote.
- Lines: Retatrutide 60 mg x2 @ $100 (Monday AM 2 mg = 10u, 3 mL; 120 mg = 60 weeks, vial 2 unmixed until week 31), MOTS-c 40 mg x2 @ $50 (M/W/F AM 12.5u; on wks 1-8, off 9-16, on 17-24, then off), Glutathione 1500 mg x10 @ $25 (M/W/F AM 150 mg = 50u, 5 mL; 100 doses ~33 weeks), BAC 30 mL x3 @ $9.99 (62 mL), shipping $9.99. Total $589.96 (card $607.66).
- GK_PROTOCOL_REV 2 -> 3; sw CACHE jlillard-protocol-v3-20261216. Labs unchanged. Unpaid: no P/L, no inventory.
- cart-config: jlillard quote renamed, merch 57997; file 66,707 -> 66,494 B.

## 2026-12-16 — /jlillard/: 7 saved-cycle quotes replaced by ONE 6-month quote, $599.97 product / $609.96 with shipping (Micah pt1420u)

- Request: Micah Dec 16, 2026: remove all other quotes, one quote, 6-month protocol, budget $500–600; 2 vials MOTS-c 40 mg (cycle off 8 weeks), Retatrutide 60 mg at her current 2 mg/week, Glutathione 1500 mg; fill leftover budget with best value. Direct ask.
- Removed the 7 unpaid saved-cycle quotes (C1–C7, $1,679.79). No paid orders existed on the page (PAID $0, no P/L rows).
- New quote "Cycle 1 · 6-Month Protocol": MOTS-c 40 mg × 2 @ $50 (M/W/F AM 12.5u; vial 1 wks 1–8, off wks 9–16, vial 2 wks 17–24, off wks 25–26), Retatrutide 60 mg × 1 @ $100 (Monday AM, 2 mg = 10u, 3 mL), Glutathione 1500 mg × 8 @ $25 (M/W/F AM 150 mg = 50u, 26 weeks), NAD+ 1000 mg × 2 @ $50 (M/W/F AM 50 mg = 25u), GHK-Cu 50 mg × 1 @ $25 (Mon–Fri AM fasted ~1.67 mg = 10u), CJC-1295 / Ipamorelin 10 mg × 1 @ $45 (Mon–Fri PM fasted 500 mcg = 10u), BAC 30 mL × 3 @ $9.99 (64 mL), shipping $9.99. Total $609.96 (card $628.26).
- Protocol cards, CYC, CYCABOUT, Notes & Tips, MINE, gkSeed (6 compounds active, same pattern as other unpaid single-quote pages) rewritten; GK_PROTOCOL_REV 1 -> 2; sw CACHE jlillard-protocol-v2-20261216. Labs tab unchanged.
- cart-config: jlillard now 1 quote (cycle-1), merch 59997; file 69,576 -> 66,707 B (removed quote entries only). Unpaid: no P/L, no inventory.

## 2026-12-16 — /vbernal-quintana/: Armodafinil protocol text spelled out on Notes & Tips and compound card (Micah)

- Micah confirmed the text must say plainly: "Split each 250 mg tablet in half: 100 tablets = 200 doses. Take each 150 mg tablet whole: 60 tablets = 60 doses. 200 + 60 = 260 days total." Added to Notes & Tips Tip 08, the ALL compound card and CYCABOUT. Built via /workspace/ledger/scripts/vbq_armo_text_1216.py. Text only: quote, prices ($219.99 / card $226.59), cart-config and edge function unchanged. sw cache -armotext1216.

## 2026-12-16 — /vbernal-quintana/: Armodafinil quote changed to 250 mg × 100 @ $1.50 (split in half) + 150 mg × 60 @ $1.00 (whole), 260 doses (Micah pt1417u + change of plan)

- Request: Micah Dec 16, 2026: update to 130 tablets split in half at $1; then change of plan: two line items, 250 mg × 100 @ $1.50 split in half (200 doses) and 150 mg × 60 @ $1.00 taken whole (60 doses). Direct ask; page normally off-limits to rollouts. Built via /workspace/ledger/scripts/vbq_armo_split_1216.py.
- Quote now "Armodafinil · 160 Tablets": $150 + $60 + shipping $9.99 = $219.99 (card $226.59). With the Reta quote, shipping once: $429.97 (card $442.87).
- Dose text: PRN AM only, max 5 days in a row then a 48-hour break. Compound card, CYCABOUT, MINE, gkSeed (inactive, days []) updated; new Notes & Tips card "Tip 08 — Armodafinil" explains which tablet is split and which is whole. GK_PROTOCOL_REV not bumped (not on schedule). sw cache -armo2line-1216.
- cart-config quote id armodafinil-250-tablets -> armodafinil-160-tablets, merch 25000 -> 21000; file 69,505 -> 69,576 B. Master Dosing unchanged. Unpaid: no P/L, no inventory.

## 2026-12-16 — /krenton/: added HCG 5000 IU × 8 vials (250 IU Mon / Wed / Fri AM fasted, 12-month supply) (Micah pt1412u)

- Request: Micah Dec 16, 2026: "Please add to Kyle's renton protocol and update master spreadsheet." HCG anti-aging dose 250 IU (10u) Mon / Wed / Fri, matching /wporter/, /bcox/ and other clients; 8 × HCG 5000 IU @ $25 = $200.
- Added to CMP/ALL (format from /wporter/ HCG entry), gkSeed (Mon/Wed/Fri AM, rev 5), MINE, CYC, CYCABOUT, NOTES (schedule, mixing, supply), invoice.
- BAC: 7×3 mL Reta + 13×3 mL HGH + 8×2 mL HCG = 76 mL, so BAC 30 mL 2 → 3 vials ($29.97). Shipping unchanged.
- New total $1,369.96 (card $1,411.06). cart-config krenton merch 114998 -> 135997; file 69,441 -> 69,505 B. GK_PROTOCOL_REV 5, sw cache v5. Page-only kr-payfix and shared portal-extras.js unchanged. Unpaid quote; no P/L or inventory.

## 2026-12-15 — /krenton/: added Tadalafil 5 mg × 260 tablets (12-month supply) (Micah pt1406u)

- Request: Micah Dec 15, 2026 7:15 PM: "You forgot tadalafil! Please add it, and update the master sheet for the Holy Trinity stack." Master Cycles Holy Trinity now has a Tadalafil row (row 33).
- Tadalafil: Master Dosing has no tadalafil row, so values come from the older Holy Trinity pages/notes: 5 mg (1 tablet) Mon–Fri oral (ngillan, jemery, jckelley); 260 tablets = 52 weeks × 5; $195 (Micah 2026-11-24 Holy Trinity note, jemery, jckelley; ngillan shows $130 @ $0.50).
- Added to CMP/ALL, gkSeed (Mon–Fri AM, rev 4), MINE, CYC, CYCABOUT, NOTES, invoice. GK_PROTOCOL_REV 4, sw cache v4. Reta ×7, HGH ×13, BAC 2 × 30 mL, shipping unchanged; no TRT.
- New total $1,159.97 (card $1,194.77). cart-config 69,357 -> 69,441 B.

## 2026-12-15 — /krenton/: Retatrutide 2 mg (20u) Mon + Thu AM, 7 vials, 12-month supply (Micah 7:08 PM)

- Request: Micah Dec 15, 2026 7:08 PM (replaces the 7:07 PM flat-Monday choice, never published): Reta 4 mg/week split as 2 mg (20u) Monday AM + 2 mg (20u) Thursday AM, no ramp, 12-month supply = 7 × Reta 30 mg @ $50 = $350.
- Updated CMP/ALL, gkSeed (days Mon+Thu, rev 3), MINE, CYC, CYCABOUT, NOTES (schedule, mixing, supply), invoice line. Ramp text removed everywhere. GK_PROTOCOL_REV 3, sw cache v3.
- BAC: 7×3 + 13×3 = 60 mL, covered exactly by the existing 2 × 30 mL ($19.98), unchanged.
- New total $964.97 (card $993.92). cart-config krenton merch 80498 -> 95498, Reta qty 4 -> 7; file stays 69,357 B.

## 2026-12-15 — /krenton/: new Kyle Renton quote, Holy Trinity minus TRT (Micah pt1403u)

- Request: Micah Dec 15, 2026 6:54 PM: "Build protocol from skills for Kyle Renton, Holy Trinity stack minus TRT, he has his own." Built from /mcarmack/ via /workspace/ledger/scripts/build_krenton.py.
- Cycle 1 · Holy Trinity: Retatrutide 30 mg × 4 @ $50 (Monday AM, Master Dosing ramp from 0.5 mg / 5u), HGH 40 IU × 13 @ $45 (2 IU / 15u, Mon–Fri AM fasted), BAC Water 30 mL × 2 @ $9.99 (51 mL), Shipping $9.99. Total $814.97 (card $839.42). No TRT line, schedule entry or cost; one note says he uses his own TRT.
- Page-only checkout fix (#kr-payfix): quote payment buttons show no prices, 3% fee line without amounts, Venmo link note=Consulting with "Venmo: Make private!". Shared portal-extras.js untouched.
- share/index.html CLIENTS + krenton. cart-config.json 68,908 -> 69,357 B. Unpaid quote: no P/L or inventory.

## 2026-12-15 — /vbernal-quintana/: removed Cycle 2, Cycle 3 and Cycle 4 (Micah pt1398u)

- Request: Micah pt1398u (direct ask; page normally off-limits to rollouts). Built via /workspace/ledger/scripts/vbq_delcycles_1215.py. Removed the Cycle 2 (Pinealon, Epitalon, FOXO4-DRI), Cycle 3 (PT-141, Kisspeptin-10, Oxytocin) and Cycle 4 (DSIP) protocol cards: CYC, CYCABOUT, ALL, MINE, and their inactive gkSeed entries. All three were "quoted · not ordered" with no invoice, quote or Pay now block and no cart-config entry; no payment in pl_sales or site_orders.
- Unchanged: Cycle 1, Energy + GH Axis, Skin & Hair, HGH + Complimentary Modafinil (partly paid), Cycle 8, Armodafinil quote, all invoices/quotes, schedule (active compounds, GK_PROTOCOL_REV 1), cart-config.json (68,908 B, no edge deploy). sw.js cache -delcyc1215. Backups in /workspace/ledger/scripts/backups/*delcyc-20261215.

## 2026-12-15 — /ttomlinson/: Labs tab (hospital panel 12/14/2026, 85/100) + PhenoAge estimate

- Request: Micah pt1386u (direct ask). New ttomlinson/labs-dec2026.js (window.TT_LABS), bio-age.js v4 card + renderLabs line in ttomlinson/index.html, sw.js cache -labs1215. No schedule, dose, price, P/L or inventory change.
- Score: 44 scored, 30x4 + 8x3 + 6x1 = 150 / 176 = 85. High: hematocrit 56.7 (P1 safety flag), hemoglobin 19.3, RBC 6.4, total testosterone >2160, estradiol 130.76, hs-CRP 5.28. NRBC (no value shown), globulin (not reported) and calculated anion gap not scored.
- PhenoAge (Levine 2018) via /workspace/ledger/scripts/phenoage.py: about 43 vs real age 44, likely range about 40 to 47; labelled an estimate. Raw report stays in /workspace/ledger/private (not in repo).

## 2026-12-15 — /vbernal-quintana/: added Armodafinil · 250 Tablets as a second unpaid quote (checkbox cart)

- Request: Micah pt1385u (direct ask; page normally off-limits to rollouts). Built via /workspace/ledger/scripts/add_vbernal_armo.py. Paths: vbernal-quintana/index.html (ALL card, INV, MINE, CYC, CYCABOUT, gkSeed inactive; GK_PROTOCOL_REV NOT bumped, schedule untouched), vbernal-quintana/sw.js (-armo1215), cart-config.json (+ edge copy).
- Quote: Armodafinil 250 mg x 250 tablets @ $1 = $250 + shipping $9.99 = $259.99 (no BAC, oral tablets). Master Dosing: 250 mg (1 tab), As needed (PRN), AM. Existing Retatrutide quote unchanged in price ($219.97); its "2-Day UPS" line renamed "Shipping · 2-Day UPS" so shipping is charged once if both quotes are selected. Unpaid: no P/L, no inventory, not on schedule.

## 2026-12-15 — /mcarmack/: added Cycle 2 · Sleep & Stress as a second quote (checkbox cart)

- Request: Micah pt1381u (trouble sleeping + nightmares). Built via /workspace/ledger/scripts/add_mcarmack_c2.py. Paths: mcarmack/index.html (GK_PROTOCOL_REV 2), mcarmack/sw.js (CACHE v2-20261215), cart-config.json (+ edge copy, 68,706 bytes).
- Quote C2 (Master Cycles cycle 7 + Master Dosing): DSIP 10 mg x1 $25, Epithalon 50 mg x1 $50, Pinealon 10 mg x2 $50, N-Acetyl Selank Amidate 30 mg x1 $40 (PRN AM), BAC 10 mL x2 $9.98, shipping $9.99 = $184.97. Cycle 1 unchanged ($219.97). Both selected: $394.95 (shipping once). C2 compounds inactive on Schedule until Micah adds them. No P/L or inventory (unpaid).

## 2026-12-15 — New client page /mcarmack/ (Molly Carmack, Energy / Fat Loss Boost Optimizer) unpaid quote

- Request: Micah pt1380u (referred by Liz Price; wants Reta for weight loss). Built via /workspace/ledger/scripts/build_mcarmack.py from /tgonzales/ (Reta Monday ramp pattern). Paths: mcarmack/index.html, manifest.json, sw.js (CACHE mcarmack-protocol-v1-20261215), share/index.html CLIENTS, cart-config.json (+ edge copy, 68,187 bytes).
- Quote "Cycle 1 · Energy / Fat Loss Boost Optimizer": Retatrutide 60 mg x1 $100 (Mon AM, 0.5 mg=2.5u start, ramp to 4 mg), MOTS-c 40 mg x1 $50 (M/W/F AM, ~1.67 mg=12.5u, 3 mL), NAD+ 1000 mg x1 $50 (M/W/F AM, 50 mg=25u, 5 mL), BAC 10 mL x2 $9.98, shipping $9.99 = $219.97. Doses from Master Dosing (read 2026-12-15); Reta ramp is Micah's Monday standard. No P/L or inventory (unpaid quote).

## 2026-12-13 — /jlillard/: Master updates (IGF-1 post-workout, AOD Mon–Fri AM fasted, NAD+ $50/vial)

- Request: Micah pt1365u. Master Dosing/Cycles updated (IGF-1 LR3 right after workouts, AOD-9604 Mon–Fri AM fasted, NAD+ sell $50). Rebuilt via build_jlillard.py: Cycle 2 IGF-1/AOD timing text, Cycle 7 NAD+ 2 vials @ $50 (cycle $344.96), all-cycles total $1,679.79. cart-config.json (+ edge copy) NAD+ 2 x 5000 (68177 bytes). Schedule unchanged (only Cycle 1 active). Other client pages untouched.

## 2026-12-13 — Jennifer Lillard portal /jlillard/: 7 saved-cycle quotes + Labs tab (83/100)

- Request: Micah pt1364u ("Build protocol for this client and update her lab blood work from your saved skills. Saved cycles as well"). Built from /swald/ (same 7 Master Cycles, checkbox cart) via /workspace/ledger/scripts/build_jlillard.py. Paths: jlillard/index.html, manifest.json, sw.js (CACHE `jlillard-protocol-v1-20261213`), jlillard/labs-dec2026.js (window.JL_LABS), share/index.html CLIENTS, cart-config.json (+ edge copy).
- Cycles (all open quotes, primary goal first, Fat Loss last because she is at goal weight): C1 Longevity & Anti-Aging $289.97 (on schedule: Cortagen + Cerebrolysin daily AM until empty, FOXO4-DRI M/W/F week 1, Glutathione M/W/F AM), C2 Muscle Building $429.97, C3 Sleep & Stress $184.97, C4 Cognitive (PRN AM) $129.98, C5 Recovery & Healing $179.97, C6 Sexual Health & Hormonal Balance $119.97 (TRT omitted, male only), C7 Fat Loss $244.96 (NAD+ price pending). Doses/days/prices from Master Dosing 12/13. Storage key `biolinked-sched-jlillard-gk-v1`.
- Labs: 22 scored, 13x4 + 6x3 + 3x1 = 73/88 = 83. Flags ALT 36 (H), LDL 104 (H), vitamin D 25 (L); total protein 6.4 and HDL 47 at the edge. QC indices not scored. PhenoAge shows "Needs 5 more" (CRP, lymph %, MCV, RDW, WBC not tested). No P/L or inventory (unpaid quotes).

## 2026-12-12 — Misha Berto (/mberto/) 5-Amino-1MQ replaced with MOTS-c 40 mg

- Request: Micah pt1361u ("Replace with mots c for 5 amino"). Paths: mberto/index.html + mberto/sw.js (cache `-motsc1212`, GK_PROTOCOL_REV 3), cart-config.json (+ edge copy). INV: 5-Amino-1MQ 50 mg $50 -> MOTS-c 40 mg $50; quote stays $249.99 with the -$4.99 Client Discount. Protocol card, ALL, schedule (MOTS-c ~1.67 mg 12.5u, Mon/Wed/Fri AM, 3 mL BAC water), Notes Tip 04 and MINE updated; no 5-Amino references remain. Log: /workspace/ledger/notes/barry-mberto.txt.

## 2026-12-12 — Misha Berto (/mberto/) stack: KLOW removed, discount to $249.99

- Request: Micah pt1360u. Paths: mberto/index.html + mberto/sw.js (cache `-stack1212`, GK_PROTOCOL_REV 2), cart-config.json (+ edge copy). One quote "Cycle 1 · Basic Muscle Building Stack" = CJC/Ipamorelin 2x90 + 5-Amino-1MQ 50 + Reta 60 mg 100 + BAC 4.99 + shipping 9.99 - Client Discount 4.99 = $249.99 (KLOW, IGF-1 LR3, AOD-9604 and the Advanced alternative removed). Schedule: Reta 30 mg MWF (unchanged), CJC/Ipa PM Mon-Fri 500 mcg 10u, 5-Amino M/W/F AM ~1.67 mg 10u; Reta 60 mg listed as next vial, off schedule. Notes Tip 04 rewritten. Log: /workspace/ledger/notes/barry-mberto.txt.

## 2026-12-12 — Shelli (/shelli/) Cycle 1 paid

- Request: Micah pt1359u. Paid $100 (BAC + shipping comped); due $0, no Pay now, shipped 12/11; shelli dropped from cart-config; P/L pl_sales 982-984 + inventory pulled once. Log: /workspace/ledger/notes/barry-shelli.txt.

## 2026-12-11 — "Venmo: Make private!" reminder under Venmo payment options

- Request: Micah pt1346u follow-up ("put in the notes for clients 'make private!'"). Compact small line under every `payButtons()` pay row on all client pages (160 pages incl. dbarajas), under the Venmo button in `bl-portal-shop.js` (?v=25) cart confirm and `product-line/index.html`. Venmo URL memo stays strictly `note=Consulting`. Off-limits vbernal-quintana, rterry, cpauldino untouched. Build scripts assert the template carries it; healthcheck checks `.vmpriv`.

## 2026-12-11 — Venmo note prefill is always "Consulting"

- Request: Micah pt1346u. Every client page (160 slugs + `mpauldino/hb`) `payVenmo()` now sends `note=Consulting` (data-note="Consulting"); `bl-portal-shop.js` (?v=24) and `product-line/index.html` Venmo links use `note=Consulting`; `dbarajas` Venmo button now uses payVenmo. Recipient, no-amount behavior, Apple Pay / card +3% / Zelle unchanged. Off-limits `/vbernal-quintana/`, `/rterry/`, `/cpauldino/` untouched (they pick up the shared shop JS note only). Healthcheck asserts the note. Log: /workspace/ledger/notes/barry-venmo-consulting.txt.

## 2026-12-11 — Wendi Baskin (/wbaskin/) Cycle 1 paid

- Request: Micah pt1343u. Cycle 1 $214.98 marked paid (due $0, no Pay now); wbaskin dropped from cart-config; P/L pl_sales 977-981 + inventory pulled once. Log: /workspace/ledger/notes/barry-wbaskin.txt.

## 2026-12-11 — Shelli (/shelli/) new protocol page

- Request: Micah pt1340u. Paths: `shelli/{index.html,manifest.json,sw.js}` (from current /kmiller/ layout), `share/index.html`, `cart-config.json` (+ edge copy). Open quote $114.98: Retatrutide 60 mg × 1 $100, BAC 10 mL $4.99, shipping $9.99. Monday AM Reta ramp from 0.5 mg (2.5u), Master 60 mg recon 3 mL. Last name and intake unknown.
- Checks: node --check; local chromium + webkit 1280/390 (`bl-render-check.py` + Monday schedule check). Log: /workspace/ledger/notes/barry-shelli.txt.

## 2026-12-10 — Sonya Wald (/swald/) biological-age estimate set to ~42 (single conservative assumption)

- Request: Micah pt1338u ("42 go with"). Paths: `bio-age.js` (single-scenario estimate: no range line, "about N years" wording, conservative-assumption wording), `swald/{labs-dec2026.js,index.html,sw.js}` (estimate = CRP 5 mg/L, lymphocytes 20%; bio-age.js?v=4; cache -20261210d).
- Recomputed: 42.08 at age 46 -> "Estimated ~42", "about 4 years younger than real age 46". Estimate label, 7-real-marker breakdown and auto-switch to exact PhenoAge kept. Rebuild reproduces (no diff).

## 2026-12-10 — Sonya Wald (/swald/) biological-age estimate card

- Request: Micah pt1336u ("I thought we were going biological age as well like mpauldino"; then "do the best you can"). Paths: `bio-age.js` (opt-in estimate mode via `cfg.estimate`; exact card unchanged when all 9 inputs exist), `swald/{labs-dec2026.js,index.html,sw.js}` (bio-age.js?v=3, cache bump).
- Card sits between the Labs subtitle and the score card, same as /mpauldino/. Shows "Estimated ~39 (range 38–41) vs age 46": CRP 0.5/lymph 35% = 37.6, CRP 1/lymph 30% = 39.0, CRP 3/lymph 25% = 40.9 (recomputed in code). Breakdown lists only her 7 real markers. Switches to the exact PhenoAge automatically once CRP and lymphocyte % are filled in.
- Rebuild: `build_swald_1210.py` + `swald_labs_patch.py` reproduce the page with no diff.

## 2026-12-10 — Sonya Wald (/swald/) Labs tab: Labcorp panel 12/07/2026

- Request: Micah pt1335u. Paths: `swald/{labs-dec2026.js,index.html,sw.js}`. Score 86/100 (148 / 172, 43 scored). Flags: creatinine 1.16 H, eGFR 59 L, CO2 18 L (P2, creatine confound), ferritin 28 L (P3, prescriber iron note shown as written).
- Checks: node --check; local then live chromium + webkit 1280/390 (`/workspace/ledger/scripts/swald_labs_verify.py`); `bl-healthcheck.py --only swald`. Log: /workspace/ledger/notes/barry-swald.txt.

## 2026-12-10 — Sonya Wald (/swald/) new protocol page: 7 saved cycles

- Request: Micah pt1333u (build from Master skills + saved cycles). Paths: `swald/{index.html,manifest.json,sw.js}` (from the current /wbaskin/ = kmiller layout), `share/index.html`, `cart-config.json` (+ edge copy). Script: /workspace/ledger/scripts/build_swald_1210.py.
- Cycles from Master Cycles for every intake goal, primary Muscle Building first; doses/recon/days/sell from Master Dosing. 8-week cycles, one at a time; only Cycle 1 on the schedule. Flags (sheet blanks, not guessed) in /workspace/ledger/notes/barry-swald.txt.

## 2026-12-09 — Cash App removed from /vbernal-quintana/, /rterry/, /cpauldino/

- Request: Micah pt1329u ("Yes", Cash App removal only). Paths: `{vbernal-quintana,rterry,cpauldino}/index.html` + `sw.js`. Health check `bl-healthcheck.py`: Cash App exemption list emptied (WARN -> FAIL). Details in CHANGELOG.md.
- Checks and live verification: /workspace/ledger/notes/barry-cashapp-removal-1209.txt.

## 2026-12-09 — HGH 36 IU Master standard + schedule editor draw/recon hardening

- Request: owner (Micah) t1326u/t1327u. Paths: `bl-dosing.js` (HGH 36 iu row), `bl-dose-slider.js`, `schedule-editor-ds.js`, `schedule-engine-ds.js`, `*/index.html` + `*/sw.js` version/cache bumps (off-limits pages skipped). Details in CHANGELOG.md.
- Checks: node --check; local chromium + webkit 1280/390 on /rgreen/ (saved "11units" card, Add from master HGH 36 IU). Live checks and health check after merge: /workspace/ledger/notes/barry-rgreen.txt.

## 2026-12-09 — Cash App removed from all payment options

- Request: Micah pt1324u. Paths: 158 `*/index.html` client/template pages (+ `sw.js` caches), `portal-extras.js`, `bl-portal-shop.js`, `applepay.js`, `product-line/index.html`, `supabase/functions/{create-payment-intent,order-confirm,_shared/order-email.ts}`, `tools/tests/*`, `AGENTS.md`. Details in CHANGELOG.md. Script: /workspace/ledger/scripts/bl-remove-cashapp-pages.py.
- Left (off-limits): `/vbernal-quintana/`, `/rterry/`, `/cpauldino/` still have Cash App markup (health check WARNs).
- Checks: node --check on changed JS; local chromium + webkit 1280/390 on 11 pages (0 Cash App, no overflow, no JS errors); live checks after merge in /workspace/ledger/notes/barry-cashapp-removal-1209.txt.

## 2026-12-09 — Wendi Baskin (/wbaskin/) new custom protocol page

- Request: owner t1322u (Micah). Paths: `wbaskin/{index.html,manifest.json,sw.js}` (from the current /kmiller/ layout), `share/index.html`, `cart-config.json` (+ edge copy). Script: /workspace/ledger/scripts/build_wbaskin_1209.py.
- Custom doses (Micah's, not Master): Retatrutide 60 mg, 3 mL, 2 mg (10u) Mon/Wed/Fri AM (30 doses, 10 weeks); 5-Amino-1MQ 50 mg, 2.5 mL, 2 mg (10u) Mon/Wed/Fri AM (25 doses, covers 8 weeks); MOTS-c 40 mg, 3 mL, ~1.67 mg (12.5u) Mon/Wed/Fri AM (24 doses, 8 weeks). Quote: 1 vial each (qty assumed), Master prices $100/$50/$50, BAC 10 mL $4.99, shipping $9.99 = $214.98. No P/L or inventory change.
- Checks: see /workspace/ledger/notes/barry-wbaskin.txt. Commit/merge/deploy states recorded there.

## 2026-12-09 — Zachery (/zmiera/) BAC water removed from quote

- Request: Micah. Paths: `zmiera/index.html`, `zmiera/sw.js`, `cart-config.json` (+ edge-function copy). New quote total $489.99. Details in CHANGELOG.md.

## 2026-12-09 — Zachery (/zmiera/) quotes replaced with the new quote

- Request: owner t1320u. Paths: `zmiera/index.html`, `zmiera/sw.js`, `cart-config.json` (+ edge-function copy). Details in CHANGELOG.md. Script: /workspace/ledger/scripts/build_zmiera_1209.py.
- Checks: node --check; local chromium + webkit 1280/390 (fresh and saved-device states); live cache-bust and health check --only zmiera after merge.

## 2026-12-07 — Paul (/pcress/) Cycle 3: regular Adamax 5 mg, add Armodafinil, cognitive trio PRN

- Owner t1300u + follow-ups (Micah): "update the adamax to just regular for this one and add armodaflia 50 tablets"; regular Adamax 5 mg at the Master Dosing sheet price $25; Adamax, N-Acetyl Semax Amidate and N-Acetyl Selank Amidate all "As needed (PRN), AM".
- Cycle 3 · Cognitive Enhancement quote: "1× N-Acetyl Adamax Amidate 5 mg" ($50, recon 1 mL, 500 mcg = 10u, M/W/F AM) → "1× Adamax 5 mg" ($25, recon 2 mL, 250 mcg = 10u, As needed (PRN), AM). Added "Armodafinil · 250 mg × 50 tablets @ $1" ($50). Semax/Selank sub lines now "As needed (PRN), AM". Total $150 → $175.
- Protocol cards (ALL) + gkSeed: same PRN change (cad PRN, days []), Adamax renamed/re-dosed, Armodafinil card added (oral, Master notes: half tablet first 5–10 doses, max 5 days a row then 48-hour break). Semax note "so three days a week holds the effect" removed. Cycle 3 timingReference text updated (not rendered).
- Timing renderer: a PRN label that already ends in ", AM" is no longer followed by " · AM".
- Saved schedules: page-local sync takes seed names (old "N-Acetyl Adamax Amidate" → "Adamax · 5 mg") and adds the inactive Armodafinil seed entry when missing. GK_PROTOCOL_REV 1→2. sw.js CACHE `-cog1207`.
- cart-config.json (+ edge copy): pcress cycle-3 merch 15000 → 17500, Adamax 5 mg $25, Armodafinil 50 × $1.
- Cycles 1, 2, 4–6 untouched.

## 2026-12-07 — Rocky Holm Cycle 2 + Collin Reidle Cycle 1 marked paid

- Owner t1285u (Micah: "rocky and Collin are paid and yes log"). /rholm/ Cycle 2 · Retatrutide 60 mg ($214.98, card 12/6) and /creidle/ Cycle 1 · Fat Loss ($119.99, Venmo) set to status paid with the ✔ Paid label; PAID/DUE: rholm 364.97/0, creidle 119.99/0. Schedules and doses unchanged (GK_PROTOCOL_REV not bumped).
- Both quotes dropped from cart-config.json (and the edge-function copy) so they cannot be charged again. sw.js CACHE bumped for rholm and creidle only.
- P/L (Supabase): pl_sales 958, 961, 962 (RHOLM-C2-PAID-PULL-20261207); 959, 963, 964 (CREIDLE-C1-PAID-PULL-20261207); 960 Annaleah free Tesa 20 mg replacement (ANNALEAH-TESA20-REPLACEMENT-PULL-20261207).

## 2026-12-07 — Kyle Nelson: SCH_ON_REV also after cloud schedule sync
- Follow-up to #403: synced on-maps overwrote the local adoption of Gorilla Stack compounds. csApply now merges them. Details in CHANGELOG.md.
- Paths: `knelson/index.html`, `knelson/sw.js`.
- Checks: node --check; live cache-bust; health check --only knelson; chromium + webkit 1280+390, including a stale cloud/local on-map.

## 2026-12-07 — Kyle Nelson: SCH_ON_REV so Gorilla Stack shows on existing devices
- Follow-up to #402: saved schedule-on maps from before the Gorilla Stack was added back left those compounds under "Not on schedule." Page-only SCH_ON_REV=2 adopts them. Details in CHANGELOG.md.
- Paths: `knelson/index.html`, `knelson/sw.js`.
- Checks: node --check; live cache-bust; health check --only knelson; chromium + webkit 1280+390 with a fresh profile (compounds on their days).

## 2026-12-07 — Kyle Nelson: fleet layout, full Gorilla Stack entries
- Request: owner t1276u, same layout as the new protocol/skills, add the Gorilla Stack compounds back to his list as full entries (not a summary, not the old custom page).
- Paths: `knelson/index.html`, `knelson/sw.js`. gorilla-stack.html unchanged and still linked from the More menu. No P/L changes. Details in CHANGELOG.md.
- Checks: node --check; live cache-bust; health check --only knelson (Pages checked > 0); chromium + webkit 1280+390.

## 2026-12-07 — Kyle Nelson: original detailed protocol restored
- Request: owner t1275u, restore original content word for word from git history; only add the Reta schedule and paid Order 2.
- Paths: `knelson/index.html` (from 14f7f7e99 + Order 2 + current 10u Mon/Thu card), `knelson/sw.js`. Details in CHANGELOG.md.
- Checks: node --check; live cache-bust; health check --only knelson; chromium + webkit 1280+390.

## 2026-12-07 — Kyle Nelson: Gorilla Stack restored to main protocol
- Request: owner t1273u, put the original Gorilla Stack back on Kyle's protocol; keep the new Reta dose; leave invoices and P/L alone.
- Paths: `knelson/index.html`, `knelson/sw.js`. Details in CHANGELOG.md.
- Checks: node --check; health check --only knelson; live cache-busted 1280+390 Chromium+WebKit.

## 2026-12-07 — Kyle Nelson Order 2 paid pickup (2× Reta 60 mg)
- Request: owner t1272u, update protocol from skills, log P/L and pull inventory, pickup (no shipping).
- Paths: `knelson/index.html`, `knelson/sw.js`. Ledger: pl_sales tag KNELSON-O2-PAID-PULL-20261207. Details in CHANGELOG.md.
- Checks: node --check; health check --only knelson; live cache-busted 1280+390 Chromium+WebKit.

## 2026-12-05 — Ken Miller Cycle 1 paid in full and shipped
- Request: owner t1252u, paid and shipped, update page and pull inventory.
- Paths: `kmiller/index.html`, `kmiller/sw.js`, `cart-config.json` (+ edge-function copy). Ledger: pl_sales tag KMILLER-C1-PAID-PULL-20261205. Details in CHANGELOG.md.
- Checks: node --check; health check --only kmiller; live cache-busted verify.

## 2026-12-05 — Ken Miller Mon–Fri Wolverine/Cartalax + mpauldino parity audit
- Request: t1249u/t1250u — make /kmiller/ match /mpauldino/ updates; set Wolverine and Cartalax Mon–Fri on the Master sheet and on Ken's schedule.
- Paths: `kmiller/index.html`, `kmiller/sw.js`. Master Dosing sheet cells G34 and G39 only. Details in CHANGELOG.md.
- Open: none for this page. Site-wide /bl-dosing.js regen deferred so other client pages are not bumped.
- Checks: node --check; health check --only kmiller; live cache-busted 1280+390 Chromium+WebKit.

## 2026-12-05 — Ken Miller new portal /kmiller/
- Request: owner t1245u asked for a protocol for Ken Miller (C1 fracture from skiing): Wolverine 10 mg x2, Cartalax 20 mg x1, GHK-Cu 50 mg, CJC-IPA 10 mg x2. t1246u: Wolverine and Cartalax recon 2 mL, dose 1 mg, PM in the Master sheet.
- Paths: `kmiller/`, `share/index.html`, `protocols/index.html`, `admin-customers.html`, `cart-config.json` (+ edge-function copy). Details in CHANGELOG.md.
- Open: Cartalax days not in the Master sheet (not scheduled); GHK-Cu quantity assumed 1 vial.
- Checks: node --check on inline scripts and sw.js; local render at 390 and 1280 (home tiles, protocol, schedule, invoice) with no page errors or horizontal scroll. Health check and live verification recorded in the PR.

## 2026-12-04 — Dose slider rollout (branch rollout-dose-slider-1204)
- Owner t1235u. Paths: schedule-editor-ds.js v6, schedule-engine-ds.js v6 (old shared files unchanged for vbernal-quintana), bl-dose-slider.js v7, 153 index.html + sw.js. Skipped cpauldino, mp-gold, nprince, rhurst. Checks: before/after schedule snapshots (fresh + old saved), WebKit 390 + Chromium 1280.

## 2026-12-04 — Dose slider v6, /mpauldino/ (branch mpauldino-slider6-1204)
- Recon fallback from the Master sheet; `bl-dose-slider.js` v6, `schedule-editor.js` v10, sw `-doseslider6`. Doses untouched.

## 2026-12-04 — Dose slider v5, /mpauldino/ (branch mpauldino-slider5-1204)
- Request: owner (Micah) t1230u, match the calculator slider, drop the syringe picker, show doses per vial.
- Paths: `bl-dose-slider.js` (v5), `mpauldino/index.html`, `mpauldino/sw.js` (`-doseslider5`). Doses untouched.
- Checks: node --check; Chromium + WebKit at 390/1280 with save endpoints mocked; old saved schedule.

## 2026-12-04 — Dose slider v4, /mpauldino/ (branch mpauldino-slider4-1204)
- Request: owner (Micah) t1229u, all ten tester findings, mpauldino only.
- Paths: `bl-dose-slider.js` (v4), `mpauldino/schedule-editor.js` (v9), `mpauldino/index.html` (gkPushNow 409 retry), `mpauldino/sw.js` (`-doseslider4`). Doses untouched.
- Checks: node --check; Chromium + WebKit at 390/1280 with save endpoints mocked (no writes to the live schedule); all 56 rows; 409 simulation; old saved schedule.

## 2026-12-04 — Dose slider v3, /mpauldino/ (branch mpauldino-slider3-1204)
- Request: owner (Micah) t1224u: plain-number recon bug / stale 12u, and the same editor on existing compounds with Reset to protocol.
- Paths: `bl-dose-slider.js` (v3), `mpauldino/schedule-editor.js` (v8), `mpauldino/index.html`, `mpauldino/sw.js` (`-doseslider3`). Doses untouched.
- Checks: node --check; Chromium + WebKit at 390/1280 with the save endpoints mocked (no writes to the live schedule); all 56 rows x recon edits; existing-card edit, save, reload.

## 2026-12-04 — Dose slider v2, /mpauldino/ (branch mpauldino-dose-slider2-1204)
- Request: owner (Micah) t1223u, fixes from first-time-user review; every compound in the Add compound drop-down.
- Paths: `bl-dose-slider.js` (v2), `mpauldino/schedule-editor.js` (v7), `mpauldino/index.html`, `mpauldino/sw.js` (`-doseslider2`), `calc-feedback.js` (toast guard). Doses untouched.
- Checks: node --check; local and live 390/1280, all 56 drop-down rows.

## 2026-12-04 — /mpauldino/ dose slider pilot (branch mpauldino-dose-slider-1204)
- Request: owner (Micah) t1219u/t1220u, slider on the Add compound form, pilot on Mpauldino only.
- Paths: new `bl-dose-slider.js`; `mpauldino/schedule-editor.js` (v6), `mpauldino/index.html`, `mpauldino/sw.js` (`-doseslider1`). Doses untouched.
- Checks: node --check; local 390/1280; live 390/1280 after merge with fresh storage.

## 2026-12-03 — Erica Reta 10u Mon/Thu (branch erica-reta-10u-mth-1203)
- Request: owner (Micah) t1218u, /erica/ schedule Monday and Thursday 10 units.
- Paths: `erica/index.html`, `erica/sw.js` (`-reta10u1203`). Custom 10 mL dilution kept; 10u = 0.6 mg. Invoice untouched. Rev 1→2.
- Checks: node --check; live 1280/390 after merge, fresh and old saved schedule.

## 2026-12-15 — /ttomlinson/: TRT lowered to 50 mg (20u) Mon / Thu

- Request: Micah approved Dec 15, 2026 6:14 PM after the 12/14 labs (total T >2160, estradiol 130.8, hematocrit 56.7; target about 1,000). TRT Cypionate 250 mg/mL 10 mL: 75 mg (30u, 0.30 mL) Mon/Wed/Fri AM -> 50 mg (20u, 0.20 mL) Mon/Thu AM.
- Paths: ttomlinson/index.html (CMP + ALL card, protocol notes, MINE, CYC, CYCABOUT timingReference, NOTES Note 05, gkSeed dose/draw/days, GK_PROTOCOL_REV 2->3, labs script ?v=2), ttomlinson/labs-dec2026.js (one added line in the review summary), ttomlinson/sw.js (CACHE -trt1215, labs v2). Script: /workspace/ledger/scripts/ttomlinson_trt_mth_1215.py.
- Unchanged: other compounds, invoice/prices, P/L, inventory. Supabase member_state ttomlinson/schedule is the legacy format (no compounds array), so the DS engine ignores it.

## 2026-12-15 — /ttomlinson/: Labs tab "What's driving your thick blood" section

- Request: Micah pt1400u (Dec 15, 2026 6:22 PM). Plain-English section on the Labs tab explaining why smoking (weed included) thickens Thomas's blood on top of TRT, the clot/stroke/heart risks, what helps (stop or edibles, 50 mg Mon/Thu TRT, doctor-ordered phlebotomy, water, sleep-apnea check), diet/estradiol 130.76/hs-CRP 5.28, and recheck in ~6 weeks drawn before a shot.
- Paths: ttomlinson/labs-dec2026.js (new `explain` block), ttomlinson/index.html (renderLabs renders `explain` after the marker sections; scoped `.tt-explain` CSS; labs script ?v=3), ttomlinson/sw.js (CACHE -labsweed1215, labs v3). Script: /workspace/ledger/scripts/ttomlinson_labs_weed_1215.py.
- Score unchanged (85/100). No dose, compound, price, P/L or inventory changes.
