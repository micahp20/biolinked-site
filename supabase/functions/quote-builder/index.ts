// quote-builder — public read of one saved quote, and owner-only quote email.
// Public callers may fetch a single quote by its unguessable id.
// Email is sent only when the caller's Supabase session belongs to
// admin@biolinkedsolutions.com.

const ALLOWED_ORIGINS = [
  "https://biolinkedsolutions.com",
  "https://www.biolinkedsolutions.com",
];
const OWNER = "admin@biolinkedsolutions.com";
const FROM = "BioLinked Solutions <admin@biolinkedsolutions.com>";
const SB = Deno.env.get("SUPABASE_URL") || "";
const SR = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") || "";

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
  return new Response(JSON.stringify(body), { status, headers: { ...cors(origin), "Content-Type": "application/json" } });
}
const dbHeaders = () => ({ apikey: SR, Authorization: "Bearer " + SR, "Content-Type": "application/json" });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const money = (cents: number) => (cents < 0 ? "-" : "") + "$" + (Math.abs(cents) / 100).toFixed(2);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Item = { item?: string; name?: string; qty?: number; price?: number; notes?: string };

function round(n: number) { return Math.floor(n + 0.5 + 1e-8); }

function totals(row: any) {
  const items: Item[] = Array.isArray(row.items) ? row.items : [];
  let subtotal = 0;
  const lines = items.map((it) => {
    const qty = Number(it.qty || 0);
    const price = Math.round(Number(it.price || 0) * 100);
    const line = round(qty * price);
    subtotal += line;
    return { item: String(it.item || it.name || ""), qty, price: price / 100, line_cents: line, notes: String(it.notes || "") };
  });
  const shipping = Number(row.shipping_cents || 0);
  const discount = Number(row.discount_cents || 0);
  const total = subtotal + shipping - discount;
  const fee = round(Math.max(0, total) * 3 / 100);
  return { lines, subtotal, shipping, discount, total, fee, card: total + fee };
}

async function loadQuote(id: string) {
  const r = await fetch(SB + "/rest/v1/builder_quotes?id=eq." + encodeURIComponent(id) + "&deleted_at=is.null&select=id,quote_number,client,contact,title,quote_date,items,shipping_cents,discount_cents,discount_label,document_notes,status,paid_at&limit=1", { headers: dbHeaders() });
  if (!r.ok) return null;
  const rows = await r.json();
  return Array.isArray(rows) && rows.length === 1 ? rows[0] : null;
}

async function ownerEmail(req: Request) {
  const auth = req.headers.get("authorization") || "";
  if (!auth.toLowerCase().startsWith("bearer ")) return "";
  const r = await fetch(SB + "/auth/v1/user", { headers: { apikey: ANON || SR, Authorization: auth } });
  if (!r.ok) return "";
  const user = await r.json();
  return String(user?.email || "").toLowerCase();
}

async function resendKey() {
  const r = await fetch(SB + "/rest/v1/rpc/bl_resend_key", { method: "POST", headers: dbHeaders(), body: "{}" });
  return r.ok ? await r.json() : null;
}

function quoteEmailHtml(row: any, link: string) {
  const t = totals(row);
  const rows = t.lines.map((l) => "<tr><td style=\"padding:8px 8px 8px 0;border-bottom:1px solid #e6dfcf;\">" + esc(l.item) + (l.notes ? "<div style=\"color:#666;font-size:12px;\">" + esc(l.notes) + "</div>" : "") + "</td><td align=\"center\" style=\"padding:8px;border-bottom:1px solid #e6dfcf;\">" + esc(l.qty) + "</td><td align=\"right\" style=\"padding:8px 0;border-bottom:1px solid #e6dfcf;\">" + money(l.line_cents) + "</td></tr>").join("");
  const credit = t.discount ? "<tr><td colspan=\"2\" style=\"padding:6px 0;\">" + esc(row.discount_label || "Discount / credit") + "</td><td align=\"right\">" + money(-t.discount) + "</td></tr>" : "";
  return "<div style=\"font-family:Arial,Helvetica,sans-serif;color:#1c1d1f;max-width:640px;\">" +
    "<div style=\"background:#161719;color:#fff;padding:20px 22px;border-bottom:4px solid #c6a55b;\">" +
    "<div style=\"font-family:Georgia,serif;font-size:26px;\">BioLinked Solutions</div>" +
    "<div style=\"color:#dedede;font-size:13px;margin-top:6px;\">admin@biolinkedsolutions.com</div></div>" +
    "<p>Hi" + (row.client ? " " + esc(row.client) : "") + ",</p>" +
    "<p>Here is your quote from BioLinked Solutions" + (row.title ? " for " + esc(row.title) : "") + ".</p>" +
    "<p>Quote " + esc(row.quote_number) + (row.quote_date ? " · " + esc(row.quote_date) : "") + "</p>" +
    "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"border-collapse:collapse;\">" +
    "<tr><th align=\"left\">Item</th><th>Qty</th><th align=\"right\">Amount</th></tr>" + rows +
    "<tr><td colspan=\"2\" style=\"padding-top:10px;\">Subtotal</td><td align=\"right\" style=\"padding-top:10px;\">" + money(t.subtotal) + "</td></tr>" +
    "<tr><td colspan=\"2\">Shipping</td><td align=\"right\">" + money(t.shipping) + "</td></tr>" + credit +
    "<tr><td colspan=\"2\" style=\"padding-top:8px;font-weight:700;\">Total</td><td align=\"right\" style=\"padding-top:8px;font-weight:700;\">" + money(t.total) + "</td></tr></table>" +
    "<p>Venmo or Zelle: " + money(t.total) + "<br>Venmo memo: \"Consulting\". Make private!</p>" +
    "<p>Apple Pay and card include a 3% fee. Total with Apple Pay or card: " + money(t.card) + ".</p>" +
    (row.document_notes ? "<p>" + esc(row.document_notes).replace(/\n/g, "<br>") + "</p>" : "") +
    "<p><a href=\"" + esc(link) + "\" style=\"display:inline-block;background:#161719;color:#fff;text-decoration:none;padding:12px 18px;border-radius:8px;\">Pay now</a></p>" +
    "<p>Thank you,<br>BioLinked Solutions<br>admin@biolinkedsolutions.com</p></div>";
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405, origin);
  let body: any = {};
  try { body = await req.json(); } catch { return json({ error: "bad_json" }, 400, origin); }
  const id = String(body.id || "").trim();
  if (!UUID.test(id)) return json({ error: "invalid_quote" }, 400, origin);

  if (body.action === "get") {
    const row = await loadQuote(id);
    if (!row) return json({ error: "not_found" }, 404, origin);
    const t = totals(row);
    return json({
      id: row.id,
      quote_number: row.quote_number,
      client: row.client,
      contact: row.contact,
      title: row.title,
      quote_date: row.quote_date,
      items: t.lines,
      shipping_cents: t.shipping,
      discount_cents: t.discount,
      discount_label: row.discount_label,
      document_notes: row.document_notes,
      status: row.status,
      subtotal_cents: t.subtotal,
      total_cents: t.total,
      card_cents: t.card,
    }, 200, origin);
  }

  if (body.action === "email") {
    if (!origin || !ALLOWED_ORIGINS.includes(origin)) return json({ error: "invalid_origin" }, 403, origin);
    const email = await ownerEmail(req);
    if (email !== OWNER) return json({ error: "unauthorized" }, 401, origin);
    const to = String(body.to || "").trim();
    if (!EMAIL_RE.test(to)) return json({ error: "invalid_email" }, 400, origin);
    const row = await loadQuote(id);
    if (!row) return json({ error: "not_found" }, 404, origin);
    const key = await resendKey();
    if (!key) return json({ error: "email_not_configured" }, 503, origin);
    const link = "https://biolinkedsolutions.com/quote-builder/?id=" + encodeURIComponent(row.id);
    const testClient = String(row.client || "").trim().toLowerCase();
    const testPrefix = testClient === "test" || testClient.startsWith("test ") || testClient.startsWith("[test]") ? "[TEST] " : "";
    const subject = testPrefix + "Your quote from BioLinked Solutions" + (row.title ? " — " + row.title : "");
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [to], reply_to: OWNER, subject, html: quoteEmailHtml(row, link) }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j?.id) return json({ error: "email_failed" }, 502, origin);
    return json({ ok: true }, 200, origin);
  }

  return json({ error: "unknown_action" }, 400, origin);
});
