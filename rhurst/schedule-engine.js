/* Ronda Hurst schedule engine. Storage and seed are hers only — do not
   reuse the mpauldino or nprince key or compound list. Server sync, if the
   page has a member key, is scoped by this page's slug. */
var GK_STORAGE = "biolinked-sched-rhurst-gk-v1";
var GK_PROTOCOL_REV = 2;
var GK_DAY = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
var GK_SHORT = ["S","M","T","W","T","F","S"];
var gkSeed = {
  member: "Ronda",
  protocolRev: 2,
  selected: new Date().getDay(),
  view: "schedule",
  open: null,
  compounds: [
    /* Retatrutide 30 mg in 3 mL BAC = 10 mg/mL. Weeks 1–2 start at 2 mg (20u);
       weeks 3–4 2.5 mg (25u); weeks 5–6 3 mg (30u) if tolerated. The card
       seeds the starting dose; she can raise it in the editor as she titrates. */
    {id:"reta", name:"Retatrutide · 30 mg", vial:"30 mg", dose:2, step:0.5, unit:"mg", draw:"20u", recon:"3 mL BAC water per vial · gives 10 mg/mL", block:"AM", days:[1,4], foundation:true, active:true},
    {id:"mots", name:"MOTS-c · 40 mg", vial:"40 mg", dose:2, step:0.5, unit:"mg", draw:"15u", recon:"3 mL BAC water per vial", block:"AM", days:[1,2,3,4,5], foundation:false, active:true},
    {id:"klow", name:"KLOW Blend · 80 mg", vial:"80 mg", dose:4, step:1, unit:"mg", draw:"15u", recon:"3 mL BAC water per vial", block:"AM", days:[1,2,3,4,5], foundation:false, active:true},
    {id:"amino", name:"5-Amino-1MQ · 50 mg", vial:"50 mg", dose:1.67, step:0.01, unit:"mg", draw:"10u", recon:"3 mL BAC water per vial", block:"AM", days:[1,2,3,4,5], foundation:false, active:true},
    {id:"tesa", name:"Tesamorelin · 20 mg", vial:"20 mg", dose:2, step:0.5, unit:"mg", draw:"30u", recon:"3 mL BAC water per vial · gives ~6.67 mg/mL", block:"PM", days:[1,2,3,4,5], foundation:true, active:true},
    {id:"bpc", name:"BPC-157 · 10 mg", vial:"10 mg", dose:1, step:0.25, unit:"mg", draw:"10u", recon:"1 mL BAC water per vial", block:"PM", days:[1,2,3,4,5], foundation:false, active:true},
    /* Protocol lists DSIP as as-needed. It is seeded every night so it stays
       visible on the day strip; she can uncheck days she does not want. */
    {id:"dsip", name:"DSIP · 10 mg", vial:"10 mg", dose:500, step:50, unit:"mcg", draw:"10u", recon:"2 mL BAC water per vial", block:"PM", days:[0,1,2,3,4,5,6], foundation:false, active:true}
  ]
};

function gkApplyProtocol(st){
  if(!st) return st;
  if(st.protocolRev===GK_PROTOCOL_REV) return st;
  var byId={}; (gkSeed.compounds||[]).forEach(function(c){ byId[c.id]=c; });
  (st.compounds||[]).forEach(function(c){
    var s=byId[c.id]; if(!s) return;
    c.dose=s.dose; c.unit=s.unit; c.draw=s.draw; c.days=s.days.slice();
    c.block=s.block; if(typeof s.recon==="string") c.recon=s.recon;
    if(typeof s.vial==="string") c.vial=s.vial;
  });
  st.protocolRev=GK_PROTOCOL_REV;
  return st;
}
function gkLoad(){
  var st;
  try{ st = JSON.parse(localStorage.getItem(GK_STORAGE)) || JSON.parse(JSON.stringify(gkSeed)); }
  catch(e){ st = JSON.parse(JSON.stringify(gkSeed)); }
  /* Backfill draws: earlier saved state carried placeholder "\u2014" for some
     injectables. Adopt the seed's real draw for any compound still blank so the
     units show; a draw the user actually set is a real value and is kept. */
  try{
    var sd={}; gkSeed.compounds.forEach(function(c){ sd[c.id]=c.draw; });
    (st.compounds||[]).forEach(function(c){
      if((!c.draw || c.draw==='\u2014') && sd[c.id] && sd[c.id]!=='\u2014') c.draw=sd[c.id];
    });
  }catch(e){}
  return gkApplyProtocol(st);
}
/* Local write is the offline cache and happens immediately so the UI never
   waits. The server write is debounced and authoritative: if it refuses, we
   roll the page back to the last state the server accepted rather than leaving
   the screen showing an edit that was never stored. */
var gkPushT=null, gkLastGood=null;
function gkCacheLocal(){ try{ localStorage.setItem(GK_STORAGE, JSON.stringify(gkState)); }catch(e){} }
/* edit=true means the member actually changed something. Everything else is
   navigation and must not reach the server: a brand-new member who opens their
   link and taps around has written nothing, and an existing member on a slow
   connection cannot clobber their own saved row before it has even arrived. */

/* Slug-only cloud sync for engines that are the source of truth (no legacy
   schSave bridge). Uses get_state/save_state kind "engine" so it never
   overwrites the existing schedule payload ({on, blk, add, days, ovr}). */
var GK_CLOUD_KIND='engine';
var gkCloudVer=0, gkCloudSeen=false;
function gkCloudSlug(){
  if(typeof BL_SLUG==="string" && BL_SLUG) return BL_SLUG;
  if(typeof CS_SLUG==="string" && CS_SLUG) return CS_SLUG;
  return "";
}
function gkCloudPendingKey(){ return "bl-cs-pending:"+gkCloudSlug()+":"+GK_CLOUD_KIND; }
function gkCloudVerKey(){ return "bl-cs-ver:"+gkCloudSlug()+":"+GK_CLOUD_KIND; }
function gkCloudPending(){ try{ return !!localStorage.getItem(gkCloudPendingKey()); }catch(e){ return false; } }
function gkCloudMarkPending(on){
  try{ if(on) localStorage.setItem(gkCloudPendingKey(), String(Date.now())); else localStorage.removeItem(gkCloudPendingKey()); }catch(e){}
}
function gkCloudLastVer(){ try{ return parseInt(localStorage.getItem(gkCloudVerKey())||"0",10)||0; }catch(e){ return 0; } }
function gkCloudSetVer(v){ gkCloudVer=v||0; try{ localStorage.setItem(gkCloudVerKey(), String(gkCloudVer)); }catch(e){} }
function gkCanCloud(){ return (typeof blRpc==="function" || typeof csRpc==="function") && !!gkCloudSlug(); }
function gkCloudStat(s){
  if(typeof csStat==="function"){
    if(s==="wait") csStat("offline");
    else if(s==="saving"||s==="saved"||s==="error"||s==="") csStat(s);
  }
}
function gkLocalEdited(){
  try{
    var raw=localStorage.getItem(GK_STORAGE); if(!raw) return false;
    var loc=JSON.parse(raw), seed=JSON.parse(JSON.stringify(gkSeed));
    function sig(st){
      return JSON.stringify((st.compounds||[]).map(function(c){
        return [c.id,c.dose,c.days,c.block,c.draw,c.unit,c.active,c.recon||"",c.runWeeks||null];
      }));
    }
    return sig(loc)!==sig(seed);
  }catch(e){ return false; }
}
function gkCloudRpc(fn,body){
  if(typeof blRpc==="function") return blRpc(fn,body);
  if(typeof csRpc!=="function") return Promise.resolve({ok:false,status:0});
  if(fn==="get_member_state"){
    return csRpc("get_state",{p_slug:body.p_slug}).then(function(r){
      if(r.status===0) return {ok:false,status:0};
      if(r.status!==200) return {ok:false,status:r.status,err:r.body};
      var st={}, vs={};
      (Array.isArray(r.body)?r.body:[]).forEach(function(row){ if(row&&row.kind){ st[row.kind]=row.payload; vs[row.kind]=row.version; } });
      return {ok:true,data:{state:st,versions:vs}};
    });
  }
  if(fn==="save_member_state"){
    return csRpc("save_state",{p_slug:body.p_slug,p_kind:body.p_kind,p_payload:body.p_payload,p_expected_version:body.p_expected_version||0}).then(function(r){
      if(r.status===200) return {ok:true,data:{ok:true,kind:body.p_kind,version:r.body}};
      return {ok:false,status:r.status,err:r.body};
    });
  }
  return Promise.resolve({ok:false,status:0});
}

function gkSave(edit){
  if(edit) gkCloudMarkPending(true);
  gkCacheLocal();
  if(!edit) return;
  if(!gkCanCloud()) return;
  if(typeof BL_KEYBAD!=="undefined" && BL_KEYBAD) return;
  if(typeof GK_VIEWONLY!=="undefined" && GK_VIEWONLY) return;
  clearTimeout(gkPushT);
  gkPushT=setTimeout(gkPush, 350);
}
function gkPayload(){
  return {
    compounds: gkState.compounds.map(function(c){
      var o={ id:c.id, dose:c.dose, days:c.days, block:c.block, draw:c.draw, unit:c.unit, step:c.step,
              active:!!c.active, archivedOn:c.archivedOn||null };
      if(c.runWeeks!==undefined) o.runWeeks=c.runWeeks;
      if(typeof c.recon==='string') o.recon=c.recon;
      /* Compounds added from the Calculator are not in the page's seed, so the
         full definition travels with the payload or another device never sees it. */
      if(/^(calc|man)-/.test(c.id)){ o.name=c.name; o.vial=c.vial; o.unit=c.unit;
        o.draw=c.draw; o.step=c.step; o.foundation=!!c.foundation; }
      return o;
    }),
    meds: (function(){
      gkEnsureMeds();
      return (gkState.meds||[]).map(function(m){
        var o={ id:m.id, active:m.active!==false };
        /* user-added meds are not in the page's MEDS seed, so the full def
           travels with the payload or another device never sees them. */
        if(gkMedIsCustom(m.id) && m.def){
          o.def={ name:m.def.name, dose:m.def.dose, group:m.def.group, info:m.def.info||'' };
        }
        return o;
      });
    })(),
    selected: gkState.selected,
    view: gkState.view,
    protocolRev: gkState.protocolRev||GK_PROTOCOL_REV
  };
}
function gkPush(){
  if(!gkCanCloud()) return;
  if(typeof BL_KEYBAD!=="undefined" && BL_KEYBAD) return;
  if(typeof GK_VIEWONLY!=="undefined" && GK_VIEWONLY) return;
  if(!gkCloudSeen){
    gkCloudRpc("get_member_state",{p_slug:gkCloudSlug(),p_key:(typeof BL_KEY==="undefined"?null:BL_KEY)}).then(function(r){
      if(r.ok){
        var vs=(r.data&&r.data.versions)||{};
        gkCloudSeen=true;
        gkCloudVer=typeof vs[GK_CLOUD_KIND]==="number"?vs[GK_CLOUD_KIND]:0;
        gkPushNow();
      } else if(r.status===401){ if(typeof BL_KEYBAD!=="undefined") BL_KEYBAD=true; if(typeof blForgetKey==="function") blForgetKey(); if(typeof gkToast==="function"&&typeof blMessage==="function") gkToast(blMessage(r)); }
      else gkCloudStat("wait");
    }).catch(function(){ gkCloudStat("wait"); });
    return;
  }
  gkPushNow();
}
function gkPushNow(){
  var attempt=JSON.stringify(gkState);
  gkCloudStat("saving");
  gkCloudRpc("save_member_state",{p_slug:gkCloudSlug(),p_key:(typeof BL_KEY==="undefined"?null:BL_KEY),p_kind:GK_CLOUD_KIND,
                             p_payload:gkPayload(), p_expected_version:gkCloudVer||0})
    .then(function(r){
      if(r.ok){
        gkLastGood=attempt;
        if(r.data && typeof r.data.version==="number") gkCloudSetVer(r.data.version);
        gkCloudMarkPending(false);
        gkCloudStat("saved");
        return;
      }
      if(r.status===401){ if(typeof BL_KEYBAD!=="undefined") BL_KEYBAD=true; if(typeof blForgetKey==="function") blForgetKey(); if(typeof gkToast==="function"&&typeof blMessage==="function") gkToast(blMessage(r)); gkRollback(); return; }
      if(blIsConflict(r)){ blResync(); return; }
      if(r.status===0){ gkCloudStat("wait"); return; }
      if(typeof gkToast==="function") gkToast(typeof blMessage==="function"?blMessage(r):"Could not save that change.");
      gkRollback();
    })
    .catch(function(){ gkCloudStat("wait"); });
}
/* The server refused because someone else wrote since we last read. The other
   side's change is the newer one, so we take it rather than insisting -- this
   edit is lost, which is the honest outcome and better than reverting a change
   the member made somewhere else. */
function blIsConflict(r){
  if(!r) return false;
  if(r.status===409) return true;                       /* PT409 from the server */
  return !!(r.err && /version_conflict/.test(r.err.message||''));
}
var blResyncing=false;
function blResync(){
  if(blResyncing) return; blResyncing=true;
  gkCloudRpc("get_member_state",{p_slug:gkCloudSlug(),p_key:(typeof BL_KEY==="undefined"?null:BL_KEY)})
    .then(function(r){
      blResyncing=false;
      if(!r.ok) return;
      var u=r.data||{};
      var vs=u.versions||{};
      var st=(u.state||{})[GK_CLOUD_KIND];
      if(typeof vs[GK_CLOUD_KIND]==="number") gkCloudSetVer(vs[GK_CLOUD_KIND]);
      gkCloudSeen=true;
      if(st) gkHydrate(st);
      gkCacheLocal();
      gkLastGood=JSON.stringify(gkState);
      gkCloudMarkPending(false);
      gkRender();
      gkToast("Updated from your other device.");
    })
    .catch(function(){ blResyncing=false; });
}
function gkRollback(){
  if(!gkLastGood) return;
  try{ gkState=JSON.parse(gkLastGood); }catch(e){ return; }
  gkCacheLocal();
  gkRender();
}
/* Server state is an overlay on the page's own compound list, not a
   replacement for it: names, units and the stepper rails always come from the
   page, so editing the protocol here never gets erased by an older saved row,
   and a compound the member no longer has simply does not match. */
function gkHydrate(p){
  if(!p || !p.compounds) return;
  var byId={};
  p.compounds.forEach(function(x){ if(x && x.id) byId[x.id]=x; });
  gkState.compounds.forEach(function(c){
    var v=byId[c.id]; if(!v) return;
    if(typeof v.dose==='number')     c.dose=v.dose;
    if(Array.isArray(v.days) && v.days.length) c.days=v.days.slice();
    if(v.block==='AM'||v.block==='PM') c.block=v.block;
    if(typeof v.active==='boolean')  c.active=v.active;
    if(v.runWeeks!==undefined)       c.runWeeks=v.runWeeks;
    if(typeof v.draw==='string' && v.draw && v.draw!=='—') c.draw=v.draw;
    if(typeof v.recon==='string') c.recon=v.recon;
    if(typeof v.unit==='string' && v.unit) c.unit=v.unit;
    if(typeof v.step==='number' && v.step>0) c.step=v.step;
    c.archivedOn = v.archivedOn || null;
  });
  /* The saved/synced state is the source of truth: any seed compound the
     server does NOT list is one the user removed - never force it back on
     from the page default. (This is what caused compounds to re-appear.) */
  gkState.compounds.forEach(function(c){ if(!byId[c.id]) c.active=false; });
  /* Calculator-added compounds are not in the seed, so adopt any the server has
     that this device does not already carry -- their full definition rides along
     in the payload. */
  var have={}; gkState.compounds.forEach(function(c){ have[c.id]=true; });
  p.compounds.forEach(function(v){
    if(!v || !v.id || have[v.id] || !/^(calc|man)-/.test(v.id) || !v.name) return;
    gkState.compounds.push({
      id:v.id, name:v.name, vial:v.vial||"Custom",
      dose:typeof v.dose==='number'?v.dose:0, step:typeof v.step==='number'?v.step:0.25,
      unit:v.unit||"mg", draw:v.draw||"—", recon:typeof v.recon==='string'?v.recon:'', block:(v.block==='PM'?'PM':'AM'),
      days:(Array.isArray(v.days)&&v.days.length)?v.days.slice():[],
      foundation:!!v.foundation, active:v.active!==false,
      runWeeks:(v.runWeeks===undefined?null:v.runWeeks)
    });
  });
  /* Meds overlay: set active flags on seeded meds and adopt any user-added
     (med-, non-seed) meds the server carries that this device lacks. */
  if(Array.isArray(p.meds)){
    gkEnsureMeds();
    var mById={}; gkState.meds.forEach(function(m){ if(m&&m.id) mById[m.id]=m; });
    p.meds.forEach(function(v){
      if(!v||!v.id) return;
      if(mById[v.id]){
        if(typeof v.active==='boolean') mById[v.id].active=v.active;
        if(gkMedIsCustom(v.id) && v.def) mById[v.id].def=v.def;
      } else if(gkMedIsCustom(v.id) && v.def){
        var nm={ id:v.id, active:v.active!==false, def:v.def };
        gkState.meds.push(nm); mById[v.id]=nm;
      }
    });
  }
  if(typeof p.selected==='number') gkState.selected=p.selected;
  if(p.view) gkState.view=p.view;
  if(typeof p.protocolRev==='number') gkState.protocolRev=p.protocolRev;
  gkApplyProtocol(gkState);
}
var gkState = gkLoad();
gkState.view = gkState.view || "schedule";
function gkWeek(){ var st=new Date(gkState.cycleStart+"T00:00:00"), n=new Date(); n.setHours(0,0,0,0);
  return Math.min(gkState.cycleWeeks, Math.max(1, Math.floor((n-st)/86400000/7)+1)); }
function gkDaysInto(){ var st=new Date(gkState.cycleStart+"T00:00:00"), n=new Date(); n.setHours(0,0,0,0);
  return Math.max(0, Math.floor((n-st)/86400000)); }
function gkCycleDone(){ return gkDaysInto() >= gkState.cycleWeeks*7; }
/* Fires on page open, so a client who does not open the page is not swept.
   Good enough while this is local-only; a scheduled job would do it properly. */
/* Archiving has been removed: the schedule now lists every compound on its due
   days. Kept as a no-op so existing callers stay valid. */
function gkArchiveIfDue(){ return; }
function gkToast(msg){ var el=document.getElementById("gkToast"); if(!el) return;
  el.textContent=msg; el.classList.add("show"); clearTimeout(gkToast._t);
  gkToast._t=setTimeout(function(){ el.classList.remove("show"); },2400); }
function gkFmt(n){ n=Number(n); return Number.isInteger(n)?String(n):String(Math.round(n*100)/100); }
function gkDayText(days){ if(days.length===7) return "Daily";
  return [1,2,3,4,5,6,0].filter(function(d){return days.indexOf(d)>=0;}).map(function(d){return GK_DAY[d];}).join(" / "); }
function gkRound(n){ return Math.round(n*100)/100; }
function gkRender(){
  if(!document.getElementById("gkList")) return;
  gkArchiveIfDue();
  gkEnsureMeds();
  /* No lock/unlock badge: schedule controls are always available. */
  var h=new Date().getHours();
  document.getElementById("gkGreet").textContent=(h<12?"Good morning":h<17?"Good afternoon":"Good evening")+", "+gkSeed.member;
  var strip=document.getElementById("gkDayStrip");
  strip.innerHTML=GK_DAY.map(function(label,i){
    /* Days only -- a client rarely starts on the date shown, so a real date
       reads as a promise the schedule is not making. */
    return '<button class="day'+(gkState.selected===i?" on":"")+'" data-gkday="'+i+'"><b>'+label.toUpperCase()+'</b></button>';
  }).join("");
  /* Every compound is shown on its due days now -- there is no archive. */
  var all=gkState.compounds;
  var onSched=all.filter(function(c){return c.active!==false;});
  var dueNow=onSched.filter(function(c){return c.days.indexOf(gkState.selected)>=0;});
  var off=all.filter(function(c){return c.active===false;});
  document.getElementById("gkSummary").textContent=dueNow.length+" due "+GK_DAY[gkState.selected]+" · off-days are hidden";
  var offHtml=off.length?(
    '<button type="button" class="gk-offtog" id="gkOffTog" onclick="gkToggleOff()">Not on schedule ('+off.length+')<span class="gk-offcv">›</span></button>'+
    '<div class="gk-offwrap" id="gkOffWrap" hidden>'+gkArchiveView(off)+'</div>'
  ):"";
  document.getElementById("gkList").innerHTML=gkDayView(dueNow)+offHtml;
}
/* The inactive/removed compounds sit collapsed behind the foot-of-schedule
   toggle; this just opens or closes that list (add-back buttons live inside). */
function gkToggleOff(){
  var w=document.getElementById("gkOffWrap"), b=document.getElementById("gkOffTog");
  if(!w) return;
  w.hidden=!w.hidden;
  if(b) b.classList.toggle("on", !w.hidden);
}
/* The client can move any compound between the Morning (AM) and Night (PM)
   blocks from its edit panel. The choice lives on the compound's own block
   field, so it saves and syncs with everything else (local + cloud). */
function gkEnsureMeds(){ if(!gkState.meds) gkState.meds=[]; }
function gkMedIsCustom(id){ return /^med-/.test(id||"") && !/^med-seed-/.test(id||""); }
function gkMedDef(){ return null; }
function gkMedsSection(){ return ""; }
function gkMedArchiveView(){ return ""; }
function gkToggleMedOff(){}
function openMedId(){}
function gkSetMedGroup(){}
function openMedAdd(){}
function gkMedAddErr(){}
function confirmMedAdd(){}
function gkDayView(dueNow){
  var am=dueNow.filter(function(c){return schBlk(c)==="AM";});
  var pm=dueNow.filter(function(c){return schBlk(c)==="PM";});
  function head(block,n){ return '<div class="block-head"><h3>'+(block==="AM"?"MORNING":"NIGHT")+'</h3><em>'+n+' DUE</em></div>'; }
  function cards(items,block){ return items.map(gkCard).join("")||'<div class="gk-empty">Nothing scheduled '+(block==="AM"?"this morning":"tonight")+'.</div>'; }
  /* Injections first (filtered by the selected day), then the grouped meds &
     supplements section beneath them. Order: MORNING -> NIGHT -> MEDS. */
  return head("AM",am.length)+cards(am,"AM")+
    head("PM",pm.length)+cards(pm,"PM")+
    gkMedsSection();
}
function gkRunNote(c){
  if(c.runWeeks===undefined || c.runWeeks===null && c.foundation) return "";
  if(c.runWeeks===null) return " · ongoing";
  return " · runs "+c.runWeeks+" wk"+(c.runWeeks===1?"":"s");
}
function gkCard(c){
  var open=gkState.open===c.id;
  return '<article class="gk-card"><div class="gk-row">'+
    '<div class="dose-mark">'+gkFmt(c.dose)+'<small>'+c.unit+'</small>'+(function(){var d=(c.draw&&c.draw!=='\u2014')?String(c.draw).trim():'';if(!d)return '';var lbl=/u$/.test(d)?('pull '+d):d;return '<span class="dose-pull">'+lbl+'</span>';})()+'</div>'+
    '<div><div class="gk-name">'+c.name+'</div><div class="gk-meta">'+c.vial+' · '+gkDayText(c.days)+(c.foundation?" · year-round":"")+gkRunNote(c)+'</div></div>'+
    '<button class="edit'+(open?" on":"")+'" data-gkedit="'+c.id+'">'+(open?"Done":"Edit")+'</button>'+
    '</div>'+(open?gkPanel(c):"")+'</article>';
}
function gkPanel(c){
  /* Dose has a +/- stepper on this (owner) page; it writes to the compound
     and syncs like everything else. Days ARE the client's: they pick which days
     they take it, and that choice syncs. Remove takes it off the schedule. */
  return '<div class="panel"><div class="gk-label">DOSE</div>'+
    '<div class="gk-row"><div class="dose-adj"><button type="button" class="blkb dstep" data-gkdose="'+c.id+'" data-gkdir="-1">&minus;</button><div class="fixed-dose">'+gkFmt(c.dose)+'<small>'+c.unit.toUpperCase()+'</small></div><button type="button" class="blkb dstep" data-gkdose="'+c.id+'" data-gkdir="1">+</button></div>'+
    '<div class="range">'+c.draw+' draw</div></div>'+
    '<div class="gk-label" style="margin-top:14px">DRAW</div>'+
    '<div class="gk-row"><input class="draw-in" type="text" value="'+(c.draw&&c.draw!=='\u2014'?c.draw:'')+'" data-gkdrawid="'+c.id+'" placeholder="units to pull \u2014 e.g. 40u (leave blank for tablets)"></div>'+
    '<div class="gk-label" style="margin-top:14px">DAYS</div>'+
    '<div class="days-edit">'+GK_SHORT.map(function(l,i){
      return '<button class="chip'+(c.days.indexOf(i)>=0?" on":"")+'" data-gktoggle="'+c.id+'" data-gkd="'+i+'">'+l+'</button>';}).join("")+'</div>'+
    '<div class="gk-label" style="margin-top:14px">TIMING</div>'+
    '<div class="days-edit"><button type="button" class="blkb'+((c.block||'AM')==='AM'?' on':'')+'" data-gkblock="'+c.id+'" data-gkb="AM">AM</button>'+
      '<button type="button" class="blkb'+((c.block||'AM')==='PM'?' on':'')+'" data-gkblock="'+c.id+'" data-gkb="PM">PM</button></div>'+
    '<div class="actions"><button class="ghost" data-gkremove="'+c.id+'">Remove</button></div></div>';
}
function gkArchiveView(items){
  if(!items.length) return '<div class="gk-empty">Archive is empty. Archiving a compound removes it from every day. Add back returns it with the same dose and days.</div>';
  return items.map(function(c){
    return '<article class="gk-card"><div class="gk-row"><div><div class="gk-name">'+c.name+'</div>'+
      '<div class="gk-meta">'+gkFmt(c.dose)+' '+c.unit+' · '+gkDayText(c.days)+(c.archivedOn?" · archived "+c.archivedOn:"")+'</div></div>'+
      '<button class="edit" data-gkrestore="'+c.id+'">Add back</button></div></article>';}).join("");
}
document.addEventListener("click",function(e){
  var t=e.target.closest&&e.target.closest("button"); if(!t) return;
  if(t.dataset.gkday!=null){ gkState.selected=Number(t.dataset.gkday); gkState.open=null; gkSave(); gkRender(); return; }
  if(t.dataset.gkblock!=null){
    var blkC=gkState.compounds.filter(function(x){return x.id===t.dataset.gkblock;})[0];
    if(blkC){ blkC.block=t.dataset.gkb; gkSave(true); gkRender(); }
    return;
  }
  if(t.dataset.gkdose!=null){
    var cd=gkState.compounds.filter(function(x){return x.id===t.dataset.gkdose;})[0]; if(!cd) return;
    var stp=(typeof cd.step==='number'&&cd.step>0)?cd.step:0.25;
    cd.dose=Math.max(0, gkRound(cd.dose + Number(t.dataset.gkdir)*stp));
    gkSave(true); gkRender(); return;
  }
  if(t.dataset.gkrestore!=null){
    var cr=gkState.compounds.filter(function(x){return x.id===t.dataset.gkrestore;})[0]; if(!cr) return;
    cr.active=true; cr.archivedOn=null; gkState.open=null; gkSave(true); gkRender(); gkToast(cr.name+" added back to your schedule."); return;
  }
  if(t.dataset.gkmedremove!=null){
    var mr=null; (gkState.meds||[]).forEach(function(x){ if(x.id===t.dataset.gkmedremove) mr=x; });
    if(mr){ var dn=gkMedDef(mr); mr.active=false; gkSave(true); gkRender();
      gkToast(((dn&&dn.name)||'Medication')+" removed — add it back anytime."); }
    return;
  }
  if(t.dataset.gkmedrestore!=null){
    var ma=null; (gkState.meds||[]).forEach(function(x){ if(x.id===t.dataset.gkmedrestore) ma=x; });
    if(ma){ var dr=gkMedDef(ma); ma.active=true; gkSave(true); gkRender();
      gkToast(((dr&&dr.name)||'Medication')+" added back to your meds."); }
    return;
  }
  var id=t.dataset.gkedit||t.dataset.gktoggle||t.dataset.gkremove;
  if(!id) return;
  /* gkedit only opens or closes the panel -- navigation, not an edit. */
  var mutates = !!(t.dataset.gktoggle||t.dataset.gkremove);
  var c=gkState.compounds.filter(function(x){return x.id===id;})[0]; if(!c) return;
  if(t.dataset.gkedit) gkState.open = gkState.open===id ? null : id;
  if(t.dataset.gktoggle){ var d=Number(t.dataset.gkd);
    c.days = c.days.indexOf(d)>=0 ? c.days.filter(function(x){return x!==d;}) : c.days.concat([d]);
    if(!c.days.length){ c.days=[d]; gkToast("Leave one day on, or remove it."); } }
  if(t.dataset.gkremove){
    c.active=false; gkState.open=null; gkToast(c.name+" moved to All compounds \u2014 add it back anytime.");
  }
  gkSave(mutates); gkRender();
});
document.addEventListener("change",function(e){
  var inp=e.target.closest&&e.target.closest("input[data-gkdrawid]"); if(!inp) return;
  var c=gkState.compounds.filter(function(x){return x.id===inp.dataset.gkdrawid;})[0]; if(!c) return;
  var v=inp.value.trim(); c.draw = v || "\u2014"; gkSave(true); gkRender();
});

var gkState = gkLoad();
if(document.readyState==="loading"){
  document.addEventListener("DOMContentLoaded", function(){ try{ gkRender(); }catch(e){ console.error(e); } });
}else{
  try{ gkRender(); }catch(e){ console.error(e); }
}

function gkCloudBoot(){
  if(!gkCanCloud()) return;
  gkCloudRpc("get_member_state",{p_slug:gkCloudSlug(),p_key:(typeof BL_KEY==="undefined"?null:BL_KEY)}).then(function(r){
    if(!r.ok){ if(r.status===0) gkCloudStat("wait"); return; }
    gkCloudSeen=true;
    var vs=(r.data&&r.data.versions)||{};
    var st=((r.data&&r.data.state)||{})[GK_CLOUD_KIND];
    var cloudVer=typeof vs[GK_CLOUD_KIND]==="number"?vs[GK_CLOUD_KIND]:0;
    var last=gkCloudLastVer();
    var pending=gkCloudPending() || (gkLocalEdited() && last===0 && cloudVer===0);
    gkCloudVer=cloudVer;
    if(pending && !(cloudVer>last)){ gkPushNow(); return; }
    if(st){
      gkHydrate(st);
      gkCacheLocal();
      gkLastGood=JSON.stringify(gkState);
      gkCloudSetVer(cloudVer);
      gkCloudMarkPending(false);
      try{ gkRender(); }catch(e){}
    }
  }).catch(function(){ gkCloudStat("wait"); });
}
function gkCloudResume(){
  if(typeof document!=="undefined" && document.visibilityState && document.visibilityState!=="visible") return;
  if(gkCloudPending()){ gkPush(); return; }
  if(gkState && gkState.open) return;
  if(!gkCanCloud()) return;
  gkCloudRpc("get_member_state",{p_slug:gkCloudSlug(),p_key:(typeof BL_KEY==="undefined"?null:BL_KEY)}).then(function(r){
    if(!r.ok) return;
    var vs=(r.data&&r.data.versions)||{};
    var st=((r.data&&r.data.state)||{})[GK_CLOUD_KIND];
    var v=vs[GK_CLOUD_KIND];
    gkCloudSeen=true;
    if(typeof v==="number" && v!==gkCloudVer && st){
      gkCloudSetVer(v);
      gkHydrate(st);
      gkCacheLocal();
      gkLastGood=JSON.stringify(gkState);
      try{ gkRender(); }catch(e){}
    }
  }).catch(function(){});
}
try{
  document.addEventListener("visibilitychange", function(){ if(document.visibilityState==="visible") gkCloudResume(); });
  window.addEventListener("online", gkCloudResume);
  window.addEventListener("pageshow", function(e){ if(e.persisted) gkCloudResume(); });
}catch(e){}
try{ gkCloudBoot(); }catch(e){}

