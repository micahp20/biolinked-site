import { createClient } from "npm:@supabase/supabase-js@2";

const ALLOWED = new Set([
  "https://biolinkedsolutions.com",
  "https://www.biolinkedsolutions.com",
]);
const MAX_BYTES = 8 * 1024 * 1024;
const MAX_TOKENS = 2000;
const HOUR_CAP = 30;
// Used only when the quota table cannot be read or written. Small on purpose.
const MEMORY_CAP = 8;
const memoryHits = new Map<string, number>();

let cachedKey: string | null = null;
function sb() {
  return createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
}
async function getKey(): Promise<string> {
  if (cachedKey) return cachedKey;
  const { data, error } = await sb().rpc("get_anthropic_key");
  if (error || !data) throw new Error("key unavailable");
  cachedKey = data as string;
  return cachedKey;
}

function cors(origin: string | null): Record<string, string> {
  const h: Record<string, string> = {
    "Access-Control-Allow-Headers": "Content-Type, Authorization, apikey, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  if (origin && ALLOWED.has(origin)) h["Access-Control-Allow-Origin"] = origin;
  return h;
}
function json(obj: unknown, status: number, origin: string | null) {
  return new Response(JSON.stringify(obj), { status, headers: { ...cors(origin), "Content-Type": "application/json" } });
}

function rawDnaDump(body: string): boolean {
  const hits = body.match(/\brs\d{3,}/g);
  return !!hits && hits.length > 25;
}

function memoryAllow(bucket: string): boolean {
  const hits = memoryHits.get(bucket) || 0;
  if (hits >= MEMORY_CAP) return false;
  if (memoryHits.size > 5000) memoryHits.clear();
  memoryHits.set(bucket, hits + 1);
  return true;
}

async function underCap(ip: string): Promise<boolean> {
  const hour = new Date().toISOString().slice(0, 13);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + "|" + hour));
  const bucket = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
  const client = sb();
  const { data, error } = await client.from("analyzer_ai_quota").select("hits").eq("bucket", bucket).maybeSingle();
  // A dead quota table must not leave explanations unlimited, and it must not
  // switch the explainer off. This isolate then allows a few requests an hour.
  if (error) return memoryAllow(bucket);
  const hits = data?.hits || 0;
  if (hits >= HOUR_CAP) return false;
  const write = data
    ? await client.from("analyzer_ai_quota").update({ hits: hits + 1 }).eq("bucket", bucket)
    : await client.from("analyzer_ai_quota").insert({ bucket, hits: 1 });
  if (write.error) return memoryAllow(bucket);
  return true;
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin");
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
  if (req.method !== "POST") return json({ error: { message: "Method not allowed" } }, 405, origin);
  if (!origin || !ALLOWED.has(origin)) return json({ error: { message: "Origin not allowed" } }, 403, origin);

  const len = Number(req.headers.get("content-length") || "0");
  if (len > MAX_BYTES) return json({ error: { message: "Request too large" } }, 413, origin);
  const raw = await req.text();
  if (raw.length > MAX_BYTES) return json({ error: { message: "Request too large" } }, 413, origin);
  if (rawDnaDump(raw)) return json({ error: { message: "Raw genotype files are not accepted" } }, 400, origin);

  let body: any;
  try { body = JSON.parse(raw); } catch { return json({ error: { message: "Invalid JSON" } }, 400, origin); }
  if (!body || !Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 4)
    return json({ error: { message: "messages required" } }, 400, origin);

  const ip = (req.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  if (!(await underCap(ip))) return json({ error: { message: "Too many explanation requests. Try again later." } }, 429, origin);

  const model = typeof body.model === "string" && body.model.startsWith("claude-") ? body.model : "claude-sonnet-4-6";
  const max_tokens = Math.min(Math.max(parseInt(body.max_tokens) || 1000, 1), MAX_TOKENS);
  const payload: Record<string, unknown> = { model, max_tokens, messages: body.messages };
  const guard = "Explain only the summary you were given. Do not invent laboratory numbers, genotypes, doses, or citations. Do not recommend experimental compounds or personalized dosing.";
  payload.system = guard + (typeof body.system === "string" ? "\n" + body.system.slice(0, 2000) : "");

  let key: string;
  try { key = await getKey(); } catch { return json({ error: { message: "Server not configured" } }, 500, origin); }

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify(payload),
    });
    if (r.status === 401) cachedKey = null;
    const text = await r.text();
    return new Response(text, { status: r.status, headers: { ...cors(origin), "Content-Type": "application/json" } });
  } catch (_e) {
    return json({ error: { message: "Upstream request failed" } }, 502, origin);
  }
});
