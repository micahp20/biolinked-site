// Owner notification for successful Stripe card / Apple Pay orders.
// Uses the same recipient, sender and Resend service as intake-confirm.
import { fromSiteOrder, paidOwnerEmailHtml, paidOwnerSubject, shortOrderId, type OrderEmail } from "./order-email.ts";

const OWNER = "admin@biolinkedsolutions.com";
const FROM = "BioLinked Solutions <admin@biolinkedsolutions.com>";

export type PaidContext = { slug?: string; orderLabel?: string; payment?: any; testKey?: string };

const message = (e: unknown) => String((e as Error)?.message || e || "unknown error").slice(0, 200);

function env() {
  const sb = Deno.env.get("SUPABASE_URL") || "";
  const sr = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  return { sb, headers: { apikey: sr, Authorization: "Bearer " + sr, "Content-Type": "application/json" } };
}

async function dbGet(path: string): Promise<any[]> {
  try {
    const { sb, headers } = env();
    const r = await fetch(sb + "/rest/v1/" + path, { headers, signal: AbortSignal.timeout(4000) });
    if (!r.ok) {
      console.error("Owner order email lookup failed", path.split("?")[0], r.status);
      return [];
    }
    const j = await r.json();
    return Array.isArray(j) ? j : [];
  } catch (e) {
    console.error("Owner order email lookup failed", path.split("?")[0], message(e));
    return [];
  }
}

function phone(v: unknown): string {
  if (typeof v !== "string") return "";
  const s = v.trim();
  return /^[+\d().\-\s]{7,30}$/.test(s) && s.replace(/\D/g, "").length >= 7 ? s : "";
}

async function stripeGet(path: string): Promise<any> {
  try {
    const key = Deno.env.get("STRIPE_SECRET_KEY") || "";
    if (!key) return null;
    const r = await fetch("https://api.stripe.com/v1/" + path, {
      headers: { Authorization: "Bearer " + key }, signal: AbortSignal.timeout(4000),
    });
    if (!r.ok) {
      console.error("Owner order email Stripe lookup failed", r.status);
      return null;
    }
    return await r.json();
  } catch (e) {
    console.error("Owner order email Stripe lookup failed", message(e));
    return null;
  }
}

export function denverTime(d: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Denver", year: "numeric", month: "short", day: "numeric",
    hour: "numeric", minute: "2-digit", timeZoneName: "short",
  }).format(d) + " (America/Denver)";
}

export async function sendPaidOwnerEmail(k: string, row: any, context: PaidContext = {}) {
  try {
    const payment = context.payment || {};
    const meta = row.emails || {};
    let charge: any = null;
    let paymentId = String(row.payment_handle || meta.stripe_intent || meta.stripe_session || "");

    let pi = payment;
    if (payment.object === "checkout.session") {
      if (payment.payment_intent && typeof payment.payment_intent === "object") pi = payment.payment_intent;
      else if (/^pi_[A-Za-z0-9]+$/.test(String(payment.payment_intent || ""))) {
        pi = await stripeGet("payment_intents/" + payment.payment_intent + "?expand%5B%5D=latest_charge") || {};
      } else pi = {};
      if (pi.id) paymentId = String(pi.id);
    }
    if (pi.latest_charge && typeof pi.latest_charge === "object") charge = pi.latest_charge;
    else if (/^ch_[A-Za-z0-9]+$/.test(String(pi.latest_charge || ""))) {
      charge = await stripeGet("charges/" + pi.latest_charge);
    }

    const candidates = [context.slug, payment.metadata?.client, meta.slug, meta.client];
    const slug = String(candidates.find((v) => typeof v === "string" && /^[a-z0-9][a-z0-9-]{0,79}$/.test(v)) || "");
    const email = String(row.email || (typeof row.contact === "string" && row.contact.includes("@") ? row.contact : ""));
    let tel = phone(row.contact) || phone(charge?.billing_details?.phone) || phone(payment.customer_details?.phone);

    if (!tel && email) {
      // Case-insensitive exact email match; escape SQL LIKE wildcards.
      const pattern = email.replace(/[\\%_]/g, "\\$&");
      const filter = email.includes("*") ? "eq." + email : "ilike." + pattern;
      const f = encodeURIComponent(filter);
      const [clients, intakes] = await Promise.all([
        dbGet("pl_clients?select=email,phone&email=" + f + "&limit=10"),
        dbGet("intake_submissions?select=email,phone,is_test&email=" + f + "&order=created_at.desc&limit=10"),
      ]);
      const found = [...clients, ...intakes.filter((x) => !x.is_test)].find(
        (x) => String(x.email || "").toLowerCase() === email.toLowerCase() && phone(x.phone),
      );
      if (found) tel = phone(found.phone);
    }
    if (!tel && slug && slug !== "product-line") {
      const clients = await dbGet("pl_clients?select=email,phone&portal_slug=eq." + encodeURIComponent(slug) + "&limit=5");
      const found = clients.find((x) => phone(x.phone) && (!x.email || !email || String(x.email).toLowerCase() === email.toLowerCase()));
      if (found) tel = phone(found.phone);
    }

    const mail: OrderEmail = fromSiteOrder(row, true);
    const seconds = Number(charge?.created || 0);
    const when = seconds > 0 ? new Date(seconds * 1000) : new Date();
    const label = context.orderLabel || (typeof meta.quote === "string" ? meta.quote : "") ||
      (slug === "product-line" ? "Product-line store cart" : "Shop cart");
    const subject = paidOwnerSubject(mail);
    const html = paidOwnerEmailHtml(mail, {
      email, phone: tel, slug,
      order: label + " · " + shortOrderId(String(row.id || "")),
      paymentId,
      timestamp: denverTime(when),
    });
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + k,
        "Content-Type": "application/json",
        "Idempotency-Key": "biolinked-paid-owner-" + String(row.id) + (context.testKey ? "-" + context.testKey : ""),
      },
      body: JSON.stringify({ from: FROM, to: [OWNER], reply_to: OWNER, subject, html }),
      signal: AbortSignal.timeout(8000),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j?.id) {
      const error = r.ok ? "Resend returned no email id" : String(j?.message || r.status).slice(0, 200);
      console.error("Owner order email failed", String(row.id), error);
      return { ok: false, error };
    }
    console.log("Owner order email sent", String(row.id), String(j.id));
    return { ok: true, id: j.id };
  } catch (e) {
    console.error("Owner order email failed", String(row?.id || ""), message(e));
    return { ok: false, error: message(e) };
  }
}

// Send the client receipt first. Each paid-order email is isolated from the other.
export async function sendPaidOrderEmails(
  orderId: string, row: any, fulfillment: any, context: PaidContext,
  getKey: () => Promise<any>,
  sendClient: (k: string, to: string, mail: OrderEmail) => Promise<any>,
) {
  const emails: any = { ...(row.emails || {}), fulfillment: row.emails?.fulfillment || fulfillment };
  if (emails.client?.ok && emails.owner?.ok) {
    return { client: "sent", owner: "sent" };
  }
  const slug = context.slug || context.payment?.metadata?.client;
  if (typeof emails.client === "string" && !emails.slug) emails.slug = emails.client;
  else if (slug && !emails.slug) emails.slug = slug;

  let k: any = null;
  try {
    k = await getKey();
    if (!k) throw new Error("no key");
  } catch (e) {
    emails.error = message(e);
    console.error("Order email key lookup failed", orderId, emails.error);
    k = null;
  }
  if (k) {
    if (!emails.client?.ok && row.email) {
      try {
        const mail = { ...fromSiteOrder(row, true), fulfillment: fulfillment || fromSiteOrder(row, true).fulfillment };
        emails.client = await sendClient(k, row.email, mail);
        if (!emails.client?.ok) console.error("Client order email failed", orderId, emails.client?.error || "unknown error");
      } catch (e) {
        emails.client = { ok: false, error: message(e) };
        console.error("Client order email failed", orderId, message(e));
      }
    }
    if (!emails.owner?.ok) {
      emails.owner = await sendPaidOwnerEmail(k, { ...row, emails: { ...(row.emails || {}), fulfillment: fulfillment || row.emails?.fulfillment } }, context);
    }
  }
  try {
    const { sb, headers } = env();
    const r = await fetch(sb + "/rest/v1/site_orders?id=eq." + encodeURIComponent(orderId), {
      method: "PATCH", headers, body: JSON.stringify({ emails }),
    });
    if (!r.ok) console.error("Order email status save failed", orderId, r.status);
  } catch (e) {
    console.error("Order email status save failed", orderId, message(e));
  }
  return {
    client: emails.client?.ok ? "sent" : (row.email ? "failed" : "none"),
    owner: emails.owner?.ok ? "sent" : "failed",
  };
}
