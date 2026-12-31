/* BioLinked direct Apple Pay button.
   Markup: <div class="bl-applepay" data-client="<slug>" data-quote="<quote id>"
             data-amount="<charge incl. 3% fee>" data-label="..."></div>
   Shown only when Stripe reports Apple Pay is available on this device/browser.
   The server (Supabase edge function create-payment-intent) decides the real
   amount from its allowlist; data-amount is only for the Apple Pay sheet display
   and must match. Never marks the page paid — Micah records payments manually. */
(function(){
  // Stripe live publishable key (public by design). Empty = button stays hidden.
  var PK = 'pk_live_51TMDWSHwQK95IJPpixddZyDAy6a2vVaNSdr8u8ydgEeTZlp92IfUGHkIoNNe87M8zcYASjbe3ZBtxa0AGZMGBSFH00BTgJwLtC';
  var FN = 'https://bfjydzealeethhcpdfxl.supabase.co/functions/v1/create-payment-intent';
  if (!PK) return;
  var stripeP = null;
  function checkoutDetails(){
    if (typeof window.BLQuoteCheckoutDetails === 'function') return window.BLQuoteCheckoutDetails();
    return { ok:false, error:'Add your shipping address and email before paying.' };
  }
  function intentBody(el){
    var d=checkoutDetails();
    var body={ client: el.dataset.client, quote: el.dataset.quote, name:d.name, contact:d.contact, fulfillment:d.fulfillment };
    if(el.dataset.client==='quote-builder') body.builder=d.builder;
    return body;
  }
  function confirmPaid(intentId, el, extra){
    if(!intentId) return Promise.resolve();
    return fetch(FN, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ action:'confirm', intent_id:intentId }) })
      .then(function(r){ return r.json().catch(function(){return {};}); })
      .then(function(j){
        if (extra) extra(j && j.client_email==='sent');
        return j;
      }).catch(function(){ if (extra) extra(false); });
  }
  function loadStripe(){
    if (stripeP) return stripeP;
    stripeP = new Promise(function(res, rej){
      if (window.Stripe) return res(window.Stripe(PK));
      var stale = document.querySelector('script[data-bl-stripe]'); if (stale) stale.remove();
      var s = document.createElement('script'), done = false;
      s.src = 'https://js.stripe.com/v3/'; s.async = true; s.setAttribute('data-bl-stripe', '1');
      var t = setTimeout(function(){ if (done) return; done = true; s.remove(); rej(new Error('stripe_timeout')); }, 15000);
      s.onload = function(){ if (done) return; done = true; clearTimeout(t); window.Stripe ? res(window.Stripe(PK)) : rej(new Error('stripe_missing')); };
      s.onerror = function(){ if (done) return; done = true; clearTimeout(t); s.remove(); rej(new Error('stripe_load')); };
      document.head.appendChild(s);
    }).catch(function(e){ stripeP = null; throw e; });   /* a failed load must not be remembered: the next tap tries again */
    return stripeP;
  }
  function msg(el, cls, text){
    var m = el.querySelector('.apmsg') || document.createElement('div');
    m.className = 'apmsg ' + cls; m.textContent = text; el.appendChild(m);
  }
  function init(el){
    if (el.dataset.apInit) return; el.dataset.apInit = '1';
    var cents = Math.round(parseFloat(el.dataset.amount || '0') * 100);
    if (!(cents > 0)) return;
    loadStripe().then(function(stripe){
      var pr = stripe.paymentRequest({
        country: 'US', currency: 'usd',
        total: { label: 'BioLinked Solutions', amount: cents },   // generic: no product names reach Apple Pay / Stripe
        requestPayerName: true, requestPayerEmail: true
      });
      pr.canMakePayment().then(function(r){
        if (!r || !r.applePay) return;   // Apple Pay only; card link stays as fallback
        el.innerHTML = '<button type="button" class="apbtn" lang="en" aria-label="Pay with Apple Pay"></button>';
        // No price on the button and no separate note: the page's single
        // "Apple Pay and card include a 3% fee" line sits under the card button.
        el.classList.add('ready');
        el.querySelector('.apbtn').addEventListener('click', function(){
          var d=checkoutDetails();
          if(!d.ok){ msg(el,'err', d.error||'Add your shipping address and email before paying.'); return; }
          pr.show();
        });
        pr.on('paymentmethod', function(ev){
          var d=checkoutDetails();
          if(!d.ok){ ev.complete('fail'); msg(el,'err', d.error||'Add your shipping address and email before paying.'); return; }
          fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(intentBody(el)) })
          .then(function(r){ return r.json(); })
          .then(function(d){
            if (!d.client_secret || d.amount !== cents) throw new Error(d.error || 'amount_mismatch');
            var intentId=d.intent_id;
            return stripe.confirmCardPayment(d.client_secret, { payment_method: ev.paymentMethod.id }, { handleActions: false })
              .then(function(res){
                if (res.error) { ev.complete('fail'); throw res.error; }
                ev.complete('success');
                if (res.paymentIntent.status === 'requires_action') {
                  return stripe.confirmCardPayment(d.client_secret).then(function(r2){ if (r2.error) throw r2.error; return intentId; });
                }
                return intentId;
              });
          })
          .then(function(intentId){
            return confirmPaid(intentId, el, function(mailed){
              var btn=el.querySelector('.apbtn'); if(btn) btn.remove();
              msg(el, 'ok', 'Thank you! Your Apple Pay payment went through.'+(mailed?' Your order confirmation is on its way by email.':(el.dataset.client==='quote-builder'?'':' Micah will confirm it on your page shortly.')));
            });
          })
          .catch(function(){
            try { ev.complete('fail'); } catch(e) {}
            msg(el, 'err', 'Apple Pay didn\u2019t go through. Please try again or use Pay with card.');
          });
        });
      });
    }).catch(function(){});
  }
  function prepareCard(wallet){
    if(wallet.dataset.card!=='1' && !['lprice','eprice','dbarajas'].includes(wallet.dataset.client)) return;
    var button=wallet.parentElement.querySelector('[data-cart-card],button[title="Card checkout pending"]');
    if(!button || button.dataset.bound) return;
    button.dataset.bound='1'; button.disabled=false; button.removeAttribute('title');
    var label=button.innerHTML;
    button.onclick=async function(){
      if(button.disabled) return;           // double-tap guard
      button.disabled=true; button.setAttribute('aria-busy','true'); button.textContent='Opening\u2026';
      var old=button.parentElement.querySelector('.bl-card-form'); if(old) old.remove();
      var form=document.createElement('form'), field=document.createElement('div'), submit=document.createElement('button'), status=document.createElement('small');
      field.style.cssText='background:white;padding:14px;border-radius:8px';
      submit.className='paybtn'; submit.type='submit'; submit.textContent='Confirm card payment';
      status.setAttribute('role','status');
      form.className='bl-card-form'; form.onsubmit=function(event){event.preventDefault()}; form.append(field,submit,status);
      var secret;
      try{
        var stripe; try{ stripe=await loadStripe(); }catch(e1){ stripe=await loadStripe(); }   /* one automatic retry on a flaky connection */
        var card=stripe.elements().create('card');
        button.after(form); card.mount(field);
        button.innerHTML=label; button.removeAttribute('aria-busy'); button.hidden=true; var rn=button.parentElement.querySelector('.bl-card-retry'); if(rn) rn.remove();
        form.onsubmit=async function(event){
          event.preventDefault(); if(submit.disabled) return;
          submit.disabled=true; submit.textContent='Processing\u2026'; status.textContent='';
          try{
            var details=checkoutDetails();
            if(!details.ok) throw Error(details.error||'Add your shipping address and email before paying.');
            var intentId;
            if(!secret){
              var response=await fetch(FN,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(intentBody(wallet))});
              var data=await response.json();
              if(!response.ok || data.amount!==Math.round(Number(wallet.dataset.amount)*100)) throw Error(data.error==='invalid_shipping_address'?'Add your shipping address and email before paying.':'Unable to verify the cart total.');
              secret=data.client_secret; intentId=data.intent_id;
            }
            var result=await stripe.confirmCardPayment(secret,{payment_method:{card:card}});
            if(result.error) throw result.error;
            var mailed=false;
            if(result.paymentIntent && result.paymentIntent.status==='succeeded' && (intentId||result.paymentIntent.id)){
              var conf=await fetch(FN,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'confirm',intent_id:intentId||result.paymentIntent.id})}).then(function(r){return r.json().catch(function(){return {};});}).catch(function(){return {};});
              mailed=conf && conf.client_email==='sent';
            }
            status.textContent=(result.paymentIntent.status==='succeeded'?'Payment received.':'Payment submitted for processing.')+(mailed?' A confirmation email is on its way.':'');
            submit.hidden=true; card.unmount();
          }catch(error){status.textContent=(error&&error.message?error.message+' ':'')+'Nothing was charged unless you see a receipt. Tap Confirm to try again, or use Venmo or Zelle.';submit.textContent='Confirm card payment';submit.disabled=false;}
        };
      }catch(error){
        form.remove(); button.innerHTML=label; button.removeAttribute('aria-busy'); button.hidden=false; button.disabled=false;
        var note=button.parentElement.querySelector('.bl-card-retry')||document.createElement('small');
        note.className='bl-card-retry'; note.setAttribute('role','alert');
        note.textContent='The card form didn\u2019t open. Check your connection and tap Pay with card again, or use Venmo or Zelle.';
        button.after(note);
      }
    };
  }
  function scan(){ document.querySelectorAll('.bl-applepay').forEach(prepareCard); document.querySelectorAll('.bl-applepay').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
})();
