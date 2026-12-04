/* BioLinked dose slider for the schedule's Add compound form and existing-compound editor.
   The slider moves in syringe UNITS on drawable marks (1u on a 1 mL syringe, 0.5u on 0.3 / 0.5 mL),
   and the dose shown is always the dose those units really deliver, so units and dose agree.
     units = dose / (vial amount / recon mL) * 100        (U-100 syringe, 1 unit = 0.01 mL)
   Roll out to another page: load this file before its schedule-editor.js, then call
   BLDoseSlider.mount(host,draft) after a form renders, BLDoseSlider.onField(host,draft,key) from its
   input handler, BLDoseSlider.normalize(host,draft) and BLDoseSlider.problem(host,draft) before saving.
   Nothing runs unless a page calls those functions. */
(function(){
 'use strict';
 var SCALE={g:1000,mg:1,mcg:0.001};
 var RECON_MAX=30, RECON_MIN=0.1;               /* mL: BAC bottles top out at 30 mL */
 var SYR={30:'0.3 mL',50:'0.5 mL',100:'1 mL'};
 var reg=new WeakMap();                         /* host element -> its draft */
 var uid=0;
 function num(v){var n=Number(String(v==null?'':v).replace(/,/g,'').trim());return isFinite(n)?n:NaN;}
 function fmt(x){if(!isFinite(x))return '';return String(Number(Number(x).toPrecision(3)));}
 function fmt4(x){return Number(Number(x).toPrecision(4));}
 function unitLabel(u){u=String(u||'').toLowerCase();return u==='iu'?'IU':u;}
 function plural(u,w){return fmt(u)+' '+w+(Number(u)===1?'':'s');}
 function hostOf(el){return el&&el.closest&&el.closest('[data-pe-id],#pe-add-host');}
 function block(host){return host.querySelector('.dsl');}
 /* A plain number in the recon field means mL ("2" = 2 mL). */
 function reconMl(txt){var m=String(txt==null?'':txt).match(/^\s*(\d*\.?\d+)\s*(?:m[lL]\b|(?![a-zA-Z]))/);return m?Number(m[1]):NaN;}
 function isOral(d){var u=String(d.unit||'').toLowerCase();return u==='tab'||u==='cap'||/\b(tab|tabs|tablet|tablets|cap|caps|capsule|capsules)\b/i.test(String(d.vial||''));}
 function injectable(d){var u=String(d.unit||'').toLowerCase();return !isOral(d)&&(u==='mg'||u==='mcg'||u==='g'||u==='iu');}
 function parseUnits(v){var n=num(String(v==null?'':v).replace(/[~u]/gi,''));return n>0?n:NaN;}
 function mL(u){return (u/100).toFixed(3).replace(/0$/,'');}
 function sy(d){return d.syringe===30||d.syringe===50?d.syringe:100;}
 function markOf(d){return sy(d)===100?(d.halfMarks?0.5:1):0.5;}   /* drawable mark spacing, in units */
 function snap(u,mark){return Math.round(u/mark+1e-9)*mark;}
 function altDose(dose,du){
  if(du==='mg'&&dose<1)return ' ('+fmt(dose*1000)+' mcg)';
  if(du==='mcg'&&dose>=1000)return ' ('+fmt(dose/1000)+' mg)';
  return '';
 }
 function doseText(dose,du){return fmt(dose)+' '+unitLabel(du)+altDose(dose,du);}
 function concStr(conc,vu){var t=fmt(conc)+' '+unitLabel(vu)+'/mL';if(vu==='mg'&&conc<1)t+=' ('+fmt(conc*1000)+' mcg/mL)';return t;}

 /* dose delivered by one syringe unit, in the dose unit; or {why} when the slider cannot work */
 function calc(d){
  var du=String(d.unit||'').toLowerCase();
  if(!SCALE[du]&&du!=='iu')return {why:'form'};
  var vialTxt=String(d.vial||'');
  var bareV=vialTxt.match(/^\s*(\d+(?:\.\d+)?)\s*$/);if(bareV)vialTxt=bareV[1]+(du==='iu'?' iu':' mg'); /* a bare vial number takes the dose's unit */
  if(/\b(tab|tabs|tablet|tablets|cap|caps|capsule|capsules)\b/i.test(vialTxt))return {why:'form'};
  var vu,conc,vialDesc,concTxt='',reconTxt='',m=vialTxt.match(/^\s*(\d+(?:\.\d+)?)\s*(mg|mcg|iu)\s*\/\s*m[lL]/i);
  if(m){conc=Number(m[1]);vu=m[2].toLowerCase();vialDesc=fmt(conc)+' '+unitLabel(vu)+'/mL';concTxt=concStr(conc,vu);}
  else{
   m=vialTxt.match(/^\s*(\d+(?:\.\d+)?)\s*(mg|mcg|iu)\b(?!\s*\/)/i);
   var rv=reconMl(d.recon);
   if(!m||!(Number(m[1])>0))return {why:'vial'};
   if(!(rv>0))return {why:'recon'};
   if(rv<RECON_MIN||rv>RECON_MAX)return {why:'reconrange'};
   conc=Number(m[1])/rv;vu=m[2].toLowerCase();
   vialDesc=fmt(Number(m[1]))+' '+unitLabel(vu)+' vial + '+fmt(rv)+' mL';
   concTxt=vialDesc+' = '+concStr(conc,vu);
  }
  if(!(conc>0))return {why:'vial'};
  var per=conc/100;
  if(vu==='iu'||du==='iu'){if(vu!==du)return {why:'iu'};}
  else per=per*SCALE[vu]/SCALE[du];
  return {per:per,du:du,conc:concTxt,vialDesc:vialDesc};
 }
 function guideInUnit(d,du){
  var g=num(d.guideDose);if(!(g>0))return NaN;
  var gu=String(d.guideUnit||du).toLowerCase();
  if(gu===du)return g;
  if(SCALE[gu]&&SCALE[du])return g*SCALE[gu]/SCALE[du];
  return NaN;
 }

 /* One plain message for the first bad dose / units / mL entry, or ''. */
 function problem(host,d,lenient){
  var doseIn=host&&host.querySelector('[data-pe-field="dose"]');
  if(doseIn&&doseIn.validity&&doseIn.validity.badInput)return 'Dose can only be a number, with no letters.';
  var dose=String(d.dose==null?'':d.dose).trim();
  if(dose===''||!isFinite(Number(dose)))return dose===''?'Enter a dose greater than 0.':'Dose can only be a number, with no letters.';
  if(!(Number(dose)>0))return 'Dose must be greater than 0 (no zero or negative).';
  if(injectable(d)&&String(d.draw||'').trim()!==''&&String(d.draw).trim()!=='\u2014'){
   var du=String(d.draw).trim();
   if(!/^~?\s*\d+(\.\d+)?\s*u?$/i.test(du))return /^-/.test(du)?'Syringe units must be greater than 0 (no negatives).':'Syringe units can only be a number like 20 or 20u, with no letters.';
   if(!(parseUnits(du)>0))return 'Syringe units must be greater than 0.';
   if(!lenient&&parseUnits(du)>100)return 'Syringe units cannot be more than 100 (a full 1 mL syringe). Check your dose, dose unit and reconstitution.';
  }
  var r=String(d.recon==null?'':d.recon).trim();
  if(r!==''){
   var orig=String(d.reconOrig==null?'':d.reconOrig).trim();
   if(/^-/.test(r))return 'Reconstitution must be greater than 0 mL (no negatives).';
   var rv=reconMl(r);
   if(isFinite(rv)){
    if(!(rv>0))return 'Reconstitution must be greater than 0 mL.';
    if(rv>RECON_MAX)return 'Reconstitution can be at most '+RECON_MAX+' mL. Check the number.';
    if(rv<RECON_MIN)return 'Reconstitution must be at least '+RECON_MIN+' mL.';
   }else if(r!==orig){
    return 'Reconstitution must be a number of mL, like 2 or 2 mL (no letters).';
   }
  }
  return '';
 }

 function mount(host,d){
  if(!host||!d)return;
  var old=block(host);if(old)old.parentNode.removeChild(old);
  var oldE=host.querySelector('.dsl-help,.dsl-err');while(oldE){oldE.parentNode.removeChild(oldE);oldE=host.querySelector('.dsl-help,.dsl-err');}
  var grid=host.querySelector('.pe-grid');if(!grid)return;
  if(d.reconOrig===undefined)d.reconOrig=d.recon;
  d.syringe=sy(d);
  /* Reconstitution sits above the dose fields so the slider can use it */
  var rin=host.querySelector('[data-pe-field="recon"]'),rl=rin&&rin.closest('label');
  if(rl&&grid.parentNode===rl.parentNode)grid.parentNode.insertBefore(rl,grid);
  var help=document.createElement('p');help.className='dsl-help';
  var err=document.createElement('p');err.className='dsl-err';err.setAttribute('role','alert');err.hidden=true;
  grid.parentNode.insertBefore(help,grid.nextSibling);
  grid.parentNode.insertBefore(err,help.nextSibling);
  var el=document.createElement('div');el.className='dsl';
  el.innerHTML='<div class="dsl-top"><span class="dsl-lab">Dose slider</span><span class="dsl-val" aria-hidden="true"></span></div>'+
   '<input class="dsl-range" type="range" min="0" max="1" step="1" value="0" aria-label="Dose, in syringe units">'+
   '<div class="dsl-ends"><span class="dsl-min"></span><span class="dsl-max"></span></div>'+
   '<p class="dsl-draw" aria-live="polite"></p>'+
   '<p class="dsl-conc"></p>'+
   '<p class="dsl-info" hidden></p>'+
   '<p class="dsl-warn" role="alert" hidden></p>'+
   '<div class="dsl-sy" role="group" aria-label="Syringe size"><span>Syringe</span>'+[30,50,100].map(function(x){return '<button type="button" data-dsl-sy="'+x+'" aria-pressed="'+(x===sy(d))+'">'+SYR[x]+'</button>';}).join('')+'</div>'+
   '<p class="dsl-note" hidden></p>';
  err.parentNode.insertBefore(el,err.nextSibling);
  reg.set(host,d);
  d.pdU=String(d.unit||'').toLowerCase();
  refresh(host,d,'init');
 }

 var MESSAGES={form:'Tablets and capsules are counted, not drawn: type how many to take. The slider is for vials you mix.',
  recon:'Enter the reconstitution volume above (for example 2 mL) to turn on the slider.',
  reconrange:'Reconstitution must be between '+RECON_MIN+' and '+RECON_MAX+' mL to use the slider. Check the number above.',
  iu:'IU doses need a vial listed in IU. Use the unit that matches your vial to turn on the slider.'};

 /* source: init | slider | dose | dosecommit | draw | drawcommit | recon | unit | vial | syringe */
 function refresh(host,d,source){
  var el=block(host);if(!el)return;
  reg.set(host,d);
  var q=function(s){return el.querySelector(s);};
  var range=q('.dsl-range'),note=q('.dsl-note'),val=q('.dsl-val'),mn=q('.dsl-min'),mx=q('.dsl-max'),
      drawLn=q('.dsl-draw'),concLn=q('.dsl-conc'),info=q('.dsl-info'),warn=q('.dsl-warn'),syb=q('.dsl-sy');
  var err=host.querySelector('.dsl-err'),help=host.querySelector('.dsl-help');
  var doseIn=host.querySelector('[data-pe-field="dose"]'),drawIn=host.querySelector('[data-pe-field="draw"]');
  var dlab=drawIn&&drawIn.closest('label'),dspan=dlab&&dlab.querySelector('span');
  var oral=isOral(d),c=calc(d);
  if(dspan)dspan.textContent=oral?'Tablets':'Syringe units';
  if(help)help.textContent=oral?'How many tablets to take each time.':'1 unit = 0.01 mL on a U-100 insulin syringe. Type 30 and it becomes 30u.';
  if(drawIn)drawIn.placeholder=oral?'e.g. 1':'e.g. 20u';
  warn.hidden=true;info.hidden=true;info.textContent='';
  /* inline validation: letters, zero, negatives, absurd mL */
  var pm=problem(host,d,source!=='draw'&&source!=='drawcommit');
  if(source==='init'&&pm&&!String(d.dose==null?'':d.dose).trim())pm=''; /* a blank new form is not an error yet */
  err.textContent=pm;err.hidden=!pm;
  if(doseIn)doseIn.setAttribute('aria-invalid',String(!!pm&&/^Dose/.test(pm)));
  if(c.why||pm){
   var msg=pm?'Fix the entry above to use the slider.':(c.why==='vial'?(host.hasAttribute('data-pe-id')?'No vial strength is saved for this entry, so there is no slider. Type your dose and syringe units, or add it again from the master list.':'Enter the vial strength (for example 10 mg) to turn on the slider.'):MESSAGES[c.why]);
   el.classList.add('dsl-off');el.classList.toggle('dsl-hide',c.why==='form');
   range.disabled=true;drawLn.textContent='';concLn.textContent='';val.textContent='';mn.textContent='';mx.textContent='';syb.hidden=true;
   /* never leave units from an earlier recon/vial on screen: they would be wrong */
   if(!pm&&(source==='dose'||source==='recon'||source==='unit'||source==='vial')&&injectable(d)&&String(d.draw||'').trim()&&String(d.draw).trim()!=='\u2014'){d.draw='';if(drawIn)drawIn.value='';}
   note.textContent=msg;note.hidden=false;d.pdU=String(d.unit||'').toLowerCase();return;
  }
  el.classList.remove('dsl-off','dsl-hide');range.disabled=false;note.hidden=true;syb.hidden=false;
  var cap=sy(d);
  syb.querySelectorAll('[data-dsl-sy]').forEach(function(b){b.setAttribute('aria-pressed',String(Number(b.getAttribute('data-dsl-sy'))===cap));});

  /* dose-unit switch between mass units keeps the same amount (1 mg -> 1000 mcg) and says so */
  if(source!=='unit'&&source!=='slider'&&source!=='syringe')d.unitNote='';   /* the rescale note stays until the member moves on (select fires input and change) */
  if(source==='unit'){
   var pu=d.pdU,nu=String(d.unit||'').toLowerCase(),dv=num(d.dose);
   if(pu&&pu!==nu&&SCALE[pu]&&SCALE[nu]&&dv>0){
    var conv=fmt4(dv*SCALE[pu]/SCALE[nu]);
    d.dose=conv;if(doseIn)doseIn.value=conv;
    d.unitNote='Dose unit changed from '+pu+' to '+nu+'. Your dose was converted ('+fmt(dv)+' '+pu+' = '+fmt(conv)+' '+nu+') and the slider rescaled.';
   }
  }
  d.pdU=String(d.unit||'').toLowerCase();

  if(source==='slider'||source==='dose'||source==='dosecommit'||source==='recon'||source==='unit'||source==='vial')d.halfMarks=false;   /* half-unit marks only survive for a saved / Master draw that needs them */
  var per=c.per,dose=num(d.dose),units=NaN,mark=markOf(d);
  var exact=dose>0?dose/per:NaN;
  var typed=parseUnits(d.draw);
  if(source==='init'||source==='syringe'||source==='unit'){
   /* the saved / Master draw stays when it agrees with the dose within half a unit */
   if(typed>0&&exact>0&&Math.abs(typed-exact)<=0.5&&source==='init')units=typed;
   else if(typed>0&&source==='syringe'&&Math.abs(typed-exact)<=0.5)units=typed;
   else units=exact>0?snap(exact,mark):NaN;
   if(source==='init'&&units>0&&sy(d)===100&&Math.abs(units*2-Math.round(units*2))<1e-9&&Math.abs(units-Math.round(units))>1e-9)d.halfMarks=true;
   mark=markOf(d);
  }else if(source==='slider'){units=num(range.value);}
  else if(source==='draw'){units=typed;}                      /* exactly what was typed, until they leave the box */
  else if(source==='drawcommit'){units=typed>0?snap(typed,mark):NaN;}
  else{units=exact>0?snap(exact,mark):NaN;}                   /* dose / recon / unit / vial typing */
  if(units>0){
   /* units shown in the draw box always match the line below; dose follows the units */
   if(source==='slider'||source==='drawcommit'||source==='dosecommit'||source==='recon'||source==='dose'||source==='unit'||source==='vial'||(source==='init'&&!String(d.draw||'').trim())){
    d.draw=fmt(units)+'u';if(drawIn&&(source!=='draw'))drawIn.value=d.draw;
   }
   if(source==='slider'||source==='draw'||source==='drawcommit'||source==='dosecommit'){
    d.dose=fmt4(units*per);if(doseIn&&source!=='dose')doseIn.value=String(d.dose);
   }
  }
  var delivered=units>0?units*per:NaN;

  /* range: one drawable mark up to 4x the Master guide dose (8x for titrating compounds), never past one 1 mL syringe */
  var gu=guideInUnit(d,c.du),refU=gu>0?gu/per:(units>0?units:20);
  var mult=/titrat/i.test(String(d.guideText||''))?8:4;
  var hi=Math.min(100,Math.max(refU*mult,units>0?units:0,10*mark,20));
  hi=Math.max(mark*2,Math.ceil(hi/mark-1e-9)*mark);hi=Math.min(hi,Math.floor(100/mark)*mark);
  var P=function(x){return String(Number(Number(x).toPrecision(10)));};
  range.min=P(mark);range.max=P(hi);range.step=P(mark);
  var shown=units>0?Math.min(Math.max(units,mark),hi):mark;
  range.value=P(shown);
  el.style.setProperty('--dsl-pct',(hi>mark?((shown-mark)/(hi-mark))*100:0)+'%');
  mn.textContent=plural(mark,'unit')+' = '+doseText(mark*per,c.du);
  mx.textContent=plural(hi,'unit')+' = '+doseText(hi*per,c.du);
  concLn.textContent=c.conc;
  if(units>0){
   val.textContent=doseText(delivered,c.du);
   drawLn.textContent='Draw '+plural(units,'unit')+' ('+mL(units)+' mL) on a '+SYR[cap]+' syringe';
   concLn.textContent=doseText(delivered,c.du)+' = '+plural(units,'unit')+' \u00b7 '+c.conc;
   var asked=dose;
   if(asked>0&&Math.abs(delivered-asked)/asked>0.01&&source!=='drawcommit'&&source!=='slider'){
    var fine=(sy(d)===100&&!d.halfMarks)?' A 0.3 mL syringe has half-unit marks for a closer match.':'';
    info.textContent='Closest drawable amount: '+plural(units,'unit')+' delivers '+doseText(delivered,c.du)+' (you entered '+doseText(asked,c.du)+').'+fine;info.hidden=false;
   }
   if(source==='init'&&d.halfMarks&&sy(d)===100){info.textContent='This dose is '+plural(units,'unit')+', a half-unit mark. A 1 mL syringe usually has whole-unit marks; a 0.3 mL syringe shows half units.';info.hidden=false;}
   if(source==='draw'&&units>0&&Math.abs(snap(units,mark)-units)>1e-9){info.textContent='That is between marks on this syringe. The closest mark is '+plural(snap(units,mark),'unit')+' (it tidies up when you leave the box).';info.hidden=false;}
   /* an old saved draw that no longer matches the dose */
   if(source==='init'&&typed>0&&Math.abs(typed-exact)>0.5){warn.textContent='The saved draw ('+fmt(typed)+'u) did not match this dose on this vial, so it was recalculated to '+fmt(units)+'u. Check it, then save.';warn.hidden=false;d.draw=fmt(units)+'u';if(drawIn)drawIn.value=d.draw;}
   if(units>cap+0.001){
    warn.textContent=units>100.001
     ?'Over capacity: '+plural(units,'unit')+' is more than any single syringe holds (a full 1 mL syringe is 100 units). Check your dose, dose unit and reconstitution.'
     :'Over capacity: '+plural(units,'unit')+' ('+mL(units)+' mL) is more than the '+cap+' units a '+SYR[cap]+' syringe holds. Choose a larger syringe or split the draw.';
    warn.hidden=false;
   }
  }else{val.textContent='';drawLn.textContent='Move the slider or type a dose to see how many units to pull.';concLn.textContent=c.conc;}
  if(d.unitNote){info.textContent=d.unitNote;info.hidden=false;}
  range.setAttribute('aria-valuetext',drawLn.textContent);
 }

 /* Called by the form for every typed field. Returns true when handled. */
 function onField(host,d,key){
  if(!block(host))return false;
  if(key==='draw'){refresh(host,d,'draw');return true;}
  if(key==='dose'||key==='unit'||key==='recon'||key==='vial'){refresh(host,d,key);return true;}
  return false;
 }
 /* Tidy before validating or saving: "2" -> "2 mL", "30" -> "30u", dose snapped to what the drawn units deliver. */
 function normalize(host,d){
  var changed=false,ri=host&&host.querySelector('[data-pe-field="recon"]');
  var rm=String(d.recon==null?'':d.recon).match(/^\s*(\d*\.?\d+)\s*$/);
  if(rm&&Number(rm[1])>0){d.recon=fmt(Number(rm[1]))+' mL';if(ri)ri.value=d.recon;changed=true;}
  if(!injectable(d))return changed;
  var di=host&&host.querySelector('[data-pe-field="draw"]'),oi=host&&host.querySelector('[data-pe-field="dose"]');
  var m=String(d.draw==null?'':d.draw).match(/^\s*~?\s*(\d+(?:\.\d+)?)\s*u?\s*$/i);
  var c=calc(d);
  if(!c.why&&!problem(host,d,true)&&num(d.dose)>0){
   var mark=markOf(d),typed=m?Number(m[1]):NaN;
   var units=typed>0?typed:snap(num(d.dose)/c.per,mark);
   /* the draw already agrees with the dose (Master / saved values): leave it. Otherwise land on a drawable mark. */
   if(!(typed>0&&Math.abs(typed-num(d.dose)/c.per)<=0.5&&Math.abs(snap(typed,mark)-typed)<1e-9))units=snap(units,mark);
   if(units>0){
    var v=fmt(units)+'u';
    if(v!==d.draw){d.draw=v;if(di)di.value=v;changed=true;}
    var nd=fmt4(units*c.per);
    if(Math.abs(nd-num(d.dose))/nd>0.0005){d.dose=nd;if(oi)oi.value=String(nd);changed=true;}
   }
   return changed;
  }
  if(!m)return changed;
  var v2=fmt(Number(m[1]))+'u';if(v2===d.draw)return changed;
  d.draw=v2;if(di)di.value=v2;return true;
 }
 /* After a protocol reset: fill a blank draw from the dose when the vial and recon allow it. */
 function settle(host,d){
  var c=calc(d);if(c.why||!(num(d.dose)>0))return;
  var drawIn=host.querySelector('[data-pe-field="draw"]');
  var typed=parseUnits(d.draw),exact=num(d.dose)/c.per;
  if(!(typed>0)||Math.abs(typed-exact)>0.5){d.draw=fmt(snap(exact,markOf(d)))+'u';if(drawIn)drawIn.value=d.draw;}
 }

 /* big, long-lasting message (the page's own toast is small and fades in 2 seconds) */
 function toast(msg,ms){
  var t=document.getElementById('dsl-toast');
  if(!t){t=document.createElement('div');t.id='dsl-toast';t.setAttribute('role','status');t.setAttribute('aria-live','polite');document.body.appendChild(t);}
  t.textContent=msg;t.className='on';clearTimeout(toast._t);
  toast._t=setTimeout(function(){t.className='';},ms||7000);
 }

 function onRange(e){
  var t=e.target;if(!t||!t.classList||!t.classList.contains('dsl-range'))return;
  var host=hostOf(t),d=host&&reg.get(host);if(d)refresh(host,d,'slider');
 }
 document.addEventListener('input',onRange);
 document.addEventListener('change',onRange); /* iOS Safari fires change at the end of a drag */
 document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-dsl-sy]');if(!b)return;
  var host=hostOf(b),d=host&&reg.get(host);if(!d)return;
  d.syringe=Number(b.getAttribute('data-dsl-sy'));refresh(host,d,'syringe');
 });
 document.addEventListener('focusin',function(e){var t=e.target;if(t&&t.getAttribute&&/^(dose|draw)$/.test(t.getAttribute('data-pe-field')||''))t.setAttribute('data-dsl-fv',t.value);});
 document.addEventListener('focusout',function(e){
  var t=e.target,k=t&&t.getAttribute&&t.getAttribute('data-pe-field');
  if(k!=='draw'&&k!=='recon'&&k!=='dose')return;
  var host=hostOf(t),d=host&&reg.get(host);if(!d||!block(host))return;
  if(k==='recon'){if(normalize(host,d))refresh(host,d,'recon');return;}
  if(problem(host,d,k!=="draw"))return;
  if(t.getAttribute('data-dsl-fv')===t.value)return;   /* tapped in and out without a change: leave the dose where it is */
  refresh(host,d,k==='draw'?'drawcommit':'dosecommit');
 });
 var css=document.createElement('style');
 css.textContent=
 ':is(#pe-add-host,.pe-panel) .pe-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}:is(#pe-add-host,.pe-panel) .pe-grid>.pe-field:last-child{grid-column:auto}:is(#pe-add-host,.pe-panel) .pe-field{margin-bottom:10px}'+
 ':is(#pe-add-host,.pe-panel) .pe-field>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px;color:var(--ink2,#333)}'+
 'html:root body .pe-reset{display:block;width:100%;min-height:48px;margin:10px 0 0;padding:10px 12px;border:1px solid var(--line,#d9d4c7);border-radius:9px;background:var(--card,#fff);color:var(--ink,#111);font:700 14px/1.4 var(--sans,Montserrat,Arial,sans-serif);cursor:pointer}'+
 '.pe-panel>details.pe-about{padding:10px 12px;background:var(--card,#fff);border:1px solid var(--line,#d9d4c7);border-radius:9px;margin-bottom:10px}'+
 '#s-pe-add h1.scrn{position:absolute!important;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}'+
 '#pe-add-host .pe-about{margin-bottom:10px;padding:10px 12px!important}#pe-add-host .pe-add-mode{margin-bottom:10px}'+
 '.dsl{margin:2px 0 14px;padding:14px 12px 12px;border:1px solid var(--line,#d9d4c7);border-radius:10px;background:var(--card,#fff)}'+
 '.dsl-hide .dsl-range,.dsl-hide .dsl-top,.dsl-hide .dsl-ends{display:none}.dsl-hide{background:transparent;border-style:dashed}'+
 '.dsl-top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px}'+
 '.dsl-lab{font:700 12px/1.4 var(--sans,Montserrat,Arial,sans-serif);letter-spacing:.04em;text-transform:uppercase;color:var(--ink2,#333)}'+
 '.dsl-val{font:700 20px/1.2 var(--sans,Montserrat,Arial,sans-serif);color:var(--ink,#111)}'+
 '.dsl-range{-webkit-appearance:none;appearance:none;display:block;width:100%;height:44px;margin:0;padding:0;background:transparent;touch-action:pan-y;cursor:pointer}'+
 '.dsl-range:focus{outline:none}.dsl-range:focus-visible{outline:2px solid var(--gold,#b89a4a);outline-offset:2px;border-radius:22px}'+
 '.dsl-range::-webkit-slider-runnable-track{height:10px;border-radius:5px;background:linear-gradient(to right,var(--gold,#b89a4a) 0,var(--gold,#b89a4a) var(--dsl-pct,0%),var(--line,#d9d4c7) var(--dsl-pct,0%),var(--line,#d9d4c7) 100%)}'+
 '.dsl-range::-moz-range-track{height:10px;border-radius:5px;background:var(--line,#d9d4c7)}'+
 '.dsl-range::-moz-range-progress{height:10px;border-radius:5px;background:var(--gold,#b89a4a)}'+
 '.dsl-range::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:34px;height:34px;margin-top:-12px;border-radius:50%;background:var(--gold,#b89a4a);border:3px solid #111;box-shadow:0 1px 4px rgba(0,0,0,.35)}'+
 '.dsl-range::-moz-range-thumb{width:28px;height:28px;border-radius:50%;background:var(--gold,#b89a4a);border:3px solid #111;box-shadow:0 1px 4px rgba(0,0,0,.35)}'+
 '.dsl-range:disabled{cursor:not-allowed;opacity:.45}'+
 '.dsl-ends{display:flex;justify-content:space-between;gap:8px;font:600 12px/1.4 var(--sans,Montserrat,Arial,sans-serif);color:var(--ink2,#333)}'+
 '.dsl-draw{margin:10px 0 0;padding:12px;border-radius:9px;background:#111;color:#fff;font:700 20px/1.35 var(--sans,Montserrat,Arial,sans-serif)}.dsl-draw:empty,.dsl-conc:empty{display:none}'+
 '.dsl-conc{margin:8px 0 0;font:500 13px/1.5 var(--sans,Montserrat,Arial,sans-serif);color:var(--ink2,#333)}'+
 '.dsl-info{margin:8px 0 0;padding:9px 10px;border-radius:8px;background:var(--gold-soft,#f4ecd6);color:var(--ink,#111);font:600 13px/1.5 var(--sans,Montserrat,Arial,sans-serif)}.dsl-info[hidden]{display:none}'+
 '.dsl-warn,.dsl-err{margin:8px 0 0;padding:10px;border:1px solid var(--warn,#a11d1d);border-radius:8px;background:var(--warn-soft,#fbeaea);color:var(--warn,#8a1111);font:700 14px/1.45 var(--sans,Montserrat,Arial,sans-serif)}.dsl-warn[hidden],.dsl-err[hidden]{display:none}'+
 '.dsl-sy{display:flex;align-items:center;gap:8px;margin:14px 0 0;font:700 12px/1.4 var(--sans,Montserrat,Arial,sans-serif);letter-spacing:.04em;text-transform:uppercase;color:var(--ink2,#333)}.dsl-sy[hidden]{display:none}'+
 '.dsl-sy button{flex:1;min-height:44px;padding:6px 8px;border:1px solid var(--ink2,#333);border-radius:9px;background:var(--card,#fff);color:var(--ink,#111);font:700 14px/1.2 var(--sans,Montserrat,Arial,sans-serif);cursor:pointer}'+
 '.dsl-sy button[aria-pressed=true]{background:#111;color:#fff;border-color:var(--gold,#b89a4a)}'+
 '.dsl-help{display:block;margin:-2px 0 10px;font:500 13px/1.45 var(--sans,Montserrat,Arial,sans-serif);color:var(--ink2,#333);text-transform:none;letter-spacing:0}'+
 '.pe-more{margin-top:6px}.pe-more summary{cursor:pointer;min-height:36px;display:flex;align-items:center;font:700 13px/1.4 var(--sans,Montserrat,Arial,sans-serif);color:var(--ink,#111);text-decoration:underline}.pe-more p{margin:6px 0 0}'+
 '.pe-guide{font:600 14px/1.5 var(--sans,Montserrat,Arial,sans-serif)}'+
 '.dsl-note{margin:8px 0 0;font:500 13px/1.5 var(--sans,Montserrat,Arial,sans-serif);color:var(--ink2,#333)}.dsl-note[hidden]{display:none}'+
 '.pe-daynote{margin:0 0 8px;padding:9px 10px;border-left:4px solid var(--gold,#b89a4a);border-radius:6px;background:var(--gold-soft,#f4ecd6);color:var(--ink,#111);font:600 13px/1.5 var(--sans,Montserrat,Arial,sans-serif)}'+
 '#dsl-toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translate(-50%,20px);max-width:min(92vw,520px);padding:16px 18px;border:2px solid var(--gold,#b89a4a);border-radius:12px;background:#111;color:#fff;font:700 17px/1.4 var(--sans,Montserrat,Arial,sans-serif);text-align:center;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;z-index:100000}#dsl-toast.on{opacity:1;transform:translate(-50%,0)}'+
 '@media(max-width:480px){.dsl-range{height:52px}.dsl-range::-webkit-slider-thumb{width:40px;height:40px;margin-top:-15px}.dsl-range::-moz-range-thumb{width:34px;height:34px}}';
 document.head.appendChild(css);
 window.BLDoseSlider={reconMl:reconMl,mount:mount,refresh:refresh,onField:onField,calc:calc,normalize:normalize,problem:problem,settle:settle,toast:toast};
})();
