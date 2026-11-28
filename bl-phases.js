/* BL-PHASES v1 -- self-guided protocol (phases + Today checklist).
   Shared module, enabled per page only when the page defines window.BL_PHASES.
   Reads the page's own data (CMP for dose/strength/schedule, INV for paid vial
   counts) and never changes it: no dose, timing, cycle text, invoice, cart or
   schedule is written. The only thing it stores is what the client taps
   (done / skipped / count fix / pause / phase start), saved locally and in the
   page's existing 'schedule' cloud-sync kind as payload.sg, merged per record
   (newest wins) so it shows on the client's other devices.
   Nothing is saved on page load; only a tap queues a write. */
(function(){
  'use strict';
  var CFG = window.BL_PHASES;
  if (!CFG || !CFG.slug || !CFG.items || !CFG.phases) return;
  var SLUG = CFG.slug, KEY = 'bl-sg:' + SLUG;
  var DN = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]; }); }
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  function dkey(d){ d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function stamp(p){ var q = p && p.updated_at ? Date.parse(p.updated_at) + 1 : 0; return new Date(Math.max(Date.now(), q || 0)).toISOString(); }
  function fmtDate(k){ if (!k) return ''; var p = k.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2]); return d.toLocaleDateString(undefined, {month:'short', day:'numeric'}); }

  /* ---------------- page data ---------------- */
  function list(name){ try { var v = window[name]; if (Array.isArray(v)) return v; } catch(e){} try { return (0, eval)(name); } catch(e){ return []; } }
  var CMPL = list('CMP'), INVL = list('INV');
  function lc(s){ return String(s || '').toLowerCase(); }
  function findCmp(m){ m = lc(m); for (var i = 0; i < CMPL.length; i++){ if (lc(CMPL[i].n).indexOf(m) === 0) return CMPL[i]; } return null; }
  function amt(s){ var x = String(s || '').replace(/,/g, '').match(/([\d.]+)\s*(mcg|mg|iu|g)\b/i); if (!x) return null; var v = parseFloat(x[1]), u = x[2].toLowerCase(); if (u === 'mcg') { v = v / 1000; u = 'mg'; } if (u === 'g') { v = v * 1000; u = 'mg'; } return {v:v, u:u}; }
  function paidQty(m){
    m = lc(m); var q = 0, kind = null;
    INVL.forEach(function(inv){ if (!inv || inv.status !== 'paid' || !inv.items) return;
      inv.items.forEach(function(it){ var n = lc(it.n); if (n.indexOf(m) !== 0) return;
        var x = n.match(/×\s*(\d+)\s*(vials?|tablets?|caps(?:ules)?)/); if (!x) return; q += +x[1]; kind = /vial/.test(x[2]) ? 'vial' : 'unit'; }); });
    return {q:q, kind:kind};
  }
  var ITEMS = CFG.items.map(function(it){
    var c = findCmp(it.match), o = {id:it.id, cfg:it, cmp:c, name:it.label || (c ? String(c.n).split(' · ')[0] : it.match),
      phase:it.phase || 0, prn:!!it.prn, block:(c && c.b) || 'AM', total:null};
    var pq = paidQty(it.match);
    if (c && pq.q){
      if (pq.kind === 'unit') o.total = pq.q;
      else { var vs = amt(String(c.n).split(' · ')[1]), ds = amt(c.d);
        if (vs && ds && vs.u === ds.u && ds.v > 0) o.total = pq.q * Math.floor(vs.v / ds.v + 0.1); }
    }
    o.vials = pq.q; o.vialKind = pq.kind;
    return o;
  });
  var BYID = {}; ITEMS.forEach(function(o){ BYID[o.id] = o; });

  /* ---------------- state + sync ---------------- */
  var S = null;
  function blank(){ return {items:{}, meta:{phase:1, started:{}, paused:false}}; }
  function load(){ if (S) return S; try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch(e){ S = null; }
    if (!S || typeof S !== 'object') S = blank(); if (!S.items) S.items = {}; if (!S.meta) S.meta = blank().meta; if (!S.meta.started) S.meta.started = {}; return S; }
  function rec(id){ var s = load(); var r = s.items[id]; if (!r) r = {done:[], skip:[], adj:0}; if (!r.done) r.done = []; if (!r.skip) r.skip = []; return r; }
  function store(){ try { localStorage.setItem(KEY, JSON.stringify(load())); } catch(e){} }
  function hasLocal(){ var s = load(); for (var k in s.items) return true; return !!s.meta.updated_at; }
  function queue(){ try { if (typeof csQueue === 'function' && !(typeof csApplying !== 'undefined' && csApplying)) csQueue('schedule'); } catch(e){} }
  function putItem(id, r){ var s = load(); r.updated_at = stamp(s.items[id]); s.items[id] = r; store(); queue(); render(); }
  function putMeta(m){ var s = load(); m.updated_at = stamp(s.meta); s.meta = m; store(); queue(); render(); }
  function newer(a, b){ return Date.parse((a && a.updated_at) || 0) > Date.parse((b && b.updated_at) || 0); }
  function merge(remote){
    var s = load(), ahead = false, k;
    if (!remote || typeof remote !== 'object') remote = {};
    var ri = remote.items || {};
    for (k in ri){ if (ri[k] && ri[k].updated_at && newer(ri[k], s.items[k])) s.items[k] = ri[k]; }
    for (k in s.items){ if (newer(s.items[k], ri[k])) ahead = true; }
    if (remote.meta && remote.meta.updated_at && newer(remote.meta, s.meta)) s.meta = remote.meta;
    if (s.meta.updated_at && newer(s.meta, remote.meta)) ahead = true;
    if (!s.meta.started) s.meta.started = {};
    store(); return ahead;
  }
  (function hook(){
    try {
      if (typeof csRead === 'function'){ var _r = csRead; csRead = function(k){ var p = _r.apply(this, arguments); if (k === 'schedule' && p) p.sg = load(); return p; }; }
      if (typeof csHasLocal === 'function'){ var _h = csHasLocal; csHasLocal = function(k){ if (k === 'schedule' && hasLocal()) return true; return _h.apply(this, arguments); }; }
      if (typeof csApply === 'function'){ var _a = csApply; csApply = function(k, p){ _a.apply(this, arguments);
        if (k === 'schedule' && p && p.sg){ var ahead = merge(p.sg); render(); if (ahead) queue(); } }; }
    } catch(e){}
  })();

  /* ---------------- counts ---------------- */
  function doneN(id){ return rec(id).done.length; }
  function left(o){ if (o.total == null) return null; var r = rec(o.id); return Math.max(0, o.total - r.done.length + (+r.adj || 0)); }
  function isOn(arr, k){ return arr.indexOf(k) >= 0; }
  function dueToday(o){ var c = o.cmp; if (!c) return false; var d = new Date().getDay();
    try { if (typeof window.due === 'function') return !!window.due(c, d); } catch(e){}
    return !!(c.days && c.days.indexOf(d) >= 0); }
  function phaseDone(n){ var p = CFG.phases[n - 1]; if (!p || !p.exclusive || !p.exclusive.length) return false;
    return p.exclusive.every(function(id){ var o = BYID[id]; var l = o ? left(o) : null; return l !== null && l <= 0; }); }
  function cur(){ var p = +load().meta.phase || 1; return Math.min(Math.max(p, 1), CFG.phases.length); }

  /* ---------------- UI ---------------- */
  var host = null, ui = {edit:null, confirm:null};
  function mount(){
    if (host && document.body.contains(host)) return host;
    var anchor = document.querySelector(CFG.mount || '#v-proto .lx-hero'); if (!anchor) return null;
    host = document.createElement('div'); host.className = 'sg'; host.id = 'sg-root';
    anchor.parentNode.insertBefore(host, anchor.nextSibling);
    host.addEventListener('click', onClick);
    host.addEventListener('submit', function(e){ e.preventDefault(); });
    return host;
  }
  function bar(pct, cls){ pct = Math.max(0, Math.min(100, Math.round(pct))); return '<div class="sg-bar' + (cls ? ' ' + cls : '') + '"><i style="width:' + pct + '%"></i></div>'; }
  function doseLine(o){ var c = o.cmp || {}; return esc([c.d, c.u, c.c].filter(Boolean).join(' · ')); }
  function leftTxt(o){ var l = left(o); if (l === null) return ''; if (l <= 0) return 'Vial empty'; return l + ' dose' + (l === 1 ? '' : 's') + ' left'; }
  function vialTxt(o){ if (!o.vials) return ''; return o.vials + ' ' + (o.vialKind === 'vial' ? (o.vials === 1 ? 'vial' : 'vials') : 'tablets') + (o.total ? ' · ' + o.total + ' doses' : ''); }

  function timeline(){
    var c = cur(), m = load().meta, h = '<div class="seclbl">Your Phases</div><div class="card sg-card sg-gold sg-tl">';
    CFG.phases.forEach(function(p, i){
      var n = i + 1, st = n < c ? 'past' : n === c ? 'active' : 'locked';
      var badge = st === 'active' ? '<span class="sg-badge on">Active</span>' : st === 'past' ? '<span class="sg-badge past">Done</span>' : (phaseDone(n - 1) && n === c + 1 ? '<span class="sg-badge ready">Ready</span>' : '<span class="sg-badge lock">Not yet</span>');
      h += '<div class="sg-ph ' + st + '"><div class="sg-rail"><div class="sg-dot">' + (st === 'locked' ? '' : '&#10003;') + '</div><div class="sg-stem"></div></div><div class="sg-pb">';
      h += '<div class="sg-k">Phase ' + n + ' ' + badge + (m.started && m.started[n] ? '<span class="sg-since">Started ' + esc(fmtDate(m.started[n])) + '</span>' : '') + '</div>';
      h += '<div class="sg-pt">' + esc(p.title) + '</div><div class="sg-lines">';
      (p.lines || []).forEach(function(l){ h += '<div class="sg-line"><b>' + esc(l[0]) + '</b><span>' + esc(l[1]) + '</span></div>'; });
      h += '</div>';
      if (st === 'active' && CFG.progress && CFG.progress.phase === n){ var o = BYID[CFG.progress.item];
        if (o && o.total){ var dn = Math.min(o.total, o.total - left(o)); h += '<div class="sg-pm"><span>' + esc(CFG.progress.label) + ' ' + dn + ' of ' + o.total + '</span><span>' + Math.max(0, o.total - dn) + ' left</span></div>' + bar(dn / o.total * 100); } }
      if (n === c + 1){
        var ready = phaseDone(c);
        h += '<p class="sg-note">' + (ready ? 'Your Phase ' + c + ' vials are done. Start Phase ' + n + ' when you are ready.' : esc(p.lockNote || ('Starts when Phase ' + c + ' vials are done.'))) + '</p>';
        if (ui.confirm === n){
          h += '<div class="sg-confirm"><div>Start Phase ' + n + ' now?' + (ready ? '' : ' Your Phase ' + c + ' vials are not empty yet.') + '</div><div class="sg-row"><button type="button" class="sg-btn" data-a="start-yes" data-n="' + n + '">Yes, start</button><button type="button" class="sg-btn ghost" data-a="start-no">Cancel</button></div></div>';
        } else h += '<button type="button" class="sg-btn' + (ready ? '' : ' ghost') + '" data-a="start" data-n="' + n + '">Start Phase ' + n + '</button>';
      }
      if (st === 'active' && n > 1 && n === c) h += '<button type="button" class="sg-link" data-a="undo-phase" data-n="' + n + '">Undo: go back to Phase ' + (n - 1) + '</button>';
      h += '</div></div>';
    });
    return h + '</div>';
  }

  function doseRow(o, today){
    var r = rec(o.id), on = isOn(r.done, today), sk = isOn(r.skip, today), l = left(o), paused = !!load().meta.paused;
    var dis = paused || (!on && l !== null && l <= 0);
    var pct = o.total ? (o.total - (l || 0)) / o.total * 100 : 0;
    var h = '<div class="sg-dose' + (on ? ' on' : '') + (sk ? ' skip' : '') + (dis ? ' dis' : '') + '">';
    h += '<button type="button" class="sg-box" data-a="toggle" data-id="' + o.id + '" aria-pressed="' + on + '"' + (dis ? ' disabled' : '') + ' aria-label="' + esc(o.name) + ' done today">&#10003;</button>';
    h += '<div class="sg-dc"><div class="sg-dn">' + esc(o.name) + (sk ? ' <span class="sg-tag">Skipped</span>' : '') + '</div><div class="sg-dd">' + doseLine(o) + '</div>';
    if (o.total){ h += '<div class="sg-dv"><span class="' + (l <= 0 ? 'emp' : l <= 3 ? 'low' : '') + '">' + leftTxt(o) + '</span><span>' + esc(vialTxt(o)) + '</span></div>' + bar(pct, l <= 0 ? 'ok' : ''); }
    h += editor(o, today) + '</div></div>';
    return h;
  }
  function editor(o, today){
    if (ui.edit !== o.id) return '<button type="button" class="sg-link" data-a="edit" data-id="' + o.id + '">' + (o.prn ? 'Fix count' : 'Fix count / skipped') + '</button>';
    var r = rec(o.id), sk = isOn(r.skip, today), l = left(o);
    return '<div class="sg-ed">' + (o.total != null ? '<label>Doses left <input type="number" inputmode="numeric" min="0" max="999" value="' + (l == null ? '' : l) + '" data-in="' + o.id + '"></label><button type="button" class="sg-btn sm" data-a="fix" data-id="' + o.id + '">Save count</button>' : '') +
      (o.prn ? '' : '<button type="button" class="sg-btn sm ghost" data-a="skip" data-id="' + o.id + '">' + (sk ? 'Undo skipped' : 'Skipped today') + '</button>') +
      (r.adj ? '<button type="button" class="sg-link" data-a="reset" data-id="' + o.id + '">Reset to tapped count</button>' : '') +
      '<button type="button" class="sg-link" data-a="edit-close">Close</button></div>';
  }

  function today(){
    var c = cur(), t = dkey(), paused = !!load().meta.paused, am = [], pm = [];
    ITEMS.forEach(function(o){ if (o.prn || o.phase > c) return; if (!dueToday(o) && !isOn(rec(o.id).done, t)) return;
      var l = left(o); if (l !== null && l <= 0 && !isOn(rec(o.id).done, t) && o.phase !== c && o.phase !== 0) return;
      (o.block === 'PM' ? pm : am).push(o); });
    var h = '<div class="seclbl">Today<span class="sg-cnt">' + DN[new Date().getDay()] + '</span></div><div class="card sg-card sg-gold sg-today">';
    h += '<div class="sg-th"><div class="sg-tt">Your shots today</div><button type="button" class="sg-pause' + (paused ? ' on' : '') + '" data-a="pause" aria-pressed="' + paused + '">' + (paused ? 'Paused' : 'Pause') + '</button></div>';
    if (paused) h += '<div class="sg-paused">Paused' + (load().meta.paused_on ? ' since ' + esc(fmtDate(load().meta.paused_on)) : '') + '. Your counts are frozen. Tap Paused to resume.</div>';
    [['Morning', am], ['Night', pm]].forEach(function(g){ h += '<div class="sg-bl">' + g[0] + '</div>';
      if (!g[1].length) h += '<div class="sg-none">Nothing due this ' + g[0].toLowerCase() + '.</div>';
      g[1].forEach(function(o){ h += doseRow(o, t); }); });
    h += '<p class="sg-foot">Tap the box when you take it. Your doses and days come from your protocol below.</p></div>';
    return h;
  }

  function prnRows(){
    var t = dkey(), paused = !!load().meta.paused, h = '<div class="seclbl">As Needed<span class="sg-cnt">Anytime</span></div><div class="card sg-card sg-prn">';
    ITEMS.forEach(function(o){ if (!o.prn) return; var r = rec(o.id), on = isOn(r.done, t), l = left(o), dis = paused || (!on && l !== null && l <= 0);
      h += '<div class="sg-pr"><div class="sg-dc"><div class="sg-dn">' + esc(o.name) + '</div><div class="sg-dd">' + doseLine(o) + '</div>' +
        (o.total ? '<div class="sg-dv"><span class="' + (l <= 0 ? 'emp' : l <= 3 ? 'low' : '') + '">' + leftTxt(o) + '</span><span>' + esc(vialTxt(o)) + '</span></div>' : '') + editor(o, t) + '</div>' +
        '<button type="button" class="sg-took' + (on ? ' on' : '') + '" data-a="toggle" data-id="' + o.id + '" aria-pressed="' + on + '"' + (dis ? ' disabled' : '') + '>' + (on ? 'Taken today' : 'Took it') + '</button></div>'; });
    return h + '</div>';
  }

  function render(){
    var el = mount(); if (!el) return;
    var keep = document.activeElement && el.contains(document.activeElement) && document.activeElement.getAttribute('data-in');
    el.innerHTML = '<div class="sg-hd"><div class="sg-eb">Self-guided</div><div class="sg-h">Your plan, step by step</div><p class="sg-sub">Check off each shot. The page counts what is left in each vial.</p></div>' + timeline() + today() + prnRows();
    if (keep){ var i = el.querySelector('[data-in="' + keep + '"]'); if (i) i.focus(); }
  }

  function onClick(e){
    var b = e.target.closest && e.target.closest('[data-a]'); if (!b || !host.contains(b)) return;
    var a = b.getAttribute('data-a'), id = b.getAttribute('data-id'), n = +b.getAttribute('data-n'), t = dkey(), r, m;
    if (b.disabled) return;
    if (a === 'toggle'){ if (load().meta.paused) return; r = rec(id); var i = r.done.indexOf(t);
      if (i >= 0) r.done.splice(i, 1); else { r.done.push(t); var j = r.skip.indexOf(t); if (j >= 0) r.skip.splice(j, 1); } putItem(id, r); return; }
    if (a === 'edit'){ ui.edit = id; render(); return; }
    if (a === 'edit-close'){ ui.edit = null; render(); return; }
    if (a === 'skip'){ r = rec(id); var k = r.skip.indexOf(t); if (k >= 0) r.skip.splice(k, 1); else { r.skip.push(t); var d = r.done.indexOf(t); if (d >= 0) r.done.splice(d, 1); } putItem(id, r); return; }
    if (a === 'fix'){ var inp = host.querySelector('[data-in="' + id + '"]'), o = BYID[id]; if (!inp || !o || o.total == null) return;
      var v = parseInt(inp.value, 10); if (isNaN(v) || v < 0) return; r = rec(id); r.adj = v - (o.total - r.done.length); ui.edit = null; putItem(id, r); return; }
    if (a === 'reset'){ r = rec(id); r.adj = 0; putItem(id, r); return; }
    if (a === 'pause'){ m = JSON.parse(JSON.stringify(load().meta)); m.paused = !m.paused; m.paused_on = m.paused ? t : null; putMeta(m); return; }
    if (a === 'start'){ ui.confirm = n; render(); return; }
    if (a === 'start-no'){ ui.confirm = null; render(); return; }
    if (a === 'start-yes'){ m = JSON.parse(JSON.stringify(load().meta)); m.phase = n; m.started = m.started || {}; m.started[n] = t; ui.confirm = null; putMeta(m);
      try { if (typeof csToast === 'function') csToast('Phase ' + n + ' started'); } catch(_){} return; }
    if (a === 'undo-phase'){ m = JSON.parse(JSON.stringify(load().meta)); if (m.started) delete m.started[n]; m.phase = n - 1; putMeta(m); return; }
  }

  window.blPhases = {render:render, items:ITEMS, left:left, state:load, merge:merge};
  /* re-render at midnight / when the app comes back, so "today" is right */
  try { document.addEventListener('visibilitychange', function(){ if (!document.hidden) render(); }); } catch(e){}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render); else render();
})();
