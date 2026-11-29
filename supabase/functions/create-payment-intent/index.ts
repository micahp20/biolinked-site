// create-payment-intent — BioLinked direct Apple Pay button backend.
// Amounts are NEVER taken from the browser: the browser sends only a client slug
// + quote id, and the charge comes from the allowlist below (base amount x 1.03,
// the 3% card fee rule, rounded to the cent). Requires the Supabase secret
// STRIPE_SECRET_KEY (live secret or restricted key with PaymentIntents write).
// Deploy with verify_jwt = false (public pages call it; the allowlist is the guard).

// Checkbox-cart pricing comes from the SAME generated file the pages read
// (/cart-config.json, built by tools/cart/build_cart_config.py). Redeploy this
// function whenever that file changes.
import CART from "./cart-config.json" with { type: "json" };
type CartQuote = { i: number; id: string; label: string; merch: number; bac: boolean; ship: boolean; flat?: boolean };
type CartClient = { card: boolean; own_sheet: boolean; quotes: CartQuote[] };
const CART_CLIENTS = (CART as { clients: Record<string, CartClient> }).clients;

// One pricing rule for single quotes and carts: merchandise + standard BAC water
// once + shipping once (each only if a selected quote carries it).
function cartQuote(slug: string, quoteId: string): Quote | undefined {
  const c = CART_CLIENTS[slug];
  if (!c || !c.card) return undefined;
  let ids: string[];
  if (quoteId.startsWith("cart:")) ids = quoteId.slice(5).split("+");
  else if (/^cart-[1-9](?:-[1-9]){1,8}$/.test(quoteId)) ids = quoteId.slice(5).split("-").map((n) => `cycle-${n}`);
  else ids = [quoteId];
  if (!ids.length || new Set(ids).size !== ids.length) return undefined;
  const qs = ids.map((id) => c.quotes.find((q) => q.id === id));
  if (!qs.every(Boolean)) return undefined;
  const sel = qs as CartQuote[];
  const base = sel.reduce((s, q) => s + q.merch, 0) +
    (sel.some((q) => q.bac) ? CART.standard_bac_cents : 0) +
    (sel.some((q) => q.ship) ? CART.shipping_cents : 0);
  if (!(base > 0)) return undefined;
  return { client: slug, label: sel.length === 1 ? sel[0].label : "Cart: " + sel.map((q) => q.label).join(" + "), base, charge: Math.round(base * (100 + CART.card_fee_pct) / 100) };
}

const ALLOWED_ORIGINS = [
  "https://biolinkedsolutions.com",
  "https://www.biolinkedsolutions.com",
];

type Quote = { client: string; label: string; base: number; charge: number };
// key: "<slug>/<quote id>". base/charge in cents. charge = round(base * 1.03).
const QUOTES: Record<string, Quote> = {
  "lprice/cycle-1": { client: "lprice", label: "Cycle 1", base: 141497, charge: 145742 },
  "lprice/cycle-2": { client: "lprice", label: "Cycle 2", base: 17998, charge: 18538 },
  "lprice/cycle-3": { client: "lprice", label: "Cycle 3", base: 14498, charge: 14933 },
  "lprice/cycle-4": { client: "lprice", label: "Cycle 4", base: 42997, charge: 44287 },
  "lprice/cycle-5": { client: "lprice", label: "Cycle 5", base: 56496, charge: 58191 },
  "eprice/cycle-1": { client: "eprice", label: "Cycle 1", base: 11997, charge: 12357 },
  "eprice/cycle-2": { client: "eprice", label: "Cycle 2", base: 16498, charge: 16993 },
  "eprice/cycle-3": { client: "eprice", label: "Cycle 3", base: 58497, charge: 60252 },
  "eprice/cycle-4": { client: "eprice", label: "Cycle 4", base: 15998, charge: 16478 },
  "dbarajas/cycle-1": { client: "dbarajas", label: "Cycle 1", base: 33498, charge: 34503 },
  "dbarajas/cycle-2": { client: "dbarajas", label: "Cycle 2", base: 12998, charge: 13388 },
  "dbarajas/cycle-3": { client: "dbarajas", label: "Cycle 3", base: 17498, charge: 18023 },
  "dbarajas/cycle-4": { client: "dbarajas", label: "Cycle 4", base: 28498, charge: 29353 },
  "dbarajas/cycle-5": { client: "dbarajas", label: "Cycle 5", base: 11498, charge: 11843 },
  "dbarajas/cycle-6": { client: "dbarajas", label: "Cycle 6", base: 42498, charge: 43773 },
  "dbarajas/cycle-7": { client: "dbarajas", label: "Cycle 7", base: 17998, charge: 18538 },
  "rgreen/hgh-sleep-balance-20261127": {
    client: "Ryan Green", label: "HGH + Sleep balance due", base: 18999, charge: 19569,
  },
  "vbernal-quintana/hgh-remaining-20261119": {
    client: "Valeria Bernal-Quintana", label: "HGH quote remaining balance", base: 22098, charge: 22761,
  },
  "bcrider/trt-hgh-20261123": {
    client: "Bryce Crider", label: "TRT + HGH quote", base: 118500, charge: 122055,
  },
  "ngillan/holy-trinity-20261124": {
    client: "Nic Gillan", label: "Holy Trinity + Tadalafil quote", base: 154497, charge: 159132,
  },
  "jesse/hgh-remaining-20261124": {
    client: "Jesse Brown", label: "7 HGH balance due", base: 31500, charge: 32445,
  },
};

function cors(origin: string | null) {
  const allow = origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

function json(body: unknown, status: number, origin: string | null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors(origin), "Content-Type": "application/json" },
  });
}


const SB = Deno.env.get("SUPABASE_URL") || "";
const SR = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const FROM = "BioLinked Solutions <admin@biolinkedsolutions.com>";
const OWNER = "admin@biolinkedsolutions.com";
const PAY: Record<string, string> = { "Venmo": "@micahp20", "Cash App": "$micahpauldino", "Zelle": "720-938-0698" };
const dbHeaders = () => ({ apikey: SR, Authorization: "Bearer " + SR, "Content-Type": "application/json" });
const safe = (s: unknown, max = 200) => String(s ?? "").trim().slice(0, max);
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const moneyDollars = (n: number) => "$" + Number(n || 0).toFixed(2);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
type ShipAddr = { name: string; line1: string; line2: string; city: string; state: string; postal_code: string };
type Fulfillment = { method: "pickup" } | { method: "shipping"; address: ShipAddr };
function emailFrom(contact: string) { return EMAIL_RE.test(contact) ? contact : null; }
function parseAddress(raw: any, fallbackName: string): ShipAddr | null {
  const address: ShipAddr = {
    name: safe(raw?.name || fallbackName, 200),
    line1: safe(raw?.line1, 160), line2: safe(raw?.line2, 100),
    city: safe(raw?.city, 100), state: safe(raw?.state, 2).toUpperCase(),
    postal_code: safe(raw?.postal_code, 10),
  };
  if (!address.name || !address.line1 || !address.city || !/^[A-Z]{2}$/.test(address.state) || !/^\d{5}(-\d{4})?$/.test(address.postal_code)) return null;
  return address;
}
function requireShipping(input: any, name: string): Fulfillment | null {
  if (input?.method === "pickup") return null;
  const address = parseAddress(input?.address, name);
  return address ? { method: "shipping", address } : null;
}
function fulfillmentText(f: Fulfillment) {
  if (f.method === "pickup") return "Local pickup — no shipping fee";
  const a = f.address;
  return "Ship to: " + [a.name, a.line1, a.line2, a.city, a.state, a.postal_code].filter(Boolean).join(", ");
}
function shippingLine(fulfillment: Fulfillment, shipping: number) {
  if (fulfillment.method === "pickup") return { label: "Local pickup", amount: 0 };
  if (shipping > 0) return { label: "Shipping (2-Day UPS)", amount: shipping };
  return { label: "Shipping included in quoted total", amount: 0 };
}
function quoteItems(q: Quote, slug: string, quoteId: string) {
  const c = CART_CLIENTS[slug];
  let ids: string[];
  if (quoteId.startsWith("cart:")) ids = quoteId.slice(5).split("+");
  else if (/^cart-[1-9](?:-[1-9]){1,8}$/.test(quoteId)) ids = quoteId.slice(5).split("-").map((n) => `cycle-${n}`);
  else ids = [quoteId];
  const items: { name: string; qty: number; price: number }[] = [];
  let shipping = 0;
  if (c) {
    const sel = ids.map((id) => c.quotes.find((x) => x.id === id)).filter(Boolean) as CartQuote[];
    for (const row of sel) items.push({ name: row.label, qty: 1, price: row.merch / 100 });
    if (sel.some((row) => row.bac)) items.push({ name: "BAC Water · 10 mL (one per order)", qty: 1, price: CART.standard_bac_cents / 100 });
    if (sel.some((row) => row.ship)) shipping = CART.shipping_cents / 100;
  } else {
    items.push({ name: q.label, qty: 1, price: q.base / 100 });
  }
  return { items, subtotal: Math.round((q.base / 100 - shipping) * 100) / 100, shipping, total: q.base / 100 };
}

function appendStripeShipping(params: URLSearchParams, fulfillment: Fulfillment) {
  if (fulfillment.method !== "shipping") return;
  const a = fulfillment.address;
  params.set("shipping[name]", a.name);
  params.set("shipping[address][line1]", a.line1);
  if (a.line2) params.set("shipping[address][line2]", a.line2);
  params.set("shipping[address][city]", a.city);
  params.set("shipping[address][state]", a.state);
  params.set("shipping[address][postal_code]", a.postal_code);
  params.set("shipping[address][country]", "US");
}
async function resendKey() {
  const r = await fetch(SB + "/rest/v1/rpc/bl_resend_key", { method: "POST", headers: dbHeaders(), body: "{}" });
  return r.ok ? await r.json() : null;
}
async function sendMail(k: string, to: string, subject: string, html: string) {
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + k, "Content-Type": "application/json" }, body: JSON.stringify({ from: FROM, to: [to], reply_to: "admin@biolinkedsolutions.com", subject, html }) });
  const j = await r.json().catch(() => ({}));
  return r.ok ? { ok: true, id: j.id } : { ok: false, error: String(j.message || r.status).slice(0, 200) };
}
function isCardMethod(method: string) {
  return /card|apple pay|stripe/i.test(method || "");
}
function cardFeeAmount(total: number, stored?: unknown) {
  const n = Number(stored);
  if (Number.isFinite(n) && n > 0) return Math.round(n * 100) / 100;
  return Math.round(Math.round(total * 100) * 0.03) / 100;
}
function chargedTotal(total: number, stored?: unknown) {
  return Math.round((total + cardFeeAmount(total, stored)) * 100) / 100;
}
function quoteOrderTable(opts: { items: { name: string; qty: number; price: number }[]; shipping: number; total: number; fulfillment: Fulfillment; method: string; fee?: unknown }) {
  const rows = opts.items.map((i) => `<tr><td style="padding:6px 0;border-bottom:1px solid #eee">${i.qty} × ${esc(i.name)}</td><td align="right" style="padding:6px 0;border-bottom:1px solid #eee">${moneyDollars(i.qty * i.price)}</td></tr>`).join("");
  const feeRows = isCardMethod(opts.method)
    ? `<tr><td style="padding:6px 0">Card fee (3%)</td><td align="right">${moneyDollars(cardFeeAmount(opts.total, opts.fee))}</td></tr><tr><td style="padding:8px 0"><b>Total charged</b></td><td align="right"><b>${moneyDollars(chargedTotal(opts.total, opts.fee))}</b></td></tr>`
    : "";
  const ship = shippingLine(opts.fulfillment, opts.shipping);
  return `<table width="100%" style="border-collapse:collapse;font-size:14px">${rows}<tr><td style="padding:6px 0">${ship.label}</td><td align="right">${moneyDollars(ship.amount)}</td></tr><tr><td style="padding:8px 0"><b>Total</b></td><td align="right"><b>${moneyDollars(opts.total)}</b></td></tr>${feeRows}</table>`;
}
function clientEmailHtml(opts: { name: string; items: { name: string; qty: number; price: number }[]; shipping: number; total: number; method: string; fulfillment: Fulfillment; paid: boolean; test: boolean; handle?: string; orderId: string; fee?: unknown }) {
  const table = quoteOrderTable(opts);
  const T = opts.test ? "[TEST] " : "";
  const received = isCardMethod(opts.method) ? chargedTotal(opts.total, opts.fee) : opts.total;
  const paidLine = opts.paid
    ? `<p>Payment method: <b>${esc(opts.method)}</b><br>Your payment of <b>${moneyDollars(received)}</b> was received.</p>`
    : `<p>Payment method: <b>${esc(opts.method)}</b>${opts.handle ? `<br>Send <b>${moneyDollars(opts.total)}</b> to ${esc(opts.handle)} on ${esc(opts.method)}.` : ""}</p><p style="background:#faf7ef;border-left:3px solid #7A6530;padding:10px 12px"><b>Your order is NOT confirmed until payment is received.</b></p>`;
  return `<div style="font-family:Montserrat,Arial,sans-serif;color:#000;max-width:560px"><h2 style="font-family:Georgia,serif;color:#7A6530">${T}${opts.paid ? "Your BioLinked payment was received" : "We received your order"}</h2><p>Hi ${esc(opts.name)}, thanks for your order.</p>${table}<p>${esc(fulfillmentText(opts.fulfillment))}</p>${paidLine}<p>Order ID: ${esc(opts.orderId)}</p><p style="color:#4a4a44;font-size:12px;margin-top:18px">For research use only. Not medical advice.</p></div>`;
}
function ownerEmailHtml(opts: { name: string; contact?: string; items: { name: string; qty: number; price: number }[]; shipping: number; total: number; method: string; fulfillment: Fulfillment; paid: boolean; test: boolean; handle?: string; orderId: string; fee?: unknown }) {
  const table = quoteOrderTable(opts);
  const T = opts.test ? "[TEST] " : "";
  return `<div style="font-family:Montserrat,Arial,sans-serif;color:#000;max-width:560px"><h2 style="font-family:Georgia,serif;color:#7A6530">${T}${opts.paid ? "Paid order" : "New order"}</h2><p><b>${esc(opts.name)}</b><br>Contact: ${esc(opts.contact || "")}<br>Payment: ${esc(opts.method)}${opts.handle ? " " + esc(opts.handle) : ""}<br>Fulfillment: ${esc(fulfillmentText(opts.fulfillment))}<br>Order ID: ${esc(opts.orderId)}</p>${table}<p style="color:#4a4a44;font-size:12px;margin-top:18px">For research use only. Not medical advice.</p></div>`;
}
async function sendClientEmail(orderId: string, row: any, paid: boolean, method: string, fulfillment: Fulfillment, handle?: string) {
  const emails = { ...(row.emails || {}), fulfillment };
  if (emails.client?.ok && emails.owner?.ok) return "sent";
  const k = await resendKey();
  if (!k) emails.error = "no key";
  else {
    const T = row.is_test ? "[TEST] " : "";
    const opts = { name: row.name, contact: row.email || row.contact, items: row.items, shipping: Number(row.shipping || 0), total: Number(row.total || 0), method, fulfillment, paid, test: !!row.is_test, handle, orderId, fee: row.emails?.fee };
    if (!emails.owner?.ok) emails.owner = await sendMail(k, OWNER, `${T}New BioLinked Order — ${moneyDollars(row.total)} — ${row.name} — ${orderId}`, ownerEmailHtml(opts));
    if (!emails.client?.ok && row.email) emails.client = await sendMail(k, row.email, `${T}Your BioLinked order — ${moneyDollars(row.total)}`, clientEmailHtml(opts));
  }
  await fetch(SB + "/rest/v1/site_orders?id=eq." + encodeURIComponent(orderId), { method: "PATCH", headers: dbHeaders(), body: JSON.stringify({ emails }) });
  return emails.client?.ok ? "sent" : (row.email ? "failed" : "none");
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405, origin);

  let body: any = {};
  try { body = await req.json(); } catch { return json({ error: "bad_json" }, 400, origin); }

  // Cancel an unpaid PaymentIntent that this function created (tests / abandoned sheets).
  if (body.cancel) {
    const id = String(body.cancel);
    if (!/^pi_[A-Za-z0-9]+$/.test(id)) return json({ error: "bad_id" }, 400, origin);
    const key = Deno.env.get("STRIPE_SECRET_KEY");
    if (!key) return json({ error: "not_configured" }, 503, origin);
    const auth = { Authorization: `Bearer ${key}` };
    const g = await fetch(`https://api.stripe.com/v1/payment_intents/${id}`, { headers: auth });
    const pi = await g.json();
    if (!g.ok || pi?.metadata?.source !== "applepay-button") return json({ error: "not_found" }, 404, origin);
    if (!["requires_payment_method", "requires_confirmation", "requires_action"].includes(pi.status)) {
      return json({ error: "not_cancelable", status: pi.status }, 409, origin);
    }
    const c = await fetch(`https://api.stripe.com/v1/payment_intents/${id}/cancel`, {
      method: "POST",
      headers: { ...auth, "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ cancellation_reason: "abandoned" }),
    });
    const cp = await c.json();
    return json({ id, status: cp.status || "error" }, c.ok ? 200 : 502, origin);
  }

  if (body.action === "confirm") {
    const id = safe(body.intent_id, 150);
    if (!/^pi_[A-Za-z0-9]+$/.test(id)) return json({ error: "bad_id" }, 400, origin);
    const key = Deno.env.get("STRIPE_SECRET_KEY");
    if (!key || !SB || !SR) return json({ error: "not_configured" }, 503, origin);
    const g = await fetch(`https://api.stripe.com/v1/payment_intents/${id}`, { headers: { Authorization: `Bearer ${key}` } });
    const pi = await g.json();
    if (!g.ok || pi?.metadata?.source !== "applepay-button" || pi.status !== "succeeded") return json({ paid: false }, 200, origin);
    const rowsRes = await fetch(SB + "/rest/v1/site_orders?select=id,name,email,items,shipping,total,payment_method,is_test,shipping_address,emails,status&payment_handle=eq." + encodeURIComponent(id) + "&limit=1", { headers: dbHeaders() });
    if (!rowsRes.ok) return json({ error: "order_lookup_failed" }, 500, origin);
    const rows = await rowsRes.json();
    if (rows.length !== 1) return json({ error: "order_missing" }, 404, origin);
    if (rows[0].status === "new") {
      const patched = await fetch(SB + "/rest/v1/site_orders?id=eq." + rows[0].id + "&status=eq.new", {
        method: "PATCH", headers: dbHeaders(), body: JSON.stringify({ status: "paid" }),
      });
      if (!patched.ok) return json({ error: "order_update_failed" }, 500, origin);
    }
    const fulfillment = rows[0].emails?.fulfillment || (rows[0].shipping_address ? { method: "shipping", address: rows[0].shipping_address } : null);
    const client_email = fulfillment ? await sendClientEmail(rows[0].id, rows[0], true, "Card / Apple Pay", fulfillment) : "none";
    return json({ paid: true, client_email }, 200, origin);
  }

  const slug = String(body.client || "").trim();
  const quoteId = String(body.quote || "").trim();
  let q = cartQuote(slug, quoteId) ?? QUOTES[`${slug}/${quoteId}`];
  if (!q) return json({ error: "unknown_quote" }, 404, origin);

  const name = safe(body.name);
  const contact = safe(body.contact, 300);
  const email = emailFrom(contact);
  const fulfillment = requireShipping(body.fulfillment, name);
  if (!name || !contact || !fulfillment) return json({ error: "invalid_shipping_address" }, 400, origin);
  const priced = quoteItems(q, slug, quoteId);
  const test = /^\[?test\b/i.test(name);

  if (body.action === "record") {
    const method = String(body.payment?.method || "");
    const handle = PAY[method];
    if (!handle) return json({ error: "invalid_payment_method" }, 400, origin);
    if (!SB || !SR) return json({ error: "not_configured" }, 503, origin);
    const orderId = crypto.randomUUID();
    const ins = await fetch(SB + "/rest/v1/site_orders", {
      method: "POST", headers: { ...dbHeaders(), Prefer: "return=representation" },
      body: JSON.stringify({
        id: orderId, name, contact, email, items: priced.items,
        subtotal: priced.subtotal.toFixed(2), shipping: priced.shipping.toFixed(2), total: priced.total.toFixed(2),
        payment_method: method, payment_handle: handle, status: "new", is_test: test,
        shipping_address: fulfillment.address, emails: { fulfillment },
      }),
    });
    if (!ins.ok) return json({ error: "order_save_failed" }, 500, origin);
    const row = (await ins.json())[0];
    const client_email = await sendClientEmail(row.id, { ...row, items: priced.items, shipping: priced.shipping, total: priced.total, is_test: test, email, name, emails: { fulfillment } }, false, method, fulfillment, handle);
    return json({ ok: true, id: row.id, total: priced.total, client_email }, 200, origin);
  }

  const key = Deno.env.get("STRIPE_SECRET_KEY");
  if (!key) return json({ error: "not_configured" }, 503, origin);

  const feeCents = q.charge - q.base;
  const orderId = crypto.randomUUID();
  const params = new URLSearchParams();
  params.set("amount", String(q.charge));
  params.set("currency", "usd");
  params.append("payment_method_types[]", "card");
  params.set("description", "BioLinked portal cart · " + slug + " · includes 3% card fee");
  params.set("metadata[client]", slug);
  params.set("metadata[order_id]", orderId);
  params.set("metadata[base_amount]", (q.base / 100).toFixed(2));
  params.set("metadata[card_fee]", (feeCents / 100).toFixed(2));
  params.set("metadata[source]", "applepay-button");
  params.set("metadata[fulfillment]", fulfillment.method);
  appendStripeShipping(params, fulfillment);

  const r = await fetch("https://api.stripe.com/v1/payment_intents", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params,
  });
  const pi = await r.json();
  if (!r.ok || !pi.client_secret) {
    return json({ error: "stripe_error", message: pi?.error?.message || "PaymentIntent failed" }, 502, origin);
  }
  if (SB && SR) {
    const ins = await fetch(SB + "/rest/v1/site_orders", {
      method: "POST", headers: { ...dbHeaders(), Prefer: "return=representation" },
      body: JSON.stringify({
        id: orderId, name, contact, email, items: priced.items,
        subtotal: priced.subtotal.toFixed(2), shipping: priced.shipping.toFixed(2), total: priced.total.toFixed(2),
        payment_method: "Stripe inline", payment_handle: pi.id, status: "new", is_test: test,
        shipping_address: fulfillment.address,
        emails: { stripe_intent: pi.id, fulfillment, checkout_status: "pending", fee: (feeCents / 100).toFixed(2) },
      }),
    });
    if (!ins.ok) {
      await fetch(`https://api.stripe.com/v1/payment_intents/${pi.id}/cancel`, {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ cancellation_reason: "abandoned" }),
      }).catch(() => null);
      return json({ error: "order_save_failed" }, 500, origin);
    }
  }
  return json({ client_secret: pi.client_secret, amount: q.charge, label: `${q.client} – ${q.label}`, intent_id: pi.id }, 200, origin);
});
