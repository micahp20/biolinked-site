/* Personal schedule pilot. Uses the existing member state, permissions and save path. */
(function(){
 'use strict';
 var drafts={}, addDraft=null;
 var units=['mg','mcg','iu','g','tab','cap','mL'];
 var days=[1,2,3,4,5,6,0], dayNames=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
 function editable(){return true;}
 document.documentElement.classList.remove('gk-viewonly');
 function find(id){return gkState.compounds.find(function(c){return c.id===id;});}
 /* Before the new editor, calculator-added rows were stored only in the
    legacy schedule. Build an editable copy ONLY when that row is opened.
    Save continues through gkSyncAdded/saPut; simply viewing changes no dose. */
 function findForEdit(id){
  var existing=find(id);if(existing)return existing;
  if(!/^sa-/.test(id)||typeof schRows!=='function')return null;
  var row=(schRows()||[]).find(function(r){return 'sa-'+String(r.sa||r.n)===id;});
  if(!row)return null;
  var dose=String(row.d||'').match(/^\s*(\d+(?:\.\d+)?)\s*(mg|mcg|iu|g|tab|cap|ml)\b/i);
  var rec=(row.sa&&typeof saGet==='function'&&saGet()[row.sa])||{};
  var vial=rec.v||String(row.n||'').split(' · ')[1]||'Custom';
  var c={id:id,name:row.n,vial:vial,sa:row.sa||null,runWeeks:rec.rw==null?null:rec.rw,dose:dose?Number(dose[1]):0,
   unit:dose?(dose[2].toLowerCase()==='ml'?'mL':dose[2].toLowerCase()):'mg',
   draw:String(tidyDraw(row.u||'')),recon:String(row.rec||''),
   days:typeof gkLegacyDays==='function'?gkLegacyDays(row):[gkState.selected],
   block:row.b==='PM'?'PM':'AM',active:true,step:0.25,foundation:false};
  gkState.compounds.push(c);
  return c;
 }
 /* An added compound lives in the 'schedule' sync kind (payload.add); update that record. */
 function saPutAdded(c){
  if(typeof saPut!=='function'||typeof saGet!=='function')return false;
  var prev=saGet()[c.sa];if(!prev||prev.del)return false;
  var unit=String(c.unit).toLowerCase()==='iu'?'IU':c.unit;
  var it={};for(var k in prev)if(k!=='updated_at')it[k]=prev[k];
  it.d=gkFmt(c.dose)+(unit?' '+unit:'');it.u=c.draw&&c.draw!=='—'?c.draw:'';it.rec=c.recon||'';it.b=c.block==='PM'?'PM':'AM';it.days=c.days.slice();
  if(c.vial&&c.vial!=='Custom')it.v=c.vial;it.rw=c.runWeeks==null?null:c.runWeeks;
  saPut(it);try{if(typeof renderDoses==='function')renderDoses();}catch(_){}return true;
 }
 function dropTemp(id){gkState.compounds=gkState.compounds.filter(function(x){return x.id!==id;});}
 function focusRow(id){var b=Array.from(document.querySelectorAll('[data-pe-open]')).find(function(el){return el.getAttribute('data-pe-open')===id;});if(b){b.focus();b.scrollIntoView({block:'nearest'});}}
 function vialFor(c){var v=String(c.vial||'');if(/^\s*\d+(?:\.\d+)?\s*(mg|mcg|iu)\b/i.test(v))return v;var bare=v.match(/^\s*(\d+(?:\.\d+)?)\s*$/);if(bare)return bare[1]+' '+(String(c.unit||'').toLowerCase()==='iu'?'iu':'mg');var any=v.match(/(\d+(?:\.\d+)?)\s*(mg|mcg|iu)\b(?!\s*\/)/i);if(any)return any[1]+' '+any[2];var m=String(c.name||'').match(/[·-]\s*(\d+(?:\.\d+)?\s*(?:mg|mcg|iu))\b(?!\s*\/)/i);return m?m[1].replace(/\s+/g,' '):v;}
 /* Blank recon on a saved card: use the Master Dosing sheet's BAC for the same compound and vial size. */
function sheetRecon(c){var v=String(vialFor(c)||''),m=v.match(/(\d+(?:\.\d+)?)\s*(mg|mcg|iu)\b(?!\s*\/)/i);if(!m)return '';
 var nm=String(c.name||'').split('\u00b7')[0].replace(/:.*/,'').trim().toLowerCase();if(!nm)return '';
 var rows=(window.BL_DOSING||[]).filter(function(g){var gm=String(g.vial||'').match(/^\s*(\d+(?:\.\d+)?)\s*(mg|mcg|iu)\b/i),gn=String(g.name||'').toLowerCase();
  return gm&&Number(gm[1])===Number(m[1])&&(gn===nm||gn.indexOf(nm)===0||nm.indexOf(gn)===0);});
 var b=rows.length?String(rows[0].bac||'').match(/^\s*(\d+(?:\.\d+)?)\s*m[lL]\b/):null;return b?b[1]+' mL':'';}
/* Staff-only wording that must never show to a client (the value itself is unchanged). */
function clientText(t){return String(t==null?'':t).replace(/\s*[\(\[]\s*(?:assumed|assumption|tbd|todo|confirm with micah|ask micah)[^\)\]]*[\)\]]\s*$/i,'').trim();}
/* Stored draws like "11units", "11 units", "11 u" mean "11u": show and edit them that way instead of erroring. */
function cleanDraw(v){var m=String(v==null?'':v).trim().match(/^(~?)\s*(\d+(?:\.\d+)?)\s*(?:u|units?)?\s*$/i);return m?m[1]+m[2]+'u':'';}
function tidyDraw(v){var c=cleanDraw(v);return c||(v==null?'':v);}
/* Master-list placeholder text instead of a volume ("per recon", "TBD") counts as missing, so the field is blank and the slider prompts for the mL. Real notes (oil, pre-mixed, oral) are kept. */
function usableRecon(t){t=String(t==null?'':t).trim();if(!t)return '';return /^(?:per\s+recon\w*|per\s+vial|per\s+plan|tbd|varies|\u2014|-)$/i.test(t)?'':t;}
function fields(c){var rc=usableRecon(clientText(c.recon)),sr=rc.trim()?'':sheetRecon(c);return {vial:vialFor(c),dose:c.dose,unit:c.unit,draw:tidyDraw(c.draw||''),recon:rc||sr,reconFromSheet:!!sr,runWeeks:c.runWeeks==null?'':c.runWeeks,days:(c.days||[]).slice(),block:c.block==='PM'?'PM':'AM'};}
 function draft(c){if(!drafts[c.id]){drafts[c.id]=fields(c);drafts[c.id].base=JSON.stringify(fields(c));drafts[c.id].name=c.name||'';}return drafts[c.id];}
/* "Protocol" values for a compound already on the schedule: the page seed, or the Master guide row for entries added from the master list. */
 function protocolFor(c){
  var seed=(window.gkSeed&&gkSeed.compounds||[]).find(function(s){return s.id===c.id;});
  if(seed)return {dose:seed.dose,unit:seed.unit,draw:seed.draw,recon:typeof seed.recon==='string'?seed.recon:null,days:seed.days.slice(),block:seed.block};
  var nm=String(c.name||'').split('·')[0].trim().toLowerCase(),vial=String(vialFor(c)).trim().toLowerCase();
  var list=(window.BL_DOSING||[]).filter(function(g){return String(g.name).toLowerCase()===nm;});
  var g=list.find(function(x){return String(x.vial||'').trim().toLowerCase()===vial;});
  if(!g)return null;
  var m=String(g.dose||'').replace(/,/g,'').match(/(\d*\.?\d+)\s*(mcg|mg|iu|g|tab|cap|ml)\b/i),u=String(g.units||'').match(/^\s*(\d+(?:\.\d+)?)\s*u?\s*$/i);
  if(!m)return null;
  var bac=window.BLDoseSlider&&isFinite(BLDoseSlider.reconMl(g.bac))?g.bac:null;
  return {dose:Number(m[1]),unit:m[2].toLowerCase()==='ml'?'mL':m[2].toLowerCase(),draw:u?u[1]+'u':null,recon:bac};
 }
 function definition(c){var e=window.BLProtocolCopy&&BLProtocolCopy.find(c.name);if(e)return '<strong>'+esc(e.label)+'.</strong> '+esc(e.definition);var g=guideFor(c);return g&&g.purpose?esc(g.purpose):'No description is available for this personal entry.';}
 function guideFor(c){var name=String(c.name||'').split('·')[0].trim().toLowerCase();return (window.BL_DOSING||[]).find(function(g){return String(g.name).toLowerCase()===name;});}
 function control(label,field,value,type){return '<label class="pe-field"><span>'+label+'</span><input data-pe-field="'+field+'" type="'+(type||'text')+'"'+(type==='number'?' inputmode="decimal" min="0" step="any"':'')+' value="'+esc(value)+'"></label>';}
 function form(d){return '<div class="pe-grid">'+control('Dose','dose',d.dose,'number')+'<label class="pe-field"><span>Dose unit</span><select data-pe-field="unit">'+units.map(function(u){return '<option value="'+u+'"'+(d.unit===u?' selected':'')+'>'+esc(u==='iu'?'IU':u)+'</option>';}).join('')+'</select></label>'+control('Draw / tablets','draw',d.draw)+'</div>'+control('Reconstitution (if applicable)','recon',d.recon)+control('Planned weeks (optional)','runWeeks',d.runWeeks==null?'':d.runWeeks,'number')+'<p class="pe-help">Planned weeks are a reference. The compound stays scheduled until you remove it.</p>'+
 '<p class="pe-help">Dose and draw must match your vial. A new draw is calculated only when the vial strength and reconstitution are known.</p>'+
 '<fieldset class="pe-days"><legend>Your days</legend>'+(d.daysNote?'<p class="pe-daynote">'+esc(d.daysNote)+'</p>':'')+'<div>'+days.map(function(i){return '<label><input type="checkbox" data-pe-day="'+i+'"'+(d.days.indexOf(i)>=0?' checked':'')+'><span>'+dayNames[i]+'</span></label>';}).join('')+'</div></fieldset>'+
 '<fieldset class="pe-time"><legend>Timing</legend><div>'+['AM','PM'].map(function(b){return '<button type="button" data-pe-time="'+b+'" aria-pressed="'+(d.block===b)+'">'+(b==='AM'?(((window.CMP||[]).some(function(x){return x&&x.n===d.name&&/fasted/i.test(x.c||'');}))?'Morning (fasted)':'Morning'):'Night')+'</button>';}).join('')+'</div></fieldset>';
 }
 gkArchiveView=function(items){return items.map(function(c){return '<article class="gk-card"><div class="gk-row"><div><div class="gk-name">'+esc(c.name)+'</div><div class="gk-meta">'+esc(gkFmt(c.dose)+' '+c.unit+' · '+gkDayText(c.days))+'</div></div><button class="edit" data-gkrestore="'+esc(c.id)+'">Add back</button></div></article>';}).join('');};
 function panel(c){var d=draft(c);return '<div class="ed-pan open pe-panel" id="pe-panel-'+esc(c.id)+'" data-pe-id="'+esc(c.id)+'"><details class="pe-about pe-more"><summary>What this compound is</summary><p>'+definition(c)+'</p></details>'+
 form(d)+'<p class="pe-error" role="alert" hidden></p><div class="pe-actions"><button type="button" class="pe-save" data-pe-action="save">Save changes</button><button type="button" data-pe-action="cancel">Cancel</button></div>'+(protocolFor(c)?'<button type="button" class="pe-reset" data-pe-action="reset">Reset to protocol</button>':'')+'<button type="button" class="pe-remove" data-pe-action="remove">Remove from schedule</button>'+'</div>';}
 gkCard=function(c){var open=gkState.open===c.id, name=c.name;
  if(/^\s*\d/.test(c.vial||'')&&name.toLowerCase().indexOf(String(c.vial).toLowerCase())<0)name+=' · '+cardVial(c)+(/iu/i.test(cardVial(c))?' vial':'');
  var real=find(c.id), canEdit=!!real || /^sa-/.test(c.id||'');
  return '<div class="pe-item"><button type="button" class="drow pe-head'+(c.block==='PM'?' pm':'')+'" data-nm="'+esc(c.name)+'" data-pe-open="'+esc(c.id)+'" aria-expanded="'+open+'" aria-controls="pe-panel-'+esc(c.id)+'"><span class="uu">'+esc(c.draw&&c.draw!=='—'?tidyDraw(c.draw):gkFmt(c.dose)+' '+c.unit)+'</span><span class="pe-title"><span class="nm">'+esc(name)+'</span><span class="mt">'+esc([(gkFmt(c.dose)+' '+c.unit).trim(),gkDayText(c.days)].filter(Boolean).join(' · '))+'</span></span>'+(canEdit?'<span class="pe-chevron" aria-hidden="true">⌄</span>':'')+'</button>'+(open&&real?panel(real):'')+'</div>';
 };
 gkDayView=function(rows){var html='';['AM','PM'].forEach(function(block){var list=rows.filter(function(c){return c.block===block;});html+='<div class="seclbl">'+(block==='AM'?'Morning':'Night')+'<span class="cnt">'+list.length+' COMPOUND'+(list.length===1?'':'S')+'</span></div><div class="dgrp">'+(list.length?list.map(gkCard).join(''):'<p class="pe-no-doses">Nothing scheduled '+(block==='AM'?'this morning':'tonight')+'.</p>')+'</div>';});return html+gkMedsSection();};

 /* A plain number in the recon field counts as mL. */
function reconMl(txt){var m=String(txt==null?'':txt).match(/^\s*(\d*\.?\d+)\s*(?:m[lL]\b|(?![a-zA-Z]))/);return m?Number(m[1]):NaN;}
function drawFrom(d,c){
  var m=String(vialFor(c)).match(/^\s*(\d+(?:\.\d+)?)\s*(mg|mcg|iu)\s*\/\s*m[lL]/i), concentration, vu;
  if(m){concentration=Number(m[1]);vu=m[2].toLowerCase();}
  else{m=String(vialFor(c)).match(/^\s*(\d+(?:\.\d+)?)\s*(mg|mcg|iu)\b(?!\s*\/)/i);var rv=reconMl(d.recon);if(!m||!(rv>0))return null;concentration=Number(m[1])/rv;vu=m[2].toLowerCase();}
  var du=String(d.unit).toLowerCase(), dose=Number(d.dose);if(!(dose>0&&concentration>0))return null;
  if(vu==='iu'||du==='iu'){if(vu!==du)return null;}
  else{var scale={g:1000,mg:1,mcg:0.001};if(!scale[vu]||!scale[du])return null;dose=dose*scale[du]/scale[vu];}
  return Math.round(dose/concentration*100*100)/100;
 }
 function autoDraw(d,c,host){if(window.BLDoseSlider&&host.querySelector('.dsl')){BLDoseSlider.refresh(host,d,'dose');return;}var n=drawFrom(d,c);if(n!=null){d.draw=n+'u';var input=host.querySelector('[data-pe-field="draw"]');if(input)input.value=d.draw;}}
 function error(host,message){var el=host.querySelector('.pe-error');el.textContent=message;el.hidden=false;}
 /* A day/timing/weeks-only edit keeps the dose, unit, draw and recon exactly as
    stored, so those checks are skipped: the stored protocol values are the
    source of truth and must not block saving a day change. Dose fields are
    validated only when the client changes one of them. */
 function doseUnchanged(d){
  if(!d||!d.base)return false;var b;try{b=JSON.parse(d.base);}catch(_){return false;}
  function t(v){return String(v==null?'':v).trim();}
  if(window.BLDoseSlider&&BLDoseSlider.isRamp(b.draw))return true; /* stepped dose: fields are read-only, so only days/timing/weeks can change */
  return t(d.dose)===t(b.dose)&&d.unit===b.unit&&t(d.draw)===t(b.draw)&&t(d.recon)===t(b.recon);
 }
 function valid(d,c,host){
  if(!doseUnchanged(d)){var pm=window.BLDoseSlider&&BLDoseSlider.problem(host,d);if(pm){error(host,pm);return false;}}
  if(doseUnchanged(d)){
   if(!d.days.length){error(host,'Choose at least one day, or remove this compound.');return false;}
   if(d.runWeeks!==''&&d.runWeeks!=null&&(!Number.isInteger(Number(d.runWeeks))||Number(d.runWeeks)<1)){error(host,'Enter a whole number of weeks, or leave it blank.');return false;}
   return true;
  }
  if(!Number.isFinite(Number(d.dose))||!(Number(d.dose)>0)){error(host,'Enter a dose greater than zero.');return false;}
  if(!d.days.length){error(host,'Choose at least one day, or remove this compound.');return false;}
  var vialType=String(vialFor(c)).match(/\b(mg|mcg|iu)\b/i), expectedUnit=vialType?vialType[1].toLowerCase():c.unit;
  if((expectedUnit==='iu'&&d.unit!=='iu')||(expectedUnit!=='iu'&&vialType&&d.unit==='iu')){error(host,'IU cannot be converted to a mass dose. Use the unit type on your vial.');return false;}
  var volume=String(d.recon||'').match(/(-?\d+(?:\.\d+)?)\s*m[lL]\b/)||String(d.recon||'').match(/^\s*(-?\d*\.?\d+)\s*$/);if(volume&&!(Number(volume[1])>0)){error(host,'Enter a reconstitution volume greater than zero.');return false;}
  if(d.runWeeks!==''&&d.runWeeks!=null&&(!Number.isInteger(Number(d.runWeeks))||Number(d.runWeeks)<1)){error(host,'Enter a whole number of weeks, or leave it blank.');return false;}
  if(units.indexOf(d.unit)<0){error(host,'Choose a dose unit.');return false;}
  if(!String(d.draw||'').trim()&&c.draw&&c.draw!=='—'){error(host,'Enter the draw or tablet quantity for this dose.');return false;}
  var expected=drawFrom(d,c), actual=String(d.draw||'').match(/^\s*~?\s*(\d+(?:\.\d+)?)\s*u\s*$/i);
  if(actual&&!(Number(actual[1])>0)){error(host,'Enter a syringe draw greater than zero.');return false;}
  if(expected!=null&&actual&&Math.abs(Number(actual[1])-expected)>0.26){error(host,'Dose and draw do not match this vial and reconstitution. Expected draw: '+expected+'u. Check your entries.');return false;}
  if(expected==null&&/u\s*$/i.test(c.draw||'')&&(Number(d.dose)!==Number(c.dose)||d.unit!==c.unit)&&d.draw===c.draw){error(host,'Update the syringe draw to match your new dose. Use the Calculator if you need to check it.');return false;}
  return true;
 }
 /* Shared save for the editor's Save and Reset to protocol. A day/timing-only edit never touches dose, draw or recon. */
 function saveEdit(c,d,host,msg){
   if(window.BLDoseSlider&&!doseUnchanged(d))BLDoseSlider.normalize(host,d);
   if(JSON.stringify(fields(c))!==d.base){error(host,'This entry changed while you were editing. Close and reopen it to use the latest values.');return false;}
   if(!valid(d,c,host))return false;
   if(doseUnchanged(d))Object.assign(c,{days:d.days.slice().sort(),block:d.block,runWeeks:d.runWeeks===''||d.runWeeks==null?null:Number(d.runWeeks)});
   else Object.assign(c,{dose:Number(d.dose),unit:d.unit,draw:String(d.draw||'').trim()||'\u2014',recon:String(d.recon||'').trim(),days:d.days.slice().sort(),block:d.block,runWeeks:d.runWeeks===''||d.runWeeks==null?null:Number(d.runWeeks)});
   if(c.days.indexOf(gkState.selected)<0)gkState.selected=c.days[0];
   var say=function(){if(window.BLDoseSlider)BLDoseSlider.toast(msg,6500);else gkToast(msg);};
   if(c.sa&&saPutAdded(c)){delete drafts[c.id];dropTemp(c.id);gkState.open=null;gkCacheLocal();gkRender();say();return true;}
   if(typeof gkLegacyEdit==='function')gkLegacyEdit(c);
   if(typeof gkSyncAdded==='function')gkSyncAdded(c,c.active===false);
   delete drafts[c.id];gkState.open=null;gkSave(true);gkRender();focusRow(c.id);say();
   return true;
 }
 /* Master guide line without repeats ("daily PM · daily PM" -> "daily PM"). */
function guideParts(list){var out=[];list.forEach(function(x){x=String(x==null?'':x).trim();if(!x)return;var k=x.toLowerCase();if(out.some(function(o){var l=o.toLowerCase();return l===k||l.indexOf(k)>=0;}))return;out=out.filter(function(o){return k.indexOf(o.toLowerCase())<0;});out.push(x);});return out.join(' · ');}
/* Plain cue under "Your days": where the starting days came from, and that they can be changed. */
function daysNote(freq){var f=String(freq||'').trim(),known=/daily|every|alternate|\bm\s*\/\s*w\s*\/\s*f\b|\b(mon|tue|wed|thu|fri|sat|sun)/i.test(f);var dd=sourceDays(f);var names=[1,2,3,4,5,6,0].filter(function(i){return dd.indexOf(i)>=0;}).map(function(i){return dayNames[i];});var txt=dd.length===7?'Every day':names.join(', ');return known?'Starting days come from the master guide ("'+f+'"): '+txt+'. Check them and tap any day to change it.':'The master guide does not list days for this one, so '+txt+' is only a starting point. Tap the days you actually take it.';}
/* Days from the master sheet's Timing / Schedule cell; nothing usable -> Mon-Fri (protocol default). */
 function sourceDays(freq){if(typeof window.blSheetDays==='function')return window.blSheetDays(freq);var f=String(freq||'').replace(/[–—]/g,'-');if(/every other|alternate/i.test(f))return [1,3,5];if(/\bdaily\b|every day|run straight/i.test(f))return [0,1,2,3,4,5,6];if(/\bm\s*\/\s*w\s*\/\s*f\b|mon\w*\W+wed\w*\W+fri/i.test(f))return [1,3,5];if(/mon\w*\s*(\+|&|and|\/|,)\s*thu/i.test(f))return [1,4];return [1,2,3,4,5];}
 var addSheet=document.createElement('div');addSheet.className='sheet';addSheet.id='s-pe-add';addSheet.innerHTML='<div class="stop"><button type="button" class="bk" data-pe-action="close-add">‹ Schedule</button><div class="ttl">Add compound</div></div><div class="pad"><h1 class="scrn">Add compound</h1><div id="pe-add-host"></div></div>';document.querySelector('.device').appendChild(addSheet);
 function optLabel(g){var v=String(g.vial||'');return /\biu\b/i.test(v)?g.name+' · '+v.replace(/\biu\b/i,'IU')+' vial':g.name+' · '+v;}
function cardVial(c){var v=String(vialFor(c)||'');return v.replace(/\biu\b/i,'IU');}
/* Master guide dose for this client: "2iu men / 1iu women" uses the page's client sex (men's when unknown). */
 function sexDose(txt){var s=String(txt||'').replace(/,/g,''),fem=false;try{fem=typeof nutState!=='undefined'&&nutState&&/^f/i.test(String(nutState.sex||''));}catch(_){}
  if(fem){var w=s.match(/(\d*\.?\d+)\s*(mcg|mg|iu|g)\s*women\b/i);if(w)return w;}
  return s.match(/(\d*\.?\d+)\s*(mcg|mg|iu|g|tab|cap|ml)\b/i);}
function addView(){
  var d=addDraft, host=document.getElementById('pe-add-host');
  host.innerHTML='<div class="pe-add-mode"><button type="button" data-pe-mode="master" aria-pressed="'+(d.mode==='master')+'">From master list</button><button type="button" data-pe-mode="manual" aria-pressed="'+(d.mode==='manual')+'">Add manually</button></div>'+
   (d.mode==='master'?'<label class="pe-field"><span>Compound and vial strength</span><select id="pe-master"><option value="">Choose a compound…</option>'+(window.BL_DOSING||[]).map(function(g,i){return {g:g,i:i};}).sort(function(a,b){return (a.g.name+' '+a.g.vial).localeCompare(b.g.name+' '+b.g.vial);}).map(function(x){return '<option value="'+x.i+'"'+(d.guide===x.i?' selected':'')+'>'+esc(optLabel(x.g))+'</option>';}).join('')+'</select></label>':control('Compound name','name',d.name)+control('Vial strength / form','vial',d.vial))+
   (d.mode==='master'&&d.guide==null?'':(d.mode==='master'?'<div class="pe-about"><p class="pe-guide"><strong>Master guide:</strong> '+esc(d.guideText)+'</p><details class="pe-more"><summary>About this compound</summary><p>'+definition(d)+'</p><p class="pe-help">Review the fields and choose your days before adding.</p></details></div>':'')+form(d)+'<p class="pe-error" role="alert" hidden></p><div class="pe-actions"><button type="button" class="pe-save" data-pe-action="add">Add to schedule</button><button type="button" data-pe-action="close-add">Cancel</button></div>');
  if(window.BLDoseSlider)BLDoseSlider.mount(host,d);
 }
 function openAdd(){addDraft={mode:'master',guide:null,name:'',vial:'',dose:'',unit:'mg',draw:'',recon:'',runWeeks:'',days:[],block:'AM',daysNote:'Tap the days you take it. Nothing is chosen for you yet.'};addView();sheet('pe-add');toTop();}
function toTop(){var go=function(){try{window.scrollTo(0,0);if(document.scrollingElement)document.scrollingElement.scrollTop=0;document.documentElement.scrollTop=0;document.body.scrollTop=0;}catch(e){}[addSheet,addSheet.querySelector('.pad'),document.querySelector('.device')].forEach(function(e){if(e)e.scrollTop=0;});};go();requestAnimationFrame(go);setTimeout(go,120);}
 /* Engine-only portals use this same form for calculator adds, rather than
    dropping them into the unrelated legacy schedule store. */
 window.BLAddCalculatorSchedule=function(c){
  addDraft={mode:'manual',guide:null,name:c.name,vial:c.vial,dose:c.dose,unit:c.unit,draw:c.draw,recon:c.recon,runWeeks:'',days:c.days.slice(),block:c.block};
  addView();sheet('pe-add');toTop();
 };

 document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#gkAddBtn')){e.preventDefault();e.stopImmediatePropagation();openAdd();}},true);
 document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-pe-open')){var id=b.getAttribute('data-pe-open');if(!findForEdit(id))return;if(gkState.open===id){delete drafts[id];gkState.open=null;}else{if(gkState.open)delete drafts[gkState.open];gkState.open=id;draft(find(id));}gkCacheLocal();gkRender();focusRow(id);return;}
  if(b.hasAttribute('data-pe-mode')){if(!editable()||!addDraft)return;addDraft.mode=b.getAttribute('data-pe-mode');addView();return;}
  var host=b.closest('[data-pe-id]')||b.closest('#pe-add-host'), d=host?(host.id==='pe-add-host'?addDraft:drafts[host.getAttribute('data-pe-id')]):null;
  if(b.hasAttribute('data-pe-time')&&d&&editable()){d.block=b.getAttribute('data-pe-time');host.querySelectorAll('[data-pe-time]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});return;}
  var action=b.getAttribute('data-pe-action');if(!action)return;
  if(action==='close-add'){addDraft=null;closeSheet();return;}
  if(!host||!d||!editable())return;
  var c=host.id==='pe-add-host'?null:find(host.getAttribute('data-pe-id'));
  if(action==='cancel'){delete drafts[c.id];gkState.open=null;gkRender();focusRow(c.id);return;}
  if(action==='remove'&&c.sa&&typeof saRemove==='function'){saRemove(c.sa);delete drafts[c.id];dropTemp(c.id);gkState.open=null;gkCacheLocal();try{if(typeof renderDoses==='function')renderDoses();}catch(_){}gkRender();gkToast('Removed from schedule.');return;}
  if(action==='remove'){c.active=false;if(typeof gkLegacySetOn==='function')gkLegacySetOn(c.name,false);if(typeof gkSyncAdded==='function')gkSyncAdded(c,true);delete drafts[c.id];gkState.open=null;gkSave(true);gkRender();gkToast('Removed from schedule. Use Add back to restore it.');return;}
  if(action==='save'){saveEdit(c,d,host,'Schedule changes saved.');return;}
  if(action==='reset'){
   var pr=protocolFor(c);if(!pr)return;
   if(pr.dose!=null)d.dose=pr.dose;if(pr.unit)d.unit=pr.unit;if(pr.recon!=null)d.recon=pr.recon;if(pr.draw!=null)d.draw=pr.draw;if(pr.days)d.days=pr.days.slice();if(pr.block)d.block=pr.block;
   if(window.BLDoseSlider){if(pr.draw==null)d.draw='';BLDoseSlider.settle(host,d);}
   var label=c.name.split('\u00b7')[0].trim();
   if(!saveEdit(c,d,host,'Reset to protocol and saved: '+label+' '+gkFmt(d.dose)+' '+String(d.unit).replace(/^iu$/i,'IU')+(d.draw&&d.draw!=='\u2014'?' = '+d.draw:'')+'.')){gkRender();}
   return;
  }
  if(action==='add'){
   if(window.BLDoseSlider)BLDoseSlider.normalize(host,d);
   if(!String(d.name||'').trim()){error(host,'Enter a compound name.');return;}
   if(!valid(d,d,host))return;
   var added={id:'man-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6),name:String(d.name).trim(),vial:String(d.vial||'Custom').trim(),dose:Number(d.dose),unit:d.unit,draw:String(d.draw||'').trim()||'—',recon:String(d.recon||'').trim(),days:d.days.slice().sort(),block:d.block,step:0.25,foundation:false,active:true,runWeeks:d.runWeeks===''||d.runWeeks==null?null:Number(d.runWeeks)};
   if(typeof gkSyncAdded==='function' && gkSyncAdded(added)){ gkState.selected=added.days[0];gkState.open=null;addDraft=null;closeSheet();go('sched'); try{ if(typeof renderDoses==='function') renderDoses(); }catch(e){} gkRender(); gkToast('Compound added. Tap its row to edit it.'); return; }
   gkState.compounds.push(added);gkState.selected=added.days[0];gkState.open=null;gkSave(true);addDraft=null;closeSheet();go('sched');gkRender();focusRow(added.id);gkToast('Compound added. Tap its row to edit it.');
  }
 });
 document.addEventListener('change',function(e){
  var t=e.target;if(t.id==='pe-master'&&addDraft){if(t.value===''){addDraft.guide=null;addView();return;}var index=Number(t.value),g=(window.BL_DOSING||[])[index];if(!g)return;var m=sexDose(g.dose);var u=String(g.units||'').match(/^\s*(\d+(?:\.\d+)?)\s*u?\s*$/i),grec=usableRecon(g.bac);Object.assign(addDraft,{guide:index,name:g.vial?g.name+' · '+g.vial:g.name,vial:g.vial||'',dose:m?Number(m[1]):'',unit:m?(m[2].toLowerCase()==='ml'?'mL':m[2].toLowerCase()):'mg',draw:u?u[1]+'u':'',recon:grec,days:sourceDays(g.freq),block:/\bpm\b|night|bed|evening/i.test(g.timing||g.freq||'')?'PM':'AM',runWeeks:(String(g.dur||'').match(/^\s*(\d+)\s*(?:weeks?|wks?)\b/i)||[])[1]||'',reconOrig:grec,halfMarks:false,daysNote:daysNote(g.freq),guideDose:m?Number(m[1]):'',guideUnit:m?(m[2].toLowerCase()==='ml'?'mL':m[2].toLowerCase()):'',guideText:guideParts([g.dose,g.freq,g.timing,g.dur])});addView();var ah=document.getElementById('pe-add-host');if(!window.BLDoseSlider)autoDraw(addDraft,addDraft,ah);return;}
  var host=t.closest&& (t.closest('[data-pe-id]')||t.closest('#pe-add-host'));if(!host||!editable())return;var d=host.id==='pe-add-host'?addDraft:drafts[host.getAttribute('data-pe-id')];if(!d)return;
  if(t.hasAttribute('data-pe-day')){var day=Number(t.getAttribute('data-pe-day'));d.days=t.checked?Array.from(new Set(d.days.concat(day))):d.days.filter(function(v){return v!==day;});}
  if(t.hasAttribute('data-pe-field')){var key=t.getAttribute('data-pe-field');d[key]=t.value;if(window.BLDoseSlider&&BLDoseSlider.onField(host,d,key)){}else if(['dose','unit','recon'].indexOf(key)>=0)autoDraw(d,host.id==='pe-add-host'?d:find(host.getAttribute('data-pe-id')),host);}
 });
 document.addEventListener('input',function(e){if(e.target.hasAttribute&&e.target.hasAttribute('data-pe-field'))e.target.dispatchEvent(new Event('change',{bubbles:true}));});
 /* Mount the slider into whichever existing compound's editor is open. */
 var baseRender=gkRender;
 gkRender=function(){var r=baseRender.apply(this,arguments);try{var id=gkState.open,dd=id&&drafts[id];if(dd&&window.BLDoseSlider){var host=document.getElementById('pe-panel-'+id);if(host){var pr=protocolFor(find(id));if(pr&&pr.dose>0&&dd.guideDose==null){dd.guideDose=pr.dose;dd.guideUnit=pr.unit;}BLDoseSlider.mount(host,dd);}}}catch(e){}return r;};
 gkRender();
})();

