/* BioLinked client portal: in-app Shop / Reorder + in-app navigation.
   One shared module loaded by every client protocol page (/<slug>/).
   - Adds a Shop view (your protocol first, then the branded cycles and the
     full product line) and a Cart / Checkout view, all inside the portal.
   - Prices and stock come from the same live catalog /product-line/ sells
     from (pl_products sale price + inventory stock), so a client never sees
     a price that differs from the store. Checkout posts to the same
     order-confirm function as /product-line/; $9.99 UPS 2-Day on every order.
   - Opens the BioLinked website pages (Home, Peptide Index, Stacks & Blends,
     BL Tools) inside the app instead of sending the client out.
   - Adds Back / Home bars to every screen, a browser-Back history, and a
     persistent Back / Home / Cart control on phones.
   It never reads or changes INV, PAID or DUE. */
(function(){
'use strict';
if(window.__blShop) return; window.__blShop=true;
if(typeof window.go!=='function' || !document.getElementById('scroll')) return;

var SB='https://bfjydzealeethhcpdfxl.supabase.co';
var ANON='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJmanlkemVhbGVldGhoY3BkZnhsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU1MjM1NTMsImV4cCI6MjA5MTA5OTU1M30.dPVJ8X7PQkq4UbG218JVoX-C96ezno5Z4lQECXxcbgQ';
var ORDER_FN=SB+'/functions/v1/order-confirm';
var STRIPE_FN=SB+'/functions/v1/portal-stripe-checkout';
var SHIPPING=9.99;
var deliveryShip=true, deliveryDraft={name:'',line1:'',line2:'',city:'',state:'',postal_code:''};
function optionalShipping(){return SLUG==='mjohnson'||SLUG==='mberto'||SLUG==='gmahan';}
function deliveryFee(){return optionalShipping()&&!deliveryShip?0:SHIPPING;}
function checkoutName(){return ($('bls-name')&&$('bls-name').value.trim())||deliveryDraft.name||'';}
function deliveryOrder(){
  if(optionalShipping()&&!deliveryShip) return {method:'pickup'};
  return {method:'shipping',address:{name:checkoutName(),line1:deliveryDraft.line1,line2:deliveryDraft.line2,city:deliveryDraft.city,state:deliveryDraft.state,postal_code:deliveryDraft.postal_code}};
}
function isEmail(s){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s||'').trim());}
function checkoutStoreKeys(){return {addr:'bl-shop-address-'+SLUG, contact:'bl-shop-contact-'+SLUG};}
function loadSavedCheckout(){
  try{
    var k=checkoutStoreKeys(), raw=localStorage.getItem(k.addr);
    if(raw){var a=JSON.parse(raw); if(a&&typeof a==='object'){['name','line1','line2','city','state','postal_code'].forEach(function(f){ if(typeof a[f]==='string') deliveryDraft[f]=a[f]; });}}
  }catch(e){}
  try{ var c=localStorage.getItem(checkoutStoreKeys().contact); if(c) deliveryDraft._contact=c; }catch(e){}
}
function saveSavedCheckout(contact){
  try{ localStorage.setItem(checkoutStoreKeys().addr, JSON.stringify({name:checkoutName(),line1:deliveryDraft.line1,line2:deliveryDraft.line2,city:deliveryDraft.city,state:deliveryDraft.state,postal_code:deliveryDraft.postal_code})); }catch(e){}
  try{ if(contact) localStorage.setItem(checkoutStoreKeys().contact, contact); }catch(e){}
}
var SLUG=(location.pathname.split('/').filter(Boolean)[0]||'portal');
var CKEY='bl-shop-cart-'+SLUG;
var BLOCK=['cortexin','dihexa','ipamorelin','shipping','2-day ups'];
/* Optional per-page hide list (e.g. a client who cannot use GLP-1s): window.BLS_HIDE=['retatrutide',...]. Hides matching products and any cycle that contains one. */
if(window.BLS_HIDE&&window.BLS_HIDE.length){BLOCK=BLOCK.concat(window.BLS_HIDE.map(function(x){return String(x).toLowerCase();}));}

/* The 7 branded goal cycles, as saved on /product-line/ (vial name on the live catalog, qty). */
var CYCLES=[
  {name:'The Shred Protocol',cat:'Stubborn Weight Loss',goal:"Lean out stubborn weight while protecting the muscle you’ve built.",why:["<b>Retatrutide</b> anchors the stack, researched for its triple GLP-1/GIP/glucagon action on appetite and metabolic signaling.", "<b>Tesamorelin</b> supports your natural growth-hormone rhythm, studied for its role in body composition and stubborn midsection weight.", "<b>MOTS-c</b> and <b>NAD+</b> fuel the cellular engine, so mitochondrial energy keeps pace as the metabolism shifts."],dur:'About 8–13 weeks',items:[['Retatrutide - 30mg',1],['Tesamorelin - 20mg',2],['MOTS-C - 40mg',1],['NAD+ - 1000mg',2]]},
  {name:'The Titan Stack',cat:'Muscle Building',goal:"Build lean muscle and push past training plateaus.",why:["<b>CJC-1295/Ipamorelin</b> amplifies your natural GH pulse, and <b>IGF-1 LR3</b> carries that signal into growth and recovery.", "<b>KLOW</b> backs up the tissue side, with a repair blend studied for connective tissue and the inflammation that slows recovery.", "<b>AOD-9604</b> and <b>5-Amino-1MQ</b> keep the build lean, researched for metabolic support while you add size."],dur:'About 8–13 weeks',items:[['CJC 1295/IPAm 5/5mg',2],['IGF-1 LR3',2],['KLOW - 80mg',2],['AOD-9604: 5mg',2],['5-AMINO-1MQ - 50mg',1]]},
  {name:'The Rebuild',cat:'Recovery & Healing',goal:"Repair joints, tendons and soft tissue, and get back to training sooner.",why:["<b>BPC-157 + TB-500</b> is the core repair pairing, studied for tissue regeneration and mobility.", "<b>GHK-Cu</b> and <b>Cartalax</b> support the structure, researched for collagen and cartilage renewal.", "<b>KPV</b> calms the inflammatory signaling that can stall the rebuild."],dur:'About 3–4 weeks',items:[['BPC-157 + TB-500: 10mg',2],['Cartalax 20mg',1],['KPV 10mg',2],['GHK-Cu 50mg',1]]},
  {name:'The Fountain',cat:'Longevity & Anti-Aging',goal:"Support healthy aging at the cellular level.",why:["<b>FOXO4-DRI</b> targets the cellular clean-up side, researched for clearing senescent “zombie” cells.", "<b>Glutathione</b> is the body’s master antioxidant, studied for defense against oxidative stress.", "<b>Cortagen</b> and <b>Cerebrolysin</b> round it out, with bioregulator and neurotrophic research aimed at tissue and brain resilience."],dur:'About 3–20 weeks',items:[['Cortagen: 20mg',2],['FOX04: 10mg',1],['Glutathione - 1500mg',2],['Cerebrolysin - 60mg',2]]},
  {name:'The Alpha Drive',cat:'Sexual Health & Hormonal Balance',goal:"Restore hormonal balance, drive and confidence.",why:["<b>Testosterone</b> sets the hormonal foundation that everything else builds on (men only).", "<b>Kisspeptin-10</b> works upstream, studied for supporting the body’s own hormone signaling.", "<b>PT-141</b> and <b>Oxytocin</b> add the desire and connection side, researched for arousal and bonding pathways."],dur:'12-month supply',mf:'Testosterone is for men only.',items:[['Testosterone cypionate 250mg',5],['KissPeptin - 10mg',2],['Oxytocin: 10mg',1],['PT-141: 10mg',1]]},
  {name:'The Limitless Stack',cat:'Cognitive Enhancement',goal:"Sharpen focus, memory and mental clarity under pressure.",why:["<b>N-Acetyl Semax</b> is the focus driver, studied for BDNF and cognitive performance.", "<b>N-Acetyl Selank</b> balances it, researched for calm, stress-resilient clarity without sedation.", "<b>N-Acetyl Adamax</b> extends the neurotrophic support for memory and learning."],dur:'About 2–12 weeks',items:[['N-Acetyl Semax Amidate - 30mg',1],['N-Acetyl Selank Amidate - 30mg',1],['N-Acetyl Adamax Amidate - 5mg',1]]},
  {name:'The Deep Reset',cat:'Sleep & Stress',goal:"Fall asleep faster, sleep deeper and handle stress better.",why:["<b>DSIP</b> is studied for promoting deep, restorative sleep.", "<b>Epitalon</b> and <b>Pinealon</b> support the pineal side, researched for melatonin rhythm and circadian balance.", "<b>N-Acetyl Selank</b> takes the edge off stress, so the mind can settle at night."],dur:'About 2–10 weeks',items:[['DSIP - 10mg',1],['Epitalon - 50mg',1],['Pinealon - 10mg',2],['N-Acetyl Selank Amidate - 30mg',1]]}
];
// Misha's two portal quotes are alternative carts, not additive purchases.
// Product prices and availability are still read from the live catalog.
if(SLUG==='mberto'){
  var mishaCommon=[['CJC 1295/IPAm 5/5mg',2],['KLOW - 80mg',2],['5-AMINO-1MQ - 50mg',1],['Retatrutide - 60mg',1],['BAC Water - 10ml',1]];
  CYCLES.unshift(
    {name:'Cycle 1 · Advanced Muscle Building Stack',cat:'Muscle Building',personal:true,goal:'Full quoted muscle-building selection, pending clinician review.',items:[mishaCommon[0],['IGF-1 LR3',2],mishaCommon[1],['AOD-9604: 5mg',2],mishaCommon[2],mishaCommon[3],mishaCommon[4]]},
    {name:'Cycle 2 · Basic Muscle Building Stack',cat:'Muscle Building',personal:true,goal:'Alternative to Advanced without IGF-1 LR3 or AOD-9604.',items:mishaCommon}
  );
}

if(window.BLS_HIDE&&window.BLS_HIDE.length){CYCLES=CYCLES.filter(function(c){return !c.items.some(function(it){var n=String(it[0]).toLowerCase();return window.BLS_HIDE.some(function(h){return n.indexOf(String(h).toLowerCase())>=0;});});});}

var CAT_RULES=[
  ['Metabolic & GLP Research',['retatrutide','tirzepatide','semaglutide','cagrilintide','survodutide','mazdutide','liraglutide','aod-9604','5-amino','5am','5ad','tesofensine','adipotide']],
  ['Recovery & Tissue Research',['bpc','tb-500','tb500','thymosin beta','klow','wolverine','ghk','kpv','cartalax','cardalax','ara-290','pentosan','ll-37','thymosin alpha','p21','p-21']],
  ['Growth & Endocrine',['testosterone','hcg','tesamorelin','cjc','sermorelin','ghrp','hexarelin','mk-677','igf','peg-mgf','hgh','somatropin','testagen','gonadorelin','enclomiphene']],
  ['Cognitive & Focus',['semax','selank','adamax','bromantane','modafinil','armodafinil','noopept','cerebrolysin','pinealon','epithalon','epitalon','dsip','pe-22','cortagen']],
  ['Mitochondrial & Longevity',['mots-c','ss-31','nad','slu-pp','humanin','foxo4','gdf-11','l-carnitine','glutathione','nmn','nr','vilon','vesugen']],
  ['Skin & Cosmetic Research',['melanotan','mt-2','mt-ii','snap-8','argireline','matrixyl','ahk']],
  ['Sexual & Hormonal',['pt-141','pt141','bremelanotide','kisspeptin','oxytocin']],
  ['Other Research & Supplies',['vip','thymosin','bac water','bacteriostatic','sterile water','storage','syringe','supplies','thymulin']]
];
if(window.BLS_HIDE&&window.BLS_HIDE.length){CAT_RULES.forEach(function(r){if(r[0]==='Metabolic & GLP Research')r[0]='Metabolic Research';});}
var CAT_ORDER=CAT_RULES.map(function(r){return r[0];});
function categorize(name){var n=String(name||'').toLowerCase();for(var i=0;i<CAT_RULES.length;i++){var k=CAT_RULES[i][1];for(var j=0;j<k.length;j++){if(n.indexOf(k[j])!==-1)return CAT_RULES[i][0];}}return 'Other Research & Supplies';}
function catLbl(c){return String(c||'').replace(/fat[\s-]*loss/i,'Stubborn Weight Loss').replace(/\bfat\b/i,'Stubborn Weight');}
function isSellable(p){var s=(typeof p.sale==='string')?parseFloat(p.sale):p.sale;if(typeof s!=='number'||isNaN(s)||(s<5&&!isBac10ml(p.name)))return false;var n=String(p.name||'').toLowerCase();for(var i=0;i<BLOCK.length;i++){if(n.indexOf(BLOCK[i])!==-1)return false;}if((n.indexOf('epitalon')!==-1||n.indexOf('epithalon')!==-1)&&n.indexOf('10mg')!==-1)return false;return true;}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function money(n){return '$'+(Math.round(n*100)/100).toFixed(2);}
function $(id){return document.getElementById(id);}
function normName(n){return String(n||'').toLowerCase().replace(/\s+/g,' ').trim();}
function isBac(n){return /\bbac\b|bacteriostatic/i.test(String(n||''));}
function isBac10ml(n){return /^BAC Water - 10ml$/i.test(String(n||''));}
function isBac3ml(n){return /^BAC Water - 3ml$/i.test(String(n||''));}
function bac10InStock(list){for(var i=0;i<(list||[]).length;i++){if(isBac10ml(list[i].name)&&list[i].inStock)return true;}return false;}
function hideBackupBac(list){return bac10InStock(list)?(list||[]).filter(function(p){return !isBac3ml(p.name);}):list;}

function needsRecon(n){n=String(n||'').toLowerCase();return !isBac(n)&&!/testosterone|cypiomax|test blend|cyp\/|tablet|tesofensine/.test(n);}

/* ---------- state ---------- */
var products=[], loaded=false, failed=false, cart={}, query='', activeCat='All', submitted=false, cur='proto';
try{var sv=JSON.parse(localStorage.getItem(CKEY)||'{}');if(sv&&typeof sv==='object')cart=sv;}catch(e){}
function saveCart(){try{localStorage.setItem(CKEY,JSON.stringify(cart));}catch(e){}}
function productById(id){for(var i=0;i<products.length;i++)if(products[i].id===id)return products[i];return null;}
function productByName(n){var k=normName(n);for(var i=0;i<products.length;i++)if(normName(products[i].name)===k)return products[i];return null;}

/* ---------- matching a protocol compound to a catalog product ---------- */
function sizeOf(s){var m=String(s||'').toLowerCase().replace(/,/g,'').match(/(\d+(?:\.\d+)?)\s*(mg|mcg|iu|ml)\b/);return m?(parseFloat(m[1])+m[2]):'';}
function baseOf(s){
  s=String(s||'').toLowerCase().replace(/\(.*?\)/g,' ');
  var i=s.search(/\d+(?:\.\d+)?\s*(?:\/\s*\d+(?:\.\d+)?\s*)?(mg|mcg|iu|ml)\b/);
  if(i>0) s=s.slice(0,i);
  s=s.replace(/\b(vials?|n-acetyl|amidate|blend|stack)\b/g,' ').replace(/[^a-z0-9]/g,'');
  return s.replace(/^the/,'');
}
function matchProduct(name){
  var b=baseOf(name), z=sizeOf(name); if(b.length<2) return null;
  var best=null, score=0;
  products.forEach(function(p){
    var pb=baseOf(p.name), pz=sizeOf(p.name), s=0;
    if(pb===b) s=3; else if(pb.length>=4&&b.length>=4&&(pb.indexOf(b)===0||b.indexOf(pb)===0)) s=2; else return;
    if(z&&pz){ if(z!==pz) return; s+=2; } else if(z||pz) s+=0.5;
    if(p.inStock) s+=0.1;
    if(s>score){score=s;best=p;}
  });
  return best;
}
function qtyFromInv(p){
  /* most recent order line that names this product: "x 3 vials", "3 vials", "3x" */
  var q=0; if(typeof INV==='undefined'||!INV||!INV.length) return 0;
  for(var i=0;i<INV.length;i++){
    var it=(INV[i]&&INV[i].items)||[];
    for(var j=0;j<it.length;j++){
      var n=String(it[j].n||''); if(!(Number(it[j].amt)>0)) continue;
      var m=matchProduct(n.replace(/[×x]\s*\d+\s*vials?.*$/i,'').replace(/·\s*\d+\s*vials?.*$/i,''));
      if(!m||m.id!==p.id) continue;
      var k=n.match(/(\d+)\s*vials?/i)||n.match(/^(\d+)\s*[×x]\s/);
      if(k) q=parseInt(k[1],10);
    }
  }
  return q;
}
function protocolList(){
  var src=(typeof CMP!=='undefined'&&CMP)?CMP:[], seen={}, out=[], miss=[];
  src.forEach(function(c){
    if(!c||c.hist||/^\s*(archived|prior|past)\b/i.test(c.tag||'')) return;
    var p=matchProduct(c.n);
    if(!p){ var nm=String(c.n||'').split(' · ')[0]; if(nm&&miss.indexOf(nm)<0) miss.push(nm); return; }
    if(seen[p.id]) return; seen[p.id]=1;
    out.push({p:p,qty:Math.max(1,qtyFromInv(p)||1),from:c.n});
  });
  return {items:out,miss:miss};
}

/* ---------- catalog ---------- */
function sbFetch(path){return fetch(SB+'/rest/v1/'+path,{headers:{apikey:ANON,Authorization:'Bearer '+ANON}}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();});}
function loadCatalog(){
  Promise.all([sbFetch('pl_products?select=id,name,sale,inventory_id&order=name.asc'),sbFetch('inventory?select=id,vials,status').catch(function(){return [];})])
  .then(function(res){
    var rows=res[0]||[], inv=res[1]||[], im={};
    inv.forEach(function(r){im[String(r.id)]=r;});
    products=rows.filter(isSellable).map(function(p){var ir=p.inventory_id!=null?im[String(p.inventory_id)]:null;var v=ir?Number(ir.vials):0,st=ir?String(ir.status||'').toLowerCase():'';return {id:String(p.id),name:p.name,price:Number(p.sale),available:v,inStock:!!(ir&&!isNaN(v)&&v>0&&st!=='out'),cat:categorize(p.name)};});
    loaded=true;
    if(bac10InStock(products)){
      var ten=products.filter(function(p){return isBac10ml(p.name)&&p.inStock;})[0];
      Object.keys(cart).forEach(function(id){
        var line=cart[id], nm=(line&&line.name)||((productById(id)||{}).name);
        if(ten&&isBac3ml(nm)){var q=line.qty;delete cart[id];setQtyQuiet(ten.id,Math.min(99,(cart[ten.id]?cart[ten.id].qty:0)+q));}
      });
    }
    products=hideBackupBac(products);
    Object.keys(cart).forEach(function(id){var p=productById(id);if(!p)delete cart[id];else cart[id].price=p.price;});
    adjustStandardWater(); saveCart(); renderShop(); renderCart(); renderBar();
  }).catch(function(){failed=true;renderShop();renderCart();});
}

/* ---------- cart ---------- */
function cartList(){return Object.keys(cart).map(function(k){return cart[k];}).filter(function(i){return i&&i.qty>0;});}
function cartCount(){return cartList().reduce(function(s,i){return s+i.qty;},0);}
function subtotal(){return Math.round(cartList().reduce(function(s,i){return s+i.price*i.qty;},0)*100)/100;}
function grandTotal(){return cartList().length?Math.round((subtotal()+deliveryFee())*100)/100:0;}
function setQty(id,n){
  var product=productById(id);
  if(!product) return;
  if(n<=0){
    delete cart[id];
    if(SLUG==='gmahan' && !isBac(product.name) && Object.keys(cart).length===1){
      var water=standardWater();
      if(water && cart[water.id]) delete cart[water.id];
    }
  } else if(product.inStock){
    setQtyQuiet(id,n);
  }
  sync();
}
function addQty(id,d){var c=cart[id];setQty(id,(c?c.qty:0)+d);}
function standardWater(){
  var ten=productByName('BAC Water - 10ml');
  if(ten&&ten.inStock) return ten;
  return productByName('BAC Water - 3ml');
}
function adjustStandardWater(){
  if(SLUG!=='gmahan'||!loaded) return;
  var water=standardWater();
  if(!water || !water.inStock) return;
  if(Object.keys(cart).length) setQtyQuiet(water.id,1);
}
function sync(){adjustStandardWater();saveCart();renderShop();renderCart();renderBar();}

/* ---------- in-app web view (site links open inside the app) ---------- */
function ensureViews(){
  /* The in-app web view is gone: site links now navigate for real. Any #v-web
     a cached copy of this file injected earlier is removed in init(). */
}
function backBars(){
  document.querySelectorAll('#scroll > .view').forEach(function(v){
    if(v.id==='v-proto'||v.querySelector(':scope > .bls-bar'))return;
    var b=document.createElement('div');b.className='bls-bar';
    b.innerHTML='<button type="button" class="bls-btn bls-back" aria-label="Back">&#8249; Back</button><button type="button" class="bls-btn bls-home" aria-label="Home">Home</button>';
    v.insertBefore(b,v.firstChild);
  });
}
var WEB_TITLES={'/':'BioLinked Home','/index/':'Peptide Index','/stacks-blends':'Stacks & Blends','/bl-tools-access.html':'BL Tools Access'};
function inAppLinks(){
  /* Site links used to be hijacked into an iframe, which is why Home opened a
     nested "BioLinked Home" inside the protocol instead of leaving it. They
     are restored to ordinary top-level navigation here, and any attribute a
     cached copy of this file already stamped on them is undone. */
  document.querySelectorAll('a[href^="https://biolinkedsolutions.com"]').forEach(function(a){
    a.removeAttribute('data-inapp');
    a.setAttribute('target','_blank');
    a.setAttribute('rel','noopener');
    var ex=a.querySelector('.ext'); if(ex) ex.innerHTML='&#8599;';
  });
}
function openWeb(path){/* kept for callers in cached markup: navigate, never embed */window.location.href='https://biolinkedsolutions.com'+(path||'/');}

/* ---------- the one Order entry: top (hamburger) menu ---------- */
function navEntries(){
  /* desktop sidebar (the hamburger is hidden on wide screens) */
  var sn=document.querySelector('.side-nav');
  if(sn&&!sn.querySelector('.bls-snorder')){
    var sb=document.createElement('button');sb.type='button';sb.className='snav bls-snorder';
    sb.onclick=function(){openShop();};
    sb.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 4h2l2.4 11.2a1 1 0 001 .8h9.2a1 1 0 001-.8L20 8H6"/><circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></svg><span>Order</span>';
    var more=sn.querySelector('[data-v="more"]'); if(more) sn.insertBefore(sb,more); else sn.appendChild(sb);
  }
  var nm=$('navmenu');
  if(nm&&!nm.querySelector('.bls-navorder')){
    var a=document.createElement('button');a.type='button';a.className='nav-item bls-navorder';
    a.onclick=function(){try{closeNav();}catch(e){}openShop();};
    a.innerHTML='<div><div class="nl">Order</div><div class="nd">Pre-built cycles and the full product line</div></div>';
    var nt=[].slice.call(nm.querySelectorAll('.nav-item')).filter(function(b){return /sheet\(['"]notes['"]\)/.test(b.getAttribute('onclick')||'');})[0];
    if(nt&&nt.nextSibling) nm.insertBefore(a,nt.nextSibling); else if(nt) nm.appendChild(a); else { var h=nm.querySelector('.nh'); if(h&&h.nextSibling) nm.insertBefore(a,h.nextSibling); else nm.insertBefore(a,nm.firstChild); }
  }
}

/* ---------- order overlay: locked header, scrolling body, locked cart bar ---------- */
var pane=null; /* null | 'shop' | 'cart' */
function ensureOverlay(){
  if($('bls-ov')) return;
  var o=document.createElement('div');o.id='bls-ov';o.className='bls-ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Order');
  o.innerHTML='<header class="bls-oh"><button type="button" class="bls-ob bls-oback" aria-label="Back">&#8249; Back</button><div class="bls-ot" id="bls-ot">Order</div><button type="button" class="bls-ob bls-ocart" id="bls-ocart" aria-label="Cart">Cart</button></header>'+
    '<div class="bls-obody" id="bls-obody"><div class="bls-wrap"><div id="bls-shop"></div><div id="bls-cart" hidden></div><p class="bls-disc">For research use only. Not medical advice.</p></div></div>'+
    '<button type="button" class="bls-cbar" id="bls-cbar"></button>';
  document.body.appendChild(o);
}
function showPane(p){
  ensureOverlay(); pane=p; var o=$('bls-ov');
  if(!p){o.classList.remove('on');document.documentElement.classList.remove('bls-lock');return;}
  o.classList.add('on');document.documentElement.classList.add('bls-lock');
  $('bls-shop').hidden=(p!=='shop'); $('bls-cart').hidden=(p!=='cart');
  $('bls-ot').textContent=(p==='cart'?'Your cart':'Order');
  if(p==='shop')renderShop(); else if(!submitted) renderCart();
  renderBar(); $('bls-obody').scrollTop=0;
}
function openShop(){ if(pane==='shop') return; try{history.pushState({blo:'shop'},'');}catch(e){} showPane('shop'); }
function openCart(){ if(pane==='cart') return; try{history.pushState({blo:'cart'},'');}catch(e){} showPane('cart'); }
function closeAll(){ if(history.state&&history.state.blo){ history.back(); } else showPane(null); }
function renderBar(){
  var b=$('bls-cbar'), c=$('bls-ocart'); if(!b) return;
  var n=cartCount(), ov=$('bls-ov');
  if(ov) ov.classList.toggle('bls-noitems',!n&&pane!=='cart');
  c.textContent=n?('Cart · '+n):'Cart';
  if(pane==='cart'){b.textContent='Keep shopping';b.className='bls-cbar alt';b.onclick=function(){history.back();};}
  else {b.className='bls-cbar';b.textContent=n?('View cart · '+n+' item'+(n===1?'':'s')+' · '+money(subtotal())):'Your cart is empty';b.disabled=!n;b.onclick=openCart;}
}


/* ---------- compound info popup (same prose as the Peptide Index: /compound-library.js) ---------- */
var INFO_EXTRA={
  'bpc-157 + tb':{sub:'A repair pairing of BPC-157 and TB-500 (Thymosin Beta-4 fragment)',mech:'BPC-157 is studied for promoting new blood-vessel growth and tissue healing; TB-500 is studied for cell migration, flexibility and calming inflammation. Together they target repair from two directions.',goal:'Researched for recovery of tendons, ligaments, muscle and soft tissue'},
  'bac water':{sub:'Bacteriostatic water: sterile water with 0.9% benzyl alcohol',mech:'Used to reconstitute lyophilized (freeze-dried) research peptides. The benzyl alcohol limits bacterial growth, so a reconstituted vial can be drawn from more than once.',goal:'A research supply item: the standard diluent for mixing peptides before use'},
  'bam15':{sub:'A small-molecule mitochondrial uncoupler',mech:'Lets protons leak back across the inner mitochondrial membrane, so cells burn more fuel to make the same energy. Unlike older uncouplers, it is studied for acting on mitochondria without depolarizing the cell membrane.',goal:'Researched for energy expenditure, stubborn weight and metabolic health in preclinical models'},
  'methylene blue':{sub:'A redox-active dye with a long history in research',mech:'Shuttles electrons in the mitochondrial electron transport chain, supporting cellular respiration and energy production, and has antioxidant activity at low concentrations.',goal:'Researched for cellular energy, cognition, memory and mitochondrial support'},
  'wolverine':{sub:'A recovery blend of Cartalax, TB-500 and BPC-157',mech:'Combines a cartilage bioregulator (Cartalax) with two repair peptides: BPC-157, studied for blood-vessel growth and tissue healing, and TB-500, studied for cell migration and reduced inflammation.',goal:'Researched for faster recovery of joints, tendons, ligaments and soft tissue'}
};
var INFO_ALIAS=[[/fox0?4/i,'FOXO4-DRI'],[/vasoactive intestinal/i,'VIP'],[/cypiomax|test blend|cypionate|enanthate/i,'Testosterone'],[/\bcjc/i,'CJC-1295'],[/\bklow/i,'KLOW Blend (GHK-Cu, BPC-157, TB-500, KPV)'],[/\bglow\b/i,'GLOW Blend (GHK-Cu, BPC-157, TB-500)'],[/bpc-?157\s*\+\s*tb/i,'BPC-157'],[/5-?amino|\b5am\b/i,'5-Amino-1MQ']];
function cleanTxt(t){
  t=String(t||'').replace(/\bfat[\s-]+loss\b/gi,'stubborn weight loss').replace(/\bbody fat\b/gi,'stubborn weight').replace(/\bfat cells\b/gi,'adipocytes').replace(/\bfat cell\b/gi,'adipocyte').replace(/\bfat tissue\b/gi,'adipose tissue').replace(/\bfat (storage|burning|mass|oxidation|metabolism|loss)\b/gi,'stubborn weight $1').replace(/\bvisceral fat\b/gi,'deep belly weight').replace(/\bfat\b/gi,'stubborn weight').replace(/\bFat\b/g,'Stubborn weight');
  /* keep it research-framed: drop sentences about our store, testing or COAs */
  return t.split(/(?<=[.!?])\s+/).filter(function(s){return !/bio ?linked|\bcoa\b|lab[- ]test|third[- ]party|purity test/i.test(s);}).join(' ').trim();
}
function infoFor(name){
  var n=String(name||''), raw=n.replace(/\(.*?\)/g,' ').replace(/\bN-Acetyl\b|\bAmidate\b/gi,' ').replace(/\s*[-–:·]?\s*\d[\d.,\/]*\s*(mg|mcg|iu|ml|g)\b.*$/i,'').replace(/\s+/g,' ').trim();
  var lo=n.toLowerCase();
  for(var k in INFO_EXTRA){ if(lo.indexOf(k)!==-1) return INFO_EXTRA[k]; }
  var L=null, lib=(typeof BL_LIB==='object'&&BL_LIB)?BL_LIB:null;
  for(var i=0;i<INFO_ALIAS.length&&!L;i++){ if(INFO_ALIAS[i][0].test(n)&&lib) L=lib[INFO_ALIAS[i][1]]; }
  if(!L&&typeof blLib==='function') L=blLib(raw);
  if(!L&&lib){ var keys=Object.keys(lib).sort(function(a,b){return b.length-a.length;}); for(var j=0;j<keys.length;j++){ var kk=keys[j].toLowerCase(); if(kk.length>=3&&lo.indexOf(kk)!==-1){L=lib[keys[j]];break;} } }
  return L;
}
function infoBtn(name){return '<button type="button" class="bls-i" data-info="'+esc(name)+'" aria-label="About '+esc(name)+'">i</button>';}
function openInfo(name){
  var L=infoFor(name), sp=splitName(name), m=$('bls-im');
  if(!m){m=document.createElement('div');m.id='bls-im';m.className='bls-im';m.innerHTML='<div class="bls-ibox" role="dialog" aria-modal="true" aria-labelledby="bls-in"><button type="button" class="bls-iclose" aria-label="Close">&times;</button><div class="bls-icat" id="bls-ic"></div><h2 id="bls-in"></h2><div id="bls-ib"></div><p class="bls-ifoot">For research use only. Not medical advice.</p></div>';document.body.appendChild(m);
    m.addEventListener('click',function(e){if(e.target===m||e.target.closest('.bls-iclose'))closeInfo();});}
  $('bls-ic').textContent=catLbl(categorize(name)); $('bls-in').textContent=sp.n;
  var parts=[];
  if(L){ if(L.sub)parts.push(['What it is',L.sub]); if(L.mech)parts.push(['How it works',L.mech]); if(L.goal)parts.push(['Why people use it',L.goal]); }
  if(!parts.length) parts.push(['What it is','A research compound in the BioLinked product line. Message us for details on this one.']);
  $('bls-ib').innerHTML=parts.map(function(p){var t=cleanTxt(p[1]);if(t&&!/[.!?]$/.test(t))t+='.';return '<div class="bls-isec"><b>'+p[0]+'</b><p>'+esc(t)+'</p></div>';}).join('');
  m.classList.add('on'); var c=m.querySelector('.bls-iclose'); if(c) c.focus();
}
function closeInfo(){var m=$('bls-im'); if(m) m.classList.remove('on');}
function ensureLib(){ if(typeof BL_LIB==='object') return; var s=document.createElement('script'); s.src='/compound-library.js'; document.head.appendChild(s); }

/* ---------- render: shop (product-line look) ---------- */
function splitName(n){n=String(n||'');var m=n.match(/^(.*?)\s*[-–:]\s*([\d.,\/]+\s*(?:mg|mcg|iu|ml|g)(?:\/[\d.]+\s*(?:mg|ml))?.*)$/i)||n.match(/^(.*?)\s+([\d.,\/]+\s*(?:mg|mcg|iu|ml|g)\b.*)$/i);return m?{n:m[1].trim(),s:m[2].trim()}:{n:n.trim(),s:''};}
function ctlHTML(p){var c=cart[p.id];return !p.inStock?'<span class="bls-oos">Out of stock</span>':(c?stepper(p.id,c.qty):'<button type="button" class="bls-add" data-add="'+esc(p.id)+'">Add to cart</button>');}
function cardHTML(p){var sp=splitName(p.name);
  return '<div class="bls-card"><div class="bls-cat">'+esc(catLbl(p.cat))+'</div><div class="bls-nmrow"><div class="bls-nm">'+esc(sp.n)+'</div>'+infoBtn(p.name)+'</div>'+(sp.s?'<div class="bls-sz">'+esc(sp.s)+'</div>':'')+'<div class="bls-ft"><span class="bls-pr">'+money(p.price)+'</span>'+ctlHTML(p)+'</div></div>';}
function stepper(id,q){return '<span class="bls-stp"><button type="button" data-dec="'+esc(id)+'" aria-label="One less">&minus;</button><b>'+q+'</b><button type="button" data-inc="'+esc(id)+'" aria-label="One more">+</button></span>';}
function cycleLines(c){return c.items.map(function(it){return {want:it[0],qty:it[1],p:productByName(it[0])};});}
/* Fill one Misha quote into the cart, including BAC, without combining options. */
function addPersonalQuote(name){
  if(SLUG!=='mberto')return false;
  var cycle=CYCLES.find(function(c){return c.personal&&c.name===name;});
  if(!cycle||!loaded)return false;
  var lines=cycleLines(cycle);
  if(!lines.every(function(l){return l.p&&l.p.inStock;}))return false;
  cart={};
  lines.forEach(function(l){setQtyQuiet(l.p.id,l.qty);});
  sync();openCart();
  return true;
}
// Catalog quotes are compared with live SKUs, prices and stock before any cart change.
function hasCatalogQuote(quote){
  if(SLUG!=='gmahan'||!quote||quote.reviewOnly) return false;
  var water=standardWater();
  return !!(water && cart[water.id] && cart[water.id].qty===1 &&
    quote.lines.every(function(line){return cart[line.id] && cart[line.id].qty>=line.qty;}));
}
function addCatalogQuote(quote){
  if(SLUG!=='gmahan'||!quote||quote.reviewOnly) return 'This option is for clinician review.';
  if(!loaded) return 'The catalog is unavailable. Open the order form and retry.';
  if(hasCatalogQuote(quote)){openCart();return '';}
  var water=standardWater();
  if(!water || !water.inStock || Math.round(water.price*100)!==499) return 'The quoted BAC water is unavailable.';
  var quantities={};
  for(var line of quote.lines){
    var product=productById(String(line.id));
    if(!product || Math.round(product.price*100)!==line.cents) return 'The catalog has changed. Please request an updated quote.';
    var current=cart[line.id] ? cart[line.id].qty : 0;
    var quantity=quote.combined ? Math.max(current,line.qty) : current+line.qty;
    quantities[line.id]=quantity;
    if(!product.inStock||quantity>product.available||quantity>99) return line.name+' is unavailable in the quoted quantity.';
  }
  quote.lines.forEach(function(line){
    var id=String(line.id);
    setQtyQuiet(id,quantities[id]);
  });
  sync();openCart();return '';
}
function cycleTotal(c){var t=0,ok=true;cycleLines(c).forEach(function(l){if(!l.p)ok=false;else t+=l.p.price*l.qty;});return ok?Math.round(t*100)/100:null;}
function renderShop(){
  var h=$('bls-shop'); if(!h) return;
  var deliveryText=optionalShipping()?'Choose $9.99 UPS 2-Day shipping or free local pickup.':'$9.99 UPS 2-Day shipping on every order.';
  var o=['<div class="bls-kick">BioLinked</div><h1 class="bls-h">Product Line</h1><p class="bls-lede">'+deliveryText+'</p>'];
  if(!loaded){h.innerHTML=o.join('')+(failed?'<div class="bls-state"><b>Couldn’t load the product line</b>Check your connection and try again.<br><button type="button" class="bls-add" id="bls-retry">Try again</button></div>':'<div class="bls-state">Loading the product line…</div>');var r=$('bls-retry');if(r)r.onclick=function(){failed=false;renderShop();loadCatalog();};return;}
  if(SLUG==='gmahan') CYCLES.sort(function(a,b){return Number(b.name==='The Titan Stack')-Number(a.name==='The Titan Stack');});
  var cyc=CYCLES.map(function(c,ci){var L=cycleLines(c),t=0,miss=0,av=0;L.forEach(function(l){if(!l.p){miss++;return;}t+=l.p.price*l.qty;if(l.p.inStock)av++;});if(miss)return '';
    return '<div class="bls-cyc"><div class="bls-dur">'+esc(c.dur||'')+'</div><p class="bls-ccat">'+esc(catLbl(c.cat||''))+'</p><h3>'+esc(c.name)+'</h3>'+(c.goal?'<p class="bls-goal"><span>Goal</span>'+esc(c.goal)+'</p>':'')+(c.why&&c.why.length?'<details class="bls-why"><summary>Why these work together</summary><ul>'+c.why.map(function(w){return '<li>'+w+'</li>';}).join('')+'</ul></details>':'')+
      '<ul class="bls-items">'+L.map(function(l){var sp=splitName(l.p.name);return '<li'+(l.p.inStock?'':' class="oosl"')+'><span class="bls-lnm">'+infoBtn(l.p.name)+'<span class="bls-ln">'+esc(sp.n)+(sp.s?' <small>'+esc(sp.s)+'</small>':'')+'</span></span><span class="bls-lq">'+l.qty+' × '+money(l.p.price)+' = <b>'+money(l.p.price*l.qty)+'</b></span></li>';}).join('')+'</ul>'+
      '<div class="bls-ft"><div class="bls-pr"><small>Cycle total</small>'+money(t)+'</div><button type="button" class="bls-add" data-cyc="'+ci+'"'+((c.personal?!L.every(function(l){return l.p&&l.p.inStock;}):!av)?' disabled':'')+'>Add cycle to cart</button></div></div>';}).join('');
  if(cyc) o.push('<h2 class="bls-sec">Pre-built cycles</h2><div class="bls-cycs">'+cyc+'</div>');
  var counts={};products.forEach(function(p){counts[p.cat]=(counts[p.cat]||0)+1;});
  o.push('<h2 class="bls-sec">Full product line</h2><input type="search" id="bls-q" class="bls-q" placeholder="Search compounds" value="'+esc(query)+'" aria-label="Search compounds">');
  o.push('<div class="bls-chips"><button type="button" class="bls-chip'+(activeCat==='All'?' on':'')+'" data-cat="All">All</button>'+CAT_ORDER.filter(function(c){return counts[c];}).map(function(c){return '<button type="button" class="bls-chip'+(activeCat===c?' on':'')+'" data-cat="'+esc(c)+'">'+esc(catLbl(c))+'</button>';}).join('')+'</div>');
  var list=products.filter(function(p){return (activeCat==='All'||p.cat===activeCat)&&(!query||p.name.toLowerCase().indexOf(query)!==-1);});
  list.sort(function(a,b){return (b.inStock-a.inStock)||a.name.localeCompare(b.name);});
  o.push('<div class="bls-grid" id="bls-grid">'+(list.length?list.map(cardHTML).join(''):'<div class="bls-state">No matches.</div>')+'</div>');
  var keepFocus=document.activeElement&&document.activeElement.id==='bls-q', pos=keepFocus?document.activeElement.selectionStart:0;
  h.innerHTML=o.join('');
  if(keepFocus){var q=$('bls-q');q.focus();try{q.setSelectionRange(pos,pos);}catch(e){}}
  $('bls-q').oninput=function(){query=this.value.trim().toLowerCase();renderShop();};
}
function setQtyQuiet(id,n){var p=productById(id);if(!p||!p.inStock)return;cart[id]={id:id,name:p.name,price:p.price,qty:Math.min(99,n)};}
/* Inline Stripe payments for cart orders: native Apple Pay sheet and an embedded card field. */
var INLINE_PK='pk_live_51TMDWSHwQK95IJPpixddZyDAy6a2vVaNSdr8u8ydgEeTZlp92IfUGHkIoNNe87M8zcYASjbe3ZBtxa0AGZMGBSFH00BTgJwLtC';
var inlineStripePromise=null, inlineCard=null, inlineWallet=null, inlineWalletReady=false;
var inlineIntent=null, inlineIntentCart='', inlineProcessing=false;
/* Card (3% fee) and Apple Pay are offered on every portal cart. Only the NO_CARD clients are left out. */
var NO_CARD=['cassidy','cpauldino'];
function inlineSupported(){return NO_CARD.indexOf(SLUG)<0;}
function getInlineStripe(){
  if(inlineStripePromise)return inlineStripePromise;
  inlineStripePromise=new Promise(function(resolve,reject){
    if(window.Stripe)return resolve(window.Stripe(INLINE_PK));
    var script=document.createElement('script');
    script.src='https://js.stripe.com/v3/';script.async=true;
    script.onload=function(){resolve(window.Stripe(INLINE_PK));};
    script.onerror=function(){reject(new Error('Secure payment service is unavailable.'));};
    document.head.appendChild(script);
  }).catch(function(e){inlineStripePromise=null;throw e;});
  return inlineStripePromise;
}
function inlineAmount(){var base=Math.round(grandTotal()*100);return base+Math.round(base*.03);}
function inlineCartKey(){
  return JSON.stringify({items:cartList().map(function(i){return [i.id,i.qty];}).sort(function(a,b){return String(a[0]).localeCompare(String(b[0]));}),fulfillment:deliveryOrder(),name:$('bls-name')?$('bls-name').value.trim():'',contact:$('bls-contact')?$('bls-contact').value.trim():''});
}
function checkDelivery(){
  if(optionalShipping()&&!deliveryShip)return true;
  var fields=['name','line1','city','state','postal_code'], valid=true;
  fields.forEach(function(k){
    var el=$('bls-addr-'+k);if(!el)return;
    var val=el.value.trim();
    var ok=!!val&&(k!=='state'||/^[A-Za-z]{2}$/.test(val))&&(k!=='postal_code'||/^\d{5}(-\d{4})?$/.test(val));
    el.setCustomValidity(ok?'':'Enter a valid '+(k==='postal_code'?'ZIP code':k)+'.');
    if(!ok){valid=false;el.reportValidity();}
  });
  return valid;
}
function updateDeliveryUI(){
  var panel=$('bls-address-fields'),check=$('bls-ship-check');
  if(optionalShipping()&&check) deliveryShip=check.checked;
  if(panel)panel.hidden=optionalShipping()&&!deliveryShip;
  ['name','line1','line2','city','state','postal_code'].forEach(function(k){
    var el=$('bls-addr-'+k);if(el){el.required=deliveryShip&&k!=='line2';el.disabled=!deliveryShip;}
  });
  var shipTotal=$('bls-delivery-amount'),grand=$('bls-grand-amount'),shipLabel=$('bls-delivery-label'),note=$('bls-fulfillment-note');
  if(shipLabel)shipLabel.textContent=deliveryShip?'Shipping — UPS 2-Day':'Local pickup — no shipping';
  if(note)note.textContent=deliveryShip?'Enter the delivery address before placing your order.':'Free local pickup selected. No shipping charge or address required.';
  if(shipTotal)shipTotal.textContent=money(deliveryFee());
  if(grand)grand.textContent=money(grandTotal());
  inlineIntent=null;inlineIntentCart='';
  refreshCheckoutAction();
  var radio=document.querySelector('input[name="bls-pay"]:checked');
  if(radio&&radio.value==='Apple Pay')setupInlinePayment();
}
function inlineStatus(message){
  var el=$('bls-suberr');if(!el)return;
  el.textContent=message||'';el.classList.toggle('on',!!message);
}
function inlineReset(){
  if(inlineCard){try{inlineCard.destroy();}catch(e){} inlineCard=null;}
  inlineWallet=null;inlineWalletReady=false;inlineIntent=null;inlineIntentCart='';
}
function createInlineIntent(){
  var key=inlineCartKey();
  if(inlineIntent&&inlineIntentCart===key)return Promise.resolve(inlineIntent);
  var name=$('bls-name').value.trim(),contact=$('bls-contact').value.trim();
  return fetch(STRIPE_FN,{method:'POST',headers:{'Content-Type':'application/json',apikey:ANON},
    body:JSON.stringify({action:'intent',client:SLUG,name:name,contact:contact,fulfillment:deliveryOrder(),
      items:cartList().map(function(i){return {id:i.id,qty:i.qty};})})})
  .then(function(r){return r.json().then(function(j){if(!r.ok||!j.client_secret||!j.intent_id)throw Error(j.error||'Unable to start payment.');return j;});})
  .then(function(j){
    if(j.amount!==inlineAmount())throw Error('The cart total changed. Please refresh and try again.');
    inlineIntent=j;inlineIntentCart=key;return j;
  });
}
function verifyInlinePaid(intentId){
  return fetch(STRIPE_FN,{method:'POST',headers:{'Content-Type':'application/json',apikey:ANON},
    body:JSON.stringify({action:'verify_intent',client:SLUG,intent_id:intentId})})
  .then(function(r){return r.json().then(function(j){if(!r.ok||!j.paid)throw Error('Payment confirmation is pending.');return j;});})
  .then(function(){
    submitted=true;saveSavedCheckout($('bls-contact')&&$('bls-contact').value.trim());cart={};saveCart();renderBar();
    var h=$('bls-cart');
    if(h)h.innerHTML='<h1 class="bls-h">Payment received — Order confirmed</h1><p class="bls-note">Your card or Apple Pay payment was verified. Your order is recorded and will be prepared after review. A confirmation email is on its way if you entered an email.</p><button type="button" class="bls-btn bls-wide" id="bls-done-paid">Back to protocol</button>';
    var btn=$('bls-done-paid');if(btn)btn.onclick=function(){window.go('proto');};
  });
}
function inlinePaymentPending(){
  inlineProcessing=true;
  var btn=$('bls-submit');if(btn){btn.disabled=true;btn.textContent='Checking payment…';}
  inlineStatus('Your payment status needs verification. Check your Stripe receipt before trying again to avoid a duplicate payment.');
}
function setupInlinePayment(){
  if(!inlineSupported())return;
  var radio=document.querySelector('input[name="bls-pay"]:checked'),choice=radio?radio.value:'';
  var holder=$('bls-card-wrap');
  if(holder)holder.hidden=choice!=='Pay with card';
  if(choice==='Pay with card'&&!inlineCard){
    getInlineStripe().then(function(stripe){
      if(!document.getElementById('bls-card-field')||inlineCard)return;
      inlineCard=stripe.elements().create('card',{hidePostalCode:false});
      inlineCard.mount('#bls-card-field');
      inlineStatus('');
    }).catch(function(){inlineStatus('Secure card form could not load. Please try again.');});
  }
  if(choice==='Apple Pay'&&!inlineWallet){
    getInlineStripe().then(function(stripe){
      var request=stripe.paymentRequest({country:'US',currency:'usd',total:{label:'BioLinked order (including card fee)',amount:inlineAmount()},requestPayerName:true,requestPayerEmail:true});
      return request.canMakePayment().then(function(supported){
        if(!supported||!supported.applePay)throw Error('Apple Pay is not available in this browser. Please use Safari or choose a card.');
        inlineWallet=request;inlineWalletReady=true;inlineStatus('');
        request.on('paymentmethod',function(ev){
          inlineProcessing=true;
          createInlineIntent().then(function(intent){
            return stripe.confirmCardPayment(intent.client_secret,{payment_method:ev.paymentMethod.id},{handleActions:false})
              .then(function(result){
                if(result.error){ev.complete('fail');throw result.error;}
                ev.complete('success');
                if(result.paymentIntent.status==='requires_action')return stripe.confirmCardPayment(intent.client_secret);
                return result;
              }).then(function(result){
                if(result.error)throw result.error;
                if(result.paymentIntent.status!=='succeeded')throw Error('Payment not completed.');
                return verifyInlinePaid(intent.intent_id);
              });
          }).catch(function(err){
            try{ev.complete('fail');}catch(e){}
            if(inlineIntent){inlinePaymentPending();return;}
            inlineProcessing=false;inlineStatus(err.message||'Apple Pay did not complete. Please try again.');
            refreshCheckoutAction();
          });
        });
      });
    }).catch(function(e){inlineStatus(e.message||'Apple Pay unavailable.');});
  }
}

/* ---------- render: cart + checkout ---------- */
function bacProduct(){var best=null;products.forEach(function(p){if(!isBac(p.name)||!p.inStock)return;var t=/10\s*ml/i.test(p.name);if(!best||(t&&!/10\s*ml/i.test(best.name)))best=p;});return best;}
function renderCart(){
  var h=$('bls-cart'); if(!h||submitted||inlineProcessing) return;
  if(inlineSupported())inlineReset();
  var items=cartList(), o=['<h1 class="bls-h">Your cart</h1>'];
  if(!items.length){h.innerHTML=o.join('')+'<div class="bls-state">Your cart is empty.<br><button type="button" class="bls-btn" onclick="history.back()">Keep shopping</button></div>';return;}
  o.push('<div class="bls-list">'+items.map(function(it){return '<div class="bls-row"><div class="bls-rm"><div class="bls-nm">'+esc(it.name)+'</div><div class="bls-sub">'+money(it.price)+' each · '+money(it.price*it.qty)+'</div></div>'+((SLUG==='gmahan' && it.name==='BAC Water - 10ml' && items.length>1)?'<span>1 per order</span>':stepper(it.id,it.qty)+'<button type="button" class="bls-x" data-del="'+esc(it.id)+'" aria-label="Remove '+esc(it.name)+'">&times;</button>')+'</div>';}).join('')+'</div>');
  var hasBac=items.some(function(i){return isBac(i.name);}), vials=items.reduce(function(s,i){return s+(needsRecon(i.name)?i.qty:0);},0), bp=bacProduct();
  if(SLUG==='gmahan' && (!items.some(function(i){return i.name==='BAC Water - 10ml' && i.qty===1;}) ||
      items.some(function(i){var p=productById(i.id);return !p||!p.inStock||p.available<i.qty;}))){
    h.innerHTML=o.join('')+'<p class="bls-note" role="status">A required item is unavailable in the selected quantity. Please update your cart.</p>';return;
  }
  if(!hasBac&&vials&&bp){var n=Math.max(1,Math.ceil(vials/3));o.push('<div class="bls-bac"><b>Need BAC water?</b><span>We suggest '+n+' × '+esc(bp.name)+' ('+money(bp.price)+' each) for your '+vials+' vial'+(vials===1?'':'s')+'. Optional.</span><button type="button" class="bls-btn" data-bac="'+esc(bp.id)+'" data-n="'+n+'">Add '+n+' BAC · '+money(bp.price*n)+'</button></div>');}
  o.push('<div class="bls-tot"><div><span>Subtotal</span><span>'+money(subtotal())+'</span></div><div><span id="bls-delivery-label">Shipping — UPS 2-Day</span><span id="bls-delivery-amount">'+money(deliveryFee())+'</span></div><div class="g"><span>Total</span><span id="bls-grand-amount">'+money(grandTotal())+'</span></div></div>');
  var nm=''; try{var w=document.querySelector('.who .wn');nm=w?w.textContent.trim():'';}catch(e){}
  o.push('<form id="bls-form" class="bls-form" novalidate><div class="seclbl">Your details</div>'+
    '<label class="bls-fld" id="bls-fn"><span>Name</span><input id="bls-name" autocomplete="name" value="'+esc(nm||deliveryDraft.name||'')+'"><em>Please add your name.</em></label>'+
    '<label class="bls-fld" id="bls-fc"><span>Email</span><input id="bls-contact" type="email" autocomplete="email" inputmode="email" value="'+esc(deliveryDraft._contact||'')+'"><em>Enter the email we should send your confirmation to.</em></label>'+
    '<div class="seclbl">Delivery</div>'+
    (optionalShipping()?'<label class="bls-delivery-check"><input id="bls-ship-check" type="checkbox"'+(deliveryShip?' checked':'')+'><span><strong>Ship my order — $9.99 UPS 2-Day</strong><small>Uncheck for free local pickup</small></span></label>':'')+
    '<div id="bls-address-fields"'+(deliveryShip?'':' hidden')+'>'+
      '<label class="bls-fld"><span>Ship-to name</span><input id="bls-addr-name" autocomplete="shipping name" value="'+esc(deliveryDraft.name||nm||'')+'"></label>'+
      '<label class="bls-fld"><span>Street address</span><input id="bls-addr-line1" autocomplete="shipping address-line1" placeholder="Street address" value="'+esc(deliveryDraft.line1)+'"></label>'+
      '<label class="bls-fld"><span>Apartment / suite (optional)</span><input id="bls-addr-line2" autocomplete="shipping address-line2" value="'+esc(deliveryDraft.line2)+'"></label>'+
      '<label class="bls-fld"><span>City</span><input id="bls-addr-city" autocomplete="shipping address-level2" value="'+esc(deliveryDraft.city)+'"></label>'+
      '<div class="bls-address-row"><label class="bls-fld"><span>State</span><input id="bls-addr-state" maxlength="2" autocomplete="shipping address-level1" placeholder="CO" value="'+esc(deliveryDraft.state)+'"></label>'+
      '<label class="bls-fld"><span>ZIP code</span><input id="bls-addr-postal_code" inputmode="numeric" autocomplete="shipping postal-code" placeholder="80516" value="'+esc(deliveryDraft.postal_code)+'"></label></div>'+
    '</div><p id="bls-fulfillment-note" class="bls-note">'+(optionalShipping()?'Uncheck shipping to pick up in person. No shipping fee will be charged.':'Enter the delivery address before placing your order. $9.99 UPS 2-Day shipping is added to every order.')+'</p>'+
    '<div class="seclbl">Pay with</div><div class="bls-pays" id="bls-pays">'+(inlineSupported()?(SLUG==='gmahan'?['Apple Pay','Pay with card','Venmo','Cash App','Zelle']:['Apple Pay','Pay with card','Cash App','Venmo','Zelle']):['Cash App','Venmo','Zelle']).filter(function(m){return m!=='Apple Pay'||(window.ApplePaySession&&window.ApplePaySession.canMakePayments&&window.ApplePaySession.canMakePayments());}).map(function(m){return '<label class="bls-pay"><input type="radio" name="bls-pay" value="'+m+'"><span>'+m+'</span></label>';}).join('')+'</div><em class="bls-err" id="bls-payerr">Choose how you’ll pay.</em>'+
    (inlineSupported()?'<p class="bls-note">Apple Pay and card include a 3% fee.</p>':'')+
    '<div id="bls-card-total" class="bls-note" aria-live="polite"></div>'+
    (inlineSupported()?'<div id="bls-card-wrap" hidden><label class="bls-fld"><span>Credit or debit card</span><div id="bls-card-field" style="padding:14px;background:var(--card);border:1px solid var(--line);border-radius:9px;min-height:50px"></div></label><p class="bls-note">Your card is securely processed by Stripe. BioLinked never sees your card details.</p></div>':'')+
    '<button type="submit" class="bls-btn bls-wide" id="bls-submit">Choose payment method</button><em class="bls-err" id="bls-suberr"></em>'+
    '<p class="bls-note">'+(inlineSupported()?'Apple Pay opens a secure payment sheet here; cards are entered directly above. ':'')+'For Cash App, Venmo or Zelle, you pay after submitting. Your order ships once payment is confirmed.</p></form>');
  h.innerHTML=o.join('');
  $('bls-form').onsubmit=submitOrder;
  $('bls-form').addEventListener('change',function(){refreshCheckoutAction();setupInlinePayment();});
  if($('bls-ship-check')) $('bls-ship-check').addEventListener('change',updateDeliveryUI);
  ['name','line1','line2','city','state','postal_code'].forEach(function(k){
    var field=$('bls-addr-'+k);if(!field)return;
    field.addEventListener('input',function(){deliveryDraft[k]=field.value.trim();field.setCustomValidity('');inlineIntent=null;inlineIntentCart='';});
  });
  updateDeliveryUI();
  refreshCheckoutAction();
}
function refreshCheckoutAction(){
  var btn=$('bls-submit'), fee=$('bls-card-total'), selected=document.querySelector('input[name="bls-pay"]:checked');
  if(!btn||!fee)return;
  var choice=selected?selected.value:'';
  var isCard=choice==='Apple Pay'||choice==='Pay with card';
  var base=Math.round(grandTotal()*100);
  var feeCents=Math.round(base*.03);
  fee.textContent=isCard?'Order '+money(base/100)+' + card fee '+money(feeCents/100)+' = '+money((base+feeCents)/100):'';
  btn.textContent=isCard?'Pay now securely':choice?'Submit order — Pay separately':'Choose payment method';
  btn.disabled=!choice||inlineProcessing;
}
function submitOrder(e){
  e.preventDefault(); if(submitted||inlineProcessing) return;
  var items=cartList(); if(!items.length) return;
  var name=$('bls-name').value.trim(), contact=$('bls-contact').value.trim(), pr=document.querySelector('input[name="bls-pay"]:checked'), ok=true;
  $('bls-fn').classList.toggle('bad',!name); $('bls-fc').classList.toggle('bad',!isEmail(contact)); $('bls-payerr').classList.toggle('on',!pr);
  if(!name||!isEmail(contact)||!pr) ok=false;
  if(ok&&!checkDelivery())ok=false;
  if(!ok) return;
  var grand=grandTotal(), btn=$('bls-submit'); btn.disabled=true; var isCard=pr.value==='Apple Pay'||pr.value==='Pay with card'; btn.textContent=isCard?'Opening secure payment…':'Submitting order…';
  if(inlineSupported()&&isCard){
    if(pr.value==='Apple Pay'){
      if(!inlineWalletReady){btn.disabled=false;refreshCheckoutAction();inlineStatus('Apple Pay is loading or unavailable. Try again or select a card.');return;}
      btn.disabled=false;refreshCheckoutAction();
      try{inlineWallet.show();}catch(e){inlineStatus('Unable to open Apple Pay. Please try Safari or select a card.');}
      return;
    }
    if(!inlineCard){btn.disabled=false;refreshCheckoutAction();inlineStatus('The secure card form is loading. Please try again.');return;}
    inlineProcessing=true;
    getInlineStripe().then(function(stripe){
      return createInlineIntent().then(function(intent){
        return stripe.confirmCardPayment(intent.client_secret,{payment_method:{card:inlineCard,billing_details:{name:name,email:/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(contact)?contact:undefined}}})
        .then(function(result){if(result.error)throw result.error;if(!result.paymentIntent||result.paymentIntent.status!=='succeeded')throw Error('Payment not completed.');return verifyInlinePaid(intent.intent_id);});
      });
    }).catch(function(err){
      if(inlineIntent){inlinePaymentPending();return;}
      inlineProcessing=false;inlineStatus(err.message||'Card payment could not be started.');
      refreshCheckoutAction();
    });
    return;
  }

  var body={name:name,contact:contact,client:SLUG,payment:{method:pr.value},fulfillment:deliveryOrder(),items:items.map(function(i){return {name:i.name,qty:i.qty,price:i.price};})};
  fetch(ORDER_FN,{method:'POST',headers:{'Content-Type':'application/json',apikey:ANON,Authorization:'Bearer '+ANON},body:JSON.stringify(body)})
  .then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();})
  .then(function(j){if(!j||!j.ok)throw new Error('bad');submitted=true;saveSavedCheckout(contact);var st=Number(j.total);cart={};saveCart();renderBar();showConfirm(isFinite(st)?st:grand,j.client_email==='sent');})
  .catch(function(){btn.disabled=false;refreshCheckoutAction();var s=$('bls-suberr');s.textContent='Something went wrong submitting your order. Please try again, or message us directly.';s.classList.add('on');});
}
function verifyStripeReturn(){
  if(!inlineSupported())return;
  var qs=new URLSearchParams(location.search), state=qs.get('bl_checkout');
  if(!state)return;
  var sid=qs.get('session_id');
  try{history.replaceState(history.state||{},'',location.pathname);}catch(e){}
  openCart();
  if(state!=='success'||!sid)return;
  var h=$('bls-cart');
  h.innerHTML='<h1 class="bls-h">Verifying payment…</h1><p class="bls-note">Checking your secure Stripe payment. No additional charge will be made.</p>';
  fetch(STRIPE_FN,{method:'POST',headers:{'Content-Type':'application/json',apikey:ANON},body:JSON.stringify({action:'verify',client:SLUG,session_id:sid})})
  .then(function(r){return r.json().then(function(j){if(!r.ok||!j.paid)throw Error(j.error||'not verified');});})
  .then(function(){submitted=true;cart={};saveCart();renderBar();h.innerHTML='<h1 class="bls-h">Payment received</h1><p class="bls-note">Stripe verified your payment. Your order is recorded and will be prepared after review.</p><button class="bls-btn bls-wide" type="button" id="bls-paid-done">Back to protocol</button>';var done=$('bls-paid-done');if(done)done.onclick=function(){window.go('proto');};})
  .catch(function(){h.innerHTML='<h1 class="bls-h">Payment confirmation pending</h1><p class="bls-note">We could not confirm your payment automatically. Check your Stripe receipt before trying again to avoid a duplicate charge. Contact BioLinked for help.</p>';});
}

function showConfirm(grand,mailed){
  var M=money(grand), amt=grand.toFixed(2);
  $('bls-cart').innerHTML='<h1 class="bls-h">Order received</h1><p class="sub">Total '+M+(optionalShipping()?(deliveryShip?' (includes $9.99 shipping).':' (free local pickup).'):' (includes $9.99 UPS 2-Day shipping).')+' Choose a payment option:</p>'+
    '<a class="bls-btn bls-wide" href="https://cash.app/$micahpauldino/'+amt+'" target="_blank" rel="noopener">Pay with Cash App</a>'+
    '<a class="bls-btn bls-wide" href="https://venmo.com/micahp20?txn=pay&amount='+amt+'&note='+encodeURIComponent('BioLinked Order')+'" target="_blank" rel="noopener">Pay with Venmo</a>'+
    '<button type="button" class="bls-btn bls-wide" id="bls-zelle">Copy Zelle payment details</button><p class="bls-note" id="bls-zs"></p>'+
    '<p class="bls-note">If a button doesn’t open, send '+M+' to Cash App $micahpauldino, Venmo @micahp20, or Zelle 720-938-0698. Your order ships once payment is confirmed.'+(mailed?' A confirmation email is on its way.':'')+'</p>'+
    '<button type="button" class="bls-btn bls-wide bls-ghost" id="bls-done">Back to my protocol</button>';
  $('bls-zelle').onclick=function(){var n='720-938-0698',detail='Zelle recipient: '+n+' · Amount: '+M,d=function(){$('bls-zs').textContent='Zelle: '+n+' · Amount '+M+'. Details copied; enter the amount in your banking app.';};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(detail).then(d,d);else d();};
}


/* ---------- navigation + history ---------- */
var origGo=window.go;
function show(v){ if(!$('v-'+v)) v='proto'; cur=v; origGo(v); }
window.go=function(v){
  if(v==='shop'){openShop();return;} if(v==='cart'){openCart();return;}
  if(pane) showPane(null);
  if(v!==cur){ try{history.pushState({blv:v},'');}catch(e){} } show(v);
};
function goBack(){ if(history.state&&history.state.blv&&history.length>1&&cur!=='proto') history.back(); else window.go('proto'); }
window.addEventListener('popstate',function(e){
  var s=e.state||{};
  if(s.blo){ showPane(s.blo); return; }
  if(pane) showPane(null);
  var v=s.blv||'proto'; if(v!==cur) show(v);
});

document.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('button,a'); if(!t) return;
  if(t.classList.contains('bls-oback')){e.preventDefault();closeAll();return;}
  if(t.id==='bls-ocart'){e.preventDefault();openCart();return;}
  if(t.id==='bls-done'){e.preventDefault();submitted=false;showPane(null);try{history.replaceState({blv:'proto'},'');}catch(x){}window.go('proto');renderCart();return;}
  if(t.classList.contains('bls-back')){e.preventDefault();goBack();return;}
  if(t.classList.contains('bls-home')){e.preventDefault();window.go('proto');return;}
  var a;
  if((a=t.getAttribute('data-info'))){e.preventDefault();openInfo(a);return;}
  if((a=t.getAttribute('data-add'))){addQty(a,1);return;}
  if((a=t.getAttribute('data-inc'))){addQty(a,1);return;}
  if((a=t.getAttribute('data-dec'))){addQty(a,-1);return;}
  if((a=t.getAttribute('data-del'))){setQty(a,0);return;}
  if((a=t.getAttribute('data-bac'))){var c=cart[a];setQty(a,Math.max(c?c.qty:0,parseInt(t.getAttribute('data-n'),10)||1));return;}
  if((a=t.getAttribute('data-cat'))&&t.classList.contains('bls-chip')){activeCat=a;renderShop();return;}
  if(SLUG==='gmahan' && t.hasAttribute('data-cyc')){
    var selected=CYCLES[Number(t.getAttribute('data-cyc'))];
    var quote=selected && savedCycles.find(function(cycle){return cycle.name===selected.name;});
    var message=addCatalogQuote(quote);
    if(message){
      var notice=$('bls-quote-status');
      if(!notice){notice=document.createElement('p');notice.id='bls-quote-status';notice.setAttribute('role','status');}
      t.after(notice);notice.textContent=message;
    }
    return;
  }
  if(t.hasAttribute('data-cyc')){var cy=CYCLES[+t.getAttribute('data-cyc')];if(cy&&cy.personal){addPersonalQuote(cy.name);return;}if(cy){cycleLines(cy).forEach(function(l){if(l.p&&l.p.inStock){var c2=cart[l.p.id];setQtyQuiet(l.p.id,(c2?c2.qty:0)+l.qty);}});sync();}return;}
});
document.addEventListener('keydown',function(e){ if(e.key!=='Escape') return; var im=$('bls-im'); if(im&&im.classList.contains('on')){closeInfo();return;} if(pane){closeAll();return;} if(cur!=='proto'&&!document.querySelector('.sheet.on,.sheet.open')) goBack(); });

function init(){
  ensureLib(); ensureViews(); backBars(); navEntries(); inAppLinks(); ensureOverlay();
  /* remove leftovers from the earlier version if a cached copy injected them */
  ['bls-dock','bls-paycta','v-web'].forEach(function(id){var x=$(id);if(x)x.remove();});
  document.querySelectorAll('.bls-herocta,.bls-navshop,.bls-order,.snav[data-v="shop"]').forEach(function(x){x.remove();});
  try{history.replaceState({blv:'proto'},'');}catch(e){}
  renderShop(); renderCart(); renderBar(); loadSavedCheckout();loadCatalog(); verifyStripeReturn();
  window.BLShop={open:openShop,hasCatalogQuote:hasCatalogQuote,addCatalogQuote:addCatalogQuote,addQuote:addPersonalQuote,cart:function(){return cartList();},products:function(){return products;},protocol:function(){return protocolList();},cycleTotals:function(){return CYCLES.map(function(c){return [c.name,cycleTotal(c)];});}};
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
