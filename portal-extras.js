/* Shared portal extras matching the mpauldino reference:
   1) "Keep BioLinked one tap away" Add to Home Screen nudge at the top of the
      page scroller, shown outside an installed app until dismissed.
   2) "Easy reading" card (Bigger text / High contrast) on the Nutrition tab,
      just above the research-use note, applied to Nutrition and Workout.
   Both settings live only on this device, under this client's own storage
   prefix (KP, e.g. "ejirikils-app-"), so pages never share them. */
(function(){
 var slug=(location.pathname.split('/')[1]||'portal');
 var P=(typeof KP==='string'&&KP)?KP:('bl-'+slug+'-');
 function lsGet(k){try{return localStorage.getItem(P+k);}catch(e){return null;}}
 function lsSet(k,v){try{localStorage.setItem(P+k,v);}catch(e){}}

 /* ---------- Add to Home Screen ---------- */
 function a2hs(){
  var el=document.getElementById('a2hs'), sc=document.getElementById('scroll');
  if(!el||!sc) return;
  if(el.parentNode!==sc||sc.firstElementChild!==el) sc.insertBefore(el,sc.firstChild);
  if(!el.querySelector('.a2hs-keep')){
   el.innerHTML='<div class="tx"><b>Keep BioLinked one tap away.</b> Add it to your Home Screen and your protocol opens full screen, like an app.'+
    ' <span class="a2hs-ios" id="a2hsIos" hidden>Tap <span class="a2hs-shr">&#8682;</span> Share, then &ldquo;Add to Home Screen.&rdquo;</span>'+
    ' <span class="a2hs-keep">Keep the link we texted you &mdash; it is your key, and it is how your schedule follows you to a new phone.</span></div>'+
    '<button class="x" id="a2hsX" aria-label="Dismiss">&times;</button>';
  }
  var installed=window.navigator.standalone===true||['standalone','fullscreen','minimal-ui'].some(function(m){try{return window.matchMedia('(display-mode: '+m+')').matches;}catch(e){return false;}});
  if(installed){ el.classList.remove('on'); return; }
  if(lsGet('a2hs')==='1'){ el.classList.remove('on'); return; }
  var ua=navigator.userAgent||'';
  var ios=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1&&!/Android/i.test(ua));
  if(ios){ var l=document.getElementById('a2hsIos'); if(l) l.hidden=false; }
  var x=document.getElementById('a2hsX');
  if(x&&!x._blx){ x._blx=1; x.addEventListener('click',function(){ el.classList.remove('on'); lsSet('a2hs','1'); }); }
  setTimeout(function(){ if(lsGet('a2hs')!=='1') el.classList.add('on'); },1200);
 }

 /* ---------- Easy reading ---------- */
 function prefs(){ try{ var u=JSON.parse(lsGet('easyread')||'{}'); return {big:!!u.big,hc:!!u.hc}; }catch(e){ return {big:false,hc:false}; } }
 function apply(){
  var u=prefs();
  ['v-nutr','v-work'].forEach(function(id){ var v=document.getElementById(id); if(!v) return;
   if(v.classList.contains('wk-big')!==u.big) v.classList.toggle('wk-big',u.big);
   if(v.classList.contains('wk-hc')!==u.hc) v.classList.toggle('wk-hc',u.hc); });
 }
 function card(){
  var u=prefs();
  return '<div class="n2-card" id="bl-easyread"><div class="n2-eb">Easy reading · same setting as Workout</div>'+
   '<div class="n2-tog"><span>Bigger text</span><button class="n2-sw'+(u.big?' on':'')+'" role="switch" aria-checked="'+u.big+'" aria-label="Bigger text" data-blui="big"></button></div>'+
   '<div class="n2-tog"><span>High contrast</span><button class="n2-sw'+(u.hc?' on':'')+'" role="switch" aria-checked="'+u.hc+'" aria-label="High contrast" data-blui="hc"></button></div></div>';
 }
 function inject(){
  var host=document.getElementById('n2body'); if(!host) return;
  if(host.querySelector('[data-n2ui]')) return; /* page already draws its own card */
  var old=document.getElementById('bl-easyread');
  var note=null; for(var i=0;i<host.children.length;i++){ var c=host.children[i]; if(c.classList&&c.classList.contains('n2-note')){ note=c; break; } }
  if(!note) return;
  if(old&&old.parentNode===host&&old.nextElementSibling===note) return;
  if(old) old.parentNode.removeChild(old);
  note.insertAdjacentHTML('beforebegin',card());
 }
 document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest&&e.target.closest('[data-blui]'); if(!b) return;
  e.preventDefault(); e.stopPropagation();
  var u=prefs(), k=b.getAttribute('data-blui'); u[k]=!u[k];
  lsSet('easyread',JSON.stringify(u));
  b.classList.toggle('on',u[k]); b.setAttribute('aria-checked',String(u[k]));
  apply();
 },true);
 function boot(){
  a2hs(); inject(); apply();
  var host=document.getElementById('n2body');
  if(host&&window.MutationObserver) new MutationObserver(function(){ inject(); }).observe(host,{childList:true});
  ['v-nutr','v-work'].forEach(function(id){ var v=document.getElementById(id);
   if(v&&window.MutationObserver) new MutationObserver(function(){ apply(); }).observe(v,{attributes:true,attributeFilter:['class']}); });
 }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();

/* Checkbox cart: select unpaid quotes and pay once (Elizabeth Price pattern).
   Which clients get it, each quote's merchandise total, and whether card /
   Apple Pay is offered all come from /cart-config.json, the same file the
   create-payment-intent edge function charges from. Shipping and the standard
   $4.99 BAC water are charged once per order (AGENTS.md). */
(function () {
  var slug=location.pathname.split('/')[1];
  if(!slug || !document.getElementById('paylist')) return;
  fetch('/cart-config.json?v=1',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(function(cfg){
    var me=cfg&&cfg.clients&&cfg.clients[slug];
    var go=function(){start(cfg,me);};
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',go); else go();
  }).catch(function(){
    var go=function(){start(null,null);};
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',go); else go();
  });
  function start(cfg,me){
  var SHIP=cfg&&cfg.shipping_cents, BAC=cfg&&cfg.standard_bac_cents, FEE=cfg&&cfg.card_fee_pct;
  var byIndex={}; if(me) me.quotes.forEach(function(q){byIndex[q.i]=q});
  var CPI_FN='https://bfjydzealeethhcpdfxl.supabase.co/functions/v1/create-payment-intent';
  var ADDRKEY='bl-quote-address-'+slug, CONTACTKEY='bl-quote-contact-'+slug, NAMEKEY='bl-quote-name-'+slug;
  var quoteRecording=false, PENDKEY='bl-quote-sent-pending-'+slug;
  function setPending(v){try{if(v)localStorage.setItem(PENDKEY,JSON.stringify(v));else localStorage.removeItem(PENDKEY);}catch(e){}}
  function getPending(){try{var v=JSON.parse(localStorage.getItem(PENDKEY)||'null');return v&&Date.now()-v.t<172800000?v:null;}catch(e){return null;}}
  function qel(id){return document.getElementById(id);}
  function isEmail(s){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s||'').trim());}
  function pageName(){try{var w=document.querySelector('.who .wn');return w?w.textContent.trim():'';}catch(e){return '';}}
  function loadDraft(){
    var d={name:'',email:'',shipname:'',line1:'',line2:'',city:'',state:'',postal_code:''};
    try{var a=JSON.parse(localStorage.getItem(ADDRKEY)||''); if(a&&typeof a==='object') Object.assign(d,a);}catch(e){}
    /* no quote address on this device yet: reuse this client's Shop / Order checkout address */
    if(!d.line1){try{var sa=JSON.parse(localStorage.getItem('bl-shop-address-'+slug)||''); if(sa&&typeof sa==='object'){['line1','line2','city','state','postal_code'].forEach(function(f){if(typeof sa[f]==='string')d[f]=sa[f];}); if(typeof sa.name==='string'&&sa.name&&!d.shipname)d.shipname=sa.name;}}catch(e){}}
    try{var c=localStorage.getItem(CONTACTKEY)||localStorage.getItem('bl-shop-contact-'+slug); if(c&&/@/.test(c)) d.email=c;}catch(e){}
    try{var n=localStorage.getItem(NAMEKEY); if(n) d.name=n;}catch(e){}
    if(!d.name) d.name=pageName();
    if(!d.shipname) d.shipname=d.name;
    return d;
  }
  function saveDraft(){
    var d=readDetails();
    try{localStorage.setItem(ADDRKEY, JSON.stringify({shipname:d.address.name,line1:d.address.line1,line2:d.address.line2,city:d.address.city,state:d.address.state,postal_code:d.address.postal_code}));}catch(e){}
    try{if(d.contact) localStorage.setItem(CONTACTKEY,d.contact);}catch(e){}
    try{if(d.name) localStorage.setItem(NAMEKEY,d.name);}catch(e){}
  }
  function detailsHTML(){
    var d=loadDraft();
    function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
    return '<div id="bl-quote-details" class="bl-quote-details">'+
      '<div class="seclbl">Your details</div>'+
      '<label>Name<input id="bl-q-name" autocomplete="name" value="'+esc(d.name)+'"></label>'+
      '<label>Email<input id="bl-q-email" type="email" autocomplete="email" inputmode="email" placeholder="We will send your confirmation here" value="'+esc(d.email)+'"></label>'+
      '<div class="seclbl">Shipping address</div>'+
      '<div id="bl-quote-address">'+
        '<label>Ship-to name<input id="bl-q-shipname" autocomplete="shipping name" value="'+esc(d.shipname||d.name)+'"></label>'+
        '<label>Street address<input id="bl-q-line1" autocomplete="shipping address-line1" value="'+esc(d.line1)+'"></label>'+
        '<label>Apartment / suite (optional)<input id="bl-q-line2" autocomplete="shipping address-line2" value="'+esc(d.line2)+'"></label>'+
        '<label>City<input id="bl-q-city" autocomplete="shipping address-level2" value="'+esc(d.city)+'"></label>'+
        '<div class="addr-row"><label>State<input id="bl-q-state" maxlength="2" autocomplete="shipping address-level1" placeholder="CO" value="'+esc(d.state)+'"></label>'+
        '<label>ZIP code<input id="bl-q-postal" inputmode="numeric" autocomplete="shipping postal-code" placeholder="80516" value="'+esc(d.postal_code)+'"></label></div>'+
      '</div>'+
      '<p style="margin:8px 0 0;font:12px/1.4 Montserrat,sans-serif;color:#6b6458">'+(d.line1?'Please confirm or edit your shipping address before paying. ':'Enter the delivery address before paying. ')+'We will email a confirmation of what you ordered.</p>'+
    '</div>';
  }
  function readDetails(){
    var name=(qel('bl-q-name')&&qel('bl-q-name').value.trim())||'';
    var contact=(qel('bl-q-email')&&qel('bl-q-email').value.trim())||'';
    var address={
      name:((qel('bl-q-shipname')&&qel('bl-q-shipname').value.trim())||name),
      line1:qel('bl-q-line1')?qel('bl-q-line1').value.trim():'',
      line2:qel('bl-q-line2')?qel('bl-q-line2').value.trim():'',
      city:qel('bl-q-city')?qel('bl-q-city').value.trim():'',
      state:qel('bl-q-state')?qel('bl-q-state').value.trim().toUpperCase():'',
      postal_code:qel('bl-q-postal')?qel('bl-q-postal').value.trim():''
    };
    return {name:name,contact:contact,address:address,fulfillment:{method:'shipping',address:address}};
  }
  function validDetails(d){
    return !!(d.name&&isEmail(d.contact)&&d.address.name&&d.address.line1&&d.address.city&&/^[A-Z]{2}$/.test(d.address.state)&&/^\d{5}(-\d{4})?$/.test(d.address.postal_code));
  }
  function markDetails(d){
    function bad(id,on){var el=qel(id); if(el&&el.parentElement) el.parentElement.classList.toggle('bad',!!on);}
    bad('bl-q-name',!d.name); bad('bl-q-email',!isEmail(d.contact));
    bad('bl-q-shipname',!d.address.name); bad('bl-q-line1',!d.address.line1);
    bad('bl-q-city',!d.address.city); bad('bl-q-state',!/^[A-Z]{2}$/.test(d.address.state));
    bad('bl-q-postal',!/^\d{5}(-\d{4})?$/.test(d.address.postal_code));
  }
  function currentQuoteId(){
    var ap=document.querySelector('#i-pay .bl-applepay');
    if(ap&&ap.dataset.quote) return ap.dataset.quote;
    return window.__blQuoteId||'';
  }
  /* same id rule as tools/cart/build_cart_config.py qid() */
  function labelQuoteId(label){
    var m=/^Cycle (\d+)/.exec(String(label||''));
    return m?'cycle-'+m[1]:String(label||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
  }
  function invQuoteId(i){
    if(byIndex[i]&&byIndex[i].id) return byIndex[i].id;
    var o=Array.isArray(window.INV)?window.INV[i]:null;
    return o&&o.label?labelQuoteId(o.label):currentQuoteId();
  }
  window.BLQuoteCheckoutDetails=function(){
    var box=qel('bl-quote-details');
    if(!box) return {ok:false, error:'Add your shipping address and email before paying.'};
    var d=readDetails();
    markDetails(d);
    if(!validDetails(d)) return {ok:false, error:'Add a valid email and shipping address before paying.'};
    saveDraft();
    return {ok:true, name:d.name, contact:d.contact, fulfillment:d.fulfillment};
  };
  function mountQuoteDetails(pay, quoteId){
    if(!pay) return;
    window.__blQuoteId=quoteId||currentQuoteId();
    if(!qel('bl-quote-details')){
      pay.insertAdjacentHTML('afterbegin', detailsHTML());
    }
  }
  function recordQuoteOrder(method){
    var d=window.BLQuoteCheckoutDetails();
    if(!d.ok) return Promise.reject(new Error(d.error));
    var quote=window.__blQuoteId||currentQuoteId();
    if(!quote) return Promise.reject(new Error('This quote could not be recorded. Please message Micah.'));
    return fetch(CPI_FN,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'record',client:slug,quote:quote,name:d.name,contact:d.contact,fulfillment:d.fulfillment,payment:{method:method,sent:true}})})
      .then(function(r){return r.json().then(function(j){if(!r.ok||!j.ok)throw new Error(j.error||'Could not record this order.');return j;});});
  }
  /* Venmo / Zelle on a quote: the shipping address is required before the
     link opens (it opens natively, so iPhone does not block it). Then "I sent my
     <method> payment" records the order and emails the itemized confirmation to the
     client and to Micah, marked pending verification. */
  function firstBad(){var b=document.querySelector('#bl-quote-details .bad input'); if(b){try{b.focus({preventScroll:false});b.scrollIntoView({block:'center'});}catch(e){}}}
  function sentBox(host){
    var box=qel('bl-sent-pay');
    if(box&&host.contains(box)) return box;
    if(box) box.remove();
    box=document.createElement('div'); box.id='bl-sent-pay'; box.className='bl-sent-pay';
    box.innerHTML='<p class="bl-sent-hint">After you send it, tap below so we can email your order confirmation.</p><button type="button" class="paybtn bl-sent-btn"></button><small role="status" class="bl-sent-status" aria-live="polite"></small>';
    host.append(box);
    return box;
  }
  function showSent(method, t){
    var host=(t.closest('#i-pay'))||qel('i-pay'); if(!host) return;
    var box=sentBox(host), btn=box.querySelector('button');
    if(btn.dataset.done==='1') return;
    btn.dataset.method=method; btn.textContent='I sent my '+method+' payment'; btn.disabled=false;
    box.hidden=false;
  }
  function submitSent(btn){
    if(quoteRecording||btn.dataset.done==='1') return;
    var box=btn.closest('#bl-sent-pay'), st=box.querySelector('.bl-sent-status'), method=btn.dataset.method||'';
    var d=window.BLQuoteCheckoutDetails();
    if(!d.ok){ st.textContent=d.error; firstBad(); return; }
    quoteRecording=true; btn.disabled=true; btn.setAttribute('aria-busy','true'); btn.textContent='Sending confirmation\u2026'; st.textContent='';
    recordQuoteOrder(method).then(function(j){
      quoteRecording=false; btn.removeAttribute('aria-busy'); btn.dataset.done='1'; setPending(null);
      btn.textContent='Payment reported \u2713';
      var hint=box.querySelector('.bl-sent-hint'); if(hint) hint.hidden=true;
      st.textContent=(j&&j.client_email==='sent'?'Thanks! Your order confirmation is on its way to '+d.contact+'. ':'Thanks! ')+'Micah will verify your '+method+' payment and confirm your order.';
    }).catch(function(err){
      quoteRecording=false; btn.removeAttribute('aria-busy'); btn.disabled=false; btn.textContent='I sent my '+method+' payment';
      st.textContent=(err&&err.message&&!/^Failed to fetch$/i.test(err.message)?err.message+' ':'')+'Please try again, or message Micah.';
    });
  }
  function interceptManualPay(ev){
    var t=ev.target&&ev.target.closest&&ev.target.closest('a,button');
    if(!t||!t.closest('#i-pay, #s-inv')) return;
    if(t.closest('#bl-sent-pay')){ if(t.classList.contains('bl-sent-btn')){ ev.preventDefault(); submitSent(t); } return; }
    if(t.dataset.cartCard==='1'||t.classList.contains('apbtn')||t.closest('.bl-applepay')||t.closest('#bl-quote-details')) return;
    if(t.closest('.bl-card-form')) return;
    var method='';
    var label=(t.textContent||'')+' '+(t.getAttribute('href')||'');
    if(/venmo/i.test(label)) method='Venmo';
    else if(/zelle/i.test(label)||t.getAttribute('data-zelle')) method='Zelle';
    if(!method) return;
    var d=window.BLQuoteCheckoutDetails();
    if(!d.ok){
      ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
      var host=t.closest('#i-pay')||qel('i-pay'); if(host){ var box=sentBox(host); box.hidden=false; box.querySelector('button').hidden=true; box.querySelector('.bl-sent-hint').hidden=true; box.querySelector('.bl-sent-status').textContent=d.error; }
      firstBad(); return;
    }
    var bx=qel('bl-sent-pay'); if(bx){ bx.querySelector('button').hidden=false; bx.querySelector('.bl-sent-hint').hidden=false; bx.querySelector('.bl-sent-status').textContent=''; }
    /* valid: let the page's own link / Zelle handler run, then offer "I sent payment".
       Remembered on this device so it is offered again if Venmo opened in this tab. */
    setPending({m:method,q:window.__blQuoteId||currentQuoteId(),i:window.__blInvIdx,sel:window.__blCartSel||null,t:Date.now()});
    showSent(method, t);
  }
  document.addEventListener('click', interceptManualPay, true);
  var style=document.createElement('style');
  style.textContent='.bl-quote-details{margin:0 0 12px;padding:0 0 12px}.bl-quote-details .seclbl{font:700 11px/1.2 Montserrat,sans-serif;letter-spacing:.08em;text-transform:uppercase;margin:10px 0 6px}.bl-quote-details label{display:block;margin:8px 0;font:600 12px/1.3 Montserrat,sans-serif}.bl-quote-details input{width:100%;box-sizing:border-box;min-height:44px;margin-top:4px;padding:0 12px;border:1px solid #cfc8b8;border-radius:10px;font:16px Montserrat,sans-serif}.bl-quote-details .addr-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:10px}.bl-quote-details .bad input{border-color:#b42318}.cycle-pay{display:grid;gap:6px}.cycle-pay .paybtn{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:44px;border-radius:10px;background:#242424;color:#f6f3ea;border:1px solid #8b7335;font:inherit;cursor:pointer}.cycle-pay .paybtn[disabled]{opacity:.65;cursor:progress}.cycle-pay small{text-align:center}.cycle-pay .pay-amt{font-weight:700}.bl-sent-pay{display:grid;gap:6px;margin:12px 0 0;padding:12px 0 0;border-top:1px solid rgba(139,115,53,.35);width:100%}.bl-sent-pay .bl-sent-hint{margin:0;font:12px/1.4 Montserrat,sans-serif;text-align:center;opacity:.8}.bl-sent-pay .bl-sent-btn{display:flex;align-items:center;justify-content:center;width:100%;min-height:44px;border-radius:10px;background:#8b7335;color:#fff;border:1px solid #8b7335;font:600 14px Montserrat,sans-serif;cursor:pointer}.bl-sent-pay .bl-sent-btn[disabled]{opacity:.7}.bl-sent-pay small{text-align:center;font:12px/1.4 Montserrat,sans-serif}'+
   '.bl-cart .invoice-pay-now{min-height:44px;min-width:44px}.cart-add input{width:20px;height:20px;margin:0}'+
   '@media (max-width:640px){.bl-cart{position:sticky;bottom:calc(8px + env(safe-area-inset-bottom));z-index:20;box-shadow:0 6px 24px rgba(0,0,0,.35)}}';
  document.head.append(style);
  var prevOpen=window.openInv;
  window.openInv=function(i){
    if(prevOpen) prevOpen.apply(this, arguments);
    window.__blInvIdx=i; window.__blCartSel=null;
    mountQuoteDetails(document.getElementById('i-pay'), invQuoteId(i));
  };
  /* Came back from Venmo without tapping "I sent payment": reopen that quote and offer it. */
  setTimeout(function(){
    var pend=getPending(); if(!pend) return;
    if(pend.m!=='Venmo'&&pend.m!=='Zelle'){ setPending(null); return; }
    var inv=Array.isArray(window.INV)?window.INV:[];
    var open=function(i){return inv[i]&&(inv[i].status==='due'||inv[i].status==='quote');};
    try{
      if(pend.sel&&pend.sel.length>1&&pend.sel.every(open)&&typeof window.__blCartCheckout==='function') window.__blCartCheckout(pend.sel);
      else if(typeof pend.i==='number'&&open(pend.i)&&typeof window.openInv==='function') window.openInv(pend.i);
      else { setPending(null); return; }
    }catch(e){ return; }
    var host=qel('i-pay'); if(!host||!qel('bl-quote-details')) return;
    if((window.__blQuoteId||currentQuoteId())!==pend.q){ setPending(null); return; }
    showSent(pend.m, host);
    var st=qel('bl-sent-pay')&&qel('bl-sent-pay').querySelector('.bl-sent-status'); if(st) st.textContent='Welcome back. If you sent your '+pend.m+' payment, tap the button so we can email your confirmation.';
  },900);
  var payHost=document.getElementById('i-pay');
  if(payHost&&window.MutationObserver){
    new MutationObserver(function(){
      if(payHost.querySelector('a,button,.bl-applepay,.payrow,.cycle-pay') && !qel('bl-quote-details'))
        mountQuoteDetails(payHost, currentQuoteId());
    }).observe(payHost,{childList:true,subtree:true});
  }
  if(!me || !Array.isArray(window.INV)) return;
  var single=me.quotes.length<2; /* one open quote: no checkbox, its Pay button opens the card / Apple Pay sheet directly */
  if(me.card && !document.querySelector('script[src*="/applepay.js"]')){
    var script=document.createElement('script'); script.src='/applepay.js?v=cart5'; document.head.append(script);
    var css=document.createElement('link');css.rel='stylesheet';css.href='/applepay.css?v=3';document.head.append(css);
  }
  var hero=document.getElementById('payhero'), choices=document.getElementById('paylist');
  var panel=document.createElement('section');
  panel.className='ocard bl-cart';
  panel.innerHTML='<div class="irow tot"><span class="in" aria-live="polite"></span><button type="button" class="invoice-pay-now">View cart</button></div>';
  (hero||choices).before(panel);
  function addControls(){
    INV.forEach(function(order,i){
      if(!byIndex[i] || single) return;
      var header=choices.children[i]&&choices.children[i].querySelector('.ohd');
      if(!header||header.querySelector('.cart-add')) return;
      var label=document.createElement('label');
      label.className='cart-add';
      header.style.flexWrap='wrap';
      label.style.cssText='display:inline-flex;align-items:center;gap:8px;margin-left:auto;min-height:44px;min-width:44px;padding:0 4px;font:600 12px Montserrat,sans-serif;white-space:nowrap;cursor:pointer';
      label.onclick=function(event){event.stopPropagation()};
      var input=document.createElement('input');
      input.type='checkbox'; input.value=i; input.style.accentColor='#8b7335';
      input.setAttribute('aria-label','Add '+order.label+' to cart');
      label.append(input,document.createTextNode('Add to cart'));
      header.append(label);
    });
  }
  addControls();
  new MutationObserver(function(){addControls();refresh()}).observe(choices,{childList:true});
  function selected(){return Array.from(choices.querySelectorAll('.cart-add input:checked'),function(input){return Number(input.value)}).filter(function(i){return byIndex[i]});}
  /* the ONE pricing rule, mirrored in the edge function */
  function totalCents(idx){
    var qs=idx.map(function(i){return byIndex[i]});
    return qs.reduce(function(s,q){return s+q.merch},0)+(qs.some(function(q){return q.bac})?BAC:0)+(qs.some(function(q){return q.ship})?SHIP:0);
  }
  function cardCents(c){return Math.round(c*(100+FEE)/100);}
  var button=panel.querySelector('button');
  function refresh(){
    var idx=selected();
    panel.hidden=!idx.length; panel.style.display=idx.length?'':'none';
    panel.querySelector('[aria-live]').textContent=idx.length?(idx.length===1?'1 quote':idx.length+' quotes')+' · Order total '+money(totalCents(idx)/100)+(idx.length>1&&idx.some(function(i){return byIndex[i].ship})?' · one shipping charge':''):'';
  }
  choices.addEventListener('change',refresh);
  /* double-tap guard: a second tap while the cart sheet is already open does nothing */
  function guarded(fn){return function(){var sh=document.getElementById('s-inv');if(sh&&sh.classList.contains('on'))return;fn.apply(this,arguments);};}
  button.onclick=guarded(function(){checkout(selected())});
  var originalOpen=window.openInv;
  if(!me.own_sheet && me.card) window.openInv=function(i){if(byIndex[i]) checkout([i]); else originalOpen(i)};
  window.__blCartCheckout=function(idx){checkout(idx);};
  function checkout(idx){
    if(!idx.length) return;
    window.__blInvIdx=idx.length===1?idx[0]:null; window.__blCartSel=idx.length>1?idx.slice():null;
    if(idx.length===1 && (me.own_sheet||!me.card)){originalOpen(idx[0]); if(byIndex[idx[0]]) mountQuoteDetails(document.getElementById('i-pay'), byIndex[idx[0]].id); return;}
    var orders=idx.map(function(i){return INV[i]}), qs=idx.map(function(i){return byIndex[i]});
    var cents=totalCents(idx), total=cents/100;
    document.getElementById('i-name').textContent=orders.length===1?orders[0].label:'Selected quotes';
    var sum=document.getElementById('invoice-detail-duration')||document.getElementById('i-sum');
    if(sum) sum.textContent=orders.length===1&&typeof invSum==='function'?invSum(orders[0]):'';
    var tag=document.getElementById('i-tag'); if(tag) tag.textContent='Quoted';
    var rows=[], bacDone=false, bacLine=null;
    orders.forEach(function(o,k){
      var std=null;
      o.items.forEach(function(it){if(!std&&qs[k].bac&&/^BAC Water\b/i.test(it.n)&&Math.round(it.amt*100)===BAC)std=it;});
      if(std&&!bacLine)bacLine=std;
      if(orders.length===1&&qs[k].flat){rows.push([o.label,qs[k].merch/100]);return;}
      if(orders.length===1){o.items.filter(function(it){return !/^Shipping\b/i.test(it.n)&&it!==std}).forEach(function(it){rows.push([it.n,it.amt])});return;}
      var water=o.items.filter(function(it){return /^BAC Water\b/i.test(it.n)&&it!==std});
      var waterCents=water.reduce(function(s,it){return s+Math.round(it.amt*100)},0);
      rows.push([o.label,(qs[k].merch-waterCents)/100]);
      water.forEach(function(it){rows.push([it.n,it.amt])});
    });
    if(bacLine) rows.push([orders.length>1?'BAC Water · 10 mL (one per order)':bacLine.n,BAC/100]);
    if(qs.some(function(q){return q.ship})) rows.push(['2-Day UPS shipping'+(orders.length>1?' (one per order)':''),SHIP/100]);
    rows.push(['Order total',total]);
    var items=document.getElementById('i-items');
    items.replaceChildren();
    rows.forEach(function(row){
      var line=document.createElement('div'),name=document.createElement('span'),value=document.createElement('strong');
      line.className=row[0]==='Order total'?'irow tot':'irow'; name.className='in'; value.className='iv'; name.textContent=row[0]; value.textContent=money(row[1]); line.append(name,value); items.append(line);
    });
    var pay=document.getElementById('i-pay'), amount=total.toFixed(2), m=money(total);
    /* Same clean buttons as the page's own payButtons: no prices on any payment button,
       Venmo opens with note "Consulting", and the "Venmo: Make private!" reminder. */
    pay.innerHTML='<div class="payrow">'+
      '<a class="paybtn vm" target="_blank" rel="noopener" data-note="Consulting"'+((typeof window.payVenmo==='function')?' onclick="return payVenmo(this,event)"':'')+
        ' href="https://venmo.com/'+encodeURIComponent(PAY.venmo)+'?txn=pay&note=Consulting">'+
        '<svg viewBox="0 0 24 24"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>'+
        'Pay with Venmo</a>'+
      '<button type="button" class="paybtn zl" data-zelle="1">'+
        '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="12" rx="2"/><path d="M3 11h18M7 15h4"/></svg>'+
        'Send via Zelle to '+PAY.zelle+'</button>'+
      '</div>'+
      '<small class="vmpriv" style="display:block;margin:6px 0 0;font-size:12px;line-height:1.35;text-align:center;opacity:.8">Venmo: Make private!</small>'+
      '<small role="status" style="display:block;text-align:center"></small>';
    var methods=pay.firstElementChild;
    mountQuoteDetails(pay, qs.length===1?qs[0].id:'cart:'+qs.map(function(q){return q.id}).join('+'));
    if(me.card){
      var wallet=document.createElement('div');
      wallet.className='bl-applepay'; wallet.dataset.client=slug; wallet.dataset.card='1';
      wallet.dataset.quote=qs.length===1?qs[0].id:'cart:'+qs.map(function(q){return q.id}).join('+');
      var charge=cardCents(cents)/100;
      wallet.dataset.label=orders.length===1?orders[0].label:'Selected quotes'; wallet.dataset.amount=charge.toFixed(2);
      var card=document.createElement('button'); card.type='button'; card.className='paybtn'; card.dataset.cartCard='1';
      card.innerHTML='<svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="13" rx="2"/><path d="M2 11h20"/></svg>Pay with card';
      var fee=document.createElement('div'); fee.className='cardfee-note'; fee.style.cssText='width:100%;text-align:center;font-size:11px;opacity:.7;margin:-4px 0 2px'; fee.textContent='Apple Pay and card include a '+FEE+'% fee';
      methods.prepend(wallet,card,fee);
    }
    var links=pay.querySelectorAll('a');
    /* Venmo href (with note=Consulting) is set in the markup above. */
    var zelle=pay.querySelector('[data-zelle]'); zelle.dataset.amount=amount;
    zelle.onclick=function(){var details='Zelle to '+PAY.zelle+' · '+m;var st=pay.querySelector('small[role=status]');st.textContent=details+(navigator.clipboard?' (copied)':'');if(navigator.clipboard)navigator.clipboard.writeText(details).catch(function(){})};
    sheet('inv');
  }
  refresh();
  }
})();

/* Load this portal’s ranked review using the existing Labs renderer. */
if (/^\/dbarajas\/(?:index\.html)?$/.test(location.pathname)) {
  const reader = document.createElement('script');
  reader.src = '/dbarajas/labs-review.js?v=2';
  document.head.appendChild(reader);
}
