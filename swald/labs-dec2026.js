/* Sonya Wald: Labcorp panel collected 12/07/2026 11:50, reported 12/08/2026.
   Fasting status was not printed. Female, age 46 (DOB on the report; not shown on this page).
   Custom wellness score, not a diagnosis: 4 = optimal (a printed cutoff, a clinician target written on the
   report, or a functional window inside the reference range), 3 = inside the reference range but at an edge
   of it or short of a written target, 1 = outside the reference range.
   Not scored: BUN/creatinine ratio, globulin, VLDL and free testosterone (all calculated from other results
   on the same report). PhenoAge: CRP and lymphocyte % were not on this panel, so the biological-age card shows an estimate from a conservative assumed value. */
(function () {
  function row(id, name, value, unit, ref, pc, pill, vc, pts, tip) {
    return { id: id, n: name, v: value, u: unit, ref: ref, pc: pc, p: pill, vc: vc, pts: pts, tip: tip };
  }
  function opt(id, name, value, unit, ref, why) {
    return row(id, name, value, unit, ref, 'ok', 'Optimal', 'ok', 4, '<strong>' + name + '.</strong> ' + value + ' ' + unit + '. ' + why + ' Scored 4.');
  }
  function mid(id, name, value, unit, ref, why) {
    return row(id, name, value, unit, ref, 'normal', 'In range', 'normal', 3, '<strong>' + name + '.</strong> ' + value + ' ' + unit + '. ' + why + ' Scored 3.');
  }
  function out(id, name, value, unit, ref, dir, why) {
    return row(id, name, value, unit, ref, dir === 'H' ? 'high' : 'low', dir === 'H' ? 'Above range' : 'Below range', 'oor', 1, '<strong>' + name + '.</strong> ' + value + ' ' + unit + '. ' + why + ' Scored 1.');
  }
  function skip(id, name, value, unit, ref, why) {
    return row(id, name, value, unit, ref, 'normal', 'Not scored', 'normal', null, '<strong>' + name + '.</strong> ' + value + ' ' + unit + '. ' + why);
  }
  var CLIN = ' Discuss with your clinician; this page does not diagnose.';

  var kidney = [
    mid('sw-bun', 'Urea nitrogen (BUN)', '21', 'mg/dL', '6–24', 'In the upper part of the printed range 6–24, so it is scored just under optimal. Protein intake and hydration both move this number.'),
    out('sw-cr', 'Creatinine', '1.16', 'mg/dL', '0.57–1.00', 'H', 'Above the printed range 0.57–1.00. Creatine supplements raise creatinine without harming the kidneys, and Sonya takes creatine, so this may partly reflect that. It is still flagged for her clinician to review, ideally with the creatine held or noted.'),
    out('sw-egfr', 'eGFR', '59', 'mL/min/1.73m2', '>59', 'L', 'One point under the printed cutoff of more than 59. eGFR is calculated from creatinine, so creatine use can lower it the same way. Flagged for her clinician to review.'),
    opt('sw-na', 'Sodium', '136', 'mmol/L', '134–144', 'Inside the printed range 134–144. Sits in the lower half of it but is a normal result.'),
    opt('sw-k', 'Potassium', '4.6', 'mmol/L', '3.5–5.2', 'Inside the printed range 3.5–5.2, in the upper-middle where this marker is usually wanted.'),
    mid('sw-cl', 'Chloride', '105', 'mmol/L', '96–106', 'Inside the printed range but one point from the top of it, so it is scored just under optimal.'),
    out('sw-co2', 'Carbon dioxide', '18', 'mmol/L', '20–29', 'L', 'Below the printed range 20–29. A mildly low CO2 can come from dehydration, hard exercise, diet or kidney handling of acid, and one number cannot say which.' + CLIN),
    mid('sw-ca', 'Calcium', '8.8', 'mg/dL', '8.7–10.2', 'Inside the printed range but only 0.1 above the bottom of it, so it is scored just under optimal.'),
    skip('sw-bc', 'BUN / creatinine ratio', '18', '', '9–23', 'Calculated from the BUN and creatinine above, so it is shown but not scored again.')
  ];
  var liver = [
    opt('sw-tp', 'Protein, total', '7.0', 'g/dL', '6.0–8.5', 'Mid-range on 6.0–8.5.'),
    opt('sw-alb', 'Albumin', '4.5', 'g/dL', '3.9–4.9', 'Inside the printed range, upper-middle, which is the favorable side for albumin.'),
    skip('sw-glob', 'Globulin, total', '2.5', 'g/dL', '1.5–4.5', 'Calculated as total protein minus albumin, so it is shown but not scored.'),
    opt('sw-bili', 'Bilirubin, total', '0.3', 'mg/dL', '0.0–1.2', 'Low and inside the printed range 0.0–1.2, the favorable direction.'),
    opt('sw-alp', 'Alkaline phosphatase', '52', 'IU/L', '41–116', 'Inside the printed range 41–116, in the lower half, which is normal.'),
    opt('sw-ast', 'AST', '16', 'IU/L', '0–40', 'Well inside the printed range 0–40.'),
    opt('sw-alt', 'ALT', '11', 'IU/L', '0–32', 'Well inside the printed range 0–32.')
  ];
  var sugar = [
    opt('sw-glu', 'Glucose', '86', 'mg/dL', '70–99', 'Inside the printed range and under 100. Fasting status was not printed, so this is read as a plain glucose result.'),
    mid('sw-a1c', 'Hemoglobin A1c', '5.5', '%', '4.8–5.6', 'Inside the printed range 4.8–5.6 but 0.1 under the top of it, so it is scored just under optimal. Not a diabetes finding.')
  ];
  var blood = [
    opt('sw-wbc', 'WBC', '6.7', 'x10E3/uL', '3.4–10.8', 'Mid-range on 3.4–10.8.'),
    opt('sw-rbc', 'RBC', '4.23', 'x10E6/uL', '3.77–5.28', 'Inside the printed range, lower-middle.'),
    opt('sw-hgb', 'Hemoglobin', '13.1', 'g/dL', '11.1–15.9', 'Inside the printed range 11.1–15.9, near the middle.'),
    opt('sw-hct', 'Hematocrit', '41.0', '%', '34.0–46.6', 'Mid-range on 34.0–46.6.'),
    mid('sw-mcv', 'MCV', '97', 'fL', '79–97', 'Exactly at the top of the printed range 79–97, so it is scored just under optimal. It is a size marker; read it with B12 and ferritin.'),
    opt('sw-mch', 'MCH', '31.0', 'pg', '26.6–33.0', 'Inside the printed range.'),
    mid('sw-mchc', 'MCHC', '32.0', 'g/dL', '31.5–35.7', 'Inside the printed range but only 0.5 above the bottom of it, so it is scored just under optimal.'),
    opt('sw-rdw', 'RDW', '12.1', '%', '11.7–15.4', 'Low end of the printed range. A lower RDW means more uniform red cells, the favorable direction.'),
    opt('sw-plt', 'Platelet count', '202', 'x10E3/uL', '150–450', 'Inside the printed range 150–450.')
  ];
  var lipids = [
    opt('sw-tc', 'Cholesterol, total', '169', 'mg/dL', '100–199', 'Under the printed 199 and under the clinician target of under 200 written on the report.'),
    opt('sw-tg', 'Triglycerides', '55', 'mg/dL', '0–149', 'Under the printed 149 and under the clinician target of under 100 written on the report.'),
    mid('sw-hdl', 'HDL cholesterol', '70', 'mg/dL', '>39', 'Above the printed 39, but the clinician target written on the report is above 70 and 70 does not exceed it, so it is scored just under optimal.'),
    opt('sw-ldl', 'LDL cholesterol', '91', 'mg/dL', '0–99', 'Calculated on this report. Under the printed 99 and under the clinician target of under 100 written on the report.'),
    skip('sw-vldl', 'VLDL cholesterol', '8', 'mg/dL', '5–40', 'Calculated from triglycerides, so it is shown but not scored.')
  ];
  var hormones = [
    mid('sw-tt', 'Testosterone, total', '20', 'ng/dL', '4–50', 'Inside the printed range 4–50. The clinician wrote "optimal 30–70" on the report and 20 sits below that, so it is scored just under optimal.'),
    opt('sw-shbg', 'SHBG', '77.7', 'nmol/L', '24.6–122.0', 'Inside the printed range 24.6–122.0, near the middle. SHBG ties up part of her testosterone, which is why the free fraction matters next.'),
    skip('sw-ft', 'Testosterone, free (calculated)', '2.0', 'pg/mL', '0.5–6.0', 'Calculated from total testosterone and SHBG, so it is shown but not scored. Inside the printed range. The clinician also wrote "bioavailable 4.82" next to the testosterone result, shown as written.'),
    opt('sw-dhea', 'DHEA-S', '159.0', 'ug/dL', '41.2–243.7', 'Inside the printed range, upper-middle, a good adrenal reserve for 46.'),
    opt('sw-fsh', 'FSH', '3.9', 'mIU/mL', 'follicular 3.5–12.5 · luteal 1.7–7.7', 'Inside both the follicular and the luteal range. Together with progesterone this looks like a cycling woman, not menopause. Cycle day was not given, so the phase is not assumed.'),
    opt('sw-prl', 'Prolactin', '11.0', 'ng/mL', '4.8–33.4', 'Lower-middle of the printed range.'),
    opt('sw-e2', 'Estradiol', '103.0', 'pg/mL', 'follicular 12.5–166 · luteal 43.8–211', 'Inside both phase ranges. It fits a cycling woman; cycle day was not given.'),
    opt('sw-prog', 'Progesterone', '12.9', 'ng/mL', 'luteal 1.8–23.9', 'Inside the printed luteal range. A value at this level looks like a post-ovulation (luteal) draw, though cycle day was not given.')
  ];
  var thyroid = [
    opt('sw-tsh', 'TSH', '1.250', 'uIU/mL', '0.450–4.500', 'Inside the printed range and inside the clinician target of about 1–2.0 written on the report.'),
    opt('sw-ft4', 'Thyroxine (T4), free', '1.28', 'ng/dL', '0.82–1.77', 'Middle of the printed range.'),
    mid('sw-ft3', 'Triiodothyronine (T3), free', '2.8', 'pg/mL', '2.0–4.4', 'Inside the printed range but in its lower third. Most people feel best with free T3 in the upper half, so it is scored just under optimal.')
  ];
  var nutrients = [
    out('sw-fer', 'Ferritin', '28', 'ng/mL', '30–216', 'L', 'Just under the printed floor of 30. Ferritin is stored iron. The clinician wrote "iron bisglycinate 25mg PO daily" next to this result; that note is shown here exactly as written and is not changed by this page.'),
    mid('sw-iron', 'Iron, serum', '147', 'ug/dL', '27–159', 'Inside the printed range but near the top of it. Serum iron swings with meals and supplements, so ferritin is the better read of stores.'),
    mid('sw-b12', 'Vitamin B12', '408', 'pg/mL', '232–1245', 'Inside the printed range. The clinician target written on the report is above 700, so 408 is scored just under optimal.'),
    mid('sw-vitd', 'Vitamin D, 25-hydroxy', '39.5', 'ng/mL', '20–100', 'Inside the printed range but just short of 40, the level most functional ranges aim for, so it is scored just under optimal.')
  ];
  var findings = [
    { id: 'sw-p-1', n: 'Kidney markers and CO2', v: 'P2', ref: 'Creatinine 1.16 (0.57–1.00, high), eGFR 59 (>59, low), CO2 18 (20–29, low).', nodef: true,
      tip: 'Three related results sit just outside the printed ranges. Creatine raises creatinine and lowers the calculated eGFR without hurting the kidneys, and Sonya takes creatine, so this may be a supplement effect. It still needs her clinician to review it. Contact her primary care clinician this week, mention the creatine, and ask whether to repeat the kidney panel and CO2 with fluids up and creatine held. Nothing here looks urgent on its own.' },
    { id: 'sw-p-2', n: 'Low ferritin', v: 'P3', ref: 'Ferritin 28 ng/mL (30–216). Hemoglobin 13.1 is normal.', nodef: true,
      tip: 'Stored iron is slightly low with normal hemoglobin and normal serum iron. The clinician already wrote "iron bisglycinate 25mg PO daily" on the report; follow that as written. Ask the clinician when to recheck ferritin.' },
    { id: 'sw-p-3', n: 'Targets written on the report', v: 'P4', ref: 'TSH about 1–2.0 · B12 above 700 · LDL under 100 · total cholesterol under 200 · triglycerides under 100 · HDL above 70 · testosterone optimal 30–70 · bioavailable 4.82', nodef: true,
      tip: 'These are the clinician\u2019s own handwritten targets, shown as written. TSH, LDL, total cholesterol and triglycerides already meet them. B12 (408), HDL (70) and total testosterone (20) are the three that sit short of them.' }
  ];

  var groups = [
    ['Kidney and electrolytes', kidney],
    ['Liver and protein', liver],
    ['Blood sugar', sugar],
    ['Blood counts', blood],
    ['Lipids', lipids],
    ['Sex hormones', hormones],
    ['Thyroid', thyroid],
    ['Iron and vitamins', nutrients]
  ];
  function tally(list) {
    var pts = 0, n = 0, c4 = 0, c3 = 0, c1 = 0;
    list.forEach(function (r) { if (r.pts != null) { pts += r.pts; n += 1; if (r.pts === 4) c4++; else if (r.pts === 3) c3++; else c1++; } });
    return { pts: pts, n: n, c4: c4, c3: c3, c1: c1, score: n ? Math.round(pts / (n * 4) * 100) : null };
  }
  var all = [];
  groups.forEach(function (g) { all = all.concat(g[1]); });
  var total = tally(all);
  var domains = groups.map(function (g) { return { v: String(tally(g[1]).score), n: g[0] }; });
  var secs = [{ t: 'Ranked findings', rows: findings }];
  groups.forEach(function (g) {
    var t = tally(g[1]);
    secs.push({ t: g[0] + ' · ' + t.score + '/100 · ' + t.n + ' scored', rows: g[1] });
  });

  window.SW_LABS = {
    sub: 'Labcorp · collected 12/07/2026 11:50 · reported 12/08/2026 · fasting status not printed · ' + total.n + ' markers scored',
    l: 'Custom wellness score',
    score: String(total.score),
    outof: '/100',
    g: 'Good panel · ' + total.score + '/100 · four results outside the range',
    c: 'Informational only, not a diagnosis. No urgent or critical result is apparent from this report alone. Creatinine 1.16 is high, eGFR 59 is one point under its cutoff and CO2 18 is low; Sonya takes creatine, which can raise creatinine, but her clinician should still review the three together. Ferritin 28 is slightly low and the clinician already wrote iron bisglycinate 25mg PO daily on the report. Hormone results (FSH 3.9, estradiol 103, progesterone 12.9) fit a cycling woman, so menopause is not assumed. Biological age (PhenoAge) is shown as an estimate in the card above because CRP and lymphocyte % were not on this panel.',
    bioAge: {
      /* Same card as /mpauldino/ (window.BioAge, Levine PhenoAge). Age 46 at the 12/07/2026 draw per the report. DOB not shown.
         crp and lymph are intentionally left out: they were not on this panel, so the card shows "Needs CRP (hs-CRP) and Lymphocyte %". */
      age: 46,
      draw: 'Labcorp panel collected 12/07/2026',
      /* Estimate mode: CRP and lymphocyte % not tested; swept across typical values. Auto-switches to exact once both are filled in. */
      /* Single conservative assumption (Micah pt1338u): CRP 5 mg/L, lymphocytes 20% -> 42.08 at age 46. */
      estimate: { conservative: true, scenarios: [ { crp: 5, lymph: 20 } ], central: 0 },
      m: {
        albumin:    { v: 4.5,  u: 'g/dL',      src: '12/07/2026' },
        creatinine: { v: 1.16, u: 'mg/dL',     src: '12/07/2026, flagged high' },
        glucose:    { v: 86,   u: 'mg/dL',     src: '12/07/2026, fasting status not printed' },
        mcv:        { v: 97,   u: 'fL',        src: '12/07/2026' },
        rdw:        { v: 12.1, u: '%',         src: '12/07/2026' },
        alp:        { v: 52,   u: 'U/L',       src: '12/07/2026' },
        wbc:        { v: 6.7,  u: 'x10E3/uL',  src: '12/07/2026' }
      }
    },
    domains: domains,
    bannerattr: '',
    banner: 'Custom wellness score, not a validated diagnosis. A marker scores 4 when it is optimal: it meets a cutoff printed on this report, a target the clinician wrote on the report, or a functional window inside the reference range. It scores 3 when it is inside the reference range but sits at an edge of it or short of a written target. It scores 1 when it is outside the reference range. This panel is ' +
      total.c4 + ' × 4 + ' + total.c3 + ' × 3 + ' + total.c1 + ' × 1 = ' + total.pts + ' points. ' + total.pts + ' ÷ ' + (total.n * 4) + ' × 100 = ' + (total.pts / (total.n * 4) * 100).toFixed(2) + ', rounded to ' + total.score + '. ' + total.n +
      ' results are scored. Not scored because they are calculated from other results on the same report: BUN/creatinine ratio, globulin, VLDL and free testosterone. Fasting status was not printed. Tap a marker for what it measures and her result.',
    secs: secs,
    note: 'Informational only, not a diagnosis or a treatment plan. Clinician notes written on the report, shown as written: "iron bisglycinate 25mg PO daily" (next to ferritin); targets TSH ~1–2.0, B12 >700, LDL <100, total cholesterol <200, TG <100, HDL >70, testosterone "optimal 30–70", "bioavailable 4.82". Biological age (PhenoAge) needs CRP and lymphocyte %, which were not on this panel, so the biological-age card shows an estimate from a conservative assumed value. For research use only. Not medical advice.'
  };
  if (total.score !== 86 || total.n !== 43 || total.pts !== 148) {
    throw new Error('labs score mismatch ' + total.pts + ' ' + total.n + ' ' + total.score);
  }
})();
