// hub — server-side API for the BioLinked Master Hub (/hub/) and client protocol pages (/p/?id=<token>).
// Open-access model matching quote-builder; direct anonymous DB access is denied by RLS.

const ALLOWED_ORIGINS = [
  "https://biolinkedsolutions.com",
  "https://www.biolinkedsolutions.com",
];
const FORBIDDEN_LEGACY = new Set(["vbernal-quintana", "rterry", "cpauldino"]);
const OWNER = "admin@biolinkedsolutions.com";
const FROM = "BioLinked Solutions <admin@biolinkedsolutions.com>";
const SB = Deno.env.get("SUPABASE_URL") || "";
const SR = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const MAX_BODY = 64 * 1024;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG_RE = /^[a-z0-9-]+$/i;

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
    pl_synced: !!row.pl_synced,
    pl_synced_at: row.pl_synced_at || null,
    is_legacy_import: !!row.is_legacy_import,
    subtotal_cents: t.subtotal,
    total_cents: t.total,
    card_cents: t.card,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

/* ==================== P/L + INVENTORY SYNC ==================== */
function normKey(s: string) {
  return String(s || "")
    .toLowerCase()
    .replace(/bacteriostatic\s+water/g, "bac water")
    .replace(/klow\s+blend/g, "klow")
    .replace(/artvigil\s*\(armodafinil\)/g, "armodafinil")
    .replace(/trt\s+cypionate/g, "testosterone cypionate")
    .replace(/\b(vials?|bottles?|tablets?|tabs?|kits?|packs?)\b/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/(\d)\s+(mg|mcg|iu|ml)\b/g, "$1$2")
    .trim();
}

function matchProduct(itemName: string, products: any[]) {
  const target = normKey(itemName);
  if (!target) return null;
  for (const p of products) {
    if (normKey(p.name) === target) return p;
  }
  const tokens = target.split(" ").filter(Boolean);
  const strength = tokens.find((t) => /^\d+(?:\.\d+)?(?:mg|mcg|iu|ml)$/.test(t));
  let best: any = null;
  let bestScore = 0;
  for (const p of products) {
    const pn = normKey(p.name);
    if (!pn) continue;
    const pt = pn.split(" ").filter(Boolean);
    const pStrength = pt.find((t) => /^\d+(?:\.\d+)?(?:mg|mcg|iu|ml)$/.test(t));
    if (strength && pStrength && strength !== pStrength) continue;
    let overlap = 0;
    for (const tk of tokens) {
      if (pt.includes(tk)) overlap++;
    }
    const score = overlap / Math.max(tokens.length, pt.length);
    if (overlap >= 2 && score > bestScore) {
      bestScore = score;
      best = p;
    } else if (tokens.length === 1 && pt[0] === tokens[0] && score > bestScore) {
      bestScore = score;
      best = p;
    }
  }
  return bestScore >= 0.5 ? best : null;
}

function invStatus(vials: number) {
  if (vials <= 0) return "out";
  if (vials <= 3) return "low";
  return "in-stock";
}

async function syncOrderToPlAndInventory(order: any, clientName: string, method: string) {
  if (order.pl_synced) return { skipped: true };
  // Atomically claim sync so concurrent mark_paid / confirm calls cannot double-sync.
  const claim = await fetch(SB + "/rest/v1/hub_orders?id=eq." + encodeURIComponent(order.id) + "&pl_synced=eq.false", {
    method: "PATCH",
    headers: { ...dbHeaders(), Prefer: "return=representation" },
    body: JSON.stringify({ pl_synced: true, pl_synced_at: new Date().toISOString() }),
  });
  if (!claim.ok) return { skipped: true, error: "claim_failed" };
  const claimed = await claim.json();
  if (!Array.isArray(claimed) || !claimed.length) return { skipped: true };

  const [pr, ir] = await Promise.all([
    fetch(SB + "/rest/v1/pl_products?select=id,name,cost,sale,inventory_id&limit=500", { headers: dbHeaders() }),
    fetch(SB + "/rest/v1/inventory?select=id,name,vials,status&limit=500", { headers: dbHeaders() }),
  ]);
  const products: any[] = pr.ok ? await pr.json() : [];
  const inventory: any[] = ir.ok ? await ir.json() : [];
  const invById = new Map<number, any>(inventory.map((x) => [Number(x.id), x]));

  const t = totals(order);
  const saleDate = order.order_date || denverDate();
  const orderTag = "HUB-" + (order.quote_number || order.id.slice(0, 8));
  const baseNote = clientName + " · " + (order.title || ("Order " + order.order_number)) + " (" + method + ", base amount) · " + orderTag;

  const salesPayload: any[] = [];
  const pullMap = new Map<number, { qty: number; name: string }>();
  const unmapped: string[] = [];

  for (const line of t.lines) {
    const qty = Math.max(1, Math.round(Number(line.qty || 1)));
    const prod = matchProduct(line.item, products);
    if (!prod) unmapped.push(line.item);
    salesPayload.push({
      product_id: prod ? prod.id : null,
      date: saleDate,
      qty,
      price: line.price,
      customer: clientName,
      note: baseNote + " · " + line.item,
    });
    let invRow = prod?.inventory_id ? invById.get(Number(prod.inventory_id)) : null;
    if (!invRow) invRow = matchProduct(line.item, inventory);
    if (invRow && qty > 0) {
      const id = Number(invRow.id);
      const prev = pullMap.get(id);
      pullMap.set(id, { qty: (prev ? prev.qty : 0) + qty, name: invRow.name });
    }
  }

  if (t.shipping > 0) {
    const shipProd = products.find((p) => Number(p.id) === 85 || /shipping/i.test(String(p.name || "")));
    salesPayload.push({
      product_id: shipProd ? shipProd.id : 85,
      date: saleDate,
      qty: 1,
      price: t.shipping / 100,
      customer: clientName,
      note: baseNote + " · Shipping",
    });
  }

  if (t.discount > 0) {
    salesPayload.push({
      product_id: null,
      date: saleDate,
      qty: 1,
      price: -(t.discount / 100),
      customer: clientName,
      note: baseNote + " · " + (order.discount_label || "Discount"),
    });
  }

  const saleIds: number[] = [];
  if (salesPayload.length) {
    const sr = await fetch(SB + "/rest/v1/pl_sales", {
      method: "POST",
      headers: { ...dbHeaders(), Prefer: "return=representation" },
      body: JSON.stringify(salesPayload),
    });
    if (sr.ok) {
      const inserted = await sr.json();
      for (const row of inserted) if (row?.id != null) saleIds.push(Number(row.id));
    }
  }

  const inventoryPulls: { id: number; qty: number; name: string }[] = [];
  for (const [invId, info] of pullMap.entries()) {
    const cur = invById.get(invId);
    const curVials = Number(cur?.vials ?? 0);
    const nextVials = Math.max(0, curVials - info.qty);
    const ur = await fetch(SB + "/rest/v1/inventory?id=eq." + invId, {
      method: "PATCH",
      headers: dbHeaders(),
      body: JSON.stringify({ vials: nextVials, status: invStatus(nextVials) }),
    });
    if (ur.ok) inventoryPulls.push({ id: invId, qty: info.qty, name: info.name });
  }

  const log = { sale_ids: saleIds, inventory_pulls: inventoryPulls, unmapped };
  await fetch(SB + "/rest/v1/hub_orders?id=eq." + encodeURIComponent(order.id), {
    method: "PATCH",
    headers: dbHeaders(),
    body: JSON.stringify({ pl_sync_log: log }),
  }).catch(() => null);
  return { synced: true, ...log };
}

async function reverseOrderPlAndInventory(order: any) {
  const log = order.pl_sync_log;
  if (!order.pl_synced || !log || log.legacy_skip) return { reversed: false };
  const saleIds: number[] = Array.isArray(log.sale_ids) ? log.sale_ids.map(Number).filter(Number.isFinite) : [];
  if (saleIds.length) {
    await fetch(SB + "/rest/v1/pl_sales?id=in.(" + saleIds.join(",") + ")", {
      method: "DELETE",
      headers: dbHeaders(),
    }).catch(() => null);
  }
  const pulls: { id: number; qty: number }[] = Array.isArray(log.inventory_pulls) ? log.inventory_pulls : [];
  for (const pull of pulls) {
    const invId = Number(pull.id);
    const qty = Number(pull.qty || 0);
    if (!Number.isFinite(invId) || qty <= 0) continue;
    const gr = await fetch(SB + "/rest/v1/inventory?id=eq." + invId + "&select=id,vials&limit=1", { headers: dbHeaders() });
    if (!gr.ok) continue;
    const rows = await gr.json();
    if (!rows.length) continue;
    const nextVials = Math.max(0, Number(rows[0].vials || 0) + qty);
    await fetch(SB + "/rest/v1/inventory?id=eq." + invId, {
      method: "PATCH",
      headers: dbHeaders(),
      body: JSON.stringify({ vials: nextVials, status: invStatus(nextVials) }),
    }).catch(() => null);
  }
  return { reversed: true, sale_ids: saleIds, inventory_restored: pulls.length };
}

/* ==================== LEGACY PAGE PARSER ==================== */
function decodeHtmlEntities(s: string) {
  return String(s || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&middot;/g, "·")
    .replace(/&ndash;/g, "–")
    .replace(/&mdash;/g, "—")
    .replace(/&nbsp;/g, " ")
    .trim();
}

function extractJsVar(html: string, name: string): any {
  const markers = ["var " + name + "=", "var " + name + " ="];
  let i = -1;
  let mLen = 0;
  for (const m of markers) {
    i = html.indexOf(m);
    if (i >= 0) { mLen = m.length; break; }
  }
  if (i < 0) return null;
  let k = i + mLen;
  while (k < html.length && /\s/.test(html[k])) k++;
  let depth = 0;
  let quote: string | null = null;
  let escaped = false;
  const start = k;
  while (k < html.length) {
    const ch = html[k];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === quote) quote = null;
    } else {
      if (ch === '"' || ch === "'" || ch === "`") quote = ch;
      else if (ch === "[" || ch === "{" || ch === "(") depth++;
      else if (ch === "]" || ch === "}" || ch === ")") depth--;
      else if (ch === ";" && depth === 0) break;
    }
    k++;
  }
  const raw = html.slice(start, k).trim();
  try { return JSON.parse(raw); } catch { return null; }
}

function parseLegacyItem(rawName: string, amtDollars: number, sectionId: string, sectionName: string) {
  const amtCents = round(Number(amtDollars || 0) * 100);
  const label = decodeHtmlEntities(rawName || "Item");
  const baseSection = { section_id: sectionId, section_name: sectionName, section_type: "cycle" as const };

  // Pattern A: "NAD+ 1000 mg × 2 vials @ $75" or "Retatrutide 20 mg × 1 vial"
  const mA = label.match(/^(.+?)\s*[×x]\s*(\d+(?:\.\d+)?)\s*(?:vials?|bottles?|tablets?|tabs?|kits?|packs?)?(?:\s*@\s*\$?(\d+(?:\.\d+)?))?$/i);
  if (mA) {
    const item = mA[1].trim();
    const qty = Number(mA[2]);
    if (item && qty > 0) {
      const unitFromAt = mA[3] ? Number(mA[3]) : null;
      if (unitFromAt != null && round(qty * Math.round(unitFromAt * 100)) === amtCents) {
        return { item, qty, price: Math.round(unitFromAt * 100) / 100, notes: "", ...baseSection };
      }
      const calcUnit = Math.round((amtCents / qty)) / 100;
      if (round(qty * Math.round(calcUnit * 100)) === amtCents) {
        return { item, qty, price: calcUnit, notes: "", ...baseSection };
      }
    }
  }
  // Pattern B: "2× Retatrutide · 30 mg"
  const mB = label.match(/^(\d+(?:\.\d+)?)\s*[×x]\s*(.+)$/);
  if (mB) {
    const qty = Number(mB[1]);
    const item = mB[2].trim();
    if (item && qty > 0) {
      const calcUnit = Math.round((amtCents / qty)) / 100;
      if (round(qty * Math.round(calcUnit * 100)) === amtCents) {
        return { item, qty, price: calcUnit, notes: "", ...baseSection };
      }
    }
  }
  return { item: label, qty: 1, price: amtCents / 100, notes: "", ...baseSection };
}

function parseLegacyPage(html: string, slug: string) {
  let name = "";
  const wn = html.match(/<div class="wn">([^<]+)<\/div>/i);
  if (wn) name = decodeHtmlEntities(wn[1]);
  if (!name) {
    const h1 = html.match(/<h1[^>]*class="lx-title"[^>]*>Welcome back,\s*([^<]+)<\/h1>/i);
    if (h1) name = decodeHtmlEntities(h1[1].replace(/\.$/, ""));
  }
  if (!name) {
    const title = html.match(/<title>([^<]+)<\/title>/i);
    if (title) name = decodeHtmlEntities(title[1].split("·")[0]);
  }
  if (!name) name = slug;

  const allList: any[] = extractJsVar(html, "ALL") || extractJsVar(html, "CMP") || [];
  const schedule = (Array.isArray(allList) ? allList : []).map((c: any) => {
    const parts = String(c?.n || "").split("·").map((s: string) => s.trim());
    const compound = parts[0] || String(c?.n || "Compound");
    const vial = parts.slice(1).join(" · ");
    const cText = String(c?.c || "").trim();
    const bText = c?.b === "BOTH" ? "AM + PM" : String(c?.b || "").trim();
    const timing = cText && bText && !new RegExp("\\b" + bText.replace(/[+*?]/g, "") + "\\b", "i").test(cText)
      ? cText + ", " + bText
      : (cText || bText);
    const section = (Array.isArray(c?.cy) && c.cy.length ? String(c.cy[0]) : String(c?.tag || "").split("·")[0].trim()) || "Active";
    const site = String(c?.site || "").trim();
    const notes = site && !/^subq$/i.test(site) ? site : "";
    return {
      id: crypto.randomUUID(),
      compound,
      vial,
      recon: String(c?.rec || "").trim(),
      dose: String(c?.d || "").trim(),
      draw: String(c?.u || "").trim(),
      timing,
      days: "",
      notes,
      section_name: section,
    };
  });

  const invList: any[] = extractJsVar(html, "INV") || [];
  const orders = (Array.isArray(invList) ? invList : []).map((o: any, idx: number) => {
    const rawLabel = decodeHtmlEntities(String(o?.label || ("Order " + (idx + 1))));
    const sectionId = "legacy-" + (idx + 1);
    const sectionName = rawLabel;
    const rawItems: any[] = Array.isArray(o?.items) ? o.items : [];
    const items = rawItems.map((it: any) => {
      const parsed = parseLegacyItem(String(it?.n || "Item"), Number(it?.amt || 0), sectionId, sectionName);
      if (it?.sub) parsed.notes = decodeHtmlEntities(String(it.sub));
      return parsed;
    });
    if (!items.length) {
      items.push({ item: rawLabel, qty: 1, price: Number(o?.total || 0), notes: "", section_id: sectionId, section_name: sectionName, section_type: "cycle" as const });
    }
    const sumCents = items.reduce((s, r) => s + round(r.qty * Math.round(r.price * 100)), 0);
    const targetCents = round(Number(o?.total ?? (sumCents / 100)) * 100);
    let discountCents = 0;
    let discountLabel = "";
    if (sumCents > targetCents) {
      discountCents = sumCents - targetCents;
      discountLabel = "Legacy price adjustment";
    } else if (sumCents < targetCents) {
      items.push({
        item: "Additional charge",
        qty: 1,
        price: (targetCents - sumCents) / 100,
        notes: "",
        section_id: sectionId,
        section_name: sectionName,
        section_type: "cycle" as const,
      });
    }
    const isPaid = o?.status === "paid" || o?.status === "free";
    return {
      order_number: idx + 1,
      title: rawLabel,
      order_date: denverDate(),
      items,
      shipping_cents: 0,
      discount_cents: discountCents,
      discount_label: discountLabel,
      document_notes: decodeHtmlEntities(String(o?.summary || "")),
      status: isPaid ? "paid" : "unpaid",
      paid_at: isPaid ? new Date().toISOString() : null,
      paid_method: isPaid ? "Legacy" : null,
      is_legacy_import: true,
      pl_synced: isPaid,
      pl_synced_at: isPaid ? new Date().toISOString() : null,
      pl_sync_log: isPaid ? { legacy_skip: true } : null,
    };
  });

  return { name, schedule, orders };
}

/* ==================== EMAIL TEMPLATES ==================== */
function pageEmailHtml(clientName: string, link: string, latestOrder: any | null) {
  let orderBlock = "";
  if (latestOrder) {
    const t = totals(latestOrder);
    orderBlock = '<p><strong>' + esc(latestOrder.title || ("Order " + latestOrder.order_number)) + '</strong>' + (latestOrder.quote_number ? " (" + esc(latestOrder.quote_number) + ")" : "") + ' · ' + esc(displayDate(latestOrder.order_date, latestOrder.created_at)) + '<br>' +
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
    '<p style="font-size:12px;color:#5a5e64;">Apple Pay and card payments include a 3% fee.</p>' +
    '<p>Venmo memo: "Consulting". Make private!<br>Zelle: 720-938-0698</p>' +
    '<p>Thank you,<br>BioLinked Solutions<br>admin@biolinkedsolutions.com</p></div>';
}

function orderEmailHtml(clientName: string, link: string, order: any) {
  const t = totals(order);
  const groups = new Map<string, { name: string; addon: boolean; lines: typeof t.lines }>();
  for (const line of t.lines) {
    const id = line.section_id || "items";
    if (!groups.has(id)) {
      groups.set(id, { name: line.section_name || (id === "addons" ? "Add-ons" : "Items"), addon: id === "addons" || line.section_type === "addons", lines: [] });
    }
    groups.get(id)!.lines.push(line);
  }
  const ordered = [...groups.values()].filter((g) => !g.addon).concat([...groups.values()].filter((g) => g.addon));
  let rowsHtml = "";
  for (const g of ordered) {
    let secCents = 0;
    rowsHtml += '<tr><td colspan="2" style="background:#f3eee3;padding:9px 10px;border-top:2px solid #c6a55b;font-weight:700;">' + esc(g.name) + '</td></tr>';
    for (const r of g.lines) {
      secCents += r.line_cents;
      rowsHtml += '<tr><td style="padding:8px 10px;border-bottom:1px solid #e3dfd6;"><strong>' + esc(r.item) + '</strong><br><span style="color:#5a5e64;font-size:12px;">' + r.qty + ' &times; ' + money(Math.round(r.price * 100)) + (r.notes ? ' · ' + esc(r.notes) : '') + '</span></td>' +
        '<td style="padding:8px 10px;border-bottom:1px solid #e3dfd6;text-align:right;white-space:nowrap;font-weight:600;">' + money(r.line_cents) + '</td></tr>';
    }
    rowsHtml += '<tr><td style="padding:7px 10px;border-bottom:1px solid #c6a55b;color:#5a5e64;font-size:13px;">' + esc(g.name) + ' subtotal</td><td style="padding:7px 10px;border-bottom:1px solid #c6a55b;text-align:right;font-weight:600;font-size:13px;">' + money(secCents) + '</td></tr>';
  }
  const statusLine = order.status === "paid" ? '<p style="color:#1f6b3a;font-weight:700;">Status: Paid' + (order.paid_method ? ' (' + esc(order.paid_method) + ')' : '') + '</p>' : '';
  return '<div style="font-family:Arial,Helvetica,sans-serif;color:#1c1d1f;max-width:640px;">' +
    '<div style="background:#161719;color:#fff;padding:20px 22px;border-bottom:4px solid #c6a55b;">' +
    '<div style="font-family:Georgia,serif;font-size:26px;">BioLinked Solutions</div>' +
    '<div style="color:#dedede;font-size:13px;margin-top:6px;">admin@biolinkedsolutions.com</div></div>' +
    '<p>Hi' + (clientName ? " " + esc(clientName) : "") + ',</p>' +
    '<p>Here are the details for <strong>' + esc(order.title || ("Order " + order.order_number)) + '</strong>' + (order.quote_number ? ' (' + esc(order.quote_number) + ')' : '') + ' · ' + esc(displayDate(order.order_date, order.created_at)) + '.</p>' +
    statusLine +
    '<table style="width:100%;border-collapse:collapse;margin:14px 0;">' + rowsHtml +
    '<tr><td style="padding:7px 10px;">Subtotal</td><td style="padding:7px 10px;text-align:right;">' + money(t.subtotal) + '</td></tr>' +
    (t.shipping ? '<tr><td style="padding:7px 10px;">Shipping</td><td style="padding:7px 10px;text-align:right;">' + money(t.shipping) + '</td></tr>' : '') +
    (t.discount ? '<tr><td style="padding:7px 10px;">' + esc(order.discount_label || "Discount / credit") + '</td><td style="padding:7px 10px;text-align:right;">' + money(-t.discount) + '</td></tr>' : '') +
    '<tr><td style="padding:10px;border-top:2px solid #161719;font-weight:700;font-size:16px;">Total (Venmo / Zelle)</td><td style="padding:10px;border-top:2px solid #161719;text-align:right;font-weight:700;font-size:16px;">' + money(t.total) + '</td></tr>' +
    '</table>' +
    (order.document_notes ? '<p style="background:#faf8f3;border-left:4px solid #c6a55b;padding:10px 12px;font-size:13px;">' + esc(order.document_notes).replace(/\n/g, "<br>") + '</p>' : '') +
    '<p><a href="' + esc(link) + '" style="display:inline-block;background:#161719;color:#fff;text-decoration:none;padding:12px 18px;border-radius:8px;">Open protocol &amp; payment page</a></p>' +
    '<p style="font-size:12px;color:#5a5e64;">Apple Pay and card include a 3% fee (' + money(t.card) + ').</p>' +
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
  const isInternal = !!(SR && req.headers.get("authorization") === "Bearer " + SR);

  try {
    if (action !== "public_page" && !isInternal) {
      if (!origin || !ALLOWED_ORIGINS.includes(origin)) return json({ error: "invalid_origin" }, 403, origin);
      if (action !== "email_page" && action !== "email_order") {
        const isWrite = ["create_client", "update_client", "delete_client", "save_order", "mark_paid", "delete_order", "import_legacy"].includes(action);
        if (!(await takeLimit(isWrite ? "write" : "read"))) {
          return json({ error: "rate_limited", message: "Too many requests. Please wait a little and try again." }, 429, origin);
        }
      }
    }

    if (action === "list_clients") {
      const [cr, or] = await Promise.all([
        fetch(SB + "/rest/v1/hub_clients?deleted_at=is.null&select=id,token,slug,legacy_slug,name,email,phone,created_at,updated_at&order=updated_at.desc&limit=500", { headers: dbHeaders() }),
        fetch(SB + "/rest/v1/hub_orders?deleted_at=is.null&select=id,client_id,order_number,quote_number,title,order_date,items,shipping_cents,discount_cents,status,paid_at,paid_method,pl_synced,is_legacy_import,created_at&limit=2000", { headers: dbHeaders() }),
      ]);
      if (!cr.ok || !or.ok) return json({ error: "load_failed" }, 500, origin);
      const clients: any[] = await cr.json();
      const orders: any[] = await or.json();
      const byClient = new Map<string, any[]>();
      for (const o of orders) {
        if (!byClient.has(o.client_id)) byClient.set(o.client_id, []);
        byClient.get(o.client_id)!.push(o);
      }
      const summary = clients.map((c) => {
        const list = byClient.get(c.id) || [];
        let openCents = 0, paidCount = 0, unpaidCount = 0, lastDate = "";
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

    if (action === "list_intakes") {
      const r = await fetch(SB + "/rest/v1/intake_submissions?is_test=not.is.true&select=id,created_at,first_name,last_name,email,phone,answers&order=created_at.desc&limit=25", { headers: dbHeaders() });
      if (!r.ok) return json({ error: "load_failed" }, 500, origin);
      const rows: any[] = await r.json();
      const intakes = rows.map((row) => {
        const a = row.answers || {};
        const name = [row.first_name || a["First Name"] || "", row.last_name || a["Last Name"] || ""].map((s) => String(s).trim()).filter(Boolean).join(" ");
        const goals = a["Goals"] || a["Primary Goal"] || "";
        const desc = a["Goal Description"] || a["Additional Notes"] || "";
        const notes = [goals ? "Goals: " + goals : "", desc].filter(Boolean).join("\n");
        return {
          id: row.id,
          created_at: row.created_at,
          name: name || "Unnamed intake",
          email: String(row.email || a["Email"] || "").trim(),
          phone: String(row.phone || a["Phone"] || "").trim(),
          notes,
        };
      });
      return json({ intakes }, 200, origin);
    }

    if (action === "get_client") {
      const id = String(body.id || "").trim();
      if (!UUID.test(id)) return json({ error: "invalid_client" }, 400, origin);
      const [cr, or] = await Promise.all([
        fetch(SB + "/rest/v1/hub_clients?id=eq." + encodeURIComponent(id) + "&deleted_at=is.null&select=id,token,slug,legacy_slug,name,email,phone,notes,schedule,created_at,updated_at&limit=1", { headers: dbHeaders() }),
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

    if (action === "import_legacy") {
      const slug = String(body.slug || "").trim().toLowerCase();
      if (!slug || !SLUG_RE.test(slug) || slug.length > 64) {
        return json({ error: "invalid_slug", message: "Invalid legacy slug." }, 400, origin);
      }
      if (FORBIDDEN_LEGACY.has(slug)) {
        return json({ error: "forbidden_slug", message: "This legacy page cannot be imported." }, 403, origin);
      }
      // Check if already imported
      const ex = await fetch(SB + "/rest/v1/hub_clients?legacy_slug=eq." + encodeURIComponent(slug) + "&deleted_at=is.null&select=id,token,slug,legacy_slug,name,email,phone,notes,schedule,created_at,updated_at&limit=1", { headers: dbHeaders() });
      const exRows = ex.ok ? await ex.json() : [];
      if (exRows.length) {
        const or = await fetch(SB + "/rest/v1/hub_orders?client_id=eq." + encodeURIComponent(exRows[0].id) + "&deleted_at=is.null&select=*&order=order_number.desc", { headers: dbHeaders() });
        const orows = or.ok ? await or.json() : [];
        return json({ client: exRows[0], orders: orows.map(hydrateOrder), already_imported: true }, 200, origin);
      }

      const pageRes = await fetch("https://biolinkedsolutions.com/" + encodeURIComponent(slug) + "/index.html");
      if (!pageRes.ok) return json({ error: "legacy_not_found", message: "Could not load legacy page /" + slug + "/." }, 404, origin);
      const html = await pageRes.text();
      const parsed = parseLegacyPage(html, slug);

      // Look up email/phone in pl_clients if available
      let email = "", phone = "";
      const plr = await fetch(SB + "/rest/v1/pl_clients?portal_slug=eq." + encodeURIComponent(slug) + "&select=name,email,phone&limit=1", { headers: dbHeaders() });
      if (plr.ok) {
        const plRows = await plr.json();
        if (plRows.length) {
          if (plRows[0].email) email = String(plRows[0].email).trim();
          if (plRows[0].phone) phone = String(plRows[0].phone).trim();
          if (plRows[0].name && parsed.name.length < String(plRows[0].name).length) {
            parsed.name = String(plRows[0].name).trim();
          }
        }
      }

      const cr = await fetch(SB + "/rest/v1/hub_clients", {
        method: "POST",
        headers: { ...dbHeaders(), Prefer: "return=representation" },
        body: JSON.stringify({
          slug: slugify(parsed.name),
          legacy_slug: slug,
          name: parsed.name,
          email,
          phone,
          notes: "",
          schedule: parsed.schedule,
        }),
      });
      if (!cr.ok) return json({ error: "import_failed", message: "Could not create hub client." }, 500, origin);
      const client = (await cr.json())[0];

      const insertedOrders: any[] = [];
      for (const ord of parsed.orders) {
        const or = await fetch(SB + "/rest/v1/hub_orders", {
          method: "POST",
          headers: { ...dbHeaders(), Prefer: "return=representation" },
          body: JSON.stringify({ ...ord, client_id: client.id }),
        });
        if (or.ok) {
          const rows = await or.json();
          if (rows.length) insertedOrders.push(hydrateOrder(rows[0]));
        }
      }
      return json({ client, orders: insertedOrders, already_imported: false }, 200, origin);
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
        // Only allow editing unpaid orders
        const check = await fetch(SB + "/rest/v1/hub_orders?id=eq." + encodeURIComponent(orderId) + "&client_id=eq." + encodeURIComponent(clientId) + "&deleted_at=is.null&select=id,status&limit=1", { headers: dbHeaders() });
        const cur = check.ok ? await check.json() : [];
        if (!cur.length) return json({ error: "not_found" }, 404, origin);
        if (cur[0].status === "paid") return json({ error: "order_paid", message: "Paid orders cannot be edited. Mark unpaid first if you need to change it." }, 409, origin);

        const r = await fetch(SB + "/rest/v1/hub_orders?id=eq." + encodeURIComponent(orderId) + "&client_id=eq." + encodeURIComponent(clientId) + "&deleted_at=is.null", {
          method: "PATCH",
          headers: { ...dbHeaders(), Prefer: "return=representation" },
          body: JSON.stringify({ ...data, updated_at: new Date().toISOString() }),
        });
        if (!r.ok) return json({ error: "save_failed" }, 500, origin);
        const rows = await r.json();
        if (!rows.length) return json({ error: "not_found" }, 404, origin);
        await fetch(SB + "/rest/v1/hub_clients?id=eq." + encodeURIComponent(clientId), {
          method: "PATCH", headers: dbHeaders(), body: JSON.stringify({ updated_at: new Date().toISOString() }),
        }).catch(() => null);
        return json({ order: hydrateOrder(rows[0]) }, 200, origin);
      }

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

      const curRes = await fetch(SB + "/rest/v1/hub_orders?id=eq." + encodeURIComponent(orderId) + "&deleted_at=is.null&select=*&limit=1", { headers: dbHeaders() });
      const curRows = curRes.ok ? await curRes.json() : [];
      if (!curRows.length) return json({ error: "not_found" }, 404, origin);
      const existing = curRows[0];

      const clientRes = await fetch(SB + "/rest/v1/hub_clients?id=eq." + encodeURIComponent(existing.client_id) + "&select=id,name&limit=1", { headers: dbHeaders() });
      const clientRows = clientRes.ok ? await clientRes.json() : [];
      const clientName = clientRows.length ? String(clientRows[0].name || "Client") : "Client";

      let syncInfo: any = null;
      if (paid) {
        const patch = { status: "paid", paid_at: existing.paid_at || new Date().toISOString(), paid_method: method, updated_at: new Date().toISOString() };
        const r = await fetch(SB + "/rest/v1/hub_orders?id=eq." + encodeURIComponent(orderId) + "&deleted_at=is.null", {
          method: "PATCH",
          headers: { ...dbHeaders(), Prefer: "return=representation" },
          body: JSON.stringify(patch),
        });
        if (!r.ok) return json({ error: "update_failed" }, 500, origin);
        const rows = await r.json();
        syncInfo = await syncOrderToPlAndInventory(rows[0], clientName, method);
        const refreshed = await fetch(SB + "/rest/v1/hub_orders?id=eq." + encodeURIComponent(orderId) + "&select=*&limit=1", { headers: dbHeaders() });
        const finalRows = refreshed.ok ? await refreshed.json() : rows;
        return json({ order: hydrateOrder(finalRows[0]), pl_sync: syncInfo }, 200, origin);
      } else {
        syncInfo = await reverseOrderPlAndInventory(existing);
        const keepLegacyFlag = !!(existing.pl_sync_log && existing.pl_sync_log.legacy_skip);
        const patch: any = {
          status: "unpaid",
          paid_at: null,
          paid_method: null,
          updated_at: new Date().toISOString(),
        };
        if (!keepLegacyFlag) {
          patch.pl_synced = false;
          patch.pl_synced_at = null;
          patch.pl_sync_log = null;
        }
        const r = await fetch(SB + "/rest/v1/hub_orders?id=eq." + encodeURIComponent(orderId) + "&deleted_at=is.null", {
          method: "PATCH",
          headers: { ...dbHeaders(), Prefer: "return=representation" },
          body: JSON.stringify(patch),
        });
        if (!r.ok) return json({ error: "update_failed" }, 500, origin);
        const rows = await r.json();
        return json({ order: hydrateOrder(rows[0]), pl_sync: syncInfo }, 200, origin);
      }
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

    if (action === "email_order") {
      const orderId = String(body.order_id || "").trim();
      const to = String(body.to || "").trim();
      if (!UUID.test(orderId)) return json({ error: "invalid_order" }, 400, origin);
      if (!EMAIL_RE.test(to) || to.length > 300) return json({ error: "invalid_email", message: "Enter a valid recipient email." }, 400, origin);
      const or = await fetch(SB + "/rest/v1/hub_orders?id=eq." + encodeURIComponent(orderId) + "&deleted_at=is.null&select=*&limit=1", { headers: dbHeaders() });
      const orows = or.ok ? await or.json() : [];
      if (!orows.length) return json({ error: "not_found" }, 404, origin);
      const order = orows[0];
      const cr = await fetch(SB + "/rest/v1/hub_clients?id=eq." + encodeURIComponent(order.client_id) + "&deleted_at=is.null&select=id,token,name&limit=1", { headers: dbHeaders() });
      const crows = cr.ok ? await cr.json() : [];
      if (!crows.length) return json({ error: "not_found" }, 404, origin);
      const client = crows[0];
      const key = await resendKey();
      if (!key) return json({ error: "email_not_configured" }, 503, origin);
      if (!(await takeLimit("email"))) return json({ error: "rate_limited", message: "Email limit reached (20 per hour)." }, 429, origin);
      const link = "https://biolinkedsolutions.com/p/?id=" + encodeURIComponent(client.token);
      const lc = String(client.name || "").trim().toLowerCase();
      const testPrefix = lc === "test" || lc.startsWith("test ") || lc.startsWith("[test]") || to.toLowerCase() === OWNER ? "[TEST] " : "";
      const subject = testPrefix + "BioLinked Solutions · " + (order.title || ("Order " + order.order_number)) + (order.quote_number ? " (" + order.quote_number + ")" : "");
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
        body: JSON.stringify({ from: FROM, to: [to], reply_to: OWNER, subject, html: orderEmailHtml(client.name, link, order) }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j?.id) return json({ error: "email_failed" }, 502, origin);
      await fetch(SB + "/rest/v1/hub_orders?id=eq." + encodeURIComponent(orderId), {
        method: "PATCH",
        headers: dbHeaders(),
        body: JSON.stringify({ emailed_to: to, emailed_at: new Date().toISOString() }),
      }).catch(() => null);
      return json({ ok: true, emailed_to: to }, 200, origin);
    }

    if (action === "email_page") {
      const clientId = String(body.client_id || "").trim();
      const to = String(body.to || "").trim();
      if (!UUID.test(clientId)) return json({ error: "invalid_client" }, 400, origin);
      if (!EMAIL_RE.test(to) || to.length > 300) return json({ error: "invalid_email", message: "Enter a valid recipient email." }, 400, origin);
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
