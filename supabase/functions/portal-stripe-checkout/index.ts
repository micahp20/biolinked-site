// BioLinked portal cart Stripe Checkout. No browser-supplied prices are trusted.
// Hosted Checkout supports cards and Apple Pay on eligible devices.
const SB = Deno.env.get("SUPABASE_URL") || "";
const SR = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const STRIPE = Deno.env.get("STRIPE_SECRET_KEY") || "";
const ORIGINS = ["https://biolinkedsolutions.com", "https://www.biolinkedsolutions.com"];
const SHIPPING_CENTS = 999;
const FROM = "BioLinked Solutions <admin@biolinkedsolutions.com>";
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
const moneyDollars = (n: number) => "$" + Number(n || 0).toFixed(2);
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
function fulfillmentText(f: Fulfillment) {
  if (f.method === "pickup") return "Local pickup — no shipping fee";
  const a = f.address;
  return "Ship to: " + [a.name, a.line1, a.line2, a.city, a.state, a.postal_code].filter(Boolean).join(", ");
}

function clip(s: string, n: number) {
  const t = String(s || "").replace(/\s+/g, " ").trim();
  return t.length <= n ? t : t.slice(0, Math.max(0, n - 1)) + "…";
}
function itemSummary(items: { name: string; qty: number }[], fulfillment: Fulfillment, shippingCents = 0) {
  const parts = items.map((i) => `${i.name} ×${i.qty}`);
  if (fulfillment.method === "pickup") parts.push("Pickup");
  else if (shippingCents > 0) parts.push("Shipping ×1");
  return parts.join(", ");
}
function shipSummary(fulfillment: Fulfillment) {
  if (fulfillment.method === "pickup") return "Local pickup";
  const a = fulfillment.address;
  return [a.name, a.line1, a.line2, a.city, a.state, a.postal_code].filter(Boolean).join(", ");
}
/** Puts the item list and ship-to on the PaymentIntent (or payment_intent_data) so Stripe's payment email shows the order. */
function applyStripeOrderText(params: URLSearchParams, prefix: string, opts: { who: string; items: { name: string; qty: number }[]; fulfillment: Fulfillment; shippingCents?: number }) {
  const items = itemSummary(opts.items, opts.fulfillment, opts.shippingCents || 0);
  const ship = shipSummary(opts.fulfillment);
  const descKey = prefix ? prefix + "[description]" : "description";
  const meta = (k: string) => prefix ? `${prefix}[metadata][${k}]` : `metadata[${k}]`;
  let desc = `BioLinked · ${opts.who} · ${items}`;
  if (ship) desc += opts.fulfillment.method === "pickup" ? " · " + ship : " · Ship to: " + ship;
  desc += " · includes 3% card fee";
  params.set(descKey, clip(desc, 1000));
  params.set(meta("items"), clip(items, 500));
  params.set(meta("ship_to"), clip(ship, 500));
}

function appendStripeShipping(params: URLSearchParams, prefix: string, fulfillment: Fulfillment, receiptEmail: string | null) {
  if (receiptEmail) params.set(prefix ? prefix + "[receipt_email]" : "receipt_email", receiptEmail);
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
async function resendKey() {
  const r = await fetch(SB + "/rest/v1/rpc/bl_resend_key", { method: "POST", headers: dbHeaders, body: "{}" });
  return r.ok ? await r.json() : null;
}
async function sendMail(k: string, to: string, subject: string, html: string) {
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + k, "Content-Type": "application/json" }, body: JSON.stringify({ from: FROM, to: [to], reply_to: "admin@biolinkedsolutions.com", subject, html }) });
  const j = await r.json().catch(() => ({}));
  return r.ok ? { ok: true, id: j.id } : { ok: false, error: String(j.message || r.status).slice(0, 200) };
}
function clientEmailHtml(row: any, paid: boolean) {
  const items = Array.isArray(row.items) ? row.items : [];
  const rows = items.map((i: any) => `<tr><td style="padding:6px 0;border-bottom:1px solid #eee">${esc(i.qty)} × ${esc(i.name)}</td><td align="right" style="padding:6px 0;border-bottom:1px solid #eee">${moneyDollars((+i.qty || 0) * (+i.price || 0))}</td></tr>`).join("");
  const shipping = Number(row.shipping || 0), total = Number(row.total || 0);
  const table = `<table width="100%" style="border-collapse:collapse;font-size:14px">${rows}<tr><td style="padding:6px 0">${shipping ? "Shipping (2-Day UPS)" : "Local pickup"}</td><td align="right">${moneyDollars(shipping)}</td></tr><tr><td style="padding:8px 0"><b>Total</b></td><td align="right"><b>${moneyDollars(total)}</b></td></tr></table>`;
  const f = row.emails?.fulfillment || (row.shipping_address ? { method: "shipping", address: row.shipping_address } : { method: "pickup" });
  const T = row.is_test ? "[TEST] " : "";
  const paidLine = paid
    ? `<p>Payment method: <b>Card / Apple Pay</b><br>Your payment of <b>${moneyDollars(total)}</b> was received.</p>`
    : `<p>Payment method: <b>${esc(row.payment_method)}</b></p>`;
  return `<div style="font-family:Montserrat,Arial,sans-serif;color:#000;max-width:560px"><h2 style="font-family:Georgia,serif;color:#7A6530">${T}${paid ? "Your BioLinked payment was received" : "We received your order"}</h2><p>Hi ${esc(row.name)}, thanks for your order.</p>${table}<p>${esc(fulfillmentText(f))}</p>${paidLine}<p style="color:#4a4a44;font-size:12px;margin-top:18px">For research use only. Not medical advice.</p></div>`;
}
async function sendClientConfirmation(orderId: string, paid: boolean) {
  const res = await fetch(SB + "/rest/v1/site_orders?id=eq." + encodeURIComponent(orderId) + "&select=id,name,email,items,shipping,total,payment_method,is_test,shipping_address,emails&limit=1", { headers: dbHeaders });
  if (!res.ok) return "failed";
  const rows = await res.json();
  if (rows.length !== 1) return "failed";
  const row = rows[0];
  if (row.emails?.client?.ok) return "sent";
  if (!row.email) return "none";
  const k = await resendKey();
  const emails = { ...(row.emails || {}) };
  if (!k) emails.error = "no key";
  else {
    const T = row.is_test ? "[TEST] " : "";
    emails.client = await sendMail(k, row.email, `${T}Your BioLinked order — ${moneyDollars(row.total)}`, clientEmailHtml(row, paid));
  }
  await fetch(SB + "/rest/v1/site_orders?id=eq." + encodeURIComponent(orderId), { method: "PATCH", headers: dbHeaders, body: JSON.stringify({ emails }) });
  return emails.client?.ok ? "sent" : (row.email ? "failed" : "none");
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
    const productQuery = "pl_products?select=id,name,sale,inventory_id&id=in.(" + [...ids].join(",") + ")";
    const res = await fetch(SB + "/rest/v1/" + productQuery, { headers: dbHeaders });
    if (!res.ok) throw new Error("product_lookup_failed");
    const products = await res.json();
    if (products.length !== ids.size) return reply({ error: "product_missing" }, 409, origin);
    const stockIds = [...new Set(products.map((p: { inventory_id: number | null }) => p.inventory_id).filter((id: number | null) => id != null))];
    const stockRes = stockIds.length
      ? await fetch(SB + "/rest/v1/inventory?select=id,vials,status&id=in.(" + stockIds.join(",") + ")", { headers: dbHeaders })
      : null;
    if (stockRes && !stockRes.ok) throw new Error("stock_lookup_failed");
    const stockRows = stockRes ? await stockRes.json() : [];
    const stockById = new Map(stockRows.map((x: { id: number }) => [Number(x.id), x]));
    const items: { name: string; qty: number; price: number }[] = [];
    let subtotalCents = 0;
    for (const p of products) {
      const cents = Math.round(Number(p.sale) * 100);
      const qty = quantities.get(Number(p.id)) || 0;
      const inventory = stockById.get(Number(p.inventory_id)) as { vials: number; status: string } | undefined;
      const allowUnderMin = /^BAC Water - 10ml$/i.test(p.name);
      if (!Number.isInteger(cents) || (cents < 500 && !allowUnderMin) || banned(p.name) || !inventory || inventory.status === "out" || Number(inventory.vials) < qty)
        return reply({ error: "item_unavailable", item: p.name }, 409, origin);
      items.push({ name: p.name, qty, price: cents / 100 });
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
    if (client === "gmahan" && (products.some((p: { name: string }) => /testosterone/i.test(p.name))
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
      params.set("metadata[client]", client);
      params.set("metadata[order_id]", orderId);
      params.set("metadata[base_cents]", String(baseCents));
      params.set("metadata[fee_cents]", String(feeCents));
      params.set("metadata[source]", "portal-cart-inline");
      params.set("metadata[fulfillment]", fulfillment.method);
      applyStripeOrderText(params, "", { who: name + " (" + client + ")", items, fulfillment, shippingCents });
      appendStripeShipping(params, "", fulfillment, email);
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
    applyStripeOrderText(params, "payment_intent_data", { who: name + " (" + client + ")", items, fulfillment, shippingCents });
    params.set("metadata[items]", params.get("payment_intent_data[metadata][items]") || "");
    params.set("metadata[ship_to]", params.get("payment_intent_data[metadata][ship_to]") || "");
    appendStripeShipping(params, "payment_intent_data", fulfillment, email);
    let index = 0;
    for (const p of items) {
      const k = index++;
      params.set("line_items[" + k + "][quantity]", String(p.qty));
      params.set("line_items[" + k + "][price_data][currency]", "usd");
      params.set("line_items[" + k + "][price_data][unit_amount]", String(Math.round(p.price * 100)));
      params.set("line_items[" + k + "][price_data][product_data][name]", p.name);
    }
    for (const [label, amount] of [["Shipping · UPS 2-Day", shippingCents], ["Card / Apple Pay fee (3%)", feeCents]] as const) {
      if (!amount) continue;
      const k = index++;
      params.set("line_items[" + k + "][quantity]", "1");
      params.set("line_items[" + k + "][price_data][currency]", "usd");
      params.set("line_items[" + k + "][price_data][unit_amount]", String(amount));
      params.set("line_items[" + k + "][price_data][product_data][name]", label);
    }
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
