/* Jennifer Lillard: panel pasted into her BioLinked intake (submitted 12/13/2026).
   Collection date, lab name and fasting status were not given. Female, age 42 (from intake).
   Custom wellness score, not a diagnosis: 4 = optimal (a printed cutoff or a functional window inside the
   reference range for a 42-year-old woman), 3 = inside the reference range but at an edge of it or short of
   optimal, 1 = outside the reference range.
   Not scored: anion gap, BUN/creatinine ratio, globulin, A/G ratio, cholesterol/HDL ratio (calculated) and the
   hemolysis / icteric / lipemia indices (sample quality checks). PhenoAge: 5 of 9 inputs missing, so no estimate. */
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
    opt('jl-na', 'Sodium', '139', 'meq/L', '136–145', 'Middle of the printed range 136–145.'),
    opt('jl-k', 'Potassium', '4.2', 'meq/L', '3.5–5.1', 'Inside the printed range 3.5–5.1, near the middle.'),
    mid('jl-cl', 'Chloride', '106', 'meq/L', '98–107', 'Inside the printed range but one point from the top of it, so it is scored just under optimal.'),
    opt('jl-co2', 'Carbon dioxide', '24', 'meq/L', '22–29', 'Inside the printed range 22–29.'),
    skip('jl-ag', 'Anion gap', '9', 'meq/L', '6–16', 'Calculated from sodium, chloride and CO2 above, so it is shown but not scored. Inside the printed range.'),
    mid('jl-bun', 'Urea nitrogen (BUN)', '7', 'mg/dL', '6–20', 'Inside the printed range but one point above the bottom of it, so it is scored just under optimal. A low BUN often goes with low protein intake, which fits her total protein at the bottom of its range.'),
    opt('jl-cr', 'Creatinine', '0.65', 'mg/dL', '0.51–0.95', 'Inside the printed range 0.51–0.95, a normal value for a woman.'),
    skip('jl-bc', 'BUN / creatinine ratio', '11', '', '7–25', 'Calculated from the BUN and creatinine above, so it is shown but not scored again.'),
    opt('jl-egfr', 'eGFR', '113', 'mL/min/1.73m2', '60 or above', 'Well above the printed cutoff of 60, which means good kidney filtering (CKD-EPI equation).'),
    mid('jl-ca', 'Calcium', '8.9', 'mg/dL', '8.6–10.0', 'Inside the printed range but in its lower quarter, so it is scored just under optimal. Albumin is normal, and low vitamin D can pull calcium toward the low side.')
  ];
  var liver = [
    mid('jl-tp', 'Protein, total', '6.4', 'g/dL', '6.4–8.3', 'Exactly at the bottom of the printed range 6.4–8.3, so it is scored just under optimal. Low protein intake is a common reason; her doctor can say whether anything else needs a look.'),
    opt('jl-alb', 'Albumin', '4.3', 'g/dL', '3.5–5.2', 'Inside the printed range, upper-middle, which is the favorable side for albumin.'),
    skip('jl-glob', 'Globulin (calculated)', '2.1', 'g/dL', '1.7–3.3', 'Calculated as total protein minus albumin, so it is shown but not scored. Inside the printed range.'),
    skip('jl-ag-r', 'Albumin / globulin ratio', '2.0', '', '1.3–2.8', 'Calculated from albumin and globulin, so it is shown but not scored. Inside the printed range.'),
    opt('jl-bili', 'Bilirubin, total', '0.4', 'mg/dL', '0.0–1.1', 'Low and inside the printed range 0.0–1.1, the favorable direction.'),
    opt('jl-alp', 'Alkaline phosphatase', '57', 'U/L', '35–104', 'Inside the printed range 35–104, in the lower half, which is normal.'),
    opt('jl-ast', 'AST', '20', 'U/L', '10–35', 'Inside the printed range 10–35, near the middle.'),
    out('jl-alt', 'ALT', '36', 'U/L', '10–35', 'H', 'One point above the printed top of 35, so the lab flagged it high. A small ALT bump can come from hard exercise, weight change, some medicines (duloxetine / Cymbalta lists liver-enzyme changes) or a fatty liver, and one number cannot say which. AST is normal at 20.' + CLIN)
  ];
  var sugar = [
    opt('jl-glu', 'Glucose', '87', 'mg/dL', '70–99', 'Inside the printed range and under 100. Fasting status was not given, so this is read as a plain glucose result.')
  ];
  var lipids = [
    opt('jl-tc', 'Cholesterol, total', '164', 'mg/dL', 'under 200', 'Under the printed cutoff of 200.'),
    opt('jl-tg', 'Triglycerides', '64', 'mg/dL', 'under 150', 'Well under the printed cutoff of 150 and under 100, the level most functional ranges aim for.'),
    mid('jl-hdl', 'HDL cholesterol', '47', 'mg/dL', '40 or above', 'Above the printed 40, but under 60, the level the report itself calls protective, so it is scored just under optimal. Regular exercise is the main way to raise HDL.'),
    out('jl-ldl', 'LDL cholesterol', '104', 'mg/dL', '0–99', 'H', 'Five points above the printed top of 99, so the lab flagged it high. It is a mild rise, and total cholesterol and triglycerides are normal. Diet, exercise and family history all move LDL; an ApoB test gives a clearer read.' + CLIN),
    skip('jl-chdl', 'Cholesterol / HDL ratio', '3.5', '', 'no range printed', 'Calculated from total cholesterol and HDL, so it is shown but not scored. Under 4 is generally read as favorable.')
  ];
  var thyroid = [
    opt('jl-tsh', 'TSH', '1.26', 'uIU/mL', '0.270–4.200', 'Inside the printed range and inside the 0.5–2.5 window most functional ranges aim for. Biotin supplements can skew this test.')
  ];
  var nutrients = [
    out('jl-vitd', 'Vitamin D, 25-hydroxy', '25', 'ng/mL', '30–80', 'L', 'Below the printed floor of 30, so the lab flagged it low. Low vitamin D is very common and is tied to low energy, mood and bone health. Biotin supplements can skew this test.' + CLIN),
    mid('jl-b12', 'Vitamin B12', '422', 'pg/mL', '232–1,245', 'Inside the printed range but in its lower half; most functional ranges aim above 500, so it is scored just under optimal.')
  ];
  var quality = [
    { id: 'jl-qc-h', n: 'Hemolysis index', v: '0', u: '', ref: 'sample check', pc: 'normal', p: 'Not scored', vc: 'normal', pts: null, nodef: true,
      tip: '<strong>Hemolysis index.</strong> A lab quality check, not a health marker: it measures whether red cells broke open in the tube, which can skew some results. 0 means no hemolysis, so her results are reliable. Not scored.' },
    { id: 'jl-qc-i', n: 'Icteric index', v: '1', u: '', ref: 'sample check', pc: 'normal', p: 'Not scored', vc: 'normal', pts: null, nodef: true,
      tip: '<strong>Icteric index.</strong> A lab quality check, not a health marker: it measures yellow color (bilirubin) in the sample that could interfere with tests. 1 is minimal. Not scored.' },
    { id: 'jl-qc-l', n: 'Lipemia index', v: '7', u: '', ref: 'sample check', pc: 'normal', p: 'Not scored', vc: 'normal', pts: null, nodef: true,
      tip: '<strong>Lipemia index.</strong> A lab quality check, not a health marker: it measures cloudiness from fat in the sample, which rises after a meal and can interfere with tests. 7 is low. Not scored.' }
  ];
  var findings = [
    { id: 'jl-p-1', n: 'ALT just above range', v: 'P3', ref: 'ALT 36 U/L (10–35). AST 20 is normal.', nodef: true,
      tip: 'A mild, single liver-enzyme result one point over the line. Not urgent. Mention it to her primary care doctor at her next visit, including that she takes Cymbalta (duloxetine) and which peptides she uses, and ask whether to recheck ALT and AST in a few months.' },
    { id: 'jl-p-2', n: 'Low vitamin D', v: 'P3', ref: 'Vitamin D 25 ng/mL (30–80).', nodef: true,
      tip: 'Below range. Not urgent. Ask her primary care doctor whether to take vitamin D and when to recheck it. Low vitamin D is tied to low energy and mood, which fits her goal of more energy.' },
    { id: 'jl-p-3', n: 'Cholesterol balance', v: 'P4', ref: 'LDL 104 mg/dL (0–99, high) · HDL 47 mg/dL (40+, under the protective 60).', nodef: true,
      tip: 'LDL is mildly high and HDL is in range but short of the protective level. Total cholesterol 164 and triglycerides 64 are good. Regular exercise and fiber help both. Worth rechecking with ApoB at her next panel.' },
    { id: 'jl-p-4', n: 'Protein at the bottom edge', v: 'P4', ref: 'Total protein 6.4 g/dL (6.4–8.3) · BUN 7 mg/dL (6–20).', nodef: true,
      tip: 'Both sit at the low edge, a pattern that often means low protein intake. Albumin 4.3 is normal. Eating protein at every meal supports her muscle-building goal; her doctor can say whether anything else needs a look.' }
  ];

  var groups = [
    ['Kidney and electrolytes', kidney],
    ['Liver and protein', liver],
    ['Blood sugar', sugar],
    ['Lipids', lipids],
    ['Thyroid', thyroid],
    ['Vitamins', nutrients]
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

  secs.push({ t: 'Sample quality checks · not scored', rows: quality });

  window.JL_LABS = {
    sub: 'Panel shared by Jennifer with her intake (12/13/2026) · collection date and lab not given · fasting status not given · ' + total.n + ' markers scored',
    l: 'Custom wellness score',
    score: String(total.score),
    outof: '/100',
    g: 'Good panel · ' + total.score + '/100 · three results just outside the range',
    c: 'Informational only, not a diagnosis. No urgent result is apparent from this panel. ALT 36 is one point above range (AST is normal), LDL 104 is mildly high, and vitamin D 25 is low. Total protein 6.4 sits at the bottom edge and HDL 47 is in range but under the protective 60. Kidney, blood sugar and thyroid results look good. Sex hormones, CRP and a blood count were not on this panel.',
    bioAge: {
      /* window.BioAge (Levine PhenoAge). Age 42 per intake. This panel has albumin, creatinine, glucose and ALP only.
         CRP, lymphocyte %, MCV, RDW and WBC were not tested (5 of 9 inputs, including RDW, the largest weight),
         so no estimate is made: the card shows the honest "missing inputs" state and switches to the exact
         PhenoAge automatically once a retest with hs-CRP and a CBC with differential is added here. */
      age: 42,
      draw: 'Panel shared 12/13/2026 (collection date not given)',
      m: {
        albumin:    { v: 4.3,  u: 'g/dL',  src: 'intake panel' },
        creatinine: { v: 0.65, u: 'mg/dL', src: 'intake panel' },
        glucose:    { v: 87,   u: 'mg/dL', src: 'intake panel, fasting status not given' },
        alp:        { v: 57,   u: 'U/L',   src: 'intake panel' }
      }
    },
    domains: domains,
    bannerattr: '',
    banner: 'Custom wellness score, not a validated diagnosis. A marker scores 4 when it is optimal: it meets a cutoff printed on this report or a functional window inside the reference range for a woman her age. It scores 3 when it is inside the reference range but sits at an edge of it or short of the optimal window. It scores 1 when it is outside the reference range. This panel is ' +
      total.c4 + ' × 4 + ' + total.c3 + ' × 3 + ' + total.c1 + ' × 1 = ' + total.pts + ' points. ' + total.pts + ' ÷ ' + (total.n * 4) + ' × 100 = ' + (total.pts / (total.n * 4) * 100).toFixed(2) + ', rounded to ' + total.score + '. ' + total.n +
      ' results are scored. Not scored because they are calculated from other results: anion gap, BUN/creatinine ratio, globulin, albumin/globulin ratio and cholesterol/HDL ratio. The hemolysis, icteric and lipemia indices are sample quality checks, not health markers, so they are not scored. The collection date and lab name were not given. Tap a marker for what it measures and her result.',
    secs: secs,
    note: 'Informational only, not a diagnosis or a treatment plan. Not on this panel: hs-CRP, a blood count (CBC with differential), sex hormones (estradiol, progesterone, FSH/LH, testosterone, DHEA-S), insulin, A1c, ferritin, free T3/T4 and ApoB. Biological age (PhenoAge) needs CRP, lymphocyte %, MCV, RDW and WBC, so it is not estimated until those are tested. For research use only. Not medical advice.'
  };
  if (total.score !== 83 || total.n !== 22 || total.pts !== 73) {
    throw new Error('labs score mismatch ' + total.pts + ' ' + total.n + ' ' + total.score);
  }
})();
