/* BioLinked dose slider for the Add compound form (schedule tab).
   Two-way: slider / dose -> Draw (units, rounded to 0.5u); typed Draw -> dose.
   Math matches drawFrom() in each page's schedule-editor.js:
     units = dose / (vial amount / recon mL) * 100        (U-100 syringe)
   Roll out to another page: load this file before its schedule-editor.js, then
   call BLDoseSlider.mount(host,draft) after the add form renders and
   BLDoseSlider.onField(host,draft,key) from the form's input handler.
   Nothing runs unless a page calls those two functions. */
(function(){
 'use strict';
 var SCALE={g:1000,mg:1,mcg:0.001};
 var reg=new WeakMap(); /* host element -> its draft */
 var uid=0;
 /* A plain number in the recon field means mL ("2" = 2 mL). */
 function reconMl(txt){var m=String(txt==null?'':txt).match(/^\s*(\d*\.?\d+)\s*(?:m[lL]\b|(?![a-zA-Z]))/);return m?Number(m[1]):NaN;}
 function hostOf(el){return el&&el.closest&&el.closest('[data-pe-id],#pe-add-host');}
 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
 function num(v){var n=Number(String(v==null?'':v).replace(/,/g,'').trim());return isFinite(n)?n:NaN;}
 function fmt(x){if(!isFinite(x))return '';var n=Number(Number(x).toPrecision(3));return String(n);}
 function unitLabel(u){u=String(u||'').toLowerCase();return u==='iu'?'IU':u;}
 function fmtUnits(u){return fmt(u)+' unit'+(Number(u)===1?'':'s');}
 function roundHalf(u){return Math.round(u*2)/2;}
 /* dose-per-1-unit in the dose unit, or {why} when the slider cannot work */
 function calc(d){
  var du=String(d.unit||'').toLowerCase();
  if(!SCALE[du]&&du!=='iu')return {why:'form'};
  var vialTxt=String(d.vial||'');
  var bareV=vialTxt.match(/^\s*(\d+(?:\.\d+)?)\s*$/);if(bareV)vialTxt=bareV[1]+(du==='iu'?' iu':' mg'); /* a bare vial number takes the dose's unit */
  if(/\b(tab|tabs|tablet|tablets|cap|caps|capsule|capsules)\b/i.test(vialTxt))return {why:'form'};
  var concTxt='',vu,conc,m=vialTxt.match(/^\s*(\d+(?:\.\d+)?)\s*(mg|mcg|iu)\s*\/\s*m[lL]/i),vialDesc,mlDesc='';
  if(m){conc=Number(m[1]);vu=m[2].toLowerCase();vialDesc=conc+' '+unitLabel(vu)+'/mL vial';concTxt=concStr(conc,vu);}
  else{
   m=vialTxt.match(/^\s*(\d+(?:\.\d+)?)\s*(mg|mcg|iu)\b(?!\s*\/)/i);
   var rv=reconMl(d.recon);
   if(!m||!(Number(m[1])>0))return {why:'vial'};
   if(!(rv>0))return {why:'recon'};
   conc=Number(m[1])/rv;vu=m[2].toLowerCase();
   vialDesc=Number(m[1])+' '+unitLabel(vu)+' vial with '+rv+' mL';
   concTxt=Number(m[1])+' '+unitLabel(vu)+' vial + '+rv+' mL = '+concStr(conc,vu);
  }
  if(!(conc>0))return {why:'vial'};
  var per=conc/100; /* vial unit per 1 syringe unit */
  if(vu==='iu'||du==='iu'){if(vu!==du)return {why:'iu'};}
  else per=per*SCALE[vu]/SCALE[du];
  return {per:per,desc:vialDesc,du:du,conc:concTxt};
 }
 function concStr(conc,vu){var t=fmt(conc)+' '+unitLabel(vu)+'/mL';if(vu==='mg'&&conc<1)t+=' ('+fmt(conc*1000)+' mcg/mL)';return t;}
 function altDose(dose,du){ /* helpful second unit for mg / mcg */
  if(du==='mg'&&dose<1)return ' ('+fmt(dose*1000)+' mcg)';
  if(du==='mcg'&&dose>=1000)return ' ('+fmt(dose/1000)+' mg)';
  return '';
 }
 function guideInUnit(d,du){
  var g=num(d.guideDose);if(!(g>0))return NaN;
  var gu=String(d.guideUnit||du).toLowerCase();
  if(gu===du)return g;
  if(SCALE[gu]&&SCALE[du])return g*SCALE[gu]/SCALE[du];
  return NaN;
 }
 function block(host){return host.querySelector('.dsl');}
 var syringeU=100; /* chosen syringe size in units (0.3 mL = 30u, 0.5 mL = 50u, 1 mL = 100u) */
 function isOral(d){var u=String(d.unit||'').toLowerCase();return u==='tab'||u==='cap'||/\b(tab|tabs|tablet|tablets|cap|caps|capsule|capsules)\b/i.test(String(d.vial||''));}
 function injectable(d){var u=String(d.unit||'').toLowerCase();return !isOral(d)&&(u==='mg'||u==='mcg'||u==='g'||u==='iu');}
 function mL(u){var x=u/100,t=x.toFixed(3);return t.replace(/0$/,'');}
 function parseUnits(v){var n=num(String(v==null?'':v).replace(/[~u]/gi,''));return n>0?n:NaN;}
 function mount(host,d){
  if(!host||!d)return;
  var old=block(host);if(old)old.parentNode.removeChild(old);
  var grid=host.querySelector('.pe-grid');if(!grid)return;
  /* Reconstitution sits above the dose fields so the slider can use it */
  var rin=host.querySelector('[data-pe-field="recon"]'),rl=rin&&rin.closest('label');
  if(rl&&grid.parentNode===rl.parentNode)grid.parentNode.insertBefore(rl,grid);
  var help=document.createElement('p');help.className='dsl-help';
  grid.parentNode.insertBefore(help,grid.nextSibling);
  var el=document.createElement('div');el.className='dsl';var lid='dsl-line-'+(++uid);
  el.innerHTML='<div class="dsl-top"><span class="dsl-lab">Dose slider</span><span class="dsl-val" aria-hidden="true"></span></div>'+
   '<input class="dsl-range" type="range" min="0" max="1" step="0.5" value="0" aria-label="Dose" aria-describedby="'+lid+'">'+
   '<div class="dsl-ends"><span class="dsl-min"></span><span class="dsl-max"></span></div>'+
   '<p class="dsl-draw" aria-live="polite"></p>'+
   '<p class="dsl-line" id="'+lid+'" aria-live="polite"></p>'+
   '<p class="dsl-conc"></p>'+
   '<p class="dsl-warn" role="alert" hidden></p>'+
   '<div class="dsl-sy" role="group" aria-label="Syringe size"><span>Syringe</span>'+[[30,'0.3 mL'],[50,'0.5 mL'],[100,'1 mL']].map(function(x){return '<button type="button" data-dsl-sy="'+x[0]+'" aria-pressed="'+(x[0]===syringeU)+'">'+x[1]+'</button>';}).join('')+'</div>'+
   '<p class="dsl-note" hidden></p>';
  help.parentNode.insertBefore(el,help.nextSibling);
  reg.set(host,d);
  refresh(host,d,'init');
 }
 /* source: init | slider | dose | draw | recon | unit | vial | syringe */
 function refresh(host,d,source){
  var el=block(host);if(!el)return;
  reg.set(host,d);
  var q=function(s){return el.querySelector(s);};
  var range=q('.dsl-range'),line=q('.dsl-line'),note=q('.dsl-note'),val=q('.dsl-val'),mn=q('.dsl-min'),mx=q('.dsl-max'),
      drawLn=q('.dsl-draw'),concLn=q('.dsl-conc'),warn=q('.dsl-warn'),sy=q('.dsl-sy');
  var c=calc(d);
  var doseIn=host.querySelector('[data-pe-field="dose"]'),drawIn=host.querySelector('[data-pe-field="draw"]');
  /* draw field wording: Syringe units for injectables, Tablets for oral items */
  var dlab=drawIn&&drawIn.closest('label'),dspan=dlab&&dlab.querySelector('span'),dhelp=host.querySelector('.dsl-help');
  var oral=isOral(d);
  if(dspan)dspan.textContent=oral?'Tablets':'Syringe units';
  if(dhelp)dhelp.textContent=oral?'How many tablets to take each time.':'1 unit = 0.01 mL on a U-100 insulin syringe. Type 30 and it becomes 30u.';
  if(drawIn)drawIn.placeholder=oral?'e.g. 1':'e.g. 20u';
  warn.hidden=true;
  if(c.why){
   var msg={form:'Tablets and capsules are counted, not drawn: type how many to take. The slider is for vials you mix.',
            vial:(host.hasAttribute('data-pe-id')?'No vial strength is saved for this entry, so there is no slider. Type your dose and syringe units, or add it again from the master list.':'Enter the vial strength (for example 10 mg) to turn on the slider.'),
            recon:'Enter the reconstitution volume above (for example 2 mL) to turn on the slider.',
            iu:'IU doses need a vial listed in IU. Use the unit that matches your vial to turn on the slider.'}[c.why];
   el.classList.toggle('dsl-off',true);el.classList.toggle('dsl-hide',c.why==='form');
   range.disabled=true;line.textContent='';drawLn.textContent='';concLn.textContent='';val.textContent='';mn.textContent='';mx.textContent='';sy.hidden=true;
   /* never leave units from an earlier recon/vial on screen: they would be wrong */
   if((source==='dose'||source==='recon'||source==='unit'||source==='vial')&&injectable(d)&&String(d.draw||'').trim()&&String(d.draw).trim()!=='\u2014'){d.draw='';if(drawIn)drawIn.value='';}
   note.textContent=msg;note.hidden=false;return;
  }
  el.classList.remove('dsl-off','dsl-hide');range.disabled=false;note.hidden=true;sy.hidden=false;
  sy.querySelectorAll('[data-dsl-sy]').forEach(function(b){b.setAttribute('aria-pressed',String(Number(b.getAttribute('data-dsl-sy'))===syringeU));});
  var step=c.per*0.5;                       /* one slider notch = 0.5 syringe unit */
  var maxU=100;                             /* one full 1 mL syringe is the slider's ceiling */
  var dose=num(d.dose);
  if(source==='draw'){
   var typed=parseUnits(d.draw);
   if(typed>0){dose=typed*c.per;d.dose=Number(Number(dose).toPrecision(4));if(doseIn)doseIn.value=fmt(d.dose);}
  }else if(source==='slider'){
   dose=num(range.value);d.dose=Number(Number(dose).toPrecision(4));if(doseIn)doseIn.value=fmt(d.dose);
  }
  var typedU=source==='draw'?parseUnits(d.draw):NaN;
  var units=dose>0?(typedU>0?typedU:roundHalf(dose/c.per)):NaN;
  /* the Master sheet's own Draw wins when it is within half a unit of the exact math (e.g. TRT 27u vs 26.7u) */
  if(dose>0&&(source==='init'||source==='syringe')){var keep=parseUnits(d.draw);if(keep>0&&Math.abs(keep-dose/c.per)<=0.5)units=keep;}
  if(source!=='draw'&&source!=='init'&&source!=='syringe'&&units>0){d.draw=fmt(units)+'u';if(drawIn)drawIn.value=d.draw;}
  /* range around the Master guide dose: 0.5u up to 4x the guide, never past one syringe */
  var ref=guideInUnit(d,c.du);if(!(ref>0))ref=dose>0?dose:c.per*10;
  var mult=/titrat/i.test(String(d.guideText||''))?8:4; /* titrating compounds get a longer run */
  var hi=Math.min(ref*mult,c.per*maxU);
  if(dose>hi)hi=Math.min(dose,c.per*maxU);
  if(hi<c.per*10)hi=Math.min(c.per*10,c.per*maxU);
  hi=Math.round(hi/step)*step;
  var P=function(x){return String(Number(Number(x).toPrecision(10)));};
  range.min=P(step);range.max=P(hi);range.step=P(step);
  var shown=dose>0?Math.min(Math.max(Math.round(dose/step)*step,step),hi):step;
  range.value=P(shown);
  el.style.setProperty('--dsl-pct',(hi>step?((shown-step)/(hi-step))*100:0)+'%');
  mn.textContent=fmt(step)+' '+unitLabel(c.du);mx.textContent=fmt(hi)+' '+unitLabel(c.du);
  concLn.textContent=c.conc;
  if(dose>0){
   val.textContent=fmt(dose)+' '+unitLabel(c.du);
   line.textContent=fmt(dose)+' '+unitLabel(c.du)+altDose(dose,c.du)+' = '+fmtUnits(units)+' on a '+c.desc;
   drawLn.textContent='Draw '+fmtUnits(units)+' ('+mL(units)+' mL) on a '+(syringeU===100?'1':syringeU===50?'0.5':'0.3')+' mL insulin syringe.';
   if(source==='init'&&!(units>syringeU+0.001)){
    var sv=parseUnits(d.draw),exact=dose/c.per;
    if(sv>0&&Math.abs(sv-exact)>0.51){warn.textContent='The saved draw ('+fmt(sv)+'u) does not match this dose on this vial. It should be '+fmt(roundHalf(exact))+'u. Move the slider or tap a dose to update it.';warn.hidden=false;}
   }
   if(units>syringeU+0.001){
    var big=units>100.001;
    warn.textContent=big
     ?'Over syringe capacity: '+fmt(units)+' units is more than the 100 units a 1 mL syringe holds. Check your dose, dose unit and reconstitution.'
     :'Over syringe capacity: '+fmt(units)+' units is more than the '+syringeU+' units a '+(syringeU===50?'0.5':'0.3')+' mL syringe holds. Pick a bigger syringe or split the draw.';
    warn.hidden=false;
   }
  }else{val.textContent='';drawLn.textContent='';line.textContent='Move the slider or type a dose to see how many units to pull.';}
  range.setAttribute('aria-valuetext',line.textContent+' '+drawLn.textContent);
 }
 /* "30" -> "30u" for injectables; leaves tablets and anything else alone. Returns true if changed. */
 function normalize(host,d){
  var changed=false,ri=host&&host.querySelector('[data-pe-field="recon"]');
  var rm=String(d.recon==null?'':d.recon).match(/^\s*(\d*\.?\d+)\s*$/);
  if(rm&&Number(rm[1])>0){d.recon=fmt(Number(rm[1]))+' mL';if(ri)ri.value=d.recon;changed=true;}
  if(!injectable(d))return changed;
  var m=String(d.draw==null?'':d.draw).match(/^\s*~?\s*(\d+(?:\.\d+)?)\s*u?\s*$/i);
  if(!m)return changed;
  var v=fmt(Number(m[1]))+'u';if(v===d.draw)return changed;
  d.draw=v;var i=host&&host.querySelector('[data-pe-field="draw"]');if(i)i.value=v;return true;
 }
 /* Called by the form for every typed field. Returns true when handled. */
 function onField(host,d,key){
  if(!block(host))return false;
  if(key==='draw'){refresh(host,d,'draw');return true;}
  if(key==='dose'||key==='unit'||key==='recon'||key==='vial'){refresh(host,d,key==='dose'?'dose':key);return true;}
  return false;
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
  syringeU=Number(b.getAttribute('data-dsl-sy'));refresh(host,d,'syringe');
 });
 document.addEventListener('focusout',function(e){
  var t=e.target,k=t&&t.getAttribute&&t.getAttribute('data-pe-field');if(k!=='draw'&&k!=='recon')return;
  var host=hostOf(t),d=host&&reg.get(host);if(!d||!block(host))return;
  if(normalize(host,d))refresh(host,d,k==='recon'?'recon':'draw');
 });
 var css=document.createElement('style');
 css.textContent=
 ':is(#pe-add-host,.pe-panel) .pe-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}:is(#pe-add-host,.pe-panel) .pe-grid>.pe-field:last-child{grid-column:auto}:is(#pe-add-host,.pe-panel) .pe-field{margin-bottom:10px}'+
 ':is(#pe-add-host,.pe-panel) .pe-field>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 'html:root body .pe-reset{display:block;width:100%;min-height:44px;margin:10px 0 0;padding:10px 12px;border:1px solid var(--line,#d9d4c7);border-radius:9px;background:var(--card,#fff);color:var(--gold,#b89a4a);font:600 13px/1.4 var(--sans,Montserrat,Arial,sans-serif);cursor:pointer}'+
 '.pe-panel>details.pe-about{padding:10px 12px;background:var(--card,#fff);border:1px solid var(--line,#d9d4c7);border-radius:9px;margin-bottom:10px}'+
 '#s-pe-add h1.scrn{position:absolute!important;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}'+
 '#pe-add-host .pe-about{margin-bottom:10px;padding:10px 12px!important}#pe-add-host .pe-add-mode{margin-bottom:10px}'+
 '.dsl{margin:2px 0 14px;padding:12px 12px 10px;border:1px solid var(--line,#d9d4c7);border-radius:10px;background:var(--card,#fff)}'+
 '.dsl-hide .dsl-range,.dsl-hide .dsl-top,.dsl-hide .dsl-ends{display:none}.dsl-hide{background:transparent;border-style:dashed}'+
 '.dsl-top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px}'+
 '.dsl-lab{font:600 11px/1.4 var(--sans,Montserrat,Arial,sans-serif);letter-spacing:.04em;text-transform:uppercase;color:var(--muted,#6b665a)}'+
 '.dsl-val{font:600 15px/1.2 var(--sans,Montserrat,Arial,sans-serif);color:var(--ink,#111)}'+
 '.dsl-range{-webkit-appearance:none;appearance:none;display:block;width:100%;height:44px;margin:0;padding:0;background:transparent;touch-action:pan-y;cursor:pointer}'+
 '.dsl-range:focus{outline:none}.dsl-range:focus-visible{outline:2px solid var(--gold,#b89a4a);outline-offset:2px;border-radius:22px}'+
 '.dsl-range::-webkit-slider-runnable-track{height:10px;border-radius:5px;background:linear-gradient(to right,var(--gold,#b89a4a) 0,var(--gold,#b89a4a) var(--dsl-pct,0%),var(--line,#d9d4c7) var(--dsl-pct,0%),var(--line,#d9d4c7) 100%)}'+
 '.dsl-range::-moz-range-track{height:10px;border-radius:5px;background:var(--line,#d9d4c7)}'+
 '.dsl-range::-moz-range-progress{height:10px;border-radius:5px;background:var(--gold,#b89a4a)}'+
 '.dsl-range::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:34px;height:34px;margin-top:-12px;border-radius:50%;background:var(--gold,#b89a4a);border:3px solid #111;box-shadow:0 1px 4px rgba(0,0,0,.35)}'+
 '.dsl-range::-moz-range-thumb{width:28px;height:28px;border-radius:50%;background:var(--gold,#b89a4a);border:3px solid #111;box-shadow:0 1px 4px rgba(0,0,0,.35)}'+
 '.dsl-range:disabled{cursor:not-allowed;opacity:.45}'+
 '.dsl-ends{display:flex;justify-content:space-between;font:500 11px/1.4 var(--sans,Montserrat,Arial,sans-serif);color:var(--muted,#6b665a)}'+
 '.dsl-draw{margin:8px 0 0;font:700 15px/1.4 var(--sans,Montserrat,Arial,sans-serif);color:var(--ink,#111)}.dsl-draw:empty,.dsl-conc:empty{display:none}'+
 '.dsl-conc{margin:2px 0 0;font:500 12px/1.5 var(--sans,Montserrat,Arial,sans-serif);color:var(--muted,#6b665a)}'+
 '.dsl-warn{margin:8px 0 0;padding:9px 10px;border:1px solid var(--warn-line,#e0a3a3);border-radius:8px;background:var(--warn-soft,#fbeaea);color:var(--warn,#a11d1d);font:600 13px/1.45 var(--sans,Montserrat,Arial,sans-serif)}.dsl-warn[hidden]{display:none}'+
 '.dsl-sy{display:flex;align-items:center;gap:6px;margin:10px 0 0;font:600 11px/1.4 var(--sans,Montserrat,Arial,sans-serif);letter-spacing:.04em;text-transform:uppercase;color:var(--muted,#6b665a)}.dsl-sy[hidden]{display:none}'+
 '.dsl-sy button{flex:1;min-height:40px;padding:6px 8px;border:1px solid var(--line,#d9d4c7);border-radius:9px;background:var(--card,#fff);color:var(--ink,#111);font:600 13px/1.2 var(--sans,Montserrat,Arial,sans-serif);cursor:pointer}'+
 '.dsl-sy button[aria-pressed=true]{background:#111;color:#fff;border-color:var(--gold,#b89a4a)}'+
 '.dsl-help{display:block;margin:-2px 0 10px;font:400 12px/1.45 var(--sans,Montserrat,Arial,sans-serif);color:var(--muted,#6b665a);text-transform:none;letter-spacing:0}'+
 '.pe-more{margin-top:6px}.pe-more summary{cursor:pointer;min-height:32px;display:flex;align-items:center;font:600 12px/1.4 var(--sans,Montserrat,Arial,sans-serif);color:var(--gold,#b89a4a)}.pe-more p{margin:6px 0 0}'+
 '.pe-guide{font:500 13px/1.5 var(--sans,Montserrat,Arial,sans-serif)}'+
 '.dsl-line{margin:8px 0 0;padding:9px 10px;border-radius:8px;background:var(--gold-soft,#f4ecd6);color:var(--ink,#111);font:600 14px/1.45 var(--sans,Montserrat,Arial,sans-serif)}'+
 '.dsl-line:empty{display:none}'+
 '.dsl-note{margin:8px 0 0;font:400 12px/1.5 var(--sans,Montserrat,Arial,sans-serif);color:var(--muted,#6b665a)}.dsl-note[hidden]{display:none}'+
 '@media(max-width:480px){.dsl-range{height:52px}.dsl-range::-webkit-slider-thumb{width:40px;height:40px;margin-top:-15px}.dsl-range::-moz-range-thumb{width:34px;height:34px}}';
 document.head.appendChild(css);
 /* Master guide Draw (units column): keep it as the starting draw when it agrees with the math. */
 function useMasterDraw(host,d,u){
  var c=calc(d),dose=num(d.dose);if(c.why||!(dose>0)||!(u>0)||Math.abs(u-dose/c.per)>0.5)return;
  d.draw=fmt(u)+'u';var i=host.querySelector('[data-pe-field="draw"]');if(i)i.value=d.draw;refresh(host,d,'syringe');
 }
 window.BLDoseSlider={reconMl:reconMl,useMasterDraw:useMasterDraw,mount:mount,refresh:refresh,onField:onField,calc:calc,normalize:normalize};
})();
