/* Annaleah: two LabCorp draws shared 12/16/2026. No earlier labs were on this page.
   Draw A: CBC with differential, CMP and lipid panel, collected 06/19/2026 8:05 AM.
   Draw B: hormone tests, collected 12/07/2026 2:38 PM (17-OH progesterone 2:40 PM).
   Fasting status was not printed on either draw. No time zone was printed.
   Female, age 32.
   Custom wellness score, not a diagnosis: 4 = optimal (a printed cutoff or a functional window inside the
   reference range for a woman her age), 3 = inside the reference range but at an edge of it or short of
   optimal, 1 = outside the reference range.
   Not scored: BUN/creatinine ratio, globulin and VLDL cholesterol (calculated from other results).
   PhenoAge: hs-CRP was not tested, so no estimate. */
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
    return row(id, name, value, unit, ref, dir === 'H' ? 'hi' : 'lo', dir === 'H' ? 'Above range' : 'Below range', dir === 'H' ? 'hi' : 'lo', 1, '<strong>' + name + '.</strong> ' + value + ' ' + unit + '. ' + why + ' Scored 1.');
  }
  function skip(id, name, value, unit, ref, why) {
    return row(id, name, value, unit, ref, 'normal', 'Not scored', 'normal', null, '<strong>' + name + '.</strong> ' + value + ' ' + unit + '. ' + why);
  }
  var CLIN = ' Worth mentioning to your clinician; this page does not diagnose.';

  var hormones = [
    mid('al-e2', 'Estradiol', '34.2', 'pg/mL', 'Follicular 12.5–166.0 · Ovulation 85.8–498.0 · Luteal 43.8–211.0 · Postmenopausal <6.0–54.7', 'The cycle day was not printed, so this is read against every phase the lab lists. 34.2 pg/mL sits inside the follicular range and is below the luteal range (43.8–211.0). If the draw was in the first half of the cycle it is a normal early-cycle level on the low-to-middle side; if it was in the second half it would be low for that phase. Because the phase is unknown and the level is not high, it is scored just under optimal. Knowing the cycle day would make this result much clearer.'),
    out('al-prl', 'Prolactin', '4.7', 'ng/mL', '4.8–23.4', 'L', 'Just 0.1 below the printed floor of 4.8, so the lab flagged it low. A mildly low prolactin is usually not a problem by itself and can be lower in the afternoon (this was a 2:38 PM draw), with stress, or with some medicines. It matters most if periods are irregular or milk production is a concern.' + CLIN),
    mid('al-17ohp', '17-OH Progesterone, LC-MS/MS', '26', 'ng/dL', '16–227', 'Inside the printed range 16–227, but in its lower part. A low 17-OH progesterone is not usually a concern (this test is mainly used to look for high levels), so it is scored just under optimal only because it sits near the low end.'),
    mid('al-tt', 'Testosterone, Total (Female)', '10', 'ng/dL', 'Premenopausal 10–55 · Postmenopausal 7–40', 'Exactly at the bottom of the premenopausal range 10–55, so it is inside the range but at its floor and well short of the middle. In a 32-year-old woman, total testosterone at the low edge can go with lower energy, libido or muscle tone, though one result does not tell the whole story and free testosterone and SHBG were not tested. Low-normal testosterone is worth discussing with your clinician.'),
    opt('al-fsh', 'Follicle Stimulating Hormone (FSH)', '5.6', 'mIU/mL', 'Follicular 3.5–12.5 · Ovulation 4.7–21.5 · Luteal 1.7–7.7 · Postmenopausal 25.8–134.8', 'Inside all three cycling-phase ranges the lab lists, in the middle of the follicular range, and far below the postmenopausal range. A reassuring result for ovarian signaling at 32.')
  ];
  var lipids = [
    opt('al-tc', 'Cholesterol, Total', '152', 'mg/dL', '100–199', 'Middle of the printed range 100–199.'),
    opt('al-tg', 'Triglycerides', '67', 'mg/dL', '0–149', 'Well under the printed top of 149 and under 100, the level most functional ranges aim for.'),
    mid('al-hdl', 'HDL Cholesterol', '41', 'mg/dL', '>39', 'Above the printed floor of 39, but only by 2, and under 50–60, the level usually seen as protective for women, so it is scored just under optimal. Regular exercise and healthy fats help raise HDL.'),
    skip('al-vldl', 'VLDL Cholesterol (calculated)', '11', 'mg/dL', '5–40', 'Calculated from triglycerides, so it is shown but not scored. Inside the printed range.'),
    out('al-ldl', 'LDL Cholesterol (calculated, NIH)', '100', 'mg/dL', '0–99', 'H', 'One point above the printed top of 99, so the lab flagged it high. The report’s own risk table calls 100–129 “near optimal”, so this is a very mild rise, and total cholesterol 152 and triglycerides 67 are good. Diet, exercise and family history all move LDL; an ApoB test gives a clearer read.' + CLIN)
  ];
  var sugar = [
    opt('al-glu', 'Glucose', '75', 'mg/dL', '70–99', 'Inside the printed range 70–99, on the lower-middle side. Fasting status was not printed.')
  ];
  var kidney = [
    opt('al-bun', 'BUN', '14', 'mg/dL', '6–20', 'Middle of the printed range 6–20.'),
    opt('al-cr', 'Creatinine', '0.86', 'mg/dL', '0.57–1.00', 'Inside the printed range 0.57–1.00, a normal value for a woman.'),
    opt('al-egfr', 'eGFR', '93', 'mL/min/1.73', '>59', 'Well above the printed cutoff of 59, which means good kidney filtering.'),
    skip('al-bcr', 'BUN/Creatinine Ratio', '16', '', '9–23', 'Calculated from the BUN and creatinine above, so it is shown but not scored again. Inside the printed range.'),
    opt('al-na', 'Sodium', '138', 'mmol/L', '134–144', 'Middle of the printed range 134–144.'),
    opt('al-k', 'Potassium', '4.6', 'mmol/L', '3.5–5.2', 'Inside the printed range 3.5–5.2, near the middle.'),
    opt('al-cl', 'Chloride', '102', 'mmol/L', '96–106', 'Middle of the printed range 96–106.'),
    mid('al-co2', 'Carbon Dioxide', '21', 'mmol/L', '20–29', 'Inside the printed range but one point above the bottom of it, so it is scored just under optimal. The report notes lower intervals for high elevation (17–26 for adults), which would put 21 comfortably in the middle.'),
    mid('al-ca', 'Calcium', '10', 'mg/dL', '8.7–10.2', 'Inside the printed range but close to the top of it, so it is scored just under optimal. Albumin 4.7 is normal, which supports a normal calcium.')
  ];
  var liver = [
    opt('al-tp', 'Protein, Total', '7.4', 'g/dL', '6.0–8.5', 'Middle of the printed range 6.0–8.5.'),
    opt('al-alb', 'Albumin', '4.7', 'g/dL', '3.9–4.9', 'Inside the printed range, upper-middle, the favorable side for albumin.'),
    skip('al-glob', 'Globulin', '2.7', 'g/dL', '1.5–4.5', 'Calculated as total protein minus albumin, so it is shown but not scored. Inside the printed range.'),
    opt('al-bili', 'Bilirubin, Total', '0.7', 'mg/dL', '0.0–1.2', 'Inside the printed range 0.0–1.2, a normal level.'),
    opt('al-alp', 'Alkaline Phosphatase', '68', 'IU/L', '41–116', 'Middle of the printed range 41–116.'),
    opt('al-ast', 'AST', '15', 'IU/L', '0–40', 'Low and inside the printed range 0–40, the favorable direction.'),
    opt('al-alt', 'ALT', '15', 'IU/L', '0–32', 'Low and inside the printed range 0–32, the favorable direction.')
  ];
  var heme = [
    opt('al-wbc', 'White Blood Cell Count', '6.3', 'x10E3/uL', '3.4–10.8', 'Middle of the printed range 3.4–10.8.'),
    opt('al-rbc', 'Red Blood Cells', '4.93', 'x10E6/uL', '3.77–5.28', 'Inside the printed range 3.77–5.28, a healthy count for a woman.'),
    mid('al-hgb', 'Hemoglobin', '15.6', 'g/dL', '11.1–15.9', 'Inside the printed range but close to the top of it (15.9), so it is scored just under optimal. Hematocrit is also near its top. This is not flagged and is often simply normal for the person; hydration and altitude can nudge it.'),
    mid('al-hct', 'Hematocrit', '46.5', '%', '34.0–46.6', 'Inside the printed range but 0.1 below the top of it (46.6), so it is scored just under optimal. It is not flagged. Worth a look on a future blood count.'),
    opt('al-mcv', 'MCV', '94', 'fL', '79–97', 'Inside the printed range 79–97, normal red cell size.'),
    opt('al-mch', 'MCH', '31.6', 'pg', '26.6–33.0', 'Middle of the printed range 26.6–33.0.'),
    opt('al-mchc', 'MCHC', '33.5', 'g/dL', '31.5–35.7', 'Middle of the printed range 31.5–35.7.'),
    opt('al-rdw', 'RDW', '11.9', '%', '11.7–15.4', 'Near the bottom of the printed range 11.7–15.4. A low RDW means evenly sized red cells, which is favorable.'),
    opt('al-plt', 'Platelet Count', '313', 'x10E3/uL', '150–450', 'Middle of the printed range 150–450.'),
    opt('al-neup', 'Neutrophils %', '59', '%', 'no range printed (Not Estab.)', 'The report printed no range for this percentage. 59% is in the middle of the usual adult share of about 40–70%.'),
    opt('al-lyp', 'Lymphocytes %', '31', '%', 'no range printed (Not Estab.)', 'Printed by the portal under the label “Lymphocytes Absolute”, but with a % unit, so it is the lymphocyte percentage. The report printed no range. 31% is in the middle of the usual adult share of about 20–40%.'),
    mid('al-mop', 'Monocytes %', '8', '%', 'no range printed (Not Estab.)', 'The report printed no range for this percentage. 8% is at the top of the usual adult share of about 2–8%, so it is scored just under optimal. The absolute monocyte count 0.5 is mid-range.'),
    opt('al-eop', 'Eosinophils %', '2', '%', 'no range printed (Not Estab.)', 'The report printed no range for this percentage. 2% is within the usual adult share of about 0–6%. A normal eosinophil level does not suggest an active allergy response on this draw.'),
    opt('al-bap', 'Basophils %', '0', '%', 'no range printed (Not Estab.)', 'The report printed no range for this percentage. 0% is normal; basophils are a very small share of white cells.'),
    opt('al-neua', 'Neutrophils Absolute', '3.7', 'x10E3/uL', '1.4–7.0', 'Middle of the printed range 1.4–7.0.'),
    opt('al-lya', 'Lymphocytes Absolute', '2', 'x10E3/uL', '0.7–3.1', 'Middle of the printed range 0.7–3.1.'),
    opt('al-moa', 'Monocytes Absolute', '0.5', 'x10E3/uL', '0.1–0.9', 'Middle of the printed range 0.1–0.9.'),
    opt('al-eoa', 'Eosinophils Absolute', '0.1', 'x10E3/uL', '0.0–0.4', 'Inside the printed range 0.0–0.4.'),
    opt('al-baa', 'Basophils Absolute', '0', 'x10E3/uL', '0.0–0.2', 'Inside the printed range 0.0–0.2; zero is normal for basophils.'),
    opt('al-igp', 'Immature Granulocytes %', '0', '%', 'no range printed (Not Estab.)', 'The report printed no range. 0% is normal; immature white cells are usually absent or very low.'),
    opt('al-iga', 'Immature Granulocytes Absolute', '0', 'x10E3/uL', '0.0–0.1', 'Inside the printed range 0.0–0.1; zero is normal.')
  ];
  var findings = [
    { id: 'al-f-1', n: 'Total testosterone at the floor', v: 'P3', ref: 'Total testosterone 10 ng/dL (premenopausal 10–55).', nodef: true,
      tip: 'Inside the range but exactly at its bottom. Not urgent. Low-normal testosterone in a 32-year-old woman can go with lower energy, libido or muscle tone. Ask your clinician whether free testosterone and SHBG would help complete the picture.' },
    { id: 'al-f-2', n: 'Prolactin just below range', v: 'P3', ref: 'Prolactin 4.7 ng/mL (4.8–23.4, flagged low).', nodef: true,
      tip: 'Barely under the floor. Not urgent. Afternoon draws and some medicines can lower it. Mention it to your clinician, especially if periods are irregular.' },
    { id: 'al-f-3', n: 'LDL one point over the line', v: 'P4', ref: 'LDL 100 mg/dL (0–99, flagged high) · HDL 41 mg/dL (>39).', nodef: true,
      tip: 'A very mild LDL rise; the lab’s own table calls 100–129 near optimal. HDL is in range but low for a protective level. Total cholesterol and triglycerides are good. Worth rechecking with ApoB at a future panel.' },
    { id: 'al-f-4', n: 'Estradiol depends on cycle day', v: 'P4', ref: 'Estradiol 34.2 pg/mL (follicular 12.5–166.0, luteal 43.8–211.0).', nodef: true,
      tip: 'Normal for the first half of the cycle, low for the second half. The cycle day was not printed, so noting it would make this result clear.' }
  ];

  var groups = [
    ['Hormones (12/07/2026)', hormones],
    ['Lipids (06/19/2026)', lipids],
    ['Blood sugar (06/19/2026)', sugar],
    ['Kidney and electrolytes (06/19/2026)', kidney],
    ['Liver and protein (06/19/2026)', liver],
    ['Blood counts (06/19/2026)', heme]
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

  window.AL_LABS = {
    sub: 'LabCorp · blood counts, metabolic and lipid panel 06/19/2026 8:05 AM · hormones 12/07/2026 2:38 PM · fasting status not printed · ' + total.n + ' markers scored',
    l: 'Custom wellness score',
    score: String(total.score),
    outof: '/100',
    g: 'Strong overall · ' + total.score + '/100 · two results just outside the range',
    c: 'Informational only, not a diagnosis. No urgent result is apparent from these reports. Two results are just outside their ranges: prolactin 4.7 ng/mL is 0.1 below 4.8, and LDL 100 mg/dL is one point above 99. Total testosterone 10 ng/dL sits exactly at the bottom of the premenopausal range, and estradiol 34.2 pg/mL is normal for the first half of the cycle but would be low for the second half (cycle day not printed). HDL 41 mg/dL is just above its floor. Hemoglobin 15.6 and hematocrit 46.5% are near the top of their ranges. Blood sugar, kidney, liver and the rest of the blood count look good. A1c, TSH and vitamin D were described as checked but their results were not in the reports shared, so they are not shown.',
    domains: domains,
    bannerattr: '',
    banner: 'Custom wellness score, not a validated diagnosis. A marker scores 4 when it is optimal: it meets a cutoff printed on the report or a functional window inside the reference range for a woman her age. It scores 3 when it is inside the reference range but sits at an edge of it or short of the optimal window. It scores 1 when it is outside the reference range. These results are ' +
      total.c4 + ' × 4 + ' + total.c3 + ' × 3 + ' + total.c1 + ' × 1 = ' + total.pts + ' points. ' + total.pts + ' ÷ ' + (total.n * 4) + ' × 100 = ' + (total.pts / (total.n * 4) * 100).toFixed(2) + ', rounded to ' + total.score + '. ' + total.n +
      ' results are scored across two draws: the 06/19/2026 blood count, metabolic and lipid panel, and the 12/07/2026 hormone tests. The five differential percentages are scored against usual adult shares because the report printed no range. Not scored because they are calculated from other results: BUN/creatinine ratio, globulin and VLDL cholesterol. Tap a marker for what it measures and your result.',
    secs: secs,
    note: 'For research use only. Not medical advice.'
  };
  if (total.n !== 45) throw new Error('labs count ' + total.n);
})();
