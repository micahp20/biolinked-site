/* BioLinked dose slider for the schedule's Add compound form and existing-compound editor.
   Looks and feels like the dosage calculator's syringe bar (same barrel, gold plunger, ticks).
   Always a 1 mL U-100 syringe: 1 unit = 0.01 mL, marks every 1 unit, max 100 units.
     units = dose / (vial amount / recon mL) * 100
   The dose shown is always the dose those units really deliver, so units and dose agree.
   Doses per vial uses the calculator formula: floor(vial / dose), in the same unit.
   Roll out to another page: load this file before its schedule-editor.js, then call
   BLDoseSlider.mount(host,draft) after a form renders, BLDoseSlider.onField(host,draft,key) from its
   input handler, BLDoseSlider.normalize(host,draft) and BLDoseSlider.problem(host,draft) before saving.
   Nothing runs unless a page calls those functions. */
(function(){
 'use strict';
 var SCALE={g:1000,mg:1,mcg:0.001};
 var RECON_MAX=30, RECON_MIN=0.1;               /* mL: BAC bottles top out at 30 mL */
 var X0=6, X1=294, TOP=16, H=34, MAXU=100;      /* same barrel geometry as the calculator */
 var MARK=1;                                    /* 1 mL U-100: whole-unit marks only */
 var reg=new WeakMap();                         /* host element -> its draft */
 var uid=0;
 var drag=null;
 function num(v){var n=Number(String(v==null?'':v).replace(/,/g,'').trim());return isFinite(n)?n:NaN;}
 function fmt(x){if(!isFinite(x))return '';return String(Number(Number(x).toPrecision(3)));}
 function fmt4(x){return Number(Number(x).toPrecision(4));}
 function unitLabel(u){u=String(u||'').toLowerCase();return u==='iu'?'IU':u;}
 function plural(u,w){return fmt(u)+' '+w+(Number(u)===1?'':'s');}
 function hostOf(el){return el&&el.closest&&el.closest('[data-pe-id],#pe-add-host');}
 function block(host){return host.querySelector('.dsl');}
 function reconMl(txt){var t=String(txt==null?'':txt),m=t.match(/^\s*(\d*\.?\d+)(?![\d.])\s*(?:m[lL]\b|$|(?=[^a-zA-Z\s]))/);if(m)return Number(m[1]);
  m=t.match(/(?:^|[^\d.])(\d*\.?\d+)\s*m[lL]\b(?!\s*\/)/);return m?Number(m[1]):NaN;}
 /* other vial strengths the page itself states: the name total (5 mg + 5 mg, 30 mg) or the concentration in the recon note */
 function altVials(d){var out=[],n=String(d.name||'').replace(/,/g,''),r=String(d.recon||''),m;
  m=n.match(/(\d+(?:\.\d+)?)\s*(?:mg)?\s*(?:\+|\/)\s*(\d+(?:\.\d+)?)\s*mg\b/i);if(m)out.push(fmt(Number(m[1])+Number(m[2]))+' mg');
  var all=n.match(/(\d+(?:\.\d+)?)\s*(mg|iu)\b(?!\s*\/)/gi);if(all)out.push(all[all.length-1]);
  m=r.match(/(\d*\.?\d+)\s*(mg|iu)\s*\/\s*m[lL]/i);var rv=reconMl(r);if(m&&rv>0)out.push(fmt(Number(m[1])*rv)+' '+m[2]);
  return out;}
 function isOral(d){var u=String(d.unit||'').toLowerCase();return u==='tab'||u==='cap'||/\b(tab|tabs|tablet|tablets|cap|caps|capsule|capsules)\b/i.test(String(d.vial||''));}
 /* A stepped (ramp) draw such as "2 \u2192 10u" or "10 -> 60u": the dose changes week by week, so there is no single dose to slide. */
 function isRamp(v){return /^\s*~?\d+(?:\.\d+)?\s*u?\s*(?:\u2192|->|\u2013|\u2014|\bto\b)\s*~?\d+(?:\.\d+)?\s*u?\s*$/i.test(String(v==null?'':v));}
 function injectable(d){var u=String(d.unit||'').toLowerCase();return !isOral(d)&&(u==='mg'||u==='mcg'||u==='g'||u==='iu');}
 /* Stored draws typed with a unit word ("11units", "11 units", "11 u", "11U") mean the same as "11u". Returns the clean "11u" form, or '' when the text is not a plain unit count. */
 function cleanDraw(v){var m=String(v==null?'':v).trim().match(/^(~?)\s*(\d+(?:\.\d+)?)\s*(?:u|units?)?\s*$/i);return m?m[1]+m[2]+'u':'';}
 function parseUnits(v){var c=cleanDraw(v),n=num((c||String(v==null?'':v)).replace(/[~u]/gi,''));return n>0?n:NaN;}
 function mL(u){return (u/100).toFixed(3).replace(/0$/,'');}
 function snap(u){return Math.round(u/MARK+1e-9)*MARK;}
 function altDose(dose,du){
  if(du==='mg'&&dose<1)return ' ('+fmt(dose*1000)+' mcg)';
  if(du==='mcg'&&dose>=1000)return ' ('+fmt(dose/1000)+' mg)';
  return '';
 }
 function doseText(dose,du){return fmt(dose)+' '+unitLabel(du)+altDose(dose,du);}
 function concStr(conc,vu){var t=fmt(conc)+' '+unitLabel(vu)+'/mL';if(vu==='mg'&&conc<1)t+=' ('+fmt(conc*1000)+' mcg/mL)';return t;}
 function toUnit(amt,from,to){
  from=String(from||'').toLowerCase();to=String(to||'').toLowerCase();
  if(from===to)return amt;
  if(SCALE[from]&&SCALE[to])return amt*SCALE[from]/SCALE[to];
  return NaN;
 }

 /* dose delivered by one syringe unit, in the dose unit; or {why} when the slider cannot work */
 function calc(d){
  var du=String(d.unit||'').toLowerCase();
  if(isRamp(d.draw))return {why:'ramp'};
  if(!SCALE[du]&&du!=='iu')return {why:'form'};
  var vialTxt=String(d.vialFix||d.vial||'');
  var bareV=vialTxt.match(/^\s*(\d+(?:\.\d+)?)\s*$/);if(bareV)vialTxt=bareV[1]+(du==='iu'?' iu':' mg');
  if(/\b(tab|tabs|tablet|tablets|cap|caps|capsule|capsules)\b/i.test(vialTxt))return {why:'form'};
  var vu,conc,vialDesc,concTxt='',vialAmt=NaN;
  if(/pre-?mix|premix|no recon|\boil\b|as supplied|\bn\/a\b/i.test(String(d.recon||''))||/\boil\b|pre-?mix/i.test(vialTxt))return {why:'oil'};
  var m=vialTxt.match(/^\s*(\d+(?:\.\d+)?)\s*(mg|mcg|iu)\s*\/\s*m[lL]/i);
  if(m){return {why:'oil'};
   conc=Number(m[1]);vu=m[2].toLowerCase();vialDesc=fmt(conc)+' '+unitLabel(vu)+'/mL';concTxt=concStr(conc,vu);
   var rest=vialTxt.slice(m[0].length),vol=rest.match(/(\d+(?:\.\d+)?)\s*m[lL]\b/i);
   if(vol){vialAmt=conc*Number(vol[1]);vialDesc=fmt(vialAmt)+' '+unitLabel(vu)+' ('+vialDesc+' \u00b7 '+fmt(Number(vol[1]))+' mL)';}
  }else{
   m=vialTxt.match(/^\s*(\d+(?:\.\d+)?)\s*(mg|mcg|iu)\b(?!\s*\/)/i);
   var rv=reconMl(d.recon);
   if(!m||!(Number(m[1])>0))return {why:'vial'};
   if(!(rv>0))return {why:'recon'};
   if(rv<RECON_MIN||rv>RECON_MAX)return {why:'reconrange'};
   conc=Number(m[1])/rv;vu=m[2].toLowerCase();vialAmt=Number(m[1]);
   vialDesc=fmt(vialAmt)+' '+unitLabel(vu)+' vial + '+fmt(rv)+' mL';
   concTxt=vialDesc+' = '+concStr(conc,vu);
  }
  if(!(conc>0))return {why:'vial'};
  var per=conc/100;
  if(vu==='iu'||du==='iu'){if(vu!==du)return {why:'iu'};}
  else per=per*SCALE[vu]/SCALE[du];
  return {per:per,du:du,vu:vu,conc:concTxt,vialDesc:vialDesc,vialAmt:vialAmt};
 }
 function dosesPerVial(c,dose){
  if(!c||!(c.vialAmt>0)||!(dose>0))return NaN;
  var vial=toUnit(c.vialAmt,c.vu,c.du);
  return vial>0?Math.floor(vial/dose):NaN;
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
   var du=cleanDraw(d.draw)||String(d.draw).trim();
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

 function tickHtml(){
  var step=10,minor=2,out='';
  for(var u=0;u<=MAXU;u+=minor){
   var x=X0+(X1-X0)*(u/MAXU);
   var major=(u%step===0),len=major?11:6;
   out+='<line class="pc-tick'+(major?' major':'')+'" x1="'+x.toFixed(2)+'" y1="'+TOP+'" x2="'+x.toFixed(2)+'" y2="'+(TOP+len)+'"/>';
   if(major) out+='<text class="pc-ticknum" x="'+x.toFixed(2)+'" y="'+(TOP+H+12)+'">'+u+'</text>';
  }
  return out;
 }
 function paintBar(el,units){
  var fill=el.querySelector('.pc-barrel-fill'),plunger=el.querySelector('.pc-plunger'),bar=el.querySelector('.pc-syr'),read=el.querySelector('.pc-syr-read');
  var shown=isFinite(units)&&units>0?Math.min(units,MAXU):0;
  var frac=shown/MAXU,w=(X1-X0)*frac,px=X0+w;
  if(fill)fill.setAttribute('width',Math.max(0,w).toFixed(2));
  if(plunger)plunger.setAttribute('x',(px-4).toFixed(2));
  if(bar){bar.setAttribute('aria-valuenow',String(Math.round(shown*10)/10));bar.setAttribute('aria-valuemax',String(MAXU));}
  if(read)read.textContent=(isFinite(units)&&units>0?fmt(units):'0')+' u';
 }

 function mount(host,d){
  if(!host||!d)return;
  var old=block(host);if(old)old.parentNode.removeChild(old);
  var oldE=host.querySelector('.dsl-help,.dsl-err');while(oldE){oldE.parentNode.removeChild(oldE);oldE=host.querySelector('.dsl-help,.dsl-err');}
  var grid=host.querySelector('.pe-grid');if(!grid)return;
  if(d.reconOrig===undefined)d.reconOrig=d.recon;
  if(d.draw!=null&&d.draw!=='\u2014'){var cd0=cleanDraw(d.draw);if(cd0&&cd0!==d.draw){d.draw=cd0;var di0=host.querySelector('[data-pe-field="draw"]');if(di0)di0.value=cd0;}}
  /* saved draw disagrees with the vial field? if the page's own name or recon note gives a vial strength that matches the saved draw, use that (nothing saved changes) */
  if(d.vialFix===undefined){d.vialFix='';try{var c0=calc(d),t0=parseUnits(d.draw),x0=num(d.dose);
   if(!c0.why&&injectable(d)&&t0>0&&x0>0&&Math.abs(t0-x0/c0.per)>0.5){var al=altVials(d);for(var k=0;k<al.length;k++){d.vialFix=al[k];var c1=calc(d);if(!c1.why&&Math.abs(t0-x0/c1.per)<=0.5)break;d.vialFix='';}}}catch(_){d.vialFix='';}}
  d.syringe=100;                                 /* always a 1 mL U-100; ignore any saved size */
  var rin=host.querySelector('[data-pe-field="recon"]'),rl=rin&&rin.closest('label');
  if(rl&&grid.parentNode===rl.parentNode)grid.parentNode.insertBefore(rl,grid);
  var help=document.createElement('p');help.className='dsl-help';
  var err=document.createElement('p');err.className='dsl-err';err.setAttribute('role','alert');err.hidden=true;
  grid.parentNode.insertBefore(help,grid.nextSibling);
  grid.parentNode.insertBefore(err,help.nextSibling);
  var id='dslGold-'+(++uid);
  var el=document.createElement('div');el.className='dsl';
  el.innerHTML=
   '<div class="pc-syr-head"><span class="pc-syr-title">Drag to set units</span><span class="pc-syr-read">0 u</span></div>'+
   '<div class="pc-syr" role="slider" tabindex="0" aria-label="Draw volume in units on a 1 mL syringe" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">'+
    '<svg viewBox="0 0 300 76" preserveAspectRatio="xMidYMid meet" aria-hidden="true">'+
     '<defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1">'+
      '<stop offset="0%" stop-color="#E2CE94"/><stop offset="55%" stop-color="#CFB87C"/><stop offset="100%" stop-color="#8a7840"/>'+
     '</linearGradient></defs>'+
     '<rect class="pc-barrel-bg" x="6" y="16" width="288" height="34" rx="5"/>'+
     '<rect class="pc-barrel-fill" x="6" y="16" width="0" height="34" rx="5" style="fill:url(#'+id+')"/>'+
     '<g class="dsl-ticks">'+tickHtml()+'</g>'+
     '<g><rect class="pc-plunger" x="2" y="8" width="8" height="50" rx="4"/></g>'+
    '</svg>'+
   '</div>'+
   '<div class="pc-hint">Drag the bar, or type a dose above &mdash; <b>they stay in sync</b>.</div>'+
   '<p class="dsl-draw" aria-live="polite"></p>'+
   '<p class="dsl-conc"></p>'+
   '<div class="pc-grid dsl-stats">'+
    '<div class="pc-stat"><div class="pc-stat-l">Doses Per Vial <span class="info-tip" tabindex="0">?<span class="info-tip-text">Vial size divided by your dose, rounded down. Drug-limited only &mdash; it does not account for the shelf clock once mixed.</span></span></div><div class="pc-stat-v dsl-doses">&mdash;</div></div>'+
   '</div>'+
   '<p class="dsl-info" hidden></p>'+
   '<p class="dsl-warn" role="alert" hidden></p>'+
   '<p class="dsl-note" hidden></p>';
  err.parentNode.insertBefore(el,err.nextSibling);
  reg.set(host,d);
  d.pdU=String(d.unit||'').toLowerCase();
  refresh(host,d,'init');
 }

 var MESSAGES={ramp:'Your dose steps up over the weeks, so there is no single dose to slide. Your step-up plan is not changed here. You can still change your days and timing.',oil:'Ready to draw, no mixing needed (oil or pre-mixed). Use the syringe units shown above.',form:'Tablets and capsules are counted, not drawn: type how many to take. The slider is for vials you mix.',
  recon:'Enter the reconstitution volume above (for example 2 mL) to turn on the slider.',
  reconrange:'Reconstitution must be between '+RECON_MIN+' and '+RECON_MAX+' mL to use the slider. Check the number above.',
  iu:'IU doses need a vial listed in IU. Use the unit that matches your vial to turn on the slider.'};

 /* source: init | slider | dose | dosecommit | draw | drawcommit | recon | unit | vial */
 function refresh(host,d,source){
  var el=block(host);if(!el)return;
  reg.set(host,d);
  var q=function(s){return el.querySelector(s);};
  var note=q('.dsl-note'),drawLn=q('.dsl-draw'),concLn=q('.dsl-conc'),info=q('.dsl-info'),warn=q('.dsl-warn');
  var dosesEl=q('.dsl-doses'),bar=q('.pc-syr'),hint=q('.pc-hint'),stats=q('.dsl-stats'),head=q('.pc-syr-head');
  var err=host.querySelector('.dsl-err'),help=host.querySelector('.dsl-help');
  var doseIn=host.querySelector('[data-pe-field="dose"]'),drawIn=host.querySelector('[data-pe-field="draw"]');
  var dlab=drawIn&&drawIn.closest('label'),dspan=dlab&&dlab.querySelector('span');
  var oral=isOral(d),c=calc(d);
  if(dspan)dspan.textContent=oral?'Tablets':'Syringe units';
  if(help)help.textContent=oral?'How many tablets to take each time.':'1 unit = 0.01 mL on a 1 mL U-100 insulin syringe. Type 30 and it becomes 30u.';
  if(drawIn)drawIn.placeholder=oral?'e.g. 1':'e.g. 20u';
  warn.hidden=true;info.hidden=true;info.textContent='';
  var ramp=c.why==='ramp';
  var pm=(source==='slider'||ramp)?'':problem(host,d,source!=='draw'&&source!=='drawcommit');
  if(source==='init'&&pm&&!String(d.dose==null?'':d.dose).trim())pm='';
  err.textContent=pm;err.hidden=!pm;
  if(doseIn)doseIn.setAttribute('aria-invalid',String(!!pm&&/^Dose/.test(pm)));
  /* Stepped doses: fields that hold the ramp are read-only so a save can never overwrite it */
  ['dose','draw','recon'].forEach(function(k){var f=host.querySelector('[data-pe-field="'+k+'"]');if(f){f.readOnly=ramp;if(ramp)f.setAttribute('aria-readonly','true');else f.removeAttribute('aria-readonly');}});
  var uSel=host.querySelector('[data-pe-field="unit"]');if(uSel)uSel.disabled=ramp;
  if(doseIn)doseIn.placeholder=ramp?'steps up':'';
  el.classList.toggle('dsl-ramp',ramp);
  el.classList.remove('dsl-oil');
  if(c.why||pm){
   var msg=pm?'Fix the entry above to use the slider.':(c.why==='vial'?(host.hasAttribute('data-pe-id')?'No vial strength is saved for this entry, so there is no slider. Type your dose and syringe units, or add it again from the master list.':'Enter the vial strength (for example 10 mg) to turn on the slider.'):MESSAGES[c.why]);
   el.classList.add('dsl-off');el.classList.toggle('dsl-hide',!pm);
   if(bar){bar.setAttribute('aria-disabled','true');bar.removeAttribute('tabindex');}
   drawLn.textContent='';concLn.textContent='';
   if(ramp){drawLn.textContent='Your step-up plan: '+String(d.draw).replace(/\s*->\s*/,' \u2192 ').trim();el.classList.add('dsl-oil');}
   else if(!pm&&injectable(d)){var ou=parseUnits(d.draw);if(ou>0){drawLn.textContent='Draw '+plural(ou,'unit')+' ('+mL(ou)+' mL) on a 1 mL syringe';el.classList.add('dsl-oil');}}
   if(dosesEl)dosesEl.textContent='\u2014';
   if(hint)hint.hidden=true;if(stats)stats.hidden=true;
   if(!pm&&c.why!=='oil'&&(source==='dose'||source==='recon'||source==='unit'||source==='vial')&&injectable(d)&&String(d.draw||'').trim()&&String(d.draw).trim()!=='\u2014'){d.draw='';if(drawIn)drawIn.value='';}
   note.textContent=msg;note.hidden=false;d.pdU=String(d.unit||'').toLowerCase();
   paintBar(el,0);
   return;
  }
  el.classList.remove('dsl-off','dsl-hide');note.hidden=true;
  if(bar){bar.setAttribute('aria-disabled','false');bar.setAttribute('tabindex','0');}
  if(hint)hint.hidden=false;if(stats)stats.hidden=false;

  if(source!=='unit'&&source!=='slider')d.unitNote='';
  if(source==='unit'){
   var pu=d.pdU,nu=String(d.unit||'').toLowerCase(),dv=num(d.dose);
   if(pu&&pu!==nu&&SCALE[pu]&&SCALE[nu]&&dv>0){
    var conv=fmt4(dv*SCALE[pu]/SCALE[nu]);
    d.dose=conv;if(doseIn)doseIn.value=conv;
    d.unitNote='Dose unit changed from '+pu+' to '+nu+'. Your dose was converted ('+fmt(dv)+' '+pu+' = '+fmt(conv)+' '+nu+') and the slider rescaled.';
   }
  }
  d.pdU=String(d.unit||'').toLowerCase();

  var per=c.per,dose=num(d.dose),units=NaN;
  var exact=dose>0?dose/per:NaN;
  var typed=parseUnits(d.draw);
  if(source==='init'||source==='unit'){
   /* the saved / Master draw stays when it agrees with the dose within half a unit */
   if(typed>0&&exact>0&&Math.abs(typed-exact)<=0.5&&source==='init')units=typed;
   else if(source==='init'&&typed>0)units=typed;   /* never overwrite a saved draw on open: flag a mismatch instead */
   else units=exact>0?snap(exact):NaN;
  }else if(source==='slider'){units=num(el.getAttribute('data-dsl-u'));}
  else if(source==='draw'){units=typed;}
  else if(source==='drawcommit'){units=typed>0?snap(typed):NaN;}
  else{units=exact>0?snap(exact):NaN;}
  if(units>0){
   if(source==='slider'||source==='drawcommit'||source==='dosecommit'||source==='recon'||source==='dose'||source==='unit'||source==='vial'||(source==='init'&&!String(d.draw||'').trim())){
    d.draw=fmt(units)+'u';if(drawIn&&(source!=='draw'))drawIn.value=d.draw;
   }
   if(source==='slider'||source==='draw'||source==='drawcommit'||source==='dosecommit'){
    d.dose=fmt4(units*per);if(doseIn&&source!=='dose')doseIn.value=String(d.dose);
    dose=num(d.dose);
   }
  }
  var delivered=units>0?units*per:NaN;
  paintBar(el,units);
  el.setAttribute('data-dsl-u',isFinite(units)?String(units):'');
  concLn.textContent=c.conc;
  var nDoses=dosesPerVial(c,isFinite(delivered)?delivered:dose);
  if(dosesEl){
   if(isFinite(nDoses)){
    dosesEl.textContent=String(nDoses);
    stats.hidden=false;
   }else{dosesEl.textContent='\u2014';}
  }
  if(units>0){
   drawLn.textContent='Draw '+plural(units,'unit')+' ('+mL(units)+' mL) on a 1 mL syringe';
   concLn.textContent=doseText(delivered,c.du)+' = '+plural(units,'unit')+' \u00b7 '+c.conc;
   var asked=num(d.dose);
   if(source==='slider')asked=delivered;
   if(asked>0&&Math.abs(delivered-asked)/asked>0.01&&source!=='drawcommit'&&source!=='slider'){
    info.textContent='Closest drawable amount: '+plural(units,'unit')+' delivers '+doseText(delivered,c.du)+' (you entered '+doseText(asked,c.du)+').';info.hidden=false;
   }
   if(source==='init'&&typed>0&&Math.abs(typed-snap(typed))>1e-9){
    info.textContent='This dose is '+plural(units,'unit')+'. A 1 mL syringe has whole-unit marks; the closest mark is '+plural(snap(units),'unit')+'.';info.hidden=false;
   }
   if(source==='draw'&&units>0&&Math.abs(snap(units)-units)>1e-9){info.textContent='That is between marks on this syringe. The closest mark is '+plural(snap(units),'unit')+' (it tidies up when you leave the box).';info.hidden=false;}
   if(source==='init'&&typed>0&&Math.abs(typed-exact)>0.5){warn.textContent='Your saved draw ('+fmt(typed)+'u) does not match the math for this dose ('+fmt(snap(exact))+'u at '+fmt(reconMl(d.recon))+' mL). Not changed. Check with BioLinked before you change it.';warn.hidden=false;}
   if(units>MAXU+0.001){
    warn.textContent='Over capacity: '+plural(units,'unit')+' is more than a 1 mL syringe holds (a full 1 mL syringe is 100 units). Check your dose, dose unit and reconstitution.';
    warn.hidden=false;
   }
  }else{drawLn.textContent='Move the slider or type a dose to see how many units to pull.';concLn.textContent=c.conc;}
  if(d.unitNote){info.textContent=d.unitNote;info.hidden=false;}
  if(bar)bar.setAttribute('aria-valuetext',drawLn.textContent);
 }

 function onField(host,d,key){
  if(!block(host))return false;
  if(key==='draw'){refresh(host,d,'draw');return true;}
  if(key==='dose'||key==='unit'||key==='recon'||key==='vial'){refresh(host,d,key);return true;}
  return false;
 }
 function normalize(host,d){
  var changed=false,ri=host&&host.querySelector('[data-pe-field="recon"]');
  var rm=String(d.recon==null?'':d.recon).match(/^\s*(\d*\.?\d+)\s*$/);
  if(rm&&Number(rm[1])>0){d.recon=fmt(Number(rm[1]))+' mL';if(ri)ri.value=d.recon;changed=true;}
  if(!injectable(d))return changed;
  var di=host&&host.querySelector('[data-pe-field="draw"]'),oi=host&&host.querySelector('[data-pe-field="dose"]');
  var m=cleanDraw(d.draw).match(/^~?(\d+(?:\.\d+)?)u$/i);
  var c=calc(d);
  if(!c.why&&!problem(host,d,true)&&num(d.dose)>0){
   var typed=m?Number(m[1]):NaN;
   var units=typed>0?typed:snap(num(d.dose)/c.per);
   if(!(typed>0&&Math.abs(typed-num(d.dose)/c.per)<=0.5&&Math.abs(snap(typed)-typed)<1e-9))units=snap(units);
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
 function settle(host,d){
  var c=calc(d);if(c.why||!(num(d.dose)>0))return;
  var drawIn=host.querySelector('[data-pe-field="draw"]');
  var typed=parseUnits(d.draw),exact=num(d.dose)/c.per;
  if(!(typed>0)||Math.abs(typed-exact)>0.5){d.draw=fmt(snap(exact))+'u';if(drawIn)drawIn.value=d.draw;}
 }

 function toast(msg,ms){
  var t=document.getElementById('dsl-toast');
  if(!t){t=document.createElement('div');t.id='dsl-toast';t.setAttribute('role','status');t.setAttribute('aria-live','polite');document.body.appendChild(t);}
  t.textContent=msg;t.className='on';clearTimeout(toast._t);
  toast._t=setTimeout(function(){t.className='';},ms||7000);
 }

 function unitsAtClientX(bar,clientX){
  var r=bar.getBoundingClientRect();
  if(r.width<=0)return 0;
  var pad0=r.width*(X0/300),pad1=r.width*(X1/300);
  var t=(clientX-r.left-pad0)/(pad1-pad0);
  t=Math.max(0,Math.min(1,t));
  return Math.round(t*MAXU/MARK)*MARK;
 }
 function applyDrag(e){
  if(!drag)return;
  var u=unitsAtClientX(drag.bar,e.clientX);
  if(!(u>0))u=MARK;
  drag.el.setAttribute('data-dsl-u',String(u));
  refresh(drag.host,drag.d,'slider');
  if(e&&typeof e.preventDefault==='function')e.preventDefault();
 }
 function onPointerDown(e){
  var bar=e.target.closest&&e.target.closest('.dsl .pc-syr');if(!bar)return;
  if(bar.getAttribute('aria-disabled')==='true')return;
  var host=hostOf(bar),d=host&&reg.get(host),el=host&&block(host);if(!d||!el)return;
  drag={host:host,d:d,el:el,bar:bar};
  bar.classList.add('dragging');
  if(bar.setPointerCapture&&e.pointerId!==undefined){try{bar.setPointerCapture(e.pointerId);}catch(_){}}
  applyDrag(e);
 }
 function onPointerMove(e){if(drag)applyDrag(e);}
 function onPointerUp(){if(!drag)return;drag.bar.classList.remove('dragging');drag=null;}
 document.addEventListener('pointerdown',onPointerDown);
 document.addEventListener('pointermove',onPointerMove);
 document.addEventListener('pointerup',onPointerUp);
 document.addEventListener('pointercancel',onPointerUp);
 document.addEventListener('keydown',function(e){
  var bar=e.target&&e.target.closest&&e.target.closest('.dsl .pc-syr');if(!bar||bar.getAttribute('aria-disabled')==='true')return;
  var host=hostOf(bar),d=host&&reg.get(host),el=host&&block(host);if(!d||!el)return;
  var cur=num(el.getAttribute('data-dsl-u'))||0,step=e.shiftKey?5:1,next=cur;
  if(e.key==='ArrowRight'||e.key==='ArrowUp')next=Math.min(cur+step,MAXU);
  else if(e.key==='ArrowLeft'||e.key==='ArrowDown')next=Math.max(cur-step,MARK);
  else if(e.key==='Home')next=MARK;
  else if(e.key==='End')next=MAXU;
  else return;
  el.setAttribute('data-dsl-u',String(next));refresh(host,d,'slider');e.preventDefault();
 });
 document.addEventListener('focusin',function(e){var t=e.target;if(t&&t.getAttribute&&/^(dose|draw)$/.test(t.getAttribute('data-pe-field')||''))t.setAttribute('data-dsl-fv',t.value);});
 document.addEventListener('focusout',function(e){
  var t=e.target,k=t&&t.getAttribute&&t.getAttribute('data-pe-field');
  if(k!=='draw'&&k!=='recon'&&k!=='dose')return;
  var host=hostOf(t),d=host&&reg.get(host);if(!d||!block(host))return;
  if(k==='recon'){if(normalize(host,d))refresh(host,d,'recon');return;}
  if(problem(host,d,k!=='draw'))return;
  if(t.getAttribute('data-dsl-fv')===t.value)return;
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
 '.dsl-hide .dsl-draw,.dsl-hide .dsl-conc,.dsl-hide .pc-syr,.dsl-hide .pc-syr-head,.dsl-hide .pc-hint,.dsl-hide .dsl-stats{display:none}.dsl.dsl-off .pc-syr-head,.dsl.dsl-hide .pc-syr-head,.dsl.dsl-off .dsl-stats,.dsl.dsl-hide .dsl-stats{display:none}.dsl.dsl-hide.dsl-oil .dsl-draw{display:block}.dsl.dsl-ramp .dsl-draw{background:var(--gold-soft,#f4ecd6);color:var(--ink,#111)}.pe-field input[readonly]{opacity:.8}.dsl-hide{background:transparent;border-style:dashed}'+
 '.dsl .pc-syr-head{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:9px}'+
 '.dsl .pc-syr-title{font-family:var(--sans,Montserrat,Arial,sans-serif);font-size:13px;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;color:var(--muted,#666)}'+
 '.dsl .pc-syr-read{font-family:var(--serif,Georgia,serif);font-size:16px;color:var(--gold,#b89a4a)}'+
 '.dsl .pc-syr{position:relative;width:100%;height:76px;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}'+
 '.dsl .pc-syr.dragging{cursor:grabbing}'+
 '.dsl .pc-syr svg{display:block;width:100%;height:100%;overflow:visible}'+
 '.dsl .pc-barrel-bg{fill:var(--barrel,#2a2a2a)}'+
 '.dsl .pc-tick{stroke:rgba(255,255,255,.40);stroke-width:1}'+
 '.dsl .pc-tick.major{stroke:rgba(255,255,255,.78);stroke-width:1.5}'+
 '.dsl .pc-ticknum{fill:var(--muted,#666);font-family:var(--sans,Montserrat,Arial,sans-serif);font-size:13px;font-weight:700;text-anchor:middle}'+
 '.dsl .pc-plunger{fill:var(--gold,#b89a4a);stroke:var(--syr-stroke,#111);stroke-width:2;filter:drop-shadow(0 1px 3px rgba(0,0,0,.35))}'+
 '.dsl .pc-hint{font-family:var(--sans,Montserrat,Arial,sans-serif);font-size:13px;color:var(--muted,#666);text-align:center;margin-top:9px;line-height:1.55}'+
 '.dsl .pc-hint b{color:var(--gold,#b89a4a);font-weight:700}'+
 '.dsl .pc-grid{display:grid;grid-template-columns:1fr;gap:10px;margin-top:12px}'+
 '.dsl .pc-stat{background:var(--card,#fff);border:1px solid var(--line,#d9d4c7);border-radius:13px;padding:12px 13px}'+
 '.dsl .pc-stat-l{display:flex;align-items:center;gap:5px;font-family:var(--sans,Montserrat,Arial,sans-serif);font-size:13px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;color:var(--muted,#666);margin-bottom:5px}'+
 '.dsl .pc-stat-v{font-family:var(--serif,Georgia,serif);font-size:21px;font-weight:600;color:var(--ink,#111);line-height:1.15}'+
 '.dsl-off .pc-syr{pointer-events:none;opacity:.45;cursor:not-allowed}'+
 '.dsl-draw{margin:10px 0 0;padding:12px;border-radius:9px;background:#111;color:#fff;font:700 20px/1.35 var(--sans,Montserrat,Arial,sans-serif)}.dsl-draw:empty,.dsl-conc:empty{display:none}'+
 '.dsl-conc{margin:8px 0 0;font:500 13px/1.5 var(--sans,Montserrat,Arial,sans-serif);color:var(--ink2,#333)}'+
 '.dsl-info{margin:8px 0 0;padding:9px 10px;border-radius:8px;background:var(--gold-soft,#f4ecd6);color:var(--ink,#111);font:600 13px/1.5 var(--sans,Montserrat,Arial,sans-serif)}.dsl-info[hidden]{display:none}'+
 '.dsl-warn,.dsl-err{margin:8px 0 0;padding:10px;border:1px solid var(--warn,#a11d1d);border-radius:8px;background:var(--warn-soft,#fbeaea);color:var(--warn,#8a1111);font:700 14px/1.45 var(--sans,Montserrat,Arial,sans-serif)}.dsl-warn[hidden],.dsl-err[hidden]{display:none}'+
 '.dsl-help{display:block;margin:-2px 0 10px;font:500 13px/1.45 var(--sans,Montserrat,Arial,sans-serif);color:var(--ink2,#333);text-transform:none;letter-spacing:0}'+
 '.pe-more{margin-top:6px}.pe-more summary{cursor:pointer;min-height:36px;display:flex;align-items:center;font:700 13px/1.4 var(--sans,Montserrat,Arial,sans-serif);color:var(--ink,#111);text-decoration:underline}.pe-more p{margin:6px 0 0}'+
 '.pe-guide{font:600 14px/1.5 var(--sans,Montserrat,Arial,sans-serif)}'+
 '.dsl-note{margin:8px 0 0;font:500 13px/1.5 var(--sans,Montserrat,Arial,sans-serif);color:var(--ink2,#333)}.dsl-note[hidden]{display:none}'+
 '.pe-daynote{margin:0 0 8px;padding:9px 10px;border-left:4px solid var(--gold,#b89a4a);border-radius:6px;background:var(--gold-soft,#f4ecd6);color:var(--ink,#111);font:600 13px/1.5 var(--sans,Montserrat,Arial,sans-serif)}'+
 '#dsl-toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translate(-50%,20px);max-width:min(92vw,520px);padding:16px 18px;border:2px solid var(--gold,#b89a4a);border-radius:12px;background:#111;color:#fff;font:700 17px/1.4 var(--sans,Montserrat,Arial,sans-serif);text-align:center;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;z-index:100000}#dsl-toast.on{opacity:1;transform:translate(-50%,0)}';
 document.head.appendChild(css);
 window.BLDoseSlider={cleanDraw:cleanDraw,reconMl:reconMl,mount:mount,refresh:refresh,onField:onField,calc:calc,normalize:normalize,problem:problem,settle:settle,isRamp:isRamp,toast:toast,dosesPerVial:dosesPerVial};
})();
