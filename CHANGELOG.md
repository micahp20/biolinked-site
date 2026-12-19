## 2026-12-18 — mbrower: new Michelle Brower portal, 3 saved-cycle quotes (Micah pt1523u)

- Request: "Build protocol off the skill set and save cycles for Michelle Brower. Cycle 1: longevity and anti-aging. Cycle 2: skin and beauty. Cycle 3: cognitive stack".
- /mbrower/ built from /tbrower/ multi-cycle checkbox-cart layout via /workspace/ledger/scripts/build_mbrower.py. Cycle make-up from live Master Cycles; doses/recon/timing/prices from live Master Dosing.
- Cycle 1 Longevity & Anti-Aging $1,004.95 (FOXO4-DRI 10 mg x1, Glutathione 1500 mg x16 (12-month supply), SS-31 50 mg x2, HGH 40 IU x9 women (12-month supply), BAC 30 mL x4, shipping). Cycle 2 Skin & Beauty $119.97 (AHK-Cu 50 mg x1, GHK-Cu 50 mg x2, Melanotan I 10 mg x1, BAC 10 mL x2, shipping). Cycle 3 Cognitive Enhancement $229.98 (N-Acetyl Semax Amidate, N-Acetyl Selank Amidate, N-Acetyl Adamax Amidate, Armodafinil 250 mg x50 @ $2, BAC 10 mL x1, shipping). Quoted total $1,354.90; paid $0.
- Schedule shows Cycle 1 only. Cycle 3 cognitive compounds PRN AM, off fixed days. Melanotan I has no days on either Master sheet, so it is left unscheduled (flagged). Added ['mbrower','f','Michelle Brower'] to share CLIENTS. cart-config + edge create-payment-intent cart-config updated. GK_STORAGE biolinked-sched-mbrower-gk-v1, SW cache mbrower-protocol-v1-20261218. Unpaid quotes: no P/L, no inventory.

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

## 2026-12-18 — /slindner/ Cycle 8 Retatrutide + Wolverine quote; /lcanino/ Cycle 9 Tirzepatide quote (Micah pt1508u)

- Request: Micah Dec 18 6:50 AM: Scott and Lisa (husband and wife) protocol update — Retatrutide 30 mg x2 for Scott, Tirzepatide x2 for Lisa, shipping charged once on Lisa's quote only; 6:53 AM add Wolverine (BPC-157 + TB-500) 10 mg x2 to Scott's quote at 500 mcg Mon–Fri PM (client override, Master untouched); 6:54 AM no BAC water on either quote; 6:51 AM Tirzepatide dosing = Retatrutide ramp (Master Dosing row 5 updated).
- /slindner/: new unpaid "Cycle 8 · Retatrutide + Wolverine": Reta 30 mg x2 $100 + Wolverine 10 mg x2 $60 + "Ships together with Lisa's order · no shipping charge" $0 = $160.00. Schedule: Wolverine 500 mcg (10u), 2 mL, Mon–Fri PM (one-time switch-on for saved schedules). GK_PROTOCOL_REV 3.
- /lcanino/: new unpaid "Cycle 9 · Tirzepatide": Tirzepatide 30 mg x2 $100 + 2-Day UPS $9.99 = $109.99. Tirz 30 mg / 3 mL, Monday AM ramp 0.5/0.5/1/2/3/4 mg. Schedule: Tirzepatide Monday AM (one-time switch-on). GK_PROTOCOL_REV 3. Labs/bio-age and existing cycles unchanged.
- cart-config.json + edge cart-config regenerated (both quotes added).
- No P/L or inventory changes (unpaid quotes).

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

## 2026-12-16 — Intake auto-email: 1-line compound descriptions + intake quick wins from the Papi review (Micah approved, pt1482u)

- intake-confirm auto-email (`_shared/intake-protocol-email.ts`): every compound and BAC row shows a muted 1-line plain-English description (`.item-sub`, 12px gray) under its bold name, condensed from the Master Dosing "Definition" column. No dosing/recon text; "(12-month supply)" kept on Glutathione 1500 mg x16 and HGH 40 IU; sender stays BioLinked Solutions only.
- Subject: 1–2 cycles listed, 3+ cycles "— N Selected Cycles" (no mid-word cut). Female + only Holy Trinity: "Your BioLinked Intake — Custom Protocol Options".
- Primary Focus pill (form field "Primary Goal" or "Primary Focus") beside Profile; "$19.99 intake fee ... credits toward your first order" note under the CTA; BAC Water counted in bottles.
- Test detection (`intake-confirm`): only "[TEST]..." or the standalone word "test" counts, so "Testa" is a real client; greeting cleanup follows the same rule.
- intake/index.html and intake.html (in sync): success screen says the starting research quote email is on its way (check spam/promotions, reply with chosen cycle(s)); email format validation with inline error; "Previous Reactions" and "Anything else we should know?" optional; required * on sleep hours; Female hides + unchecks Holy Trinity (Men Only) in focus areas and primary focus; "No significant conditions" mutually exclusive; $20 credit copy -> $19.99; failed/invalid optional bloodwork uploads show an inline warning and no longer block submit.
- Tests: tools/intake-auto-email-test.ts all pass incl. new checks; node --check inline JS OK; Chromium 1280/390 on both intake URLs pass (/workspace/intake-auto-email/qw/test.py).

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
## 2026-12-16 — intake-confirm: automated starting research quote email to the client (Micah approved, pt1473u)

- After an intake is saved, `intake-confirm` now emails the client (from BioLinked Solutions <admin@biolinkedsolutions.com>, reply-to admin@) an itemized starting quote for each Master Cycle they checked: compound, qty, line price, BAC water, shipping $9.99, Venmo/Zelle estimated total and Card/Apple Pay total (+3%). No dosing text, no personal name.
- All 10 Master Cycles supported (labels matched with or without emoji; "Sleep & Stress Relief" and "Sleep & Stress"). Male/female from the intake `Sex` answer: Longevity HGH 40 IU (12-month supply) 9 vials women / 13 men; Testosterone Cyp in Sexual Health ($100/vial) and Holy Trinity ($120/vial) is male only. Unknown sex shows Women and Men versions where they differ.
- Glutathione 1500 mg x16 and HGH 40 IU show "(12-month supply)". CTA and RUO disclaimer as approved.
- No recognized cycle: polite "We received your intake" confirmation. Test intakes ([TEST]) send the client email only to admin@. Owner notification, DB save and bloodwork links unchanged; `emails` JSONB now records owner and client results; response adds `client_email`.
- Catalog + builder: `supabase/functions/_shared/intake-protocol-email.ts`; tests: `deno run --allow-write --allow-read tools/intake-auto-email-test.ts`.
- BAC: 10 mL ($4.99) bottles up to 30 mL needed, 30 mL ($9.99) bottles above.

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

## 2026-12-15 — /ttomlinson/: Labs tab "What's driving your thick blood" section

- Request: Micah pt1400u (Dec 15, 2026 6:22 PM). Plain-English section on the Labs tab explaining why smoking (weed included) thickens Thomas's blood on top of TRT, the clot/stroke/heart risks, what helps (stop or edibles, 50 mg Mon/Thu TRT, doctor-ordered phlebotomy, water, sleep-apnea check), diet/estradiol 130.76/hs-CRP 5.28, and recheck in ~6 weeks drawn before a shot.
- Paths: ttomlinson/labs-dec2026.js (new `explain` block), ttomlinson/index.html (renderLabs renders `explain` after the marker sections; scoped `.tt-explain` CSS; labs script ?v=3), ttomlinson/sw.js (CACHE -labsweed1215, labs v3). Script: /workspace/ledger/scripts/ttomlinson_labs_weed_1215.py.
- Score unchanged (85/100). No dose, compound, price, P/L or inventory changes.

## 2026-12-15 — /vbernal-quintana/: removed Cycle 2, Cycle 3 and Cycle 4 (Micah pt1398u)

- Request: Micah pt1398u (direct ask; page normally off-limits to rollouts). Built via /workspace/ledger/scripts/vbq_delcycles_1215.py. Removed the Cycle 2 (Pinealon, Epitalon, FOXO4-DRI), Cycle 3 (PT-141, Kisspeptin-10, Oxytocin) and Cycle 4 (DSIP) protocol cards: CYC, CYCABOUT, ALL, MINE, and their inactive gkSeed entries. All three were "quoted · not ordered" with no invoice, quote or Pay now block and no cart-config entry; no payment in pl_sales or site_orders.
- Unchanged: Cycle 1, Energy + GH Axis, Skin & Hair, HGH + Complimentary Modafinil (partly paid), Cycle 8, Armodafinil quote, all invoices/quotes, schedule (active compounds, GK_PROTOCOL_REV 1), cart-config.json (68,908 B, no edge deploy). sw.js cache -delcyc1215. Backups in /workspace/ledger/scripts/backups/*delcyc-20261215.
## 2026-12-15 — /ttomlinson/: TRT lowered to 50 mg (20u) Mon / Thu

- Request: Micah approved Dec 15, 2026 6:14 PM after the 12/14 labs (total T >2160, estradiol 130.8, hematocrit 56.7; target about 1,000). TRT Cypionate 250 mg/mL 10 mL: 75 mg (30u, 0.30 mL) Mon/Wed/Fri AM -> 50 mg (20u, 0.20 mL) Mon/Thu AM.
- Paths: ttomlinson/index.html (CMP + ALL card, protocol notes, MINE, CYC, CYCABOUT timingReference, NOTES Note 05, gkSeed dose/draw/days, GK_PROTOCOL_REV 2->3, labs script ?v=2), ttomlinson/labs-dec2026.js (one added line in the review summary), ttomlinson/sw.js (CACHE -trt1215, labs v2). Script: /workspace/ledger/scripts/ttomlinson_trt_mth_1215.py.
- Unchanged: other compounds, invoice/prices, P/L, inventory. Supabase member_state ttomlinson/schedule is the legacy format (no compounds array), so the DS engine ignores it.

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

## 2026-12-12 — Shelli (/shelli/) Cycle 1 marked paid

- Request: Micah (pt1359u): Shelli paid $100 of the $114.98 quote (BAC + 2-Day UPS shipping comped); label shipped 12/11. Paths: shelli/index.html + shelli/sw.js (invoice status paid, PAID=100, DUE=0, no Pay now, lines sum to $100, shipped note; Reta Monday ramp schedule unchanged), cart-config.json (+ edge copy; shelli dropped).
- P/L pl_sales 982-984 tag SHELLI-PAID-PULL-20261211; inventory pulled once (Reta 60 mg 9->8, BAC 10 mL 112->111). Details in /workspace/ledger/notes/barry-shelli.txt.

## 2026-12-11 — Client reminder "Venmo: Make private!" next to Venmo options

- Request: Micah pt1346u follow-up. Paths: client `*/index.html` + `*/sw.js` (cache `-venmopriv1211`), `bl-portal-shop.js` (?v=25), `product-line/index.html`. Reminder is separate small text (no prices on buttons, no change to the Venmo memo `Consulting`).

## 2026-12-11 — Venmo payment note is now "Consulting" everywhere

- Request: Micah pt1346u ("Let's do consulting"). Paths: all client `*/index.html` + `*/sw.js` (cache suffix `-venmo1211`; off-limits vbernal-quintana, rterry, cpauldino excluded), `mpauldino/hb/index.html`, `bl-portal-shop.js` (?v=24), `product-line/index.html`. Venmo link prefills `note=Consulting` regardless of quote label; amount stays unfilled on the app deep link; Venmo can't force Private, so that stays a sender-side toggle.

## 2026-12-11 — Wendi Baskin (/wbaskin/) Cycle 1 marked paid

- Request: Micah (pt1343u, confirmed Wendi paid $214.98 quote by card / Apple Pay, site_order 2bfe6893). Paths: `wbaskin/{index.html,sw.js}` (invoice status paid, `PAID=214.98, DUE=0`, no Pay now; schedule unchanged, no shipped marker), `cart-config.json` (+ edge copy; wbaskin dropped).
- P/L pl_sales 977-981 tag WBASKIN-PAID-PULL-20261211 and inventory pulled once (details in /workspace/ledger/notes/barry-wbaskin.txt). 3% card fee not booked as a line (same as Rocky).

## 2026-12-11 — Shelli (/shelli/) new protocol page

- Request: Micah pt1340u ("Build protocol for Shelli … Reta 60mg $100 only on the quote"; last name unknown, no intake). Paths: `shelli/{index.html,manifest.json,sw.js}` (from current /kmiller/, no Cash App; storage `biolinked-sched-shelli-gk-v1`, cache `shelli-protocol-v1-20261211`), `share/index.html` CLIENTS, `cart-config.json` (+ edge copy).
- Quote (unpaid; no P/L row, no inventory pull): Retatrutide 60 mg × 1 @ $100 + BAC Water 10 mL $4.99 (3 mL needed) + Shipping 2-Day UPS $9.99 = $114.98.
- Master Dosing 60 mg row: 3 mL BAC (20 mg/mL), start 0.5 mg = 2.5u. Schedule: one Monday AM shot (Micah Reta standard 2026-12-01), ramp 0.5 mg (2.5u) wk 1–2, 1 mg (5u) wk 3, 2 mg (10u) wk 4, 3 mg (15u) wk 5, 4 mg (20u) wk 6+ held to goal weight; one vial ≈ 18 weeks. Schedule seeds the 0.5 mg starting dose.
- Build: `/workspace/ledger/scripts/build_shelli.py`.

## 2026-12-10 — Sonya Wald (/swald/) biological-age estimate set to ~42 (single conservative assumption)

- Request: Micah pt1338u ("42 go with"). Paths: `bio-age.js` (single-scenario estimate: no range line, "about N years" wording, conservative-assumption wording), `swald/{labs-dec2026.js,index.html,sw.js}` (estimate = CRP 5 mg/L, lymphocytes 20%; bio-age.js?v=4; cache -20261210d).
- Recomputed: 42.08 at age 46 -> "Estimated ~42", "about 4 years younger than real age 46". Estimate label, 7-real-marker breakdown and auto-switch to exact PhenoAge kept. Rebuild reproduces (no diff).

## 2026-12-10 — Sonya Wald (/swald/) biological-age estimate card

- Request: Micah pt1336u ("I thought we were going biological age as well like mpauldino"; then "do the best you can"). Paths: `bio-age.js` (opt-in estimate mode via `cfg.estimate`; exact card unchanged when all 9 inputs exist), `swald/{labs-dec2026.js,index.html,sw.js}` (bio-age.js?v=3, cache bump).
- Card sits between the Labs subtitle and the score card, same as /mpauldino/. Shows "Estimated ~39 (range 38–41) vs age 46": CRP 0.5/lymph 35% = 37.6, CRP 1/lymph 30% = 39.0, CRP 3/lymph 25% = 40.9 (recomputed in code). Breakdown lists only her 7 real markers. Switches to the exact PhenoAge automatically once CRP and lymphocyte % are filled in.
- Rebuild: `build_swald_1210.py` + `swald_labs_patch.py` reproduce the page with no diff.

## 2026-12-10 — Sonya Wald (/swald/) Labs tab: Labcorp panel 12/07/2026

- Request: Micah pt1335u (upload Sonya's bloodwork; direct ask = approval to publish the Labs tab). Paths: `swald/labs-dec2026.js` (new, window.SW_LABS), `swald/index.html` (script tag, `var LABS=window.SW_LABS||null`, `labTip` honors `nodef` for the ranked-findings rows), `swald/sw.js` (asset + cache bump).
- Panel: 43 markers scored, 27 x 4 + 12 x 3 + 4 x 1 = 148 / 172 = 86. Not scored (calculated): BUN/creatinine ratio, globulin, VLDL, free testosterone. PhenoAge not shown (no CRP or lymphocyte %). Prescriber note "iron bisglycinate 25mg PO daily" and the handwritten targets shown as written; no physician or account identifiers on the page.
- Not changed: cycles, doses, schedule, invoice, prices, Stripe, cart-config. `build_swald_1210.py` now applies `swald_labs_patch.py` so a rebuild keeps the Labs tab.

## 2026-12-10 — Sonya Wald (/swald/) new protocol page

- New intake (2026-12-09, 46 F, primary goal Muscle Building; all 7 goals ticked). Seven quotes from the Master Cycles sheet, primary first: C1 Muscle Building $429.97, C2 Fat Loss $244.96 (+ NAD+ price pending), C3 Cognitive $129.98, C4 Recovery & Healing $179.97, C5 Longevity $289.97, C6 Sexual Health (TRT omitted: male-only on the sheet) $119.97, C7 Sleep & Stress $184.97. Checkbox cart (eprice pattern), shipping once. BAC = ceil(mL/10) × 10 mL.
- Schedule: Cycle 1 only (CJC/Ipa Mon–Fri PM, KLOW Mon–Fri AM, 5-Amino-1MQ M/W/F AM); IGF-1 LR3 + AOD-9604 unscheduled (Master has no days/timing). Cycles 2–7 future. Cognitive compounds PRN AM. Latex-allergy note in Notes & Tips. Bloodwork tile empty (not received yet).

## 2026-12-09 — Cash App removed from /vbernal-quintana/, /rterry/ and /cpauldino/

- Owner (Micah, pt1329u "Yes"): remove Cash App from the three formerly off-limits pages too. Approval covers ONLY the Cash App removal.
- Same edit as #415 on each page: removed the "Pay with Cash App" button from `payButtons()`, the `cashapp` key from `var PAY`, the `.paybtn.ca` CSS and the Cash App sentence in the hand-off comment. Venmo and Zelle kept; Vanessa's own card / Apple Pay balance buttons kept; nothing added to Cassidy's page.
- Shared-asset cache-busters brought to current main (files unchanged, so the three pages now load the Cash App-free shared JS): portal-extras.js v8 (Vanessa was v3, Roman v7), bl-portal-shop.js v23 (Vanessa was v18, Roman and Cassidy v22), applepay.js cart6 (Vanessa was v2). sw.js CACHE suffix `-cashapp0` on all three.
- No prices, doses, schedules, invoices, layout, or Cassidy billing/inventory logic changed.

## 2026-12-09 — HGH 36 IU Master standard (3 mL / 2.4 IU men / 1.2 IU women) + schedule editor hardening

- Owner (Micah, via t1326u/t1327u + follow-up): on /rgreen/ the saved "HGH · 36 IU vial" card showed a blank Reconstitution, Syringe Units "11units" and a frozen 0 slider; Add from master pre-filled the text "per recon" and left the slider off. New standard: HGH 36 IU vial = 3 mL BAC (12 IU/mL), men 2.4 IU = 20u, women 1.2 IU = 10u (rounded up to an even unit count), AM fasted. Master Dosing sheet row 19 updated (D19:F19 only).
- `/bl-dosing.js`: HGH 36 iu row only (bac "3 mL", dose "2.4 IU men / 1.2 IU women", units "20u men / 10u women"); other sheet drift deliberately NOT pulled in. Version ?v=5.
- `/bl-dose-slider.js` (?v=9): `cleanDraw()` treats "11units", "11 units", "11 u", "11U" as "11u" in the validator, unit parser and normalize (no more "can only be a number" error / frozen slider). Exported as BLDoseSlider.cleanDraw.
- `/schedule-editor-ds.js` (?v=8): saved draws are shown/edited in the clean "11u" form (card header, editor field, findForEdit); master-list recon placeholder text such as "per recon" is treated as missing (blank field, normal "enter the reconstitution volume" prompt) instead of being pre-filled. `/schedule-engine-ds.js` (?v=7): a saved draw with a unit word is read as "11u" (format only).
- Pages: version params + sw.js CACHE suffix `-hgh36-1209` on every page that loads these assets (not /vbernal-quintana/, /rterry/, /cpauldino/: off-limits). No client's dose, days, recon or schedule seed changed; /rgreen/ seed unchanged (his HGH entry is a saved user-added card, not a seed row; GK_PROTOCOL_REV not bumped).
- Sweep: no gkSeed draw with a unit word and no "per recon" recon on any page; only the shared master list had "per recon" (HGH 24 iu and old 36 iu rows; 24 iu row still blank in the sheet).

## 2026-12-09 — Cash App removed from every payment option

- Owner (Micah, pt1324u): "I officially am not taking any more Cash App payments. Remove that entirely from all payment options." Checkout is now Apple Pay + Stripe card + Venmo + Zelle.
- Removed the Cash App button, link, handle and CSS from 158 client/template pages (`*/index.html`, incl. `sample/`, `workout-demo/`, `mpauldino/hb/`), plus page-specific copy in `/dbarajas/`, `/msalenti/` and the `/product-line/` store cart (radio option, confirm screen link, hint text).
- Shared JS: `portal-extras.js` (quote sheet / checkbox cart: no Cash App link, no Cash App method in "I sent payment", stale "Cash App" pending state cleared), `bl-portal-shop.js` (in-page shop cart pay list + order-received screen), `applepay.js` (error text). Versions bumped (portal-extras v8, bl-portal-shop v23, applepay cart6) on every non-off-limits page and sw.js; CACHE names suffixed `-cashapp0`.
- Edge functions `create-payment-intent` and `order-confirm`: `PAY` map no longer has Cash App (a stale page posting it gets `invalid_payment_method`); comments and `_shared/order-email.ts` text updated. cart-config.json unchanged (no quote or price changed).
- Tests: `tools/tests/annaleah-portal.mjs` now asserts Cash App is gone; `calc-add-actions.mjs` no longer intercepts cash.app. Health check (`/workspace/ledger/scripts/bl-healthcheck.py`) requires Venmo + Zelle + Stripe card + Apple Pay and FAILs on any Cash App option (WARN only on the three off-limits pages).
- Left on purpose: `/vbernal-quintana/`, `/rterry/`, `/cpauldino/` (off-limits) still contain their old Cash App markup; past "Cash App" payment-method records and older CHANGELOG/AGENTS history lines are history. No prices, doses, schedules, 3% card fee or Stripe descriptions changed.

## 2026-12-09 — Wendi Baskin (/wbaskin/): new custom protocol page

- Owner t1322u (Micah): custom energy protocol, Retatrutide 60 mg (2 mg / 10u), 5-Amino-1MQ 50 mg (2 mg / 10u), MOTS-c 40 mg (~1.67 mg / 12.5u), all Mon/Wed/Fri AM, vials sized to last 8+ weeks. One open quote $214.98 (Master prices, 10 mL BAC water, shipping once). Added to share list and cart-config.json.

## 2026-12-09 — Zachery (/zmiera/): BAC water removed from the new quote

- Owner (Micah): remove the BAC Water 30 mL line from the new quote because he already has enough.
- New quote: Wolverine 6 x $30 = $180, Retatrutide 3 x $50 = $150, MOTS-c 3 x $50 = $150, Shipping $9.99 once = $489.99 (was $499.98). Tip 01 now says no BAC water is on the quote because he has enough. cart-config.json (+ edge copy) rebuilt; sw.js CACHE bumped.

## 2026-12-09 — Zachery (/zmiera/): unpaid quotes removed, new quote added

- Owner t1320u (Micah): remove all his other quotes, keep what he paid for, new quote = 6 Wolverine 10 mg, 3 Retatrutide 30 mg, 3 MOTS-c 40 mg.
- Kept the paid Fat Loss invoice ($175, P/L pl_sales 519-521) and its Retatrutide, 5-Amino-1MQ and GHK-Cu cards, MINE rows and schedule entries unchanged. Removed the four unpaid "Not Ordered" cycle quotes and their 11 compounds (cards, MINE, schedule seed, cart-config).
- New quote (Master Dosing sheet prices): Wolverine 6 x $30, Retatrutide 3 x $50, MOTS-c 3 x $50, BAC Water 30 mL $9.99 (30 mL needed), Shipping $9.99 once = $499.98. New Wolverine and MOTS-c cards, MINE rows and seed entries (inactive, under Not on schedule until paid). Schedule of paid compounds unchanged; GK_PROTOCOL_REV 1 to 2 and a page-local add of the two quoted entries on saved devices.
- Notes & Tips rewritten to match (Tip 01 order status; HGH/week-by-week tips and cycle references removed).
- cart-config.json (+ edge copy): zmiera now one quote. sw.js CACHE bumped.

## 2026-12-07 — Vendor Directory: passcode gate replaces the admin sign-in

- `admin-vendors.html`: the Supabase email/password admin sign-in is replaced by a simple passcode box. The passcode is checked server-side by the Supabase RPC `public.vendor_directory_passcode`, which compares it against a bcrypt hash (with a random pepper) stored in `app_private`. Neither the passcode nor its hash is in the repo.
- The passcode is kept in `sessionStorage` for the browser session only; "Lock" clears it.
- Rate limiting: 5 wrong tries per IP, and 10 wrong tries overall, per 15 minutes locks the gate (the right code is refused while locked).
- The Customers admin login (`admin-customers.html`) and `public.admin_vendor_directory` are unchanged.

## 2026-12-07 — Suppliers page: vendor contacts moved to the admin Vendor Directory (security fix)

- `suppliers.html`: the Uther "Contact & Ordering" block (WhatsApp / Telegram / email) is replaced by a neutral line, "Contacts are in the admin Vendor Directory 🔒" (links `/admin-vendors.html`). The Uther order-minimum term no longer points to "the email above".
- The contacts were already stored in the private vendor directory (Supabase `app_private.bl_vendor_directory` and the untracked private seed), so nothing was lost.
- Sweep of all tracked files on main (html, js, json, sql, md, csv, xlsx) found no other vendor contact details.

## 2026-12-07 — Paul (/pcress/) Cycle 3: regular Adamax 5 mg, add Armodafinil, cognitive trio PRN

- Owner t1300u + follow-ups (Micah): "update the adamax to just regular for this one and add armodaflia 50 tablets"; regular Adamax 5 mg at the Master Dosing sheet price $25; Adamax, N-Acetyl Semax Amidate and N-Acetyl Selank Amidate all "As needed (PRN), AM".
- Cycle 3 · Cognitive Enhancement quote: "1× N-Acetyl Adamax Amidate 5 mg" ($50, recon 1 mL, 500 mcg = 10u, M/W/F AM) → "1× Adamax 5 mg" ($25, recon 2 mL, 250 mcg = 10u, As needed (PRN), AM). Added "Armodafinil · 250 mg × 50 tablets @ $1" ($50). Semax/Selank sub lines now "As needed (PRN), AM". Total $150 → $175.
- Protocol cards (ALL) + gkSeed: same PRN change (cad PRN, days []), Adamax renamed/re-dosed, Armodafinil card added (oral, Master notes: half tablet first 5–10 doses, max 5 days a row then 48-hour break). Semax note "so three days a week holds the effect" removed. Cycle 3 timingReference text updated (not rendered).
- Timing renderer: a PRN label that already ends in ", AM" is no longer followed by " · AM".
- Saved schedules: page-local sync takes seed names (old "N-Acetyl Adamax Amidate" → "Adamax · 5 mg") and adds the inactive Armodafinil seed entry when missing. GK_PROTOCOL_REV 1→2. sw.js CACHE `-cog1207`.
- cart-config.json (+ edge copy): pcress cycle-3 merch 15000 → 17500, Adamax 5 mg $25, Armodafinil 50 × $1.
- Cycles 1, 2, 4–6 untouched.

## 2026-12-07 — Vendor Directory: remove contact seed data from the public repo

- The committed `tools/supabase/06_vendor_directory.sql` held the directory's vendor contact seed (phones, WhatsApp/Telegram, discount terms). It now holds only the schema, the admin-only RPC and grants. The seed lives in a private local file outside the repo and is applied straight to Supabase. No history rewrite.
- Directory page: price-list links (e.g. Zora HYBC's live price list) now show on the card face, not only inside Terms.

## 2026-12-07 — Vendor Directory (private, admin sign-in) — PR only, not published

- Owner pt1292u (Micah: suppliers tab directory of his vendors + Greg's "Reta Unfiltered" vendor sheet, with pricing, mobile friendly).
- New `/admin-vendors.html`: searchable vendor cards (My vendors 6 · From Greg's list 9 · Past vendors 4), tap-to-WhatsApp/Telegram/email/phone links, expandable latest-cost price list with "Prices as of" date, terms/shipping/notes. Same Supabase admin sign-in as `/admin-customers.html`.
- Data lives in `app_private.bl_vendor_directory` (not exposed to the API). Read only through `public.admin_vendor_directory()` (SECURITY DEFINER, requires signed-in confirmed admin via `app_private.bl_is_admin()`; anon has no EXECUTE). Prices are computed live from `pl_orders` (latest order per vendor + product), so they refresh when orders are logged. No change to pl_vendors, pl_orders, pl_products, pl_sales.
- `/suppliers` tab bar gets a "Vendor Directory 🔒" link tab; Admin Hub gets a Vendor Directory card. No contacts added to any public page.
- SQL: `tools/supabase/06_vendor_directory.sql` (applied to Supabase 2026-12-07; idempotent).

## 2026-12-07 — Rocky Holm Cycle 2 + Collin Reidle Cycle 1 marked paid

- Owner t1285u (Micah: "rocky and Collin are paid and yes log"). /rholm/ Cycle 2 · Retatrutide 60 mg ($214.98, card 12/6) and /creidle/ Cycle 1 · Fat Loss ($119.99, Venmo) set to status paid with the ✔ Paid label; PAID/DUE: rholm 364.97/0, creidle 119.99/0. Schedules and doses unchanged (GK_PROTOCOL_REV not bumped).
- Both quotes dropped from cart-config.json (and the edge-function copy) so they cannot be charged again. sw.js CACHE bumped for rholm and creidle only.
- P/L (Supabase): pl_sales 958, 961, 962 (RHOLM-C2-PAID-PULL-20261207); 959, 963, 964 (CREIDLE-C1-PAID-PULL-20261207); 960 Annaleah free Tesa 20 mg replacement (ANNALEAH-TESA20-REPLACEMENT-PULL-20261207).

## 2026-12-07 — Kyle Nelson: apply SCH_ON_REV after cloud schedule sync

- #403 adopted new Gorilla Stack compounds in local schLoad, but a previously synced `biolinked-sched-knelson` on-map (Test / Tesamorelin / Retatrutide only, v:1) was applied from the server on every open and wrote v:1 back, leaving those compounds under "Not on schedule." csApply now runs the same SCH_ON_REV merge, and csRead/csApply persist v:SCH_ON_REV.
- GK_PROTOCOL_REV 5→6; sw.js CACHE bumped to …-csapply1207. Invoices and P/L unchanged.

## 2026-12-07 — Kyle Nelson: adopt Gorilla Stack onto existing device schedules

- Devices that had already opened /knelson/ kept only Test, Tesamorelin, and Retatrutide on the day view, because a saved `biolinked-sched-knelson` on-map does not pick up newly added CMP compounds. SCH_ON_REV=2 now turns on any prescribed compound that was not in that saved map, so the Gorilla Stack entries appear on the Schedule without wiping existing on/off or AM/PM choices for the compounds already there.
- GK_PROTOCOL_REV 4→5; knelson sw.js CACHE bumped to …-schon1207. Invoices and P/L unchanged.

## 2026-12-07 — Kyle Nelson: fleet layout with full Gorilla Stack compound entries

- Owner t1276u: /knelson/ goes back to the current standard fleet protocol layout (same as other new client pages). Every Gorilla Stack compound is on the main list as a full entry — protocol card with the condensed definition plus original dose, days, timing, and recon; gkSeed schedule; Notes & Tips; and the MINE list. Doses are from gorilla-stack.html and the Oct 7, 2026 custom page (14f7f7e99), not invented; Master Dosing was used only where no original value existed (none were missing except L-Carnitine, which is not on the Master sheet and keeps the original IM 500 mg / 0.85 mL).
- Schedule (main phase): Testosterone 185 mg (0.74 mL on a 3 mL syringe) Monday AM; HGH 2 IU (20u) Mon–Fri AM, 24 IU vial / 2.4 mL; 5-Amino-1MQ 2 mg (10u) Mon/Wed/Fri AM, 50 mg / 2.5 mL; Retatrutide 2 mg (10u) Mon+Thu AM, 60 mg / 3 mL; L-Carnitine IM 500 mg (0.85 mL) Mon/Wed/Fri pre-workout; IGF-1 LR3 50 mcg (5u) Mon/Wed/Fri post-workout, 1 mg / 1 mL; Tesamorelin 1 mg (20u) Mon–Fri pre-bed, 10 mg / 2 mL; CJC-1295 / Ipamorelin 500 mcg (10u) Mon–Fri pre-bed, 10 mg / 2 mL. Later-week 5-Amino ramp and HGH taper stay in Notes (and on /knelson/gorilla-stack.html). Order 1 $440 and Order 2 $200 remain paid, $640 paid, $0 due, no Pay now. No P/L or inventory changes. GK_PROTOCOL_REV 3→4; knelson sw.js CACHE bumped to …-fleet1207.

## 2026-12-07 — Kyle Nelson: restore original detailed protocol (word for word)

- Owner t1275u (after t1273u): restore the original detailed protocol from git history, not a template rebuild. The last custom /knelson/index.html before it was replaced (commit 14f7f7e99, 2026-10-07) is restored word for word — invoice switcher to Gorilla Stack, four-tab protocol, phase tables, .ics calendar, Notes & Tips, bloodwork, definitions, and timing.
- Only additions vs that original: paid Order 2 (2× Retatrutide 60 mg @ $100 = $200, pickup, paid to date $640, due $0) and a current prescribed schedule card (Reta 10 units / 2 mg Monday and Thursday morning). Original phase tables and notes were not rewritten. gorilla-stack.html was already the original Invoice/Protocol #1 and was not edited. No P/L or inventory changes.
- This replaces the #399/#400 template-page rewrites (including the summarized Gorilla Stack notes added in #400).

## 2026-12-07 — Kyle Nelson: restore Gorilla Stack on the main protocol

- Owner t1273u: add the Gorilla Stack back to Kyle's protocol. The original 16-week stack (HGH, 5-Amino-1MQ, CJC-1295/Ipamorelin, L-Carnitine IM, IGF-1 LR3) lived on `/knelson/gorilla-stack.html` after the May 22, 2026 Test + Recomp page became the main `/knelson/` portal. PR #399 did not delete that page or its More-menu link; it also did not put those compounds on the main schedule. They are now on the main Schedule, protocol cards, Notes & Tips, and MINE, using the original main-phase doses. Retatrutide stays 2 mg (10u) Mon + Thu AM. Order 1 $440 and Order 2 $200 invoices, PAID $640, and due $0 were not changed. No P/L or inventory changes.
- GK_PROTOCOL_REV 2→3; knelson sw.js CACHE bumped. The standalone Gorilla Stack tracker page is unchanged.

## 2026-12-07 — Kyle Nelson Order 2: 2× Retatrutide 60 mg paid pickup

- Owner t1272u: Kyle Nelson ordered 2× Retatrutide 60 mg, recon 3 mL, 10 units (2 mg) Monday and Thursday, pickup, paid in full. Added paid Order 2 invoice $200.00 (Master sheet sale $100/vial; no shipping; no BAC on the order). PAID $440 → $640, due $0. No Pay now.
- Schedule / protocol card / Notes & Tips / MINE updated to 2 mg (10u) Mon + Thu AM (60 mg / 3 mL = 20 mg/mL). GK_PROTOCOL_REV 1→2. TRT and Tesamorelin unchanged. Other client pages and the Master sheet not edited.
- Venmo $200.00 received 2026-12-07 (Micah Gmail); no 3% fee. pl_sales + inventory pull tagged KNELSON-O2-PAID-PULL-20261207 (product 45, inventory 78). Order 1 sales (ids 54–56) left untouched. knelson was not in cart-config (no unpaid quote), so cart-config was not regenerated.

## 2026-12-05 — Ken Miller Cycle 1 paid in full $219.97 and shipped

- Owner t1252u: Cycle 1 · Bone & Tissue Recovery marked paid in full and shipped. Invoice status paid, $219.97 paid, due $0. Schedule, doses and notes unchanged.
- Sale logged once in pl_sales (tag KMILLER-C1-PAID-PULL-20261205); inventory pulled once: Wolverine (BPC-157 + TB-500 10 mg) ×2, Cartalax 20 mg ×1, GHK-Cu 50 mg ×1, CJC-1295/Ipamorelin 10 mg ×2, BAC 10 mL ×2, shipping $9.99. Payment method not found in Stripe/order email; logged at the base $219.97 (manual-payment pattern).
- cart-config regenerated so the paid quote cannot be charged again. Vanessa and other client pages not edited.

## 2026-12-05 — Ken Miller: Wolverine + Cartalax Mon–Fri; feature-parity audit vs /mpauldino/

- Owner t1250u: Master Dosing sheet (tab Untitled) timing cells only — BPC-157 + TB-500 10 mg (Wolverine) "daily PM" → "Mon–Fri, PM"; Cartalax 20 mg "PM" → "Mon–Fri, PM". Other rows and existing client pages untouched. Site catalog /bl-dosing.js not regenerated (would bump every page); new standard applies going forward.
- /kmiller/ schedule: Wolverine 1 mg (20u) PM is now Mon–Fri (was daily). Cartalax 1 mg (10u) PM Mon–Fri is now on the schedule (was listed but unscheduled). Quote still $219.97 unpaid. GK_PROTOCOL_REV 1→2 so a device that already opened the page picks up the new days. Notes, cycle timing and supply math updated (two Wolverine vials = 4 weeks Mon–Fri; one Cartalax vial = 4 weeks Mon–Fri).
- Feature-parity audit vs /mpauldino/: Ken already had the shared #389–#394 dose-slider stack (schedule-engine-ds.js v6, bl-dose-slider.js v8, schedule-editor-ds.js v7 — this shared editor is ahead of mpauldino/schedule-editor.js v11), Master recon prefill, 1 mL syringe, doses per vial, calculator + calc-feedback, shop/Order cart (bl-portal-shop v21), Invoice with Venmo/Cash App/Zelle + Apple Pay + card, four home tiles, lab "?" definitions, info-sheet desktop .sheet .xp layout, portal-extras (Easy reading, Home Screen), sync, back controls on sheets. No shared feature was missing that could be ported without copying Micah's personal data.
- Intentionally different from /mpauldino/: Ken keeps the Invoice tab (unpaid quote); Micah has a Vitamins & Supplements tab and Tretinoin/info list that is his personal MEDS data — not copied. Micah's labs-nov2026.js, bio-age readings, DNA sheet, photo and command-center are personal — not copied. Bloodwork and DNA tiles stay "none on file." Ken stays on the shared -ds editor, not mpauldino/schedule-editor.js.

## 2026-12-05 — Ken Miller: new /kmiller/ portal (C1 fracture recovery)

- New client page /kmiller/ (Ken Miller; hurt skiing, fractured C1), built from the /tgonzales/ layout with its own storage keys, manifest and service worker. Added to Share, Protocols and admin-customers. Bloodwork and DNA tiles say none on file. Notes and cycle text say the plan complements, never replaces, his doctor's care.
- One unpaid quote, Cycle 1 · Bone & Tissue Recovery, $219.97: Wolverine (BPC-157 + TB-500) 10 mg x2 @ $30, Cartalax 20 mg x1 @ $25, GHK-Cu 50 mg x1 @ $25 (qty not given by owner, assumed 1), CJC-1295/Ipamorelin 10 mg (5/5) x2 @ $45, BAC 10 mL x2 @ $4.99, 2-Day UPS $9.99. Prices, vials and recon from the Master Dosing sheet.
- Doses (Master Dosing, tab Untitled, after owner t1246u): Wolverine 10 mg, 2 mL, 1 mg (20u), daily PM; GHK-Cu 50 mg, 3 mL, ~1.67 mg (10u), Mon-Fri AM fasted; CJC-1295/Ipamorelin 10 mg, 2 mL, 500 mcg (10u), Mon-Fri PM fasted (Ipamorelin Mon-Fri standing rule); Cartalax 20 mg, 2 mL, 1 mg (10u), PM. Cartalax has no days in the sheet, so it has no scheduled days until the owner sets them.
- Master Dosing sheet edited by owner request t1246u: Wolverine row dose 500 mcg/10u -> 1 mg/20u; Cartalax timing blank -> PM. Other rows and existing client pages untouched; /bl-dosing.js not regenerated here.
- cart-config.json regenerated (card + Apple Pay on); create-payment-intent must be redeployed with it.

## 2026-12-04 — Slider follow-ups (t1242u) + Save fix

- schedule-editor-ds.js (v7): **Save and Reset to protocol work again.** #393 had saveEdit() nested inside valid(), so Save threw "saveEdit is not defined" on every rolled-out page. Hoisted; day/timing saves still never touch dose, draw or recon.
- bl-dose-slider.js (v8): stepped/ramp draws ("2 → 10u", "10 → 60u": mderby, jhall, cgutierrez) now show the step-up plan read-only (no slider, dose/draw/recon locked, days and timing still editable); no start date or weekly table exists on those pages, so no week is guessed. Save/Cancel/untouched never change the ramp.
- Oil, pre-mixed, tablet and no-vial cards no longer show the "Drag to set units 0 u" box (a CSS specificity bug); oils and other saved draws show "Draw N units (X mL)" instead.
- mderby: recon "(assumed — confirm with Micah)" removed from client view (value 2 mL BAC water per vial unchanged); editor also hides that wording from any saved copy. No other client-visible staff wording found (vbernal-quintana: "Tablet strength and prescriber instructions to be confirmed." left as is).
- Info/definition sheets (compound index + meds info) at desktop width: `.sheet .xp` now centres in the 820 px column like the title (text was spilling to the left edge). All pages except vbernal-quintana.
- sw CACHE `-ds8`. UI/script only; no schedule data changed.

## 2026-12-04 — Dose slider rolled out to every client protocol page (except vbernal-quintana)

- Owner t1235u. New schedule-editor-ds.js (v6) gets the /mpauldino/ slider work: calculator syringe bar, 1 mL only, Draw line, rounding/validation, Reset to protocol, Doses Per Vial, editor on existing cards, add form at top, blank recon prefilled from the Master sheet (a page recon always wins), HGH dose by client sex (nutState) else men. Saved draws are never rewritten on open; a mismatch is flagged. Day/timing-only edits never touch dose, draw or recon. schedule-engine-ds.js (v6): 409 re-read, merge server-only adds, retry up to 3. Oils and pre-mixed hide the bar. If a saved draw disagrees with the vial field but matches the vial strength in the card's own name or recon note, that strength is used (nothing saved changes). The old schedule-engine.js / schedule-editor.js are left byte-identical so vbernal-quintana is untouched.
- 152 shared-engine pages + mpauldino; sw CACHE `-ds7`. Skipped: cpauldino and mp-gold (older inline schedule, no editor), nprince and rhurst (own forked engine/editor). UI only; no schedule data changed.

## 2026-12-04 — Master sheet: HCG 2 mL / 500 IU / 20u; HGH 40 IU 3 mL (men 2 IU 15u, women 1 IU 7.5u)

- Owner t1232u. Sheet rows updated; bl-dosing.js patched for those two rows only (other sheet drift not pulled in). /mpauldino/ bl-dosing ?v=4.

## 2026-12-04 — /mpauldino/ dose slider v6: recon prefilled from the Master sheet

- Owner (t1231u), /mpauldino/ only. Saved cards with a blank recon use the Master Dosing sheet's BAC for the same compound and vial size, so the bar opens at the card's units and Doses Per Vial fills in. A card's own recon is kept. If the saved units disagree with the sheet math they are NOT changed; the card shows a flag. Compounds with no recon (tablets, unknown vial) hide the bar.

## 2026-12-04 — /mpauldino/ dose slider v5: calculator look, 1 mL only, doses per vial

- Owner approved (t1230u), /mpauldino/ only.
- Schedule slider now uses the dosage calculator's syringe bar (same barrel, gold plunger, unit ticks). Reuses its .pc-syr markup and styling.
- Syringe picker (0.3 / 0.5 / 1 mL) removed. Always a 1 mL U-100 syringe: 1-unit marks, max 100 units, over-capacity names the 1 mL syringe. Saved syringe sizes are ignored.
- As the dose moves, shows Doses Per Vial with the calculator formula and wording (vial ÷ dose, rounded down). The calculator does not show weeks of supply from selected days, so that is not added here.
- Keeps the big "Draw X units (Y mL) on a 1 mL syringe" line and the rounding, validation, reset-saves, 409, days cue, and add-form-top fixes from #389.
- Doses and protocols untouched.

## 2026-12-04 — /mpauldino/ dose slider v4: tester fixes (units/dose agree, reset saves, validation, 409)

- Owner approved all ten tester findings (t1229u), /mpauldino/ only.
- Slider now moves in syringe units on drawable marks (1u on 1 mL, 0.5u on 0.3/0.5 mL). The dose shown is always what those units deliver (Reta 0.5 mg at 2 mL of 60 mg: 2 units = 0.6 mg), with a "closest drawable amount" note. Saved/Master draws that agree with the dose are kept.
- ONE big "Draw X units (Y mL) on a Z syringe" line, small concentration line, larger high-contrast text. Over-capacity warning names the chosen syringe. Syringe choice never changes on slider moves; Cancel reverts it.
- Inline validation (letters, 0, negatives, units over 100, recon 0.1-30 mL). mg/mcg switch converts the dose and shows a rescale note. HGH labelled "HGH · 36 IU vial".
- Reset to protocol restores the protocol values AND saves, with a large 7 s toast. Add compound opens scrolled to the top. Days start from the master guide with a cue to check them (manual add starts with none).
- Save conflicts (409): re-read, merge server-only compounds, retry up to 3 times; no navigation or re-render. "Jump to Home" could not be reproduced.
- Doses and protocols untouched.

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

