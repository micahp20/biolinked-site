/* BioLinked shared biological-age module (Levine PhenoAge, Aging 2018).
   Usage: window.BioAge.renderCard(cfg) returns HTML for the Labs view.
   cfg = { age: <years at draw>, draw: 'Quest 11/02/2026',
           m: { albumin:{v,u,src}, creatinine, glucose, crp, lymph, mcv, rdw, alp, wbc } }
   Units expected: albumin g/dL, creatinine mg/dL, glucose mg/dL, CRP mg/L,
   lymphocytes %, MCV fL, RDW %, ALP U/L, WBC 10^3/uL. A value may carry
   bound:'<' when the lab printed "<x"; the bound is used and flagged.
   Missing markers or age render a "needs X" card instead of a number.
   Estimated mode (Micah 2026-12-17): when age is known and only 1 or 2 of the 9
   biomarkers are missing (most often hs-CRP on CBC+CMP panels), each missing marker
   is filled with a conservative, older-leaning default and the card is badged
   "Estimated biological age". Age missing or 3+ markers missing still shows "Needs X".
   A page that sets its own cfg.estimate scenarios keeps that opt-in estimate.
   Average Adult calibration (Micah 2026-12-17, after PR #469): raw Levine PhenoAge was
   fitted on 1988-1994 NHANES general-population data, so average adult labs read years
   younger than real age; the earlier healthy-optimal baseline (META[k].ref) added
   ~11-12 years and penalized good labs. The displayed BioLinked Biological Age is:
     bioAge = age + (phenoAge(client, age) - phenoAge(AVG_ADULT_VEC, age))
   so typical adult labs equal the real age and strong bloodwork scores younger.
   Per-marker contributions are measured against AVG_ADULT_VEC too. META[k].ref stays
   only as the displayed optimal target. phenoAge() itself is the unchanged formula. */
(function () {
  var KEYS = ['albumin', 'creatinine', 'glucose', 'crp', 'lymph', 'mcv', 'rdw', 'alp', 'wbc'];
  var META = {
    albumin:    { n: 'Albumin', u: 'g/dL', ref: 4.5, why: 'Main blood protein made by the liver. Higher albumin is linked to better nutrition and lower risk, so it pulls the estimate younger.' },
    creatinine: { n: 'Creatinine', u: 'mg/dL', ref: 0.9, why: 'Muscle waste product the kidneys clear. Higher values push the estimate older; muscle mass and creatine use also raise it.' },
    glucose:    { n: 'Glucose (fasting)', u: 'mg/dL', ref: 85, why: 'Blood sugar at the draw. Higher fasting glucose pushes the estimate older.' },
    crp:        { n: 'CRP', miss: 'CRP (hs-CRP)', u: 'mg/L', ref: 0.5, why: 'Marker of inflammation. The formula uses its logarithm, so moving from 1 to 0.5 matters as much as 4 to 2. Lower is younger.' },
    lymph:      { n: 'Lymphocytes', miss: 'Lymphocyte %', u: '%', ref: 30, why: 'Share of white cells that are lymphocytes. A higher share pulls the estimate younger; it tends to fall with age and stress.' },
    mcv:        { n: 'MCV', u: 'fL', ref: 90, why: 'Average red-cell size. Larger cells push the estimate older; B12/folate status and alcohol can raise MCV.' },
    rdw:        { n: 'RDW', u: '%', ref: 12.5, why: 'How much red-cell size varies. It carries the largest weight in the formula; each 1% higher adds roughly 3–4 years to the estimate.' },
    alp:        { n: 'Alkaline phosphatase', u: 'U/L', ref: 70, why: 'Enzyme from liver and bone. Higher pushes the estimate older; a low value pulls it younger in the formula, even if the lab flags it low.' },
    wbc:        { n: 'White blood cells', u: 'K/uL', ref: 5.5, why: 'Total white cell count. Higher counts push the estimate older.' }
  };
  /* Levine 2018 PhenoAge. Inputs in conventional US units; converted here. */
  function phenoAge(x, age) {
    var xb = -19.907
      - 0.0336 * (x.albumin * 10)
      + 0.0095 * (x.creatinine * 88.4)
      + 0.1953 * (x.glucose / 18.016)
      + 0.0954 * Math.log(x.crp / 10)
      - 0.0120 * x.lymph
      + 0.0268 * x.mcv
      + 0.3306 * x.rdw
      + 0.00188 * x.alp
      + 0.0554 * x.wbc
      + 0.0804 * age;
    var M = 1 - Math.exp(-1.51714 * Math.exp(xb) / 0.0076927);
    return 141.50225 + Math.log(-0.00553 * Math.log(1 - M)) / 0.090165;
  }
  function missing(cfg) {
    var miss = [];
    KEYS.forEach(function (k) {
      var m = cfg && cfg.m && cfg.m[k];
      if (!m || typeof m.v !== 'number' || !(m.v > 0 || (k === 'lymph' && m.v >= 0))) miss.push(META[k].miss || META[k].n);
    });
    if (!(cfg && typeof cfg.age === 'number' && cfg.age > 0)) miss.push('age');
    return miss;
  }
  /* Average Adult baseline: the baseline the displayed age and the per-marker years are centered on. */
  var AVG_ADULT_VEC = { albumin: 4.1, creatinine: 0.9, glucose: 98, crp: 2.0, lymph: 29, mcv: 90, rdw: 13.4, alp: 75, wbc: 7.0 };
  var REF_VEC = AVG_ADULT_VEC;
  /* Re-centered BioLinked Biological Age from a raw Levine PhenoAge. */
  function recenter(raw, age) { return age + (raw - phenoAge(REF_VEC, age)); }
  /* Conservative, older-leaning defaults (never flattering): lower albumin/lymphocytes and
     higher creatinine/glucose/MCV/RDW/ALP/WBC/CRP all push PhenoAge older. */
  var DEFAULTS = { crp: 2.0, albumin: 4.1, creatinine: 1.05, glucose: 98, lymph: 25, mcv: 93, rdw: 13.4, alp: 85, wbc: 7.0 };
  function missingKeys(cfg) {
    var miss = [];
    KEYS.forEach(function (k) {
      var m = cfg && cfg.m && cfg.m[k];
      if (!m || typeof m.v !== 'number' || !(m.v > 0 || (k === 'lymph' && m.v >= 0))) miss.push(k);
    });
    return miss;
  }
  function nm(k) { return META[k].miss || META[k].n; }
  function dv(k) { return k === 'crp' ? '2.0' : k === 'wbc' ? '7.0' : String(DEFAULTS[k]); }
  function canEstimate(cfg) {
    if (!(cfg && typeof cfg.age === 'number' && cfg.age > 0)) return false;
    if (cfg.estimate && cfg.estimate.scenarios && cfg.estimate.scenarios.length) return false;
    var n = missingKeys(cfg).length;
    return n >= 1 && n <= 2;
  }
  /* Same math as the exact path, run on real values plus conservative defaults for 1-2 missing markers. */
  function computeEstimated(cfg) {
    var imp = missingKeys(cfg), x = {}, mm = {};
    KEYS.forEach(function (k) {
      if (imp.indexOf(k) >= 0) { x[k] = DEFAULTS[k]; mm[k] = { v: DEFAULTS[k], u: META[k].u, imputed: true }; }
      else { x[k] = cfg.m[k].v; mm[k] = cfg.m[k]; }
    });
    var pa = phenoAge(x, cfg.age);
    var contrib = KEYS.map(function (k) {
      var y = {}; KEYS.forEach(function (j) { y[j] = x[j]; });
      y[k] = AVG_ADULT_VEC[k];
      return { k: k, d: pa - phenoAge(y, cfg.age), imputed: imp.indexOf(k) >= 0 };
    }).sort(function (a, b) { return Math.abs(b.d) - Math.abs(a.d); });
    var ba = recenter(pa, cfg.age);
    return { ok: true, estimated: true, imputed: imp.slice(), pheno: ba, bioAge: ba, rawPheno: pa, refPheno: phenoAge(REF_VEC, cfg.age),
      diff: ba - cfg.age, delta: pa - phenoAge(REF_VEC, cfg.age), contrib: contrib, x: x, mm: mm };
  }
  function compute(cfg) {
    if (canEstimate(cfg)) return computeEstimated(cfg);
    var miss = missing(cfg);
    if (miss.length) return { ok: false, missing: miss, have: KEYS.filter(function (k) { return miss.indexOf(META[k].miss || META[k].n) < 0; }).map(function (k) { var m = cfg.m[k]; return (META[k].miss || META[k].n) + ' ' + bnd(m) + m.v + ' ' + (m.u || META[k].u); }) };
    var x = {};
    KEYS.forEach(function (k) { x[k] = cfg.m[k].v; });
    var pa = phenoAge(x, cfg.age);
    var contrib = KEYS.map(function (k) {
      var y = {}; KEYS.forEach(function (j) { y[j] = x[j]; });
      y[k] = AVG_ADULT_VEC[k];
      return { k: k, d: pa - phenoAge(y, cfg.age) };
    }).sort(function (a, b) { return Math.abs(b.d) - Math.abs(a.d); });
    var ba = recenter(pa, cfg.age);
    return { ok: true, pheno: ba, bioAge: ba, rawPheno: pa, refPheno: phenoAge(REF_VEC, cfg.age),
      diff: ba - cfg.age, delta: pa - phenoAge(REF_VEC, cfg.age), contrib: contrib, x: x };
  }
  function bnd(m) { return m.bound === '<' ? '&lt;' : m.bound === '>' ? '&gt;' : ''; }
  function f1(n) { return (Math.round(n * 10) / 10).toFixed(1); }
  function css() {
    if (document.getElementById('bage-css')) return '';
    return '<style id="bage-css">.bage .bdiff{font-size:15px;font-weight:700;color:var(--deep-ac,#d4af37);margin-top:6px}' +
      '.bage .bdiff.older{color:#f0a37a}.bage .n small{margin-left:4px}' +
      '.bage-list .lv.ok{color:var(--ok)}.bage-list .lv.hi{color:var(--warn)}' +
      '.bage-list .bbar{height:4px;border-radius:2px;background:var(--line2);margin-top:6px;position:relative;overflow:hidden}' +
      '.bage-list .bbar i{position:absolute;top:0;bottom:0;border-radius:2px}' +
      '.bage .best-pill{display:inline-block;margin-top:8px;padding:3px 10px;border-radius:999px;border:1px solid var(--deep-ac,#d4af37);color:var(--deep-ac,#d4af37);font-size:12px;font-weight:700;letter-spacing:.02em}' +
      '.bage-list .pill.est{border:1px dashed var(--deep-ac,#d4af37);color:var(--deep-ac,#d4af37)}</style>';
  }
  function fullX(cfg, sc) {
    var x = {};
    KEYS.forEach(function (k) { var m = cfg.m && cfg.m[k]; x[k] = (m && typeof m.v === 'number' && m.v > 0) ? m.v : sc[k]; });
    return x;
  }
  function renderEstimate(cfg, r, o) {
    var es = cfg.estimate, scs = es.scenarios, age = cfg.age;
    var vals = scs.map(function (sc) { return recenter(phenoAge(fullX(cfg, sc), age), age); });
    var ci = es.central != null ? es.central : Math.floor(scs.length / 2);
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), mid = vals[ci];
    var younger = mid < age, ad = Math.abs(age - mid);
    var scen = scs.map(function (sc, i) { return 'CRP ' + sc.crp + ' mg/L with lymphocytes ' + sc.lymph + '% gives ' + f1(vals[i]); }).join('; ');
    o.push('<div class="score bage best"><div class="l">Biological age · estimate</div>' +
      '<div class="n" style="font-size:34px">Estimated ~' + Math.round(mid) + '<small>years</small></div>' +
      '<div class="bdiff' + (younger ? '' : ' older') + '">' + (scs.length > 1 ? 'Range ' + Math.round(lo) + '–' + Math.round(hi) + ' · ' + f1(ad) + ' years ' : 'about ' + Math.round(ad) + ' years ') + (younger ? 'younger' : 'older') + ' than real age ' + Math.round(age) + '</div>' +
      '<div class="c"><b>This is an estimate, not her exact biological age.</b> ' + r.missing.join(' and ') + ' ' + (r.missing.length > 1 ? 'were' : 'was') + ' not tested on this panel, so ' + (r.missing.length > 1 ? 'they were ' : 'it was ') + (scs.length > 1 ? 'assumed at ' + (es.conservative ? 'conservative' : 'typical') + ' values. Assumptions swept: ' + scen : 'assumed at a conservative value: ' + scen) + '. ' +
      'A retest with hs-CRP and a CBC with differential gives the exact number, and this card switches to it automatically. Uses the Levine (2018) PhenoAge biomarker weights, calibrated to an average adult baseline so typical adult labs equal your chronological age and strong bloodwork scores younger. Not a diagnosis.</div>' +
      (r.have.length ? '<div class="c">Her real results used: ' + r.have.join(', ') + '. Real age ' + f1(age) + '.</div>' : '') +
      '</div>');
    /* contribution breakdown: only markers actually on her report, computed at the middle assumption */
    var x = fullX(cfg, scs[ci]), base = phenoAge(x, age);
    var real = KEYS.filter(function (k) { var m = cfg.m && cfg.m[k]; return m && typeof m.v === 'number' && m.v > 0; });
    var contrib = real.map(function (k) { var y = {}; KEYS.forEach(function (j) { y[j] = x[j]; }); y[k] = AVG_ADULT_VEC[k]; return { k: k, d: base - phenoAge(y, age) }; })
      .sort(function (a, b) { return Math.abs(b.d) - Math.abs(a.d); });
    var max = 0; contrib.forEach(function (c) { if (Math.abs(c.d) > max) max = Math.abs(c.d); });
    o.push('<div class="seclbl">What moves it<span class="cnt">her results only · years vs average adult</span></div><div class="list bage-list">');
    contrib.forEach(function (c) {
      var mt = META[c.k], m = cfg.m[c.k], id = 'bage-' + c.k;
      var d = Math.round(c.d * 10) / 10, zero = d === 0;
      var cls = zero ? 'normal' : (d > 0 ? 'hi' : 'ok');
      var sign = zero ? '±0.0' : (d > 0 ? '+' : '−') + Math.abs(d).toFixed(1);
      var w = max ? Math.max(2, Math.abs(c.d) / max * 50) : 0;
      var bar = zero ? '' : '<div class="bbar"><i style="' + (d > 0 ? 'left:50%' : 'right:50%') + ';width:' + w.toFixed(1) + '%;background:var(--' + (d > 0 ? 'warn' : 'ok') + ')"></i></div>';
      var val = bnd(m) + m.v + ' ' + (m.u || mt.u);
      o.push('<div class="lrow" onclick="tt(\'' + id + '\')"><div class="lt"><span class="qm">?</span>' +
        '<span class="ln">' + mt.n + '</span><span class="lv ' + cls + '">' + sign + '<em> yrs</em></span></div>' +
        '<div class="lmeta"><span class="lref">' + val + ' · avg adult ' + AVG_ADULT_VEC[mtk(mt)] + ' ' + mt.u + ' · optimal ' + mt.ref + ' ' + mt.u + '</span>' +
        '<span class="pill ' + cls + '">' + (zero ? 'Neutral' : d > 0 ? 'Adds' : 'Subtracts') + '</span></div>' + bar +
        '<div class="ltip" id="' + id + '"><strong>' + mt.n + '.</strong> ' + mt.why +
        ' Your ' + val + (m.src ? ' (' + m.src + ')' : '') + ' versus the average adult value of ' + AVG_ADULT_VEC[c.k] + ' ' + mt.u + ' ' +
        (zero ? 'makes no difference.' : (d > 0 ? 'adds ' : 'takes off ') + Math.abs(d).toFixed(1) + ' years.') +
        ' Computed on the estimated card by re-running the formula with only this marker set to the average adult value, holding the assumed CRP and lymphocyte values at the assumption used for this estimate. The optimal target is shown for comparison.</div></div>');
    });
    o.push('</div>');
    return o.join('');
  }
  function mtk(mt) { for (var i = 0; i < KEYS.length; i++) if (META[KEYS[i]] === mt) return KEYS[i]; }
  function joinNames(a) { return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]; }
  function renderEstimated(cfg, r, o) {
    var younger = r.diff < 0, ad = Math.abs(r.diff);
    var names = r.imputed.map(nm), many = names.length > 1;
    var defs = r.imputed.map(function (k) { return nm(k) + ' ' + dv(k) + ' ' + META[k].u; }).join(', ');
    o.push('<div class="score bage best-est"><div class="l">Estimated biological age</div>' +
      '<div class="n">' + f1(r.pheno) + '<small>years</small></div>' +
      '<div class="bdiff' + (younger ? '' : ' older') + '">' + f1(ad) + ' years ' + (younger ? 'younger' : 'older') +
      ' than real age ' + f1(cfg.age) + '</div>' +
      '<div><span class="best-pill">Estimated · missing ' + names.join(' and ') + ' (conservative default used)</span></div>' +
      '<div class="c">' + (cfg.draw ? cfg.draw + '. ' : '') +
      joinNames(names) + ' ' + (many ? 'were' : 'was') + ' not tested on this panel, so ' + (many ? 'conservative defaults were' : 'a conservative default was') +
      ' used instead (' + defs + '). ' + (r.imputed.every(function (k) { return DEFAULTS[k] === AVG_ADULT_VEC[k]; })
        ? (many ? 'These defaults match the average adult baseline, so they neither add nor subtract years. ' : 'This default matches the average adult baseline, so it neither adds nor subtracts years. ')
        : (many ? 'These defaults lean' : 'This default leans') + ' toward an older result rather than a flattering one, so the real number is likely the same or younger. ') +
      'Adding ' + joinNames(names) + ' to a future panel will sharpen this estimate. ' +
      'Uses the Levine (2018) PhenoAge biomarker weights, calibrated to an average adult baseline so typical adult labs equal your chronological age and strong bloodwork scores younger. Not a diagnosis.</div></div>');
    var max = 0; r.contrib.forEach(function (c) { if (Math.abs(c.d) > max) max = Math.abs(c.d); });
    o.push('<div class="seclbl">What moves it<span class="cnt">years vs average adult</span></div><div class="list bage-list">');
    r.contrib.forEach(function (c) {
      var mt = META[c.k], m = r.mm[c.k], id = 'bage-' + c.k;
      var d = Math.round(c.d * 10) / 10, zero = d === 0;
      var cls = zero ? 'normal' : (d > 0 ? 'hi' : 'ok');
      var sign = zero ? '±0.0' : (d > 0 ? '+' : '−') + Math.abs(d).toFixed(1);
      var w = max ? Math.max(2, Math.abs(c.d) / max * 50) : 0;
      var bar = zero ? '' : '<div class="bbar"><i style="' + (d > 0 ? 'left:50%' : 'right:50%') + ';width:' + w.toFixed(1) +
        '%;background:var(--' + (d > 0 ? 'warn' : 'ok') + ')"></i></div>';
      var val = bnd(m) + m.v + ' ' + (m.u || mt.u);
      var shown = c.imputed ? 'Not tested · conservative default used (' + dv(c.k) + ' ' + mt.u + ')' : val;
      var tipTail = c.imputed
        ? ' ' + nm(c.k) + ' was not tested on this panel, so a conservative default of ' + dv(c.k) + ' ' + mt.u + ' was used' + (DEFAULTS[c.k] === AVG_ADULT_VEC[c.k] ? ', the same as the average adult value' : ', which leans toward an older result') + '. Versus the average adult value of ' + AVG_ADULT_VEC[c.k] + ' ' + mt.u + ', that default ' +
          (zero ? 'makes no difference.' : (d > 0 ? 'adds ' : 'takes off ') + Math.abs(d).toFixed(1) + ' years.') +
          ' A real ' + nm(c.k) + ' result will replace this default and sharpen the estimate.'
        : ' Your ' + val + (m.src ? ' (' + m.src + ')' : '') + ' versus the average adult value of ' + AVG_ADULT_VEC[c.k] + ' ' + mt.u + ' ' +
          (zero ? 'makes no difference.' : (d > 0 ? 'adds ' : 'takes off ') + Math.abs(d).toFixed(1) + ' years.');
      o.push('<div class="lrow" onclick="tt(\'' + id + '\')"><div class="lt"><span class="qm">?</span>' +
        '<span class="ln">' + mt.n + '</span><span class="lv ' + cls + '">' + sign + '<em> yrs</em></span></div>' +
        '<div class="lmeta"><span class="lref">' + shown + ' · avg adult ' + AVG_ADULT_VEC[mtk(mt)] + ' ' + mt.u + ' · optimal ' + mt.ref + ' ' + mt.u + '</span>' +
        '<span class="pill ' + (c.imputed ? 'est' : cls) + '">' + (c.imputed ? 'Default' : zero ? 'Neutral' : d > 0 ? 'Adds' : 'Subtracts') + '</span></div>' + bar +
        '<div class="ltip" id="' + id + '"><strong>' + mt.n + '.</strong> ' + mt.why + tipTail +
        ' Computed by re-running the formula with only this marker set to the average adult value. The optimal target is shown for comparison.</div></div>');
    });
    o.push('</div>');
    return o.join('');
  }
  function renderCard(cfg) {
    var r = compute(cfg), o = [css()];
    var foot = 'Uses the Levine (2018) PhenoAge biomarker weights, calibrated to an average adult baseline so typical adult labs equal your chronological age and strong bloodwork scores younger. Not a diagnosis.';
    /* Estimate mode (opt-in via cfg.estimate): some inputs were not tested. Show a clearly labeled
       estimate by re-running the published formula across assumed typical values for the missing inputs.
       Only used when inputs are missing; once they are on the report the exact card above/below is shown. */
    if (!r.ok && cfg && cfg.estimate && cfg.estimate.scenarios && cfg.estimate.scenarios.length) return renderEstimate(cfg, r, o);
    if (r.ok && r.estimated) return renderEstimated(cfg, r, o);
    if (!r.ok) {
      o.push('<div class="score bage"><div class="l">Biological age</div>' +
        '<div class="n" style="font-size:26px">' + (r.missing.length <= 2 ? 'Needs ' + r.missing.join(' and ') : 'Needs ' + r.missing.length + ' more') + '</div>' +
        '<div class="g">Missing: ' + r.missing.join(', ') + '</div>' +
        (r.have.length ? '<div class="c">On file: ' + r.have.join(', ') + '.</div>' : '') +
        '<div class="c">The estimate is not shown until every input is on a real lab report. Nothing is guessed. ' + foot + '</div></div>');
      return o.join('');
    }
    var younger = r.diff < 0, ad = Math.abs(r.diff);
    var flags = KEYS.filter(function (k) { return cfg.m[k].bound; }).map(function (k) {
      return META[k].n + ' was reported as ' + bnd(cfg.m[k]) + cfg.m[k].v + '; the bound was used';
    });
    o.push('<div class="score bage"><div class="l">Biological age</div>' +
      '<div class="n">' + f1(r.pheno) + '<small>years</small></div>' +
      '<div class="bdiff' + (younger ? '' : ' older') + '">' + f1(ad) + ' years ' + (younger ? 'younger' : 'older') +
      ' than real age ' + f1(cfg.age) + '</div>' +
      '<div class="c">' + (cfg.draw ? cfg.draw + '. ' : '') +
      (flags.length ? flags.join('. ') + '. ' : '') + foot + '</div></div>');
    var max = 0; r.contrib.forEach(function (c) { if (Math.abs(c.d) > max) max = Math.abs(c.d); });
    o.push('<div class="seclbl">What moves it<span class="cnt">years vs average adult</span></div><div class="list bage-list">');
    r.contrib.forEach(function (c) {
      var mt = META[c.k], m = cfg.m[c.k], id = 'bage-' + c.k;
      var d = Math.round(c.d * 10) / 10, zero = d === 0;
      var cls = zero ? 'normal' : (d > 0 ? 'hi' : 'ok');
      var sign = zero ? '±0.0' : (d > 0 ? '+' : '−') + Math.abs(d).toFixed(1);
      var w = max ? Math.max(2, Math.abs(c.d) / max * 50) : 0;
      var bar = zero ? '' : '<div class="bbar"><i style="' + (d > 0 ? 'left:50%' : 'right:50%') + ';width:' + w.toFixed(1) +
        '%;background:var(--' + (d > 0 ? 'warn' : 'ok') + ')"></i></div>';
      var val = bnd(m) + m.v + ' ' + (m.u || mt.u);
      o.push('<div class="lrow" onclick="tt(\'' + id + '\')"><div class="lt"><span class="qm">?</span>' +
        '<span class="ln">' + mt.n + '</span><span class="lv ' + cls + '">' + sign + '<em> yrs</em></span></div>' +
        '<div class="lmeta"><span class="lref">' + val + ' · avg adult ' + AVG_ADULT_VEC[mtk(mt)] + ' ' + mt.u + ' · optimal ' + mt.ref + ' ' + mt.u + '</span>' +
        '<span class="pill ' + cls + '">' + (zero ? 'Neutral' : d > 0 ? 'Adds' : 'Subtracts') + '</span></div>' + bar +
        '<div class="ltip" id="' + id + '"><strong>' + mt.n + '.</strong> ' + mt.why +
        ' Your ' + val + (m.src ? ' (' + m.src + ')' : '') + ' versus the average adult value of ' + AVG_ADULT_VEC[c.k] + ' ' + mt.u + ' ' +
        (zero ? 'makes no difference.' : (d > 0 ? 'adds ' : 'takes off ') + Math.abs(d).toFixed(1) + ' years.') +
        ' Computed by re-running the formula with only this marker set to the average adult value. The optimal target is shown for comparison.</div></div>');
    });
    o.push('</div>');
    return o.join('');
  }
  /* Self-test against an independent Python computation of the same formula:
     age 50, albumin 4.2, creatinine 1.0, glucose 95, CRP 2.0 mg/L, lymph 28%,
     MCV 92, RDW 13.0, ALP 75, WBC 6.5 -> PhenoAge 46.489. */
  function selfTest() {
    var v = phenoAge({ albumin: 4.2, creatinine: 1.0, glucose: 95, crp: 2.0, lymph: 28, mcv: 92, rdw: 13.0, alp: 75, wbc: 6.5 }, 50);
    return Math.abs(v - 46.48908) < 0.001;
  }
  /* Estimated-mode self-test: missing CRP at age 50 must return an Estimated result,
     use the 2.0 mg/L default, and read older than the same panel with optimal CRP 0.5. */
  function selfTestEstimated() {
    var m = { albumin: { v: 4.2 }, creatinine: { v: 1.0 }, glucose: { v: 95 }, lymph: { v: 28 }, mcv: { v: 92 }, rdw: { v: 13.0 }, alp: { v: 75 }, wbc: { v: 6.5 } };
    var e = compute({ age: 50, m: m });
    var full = {}; KEYS.forEach(function (k) { full[k] = m[k]; }); full.crp = { v: 0.5 };
    var opt = compute({ age: 50, m: full });
    var two = {}; KEYS.forEach(function (k) { if (k !== 'lymph') two[k] = m[k]; });
    var e2 = compute({ age: 50, m: two });
    var none = compute({ m: m });
    var three = compute({ age: 50, m: { albumin: { v: 4.2 }, creatinine: { v: 1.0 }, glucose: { v: 95 }, lymph: { v: 28 }, mcv: { v: 92 }, rdw: { v: 13.0 } } });
    return e.ok === true && e.estimated === true && e.imputed.length === 1 && e.imputed[0] === 'crp' && e.x.crp === 2.0 &&
      opt.ok === true && !opt.estimated && e.pheno > opt.pheno &&
      e2.ok === true && e2.estimated === true && e2.imputed.length === 2 &&
      none.ok === false && three.ok === false;
  }
  /* Average Adult self-test: all markers at the average adult baseline -> bioAge === age. */
  function selfTestCentered() {
    return [32, 54].every(function (age) {
      var m = {}; KEYS.forEach(function (k) { m[k] = { v: AVG_ADULT_VEC[k] }; });
      var r = compute({ age: age, m: m });
      return r.ok === true && !r.estimated && Math.abs(r.bioAge - age) < 0.001 && Math.abs(r.delta) < 0.001;
    });
  }
  /* Average Adult Estimated self-test: missing CRP -> ok + estimated, CRP default neutral vs baseline, older than CRP 0.5. */
  function selfTestCenteredEstimated() {
    var m = { albumin: { v: 4.6 }, creatinine: { v: 0.91 }, glucose: { v: 89 }, lymph: { v: 25 }, mcv: { v: 89 }, rdw: { v: 12.6 }, alp: { v: 70 }, wbc: { v: 6.1 } };
    var e = compute({ age: 54, m: m });
    var full = {}; KEYS.forEach(function (k) { full[k] = m[k]; }); full.crp = { v: 0.5 };
    var opt = compute({ age: 54, m: full });
    var crpC = e.contrib.filter(function (c) { return c.k === 'crp'; })[0];
    return e.ok === true && e.estimated === true && opt.ok === true && !opt.estimated && e.bioAge > opt.bioAge &&
      crpC && Math.abs(crpC.d) < 1e-9 &&
      Math.abs((e.bioAge - e.rawPheno) - (opt.bioAge - opt.rawPheno)) < 1e-9;
  }
  /* Micah's 11/02/2026 panel: good markers must score younger (negative years) vs average adult,
     and the per-marker years must add up closely to delta. */
  function selfTestMicahContrib() {
    var v = { albumin: 4.5, creatinine: 0.97, glucose: 80, crp: 1.2, lymph: 26.3, mcv: 99.8, rdw: 13.1, alp: 30, wbc: 5.0 };
    var m = {}; KEYS.forEach(function (k) { m[k] = { v: v[k] }; });
    var r = compute({ age: 45.45, m: m });
    var c = {}; r.contrib.forEach(function (q) { c[q.k] = q.d; });
    var sum = r.contrib.reduce(function (a, q) { return a + q.d; }, 0);
    return r.ok === true && c.albumin < 0 && c.glucose < 0 && c.wbc < 0 && c.crp < 0 && c.alp < 0 &&
      Math.abs(sum - r.delta) < 1.0;
  }
  if (!selfTest()) throw new Error('BioAge self-test failed');
  if (!selfTestCentered()) throw new Error('BioAge average-adult self-test failed');
  if (!selfTestCenteredEstimated()) throw new Error('BioAge average-adult estimated self-test failed');
  if (!selfTestMicahContrib()) throw new Error('BioAge contribution self-test failed');
  if (!selfTestEstimated()) throw new Error('BioAge estimated self-test failed');
  window.BioAge = { phenoAge: phenoAge, compute: compute, renderCard: renderCard, recenter: recenter, selfTest: selfTest, selfTestEstimated: selfTestEstimated, selfTestCentered: selfTestCentered, selfTestCenteredEstimated: selfTestCenteredEstimated, selfTestMicahContrib: selfTestMicahContrib, META: META, KEYS: KEYS, DEFAULTS: DEFAULTS, REF_VEC: REF_VEC, AVG_ADULT_VEC: AVG_ADULT_VEC };
})();
