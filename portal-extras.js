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
    var me=cfg&&cfg.clients&&cfg.clients[slug]; if(!me) return;
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){start(cfg,me)}); else start(cfg,me);
  }).catch(function(){});
  function start(cfg,me){
  var SHIP=cfg.shipping_cents, BAC=cfg.standard_bac_cents, FEE=cfg.card_fee_pct;
  var byIndex={}; me.quotes.forEach(function(q){byIndex[q.i]=q});
  var single=me.quotes.length<2; /* one open quote: no checkbox, its Pay button opens the card / Apple Pay sheet directly */
  if(me.card && !document.querySelector('script[src*="/applepay.js"]')){
    var script=document.createElement('script'); script.src='/applepay.js?v=cart2'; document.head.append(script);
    var css=document.createElement('link');css.rel='stylesheet';css.href='/applepay.css?v=3';document.head.append(css);
  }
  var style=document.createElement('style');
  style.textContent='.cycle-pay{display:grid;gap:6px}.cycle-pay .paybtn{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:44px;border-radius:10px;background:#242424;color:#f6f3ea;border:1px solid #8b7335;font:inherit;cursor:pointer}.cycle-pay .paybtn[disabled]{opacity:.65;cursor:progress}.cycle-pay small{text-align:center}.cycle-pay .pay-amt{font-weight:700}'+
   '.bl-cart .invoice-pay-now{min-height:44px;min-width:44px}.cart-add input{width:20px;height:20px;margin:0}'+
   '@media (max-width:640px){.bl-cart{position:sticky;bottom:calc(8px + env(safe-area-inset-bottom));z-index:20;box-shadow:0 6px 24px rgba(0,0,0,.35)}}';
  document.head.append(style);
  var hero=document.getElementById('payhero'), choices=document.getElementById('paylist');
  if(!Array.isArray(window.INV)) return;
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
  function checkout(idx){
    if(!idx.length) return;
    if(idx.length===1 && (me.own_sheet||!me.card)){originalOpen(idx[0]);return;}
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
    pay.innerHTML='<div class="cycle-pay"><a class="paybtn" target="_blank" rel="noopener">Venmo · <span class="pay-amt"></span></a><a class="paybtn" target="_blank" rel="noopener">Cash App · <span class="pay-amt"></span></a><button type="button" class="paybtn" data-zelle="1">Zelle · <span class="pay-amt"></span></button><small role="status"></small></div>';
    pay.querySelectorAll('.pay-amt').forEach(function(el){el.textContent=m});
    var methods=pay.firstElementChild;
    if(me.card){
      var wallet=document.createElement('div');
      wallet.className='bl-applepay'; wallet.dataset.client=slug; wallet.dataset.card='1';
      wallet.dataset.quote=qs.length===1?qs[0].id:'cart:'+qs.map(function(q){return q.id}).join('+');
      var charge=cardCents(cents)/100;
      wallet.dataset.label=orders.length===1?orders[0].label:'Selected quotes'; wallet.dataset.amount=charge.toFixed(2);
      var card=document.createElement('button'); card.type='button'; card.className='paybtn'; card.dataset.cartCard='1';
      card.innerHTML='Pay with card · <span class="pay-amt"></span>'; card.querySelector('.pay-amt').textContent=money(charge);
      var fee=document.createElement('small'); fee.textContent='Card and Apple Pay: '+money(charge)+' (includes '+FEE+'% card fee). Venmo, Cash App and Zelle: '+m+'.';
      methods.prepend(wallet,card,fee);
    }
    var links=pay.querySelectorAll('a');
    links[0].href='https://venmo.com/u/'+PAY.venmo;
    links[1].href='https://cash.app/$'+PAY.cashapp+'/'+amount;
    var zelle=pay.querySelector('[data-zelle]'); zelle.dataset.amount=amount;
    zelle.onclick=function(){var details='Zelle to '+PAY.zelle+' · '+m;var st=pay.querySelector('.cycle-pay > small[role=status]');st.textContent=details+(navigator.clipboard?' (copied)':'');if(navigator.clipboard)navigator.clipboard.writeText(details).catch(function(){})};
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
