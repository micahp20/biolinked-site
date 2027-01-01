// quote-builder — cloud storage, sharing, and email for the quote builder.
// At the owner's request, the builder works without sign-in.
// Direct anonymous access to builder_quotes remains denied by RLS.

const ALLOWED_ORIGINS = [
  "https://biolinkedsolutions.com",
  "https://www.biolinkedsolutions.com",
];
const OWNER = "admin@biolinkedsolutions.com";
const FROM = "BioLinked Solutions <admin@biolinkedsolutions.com>";
const SB = Deno.env.get("SUPABASE_URL") || "";
const SR = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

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

const COLUMNS = "id,quote_number,client,contact,title,quote_date,items,shipping_cents,discount_cents,discount_label,document_notes,status,paid_at,created_at,updated_at";
const MAX_BODY = 64 * 1024;

async function readBody(req: Request): Promise<any> {
  if (Number(req.headers.get("content-length") || 0) > MAX_BODY) throw new Error("too_large");
  if (!req.body) throw new Error("bad_json");
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY) {
      await reader.cancel();
      throw new Error("too_large");
    }
    chunks.push(value);
  }
  const all = new Uint8Array(size);
  let offset = 0;
  for (const c of chunks) { all.set(c, offset); offset += c.byteLength; }
  let body: any;
  try { body = JSON.parse(new TextDecoder().decode(all)); } catch { throw new Error("bad_json"); }
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("bad_json");
  return body;
}

function validateQuote(raw: any) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Invalid quote.");
  const text = (v: unknown, max: number, label: string, required = false) => {
    if (v == null) v = "";
    if (typeof v !== "string") throw new Error(label + " is invalid.");
    const out = v.trim();
    if (out.length > max || (required && !out)) throw new Error(label + " is missing or too long.");
    return out;
  };
  const cents = (v: unknown, max: number, label: string) => {
    if (typeof v !== "number" || !Number.isSafeInteger(v) || v < 0 || v > max) throw new Error(label + " is invalid.");
    return v;
  };
  if (!Array.isArray(raw.items) || raw.items.length < 1 || raw.items.length > 50) throw new Error("A quote must contain between 1 and 50 items.");
  const items = raw.items.map((it: any) => {
    if (!it || typeof it !== "object" || Array.isArray(it)) throw new Error("Invalid quote item.");
    const qty = it.qty;
    const price = it.price;
    if (typeof qty !== "number" || !Number.isFinite(qty) || qty <= 0 || qty > 10000 || Math.abs(qty * 1000 - Math.round(qty * 1000)) > 1e-7) throw new Error("Each quantity must be greater than zero and no more than 10,000.");
    if (typeof price !== "number" || !Number.isFinite(price) || price < 0 || price > 10000) throw new Error("Each unit price must be between $0 and $10,000.");
    return { item: text(it.item, 250, "Item name", true), qty, price: Math.round(price * 100) / 100, notes: text(it.notes, 2000, "Item notes") };
  });
  const date = text(raw.quote_date, 10, "Date");
  if (date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Date is invalid.");
    const d = new Date(date + "T00:00:00Z");
    if (!Number.isFinite(d.getTime()) || d.toISOString().slice(0, 10) !== date) throw new Error("Date is invalid.");
  }
  const out = {
    client: text(raw.client, 200, "Client name", true),
    contact: text(raw.contact, 250, "Contact"),
    title: text(raw.title, 200, "Title"),
    quote_date: date || null,
    items,
    shipping_cents: cents(raw.shipping_cents, 50000, "Shipping"),
    discount_cents: cents(raw.discount_cents, 100000000, "Discount"),
    discount_label: text(raw.discount_label, 200, "Discount label"),
    document_notes: text(raw.document_notes, 3000, "Notes"),
  };
  if (totals(out).total < 0) throw new Error("Discount cannot exceed the subtotal plus shipping.");
  return out;
}

async function takeLimit(kind: "email" | "write" | "read") {
  const r = await fetch(SB + "/rest/v1/rpc/builder_quote_take_limit", {
    method: "POST", headers: dbHeaders(), body: JSON.stringify({ p_kind: kind }),
  });
  if (!r.ok) throw new Error("rate_limit_unavailable");
  return (await r.json()) === true;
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
  try { body = await readBody(req); }
  catch (err) {
    if (err instanceof Error && err.message === "too_large") return json({ error: "too_large", message: "This quote is too large." }, 413, origin);
    return json({ error: "bad_json" }, 400, origin);
  }
  const id = String(body.id || "").trim();
  const action = String(body.action || "");

  try {
    if (["save", "list", "load", "delete", "email"].includes(action)) {
      if (!origin || !ALLOWED_ORIGINS.includes(origin)) return json({ error: "invalid_origin" }, 403, origin);
      if (action !== "email") {
        const kind = action === "save" || action === "delete" ? "write" : "read";
        if (!(await takeLimit(kind))) return json({ error: "rate_limited", message: "Too many requests. Please wait a little and try again." }, 429, origin);
      }
    }

    if (action === "list") {
      const all: any[] = [];
      for (let offset = 0; ; offset += 500) {
        const r = await fetch(SB + "/rest/v1/builder_quotes?deleted_at=is.null&select=id,quote_number,client,title,status,updated_at&order=updated_at.desc,id.asc&limit=500&offset=" + offset, { headers: dbHeaders() });
        if (!r.ok) return json({ error: "list_failed" }, 500, origin);
        const rows = await r.json();
        all.push(...rows);
        if (rows.length < 500) break;
      }
      return json({ quotes: all }, 200, origin);
    }

    if (action === "save") {
      if (id && !UUID.test(id)) return json({ error: "invalid_quote" }, 400, origin);
      let data;
      try { data = validateQuote(body.quote); }
      catch (err) { return json({ error: "invalid_quote", message: err instanceof Error ? err.message : "Invalid quote." }, 400, origin); }
      const url = SB + "/rest/v1/builder_quotes" + (id ? "?id=eq." + encodeURIComponent(id) + "&deleted_at=is.null" : "") ;
      const r = await fetch(url, {
        method: id ? "PATCH" : "POST",
        headers: { ...dbHeaders(), Prefer: "return=representation" },
        body: JSON.stringify(data),
      });
      if (!r.ok) return json({ error: "save_failed", message: "Could not save this quote." }, 500, origin);
      const rows = await r.json();
      if (!rows.length) return json({ error: "not_found", message: "This saved quote no longer exists. Clear the editor to start a new quote." }, 404, origin);
      return json({ quote: rows[0] }, 200, origin);
    }

  if (!UUID.test(id)) return json({ error: "invalid_quote" }, 400, origin);

  if (action === "load") {
    const r = await fetch(SB + "/rest/v1/builder_quotes?id=eq." + encodeURIComponent(id) + "&deleted_at=is.null&select=" + COLUMNS + "&limit=1", { headers: dbHeaders() });
    if (!r.ok) return json({ error: "load_failed" }, 500, origin);
    const rows = await r.json();
    if (!rows.length) return json({ error: "not_found" }, 404, origin);
    return json({ quote: rows[0] }, 200, origin);
  }

  if (action === "delete") {
    const r = await fetch(SB + "/rest/v1/builder_quotes?id=eq." + encodeURIComponent(id), {
      method: "DELETE", headers: { ...dbHeaders(), Prefer: "return=representation" },
    });
    if (!r.ok) return json({ error: "delete_failed" }, 500, origin);
    return json({ ok: true }, 200, origin);
  }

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
    const to = String(body.to || "").trim();
    if (to.length > 254 || !EMAIL_RE.test(to)) return json({ error: "invalid_email" }, 400, origin);
    const row = await loadQuote(id);
    if (!row) return json({ error: "not_found" }, 404, origin);
    const key = await resendKey();
    if (!key) return json({ error: "email_not_configured" }, 503, origin);
    if (!(await takeLimit("email"))) return json({ error: "rate_limited", message: "Email limit reached (20 per hour). Please try again later." }, 429, origin);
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
  } catch {
    return json({ error: "server_error", message: "The request could not be completed. Please try again." }, 500, origin);
  }
});
