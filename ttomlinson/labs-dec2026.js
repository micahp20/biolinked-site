/* Thomas Tomlinson: hospital panel collected 12/14/2026 09:41, delivered through MyChart. 
   Fasting status and reporting time were not printed. Male, age 44 at the draw.
   Custom wellness score, not a diagnosis: 4 = optimal (a printed cutoff or a functional window inside the
   reference range for a 44-year-old man), 3 = inside the reference range but at an edge of it or short of
   optimal, 1 = outside the reference range.
   Not scored: calculated anion gap, NRBC % and NRBC abs (no value was shown on the report), globulin and
   albumin/globulin ratio (not reported). Nothing is estimated for the unreported rows. */
(function () {
  function row(id, name, value, unit, ref, pc, pill, vc, pts, tip) {
    return { id: id, n: name, v: value, u: unit, ref: ref, pc: pc, p: pill, vc: vc, pts: pts, plain: true, tip: tip };
  }
  function opt(id, name, value, unit, ref, why) {
    return row(id, name, value, unit, ref, 'ok', 'Optimal', 'ok', 4, '<strong>' + name + '.</strong> ' + value + ' ' + unit + '. ' + why + ' Scored 4.');
  }
  function mid(id, name, value, unit, ref, why) {
    return row(id, name, value, unit, ref, 'normal', 'In range', 'normal', 3, '<strong>' + name + '.</strong> ' + value + ' ' + unit + '. ' + why + ' Scored 3.');
  }
  function out(id, name, value, unit, ref, pill, why) {
    return row(id, name, value, unit, ref, 'hi', pill, 'hi', 1, '<strong>' + name + '.</strong> ' + value + ' ' + unit + '. ' + why + ' Scored 1.');
  }
  function skip(id, name, value, unit, ref, why) {
    return row(id, name, value, unit, ref, 'normal', 'Not scored', 'normal', null, '<strong>' + name + '.</strong> ' + why);
  }

  var heme = [
    out('tt-hct', 'Hematocrit', '56.7', '%', '40.0–51.0 (male)', 'High',
      'Laboratory flag: 56.7% is above the male range 40.0–51.0. This is the most important result on this panel. Testosterone-therapy guidelines treat a hematocrit above 54% as the point to hold or lower the dose and re-check, because thicker blood raises clotting risk. Clinical priority: P1. Contact your prescribing clinician this week, and ask whether lowering the dose, donating blood or therapeutic phlebotomy, hydration and a sleep-apnea screen make sense. Go to urgent care at once for chest pain, shortness of breath, a severe headache, sudden vision change, or a swollen, painful leg. This is not a diagnosis.'),
    out('tt-hgb', 'Hemoglobin', '19.3', 'g/dL', '13.5–17.5', 'High',
      'Laboratory flag: 19.3 g/dL is above 13.5–17.5. It rises and falls with the hematocrit and the red cell count, and the three together point to too many red cells. Discuss with a clinician along with the hematocrit. This is not a diagnosis.'),
    out('tt-rbc', 'Red blood cell count', '6.4', '10^6/uL', '4.40–6.38', 'High',
      'Laboratory flag: 6.4 is just above 4.40–6.38. It lines up with the high hemoglobin and hematocrit. Discuss with a clinician. This is not a diagnosis.'),
    opt('tt-wbc', 'White blood cell count', '6.81', '10^3/uL', '3.80–9.50', 'Sits in the optimal window, mid-range on 3.80–9.50: immune reserve without sign of active infection.'),
    opt('tt-mcv', 'MCV', '88.6', 'fL', '81.5–99.8', 'Sits in the optimal window, mid-range on 81.5–99.8. Red cells are normal in size, so the high red cell mass is not coming from large cells.'),
    opt('tt-mch', 'MCH', '30.2', 'pg', '27.9–34.1', 'Sits in the optimal window, mid-range on 27.9–34.1.'),
    opt('tt-mchc', 'MCHC', '34.0', 'g/dL', '32.4–36.7', 'Sits in the optimal window, mid-range on 32.4–36.7.'),
    mid('tt-rdw', 'RDW', '13.6', '%', '11.5–15.2', 'Inside 11.5–15.2, just above the middle of the range, not in the lower half where the favorable direction sits (a lower RDW means more uniform cells). Not an out-of-range flag.'),
    opt('tt-plt', 'Platelet count', '236', '10^3/uL', '150–400', 'Sits in the optimal window, mid-range on 150–400.'),
    opt('tt-mpv', 'MPV', '10.6', 'fL', '8.7–11.7', 'Sits in the optimal window, inside 8.7–11.7 and away from either edge.'),
    opt('tt-lymphp', 'Lymphocytes', '22.9', '%', '15.0–45.0', 'Inside 15.0–45.0 and above the lower edge. The absolute lymphocyte count is scored separately and is mid-range.'),
    opt('tt-monop', 'Monocytes', '8.1', '%', '4.5–13.0', 'Sits in the optimal window, mid-range on 4.5–13.0.'),
    mid('tt-neutp', 'Neutrophils', '65.9', '%', '39.3–74.2', 'Inside 39.3–74.2 but in the upper third of it. The absolute neutrophil count is mid-range, so this is a small point, not a flag.'),
    opt('tt-ig', 'Immature granulocytes', '0.3', '%', '≤1.1', 'Under the printed limit of 1.1%, so nothing suggests the marrow is releasing unusually young white cells.'),
    opt('tt-eosp', 'Eosinophils', '2.2', '%', '0.6–7.6', 'Sits in the optimal window, in the lower half of 0.6–7.6.'),
    opt('tt-basop', 'Basophils', '0.6', '%', '0.3–1.7', 'Sits in the optimal window, in the lower half of 0.3–1.7.'),
    opt('tt-lymphabs', 'Absolute lymphocytes', '1.56', '10^3/uL', '1.00–3.00', 'Sits in the optimal window, in the lower-middle of 1.00–3.00.'),
    opt('tt-monoabs', 'Absolute monocytes', '0.55', '10^3/uL', '0.30–0.80', 'Sits in the optimal window, mid-range on 0.30–0.80.'),
    opt('tt-neutabs', 'Absolute neutrophils', '4.49', '10^3/uL', '1.70–6.50', 'Sits in the optimal window, mid-range on 1.70–6.50.'),
    opt('tt-igabs', 'Absolute immature granulocytes', '0.02', '10^3/uL', '0.00–0.10', 'Sits in the optimal window, in the lower part of 0.00–0.10.'),
    opt('tt-eosabs', 'Absolute eosinophils', '0.15', '10^3/uL', '0.03–0.40', 'Sits in the optimal window, in the lower half of 0.03–0.40.'),
    opt('tt-basoabs', 'Absolute basophils', '0.04', '10^3/uL', '0.02–0.10', 'Sits in the optimal window, in the lower half of 0.02–0.10.')
  ];
  var metabolic = [
    opt('tt-glu', 'Glucose', '85', 'mg/dL', '70–100', 'Inside 70–100 and well under 100. Fasting status was not printed on this report, so this is read as a glucose at the draw, not a diabetes screen. Not a diagnosis.')
  ];
  var kidney = [
    mid('tt-na', 'Sodium', '135', 'mEq/L', '135–145', 'Exactly on the lower limit of 135–145. It is not flagged, but it is at the edge. Worth a look on a repeat panel, especially with heavy water intake.'),
    mid('tt-k', 'Potassium', '5.0', 'mEq/L', '3.5–5.2', 'Inside 3.5–5.2 but in the top fifth of it. Not flagged. A slightly higher potassium can also come from the sample sitting before it was spun, so watch it on a repeat.'),
    opt('tt-cl', 'Chloride', '102', 'mEq/L', '97–110', 'Sits in the optimal window, mid-range on 97–110.'),
    opt('tt-co2', 'Carbon dioxide, total', '26', 'mEq/L', '22–31', 'Sits in the optimal window, mid-range on 22–31, so acid-base balance looks normal.'),
    opt('tt-bun', 'Urea nitrogen', '13', 'mg/dL', '7–23', 'Sits in the optimal window, in the lower-middle of 7–23.'),
    opt('tt-cr', 'Creatinine', '0.9', 'mg/dL', '0.70–1.30', 'Sits in the optimal window, mid-range on 0.70–1.30.'),
    opt('tt-egfr', 'Estimated GFR', '108', 'mL/min', '>60', 'Well above the printed floor of 60. Kidney filtration looks strong.'),
    opt('tt-ca', 'Calcium', '9.6', 'mg/dL', '8.5–10.4', 'Sits in the optimal window, mid-range on 8.5–10.4.'),
    opt('tt-tp', 'Total protein', '6.9', 'g/dL', '6.3–8.2', 'Sits in the optimal window, inside 6.3–8.2.'),
    opt('tt-alb', 'Albumin', '4.2', 'g/dL', '3.5–5.0', 'Sits in the optimal window, in the upper half of 3.5–5.0 and above the 4.0 functional floor.'),
    opt('tt-ast', 'AST', '29', 'IU/L', '17–59', 'Sits in the optimal window, in the lower-middle of 17–59.'),
    opt('tt-alt', 'ALT', '21', 'IU/L', '≤50', 'Well under the printed limit of 50, the favorable direction for ALT.'),
    opt('tt-alp', 'Alkaline phosphatase', '91', 'IU/L', '38–126', 'Sits in the optimal window, inside 38–126 and away from both edges.'),
    mid('tt-bili', 'Bilirubin, total', '1.3', 'mg/dL', '0.1–1.4', 'Inside 0.1–1.4 but at the top edge. Not flagged. Bilirubin can run higher when red cell mass is high, so it is worth re-checking alongside the hematocrit.')
  ];
  var hormones = [
    out('tt-tt', 'Testosterone, total', '>2,160', 'ng/dL', '132–813 (male)', 'High',
      'Laboratory flag: above the highest value the assay reports, 2,160 ng/dL, against a male range of 132–813. The true number is higher than anything this test can show. Total testosterone swings widely between injections, so the result depends on how long after the last injection the blood was drawn. That timing was not recorded on this report. A trough draw, just before the next injection, is the number that guides dose. The high red cell count above is the usual consequence of a sustained high level. Discuss with the prescribing clinician. This is not a diagnosis.'),
    out('tt-e2', 'Estradiol', '130.76', 'pg/mL', '5.37–65.90', 'High',
      'Laboratory flag: 130.76 pg/mL is about double the top of 5.37–65.90. Testosterone is converted to estradiol in body fat, so a very high testosterone commonly pulls estradiol up with it. Water retention, mood swings, breast tenderness and lower libido are what people notice. Discuss with the prescribing clinician; the testosterone dose is usually the first thing a clinician looks at. This is not a diagnosis.'),
    mid('tt-ft3', 'T3, free', '4.98', 'pg/mL', '2.77–5.27', 'Inside 2.77–5.27 but near the top. Functional ranges prefer the middle to upper-middle of the range, so it is scored as an edge result. Not flagged.'),
    mid('tt-ft4', 'T4, free', '0.92', 'ng/dL', '0.59–2.19', 'Inside 0.59–2.19 but in the lower part of it, below the 1.0–1.5 band functional ranges target. Not flagged. TSH is normal.'),
    opt('tt-tsh', 'TSH', '1.21', 'uIU/mL', '0.465–4.680', 'Under 2.5, the band functional ranges treat as optimal for TSH.'),
    mid('tt-cort', 'Cortisol, AM', '9.2', 'ug/dL', '4.5–22.7', 'Inside 4.5–22.7 but short of the 10 or higher a morning draw usually shows in functional ranges. Not flagged. Timing of the draw (09:41) and sleep the night before both move this number.')
  ];
  var inflammation = [
    out('tt-crp', 'hs-CRP', '5.28', 'mg/L', '<5', 'High',
      'Laboratory flag: 5.28 mg/L is just over the printed limit of under 5, and well above the under 1.0 that is considered low cardiovascular risk. One reading can be pushed up by a cold, a hard workout or a poor night, so the usual step is to repeat it in two to four weeks when well. A persistently raised value is worth discussing with a clinician. This is not a diagnosis.')
  ];
  var unscored = [
    skip('tt-ag', 'Anion gap', '7', 'mEq/L', '6–14', '7 mEq/L, inside 6–14. It is calculated from sodium, chloride and CO2, which are scored above, so it is not counted twice.'),
    skip('tt-nrbcp', 'NRBC %', 'No value shown', '', '≤0.2', 'The report listed this test with a range of 0.2 or below but showed no result. It is left out rather than guessed.'),
    skip('tt-nrbca', 'NRBC absolute', 'No value shown', '', '0.00–0.01', 'The report listed this test with a range of 0.00–0.01 but showed no result. It is left out rather than guessed.'),
    skip('tt-glob', 'Globulin', 'Not reported', '', '', 'Globulin was not reported on this panel, so it and the albumin/globulin ratio are left out.')
  ];

  var groups = [
    ['Blood counts', heme],
    ['Blood sugar', metabolic],
    ['Kidney, electrolytes and liver', kidney],
    ['Hormones and thyroid', hormones],
    ['Inflammation', inflammation]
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
  var secs = groups.map(function (g) { var t = tally(g[1]); return { t: g[0] + ' · ' + t.score + '/100 · ' + t.n + ' scored', rows: g[1] }; });
  secs.push({ t: 'Shown and not scored', rows: unscored });

  window.TT_LABS = {
    sub: 'Hospital panel via MyChart · collected 12/14/2026 09:41 · fasting status not printed · ' + total.n + ' markers scored',
    l: 'Custom wellness score',
    score: String(total.score),
    outof: '/100',
    g: 'Organs and thyroid fine, red cells and hormones off target · ' + total.score + '/100 · 6 results high',
    c: 'Informational only, not a diagnosis. Clinical priority P1: hematocrit 56.7% (range 40.0–51.0), hemoglobin 19.3 g/dL and red cell count 6.4 are all high. Above 54% is the level where testosterone-therapy guidelines advise holding or lowering the dose and re-checking, so please contact the prescribing clinician this week and ask about dose, donating blood or therapeutic phlebotomy, and a sleep-apnea screen. Go to urgent care for chest pain, shortness of breath, a severe headache, sudden vision change or a swollen, painful leg. Total testosterone is above the 2,160 ng/dL the assay can report and estradiol is 130.76 pg/mL (range 5.37–65.90); the draw time relative to the last injection was not recorded, and a trough draw is the useful comparison. hs-CRP is 5.28 mg/L, just over the under-5 limit, and is worth repeating when well. Thyroid, kidney, liver, glucose and white cells are all normal. Not on this panel: lipids, A1c, PSA, SHBG, LH/FSH and vitamin D, so nothing is said about them. Update Dec 15, 2026: the testosterone dose was lowered to 50 mg (20 units) on Mondays and Thursdays. Update Dec 24, 2026: the testosterone dose is now 75 mg (30 units) on Mondays, Wednesdays and Fridays; recheck testosterone, estradiol and hematocrit in about 6 weeks, with blood drawn right before a shot.',
    bioAge: {
      /* Age 44 at the 12/14/2026 draw (44.85 from the date of birth on the report; the date of birth is not on the page).
         Computed with /workspace/ledger/scripts/phenoage.py. */
      age: 44.85,
      draw: 'Estimate, not a diagnosis. Panel collected 12/14/2026. Likely range about 40 to 47 years, from re-running the formula with each input moved by realistic repeat-test variation and combining them. The very high hematocrit and hemoglobin, likely from testosterone therapy, are not formula inputs, but a high red cell mass can shift MCV, RDW and lymphocyte share, and PhenoAge was built on people who were not on testosterone. A single hs-CRP of 5.28 mg/L adds to the estimate and would likely fall on a repeat when well. Fasting status was not printed',
      m: {
        albumin:    { v: 4.2,  u: 'g/dL',  src: 'metabolic panel 12/14/2026' },
        creatinine: { v: 0.9,  u: 'mg/dL', src: '12/14/2026' },
        glucose:    { v: 85,   u: 'mg/dL', src: '12/14/2026, fasting status not printed' },
        crp:        { v: 5.28, u: 'mg/L',  src: 'hs-CRP 12/14/2026' },
        lymph:      { v: 22.9, u: '%',     src: '12/14/2026' },
        mcv:        { v: 88.6, u: 'fL',    src: '12/14/2026' },
        rdw:        { v: 13.6, u: '%',     src: '12/14/2026' },
        alp:        { v: 91,   u: 'U/L',   src: '12/14/2026' },
        wbc:        { v: 6.81, u: 'K/uL',  src: '12/14/2026' }
      }
    },
    explain: {
      t: "What's driving your thick blood",
      h: [
        ['Why smoking makes it worse',
         '<p>Thomas, smoking anything, weed included, puts carbon monoxide into your blood. Carbon monoxide takes the place of oxygen, so your blood carries less of it. Your body answers by making more red blood cells.</p>' +
         '<p>Testosterone already tells your body to make more red blood cells. Smoking stacks on top of that. That is a big reason your hematocrit is 56.7% and your hemoglobin is 19.3 g/dL, both well above the normal range.</p>'],
        ['Why thick blood is dangerous',
         '<p>Thick blood moves slower and clots more easily. That raises your risk of:</p>' +
         '<ul><li>Blood clots in the legs (DVT)</li><li>A clot that travels to the lungs (pulmonary embolism)</li><li>Stroke and heart attack</li><li>High blood pressure and extra strain on your heart</li></ul>' +
         '<p>The risk is highest when TRT and smoking are combined. This is the part to take seriously.</p>'],
        ['What helps',
         '<ul><li><strong>Stop smoking, or switch to edibles.</strong> No smoke means no carbon monoxide.</li><li><strong>Your TRT dose:</strong> 75 mg (30 units) on Mondays, Wednesdays and Fridays.</li><li><strong>A blood draw ordered by a doctor</strong> (called therapeutic phlebotomy) to bring the red cells down.</li><li><strong>Drink plenty of water</strong> every day. Being low on water makes blood thicker.</li><li><strong>Get checked for sleep apnea.</strong> Pauses in breathing at night can push red cells up too.</li></ul>'],
        ['Your diet matters too',
         '<p>Extra body fat and a poor diet turn more of your testosterone into estradiol. Yours is 130.76 pg/mL, about double the top of the range. They also drive inflammation, and your hs-CRP is 5.28 mg/L, a little over the limit.</p>' +
         '<p>Eating cleaner, cutting back on processed food and alcohol, and losing fat all help bring both numbers down.</p>'],
        ['Next steps',
         '<p>Please see a doctor about your hematocrit soon.</p>' +
         '<p>In about 6 weeks, recheck your CBC (blood count), testosterone, estradiol and CRP. Have the blood drawn right before a shot, so the numbers compare fairly.</p>'],
      ],
      f: 'Informational only, not a diagnosis. Talk with a doctor before changing anything.'
    },
    domains: domains,
    bannerattr: '',
    banner: 'Custom wellness score, not a validated diagnosis. A marker scores 4 when it is optimal: it meets a cutoff printed on this report or a functional window inside the reference range for a 44-year-old man. It scores 3 when it is inside the reference range but sits at an edge of it or short of optimal. It scores 1 when it is outside the reference range. ' +
      total.c4 + '×4 + ' + total.c3 + '×3 + ' + total.c1 + '×1 = ' + total.pts + ' points. ' + total.pts + ' ÷ (' + total.n + '×4) × 100 = ' + (total.pts / (total.n * 4) * 100).toFixed(2) + ', rounded to ' + total.score + '. ' + total.n + ' results are scored. Not scored: the calculated anion gap, the two NRBC rows (no result was shown) and globulin (not reported). Tap any marker for what it measures and why it scored as it did. For research use only. Not medical advice.',
    secs: secs,
    note: 'Informational only, not a diagnosis or a treatment plan. This panel is the first on file for this page, so there is nothing earlier to compare it with. For research use only. Not medical advice.'
  };
  if (total.score !== 85 || total.n !== 44 || total.pts !== 150) { throw new Error('labs score mismatch ' + total.pts + ' ' + total.n + ' ' + total.score); }
})();
