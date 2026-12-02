// BioLinked portal cart Stripe Checkout. No browser-supplied prices are trusted.
// Hosted Checkout supports cards and Apple Pay on eligible devices.
import OC_RAW from "./order-catalog.json" with { type: "json" };
import { clientEmailHtml, ownerEmailHtml, clientSubject, ownerSubject, fromSiteOrder } from "../_shared/order-email.ts";
// Order-form catalog overlay (tools/cart/build_order_catalog.py): items no longer carried, Master Dosing
// prices, one TRT Cypionate card. Mirrors what the browser shows so card / Apple Pay totals match.
type OcMerge = { label: string; canonical: number; members: number[]; price: number };
type OrderCatalog = { hide: number[]; prices: Record<string, number>; merge: OcMerge[]; exempt: string[] };
const OC = OC_RAW as unknown as OrderCatalog;
const SB = Deno.env.get("SUPABASE_URL") || "";
const SR = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const STRIPE = Deno.env.get("STRIPE_SECRET_KEY") || "";
const ORIGINS = ["https://biolinkedsolutions.com", "https://www.biolinkedsolutions.com"];
const SHIPPING_CENTS = 999;
const FROM = "BioLinked Solutions <admin@biolinkedsolutions.com>";
const OWNER = "admin@biolinkedsolutions.com";
const PICKUP = new Set(["mjohnson", "mberto", "gmahan"]);
// Card + Apple Pay on every portal cart and on the /product-line/ store. Only NO_CARD clients are refused.
const NO_CARD = new Set(["cassidy", "cpauldino"]);
const validClient = (c: string) => /^[a-z0-9][a-z0-9-]{1,39}$/.test(c) && !NO_CARD.has(c);
const cors = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin && ORIGINS.includes(origin) ? origin : ORIGINS[0],
  "Access-Control-Allow-Headers": "content-type, apikey, authorization",
  "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin",
});
const money = (cents: number) => (cents / 100).toFixed(2);
const reply = (data: unknown, status: number, origin: string | null) =>
  new Response(JSON.stringify(data), { status, headers: { ...cors(origin), "Content-Type": "application/json" } });
const safe = (s: unknown, max = 200) => String(s ?? "").trim().slice(0, max);
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const dbHeaders = { apikey: SR, Authorization: "Bearer " + SR, "Content-Type": "application/json" };
async function stripe(path: string, body?: URLSearchParams) {
  const res = await fetch("https://api.stripe.com/v1/" + path, {
    method: body ? "POST" : "GET",
    headers: { Authorization: "Bearer " + STRIPE, ...(body ? { "Content-Type": "application/x-www-form-urlencoded" } : {}) },
    body,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error("Stripe " + res.status + ": " + (json.error?.message || "request failed"));
  return json;
}
const banned = (n: string) => ["cortexin", "dihexa", "ipamorelin", "shipping", "2-day ups"].some(x => n.toLowerCase().includes(x))
  || /(?:epitalon|epithalon).*10\s*mg/i.test(n);
type ShipAddr = { name: string; line1: string; line2: string; city: string; state: string; postal_code: string };
type Fulfillment = { method: "pickup" } | { method: "shipping"; address: ShipAddr };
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
function validatedFulfillment(client: string, input: any, name: string): Fulfillment | null {
  const method = input?.method === "pickup" ? "pickup" : "shipping";
  if (method === "pickup") return PICKUP.has(client) ? { method: "pickup" } : null;
  const address = parseAddress(input?.address, name);
  return address ? { method: "shipping", address } : null;
}
function emailFrom(contact: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) ? contact : null;
}
// Resend key lives in Supabase Vault (public.bl_resend_key(), service role only).
async function resendKey() {
  const r = await fetch(SB + "/rest/v1/rpc/bl_resend_key", { method: "POST", headers: dbHeaders, body: "{}" });
  return r.ok ? await r.json() : null;
}
async function sendMail(k: string, to: string, subject: string, html: string) {
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + k, "Content-Type": "application/json" }, body: JSON.stringify({ from: FROM, to: [to], reply_to: OWNER, subject, html }) });
  const j = await r.json().catch(() => ({}));
  return r.ok ? { ok: true, id: j.id } : { ok: false, error: String(j.message || r.status).slice(0, 200) };
}
async function sendClientConfirmation(orderId: string, paid: boolean) {
  const res = await fetch(SB + "/rest/v1/site_orders?id=eq." + encodeURIComponent(orderId) + "&select=id,name,email,items,shipping,total,payment_method,is_test,shipping_address,emails&limit=1", { headers: dbHeaders });
  if (!res.ok) return "failed";
  const rows = await res.json();
  if (rows.length !== 1) return "failed";
  const row = rows[0];
  const emails = { ...(row.emails || {}) };
  if (emails.client?.ok && emails.owner?.ok) return "sent";
  const k = await resendKey();
  if (!k) emails.error = "no key";
  else {
    const mail = fromSiteOrder(row, paid);
    if (!emails.owner?.ok) emails.owner = await sendMail(k, OWNER, ownerSubject(mail), ownerEmailHtml(mail));
    if (!emails.client?.ok && row.email) emails.client = await sendMail(k, row.email, clientSubject(mail), clientEmailHtml(mail));
  }
  await fetch(SB + "/rest/v1/site_orders?id=eq." + encodeURIComponent(orderId), { method: "PATCH", headers: dbHeaders, body: JSON.stringify({ emails }) });
  return emails.client?.ok ? "sent" : (row.email ? "failed" : "none");
}

function appendStripeShipping(params: URLSearchParams, prefix: string, fulfillment: Fulfillment) {
  if (fulfillment.method !== "shipping") return;
  const p = prefix ? prefix + "[shipping]" : "shipping";
  const a = fulfillment.address;
  params.set(p + "[name]", a.name);
  params.set(p + "[address][line1]", a.line1);
  if (a.line2) params.set(p + "[address][line2]", a.line2);
  params.set(p + "[address][city]", a.city);
  params.set(p + "[address][state]", a.state);
  params.set(p + "[address][postal_code]", a.postal_code);
  params.set(p + "[address][country]", "US");
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response(null, { headers: cors(origin) });
  if (req.method !== "POST") return reply({ error: "method" }, 405, origin);
  if (!origin || !ORIGINS.includes(origin)) return reply({ error: "origin" }, 403, origin);
  if (!SB || !SR || !STRIPE) return reply({ error: "payment_not_configured" }, 503, origin);
  const body = await req.json().catch(() => null);
  const client = safe(body?.client, 30);
  if (!validClient(client)) return reply({ error: "unsupported_portal" }, 400, origin);
  try {
    if (body.action === "verify") {
      const id = safe(body.session_id, 150);
      if (!/^cs_(?:live|test)_[a-zA-Z0-9]+$/.test(id)) return reply({ error: "invalid_session" }, 400, origin);
      const session = await stripe("checkout/sessions/" + encodeURIComponent(id));
      if (session.metadata?.client !== client || session.payment_status !== "paid") return reply({ paid: false }, 200, origin);
      const rows = await fetch(SB + "/rest/v1/site_orders?select=id,status,total&payment_handle=eq." + encodeURIComponent(id) + "&limit=1", { headers: dbHeaders });
      if (!rows.ok) throw new Error("order_lookup_failed");
      const list = await rows.json();
      if (list.length !== 1 || Math.round(Number(list[0].total) * 103) !== session.amount_total) return reply({ error: "order_mismatch" }, 409, origin);
      if (list[0].status === "new") {
        const patched = await fetch(SB + "/rest/v1/site_orders?id=eq." + list[0].id + "&status=eq.new", {
          method: "PATCH", headers: { ...dbHeaders, Prefer: "return=representation" },
          body: JSON.stringify({ status: "paid" }),
        });
        if (!patched.ok) throw new Error("order_update_failed");
      }
      const client_email = await sendClientConfirmation(list[0].id, true);
      return reply({ paid: true, client_email }, 200, origin);
    }
    if (body.action === "verify_intent") {
      const id = safe(body.intent_id, 150);
      if (!/^pi_[a-zA-Z0-9]+$/.test(id)) return reply({ error: "invalid_intent" }, 400, origin);
      const pi = await stripe("payment_intents/" + encodeURIComponent(id));
      if (pi.metadata?.client !== client || pi.metadata?.source !== "portal-cart-inline" || pi.status !== "succeeded")
        return reply({ paid: false }, 200, origin);
      const response = await fetch(SB + "/rest/v1/site_orders?select=id,status,total&payment_handle=eq." + encodeURIComponent(id) + "&limit=1", { headers: dbHeaders });
      if (!response.ok) throw new Error("order_lookup_failed");
      const orders = await response.json();
      if (orders.length !== 1 || Math.round(Number(orders[0].total) * 103) !== pi.amount)
        return reply({ error: "order_mismatch" }, 409, origin);
      if (orders[0].status === "new") {
        const updated = await fetch(SB + "/rest/v1/site_orders?id=eq." + orders[0].id + "&status=eq.new", {
          method: "PATCH", headers: { ...dbHeaders, Prefer: "return=representation" }, body: JSON.stringify({ status: "paid" }),
        });
        if (!updated.ok) throw new Error("order_update_failed");
      }
      const client_email = await sendClientConfirmation(orders[0].id, true);
      return reply({ paid: true, client_email }, 200, origin);
    }
    if (body.action !== "create" && body.action !== "intent") return reply({ error: "action" }, 400, origin);
    const name = safe(body.name), contact = safe(body.contact, 300);
    const incoming = body.items;
    // Empty/invalid carts are refused before fulfillment so a client-accepted
    // probe with no items still returns invalid_order (never unsupported_portal).
    if (!Array.isArray(incoming) || incoming.length < 1 || incoming.length > 50)
      return reply({ error: "invalid_order" }, 400, origin);
    if (!name || !contact) return reply({ error: "invalid_order" }, 400, origin);
    const fulfillment = validatedFulfillment(client, body.fulfillment, name);
    if (!fulfillment) return reply({ error: "invalid_shipping_address" }, 400, origin);
    const shippingCents = fulfillment.method === "pickup" ? 0 : SHIPPING_CENTS;
    const ids = new Set<number>();
    const quantities = new Map<number, number>();
    for (const row of incoming) {
      const id = Number(row.id), qty = Number(row.qty);
      if (!Number.isSafeInteger(id) || id < 1 || !Number.isSafeInteger(qty) || qty < 1 || qty > 99 || ids.has(id))
        return reply({ error: "invalid_items" }, 400, origin);
      ids.add(id); quantities.set(id, qty);
    }
    const oc = OC.exempt.includes(client) ? null : OC;
    if (oc) {
      const gone = [...ids].find((id) => oc.hide.includes(id) || oc.merge.some((m) => m.members.includes(id) && id !== m.canonical));
      if (gone !== undefined) return reply({ error: "item_unavailable", item: "no longer carried" }, 409, origin);
    }
    const ocMerge = oc ? oc.merge.find((m) => ids.has(m.canonical)) : undefined;
    const memberInv: number[] = [];
    if (ocMerge) {
      const mr = await fetch(SB + "/rest/v1/pl_products?select=id,inventory_id&id=in.(" + ocMerge.members.join(",") + ")", { headers: dbHeaders });
      if (!mr.ok) throw new Error("product_lookup_failed");
      for (const r of await mr.json()) if (r.inventory_id != null) memberInv.push(Number(r.inventory_id));
    }
    const productQuery = "pl_products?select=id,name,sale,inventory_id&id=in.(" + [...ids].join(",") + ")";
    const res = await fetch(SB + "/rest/v1/" + productQuery, { headers: dbHeaders });
    if (!res.ok) throw new Error("product_lookup_failed");
    const products = await res.json();
    if (products.length !== ids.size) return reply({ error: "product_missing" }, 409, origin);
    const stockIds = [...new Set([...products.map((p: { inventory_id: number | null }) => p.inventory_id).filter((id: number | null) => id != null), ...memberInv])];
    const stockRes = stockIds.length
      ? await fetch(SB + "/rest/v1/inventory?select=id,vials,status&id=in.(" + stockIds.join(",") + ")", { headers: dbHeaders })
      : null;
    if (stockRes && !stockRes.ok) throw new Error("stock_lookup_failed");
    const stockRows = stockRes ? await stockRes.json() : [];
    const stockById = new Map(stockRows.map((x: { id: number }) => [Number(x.id), x]));
    const items: { name: string; qty: number; price: number }[] = [];
    let subtotalCents = 0;
    for (const p of products) {
      let cents = Math.round(Number(p.sale) * 100);
      const qty = quantities.get(Number(p.id)) || 0;
      let inventory = stockById.get(Number(p.inventory_id)) as { vials: number; status: string } | undefined;
      let itemName: string = p.name;
      const merged = oc ? oc.merge.find((m) => m.canonical === Number(p.id)) : undefined;
      if (merged) {
        let vials = 0;
        for (const iid of memberInv) {
          const row = stockById.get(iid) as { vials: number; status: string } | undefined;
          if (row && String(row.status || "").toLowerCase() !== "out" && Number(row.vials) > 0) vials += Number(row.vials);
        }
        inventory = { vials, status: vials > 0 ? "in-stock" : "out" };
        cents = Math.round(merged.price * 100);
        itemName = merged.label;
      } else if (oc && oc.prices[String(p.id)] != null) cents = Math.round(oc.prices[String(p.id)] * 100);
      const allowUnderMin = /^BAC Water - 10ml$/i.test(p.name);
      if (!Number.isInteger(cents) || (cents < 500 && !allowUnderMin) || banned(p.name) || !inventory || inventory.status === "out" || Number(inventory.vials) < qty)
        return reply({ error: "item_unavailable", item: itemName }, 409, origin);
      items.push({ name: itemName, qty, price: cents / 100 });
      subtotalCents += cents * qty;
    }
    if (products.some((p: { name: string }) => /^BAC Water - 3ml$/i.test(p.name))) {
      const tenRes = await fetch(SB + "/rest/v1/pl_products?select=id,name,inventory_id&name=eq." + encodeURIComponent("BAC Water - 10ml"), { headers: dbHeaders });
      if (!tenRes.ok) throw new Error("product_lookup_failed");
      const tenRows = await tenRes.json();
      const tenInvId = tenRows[0] && tenRows[0].inventory_id;
      if (tenInvId != null) {
        const tenStockRes = await fetch(SB + "/rest/v1/inventory?select=id,vials,status&id=eq." + tenInvId, { headers: dbHeaders });
        if (!tenStockRes.ok) throw new Error("stock_lookup_failed");
        const tenStock = (await tenStockRes.json())[0];
        if (tenStock && String(tenStock.status || "").toLowerCase() !== "out" && Number(tenStock.vials) > 0)
          return reply({ error: "item_unavailable", item: "BAC Water - 3ml" }, 409, origin);
      }
    }
    if (client === "gmahan" && (products.some((p: { name: string }) => /testosterone/i.test(p.name)) || items.some(i => /cypionate/i.test(i.name))
        || !items.some(i => /^BAC Water - 10ml$/i.test(i.name) && i.qty === 1))) {
      return reply({ error: "invalid_order_contents" }, 409, origin);
    }
    const baseCents = subtotalCents + shippingCents;
    const feeCents = Math.round(baseCents * 0.03);
    if (baseCents < 500 || baseCents + feeCents > 2500000) return reply({ error: "total_out_of_range" }, 400, origin);
    const email = emailFrom(contact);
    const shipAddr = fulfillment.method === "shipping" ? fulfillment.address : null;
    if (body.action === "intent") {
      const orderId = crypto.randomUUID();
      const charge = baseCents + feeCents;
      const params = new URLSearchParams();
      params.set("amount", String(charge));
      params.set("currency", "usd");
      params.append("payment_method_types[]", "card");
      params.set("description", "BioLinked Solutions");
      params.set("metadata[client]", client);
      params.set("metadata[order_id]", orderId);
      params.set("metadata[base_cents]", String(baseCents));
      params.set("metadata[fee_cents]", String(feeCents));
      params.set("metadata[source]", "portal-cart-inline");
      params.set("metadata[fulfillment]", fulfillment.method);
      appendStripeShipping(params, "", fulfillment);
      const pi = await stripe("payment_intents", params);
      const order = await fetch(SB + "/rest/v1/site_orders", {
        method: "POST", headers: { ...dbHeaders, Prefer: "return=representation" },
        body: JSON.stringify({
          id: orderId, name, contact, email, items,
          subtotal: money(subtotalCents), shipping: money(shippingCents), total: money(baseCents),
          payment_method: "Stripe inline", payment_handle: pi.id, status: "new", is_test: /^\[?test\b/i.test(name),
          shipping_address: shipAddr,
          emails: { stripe_intent: pi.id, fee: money(feeCents), checkout_status: "pending", fulfillment },
        }),
      });
      if (!order.ok) {
        await stripe("payment_intents/" + pi.id + "/cancel", new URLSearchParams()).catch(() => null);
        throw new Error("order_save_failed");
      }
      return reply({ client_secret: pi.client_secret, intent_id: pi.id, amount: charge }, 200, origin);
    }
    const orderId = crypto.randomUUID();
    const params = new URLSearchParams();
    params.set("mode", "payment");
    params.set("payment_method_types[0]", "card"); // Includes Apple Pay on supported Stripe Checkout devices.
    params.set("success_url", "https://biolinkedsolutions.com/" + client + "/?bl_checkout=success&session_id={CHECKOUT_SESSION_ID}");
    params.set("cancel_url", "https://biolinkedsolutions.com/" + client + "/?bl_checkout=cancel");
    params.set("client_reference_id", orderId);
    params.set("metadata[client]", client);
    params.set("metadata[order_id]", orderId);
    params.set("metadata[base_cents]", String(baseCents));
    params.set("metadata[fee_cents]", String(feeCents));
    params.set("metadata[fulfillment]", fulfillment.method);
    if (email) params.set("customer_email", email);
    params.set("payment_intent_data[description]", "BioLinked Solutions");
    appendStripeShipping(params, "payment_intent_data", fulfillment);
    // One generic line item only — never put product names, doses, or item lists in Stripe.
    params.set("line_items[0][quantity]", "1");
    params.set("line_items[0][price_data][currency]", "usd");
    params.set("line_items[0][price_data][unit_amount]", String(baseCents + feeCents));
    params.set("line_items[0][price_data][product_data][name]", "BioLinked Solutions");
    const session = await stripe("checkout/sessions", params);
    const order = await fetch(SB + "/rest/v1/site_orders", {
      method: "POST", headers: { ...dbHeaders, Prefer: "return=representation" },
      body: JSON.stringify({
        id: orderId, name, contact, email, items, subtotal: money(subtotalCents),
        shipping: money(shippingCents), total: money(baseCents),
        payment_method: "Stripe Checkout", payment_handle: session.id,
        status: "new", is_test: /^\[?test\b/i.test(name),
        shipping_address: shipAddr,
        emails: { stripe_session: session.id, fee: money(feeCents), checkout_status: "pending", fulfillment },
      }),
    });
    if (!order.ok) {
      await stripe("checkout/sessions/" + session.id + "/expire", new URLSearchParams()).catch(() => null);
      throw new Error("order_save_failed");
    }
    return reply({ url: session.url, total: money(baseCents + feeCents) }, 200, origin);
  } catch (error) {
    console.error("Portal checkout error", String(error));
    return reply({ error: "checkout_unavailable" }, 502, origin);
  }
});
