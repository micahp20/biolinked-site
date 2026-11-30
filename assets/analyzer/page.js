/* Analyzer page. Calculations come from engine.js. This file only renders them. */
(function () {
  'use strict';
  var E = window.BLEngine;
  var C = window.BLCatalog;
  var state = { rows: [], blood: null, dna: null };
  var HIST = 'bl-analyzer-history-v2';

  function $(id) { return document.getElementById(id); }
  function esc(s) { return E.escapeHtml(s); }

  function privacyChip() {
    return '<button type="button" class="az-privacy-chip" onclick="document.getElementById(\'azPrivacy\').showModal()">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3"></path></svg>' +
      'Your privacy</button>';
  }
  function toast(msg) {
    var t = $('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(function () { t.classList.remove('show'); }, 3500);
  }
  function fastingValue() {
    var v = $('bw-fasting') ? $('bw-fasting').value : 'yes';
    if (v === 'no') return false;
    if (v === 'yes') return true;
    return null;
  }
  function meta() {
    return {
      age: parseFloat($('bw-age') && $('bw-age').value),
      sex: ($('bw-sex') && $('bw-sex').value) || 'male',
      fasting: fastingValue(),
      fastingLabel: $('bw-fasting') ? $('bw-fasting').value : 'yes',
      meds: ($('bw-meds') && $('bw-meds').value.trim()) || '',
      date: ($('bw-date') && $('bw-date').value) || ''
    };
  }

  window.switchTab = function (name) {
    ['blood', 'dna', 'combined'].forEach(function (n) {
      var p = $('panel-' + n);
      var b = $('tab-' + n);
      if (p) p.classList.toggle('active', n === name);
      if (b) b.classList.toggle('active', n === name);
    });
    if (name === 'combined') renderCombined();
  };

  function demoRows(critical) {
    var rows = [
      ['glucose', 86], ['hba1c', 5.1], ['insulin', 6], ['tc', 178], ['hdl', 64], ['ldl', 92],
      ['trig', 88], ['hscrp', 0.6], ['homocysteine', 8], ['wbc', 5.6], ['lymph_pct', 32],
      ['mcv', 89], ['rdw', 12.8], ['plt', 240], ['hgb', 15.1], ['albumin', 4.4],
      ['creatinine', 0.95], ['alp', 68], ['alt', 22], ['ast', 20], ['tsh', 1.6],
      ['ft4', 1.2], ['vitd', 42], ['b12', 620], ['ferritin', 90], ['sodium', 140],
      ['potassium', critical ? 6.8 : 4.2], ['calcium', 9.4]
    ];
    return rows.map(function (pair) {
      var m = C.BY_ID[pair[0]];
      return { id: pair[0], name: m.name, value: pair[1], unit: m.unit, labRef: null, include: true };
    });
  }

  window.bwLoadDemo = function (critical) {
    state.rows = demoRows(!!critical);
    if ($('bw-age') && !$('bw-age').value) $('bw-age').value = '45';
    if ($('bw-fasting')) $('bw-fasting').value = 'yes';
    renderReview();
    toast(critical ? 'Synthetic example with a critical potassium loaded' : 'Synthetic normal example loaded');
  };

  window.bwAddMarker = function () {
    var q = ($('bw-search') && $('bw-search').value || '').trim().toLowerCase();
    if (!q) return;
    var hit = C.MARKERS.filter(function (m) {
      return m.name.toLowerCase().indexOf(q) >= 0 || m.id.indexOf(q) >= 0 || m.aliases.join(' ').indexOf(q) >= 0;
    })[0];
    if (!hit) { toast('No marker matched that name'); return; }
    if (state.rows.some(function (r) { return r.id === hit.id; })) { toast(hit.name + ' is already on the list'); return; }
    state.rows.push({ id: hit.id, name: hit.name, value: '', unit: hit.unit, labRef: null, include: true });
    renderReview();
  };

  function renderReview() {
    var host = $('reviewHost');
    if (!host) return;
    if (!state.rows.length) {
      host.innerHTML = '<p class="note-line">Nothing extracted yet. Upload a report, paste the text, or load the synthetic example.</p>';
      return;
    }
    var html = '<div class="az-review">';
    state.rows.forEach(function (r, i) {
      var low = r.labRef && r.labRef.low != null ? r.labRef.low : '';
      var high = r.labRef && r.labRef.high != null ? r.labRef.high : '';
      html += '<article class="az-marker"><label class="az-use"><input type="checkbox" data-i="' + i + '" data-k="include" ' + (r.include !== false ? 'checked' : '') + '><span>' + esc(r.name) + '</span></label>';
      html += '<div class="az-pair"><label>Value<input class="field-input" data-i="' + i + '" data-k="value" value="' + esc(r.value) + '" inputmode="decimal"></label>';
      html += '<label>Unit<input class="field-input" data-i="' + i + '" data-k="unit" value="' + esc(r.unit || '') + '"></label></div>';
      html += '<div class="az-pair"><label>Ref low<input class="field-input" data-i="' + i + '" data-k="low" value="' + esc(low) + '" inputmode="decimal"></label>';
      html += '<label>Ref high<input class="field-input" data-i="' + i + '" data-k="high" value="' + esc(high) + '" inputmode="decimal"></label></div></article>';
    });
    html += '</div><p class="note-line">Check each number against the report. A reference range you leave here is the one the score uses.</p>';
    host.innerHTML = html;
  }

  function readReview() {
    var host = $('reviewHost');
    if (!host) return;
    host.querySelectorAll('input[data-i]').forEach(function (input) {
      var row = state.rows[Number(input.getAttribute('data-i'))];
      if (!row) return;
      var k = input.getAttribute('data-k');
      if (k === 'include') row.include = input.checked;
      else if (k === 'value') row.value = input.value;
      else if (k === 'unit') row.unit = input.value;
      else if (k === 'low' || k === 'high') {
        row.labRef = row.labRef || { low: null, high: null };
        row.labRef[k] = input.value === '' ? null : Number(input.value);
      }
    });
  }

  function entriesFromReview() {
    readReview();
    return state.rows.filter(function (r) { return r.include !== false && r.value !== '' && r.value != null; }).map(function (r) {
      return { id: r.id, value: Number(r.value), unit: r.unit, labRef: r.labRef };
    });
  }

  window.bwAnalyze = function () {
    var m = meta();
    var entries = entriesFromReview();
    if (entries.length < 1) { toast('Add at least one value'); return; }
    var panel = E.scorePanel(entries, { sex: m.sex, fasting: m.fasting });
    var pheno = E.phenoFromRows(panel.rows, m.age);
    state.blood = { panel: panel, pheno: pheno, meta: m, entries: entries };
    renderBlood();
    toast('Analysis ready');
  };

  function earlierDraw(rows) {
    var items = historyItems();
    for (var i = items.length - 1; i >= 0; i--) {
      var cmp = E.compareDraws(rows, items[i]);
      var scored = rows.filter(function (r) { return r.scored; }).length;
      var identical = cmp.length === scored && cmp.length > 0 && cmp.every(function (d) { return d.delta === 0; });
      if (!identical) return items[i];
    }
    return null;
  }

  function historyItems() {
    try { return JSON.parse(localStorage.getItem(HIST) || '[]'); } catch (e) { return []; }
  }
  window.bwSaveHistory = function () {
    if (!state.blood) return;
    var items = historyItems();
    items.push({
      date: state.blood.meta.date || new Date().toISOString().slice(0, 10),
      score: state.blood.panel.overall,
      rows: state.blood.panel.rows.filter(function (r) { return r.scored; }).map(function (r) {
        return { id: r.id, value: r.value, unit: r.unit };
      })
    });
    localStorage.setItem(HIST, JSON.stringify(items.slice(-12)));
    toast('Saved on this device only');
    renderBlood();
  };
  window.bwClearHistory = function () {
    localStorage.removeItem(HIST);
    toast('On-device history deleted');
    renderBlood();
  };

  function renderBlood() {
    var col = $('bwResultsCol');
    if (!col || !state.blood) return;
    var b = state.blood;
    var p = b.panel;
    var html = '';
    if (p.criticals.length) {
      html += '<div class="crit-banner" data-bwresult="1"><h3>A result needs clinical follow-up</h3><p class="note-line">The wellness score does not soften a result this far outside a usual critical-call range. Contact a clinician or urgent care. This is not a diagnosis.</p><ul>';
      p.criticals.forEach(function (c) {
        html += '<li>' + esc(c.name) + ': ' + esc(c.value) + ' ' + esc(c.unit) + '</li>';
      });
      html += '</ul></div>';
    }
    html += '<div class="score-card" data-bwresult="1"><div class="score-header"><div><div class="score-name">Blood work <em>score</em></div><div class="score-meta">' + esc(p.disclaimer) + '</div></div><div class="score-circle"><div class="score-circle-val">' + esc(p.overall == null ? '—' : p.overall) + '</div><div class="score-circle-label">of 100</div></div></div>';
    html += '<p class="note-line"><strong>' + esc(p.label) + '</strong></p><div class="score-stats">';
    html += '<div class="stat-box"><div class="stat-label">Scored</div><div class="stat-val">' + esc(p.scoredCount) + '</div></div>';
    html += '<div class="stat-box"><div class="stat-label">Optimal (4)</div><div class="stat-val">' + p.rows.filter(function (r) { return r.status === 'optimal'; }).length + '</div></div>';
    html += '<div class="stat-box"><div class="stat-label">Outside (1)</div><div class="stat-val">' + p.rows.filter(function (r) { return r.status === 'out-of-range'; }).length + '</div></div></div></div>';
    p.categories.forEach(function (c) {
      html += '<p class="note-line"><strong>' + esc(c.name) + '</strong> ' + esc(c.score) + ' / 100 · ' + esc(c.n) + ' markers</p>';
    });
    if (b.pheno.ok) {
      var diff = b.pheno.diff;
      html += '<div class="card" data-bwresult="1"><div class="card-body"><h2 class="score-name">Biological age</h2><p class="note-line">' + (Math.round(b.pheno.pheno * 10) / 10) + ' years. ' + (diff < 0 ? Math.abs(diff).toFixed(1) + ' years younger than age ' : diff.toFixed(1) + ' years older than age ') + esc(b.meta.age) + '.</p><p class="note-line">' + esc(b.pheno.source) + '</p></div></div>';
    } else {
      html += '<div class="card" data-bwresult="1"><div class="card-body"><h2 class="score-name">Biological age</h2><p class="note-line">Not calculated. PhenoAge needs all nine biomarkers and an age. Still missing: ' + esc(b.pheno.missing.join(', ')) + '. Nothing was guessed.</p></div></div>';
    }
    if (b.meta.fastingLabel === 'unsure') {
      html += '<p class="note-line">Fasting was marked “not sure.” Glucose, insulin, and triglycerides were still scored against fasting ranges. Treat those three with caution.</p>';
    }
    if (b.meta.fasting === false) {
      html += '<p class="note-line">This draw was marked not fasting. Glucose, insulin, and triglycerides are listed and not scored.</p>';
    }
    var prior = earlierDraw(p.rows);
    var priorMap = {};
    if (prior) {
      E.compareDraws(p.rows, prior).forEach(function (d) { priorMap[d.id] = d; });
      html += '<p class="note-line">Compared with the draw saved on this device from ' + esc(prior.date || 'an earlier date') + ', score ' + esc(prior.score == null ? '—' : prior.score) + '.</p>';
    }
    var byCat = {};
    p.rows.forEach(function (r) {
      var key = r.cat || 'other';
      if (!byCat[key]) byCat[key] = [];
      byCat[key].push(r);
    });
    Object.keys(byCat).forEach(function (key) {
      var list = byCat[key];
      var name = (C.CATEGORIES.find(function (c) { return c[0] === key; }) || [key, key])[1];
      var hot = list.some(function (r) { return r.critical || r.status === 'out-of-range'; });
      html += '<details class="az-fold"' + (hot ? ' open' : '') + '><summary>' + esc(name) + '<span>' + list.length + '</span></summary><div class="az-stack">';
      list.forEach(function (r) {
        var cls = r.critical ? 'critical' : (r.status === 'optimal' ? 'optimal' : (r.status === 'out-of-range' ? 'high' : ''));
        html += '<article class="bm-card ' + cls + '"><div class="bm-top"><div class="bm-name">' + esc(r.name) + '</div><div class="bm-val-unit">' + esc(r.displayValue != null ? r.displayValue : r.value) + ' <span>' + esc(r.unit || '') + '</span></div></div>';
        html += '<div class="bm-range">' + esc(r.scored ? (r.status + ' · ' + r.points + ' pts') : (r.note || '')) + '</div>';
        if (priorMap[r.id]) {
          var dlt = priorMap[r.id].delta;
          html += '<div class="bm-range">Was ' + esc(priorMap[r.id].prior) + ' ' + esc(priorMap[r.id].unit) + ' · ' + (dlt > 0 ? '+' : '') + esc(dlt) + '</div>';
        }
        html += '<details class="az-more"><summary>What this is</summary><p>' + esc(r.what || r.note || '') + '</p>';
        if (r.scored) html += '<p>Reference ' + esc(r.refLow == null ? '—' : r.refLow) + '–' + esc(r.refHigh == null ? '—' : r.refHigh) + ' (' + esc(r.refSource) + ').</p>';
        html += '</details></article>';
      });
      html += '</div></details>';
    });
    html += '<p class="note-line">No compound and no dose is chosen from these numbers. A clinician decides whether a result should change a plan.</p>';
    html += '<button class="btn-primary" type="button" onclick="bwSaveHistory()">Save this draw on this device</button>';
    html += '<button class="btn-demo" type="button" onclick="bwClearHistory()">Delete on-device history</button>';
    html += privacyChip();
    html += '<label class="consent"><input type="checkbox" id="ai-consent"><span>I agree to send the short summary on this screen (not the original file) to BioLinked’s explanation service, which forwards it to Anthropic. DNA files are not included.</span></label>';
    html += '<button class="ai-protocol-btn" type="button" onclick="bwExplain()">Explain these results</button>';
    html += '<div id="ai-out" class="ai-output"></div>';
    html += '<button class="download-btn" style="display:flex" type="button" onclick="bwPrint()">Download PDF report</button>';
    col.innerHTML = html;
    if (window.matchMedia && window.matchMedia('(max-width: 899px)').matches) col.scrollIntoView({ block: 'start' });
  }

  function summaryText() {
    if (!state.blood) return '';
    var p = state.blood.panel;
    var lines = ['Wellness score ' + p.overall + ' (' + p.label + '). ' + p.disclaimer];
    if (state.blood.pheno.ok) lines.push('PhenoAge ' + (Math.round(state.blood.pheno.pheno * 10) / 10) + ' versus age ' + state.blood.meta.age + '.');
    else lines.push('PhenoAge not calculated. Missing: ' + state.blood.pheno.missing.join(', ') + '.');
    p.rows.forEach(function (r) {
      if (!r.scored && !r.critical) return;
      lines.push(r.name + ': ' + r.value + ' ' + r.unit + ' (' + (r.status || r.reason) + ').');
    });
    if (state.blood.meta.meds) lines.push('Medications typed by the user: ' + state.blood.meta.meds);
    return lines.join('\n');
  }

  async function explainSummary(summary, box, consent) {
    if (!consent || !consent.checked) { toast('Consent is required before an explanation is sent'); return; }
    var payload = E.buildExplainPayload('explain', summary);
    if (!box) return;
    if (!payload.ok) { box.textContent = payload.reason; box.style.display = 'block'; return; }
    box.textContent = 'Writing the explanation…';
    box.style.display = 'block';
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 45000);
    try {
      var resp = await fetch('https://bfjydzealeethhcpdfxl.supabase.co/functions/v1/claude', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: ctrl.signal,
        body: JSON.stringify({ purpose: 'explain', model: 'claude-sonnet-4-6', max_tokens: 1400, system: payload.system, messages: [{ role: 'user', content: payload.user }] })
      });
      var data = await resp.json();
      if (!resp.ok || !data.content) throw new Error((data.error && data.error.message) || 'The service did not return an explanation');
      var text = data.content.filter(function (b) { return b.type === 'text'; }).map(function (b) { return b.text; }).join('\n');
      if (!text) throw new Error('empty explanation');
      box.innerHTML = E.renderSafe(text);
    } catch (err) {
      box.textContent = E.aiFailureMessage(err);
    } finally {
      clearTimeout(timer);
    }
  }

  window.bwExplain = function () { explainSummary(summaryText(), $('ai-out'), $('ai-consent')); };

  function dnaSummary() {
    if (!state.dna) return '';
    var d = state.dna;
    var lines = [d.found + ' of ' + d.total + ' markers called.'];
    if (d.apoe) lines.push(d.apoe.called ? 'APOE ' + d.apoe.type + '. ' + d.apoe.text : d.apoe.text);
    d.rows.filter(function (r) { return r.call && (r.call.level === 'notable' || r.call.level === 'pharmacogene'); }).forEach(function (r) {
      lines.push((r.gene || '') + ' ' + r.rsid + ' ' + (r.geno || '') + ' ' + r.call.title);
    });
    lines.push('Do not recommend a compound or a dose.');
    return lines.join('\n');
  }

  window.dnaExplain = function () { explainSummary(dnaSummary(), $('dna-ai'), $('dna-consent')); };
  window.comboExplain = function () {
    var lines = [summaryText(), dnaSummary()];
    if (state.combo) state.combo.sections.forEach(function (s) { lines.push(s.title + ': ' + s.relation); });
    explainSummary(lines.join('\n'), $('combo-ai'), $('combo-consent'));
  };

  function downloadPdf(name, bytes) {
    var blob = new Blob([bytes], { type: 'application/pdf' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  var fontPromise = null;
  function loadPdfFonts() {
    if (fontPromise) return fontPromise;
    fontPromise = Promise.all([
      fetch('/assets/fonts/CormorantGaramond-SemiBold.ttf'),
      fetch('/assets/fonts/Montserrat-Regular.ttf'),
      fetch('/assets/fonts/Montserrat-SemiBold.ttf')
    ]).then(function (responses) {
      if (responses.some(function (r) { return !r.ok; })) throw new Error('The report fonts did not load.');
      return Promise.all(responses.map(function (r) { return r.arrayBuffer(); }));
    }).then(function (bufs) {
      return { display: new Uint8Array(bufs[0]), body: new Uint8Array(bufs[1]), bold: new Uint8Array(bufs[2]) };
    });
    return fontPromise;
  }

  function savePdf(name, doc) {
    if (!doc) return;
    loadPdfFonts().then(function (fonts) {
      downloadPdf(name, E.buildPdf(doc, fonts));
      toast('PDF downloaded');
    }).catch(function () {
      fontPromise = null;
      toast('The report could not be built. Check the connection and try again.');
    });
  }

  function bloodPdf() {
    if (!state.blood) return null;
    var p = state.blood.panel;
    var prior = earlierDraw(p.rows);
    var deltas = prior ? E.compareDraws(p.rows, prior) : [];
    return {
      title: 'Bloodwork analysis',
      categories: p.categories.map(function (c) { return { name: c.name, score: c.score }; }),
      markers: p.rows.filter(function (r) { return r.scored; }).map(function (r) {
        return { name: r.name, value: r.value, unit: r.unit, points: r.points, status: r.status };
      }),
      sections: [
        { heading: 'Summary', lines: [
          'Wellness score ' + p.overall + ' of 100. ' + p.label + '.',
          'Age ' + (state.blood.meta.age || 'not given') + '. Fasting: ' + state.blood.meta.fastingLabel + '.',
          state.blood.pheno.ok ? ('Biological age ' + (Math.round(state.blood.pheno.pheno * 10) / 10) + ' years, ' + state.blood.pheno.diff.toFixed(1) + ' versus chronological age.') : ('Biological age not calculated. Missing: ' + state.blood.pheno.missing.join(', ') + '.')
        ] },
        { heading: 'Needs clinical follow-up', lines: p.criticals.length ? p.criticals.map(function (c) { return c.name + ' ' + c.value + ' ' + c.unit; }) : ['None of the scored markers crossed a critical-call threshold.'] },
        { heading: 'Earlier draw', lines: deltas.length ? deltas.map(function (d) { return d.name + ' was ' + d.prior + ', now ' + d.value + ' (' + (d.delta > 0 ? '+' : '') + d.delta + ')'; }) : ['No earlier draw is saved on this device.'] },
        { heading: 'Evidence', lines: ['Optimal counts as 4, inside the reference range as 3, and outside it as 1. The score is the average of those points. It is not a clinical risk score.'] },
        { heading: 'Questions for a clinician', lines: ['Which out-of-range results should be repeated?', 'Do medicines or the timing of the draw change the reading?'] },
        { heading: 'References', lines: ['Levine ME et al., Aging, 2018. Phenotypic age from nine blood markers.'] }
      ]
    };
  }

  window.bwPrint = function () { savePdf('BioLinked-bloodwork.pdf', bloodPdf()); };

  function applyParsedLabs(parsed) {
    if (!parsed.panels.length) { toast('No markers were recognized. You can paste the text or add markers by name.'); return; }
    if (parsed.panels.length > 1) {
      state.extraPanels = parsed.panels;
      toast(parsed.panels.length + ' draws found. Showing the first. Use “Next draw” to switch.');
    }
    state.panelIndex = 0;
    state.rows = parsed.panels[0].rows.map(function (r) {
      return { id: r.id, name: r.name, value: r.value, unit: r.unit, labRef: r.labRef, include: true };
    });
    if (parsed.panels[0].date && $('bw-date')) $('bw-date').value = parsed.panels[0].date;
    renderReview();
  }

  window.bwNextPanel = function () {
    if (!state.extraPanels || state.extraPanels.length < 2) return;
    state.panelIndex = (state.panelIndex + 1) % state.extraPanels.length;
    var panel = state.extraPanels[state.panelIndex];
    state.rows = panel.rows.map(function (r) {
      return { id: r.id, name: r.name, value: r.value, unit: r.unit, labRef: r.labRef, include: true };
    });
    if (panel.date && $('bw-date')) $('bw-date').value = panel.date;
    renderReview();
  };

  window.bwParsePaste = function () {
    var text = $('labPaste') ? $('labPaste').value : '';
    applyParsedLabs(E.parseLabText(text));
  };

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = function () { reject(new Error('Could not load ' + src)); };
      document.head.appendChild(s);
    });
  }

  async function pdfText(file) {
    if (!window.pdfjsLib) {
      await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }
    var data = new Uint8Array(await file.arrayBuffer());
    var pdf = await window.pdfjsLib.getDocument({ data: data }).promise;
    var out = [];
    for (var i = 1; i <= pdf.numPages; i++) {
      var page = await pdf.getPage(i);
      var content = await page.getTextContent();
      var line = '';
      var lastX = 0;
      content.items.forEach(function (item) {
        var x = item.transform ? item.transform[4] : 0;
        if (line && x < lastX - 8) { out.push(line); line = ''; }
        line += (line ? ' ' : '') + item.str;
        lastX = x;
      });
      if (line) out.push(line);
    }
    return out.join('\n');
  }

  function loadImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('This photo could not be opened. Use a JPEG or a screenshot.')); };
      img.src = url;
    });
  }

  function paintGray(img, angle, scale) {
    var w = Math.max(1, Math.round(img.width * scale));
    var h = Math.max(1, Math.round(img.height * scale));
    var pad = Math.round(Math.max(w, h) * 0.08);
    var canvas = document.createElement('canvas');
    canvas.width = w + pad * 2;
    canvas.height = h + pad * 2;
    var ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(angle * Math.PI / 180);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    var data = ctx.getImageData(0, 0, canvas.width, canvas.height);
    var px = data.data;
    var min = 255;
    var max = 0;
    var i;
    for (i = 0; i < px.length; i += 4) {
      var g = (px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11);
      if (g < min) min = g;
      if (g > max) max = g;
      px[i] = px[i + 1] = px[i + 2] = g;
    }
    var span = Math.max(1, max - min);
    for (i = 0; i < px.length; i += 4) {
      var stretched = (px[i] - min) / span * 255;
      var v = stretched < 160 ? 0 : 255;
      px[i] = px[i + 1] = px[i + 2] = v;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.putImageData(data, 0, 0);
    return canvas;
  }

  function rowContrast(canvas) {
    var ctx = canvas.getContext('2d', { willReadFrequently: true });
    var data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    var rows = new Array(canvas.height);
    var y;
    var x;
    for (y = 0; y < canvas.height; y++) {
      var dark = 0;
      var start = y * canvas.width * 4;
      for (x = 0; x < canvas.width; x += 3) {
        if (data[start + x * 4] < 128) dark++;
      }
      rows[y] = dark;
    }
    var mean = 0;
    for (y = 0; y < rows.length; y++) mean += rows[y];
    mean /= rows.length || 1;
    var variance = 0;
    for (y = 0; y < rows.length; y++) {
      var d = rows[y] - mean;
      variance += d * d;
    }
    return variance / (rows.length || 1);
  }

  function prepareLabPhoto(img) {
    var scale = img.width < 1400 ? 1400 / img.width : 1;
    var bestAngle = 0;
    var bestScore = -1;
    var angle;
    for (angle = -7; angle <= 7; angle += 1) {
      var trial = paintGray(img, angle, scale);
      var score = rowContrast(trial);
      if (score > bestScore) { bestScore = score; bestAngle = angle; }
    }
    return paintGray(img, bestAngle, scale);
  }

  async function imageText(file) {
    if (!window.Tesseract) await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js');
    var img = await loadImage(file);
    var canvas = prepareLabPhoto(img);
    var result = await window.Tesseract.recognize(canvas, 'eng', { tessedit_pageseg_mode: '6' });
    var text = E.repairLabOcr((result && result.data && result.data.text) || '');
    if (E.parseLabText(text).markerCount < 2) {
      var retry = await window.Tesseract.recognize(canvas, 'eng', { tessedit_pageseg_mode: '4' });
      var alt = E.repairLabOcr((retry && retry.data && retry.data.text) || '');
      if (E.parseLabText(alt).markerCount > E.parseLabText(text).markerCount) text = alt;
    }
    return text;
  }

  window.handleLabUpload = async function (file) {
    var err = $('labError');
    if (err) { err.textContent = ''; err.style.display = 'none'; }
    if (!file) return;
    try {
      var text = '';
      if (/\.pdf$/i.test(file.name) || file.type === 'application/pdf') text = await pdfText(file);
      else if (/^image\//.test(file.type) || /\.(png|jpe?g|webp|gif|bmp|tiff?)$/i.test(file.name)) text = await imageText(file);
      else text = await file.text();
      if ($('labPaste')) $('labPaste').value = text;
      var parsed = E.parseLabText(text);
      if (!parsed.markerCount && /^image\//.test(file.type)) {
        toast('The photo was read on this device and no markers matched. You can edit the pasted text.');
      }
      applyParsedLabs(parsed);
    } catch (e) {
      if (err) { err.style.display = 'block'; err.textContent = 'Could not read that file on this device. Paste the text instead. ' + (e.message || ''); }
    }
  };

  window.handleDnaFile = async function (file) {
    var err = $('dnaError');
    if (err) { err.textContent = ''; err.style.display = 'none'; }
    try {
      var buf = new Uint8Array(await file.arrayBuffer());
      var parsed = /\.zip$/i.test(file.name) ? await E.readDnaZip(buf) : E.parseDnaText(new TextDecoder().decode(buf));
      if (!parsed.ok) throw new Error(parsed.reason || 'Could not read that file');
      state.dna = E.interpretDna(parsed);
      state.dna.fileName = file.name;
      renderDna();
      toast('DNA file read in this browser');
    } catch (e) {
      if (err) { err.style.display = 'block'; err.textContent = e.message || 'Could not read that file'; }
    }
  };

  function snpCard(r) {
    var snp = r.snp || r;
    var title = r.call ? r.call.title : (r.status === 'nocall' ? 'No-call' : 'Not recognized');
    var text = r.call ? r.call.text : 'This genotype is not in the curated table, so it is not treated as typical.';
    var html = '<article class="snp-card"><div class="snp-top"><div class="snp-gene">' + esc(r.gene || snp.gene) + '</div><div class="snp-genotype">' + esc(r.geno || r.raw || '—') + '</div></div>';
    html += '<div class="snp-rsid">' + esc(r.rsid) + '</div>';
    html += '<div class="snp-label">' + esc(title) + ' · ' + esc(r.evidence || snp.evidence || '') + (r.orientation === 'complemented' ? ' · strand adjusted' : '') + '</div>';
    html += '<details class="az-more"><summary>Plain explanation</summary><p>' + esc(text) + '</p>';
    if (r.limitation || snp.limitation) html += '<p>' + esc(r.limitation || snp.limitation) + '</p>';
    if (r.pmid || snp.pmid) html += '<p>PubMed ' + esc(r.pmid || snp.pmid) + '</p>';
    html += '</details></article>';
    return html;
  }

  function renderDna() {
    var col = $('dnaResultsCol');
    var d = state.dna;
    if (!col || !d) return;
    var html = '<div class="score-card"><div class="score-name">Genetic <em>findings</em></div><p class="note-line">' + d.found + ' of ' + d.total + ' curated markers were called. ' + esc(d.build || 'Genome build not stated in the file') + '. Format: ' + esc(d.format) + '. Consumer genotypes are not a diagnosis. An unrecognized genotype is not called typical.</p></div>';
    if (d.apoe) {
      html += '<div class="card"><div class="card-body"><h2 class="score-name">APOE</h2><p class="note-line">' + esc(d.apoe.called ? d.apoe.type + '. ' + d.apoe.text : d.apoe.text) + '</p></div></div>';
    }
    if (d.hfe) html += '<div class="card"><div class="card-body"><h2 class="score-name">HFE</h2><p class="note-line">' + esc(d.hfe.text) + '</p></div></div>';
    if (d.cyp2c19) html += '<div class="card"><div class="card-body"><h2 class="score-name">CYP2C19, for a prescriber</h2><p class="note-line">' + esc(d.cyp2c19.phenotype) + '</p></div></div>';
    if (d.cyp2d6) html += '<div class="card"><div class="card-body"><h2 class="score-name">CYP2D6, for a prescriber</h2><p class="note-line">' + esc(d.cyp2d6.phenotype) + '</p></div></div>';
    if (d.cyp2c9) html += '<div class="card"><div class="card-body"><h2 class="score-name">CYP2C9, for a prescriber</h2><p class="note-line">' + esc(d.cyp2c9.phenotype) + '</p></div></div>';
    if (d.cyp3a5) html += '<div class="card"><div class="card-body"><h2 class="score-name">CYP3A5, for a prescriber</h2><p class="note-line">' + esc(d.cyp3a5.text) + '</p></div></div>';
    if (d.tpmt) html += '<div class="card"><div class="card-body"><h2 class="score-name">TPMT, for a prescriber</h2><p class="note-line">' + esc(d.tpmt.text) + '</p></div></div>';
    var groups = {};
    d.rows.forEach(function (r) {
      var key = r.pathway || (r.snp && r.snp.pathway) || 'other';
      if (!groups[key]) groups[key] = [];
      groups[key].push(r);
    });
    Object.keys(groups).forEach(function (key) {
      var list = groups[key];
      var shown = list.filter(function (r) { return r.status !== 'missing'; });
      var missed = list.filter(function (r) { return r.status === 'missing'; });
      var notable = shown.filter(function (r) { return r.call && (r.call.level === 'notable' || r.call.level === 'moderate'); }).length;
      html += '<details class="az-fold"' + (notable ? ' open' : '') + '><summary>' + esc(key) + '<span>' + shown.length + ' called</span></summary><div class="az-stack">';
      shown.forEach(function (r) { html += snpCard(r); });
      if (missed.length) {
        html += '<details class="az-more"><summary>Not in this file (' + missed.length + ')</summary>';
        missed.forEach(function (r) { html += '<p class="note-line">' + esc(r.gene || '') + ' ' + esc(r.rsid) + '</p>'; });
        html += '</details>';
      }
      html += '</div></details>';
    });
    html += '<p class="note-line">Pharmacogene notes are for the person who prescribes a drug. This page does not give a dose and does not recommend a compound from a genotype.</p>';
    html += privacyChip();
    html += '<label class="consent"><input type="checkbox" id="dna-consent"><span>I agree to send this short genetic summary, not the raw file, for an explanation.</span></label>';
    html += '<button class="ai-protocol-btn" type="button" onclick="dnaExplain()">Explain these findings</button>';
    html += '<div id="dna-ai" class="ai-output"></div>';
    html += '<button class="download-btn" style="display:flex" type="button" onclick="dnaPrint()">Download DNA PDF</button>';
    col.innerHTML = html;
  }

  window.dnaPrint = function () {
    if (!state.dna) return;
    var d = state.dna;
    var findings = d.rows.filter(function (r) { return r.call && r.call.level !== 'component'; }).map(function (r) {
      return (r.gene || '') + ' ' + r.rsid + ' ' + (r.geno || '') + ' ' + r.call.level + ' ' + r.call.title + (r.pmid ? ' PMID ' + r.pmid : '');
    });
    savePdf('BioLinked-dna.pdf', {
      title: 'DNA analysis',
      sections: [
        { heading: 'Summary', lines: [d.found + ' of ' + d.total + ' curated markers were called. Format: ' + (d.format || '') + '.'] },
        { heading: 'APOE', lines: [d.apoe && d.apoe.called ? d.apoe.type + '. ' + d.apoe.text : (d.apoe ? d.apoe.text : 'Not called.')] },
        { heading: 'Pharmacogenes', lines: [d.cyp2c19, d.cyp2d6, d.cyp2c9, d.cyp3a5, d.tpmt].filter(Boolean).map(function (x) { return x.phenotype || x.text; }).concat(['A pharmacogene note is for a prescriber. It is not a dose.']) },
        { heading: 'Findings', lines: findings.length ? findings : ['No called markers.'] },
        { heading: 'Evidence', lines: ['Established means several studies agree. Moderate means a real but smaller body of evidence. Preliminary means the studies do not agree or are small. Pharmacogene means the note is for a prescriber and is not a dose.'] },
        { heading: 'Questions for a clinician', lines: ['Does any pharmacogene here affect a medicine already prescribed?', 'Which follow-up blood test, if any, fits these findings?'] },
        { heading: 'References', lines: d.rows.filter(function (r) { return r.pmid; }).slice(0, 40).map(function (r) { return r.gene + ' ' + r.rsid + ' PMID ' + r.pmid; }) }
      ]
    });
  };

  window.dnaDemo = function () {
    var text = 'rsid\tchromosome\tposition\tgenotype\n' +
      'rs1801133\t1\t1\tCT\nrs429358\t19\t1\tTT\nrs7412\t19\t1\tCC\nrs6025\t1\t1\tGG\nrs1800562\t6\t1\tGG\nrs7903146\t10\t1\tCT\n';
    state.dna = E.interpretDna(E.parseDnaText(text));
    renderDna();
    toast('Synthetic DNA example loaded');
  };

  function renderCombined() {
    var col = $('combinedResults');
    if (!col) return;
    if (!state.blood || !state.dna) {
      col.innerHTML = '<div class="card"><div class="empty-state"><h3 class="es-title">Run both analyses first</h3><p class="es-body">The combined view uses the blood results and the DNA results already on this page. Nothing is uploaded to build it.</p></div></div>';
      return;
    }
    var combo = E.combine(state.blood.panel, state.dna);
    var html = '<div class="score-card"><div class="score-name">Blood and <em>DNA</em></div><p class="note-line">Measured results come first. A gene finding without an abnormal blood test is a predisposition, not a current problem. A blood result without the matching gene is still a blood result.</p></div>';
    combo.sections.forEach(function (s) {
      html += '<div class="card"><div class="card-body"><h2 class="score-name">' + esc(s.title) + '</h2>';
      html += '<p class="note-line">' + esc(s.established ? 'Established association. ' : 'Preliminary or smaller association. ') + esc(s.pathway) + '</p>';
      html += '<p class="note-line"><strong>' + esc(s.relation) + '</strong></p>';
      if (s.consider) html += '<p class="note-line">' + esc(s.consider) + '</p>';
      if (s.genes.length) html += '<p class="note-line">Genes flagged: ' + esc(s.genes.join(', ')) + '</p>';
      if (s.measured.length) {
        html += '<ul>';
        s.measured.forEach(function (m) { html += '<li>' + esc(m.name) + ' ' + esc(m.value) + ' ' + esc(m.unit) + ' (' + esc(m.status || 'not scored') + ')</li>'; });
        html += '</ul>';
      }
      html += '</div></div>';
    });
    if (combo.followups.length) {
      html += '<div class="card"><div class="card-body"><h2 class="score-name">Follow-up tests to discuss</h2><ul>';
      combo.followups.forEach(function (f) { html += '<li>' + esc(f) + '</li>'; });
      html += '</ul></div></div>';
    }
    html += '<div class="card"><div class="card-body"><h2 class="score-name">Questions for a clinician</h2><ul>';
    combo.clinician.forEach(function (q) { html += '<li>' + esc(q) + '</li>'; });
    html += '</ul><p class="note-line">Lifestyle notes that already have broad support, such as activity, sleep, and a dietary pattern a clinician agrees with, are not a personal prescription. This page does not select peptides or doses from DNA or from an abnormal lab.</p></div></div>';
    html += privacyChip();
    html += '<label class="consent"><input type="checkbox" id="combo-consent"><span>I agree to send this combined summary, not the raw files, for an explanation.</span></label>';
    html += '<button class="ai-protocol-btn" type="button" onclick="comboExplain()">Explain this comparison</button>';
    html += '<div id="combo-ai" class="ai-output"></div>';
    html += '<button class="download-btn" style="display:flex" type="button" onclick="comboPrint()">Download combined PDF</button>';
    col.innerHTML = html;
    state.combo = combo;
  }

  window.comboPrint = function () {
    if (!state.combo || !state.blood) return;
    savePdf('BioLinked-combined.pdf', {
      title: 'Blood and DNA analysis',
      categories: state.blood.panel.categories.map(function (c) { return { name: c.name, score: c.score }; }),
      sections: [
        { heading: 'Summary', lines: ['Wellness score ' + state.blood.panel.overall + ' of 100. ' + state.blood.panel.label + '.'] },
        { heading: 'How genes and labs compare', lines: state.combo.sections.map(function (s) {
          return (s.established ? 'Established. ' : 'Preliminary. ') + s.title + ': ' + s.relation + (s.genes.length ? ' Genes: ' + s.genes.join(', ') : '');
        }) },
        { heading: 'Follow-up tests to discuss', lines: state.combo.followups.length ? state.combo.followups : ['No extra test was suggested from this pair of files.'] },
        { heading: 'Questions for a clinician', lines: state.combo.clinician },
        { heading: 'APOE', lines: [state.dna && state.dna.apoe && state.dna.apoe.called ? state.dna.apoe.type + '. ' + state.dna.apoe.text : 'APOE type was not called.'] },
        { heading: 'References', lines: ['Levine ME et al., Aging, 2018.', 'CPIC / ClinPGx for the pharmacogenes included in the DNA report.'] }
      ]
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    var lab = $('labFileInput');
    if (lab) lab.addEventListener('change', function () { if (lab.files[0]) window.handleLabUpload(lab.files[0]); });
    var dna = $('dnaFile');
    if (dna) dna.addEventListener('change', function () {
      if (!dna.files[0]) return;
      var name = $('dnaFileName');
      if (name) name.textContent = dna.files[0].name;
      window.handleDnaFile(dna.files[0]);
    });
    var drop = $('labDrop');
    if (drop) {
      drop.addEventListener('dragover', function (e) { e.preventDefault(); });
      drop.addEventListener('drop', function (e) { e.preventDefault(); if (e.dataTransfer.files[0]) window.handleLabUpload(e.dataTransfer.files[0]); });
    }
    var privacy = document.getElementById('azPrivacy');
    if (privacy) privacy.addEventListener('click', function (e) { if (e.target === privacy) privacy.close(); });
    renderReview();
    if (/[?&]example=critical/.test(location.search)) window.bwLoadDemo(true);
    else if (/[?&]example=1/.test(location.search)) window.bwLoadDemo(false);
    if (/[?&]example=(critical|1)\b/.test(location.search)) window.bwAnalyze();
    if (/[?&]example=dna/.test(location.search)) { window.switchTab('dna'); window.dnaDemo(); }
  });
})();
