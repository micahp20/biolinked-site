/* Hub checkout inside the legacy invoice sheet. Amounts stay on the stored hub order. */
(function () {
  "use strict";
  var PAYMENT_FN = "https://bfjydzealeethhcpdfxl.supabase.co/functions/v1/create-payment-intent";
  var MANUAL = { venmo: "Micahp20", zelle: "720-938-0698" };
  var currentOrder = null;

  function page() { return window.__HUB_PAGE__ || {}; }
  function orders() { return page().orders || []; }
  function inv() { return window.INV || []; }

  function money(cents) {
    var n = Math.round(Number(cents) || 0);
    return (n < 0 ? "-" : "") + "$" + (Math.abs(n) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function orderForIndex(i) {
    var row = inv()[i];
    if (!row) return null;
    var list = orders();
    for (var k = 0; k < list.length; k++) if (list[k].id === row.hubId) return list[k];
    return list[i] || null;
  }

  function unpaidOrders() {
    return orders().filter(function (o) { return o.status !== "paid" && Number(o.total_cents) >= 50; });
  }

  var nativeFetch = window.fetch;
  window.fetch = function (input, init) {
    try {
      var url = typeof input === "string" ? input : (input && input.url) || "";
      if (url.indexOf("create-payment-intent") >= 0 && init && typeof init.body === "string") {
        var body = JSON.parse(init.body);
        if (body && body.action === "record" && body.client === "p" && currentOrder) {
          body.client = "hub";
          body.quote = currentOrder.id;
          init = Object.assign({}, init, { body: JSON.stringify(body) });
        }
      }
    } catch (e) {}
    return nativeFetch.call(this, input, init);
  };

  function buttonHtml(order) {
    var cardAmount = (Number(order.card_cents || 0) / 100).toFixed(2);
    var base = (Number(order.total_cents || 0) / 100).toFixed(2);
    var venmo = "https://venmo.com/" + encodeURIComponent(MANUAL.venmo) + "?txn=pay&amount=" + base + "&note=" + encodeURIComponent("Consulting");
    return '' +
      '<div class="payrow hub-pay" data-hub-order="' + order.id + '">' +
      '<div class="bl-applepay" data-client="hub" data-card="1" data-quote="' + order.id + '" data-amount="' + cardAmount + '" data-label="BioLinked Solutions"></div>' +
      '<button type="button" class="paybtn" data-cart-card="1" data-client="hub" data-quote="' + order.id + '">Pay with card</button>' +
      '<div class="cardfee-note" style="width:100%;text-align:center;font-size:11px;opacity:.7;margin:-4px 0 2px">Apple Pay and card include a 3% fee</div>' +
      '<a class="paybtn vm" target="_blank" rel="noopener" data-note="Consulting" href="' + venmo + '">Pay with Venmo</a>' +
      '<button type="button" class="paybtn zl" data-zelle="1">Send via Zelle to ' + MANUAL.zelle + '</button>' +
      '</div>' +
      '<small class="vmpriv" style="display:block;margin:6px 0 0;font-size:12px;line-height:1.35;text-align:center;opacity:.8">Venmo: Make private!</small>';
  }

  function enhancePay(order) {
    var pay = document.getElementById("i-pay");
    if (!pay || !order || order.status === "paid" || Number(order.total_cents) < 50) return;
    currentOrder = order;
    var details = document.getElementById("bl-quote-details");
    pay.querySelectorAll(".payrow, .vmpriv, .hub-pay, .cardfee-note").forEach(function (n) { n.remove(); });
    var wrap = document.createElement("div");
    wrap.innerHTML = buttonHtml(order);
    while (wrap.firstChild) pay.appendChild(wrap.firstChild);
    if (details && details.parentNode === pay) pay.insertBefore(details, pay.firstChild);
    if (window.BLApplePay && typeof window.BLApplePay.mount === "function") window.BLApplePay.mount();
  }

  function enhanceHero() {
    var hero = document.getElementById("payhero");
    var open = unpaidOrders();
    if (!hero || open.length !== 1) {
      if (hero && open.length !== 1) hero.querySelectorAll(".payrow, .vmpriv").forEach(function (n) { n.remove(); });
      return;
    }
    var order = open[0];
    var row = hero.querySelector(".payrow");
    if (!row) return;
    var holder = document.createElement("div");
    holder.innerHTML = buttonHtml(order);
    row.replaceWith(holder.firstChild);
    var priv = hero.querySelector(".vmpriv");
    if (priv) priv.textContent = "Venmo: Make private!";
  }

  function wire() {
    var prev = window.openInv;
    window.openInv = function (i) {
      if (typeof prev === "function") prev.apply(this, arguments);
      var order = orderForIndex(i);
      currentOrder = order;
      enhancePay(order);
      setTimeout(function () { enhancePay(order); }, 50);
      setTimeout(function () { enhancePay(order); }, 400);
    };
    enhanceHero();
    setTimeout(enhanceHero, 600);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
  window.addEventListener("load", function () { wire(); enhanceHero(); });
})();
