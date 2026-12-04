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
 var cur=null; /* {host,d} for the form on screen */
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
  if(/\b(tab|tabs|tablet|tablets|cap|caps|capsule|capsules)\b/i.test(vialTxt))return {why:'form'};
  var vu,conc,m=vialTxt.match(/^\s*(\d+(?:\.\d+)?)\s*(mg|mcg|iu)\s*\/\s*m[lL]/i),vialDesc,mlDesc='';
  if(m){conc=Number(m[1]);vu=m[2].toLowerCase();vialDesc=conc+' '+unitLabel(vu)+'/mL';}
  else{
   m=vialTxt.match(/^\s*(\d+(?:\.\d+)?)\s*(mg|mcg|iu)\b(?!\s*\/)/i);
   var r=String(d.recon||'').match(/^\s*(\d+(?:\.\d+)?)\s*m[lL]\b/);
   if(!m||!(Number(m[1])>0))return {why:'vial'};
   if(!r||!(Number(r[1])>0))return {why:'recon'};
   conc=Number(m[1])/Number(r[1]);vu=m[2].toLowerCase();
   vialDesc=Number(m[1])+' '+unitLabel(vu)+' vial with '+Number(r[1])+' mL';
  }
  if(!(conc>0))return {why:'vial'};
  var per=conc/100; /* vial unit per 1 syringe unit */
  if(vu==='iu'||du==='iu'){if(vu!==du)return {why:'iu'};}
  else per=per*SCALE[vu]/SCALE[du];
  return {per:per,desc:vialDesc,du:du};
 }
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
 function mount(host,d){
  if(!host||!d)return;
  var old=block(host);if(old)old.parentNode.removeChild(old);
  var grid=host.querySelector('.pe-grid');if(!grid)return;
  var el=document.createElement('div');el.className='dsl';
  el.innerHTML='<div class="dsl-top"><span class="dsl-lab">Dose slider</span><span class="dsl-val" aria-hidden="true"></span></div>'+
   '<input class="dsl-range" type="range" min="0" max="1" step="0.5" value="0" aria-label="Dose" aria-describedby="dsl-line">'+
   '<div class="dsl-ends"><span class="dsl-min"></span><span class="dsl-max"></span></div>'+
   '<p class="dsl-line" id="dsl-line" aria-live="polite"></p><p class="dsl-note" hidden></p>';
  grid.parentNode.insertBefore(el,grid.nextSibling);
  cur={host:host,d:d};
  refresh(host,d,'init');
 }
 /* source: init | slider | dose | draw | recon | unit | vial */
 function refresh(host,d,source){
  var el=block(host);if(!el)return;
  cur={host:host,d:d};
  var range=el.querySelector('.dsl-range'),line=el.querySelector('.dsl-line'),note=el.querySelector('.dsl-note'),
      val=el.querySelector('.dsl-val'),mn=el.querySelector('.dsl-min'),mx=el.querySelector('.dsl-max');
  var c=calc(d);
  var doseIn=host.querySelector('[data-pe-field="dose"]'),drawIn=host.querySelector('[data-pe-field="draw"]');
  if(c.why){
   var msg={form:'Tablets and capsules: type how many to take in the Draw / tablets box. The slider is for vials you mix.',
            vial:'Enter the vial strength (for example 10 mg) to turn on the slider.',
            recon:'Enter the reconstitution volume (for example 2 mL) to turn on the slider.',
            iu:'IU doses need a vial listed in IU. Use the unit that matches your vial to turn on the slider.'}[c.why];
   el.classList.toggle('dsl-off',true);el.classList.toggle('dsl-hide',c.why==='form');
   range.disabled=true;line.textContent='';val.textContent='';mn.textContent='';mx.textContent='';
   note.textContent=msg;note.hidden=false;return;
  }
  el.classList.remove('dsl-off','dsl-hide');range.disabled=false;note.hidden=true;
  var step=c.per*0.5;                       /* one slider notch = 0.5 syringe unit */
  var maxU=100;                             /* one full 1 mL syringe */
  var dose=num(d.dose);
  if(source==='draw'){
   var typed=num(String(d.draw||'').replace(/[~u]/gi,''));
   if(typed>0){dose=typed*c.per;d.dose=Number(Number(dose).toPrecision(4));if(doseIn)doseIn.value=fmt(d.dose);}
  }else if(source==='slider'){
   dose=num(range.value);d.dose=Number(Number(dose).toPrecision(4));if(doseIn)doseIn.value=fmt(d.dose);
  }
  var units=dose>0?(source==='draw'&&num(String(d.draw).replace(/[~u]/gi,''))>0?num(String(d.draw).replace(/[~u]/gi,'')):roundHalf(dose/c.per)):NaN;
  if(source!=='draw'&&source!=='init'&&units>0){d.draw=fmt(units)+'u';if(drawIn)drawIn.value=d.draw;}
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
  if(dose>0){
   val.textContent=fmt(dose)+' '+unitLabel(c.du);
   var over=dose/c.per>maxU+0.001;
   if(over){line.textContent=fmt(dose)+' '+unitLabel(c.du)+' is more than one 1 mL syringe holds on this vial. Check the dose unit.';range.setAttribute('aria-valuetext',line.textContent);return;}
   line.textContent=fmt(dose)+' '+unitLabel(c.du)+altDose(dose,c.du)+' = '+fmtUnits(units)+' on a '+c.desc;
  }else{val.textContent='';line.textContent='Move the slider or type a dose to see how many units to pull.';}
  range.setAttribute('aria-valuetext',line.textContent);
 }
 /* Called by the form for every typed field. Returns true when handled. */
 function onField(host,d,key){
  if(!block(host))return false;
  if(key==='draw'){refresh(host,d,'draw');return true;}
  if(key==='dose'||key==='unit'||key==='recon'||key==='vial'){refresh(host,d,key==='dose'?'dose':key);return true;}
  return false;
 }
 document.addEventListener('input',function(e){
  var t=e.target;if(!t||!t.classList||!t.classList.contains('dsl-range')||!cur)return;
  refresh(cur.host,cur.d,'slider');
 });
 var css=document.createElement('style');
 css.textContent=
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
 '.dsl-line{margin:8px 0 0;padding:9px 10px;border-radius:8px;background:var(--gold-soft,#f4ecd6);color:var(--ink,#111);font:600 14px/1.45 var(--sans,Montserrat,Arial,sans-serif)}'+
 '.dsl-line:empty{display:none}'+
 '.dsl-note{margin:8px 0 0;font:400 12px/1.5 var(--sans,Montserrat,Arial,sans-serif);color:var(--muted,#6b665a)}.dsl-note[hidden]{display:none}'+
 '@media(max-width:480px){.dsl-range{height:52px}.dsl-range::-webkit-slider-thumb{width:40px;height:40px;margin-top:-15px}.dsl-range::-moz-range-thumb{width:34px;height:34px}}';
 document.head.appendChild(css);
 window.BLDoseSlider={mount:mount,refresh:refresh,onField:onField,calc:calc};
})();
