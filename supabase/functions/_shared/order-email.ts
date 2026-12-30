// Shared BioLinked order confirmation email (client + admin).
// Used by order-confirm, portal-stripe-checkout, and create-payment-intent.
// Designed for iOS Mail light and dark mode: every cell has bgcolor + inline
// color, plus @media (prefers-color-scheme: dark) overrides.

export type ShipAddr = { name: string; line1: string; line2?: string; city: string; state: string; postal_code: string };
export type Fulfillment = { method: "pickup" } | { method: "shipping"; address: ShipAddr };
export type OrderItem = { name: string; qty: number; price: number };
export type OrderEmail = {
  name: string;
  contact?: string;
  items: OrderItem[];
  shipping: number;
  total: number;
  method: string;
  handle?: string;
  fulfillment: Fulfillment;
  paid: boolean;
  /** Client tapped "I sent payment" (Venmo / Zelle); Micah still has to verify it. */
  pending?: boolean;
  test: boolean;
  orderId: string;
  fee?: unknown;
  role?: "client" | "admin";
};

const LOGO = "https://biolinkedsolutions.com/icon-192.png";
const SITE = "https://biolinkedsolutions.com";
const CONTACT = "admin@biolinkedsolutions.com";

export const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
export const moneyDollars = (n: number) => "$" + Number(n || 0).toFixed(2);

export function shortOrderId(id: string) {
  const hex = String(id || "").replace(/-/g, "").slice(0, 8).toUpperCase();
  return hex ? "BL-" + hex : "BL-ORDER";
}

export function isCardMethod(method: string) {
  return /card|apple pay|stripe/i.test(method || "");
}
export function cardFeeAmount(total: number, stored?: unknown) {
  const n = Number(stored);
  if (Number.isFinite(n) && n > 0) return Math.round(n * 100) / 100;
  return Math.round(Math.round(total * 100) * 0.03) / 100;
}
export function chargedTotal(total: number, stored?: unknown) {
  return Math.round((total + cardFeeAmount(total, stored)) * 100) / 100;
}

export function cityLine(a: { city?: string; state?: string; postal_code?: string }) {
  const city = String(a.city || "").trim();
  const stateZip = [String(a.state || "").trim(), String(a.postal_code || "").trim()].filter(Boolean).join(" ");
  return [city, stateZip].filter(Boolean).join(", ");
}
export function formatItemName(name: string) {
  let s = esc(name);
  // Keep dose/strength tokens together when the item name wraps on a phone.
  s = s.replace(
    /(\d[\d,]*(?:\.\d+)?)\s+((?:mg|mcg|ug|µg|g|mL|ml|IU|iu)(?:\s*\/\s*(?:mL|ml|mg))?)/g,
    "$1&nbsp;$2",
  );
  s = s.replace(/([—–·])\s+(?=\d)/g, "$1&nbsp;");
  return s;
}
export function fulfillmentText(f: Fulfillment) {
  if (f.method === "pickup") return "Local pickup — no shipping fee";
  const a = f.address || { name: "", line1: "", city: "", state: "", postal_code: "" };
  return "Ship to: " + [a.name, a.line1, a.line2, cityLine(a)].filter(Boolean).join(", ");
}
export function shippingLine(fulfillment: Fulfillment, shipping: number) {
  if (fulfillment.method === "pickup") return { label: "Local pickup", amount: 0, show: false };
  if (shipping > 0) return { label: "Shipping (2-Day UPS)", amount: shipping, show: true };
  return { label: "Shipping included in quoted total", amount: 0, show: true };
}
export function resolveFulfillment(row: any): Fulfillment {
  const f = row?.emails?.fulfillment;
  if (f?.method === "pickup" || f?.method === "shipping") return f as Fulfillment;
  if (row?.shipping_address) return { method: "shipping", address: row.shipping_address };
  if (Number(row?.shipping || 0) > 0) {
    return { method: "shipping", address: row?.shipping_address || { name: "", line1: "", city: "", state: "", postal_code: "" } };
  }
  return { method: "pickup" };
}

export function fromSiteOrder(row: any, paid: boolean): OrderEmail {
  const method = paid ? "Card / Apple Pay" : String(row.payment_method || "");
  return {
    name: row.name,
    contact: row.email || row.contact || "",
    items: Array.isArray(row.items) ? row.items : [],
    shipping: Number(row.shipping || 0),
    total: Number(row.total || 0),
    method,
    fulfillment: resolveFulfillment(row),
    paid,
    test: !!row.is_test,
    orderId: String(row.id || ""),
    fee: row.emails?.fee,
  };
}

export function clientSubject(o: OrderEmail) {
  const T = o.test ? "[TEST] " : "";
  const amt = isCardMethod(o.method) && o.paid ? chargedTotal(o.total, o.fee) : o.total;
  return `${T}Your BioLinked order — ${moneyDollars(amt)} · ${shortOrderId(o.orderId)}`;
}
export function ownerSubject(o: OrderEmail) {
  const T = o.test ? "[TEST] " : "";
  const P = o.pending ? " — payment pending verification" : "";
  return `${T}New BioLinked Order — ${moneyDollars(o.total)} — ${o.name} — ${shortOrderId(o.orderId)}${P}`;
}

function styles() {
  return `<style>
    :root { color-scheme: light dark; supported-color-schemes: light dark; }
    @media (prefers-color-scheme: dark) {
      .bl-bg { background-color:#111110 !important; }
      .bl-card, .bl-body { background-color:#1a1916 !important; border-color:#3d3420 !important; }
      .bl-ink, .bl-ink td, .bl-ink th, .bl-ink p, .bl-ink span, .bl-ink li { color:#f4f0e6 !important; }
      .bl-muted, .bl-muted a { color:#c4bfb3 !important; }
      .bl-gold, .bl-gold a, h1.bl-gold, .bl-ink h1.bl-gold, .bl-ink a.bl-gold { color:#CFB87C !important; }
      .bl-line td, .bl-line th { border-color:#3a372f !important; }
      .bl-head { background-color:#0b0b0c !important; }
      .bl-chip, .bl-chip td { background-color:#2a271f !important; color:#CFB87C !important; border-color:#5a4c28 !important; }
      .bl-box, .bl-box td { background-color:#22211c !important; border-color:#3d3420 !important; }
      .bl-total, .bl-total td { background-color:#2a271f !important; }
      .bl-foot, .bl-foot p { background-color:#0b0b0c !important; }
      .bl-warn, .bl-warn td { background-color:#2a271f !important; border-color:#C9AE6A !important; color:#f4f0e6 !important; }
      .bl-th { color:#C9AE6A !important; }
      .bl-test { background-color:#2a271f !important; color:#CFB87C !important; }
    }
  </style>`;
}

function header(test: boolean) {
  const testBar = test
    ? `<tr><td class="bl-test" bgcolor="#2a271f" style="padding:8px 28px;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#CFB87C;text-align:center;">Test order — not a real charge</td></tr>`
    : "";
  return `<tr><td class="bl-head" bgcolor="#0b0b0c" style="padding:22px 28px;border-bottom:3px solid #C9AE6A;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td valign="middle" width="56" style="padding-right:14px;">
          <img src="${LOGO}" width="48" height="48" alt="BioLinked" style="display:block;border:0;border-radius:8px;width:48px;height:48px;">
        </td>
        <td valign="middle">
          <div style="font-family:Georgia,'Times New Roman',Times,serif;color:#CFB87C;font-size:18px;letter-spacing:.16em;line-height:1.1;">BIOLINKED</div>
          <div style="font-family:Montserrat,Arial,Helvetica,sans-serif;color:#C9AE6A;font-size:10px;letter-spacing:.28em;padding-top:4px;">SOLUTIONS</div>
        </td>
      </tr>
    </table>
  </td></tr>${testBar}`;
}

function itemTable(o: OrderEmail) {
  const f = o.fulfillment;
  const ship = shippingLine(f, o.shipping);
  const subtotal = Math.round(o.items.reduce((s, i) => s + Number(i.qty || 0) * Number(i.price || 0), 0) * 100) / 100;
  const card = isCardMethod(o.method);
  const rows = o.items.map((i) => {
    const qty = Number(i.qty || 0), price = Number(i.price || 0);
    return `<tr class="bl-line">
      <td class="bl-ink" style="padding:11px 12px 11px 0;border-bottom:1px solid #e6dfcf;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:14px;color:#242729;line-height:1.45;word-break:normal;overflow-wrap:break-word;">${formatItemName(i.name)}</td>
      <td class="bl-ink" align="center" width="44" style="width:44px;padding:11px 8px;border-bottom:1px solid #e6dfcf;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:14px;color:#242729;white-space:nowrap;vertical-align:top;">${esc(qty)}</td>
      <td class="bl-ink" align="right" width="76" style="width:76px;padding:11px 0;border-bottom:1px solid #e6dfcf;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:14px;color:#242729;white-space:nowrap;vertical-align:top;">${moneyDollars(qty * price)}</td>
    </tr>`;
  }).join("");
  const shipRow = ship.show
    ? `<tr>
        <td class="bl-ink" colspan="2" style="padding:10px 0 4px;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:14px;color:#242729;">${esc(ship.label)}</td>
        <td class="bl-ink" align="right" style="padding:10px 0 4px;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:14px;color:#242729;">${moneyDollars(ship.amount)}</td>
      </tr>`
    : "";
  const feeRows = card
    ? `<tr>
        <td class="bl-ink" colspan="2" style="padding:4px 0;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:14px;color:#242729;">Card fee (3%)</td>
        <td class="bl-ink" align="right" style="padding:4px 0;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:14px;color:#242729;">${moneyDollars(cardFeeAmount(o.total, o.fee))}</td>
      </tr>
      <tr class="bl-total">
        <td class="bl-gold" colspan="2" bgcolor="#f3efe4" style="padding:12px 12px 12px 0;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:15px;color:#7A6530;font-weight:700;">Total charged</td>
        <td class="bl-gold" align="right" bgcolor="#f3efe4" style="padding:12px 0;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:15px;color:#7A6530;font-weight:700;">${moneyDollars(chargedTotal(o.total, o.fee))}</td>
      </tr>`
    : "";
  const totalBg = card ? "" : ` class="bl-total"`;
  const totalBgcolor = card ? "" : ` bgcolor="#f3efe4"`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;width:100%;">
    <tr class="bl-line">
      <th class="bl-th" align="left" style="padding:0 12px 8px 0;border-bottom:1px solid #C9AE6A;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#7A6530;font-weight:600;">Item</th>
      <th class="bl-th" align="center" width="44" style="width:44px;padding:0 8px 8px;border-bottom:1px solid #C9AE6A;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#7A6530;font-weight:600;white-space:nowrap;">Qty</th>
      <th class="bl-th" align="right" width="76" style="width:76px;padding:0 0 8px;border-bottom:1px solid #C9AE6A;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#7A6530;font-weight:600;white-space:nowrap;">Amount</th>
    </tr>
    ${rows}
    <tr>
      <td class="bl-ink" colspan="2" style="padding:12px 0 4px;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:14px;color:#242729;">Subtotal</td>
      <td class="bl-ink" align="right" style="padding:12px 0 4px;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:14px;color:#242729;">${moneyDollars(subtotal)}</td>
    </tr>
    ${shipRow}
    <tr${totalBg}>
      <td class="bl-ink" colspan="2"${totalBgcolor} style="padding:10px ${card ? "0" : "12px"} 10px 0;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:15px;color:#242729;font-weight:700;border-top:1px solid #e6dfcf;">Total</td>
      <td class="bl-ink" align="right"${totalBgcolor} style="padding:10px 0;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:15px;color:#242729;font-weight:700;border-top:1px solid #e6dfcf;">${moneyDollars(o.total)}</td>
    </tr>
    ${feeRows}
  </table>`;
}

function fulfillmentBlock(o: OrderEmail) {
  const f = o.fulfillment;
  if (f.method === "pickup") {
    return `<table role="presentation" width="100%" class="bl-box" bgcolor="#f3efe4" cellpadding="0" cellspacing="0" style="border:1px solid #e6dfcf;border-radius:8px;">
      <tr><td style="padding:14px 16px;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:14px;color:#242729;" class="bl-ink">
        <div class="bl-th" style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#7A6530;font-weight:600;margin:0 0 6px 0;">Fulfillment</div>
        Local pickup — no shipping fee
      </td></tr>
    </table>`;
  }
  const a = f.address || { name: "", line1: "", city: "", state: "", postal_code: "" };
  const lines = [esc(a.name), esc(a.line1), a.line2 ? esc(a.line2) : "", esc(cityLine(a))].filter(Boolean).join("<br>");
  return `<table role="presentation" width="100%" class="bl-box" bgcolor="#f3efe4" cellpadding="0" cellspacing="0" style="border:1px solid #e6dfcf;border-radius:8px;">
    <tr><td style="padding:14px 16px;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:14px;color:#242729;line-height:1.55;" class="bl-ink">
      <div class="bl-th" style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#7A6530;font-weight:600;margin:0 0 6px 0;">Ship to</div>
      ${lines || "Shipping address on file"}
    </td></tr>
  </table>`;
}

function paymentBlock(o: OrderEmail, role: "client" | "admin") {
  const card = isCardMethod(o.method);
  const amount = card && o.paid ? chargedTotal(o.total, o.fee) : o.total;
  const method = esc(o.method) + (o.handle && !o.paid ? " · " + esc(o.handle) : "");
  if (o.paid) {
    const line = role === "client"
      ? `Payment method: <b>${method}</b><br>Your payment of <b>${moneyDollars(amount)}</b> was received.`
      : `Payment method: <b>${method}</b><br>Paid in full: <b>${moneyDollars(amount)}</b>.`;
    return `<p class="bl-ink" style="margin:0;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:14px;color:#242729;line-height:1.6;">${line}</p>`;
  }
  const pay = o.handle && role === "client"
    ? `Payment method: <b>${method}</b><br>Please send <b>${moneyDollars(o.total)}</b> to ${esc(o.handle)} on ${esc(o.method)}.`
    : `Payment method: <b>${method}</b>${o.handle ? "<br>Send " + moneyDollars(o.total) + " to " + esc(o.handle) + "." : ""}`;
  if (o.pending) {
    const sentLine = role === "client"
      ? `Payment method: <b>${method}</b><br>You told us you sent <b>${moneyDollars(o.total)}</b>${o.handle ? " to " + esc(o.handle) : ""} on ${esc(o.method)}.`
      : `Payment method: <b>${method}</b><br>Client says <b>${moneyDollars(o.total)}</b> was sent on ${esc(o.method)}${o.handle ? " to " + esc(o.handle) : ""}.`;
    const pendingWarn = role === "client"
      ? "Payment pending verification. We will confirm once it arrives."
      : `Payment pending verification. Check ${esc(o.method)} for ${moneyDollars(o.total)} before shipping.`;
    return `<p class="bl-ink" style="margin:0 0 12px;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:14px;color:#242729;line-height:1.6;">${sentLine}</p>
    <table role="presentation" width="100%" class="bl-warn" bgcolor="#faf7ef" cellpadding="0" cellspacing="0" style="border-left:3px solid #7A6530;">
      <tr><td style="padding:10px 14px;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:14px;color:#242729;font-weight:700;" class="bl-ink">${pendingWarn}</td></tr>
    </table>`;
  }
  const warn = role === "client"
    ? "Your order is not confirmed until payment is received."
    : "Payment has not been received yet.";
  return `<p class="bl-ink" style="margin:0 0 12px;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:14px;color:#242729;line-height:1.6;">${pay}</p>
    <table role="presentation" width="100%" class="bl-warn" bgcolor="#faf7ef" cellpadding="0" cellspacing="0" style="border-left:3px solid #7A6530;">
      <tr><td style="padding:10px 14px;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:14px;color:#242729;font-weight:700;" class="bl-ink">${warn}</td></tr>
    </table>`;
}

function orderChip(o: OrderEmail, admin: boolean) {
  const short = shortOrderId(o.orderId);
  const full = admin
    ? `<div class="bl-muted" style="font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:11px;color:#555b5f;padding-top:8px;">Full ID: ${esc(o.orderId)}</div>`
    : "";
  return `<table role="presentation" cellpadding="0" cellspacing="0" class="bl-chip" style="border:1px solid #e6dfcf;border-radius:6px;">
    <tr><td class="bl-gold bl-chip" style="padding:8px 12px;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:13px;letter-spacing:.08em;color:#7A6530;font-weight:600;">Order ${esc(short)}</td></tr>
  </table>${full}`;
}

function closing(role: "client" | "admin") {
  if (role === "admin") {
    return `<p class="bl-ink" style="margin:0;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:14px;color:#242729;line-height:1.6;">This is the admin copy of the confirmation sent to the client. Questions from the client will come to <a href="mailto:${CONTACT}" class="bl-gold" style="color:#7A6530;text-decoration:underline;">${CONTACT}</a>.</p>`;
  }
  return `<p class="bl-ink" style="margin:0;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:14px;color:#242729;line-height:1.65;">Thank you for your order. We're glad to have you with BioLinked.</p>
    <p class="bl-ink" style="margin:14px 0 0;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:14px;color:#242729;line-height:1.65;">Questions? Reply to this email or write us at <a href="mailto:${CONTACT}" class="bl-gold" style="color:#7A6530;text-decoration:underline;">${CONTACT}</a>.</p>`;
}

function footer() {
  return `<tr><td class="bl-foot" bgcolor="#0b0b0c" style="padding:18px 28px;">
    <p class="bl-gold" style="margin:0;font-family:Georgia,'Times New Roman',Times,serif;font-size:13px;color:#CFB87C;letter-spacing:.08em;">BioLinked Solutions</p>
    <p class="bl-muted" style="margin:8px 0 0;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:12px;color:#c4bfb3;line-height:1.6;">
      <a href="${SITE}" style="color:#C9AE6A;text-decoration:none;">biolinkedsolutions.com</a><br>
      For research use only. Not medical advice.
    </p>
  </td></tr>`;
}

function shell(title: string, test: boolean, inner: string) {
  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  <title>${esc(title)}</title>
  ${styles()}
</head>
<body class="bl-bg" bgcolor="#e8e6df" style="margin:0;padding:0;background-color:#e8e6df;">
  ${styles()}
  <table role="presentation" width="100%" class="bl-bg" bgcolor="#e8e6df" cellpadding="0" cellspacing="0" style="background-color:#e8e6df;">
    <tr><td align="center" style="padding:24px 12px;">
      <table role="presentation" width="560" class="bl-card" bgcolor="#faf8f2" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background-color:#faf8f2;border:1px solid #e6dfcf;">
        ${header(test)}
        <tr><td class="bl-ink bl-body" bgcolor="#faf8f2" style="padding:28px 28px 24px;background-color:#faf8f2;">
          ${inner}
        </td></tr>
        ${footer()}
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

export function clientEmailHtml(o: OrderEmail) {
  const title = o.paid ? "Your BioLinked payment was received" : "We received your order";
  const inner = `
    <h1 class="bl-gold" style="margin:0 0 16px;font-family:Georgia,'Times New Roman',Times,serif;font-size:26px;line-height:1.25;font-weight:500;color:#7A6530;">${esc(title)}</h1>
    <p class="bl-ink" style="margin:0 0 22px;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:15px;color:#242729;line-height:1.6;">Hi ${esc(o.name)}, thanks for your order.</p>
    ${itemTable(o)}
    <div style="height:18px;line-height:18px;font-size:18px;">&nbsp;</div>
    ${fulfillmentBlock(o)}
    <div style="height:18px;line-height:18px;font-size:18px;">&nbsp;</div>
    ${paymentBlock(o, "client")}
    <div style="height:18px;line-height:18px;font-size:18px;">&nbsp;</div>
    ${orderChip(o, false)}
    <div style="height:22px;line-height:22px;font-size:22px;">&nbsp;</div>
    ${closing("client")}`;
  return shell(title, o.test, inner);
}

export function ownerEmailHtml(o: OrderEmail) {
  const title = o.paid ? "Paid order" : "New order";
  const inner = `
    <h1 class="bl-gold" style="margin:0 0 16px;font-family:Georgia,'Times New Roman',Times,serif;font-size:26px;line-height:1.25;font-weight:500;color:#7A6530;">${esc(title)}</h1>
    <p class="bl-ink" style="margin:0 0 8px;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:16px;color:#242729;line-height:1.5;"><b>${esc(o.name)}</b></p>
    <p class="bl-muted" style="margin:0 0 22px;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:14px;color:#555b5f;line-height:1.6;">Contact: ${esc(o.contact || "")}</p>
    ${itemTable(o)}
    <div style="height:18px;line-height:18px;font-size:18px;">&nbsp;</div>
    ${fulfillmentBlock(o)}
    <div style="height:18px;line-height:18px;font-size:18px;">&nbsp;</div>
    ${paymentBlock(o, "admin")}
    <div style="height:18px;line-height:18px;font-size:18px;">&nbsp;</div>
    ${orderChip(o, true)}
    <div style="height:22px;line-height:22px;font-size:22px;">&nbsp;</div>
    ${closing("admin")}`;
  return shell(title, o.test, inner);
}

export type PaidOwnerDetails = {
  email: string;
  phone: string;
  slug: string;
  order: string;
  paymentId: string;
  timestamp: string;
};

export function paidOwnerSubject(o: OrderEmail) {
  const amount = chargedTotal(o.total, o.fee);
  const name = String(o.name || "").replace(/[\r\n]+/g, " ").trim();
  return `${o.test ? "[TEST] " : ""}New BioLinked order paid — ${name} — ${moneyDollars(amount)}`;
}

export function paidOwnerEmailHtml(o: OrderEmail, d: PaidOwnerDetails) {
  const title = "New order paid";
  const link = d.slug ? `${SITE}/${encodeURIComponent(d.slug)}/` : "";
  const details: [string, string][] = [
    ["Client", esc(o.name)],
    ["Email", esc(d.email || "Not provided")],
  ];
  if (d.phone) details.push(["Phone", esc(d.phone)]);
  if (link) details.push(["Page", `<a class="bl-gold" href="${esc(link)}" style="color:#7A6530;text-decoration:underline;overflow-wrap:anywhere;">${esc(link)}</a>`]);
  details.push(["Order", esc(d.order || shortOrderId(o.orderId))]);
  if (d.paymentId) details.push(["Stripe payment", esc(d.paymentId)]);
  details.push(["Payment time", esc(d.timestamp)]);
  const rows = details.map(([label, value]) => `<tr class="bl-line">
      <td class="bl-ink" valign="top" style="padding:5px 12px 5px 0;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:13px;color:#7A6530;line-height:1.5;white-space:nowrap;vertical-align:top;">${esc(label)}</td>
      <td class="bl-ink" valign="top" style="padding:5px 0;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:14px;color:#242729;line-height:1.5;overflow-wrap:anywhere;word-break:break-word;">${value}</td>
    </tr>`).join("");
  const inner = `
    <h1 class="bl-gold" style="margin:0 0 16px;font-family:Georgia,'Times New Roman',Times,serif;font-size:26px;line-height:1.25;font-weight:500;color:#7A6530;">${title}</h1>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;margin:0 0 22px;">${rows}</table>
    ${itemTable(o)}
    <div style="height:18px;line-height:18px;font-size:18px;">&nbsp;</div>
    ${fulfillmentBlock(o)}
    <div style="height:18px;line-height:18px;font-size:18px;">&nbsp;</div>
    ${paymentBlock(o, "admin")}
    <div style="height:18px;line-height:18px;font-size:18px;">&nbsp;</div>
    ${orderChip(o, true)}
    <div style="height:22px;line-height:22px;font-size:22px;">&nbsp;</div>
    ${closing("admin")}`;
  return shell(title, o.test, inner);
}
