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
import { clientEmailHtml, ownerEmailHtml, clientSubject, ownerSubject } from "../_shared/order-email.ts";
import { sendPaidOrderEmails, type PaidContext } from "../_shared/paid-owner-email.ts";
type CartQuote = { i: number; id: string; label: string; merch: number; bac: boolean; ship: boolean; flat?: boolean; items?: [string, number, number][] };
type CartClient = { card: boolean; own_sheet: boolean; quotes: CartQuote[] };
const CART_CLIENTS = (CART as unknown as { clients: Record<string, CartClient> }).clients;
// Own-sheet / no-card pages: NEVER charged from this list. Only lets manual-pay
// "I sent payment" record the order and send the itemized confirmation emails.
const RECORD_CLIENTS = ((CART as unknown as { records?: Record<string, { quotes: CartQuote[] }> }).records) || {};

function quoteIds(quoteId: string) {
  if (quoteId.startsWith("cart:")) return quoteId.slice(5).split("+");
  if (/^cart-[1-9](?:-[1-9]){1,8}$/.test(quoteId)) return quoteId.slice(5).split("-").map((n) => `cycle-${n}`);
  return [quoteId];
}
// Manual-pay only (Venmo / Zelle): same pricing rule, from the records list.
function recordQuote(slug: string, quoteId: string): Quote | undefined {
  const c = RECORD_CLIENTS[slug];
  if (!c) return undefined;
  const ids = quoteIds(quoteId);
  if (!ids.length || new Set(ids).size !== ids.length) return undefined;
  const sel = ids.map((id) => c.quotes.find((q) => q.id === id));
  if (!sel.every(Boolean)) return undefined;
  const qs = sel as CartQuote[];
  const base = qs.reduce((s, q) => s + q.merch, 0) +
    (qs.some((q) => q.bac) ? CART.standard_bac_cents : 0) +
    (qs.some((q) => q.ship) ? CART.shipping_cents : 0);
  if (!(base > 0)) return undefined;
  return { client: slug, label: qs.length === 1 ? qs[0].label : "Cart: " + qs.map((q) => q.label).join(" + "), base, charge: Math.round(base * (100 + CART.card_fee_pct) / 100), manualOnly: true };
}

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

// Custom quote builder: price comes only from the saved builder_quotes row.
type BuilderPricing = { quote: Quote; priced: { items: { name: string; qty: number; price: number }[]; subtotal: number; shipping: number; total: number } };
function storedBuilderPricing(row: any, clientSlug = "quote-builder"): BuilderPricing {
  const itemsIn = Array.isArray(row?.items) ? row.items : [];
  if (!itemsIn.length || itemsIn.length > 50) throw new Error("A quote must contain between 1 and 50 items.");
  let subtotal = 0;
  const items: { name: string; qty: number; price: number }[] = [];
  for (const it of itemsIn) {
    const name = String(it?.item || it?.name || "").trim();
    const qty = Number(it?.qty);
    const price = Math.round(Number(it?.price || 0) * 100);
    if (!name || !Number.isFinite(qty) || qty <= 0 || qty > 10000) throw new Error("Invalid quote item.");
    if (!Number.isSafeInteger(price) || price < 0 || price > 1000000) throw new Error("A quote amount is invalid or exceeds the allowed limit.");
    const line = Math.floor(qty * price + 0.5 + 1e-8);
    subtotal += line;
    if (Number.isInteger(qty)) items.push({ name: name.slice(0, 250), qty, price: price / 100 });
    else items.push({ name: (name + " (quantity " + qty + ")").slice(0, 250), qty: 1, price: line / 100 });
  }
  const shipping = Number(row.shipping_cents || 0);
  const discount = Number(row.discount_cents || 0);
  if (!Number.isSafeInteger(shipping) || shipping < 0 || shipping > 50000) throw new Error("Shipping is invalid.");
  if (!Number.isSafeInteger(discount) || discount < 0) throw new Error("Discount is invalid.");
  const base = subtotal + shipping - discount;
  if (base < 50 || base > 2500000) throw new Error("The payment total must be between $0.50 and $25,000.00.");
  if (discount) items.push({ name: safe(row.discount_label, 200) || "Discount / credit", qty: 1, price: -discount / 100 });
  const label = clientSlug === "hub" ? (safe(row.title, 120) || ("Order " + safe(row.order_number, 20))) + (row.quote_number ? " (" + safe(row.quote_number, 80) + ")" : "") : ("Quote " + safe(row.quote_number, 80)).trim();
  return {
    quote: { client: clientSlug, label, base, charge: base + Math.floor(base * CART.card_fee_pct / 100 + 0.5 + 1e-8) },
    priced: { items, subtotal: (subtotal - discount) / 100, shipping: shipping / 100, total: base / 100 },
  };
}

const ALLOWED_ORIGINS = [
  "https://biolinkedsolutions.com",
  "https://www.biolinkedsolutions.com",
];

type Quote = { client: string; label: string; base: number; charge: number; manualOnly?: boolean };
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
const PAY: Record<string, string> = { "Venmo": "@micahp20", "Zelle": "720-938-0698" };
const dbHeaders = () => ({ apikey: SR, Authorization: "Bearer " + SR, "Content-Type": "application/json" });
const safe = (s: unknown, max = 200) => String(s ?? "").trim().slice(0, max);
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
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
// Itemized lines for OUR Resend email only (never sent to Stripe). Uses each quote's
// "items" from cart-config.json; falls back to one line per quote if they do not add up.
function quoteItems(q: Quote, slug: string, quoteId: string) {
  const c = CART_CLIENTS[slug] || RECORD_CLIENTS[slug];
  const ids = quoteIds(quoteId);
  let items: { name: string; qty: number; price: number }[] = [];
  let shipping = 0;
  if (c) {
    const sel = ids.map((id) => c.quotes.find((x) => x.id === id)).filter(Boolean) as CartQuote[];
    for (const row of sel) {
      const lines = Array.isArray(row.items) ? row.items : null;
      const sum = lines ? lines.reduce((s, l) => s + Number(l[1]) * Number(l[2]), 0) : -1;
      if (lines && lines.length && sum === row.merch) {
        for (const l of lines) items.push({ name: String(l[0]).slice(0, 200), qty: Number(l[1]), price: Number(l[2]) / 100 });
      } else items.push({ name: row.label, qty: 1, price: row.merch / 100 });
    }
    if (sel.some((row) => row.bac)) items.push({ name: "BAC Water · 10 mL (one per order)", qty: 1, price: CART.standard_bac_cents / 100 });
    if (sel.some((row) => row.ship)) shipping = CART.shipping_cents / 100;
  } else {
    items.push({ name: q.label, qty: 1, price: q.base / 100 });
  }
  // Same item on two selected quotes: one line with the combined quantity.
  const merged = new Map<string, { name: string; qty: number; price: number }>();
  for (const it of items) {
    const k = it.name + "|" + it.price;
    const m = merged.get(k);
    if (m) m.qty += it.qty; else merged.set(k, { ...it });
  }
  items = [...merged.values()];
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
async function sendClientEmail(orderId: string, row: any, paid: boolean, method: string, fulfillment: Fulfillment, handle?: string, pending = false, context?: PaidContext) {
  if (paid) {
    const payment = context?.payment;
    const slug = String(payment?.metadata?.client || "");
    const quoteId = String(row.emails?.quote || "");
    let orderLabel = quoteId;
    try {
      if (quoteId) {
        const q = (slug === "quote-builder" || slug === "hub")
          ? { label: safe(row.emails?.quote_label, 300) || (slug === "hub" ? "Protocol order" : "Custom quote") }
          : cartQuote(slug, quoteId) ?? QUOTES[slug + "/" + quoteId];
        if (q) orderLabel = q.label;
        else {
          const ids = quoteIds(quoteId);
          const labels = ids.map((id) => (CART_CLIENTS[slug] || RECORD_CLIENTS[slug])?.quotes.find((x) => x.id === id)?.label);
          if (labels.length && labels.every(Boolean)) orderLabel = labels.join(" + ");
        }
      }
    } catch (e) {
      console.error("Owner order label lookup failed", orderId, String(e));
    }
    return await sendPaidOrderEmails(orderId, row, fulfillment, { slug, orderLabel, payment }, resendKey,
      (k, to, mail) => sendMail(k, to, clientSubject(mail), clientEmailHtml(mail)));
  }
  const emails = { ...(row.emails || {}), fulfillment };
  if (emails.client?.ok && emails.owner?.ok) return { client: "sent", owner: "sent" };
  const k = await resendKey();
  if (!k) emails.error = "no key";
  else {
    const opts = { name: row.name, contact: row.email || row.contact, items: row.items, shipping: Number(row.shipping || 0), total: Number(row.total || 0), method, fulfillment, paid, pending, test: !!row.is_test, handle, orderId, fee: row.emails?.fee };
    if (!emails.owner?.ok) emails.owner = await sendMail(k, OWNER, ownerSubject(opts), ownerEmailHtml(opts));
    if (!emails.client?.ok && row.email) emails.client = await sendMail(k, row.email, clientSubject(opts), clientEmailHtml(opts));
  }
  await fetch(SB + "/rest/v1/site_orders?id=eq." + encodeURIComponent(orderId), { method: "PATCH", headers: dbHeaders(), body: JSON.stringify({ emails }) });
  return { client: emails.client?.ok ? "sent" : (row.email ? "failed" : "none"), owner: emails.owner?.ok ? "sent" : "failed" };
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405, origin);

  let body: any = {};
  try { body = await req.json(); } catch { return json({ error: "bad_json" }, 400, origin); }

  // Health check: which quote Pay now features this deployment has (no side effects).
  if (body.action === "capabilities") {
    return json({ record_probe: true, sent_pending_email: true, owner_and_client_email: true, itemized: true, records_clients: Object.keys(RECORD_CLIENTS).length }, 200, origin);
  }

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
    if (c.ok && SB && SR) {
      await fetch(SB + "/rest/v1/site_orders?payment_handle=eq." + encodeURIComponent(id) + "&status=eq.new", {
        method: "PATCH", headers: dbHeaders(), body: JSON.stringify({ status: "cancelled" }),
      }).catch(() => null);
    }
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
    const rowsRes = await fetch(SB + "/rest/v1/site_orders?select=id,name,contact,payment_handle,email,items,shipping,total,payment_method,is_test,shipping_address,emails,status&payment_handle=eq." + encodeURIComponent(id) + "&limit=1", { headers: dbHeaders() });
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
    const sent = fulfillment ? await sendClientEmail(rows[0].id, rows[0], true, "Card / Apple Pay", fulfillment, undefined, false, { payment: pi }) : { client: "none", owner: "failed" };
    const builderId = String(rows[0].emails?.quote || "");
    if (rows[0].emails?.client === "quote-builder" && /^[0-9a-f-]{36}$/i.test(builderId)) {
      await fetch(SB + "/rest/v1/builder_quotes?id=eq." + encodeURIComponent(builderId) + "&status=eq.saved", {
        method: "PATCH", headers: dbHeaders(),
        body: JSON.stringify({ status: "paid", paid_at: new Date().toISOString(), paid_method: "Card / Apple Pay" }),
      }).catch(() => null);
    }
    if (rows[0].emails?.client === "hub" && /^[0-9a-f-]{36}$/i.test(builderId)) {
      await fetch(SB + "/functions/v1/hub", {
        method: "POST",
        headers: { Authorization: "Bearer " + SR, "Content-Type": "application/json" },
        body: JSON.stringify({ action: "mark_paid", order_id: builderId, paid: true, method: "Card / Apple Pay" }),
      }).catch(() => null);
    }
    return json({ paid: true, client_email: sent.client, owner_email: sent.owner }, 200, origin);
  }

  const slug = String(body.client || "").trim();
  const quoteId = String(body.quote || "").trim();
  const recording = body.action === "record";
  let builder: BuilderPricing | undefined;
  let builderClient = "";
  if (slug === "quote-builder") {
    if (!origin || !ALLOWED_ORIGINS.includes(origin)) return json({ error: "invalid_origin" }, 403, origin);
    if (!SB || !SR) return json({ error: "not_configured" }, 503, origin);
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(quoteId)) {
      return json({ error: "invalid_quote", message: "This quote link is invalid. Please ask BioLinked Solutions for a new link." }, 400, origin);
    }
    const loaded = await fetch(SB + "/rest/v1/builder_quotes?id=eq." + encodeURIComponent(quoteId) + "&deleted_at=is.null&select=id,quote_number,client,title,items,shipping_cents,discount_cents,discount_label,status&limit=1", { headers: dbHeaders() });
    if (!loaded.ok) return json({ error: "quote_lookup_failed" }, 500, origin);
    const rows = await loaded.json();
    if (!Array.isArray(rows) || rows.length !== 1) return json({ error: "unknown_quote", message: "This quote is no longer available." }, 404, origin);
    if (rows[0].status === "paid" && !recording) return json({ error: "already_paid", message: "This quote is already paid." }, 409, origin);
    builderClient = String(rows[0].client || "");
    try { builder = storedBuilderPricing(rows[0]); }
    catch (err) { return json({ error: "invalid_quote", message: err instanceof Error ? err.message : "Invalid quote." }, 400, origin); }
  }
  if (slug === "hub") {
    if (!origin || !ALLOWED_ORIGINS.includes(origin)) return json({ error: "invalid_origin" }, 403, origin);
    if (!SB || !SR) return json({ error: "not_configured" }, 503, origin);
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(quoteId)) {
      return json({ error: "invalid_quote", message: "This order link is invalid." }, 400, origin);
    }
    const loaded = await fetch(SB + "/rest/v1/hub_orders?id=eq." + encodeURIComponent(quoteId) + "&deleted_at=is.null&select=id,client_id,order_number,quote_number,title,items,shipping_cents,discount_cents,discount_label,status&limit=1", { headers: dbHeaders() });
    if (!loaded.ok) return json({ error: "quote_lookup_failed" }, 500, origin);
    const rows = await loaded.json();
    if (!Array.isArray(rows) || rows.length !== 1) return json({ error: "unknown_quote", message: "This order is no longer available." }, 404, origin);
    if (rows[0].status === "paid" && !recording) return json({ error: "already_paid", message: "This order is already paid." }, 409, origin);
    const cr = await fetch(SB + "/rest/v1/hub_clients?id=eq." + encodeURIComponent(rows[0].client_id) + "&deleted_at=is.null&select=name&limit=1", { headers: dbHeaders() });
    const crows = cr.ok ? await cr.json() : [];
    builderClient = String(crows[0]?.name || "");
    try { builder = storedBuilderPricing(rows[0], "hub"); }
    catch (err) { return json({ error: "invalid_quote", message: err instanceof Error ? err.message : "Invalid order." }, 400, origin); }
  }
  let q = builder?.quote ?? ((slug === "quote-builder" || slug === "hub") ? undefined : cartQuote(slug, quoteId) ?? QUOTES[`${slug}/${quoteId}`] ?? (recording ? recordQuote(slug, quoteId) : undefined));
  if (!q) return json({ error: "unknown_quote" }, 404, origin);
  if (q.manualOnly && !recording) return json({ error: "unknown_quote" }, 404, origin);

  const name = safe(body.name);
  const contact = safe(body.contact, 300);
  const email = emailFrom(contact);
  const fulfillment = requireShipping(body.fulfillment, name);
  if (!name || !contact || !fulfillment) return json({ error: "invalid_shipping_address" }, 400, origin);
  if (builder && !email) return json({ error: "invalid_email", message: "Enter a valid email address." }, 400, origin);
  const priced = builder ? builder.priced : quoteItems(q, slug, quoteId);
  const test = /^\[?test\b/i.test(name);

  if (recording) {
    const method = String(body.payment?.method || "");
    const handle = PAY[method];
    if (!handle) return json({ error: "invalid_payment_method" }, 400, origin);
    if (!SB || !SR) return json({ error: "not_configured" }, 503, origin);
    // "I sent payment" from Venmo / Zelle: the client says it was sent; Micah verifies.
    const pending = body.payment?.sent === true;
    if (body.probe === true) {
      // Health check: everything the real submit checks, but no insert and no email.
      const k = await resendKey();
      return json({ ok: true, probe: true, total: priced.total, items: priced.items.length, itemized: priced.items.length > 1 || priced.items[0]?.name !== q.label, shipping_address: true, emails: { owner: !!k, client: !!(k && email) } }, 200, origin);
    }
    const orderId = crypto.randomUUID();
    const ins = await fetch(SB + "/rest/v1/site_orders", {
      method: "POST", headers: { ...dbHeaders(), Prefer: "return=representation" },
      body: JSON.stringify({
        id: orderId, name, contact, email, items: priced.items,
        subtotal: priced.subtotal.toFixed(2), shipping: priced.shipping.toFixed(2), total: priced.total.toFixed(2),
        payment_method: method, payment_handle: handle, status: "new", is_test: test,
        shipping_address: (fulfillment as { address: ShipAddr }).address, emails: { fulfillment, source: "quote-pay-now", quote: quoteId, client: slug, ...(builder ? { quote_label: builder.quote.label, quote_client: safe(builderClient, 200) } : {}), payment_sent: pending },
      }),
    });
    if (!ins.ok) return json({ error: "order_save_failed" }, 500, origin);
    const row = (await ins.json())[0];
    const sent = await sendClientEmail(row.id, { ...row, items: priced.items, shipping: priced.shipping, total: priced.total, is_test: test, email, name, emails: { fulfillment, source: "quote-pay-now", quote: quoteId, client: slug, ...(builder ? { quote_label: builder.quote.label, quote_client: safe(builderClient, 200) } : {}), payment_sent: pending } }, false, method, fulfillment, handle, pending);
    return json({ ok: true, id: row.id, total: priced.total, pending_verification: pending, client_email: sent.client, owner_email: sent.owner }, 200, origin);
  }

  const key = Deno.env.get("STRIPE_SECRET_KEY");
  if (!key) return json({ error: "not_configured" }, 503, origin);

  const feeCents = q.charge - q.base;
  const orderId = crypto.randomUUID();
  const params = new URLSearchParams();
  params.set("amount", String(q.charge));
  params.set("currency", "usd");
  params.append("payment_method_types[]", "card");
  params.set("description", "BioLinked Solutions");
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
        shipping_address: (fulfillment as { address: ShipAddr }).address,
        emails: { stripe_intent: pi.id, fulfillment, checkout_status: "pending", fee: (feeCents / 100).toFixed(2), source: "quote-pay-now", quote: quoteId, client: slug, ...(builder ? { quote_label: builder.quote.label, quote_client: safe(builderClient, 200) } : {}) },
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
