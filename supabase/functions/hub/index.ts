// hub — server-side API for the BioLinked Master Hub (/hub/) and client protocol pages (/p/?id=<token>).
// Open-access model matching quote-builder; direct anonymous DB access is denied by RLS.

const ALLOWED_ORIGINS = [
  "https://biolinkedsolutions.com",
  "https://www.biolinkedsolutions.com",
];
const OWNER = "admin@biolinkedsolutions.com";
const FROM = "BioLinked Solutions <admin@biolinkedsolutions.com>";
const SB = Deno.env.get("SUPABASE_URL") || "";
const SR = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const MAX_BODY = 64 * 1024;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
const money = (cents: number) => (cents < 0 ? "-" : "") + "$" + (Math.abs(cents) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function round(n: number) { return Math.floor(n + 0.5 + 1e-8); }

function denverDate(d = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Denver", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d);
  const get = (k: string) => parts.find((p) => p.type === k)!.value;
  return get("year") + "-" + get("month") + "-" + get("day");
}

function displayDate(v: unknown, fallback?: unknown) {
  const str = String(v || "");
  const d = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(str) ? new Date(str + "T12:00:00Z") : new Date(String(v || fallback || new Date().toISOString()));
  if (!Number.isFinite(d.getTime())) return str;
  return d.toLocaleDateString("en-US", { timeZone: "America/Denver", year: "numeric", month: "long", day: "numeric" });
}

function cleanNotes(v: unknown) {
  const text = String(v ?? "");
  const probe = /\bmen clients only\b/i;
  if (!probe.test(text)) return text;
  const out: string[] = [];
  for (const original of text.split("\n")) {
    if (!probe.test(original)) { out.push(original); continue; }
    let line = original.replace(/\(men clients only[.]?\)/gi, "").replace(/\[men clients only[.]?\]/gi, "");
    line = line.replace(/\bmen clients only\b[.]?/gi, "");
    const trimChars = " \t·|;,–—-";
    line = line.trim();
    while (line && trimChars.includes(line[0])) line = line.slice(1).trim();
    while (line && trimChars.includes(line[line.length - 1])) line = line.slice(0, -1).trim();
    if (line) out.push(line);
  }
  return out.join("\n").trim();
}

type Item = { item?: string; name?: string; qty?: number; price?: number; notes?: string; section_id?: string; section_name?: string; section_type?: string };

function sectionFields(it: Item) {
  if (!it.section_id) return {};
  return { section_id: String(it.section_id), section_name: String(it.section_name || ""), section_type: it.section_type === "addons" ? "addons" : "cycle" };
}

function totals(row: any) {
  const items: Item[] = Array.isArray(row.items) ? row.items : [];
  let subtotal = 0;
  const lines = items.map((it) => {
    const qty = Number(it.qty || 0);
    const price = Math.round(Number(it.price || 0) * 100);
    const line = round(qty * price);
    subtotal += line;
    return { item: String(it.item || it.name || ""), qty, price: price / 100, line_cents: line, notes: cleanNotes(it.notes), ...sectionFields(it) };
  });
  const shipping = Number(row.shipping_cents || 0);
  const discount = Number(row.discount_cents || 0);
  const total = subtotal + shipping - discount;
  const fee = round(Math.max(0, total) * 3 / 100);
  return { lines, subtotal, shipping, discount, total, fee, card: total + fee };
}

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
    if (size > MAX_BODY) { await reader.cancel(); throw new Error("too_large"); }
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

function textField(v: unknown, max: number, label: string, required = false) {
  if (v == null) v = "";
  if (typeof v !== "string") throw new Error(label + " is invalid.");
  const out = v.trim();
  if (out.length > max || (required && !out)) throw new Error(label + " is missing or too long.");
  return out;
}

function centsField(v: unknown, max: number, label: string) {
  if (typeof v !== "number" || !Number.isSafeInteger(v) || v < 0 || v > max) throw new Error(label + " is invalid.");
  return v;
}

function slugify(name: string) {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "client";
  return base + "-" + crypto.randomUUID().slice(0, 6);
}

function validateSchedule(raw: unknown) {
  if (raw == null) return [];
  if (!Array.isArray(raw) || raw.length > 60) throw new Error("Schedule must contain 60 or fewer compounds.");
  return raw.map((entry: any) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) throw new Error("Invalid schedule entry.");
    return {
      id: textField(entry.id, 80, "Schedule ID") || crypto.randomUUID(),
      compound: textField(entry.compound, 200, "Compound", true),
      vial: textField(entry.vial, 80, "Vial"),
      recon: textField(entry.recon, 80, "Reconstitution"),
      dose: textField(entry.dose, 120, "Dose"),
      draw: textField(entry.draw, 80, "Draw"),
      timing: textField(entry.timing, 160, "Timing"),
      days: textField(entry.days, 120, "Days"),
      notes: cleanNotes(textField(entry.notes, 1000, "Schedule notes")),
      section_name: textField(entry.section_name, 120, "Section"),
    };
  });
}

function validateOrder(raw: any) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Invalid order.");
  if (!Array.isArray(raw.items) || raw.items.length < 1 || raw.items.length > 50) throw new Error("An order must contain between 1 and 50 items.");
  const items = raw.items.map((it: any) => {
    if (!it || typeof it !== "object" || Array.isArray(it)) throw new Error("Invalid order item.");
    const qty = it.qty;
    const price = it.price;
    if (typeof qty !== "number" || !Number.isFinite(qty) || qty <= 0 || qty > 10000 || Math.abs(qty * 1000 - Math.round(qty * 1000)) > 1e-7) {
      throw new Error("Each quantity must be greater than zero and no more than 10,000.");
    }
    if (typeof price !== "number" || !Number.isFinite(price) || price < 0 || price > 10000) {
      throw new Error("Each unit price must be between $0 and $10,000.");
    }
    const sectionId = textField(it.section_id, 100, "Section ID");
    const sectionName = textField(it.section_name, 120, "Section name");
    const section = sectionId ? { section_id: sectionId, section_name: sectionName, section_type: it.section_type === "addons" ? "addons" : "cycle" } : {};
    return { item: textField(it.item, 250, "Item name", true), qty, price: Math.round(price * 100) / 100, notes: cleanNotes(textField(it.notes, 2000, "Item notes")), ...section };
  });
  const date = textField(raw.order_date, 10, "Date");
  if (date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Date is invalid.");
    const d = new Date(date + "T00:00:00Z");
    if (!Number.isFinite(d.getTime()) || d.toISOString().slice(0, 10) !== date) throw new Error("Date is invalid.");
  }
  const out = {
    title: textField(raw.title, 200, "Title"),
    order_date: date || denverDate(),
    items,
    shipping_cents: centsField(raw.shipping_cents ?? 999, 50000, "Shipping"),
    discount_cents: centsField(raw.discount_cents ?? 0, 100000000, "Discount"),
    discount_label: textField(raw.discount_label, 200, "Discount label"),
    document_notes: cleanNotes(textField(raw.document_notes, 3000, "Notes")),
  };
  if (totals(out).total < 0) throw new Error("Discount cannot exceed subtotal plus shipping.");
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

function hydrateOrder(row: any) {
  const t = totals(row);
  return {
    id: row.id,
    client_id: row.client_id,
    order_number: row.order_number,
    quote_number: row.quote_number,
    title: row.title || ("Order " + row.order_number),
    order_date: row.order_date,
    items: t.lines,
    shipping_cents: t.shipping,
    discount_cents: t.discount,
    discount_label: row.discount_label || "",
    document_notes: cleanNotes(row.document_notes),
    status: row.status === "paid" ? "paid" : "unpaid",
    paid_at: row.paid_at || null,
    paid_method: row.paid_method || null,
    emailed_to: row.emailed_to || null,
    emailed_at: row.emailed_at || null,
    subtotal_cents: t.subtotal,
    total_cents: t.total,
    card_cents: t.card,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function pageEmailHtml(clientName: string, link: string, latestOrder: any | null) {
  let orderBlock = "";
  if (latestOrder) {
    const t = totals(latestOrder);
    orderBlock = '<p><strong>' + esc(latestOrder.title || ("Order " + latestOrder.order_number)) + '</strong> (' + esc(latestOrder.quote_number || "") + ') · ' + esc(displayDate(latestOrder.order_date, latestOrder.created_at)) + '<br>' +
      'Venmo or Zelle: ' + money(t.total) + ' · Apple Pay or card (+3%): ' + money(t.card) + '</p>';
  }
  return '<div style="font-family:Arial,Helvetica,sans-serif;color:#1c1d1f;max-width:640px;">' +
    '<div style="background:#161719;color:#fff;padding:20px 22px;border-bottom:4px solid #c6a55b;">' +
    '<div style="font-family:Georgia,serif;font-size:26px;">BioLinked Solutions</div>' +
    '<div style="color:#dedede;font-size:13px;margin-top:6px;">admin@biolinkedsolutions.com</div></div>' +
    '<p>Hi' + (clientName ? " " + esc(clientName) : "") + ',</p>' +
    '<p>Your BioLinked Solutions protocol page is ready. You can view your dosing schedule, order details, and payment options anytime at your private link below.</p>' +
    orderBlock +
    '<p><a href="' + esc(link) + '" style="display:inline-block;background:#161719;color:#fff;text-decoration:none;padding:12px 18px;border-radius:8px;">Open your protocol page</a></p>' +
    '<p>Venmo memo: "Consulting". Make private!<br>Zelle: 720-938-0698</p>' +
    '<p>Thank you,<br>BioLinked Solutions<br>admin@biolinkedsolutions.com</p></div>';
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405, origin);

  let body: any = {};
  try { body = await readBody(req); }
  catch (err) {
    if (err instanceof Error && err.message === "too_large") return json({ error: "too_large", message: "Request is too large." }, 413, origin);
    return json({ error: "bad_json" }, 400, origin);
  }
  const action = String(body.action || "");

  try {
    if (action !== "public_page") {
      if (!origin || !ALLOWED_ORIGINS.includes(origin)) return json({ error: "invalid_origin" }, 403, origin);
      if (action !== "email_page") {
        const isWrite = ["create_client", "update_client", "delete_client", "save_order", "mark_paid", "delete_order"].includes(action);
        if (!(await takeLimit(isWrite ? "write" : "read"))) {
          return json({ error: "rate_limited", message: "Too many requests. Please wait a little and try again." }, 429, origin);
        }
      }
    }

    if (action === "list_clients") {
      const [cr, or] = await Promise.all([
        fetch(SB + "/rest/v1/hub_clients?deleted_at=is.null&select=id,token,slug,name,email,phone,created_at,updated_at&order=updated_at.desc,id.asc&limit=1000", { headers: dbHeaders() }),
        fetch(SB + "/rest/v1/hub_orders?deleted_at=is.null&select=id,client_id,order_number,quote_number,order_date,items,shipping_cents,discount_cents,status,paid_at,created_at&order=order_number.desc,created_at.desc&limit=5000", { headers: dbHeaders() }),
      ]);
      if (!cr.ok || !or.ok) return json({ error: "list_failed" }, 500, origin);
      const clients = await cr.json();
      const orders = await or.json();
      const byClient = new Map<string, any[]>();
      for (const o of orders) {
        if (!byClient.has(o.client_id)) byClient.set(o.client_id, []);
        byClient.get(o.client_id)!.push(o);
      }
      const summary = clients.map((c: any) => {
        const list = byClient.get(c.id) || [];
        let openCents = 0;
        let paidCount = 0;
        let unpaidCount = 0;
        let lastDate = "";
        for (const o of list) {
          if (!lastDate || String(o.order_date || "") > lastDate) lastDate = String(o.order_date || "");
          if (o.status === "paid") paidCount++;
          else {
            unpaidCount++;
            openCents += totals(o).total;
          }
        }
        const paidStatus = !list.length ? "No orders" : unpaidCount === 0 ? "Paid" : paidCount === 0 ? "Unpaid" : "Partial";
        return {
          ...c,
          last_order_date: lastDate || null,
          open_balance_cents: openCents,
          order_count: list.length,
          paid_count: paidCount,
          unpaid_count: unpaidCount,
          paid_status: paidStatus,
        };
      });
      return json({ clients: summary }, 200, origin);
    }

    if (action === "get_client") {
      const id = String(body.id || "").trim();
      if (!UUID.test(id)) return json({ error: "invalid_client" }, 400, origin);
      const [cr, or] = await Promise.all([
        fetch(SB + "/rest/v1/hub_clients?id=eq." + encodeURIComponent(id) + "&deleted_at=is.null&select=id,token,slug,name,email,phone,notes,schedule,created_at,updated_at&limit=1", { headers: dbHeaders() }),
        fetch(SB + "/rest/v1/hub_orders?client_id=eq." + encodeURIComponent(id) + "&deleted_at=is.null&select=*&order=order_number.desc,created_at.desc", { headers: dbHeaders() }),
      ]);
      if (!cr.ok || !or.ok) return json({ error: "load_failed" }, 500, origin);
      const crows = await cr.json();
      if (!crows.length) return json({ error: "not_found" }, 404, origin);
      const orows = await or.json();
      const client = crows[0];
      client.notes = cleanNotes(client.notes);
      client.schedule = Array.isArray(client.schedule) ? client.schedule.map((s: any) => ({ ...s, notes: cleanNotes(s.notes) })) : [];
      return json({ client, orders: orows.map(hydrateOrder) }, 200, origin);
    }

    if (action === "public_page") {
      const token = String(body.token || "").trim();
      if (!UUID.test(token)) return json({ error: "invalid_link" }, 400, origin);
      const cr = await fetch(SB + "/rest/v1/hub_clients?token=eq." + encodeURIComponent(token) + "&deleted_at=is.null&select=id,token,name,notes,schedule&limit=1", { headers: dbHeaders() });
      if (!cr.ok) return json({ error: "load_failed" }, 500, origin);
      const crows = await cr.json();
      if (!crows.length) return json({ error: "not_found" }, 404, origin);
      const client = crows[0];
      const or = await fetch(SB + "/rest/v1/hub_orders?client_id=eq." + encodeURIComponent(client.id) + "&deleted_at=is.null&select=*&order=order_number.desc,created_at.desc", { headers: dbHeaders() });
      if (!or.ok) return json({ error: "load_failed" }, 500, origin);
      const orows = await or.json();
      return json({
        client: {
          name: client.name,
          notes: cleanNotes(client.notes),
          schedule: Array.isArray(client.schedule) ? client.schedule.map((s: any) => ({ ...s, notes: cleanNotes(s.notes) })) : [],
        },
        orders: orows.map(hydrateOrder),
      }, 200, origin);
    }

    if (action === "create_client") {
      const raw = body.client || {};
      let name: string, email: string, phone: string, notes: string, schedule: any[];
      try {
        name = textField(raw.name, 200, "Client name", true);
        email = textField(raw.email, 250, "Email");
        phone = textField(raw.phone, 60, "Phone");
        notes = cleanNotes(textField(raw.notes, 3000, "Protocol notes"));
        schedule = validateSchedule(raw.schedule);
      } catch (err) {
        return json({ error: "invalid_client", message: err instanceof Error ? err.message : "Invalid client." }, 400, origin);
      }
      let firstOrder: any = null;
      if (body.order && Array.isArray(body.order.items) && body.order.items.length > 0) {
        try { firstOrder = validateOrder(body.order); }
        catch (err) { return json({ error: "invalid_order", message: err instanceof Error ? err.message : "Invalid order." }, 400, origin); }
      }
      const slug = slugify(name);
      const cr = await fetch(SB + "/rest/v1/hub_clients", {
        method: "POST",
        headers: { ...dbHeaders(), Prefer: "return=representation" },
        body: JSON.stringify({ slug, name, email, phone, notes, schedule }),
      });
      if (!cr.ok) return json({ error: "create_failed", message: "Could not create client." }, 500, origin);
      const client = (await cr.json())[0];
      let order = null;
      if (firstOrder) {
        const or = await fetch(SB + "/rest/v1/hub_orders", {
          method: "POST",
          headers: { ...dbHeaders(), Prefer: "return=representation" },
          body: JSON.stringify({
            ...firstOrder,
            client_id: client.id,
            order_number: 1,
            title: firstOrder.title || "Order 1",
            status: "unpaid",
          }),
        });
        if (!or.ok) return json({ error: "order_create_failed", message: "Client created, but Order 1 could not be saved." }, 500, origin);
        order = hydrateOrder((await or.json())[0]);
      }
      return json({ client, order }, 200, origin);
    }

    if (action === "update_client") {
      const id = String(body.id || "").trim();
      if (!UUID.test(id)) return json({ error: "invalid_client" }, 400, origin);
      const raw = body.client || {};
      let patch: any;
      try {
        patch = {
          name: textField(raw.name, 200, "Client name", true),
          email: textField(raw.email, 250, "Email"),
          phone: textField(raw.phone, 60, "Phone"),
          notes: cleanNotes(textField(raw.notes, 3000, "Protocol notes")),
          schedule: validateSchedule(raw.schedule),
          updated_at: new Date().toISOString(),
        };
      } catch (err) {
        return json({ error: "invalid_client", message: err instanceof Error ? err.message : "Invalid client." }, 400, origin);
      }
      const r = await fetch(SB + "/rest/v1/hub_clients?id=eq." + encodeURIComponent(id) + "&deleted_at=is.null", {
        method: "PATCH",
        headers: { ...dbHeaders(), Prefer: "return=representation" },
        body: JSON.stringify(patch),
      });
      if (!r.ok) return json({ error: "update_failed" }, 500, origin);
      const rows = await r.json();
      if (!rows.length) return json({ error: "not_found" }, 404, origin);
      return json({ client: rows[0] }, 200, origin);
    }

    if (action === "delete_client") {
      const id = String(body.id || "").trim();
      if (!UUID.test(id)) return json({ error: "invalid_client" }, 400, origin);
      const r = await fetch(SB + "/rest/v1/hub_clients?id=eq." + encodeURIComponent(id), {
        method: "DELETE", headers: { ...dbHeaders(), Prefer: "return=representation" },
      });
      if (!r.ok) return json({ error: "delete_failed" }, 500, origin);
      return json({ ok: true }, 200, origin);
    }

    if (action === "save_order") {
      const clientId = String(body.client_id || "").trim();
      const orderId = String(body.order_id || "").trim();
      if (!UUID.test(clientId)) return json({ error: "invalid_client" }, 400, origin);
      if (orderId && !UUID.test(orderId)) return json({ error: "invalid_order" }, 400, origin);
      let data: any;
      try { data = validateOrder(body.order); }
      catch (err) { return json({ error: "invalid_order", message: err instanceof Error ? err.message : "Invalid order." }, 400, origin); }

      if (orderId) {
        const r = await fetch(SB + "/rest/v1/hub_orders?id=eq." + encodeURIComponent(orderId) + "&client_id=eq." + encodeURIComponent(clientId) + "&deleted_at=is.null", {
          method: "PATCH",
          headers: { ...dbHeaders(), Prefer: "return=representation" },
          body: JSON.stringify(data),
        });
        if (!r.ok) return json({ error: "save_failed" }, 500, origin);
        const rows = await r.json();
        if (!rows.length) return json({ error: "not_found" }, 404, origin);
        await fetch(SB + "/rest/v1/hub_clients?id=eq." + encodeURIComponent(clientId), {
          method: "PATCH", headers: dbHeaders(), body: JSON.stringify({ updated_at: new Date().toISOString() }),
        }).catch(() => null);
        return json({ order: hydrateOrder(rows[0]) }, 200, origin);
      }

      // Compute next order_number for this client
      const nr = await fetch(SB + "/rest/v1/hub_orders?client_id=eq." + encodeURIComponent(clientId) + "&select=order_number&order=order_number.desc&limit=1", { headers: dbHeaders() });
      const prev = nr.ok ? await nr.json() : [];
      const nextNum = prev.length ? Number(prev[0].order_number || 0) + 1 : 1;
      const r = await fetch(SB + "/rest/v1/hub_orders", {
        method: "POST",
        headers: { ...dbHeaders(), Prefer: "return=representation" },
        body: JSON.stringify({
          ...data,
          client_id: clientId,
          order_number: nextNum,
          title: data.title || ("Order " + nextNum),
          status: "unpaid",
        }),
      });
      if (!r.ok) return json({ error: "save_failed" }, 500, origin);
      const rows = await r.json();
      await fetch(SB + "/rest/v1/hub_clients?id=eq." + encodeURIComponent(clientId), {
        method: "PATCH", headers: dbHeaders(), body: JSON.stringify({ updated_at: new Date().toISOString() }),
      }).catch(() => null);
      return json({ order: hydrateOrder(rows[0]) }, 200, origin);
    }

    if (action === "mark_paid") {
      const orderId = String(body.order_id || "").trim();
      if (!UUID.test(orderId)) return json({ error: "invalid_order" }, 400, origin);
      const paid = body.paid !== false;
      const method = textField(body.method, 60, "Payment method") || "Venmo";
      if (paid && !["Venmo", "Zelle", "Card / Apple Pay", "Other"].includes(method)) {
        return json({ error: "invalid_method", message: "Choose Venmo or Zelle." }, 400, origin);
      }
      const patch = paid
        ? { status: "paid", paid_at: new Date().toISOString(), paid_method: method }
        : { status: "unpaid", paid_at: null, paid_method: null };
      const r = await fetch(SB + "/rest/v1/hub_orders?id=eq." + encodeURIComponent(orderId) + "&deleted_at=is.null", {
        method: "PATCH",
        headers: { ...dbHeaders(), Prefer: "return=representation" },
        body: JSON.stringify(patch),
      });
      if (!r.ok) return json({ error: "update_failed" }, 500, origin);
      const rows = await r.json();
      if (!rows.length) return json({ error: "not_found" }, 404, origin);
      await fetch(SB + "/rest/v1/hub_clients?id=eq." + encodeURIComponent(rows[0].client_id), {
        method: "PATCH", headers: dbHeaders(), body: JSON.stringify({ updated_at: new Date().toISOString() }),
      }).catch(() => null);
      return json({ order: hydrateOrder(rows[0]) }, 200, origin);
    }

    if (action === "delete_order") {
      const orderId = String(body.order_id || "").trim();
      if (!UUID.test(orderId)) return json({ error: "invalid_order" }, 400, origin);
      const r = await fetch(SB + "/rest/v1/hub_orders?id=eq." + encodeURIComponent(orderId), {
        method: "DELETE", headers: { ...dbHeaders(), Prefer: "return=representation" },
      });
      if (!r.ok) return json({ error: "delete_failed" }, 500, origin);
      return json({ ok: true }, 200, origin);
    }

    if (action === "email_page") {
      const clientId = String(body.client_id || "").trim();
      const to = String(body.to || "").trim();
      if (!UUID.test(clientId)) return json({ error: "invalid_client" }, 400, origin);
      if (to.length > 254 || !EMAIL_RE.test(to)) return json({ error: "invalid_email", message: "Enter a valid email." }, 400, origin);
      const cr = await fetch(SB + "/rest/v1/hub_clients?id=eq." + encodeURIComponent(clientId) + "&deleted_at=is.null&select=id,token,name&limit=1", { headers: dbHeaders() });
      const crows = cr.ok ? await cr.json() : [];
      if (!crows.length) return json({ error: "not_found" }, 404, origin);
      const client = crows[0];
      const or = await fetch(SB + "/rest/v1/hub_orders?client_id=eq." + encodeURIComponent(clientId) + "&deleted_at=is.null&select=*&order=order_number.desc&limit=1", { headers: dbHeaders() });
      const orows = or.ok ? await or.json() : [];
      const key = await resendKey();
      if (!key) return json({ error: "email_not_configured" }, 503, origin);
      if (!(await takeLimit("email"))) return json({ error: "rate_limited", message: "Email limit reached (20 per hour)." }, 429, origin);
      const link = "https://biolinkedsolutions.com/p/?id=" + encodeURIComponent(client.token);
      const lc = String(client.name || "").trim().toLowerCase();
      const testPrefix = lc === "test" || lc.startsWith("test ") || lc.startsWith("[test]") ? "[TEST] " : "";
      const subject = testPrefix + "Your BioLinked Solutions protocol page";
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
        body: JSON.stringify({ from: FROM, to: [to], reply_to: OWNER, subject, html: pageEmailHtml(client.name, link, orows[0] || null) }),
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
