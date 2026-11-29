// BioLinked cart orders: saves the order to public.site_orders and emails the
// owner copy (replaces Formspree) plus a client confirmation when the contact
// is an email. The Resend key lives in Supabase Vault (read via
// public.bl_resend_key(), service role only). Nothing secret is in this file.
import { clientEmailHtml, ownerEmailHtml, clientSubject, ownerSubject } from "../_shared/order-email.ts";
const ORIGINS = ["https://biolinkedsolutions.com", "https://www.biolinkedsolutions.com", "http://localhost:8812"];
const OWNER = "admin@biolinkedsolutions.com";
const FROM = "BioLinked Solutions <admin@biolinkedsolutions.com>"; // verified Resend domain (biolinkedsolutions.com)
const PAY: Record<string, string> = { "Venmo": "@micahp20", "Cash App": "$micahpauldino", "Zelle": "720-938-0698" };
const SHIPPING = 9.99;
const PICKUP = new Set(["mjohnson", "mberto", "gmahan"]);
const SB = Deno.env.get("SUPABASE_URL")!, SR = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const H = { apikey: SR, Authorization: `Bearer ${SR}`, "Content-Type": "application/json" };
const cors = (o: string | null) => ({ "Access-Control-Allow-Origin": o && ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Vary": "Origin" });
const EMAIL = /[^\s@<>(),;:]+@[^\s@<>(),;:]+\.[a-z]{2,}/i;
const safe = (s: unknown, max = 200) => String(s ?? "").trim().slice(0, max);
type ShipAddr = { name: string; line1: string; line2: string; city: string; state: string; postal_code: string };
type Fulfillment = { method: "pickup" } | { method: "shipping"; address: ShipAddr };
function parseAddress(raw: any, fallbackName: string): ShipAddr | null {
  const address: ShipAddr = {
    name: safe(raw?.name || fallbackName, 200),
    line1: safe(raw?.line1, 160),
    line2: safe(raw?.line2, 100),
    city: safe(raw?.city, 100),
    state: safe(raw?.state, 2).toUpperCase(),
    postal_code: safe(raw?.postal_code, 10),
  };
  if (!address.name || !address.line1 || !address.city || !/^[A-Z]{2}$/.test(address.state) || !/^\d{5}(-\d{4})?$/.test(address.postal_code)) return null;
  return address;
}
function validatedFulfillment(input: any, client: string, name: string): Fulfillment | null {
  const method = input?.method === "pickup" ? "pickup" : "shipping";
  if (method === "pickup") return PICKUP.has(client) ? { method: "pickup" } : null;
  const address = parseAddress(input?.address, name);
  return address ? { method: "shipping", address } : null;
}
async function key() { const r = await fetch(`${SB}/rest/v1/rpc/bl_resend_key`, { method: "POST", headers: H, body: "{}" }); return r.ok ? await r.json() : null; }
async function send(k: string, to: string, subject: string, html: string) {
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${k}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: FROM, to: [to], reply_to: "admin@biolinkedsolutions.com", subject, html }) });
  const j = await r.json().catch(() => ({})); return r.ok ? { ok: true, id: j.id } : { ok: false, error: String(j.message || r.status).slice(0, 200) };
}
Deno.serve(async (req) => {
  const C = cors(req.headers.get("origin"));
  const out = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...C, "Content-Type": "application/json" } });
  if (req.method === "OPTIONS") return new Response(null, { headers: C });
  if (req.method !== "POST") return out({ error: "method" }, 405);
  const b = await req.json().catch(() => null);
  const name = safe(b?.name), contact = safe(b?.contact, 300);
  const client = safe(b?.client || b?.slug, 40).toLowerCase();
  const method = String(b?.payment?.method || ""), handle = PAY[method];
  const items = Array.isArray(b?.items) ? b.items.slice(0, 80).map((i: any) => ({ name: String(i?.name || "").slice(0, 200), qty: Math.max(1, Math.min(99, Math.floor(+i?.qty || 1))), price: Math.max(0, Math.round((+i?.price || 0) * 100) / 100) })).filter((i: any) => i.name) : [];
  if (!name || !contact || !handle || !items.length) return out({ error: "missing fields" }, 400);
  const fulfillment = validatedFulfillment(b?.fulfillment, client, name);
  if (!fulfillment) return out({ error: "invalid_shipping_address" }, 400);
  const shipping = fulfillment.method === "pickup" ? 0 : SHIPPING;
  const subtotal = Math.round(items.reduce((s: number, i: any) => s + i.qty * i.price, 0) * 100) / 100, total = Math.round((subtotal + shipping) * 100) / 100;
  const email = (contact.match(EMAIL) || [])[0] || null, test = /^\[?test\b/i.test(name);
  const shipAddr = fulfillment.method === "shipping" ? fulfillment.address : null;
  const ins = await fetch(`${SB}/rest/v1/site_orders`, { method: "POST", headers: { ...H, Prefer: "return=representation" }, body: JSON.stringify({ name, contact, email, items, subtotal, shipping, total, payment_method: method, payment_handle: handle, is_test: test, shipping_address: shipAddr, emails: { fulfillment } }) });
  if (!ins.ok) return out({ error: "save failed" }, 500);
  const row = (await ins.json())[0];
  const mail = { name, contact, items, shipping, total, method, handle, fulfillment, paid: false, test, orderId: String(row.id) };
  const k = await key(); const emails: Record<string, unknown> = {};
  if (!k) emails.error = "no key";
  else {
    emails.owner = await send(k, OWNER, ownerSubject(mail), ownerEmailHtml(mail));
    if (email) emails.client = await send(k, email, clientSubject(mail), clientEmailHtml(mail));
  }
  await fetch(`${SB}/rest/v1/site_orders?id=eq.${row.id}`, { method: "PATCH", headers: H, body: JSON.stringify({ emails: { ...emails, fulfillment } }) });
  return out({ ok: true, id: row.id, total, client_email: email ? ((emails.client as any)?.ok ? "sent" : "failed") : "none" });
});
