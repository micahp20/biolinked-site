// BioLinked intake auto-email: starting research quote built from the client's
// intake selections. Catalog copied from Master Cycles (sheet
// 1VuSp4WiGl3wvGTEb8fdU6UUlxwukF8A5rlLKyC30YdY, tab Untitled) and sell prices from
// Master Dosing (sheet 1g1csit5UKXTAKY8IQiGaAdTmfqH1oi9E4pA_v8aM-Rw, tab Untitled),
// both read 2026-12-16. Update this file when Master Cycles / Master Dosing change.
//
// Rules (Micah, 2026-12-16): sent strictly as BioLinked Solutions
// <admin@biolinkedsolutions.com>, no personal name; no dosing / reconstitution
// text; "(12-month supply)" on Glutathione 1500 mg x16 and HGH 40 IU; each checked
// cycle gets its own itemized section and totals; male/female handled from the
// intake "Sex" answer.

export const OWNER_EMAIL = "admin@biolinkedsolutions.com";
export const FROM = "BioLinked Solutions <admin@biolinkedsolutions.com>";
export const CTA = "Reply to this email with which cycle(s) you'd like to move forward with, and our team will build your customized protocol and final invoice.";
export const RUO = "<strong>Research Use Only (RUO):</strong> This automated summary is provided strictly for research and educational reference only — not medical advice, diagnosis, or treatment. It was generated directly from your selected focus areas and <strong>has not been reviewed against your lab work, health conditions, or current medications</strong>. Always consult a licensed healthcare provider before use.";

const BAC10 = 4.99, BAC30 = 9.99, SHIP = 9.99, CARD_PCT = 0.03;

export type Sex = "male" | "female" | "unknown";
type Who = "all" | "male" | "female";
type Item = {
  name: string;
  qty: number;
  unit: "vial" | "tablet";
  price: number;       // unit price
  lineTotal?: number;  // fixed line total (e.g. one-year supply priced as a lot)
  reconMl?: number;    // BAC mL per vial (0 / undefined = none)
  who?: Who;           // restrict to male / female clients
};
export type Cycle = { key: string; name: string; aliases: string[]; items: Item[]; menOnly?: boolean };

const SUPPLY = " (12-month supply)";

export const CYCLES: Cycle[] = [
  { key: "fat-loss", name: "Fat Loss", aliases: ["fat loss"], items: [
    { name: "Retatrutide 30 mg", qty: 1, unit: "vial", price: 50, reconMl: 3 },
    { name: "Tesamorelin 20 mg", qty: 2, unit: "vial", price: 60, reconMl: 2 },
    { name: "MOTS-c 40 mg", qty: 1, unit: "vial", price: 50, reconMl: 3 },
    { name: "NAD+ 1000 mg", qty: 2, unit: "vial", price: 50, reconMl: 5 },
  ] },
  { key: "cognitive", name: "Cognitive Enhancement", aliases: ["cognitive enhancement", "cognitive"], items: [
    { name: "N-Acetyl Semax Amidate 30 mg", qty: 1, unit: "vial", price: 40, reconMl: 3 },
    { name: "N-Acetyl Selank Amidate 30 mg", qty: 1, unit: "vial", price: 40, reconMl: 3 },
    { name: "N-Acetyl Adamax Amidate 5 mg", qty: 1, unit: "vial", price: 35, reconMl: 1 },
    { name: "Armodafinil 250 mg", qty: 50, unit: "tablet", price: 2 }, // Micah 2026-12-16: $2/tablet
  ] },
  { key: "recovery", name: "Recovery & Healing", aliases: ["recovery & healing", "recovery and healing", "recovery"], items: [
    { name: "BPC-157 / TB-500 10 mg", qty: 2, unit: "vial", price: 30, reconMl: 2 },
    { name: "Cartalax 20 mg", qty: 1, unit: "vial", price: 25, reconMl: 2 },
    { name: "KPV 10 mg", qty: 2, unit: "vial", price: 25, reconMl: 2 },
    { name: "GHK-Cu 50 mg", qty: 1, unit: "vial", price: 25, reconMl: 3 },
  ] },
  { key: "longevity", name: "Longevity & Anti-Aging", aliases: ["longevity & anti-aging", "longevity and anti-aging", "longevity", "anti-aging", "anti aging"], items: [
    { name: "FOXO4-DRI 10 mg", qty: 1, unit: "vial", price: 50, reconMl: 2 },
    { name: "Glutathione 1500 mg" + SUPPLY, qty: 16, unit: "vial", price: 25, reconMl: 5 },
    { name: "SS-31 50 mg", qty: 2, unit: "vial", price: 50, reconMl: 3 },
    { name: "HGH 40 IU" + SUPPLY, qty: 9, unit: "vial", price: 45, reconMl: 3, who: "female" },
    { name: "HGH 40 IU" + SUPPLY, qty: 13, unit: "vial", price: 45, reconMl: 3, who: "male" },
  ] },
  { key: "sexual", name: "Sexual Health & Hormonal Balance", aliases: ["sexual health & hormonal balance", "sexual health and hormonal balance", "sexual health", "hormonal balance"], items: [
    { name: "Testosterone Cyp 250 mg/mL (10 mL)", qty: 5, unit: "vial", price: 100, who: "male" }, // Master Cycles: year supply @ $100/vial, male only
    { name: "Kisspeptin-10 10 mg", qty: 2, unit: "vial", price: 25, reconMl: 2, who: "female" }, // Micah 2026-12-16 (pt1477u): women only
    { name: "Oxytocin 10 mg", qty: 1, unit: "vial", price: 25, reconMl: 10 },
    { name: "PT-141 10 mg", qty: 1, unit: "vial", price: 25, reconMl: 2 },
  ] },
  { key: "muscle", name: "Muscle Building", aliases: ["muscle building", "muscle"], items: [
    { name: "CJC-1295 / Ipamorelin 10 mg (5/5)", qty: 2, unit: "vial", price: 45, reconMl: 2 },
    { name: "IGF-1 LR3 1 mg", qty: 2, unit: "vial", price: 50, reconMl: 1 },
    { name: "KLOW 80 mg", qty: 2, unit: "vial", price: 60, reconMl: 3 },
    { name: "5-Amino-1MQ 50 mg", qty: 1, unit: "vial", price: 50, reconMl: 3 },
  ] },
  { key: "sleep", name: "Sleep & Stress Relief", aliases: ["sleep & stress relief", "sleep and stress relief", "sleep & stress", "sleep and stress", "sleep"], items: [
    { name: "DSIP 10 mg", qty: 1, unit: "vial", price: 25, reconMl: 2 },
    { name: "Epithalon 50 mg", qty: 1, unit: "vial", price: 50, reconMl: 3 },
    { name: "Pinealon 10 mg", qty: 2, unit: "vial", price: 25, reconMl: 2 },
    { name: "N-Acetyl Selank Amidate 30 mg", qty: 1, unit: "vial", price: 40, reconMl: 3 },
  ] },
  // Micah 2026-12-16 (pt1477u): Holy Trinity is men only.
  { key: "holy-trinity", name: "Holy Trinity (Men Only)", aliases: ["holy trinity", "holy trinity men only"], menOnly: true, items: [
    { name: "Testosterone Cyp 250 mg/mL (10 mL)", qty: 5, unit: "vial", price: 120, who: "male" }, // Master Cycles: year supply @ $120/vial, male only
    { name: "Retatrutide 30 mg", qty: 4, unit: "vial", price: 50, reconMl: 3 },
    { name: "HGH 40 IU" + SUPPLY, qty: 13, unit: "vial", price: 45, reconMl: 3 },
    { name: "Tadalafil 5 mg", qty: 260, unit: "tablet", price: 0.75, lineTotal: 195 }, // Master Cycles: one-year supply @ $195
  ] },
  { key: "energy", name: "Energy Stack", aliases: ["energy stack", "energy"], items: [
    { name: "MOTS-c 40 mg", qty: 1, unit: "vial", price: 50, reconMl: 3 },
    { name: "SS-31 50 mg", qty: 1, unit: "vial", price: 50, reconMl: 3 },
    { name: "Armodafinil 250 mg", qty: 50, unit: "tablet", price: 2 }, // Micah 2026-12-16: $2/tablet
  ] },
  { key: "skin", name: "Skin & Beauty", aliases: ["skin & beauty", "skin and beauty", "skin"], items: [
    { name: "AHK-Cu 50 mg", qty: 2, unit: "vial", price: 25, reconMl: 3 }, // Micah 2026-12-18 (pt1526u): 2 x 50 mg vials, $50
    { name: "GHK-Cu 50 mg", qty: 2, unit: "vial", price: 25, reconMl: 3 },
    { name: "Melanotan I 10 mg", qty: 1, unit: "vial", price: 25, reconMl: 2 },
  ] },
];

export const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const r2 = (n: number) => Math.round(n * 100) / 100;
export const money = (n: number) => "$" + r2(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const cardTotal = (t: number) => r2(t + Math.round(Math.round(t * 100) * CARD_PCT) / 100);

// "⏳ Longevity & Anti-Aging" -> "longevity & anti-aging"
export function normLabel(s: string) {
  return String(s ?? "")
    .replace(/&amp;/gi, "&")
    .replace(/[^\p{L}\p{N}&+/\-\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function matchCycle(label: string): Cycle | null {
  const n = normLabel(label);
  if (!n) return null;
  for (const c of CYCLES) if (c.aliases.includes(n) || normLabel(c.name) === n) return c;
  return null;
}

export function selectedCycles(answers: Record<string, string>): Cycle[] {
  const raw = [answers["Goals"] || "", answers["Research Focus Areas"] || ""].join(", ").replace(/&amp;/gi, "&");
  const parts = raw.split(/[,;|\n]+/).map((s) => s.trim()).filter(Boolean);
  if (!parts.length && answers["Primary Goal"]) parts.push(answers["Primary Goal"]);
  const out: Cycle[] = [];
  for (const p of parts) {
    const c = matchCycle(p);
    if (c && !out.some((x) => x.key === c.key)) out.push(c);
  }
  return CYCLES.filter((c) => out.includes(c)); // catalog order
}

export function readSex(answers: Record<string, string>): Sex {
  const v = String(answers["Sex"] || answers["Biological Sex"] || answers["Gender"] || "").trim().toLowerCase();
  if (/^m(ale)?\b/.test(v) && !/female/.test(v)) return "male";
  if (/^f(emale)?\b/.test(v) || v === "woman") return "female";
  return "unknown";
}

// "12-Month Commitment" answer from the intake checkbox (Micah 2026-12-16).
export function wants12Month(answers: Record<string, string>): boolean {
  const v = String(answers["12-Month Commitment"] || "").trim().toLowerCase();
  return !!v && !/^(no|false|0|off|unchecked)\b/.test(v);
}
export const COMMIT12_LABEL = "12-Month Commitment Requested";
export const CREDIT_NOTE = "Paid the $19.99 intake fee? That $19.99 credits toward your first order.";

// Primary Focus from the intake (the form sends it as "Primary Goal"), emoji stripped.
export function readPrimaryFocus(answers: Record<string, string>): string {
  const v = String(answers["Primary Focus"] || answers["Primary Goal"] || "").replace(/&amp;/gi, "&");
  return v.replace(/[^\p{L}\p{N}&+/\-\s(),.]/gu, " ").replace(/\s+/g, " ").trim();
}

// Test submissions: "[TEST] ..." or the standalone word "test" only — never real names like "Testa".
export function isTestIntake(answers: Record<string, string>): boolean {
  const re = /^\s*(\[test\]|test(\s|$))/i;
  return re.test(String(answers["First Name"] || "")) || re.test(String(answers["Electronic Signature"] || ""));
}

export type Line = { name: string; qtyText: string; amount: number | null; amountText?: string; desc?: string };

// 1-line plain-English compound descriptions (Micah approved 2026-12-16, pt1482u),
// condensed from the Master Dosing "Definition" column / assets/bl-definitions.json.
// No dosing, reconstitution or unit text.
export const DESCRIPTIONS: [RegExp, string][] = [
  [/^Retatrutide\b/i, "A next-generation weight-loss peptide that quiets appetite and supports steady fat loss."],
  [/^Tesamorelin\b/i, "A growth hormone-releasing peptide best known for trimming belly fat and supporting lean muscle."],
  [/^MOTS-c\b/i, "A mitochondrial peptide that acts like an exercise signal, supporting energy and fat metabolism."],
  [/^NAD\+/i, "A coenzyme every cell needs to make energy and repair DNA, supporting energy and healthy aging."],
  [/^N-Acetyl Semax/i, "A nootropic peptide researched for sharper focus, memory and mental energy."],
  [/^N-Acetyl Selank/i, "A calming nootropic peptide that eases stress without sedation while supporting focus and mood."],
  [/^N-Acetyl Adamax/i, "An enhanced, longer-acting version of Semax that supports focus, memory and mental energy."],
  [/^Armodafinil\b/i, "A long-acting wakefulness compound that promotes clear, steady alertness and focus."],
  [/^BPC-157 \/ TB-500/i, "The classic repair pairing that speeds healing of muscles, tendons, ligaments and joints."],
  [/^Cartalax\b/i, "A cartilage bioregulator peptide that supports joint comfort, flexibility and repair."],
  [/^KPV\b/i, "A small anti-inflammatory peptide that calms inflammation, especially in the gut and skin."],
  [/^GHK-Cu\b/i, "A natural copper peptide that supports firmer, smoother skin, hair growth and tissue repair."],
  [/^AHK-Cu\b/i, "A copper peptide focused on hair, supporting thicker, fuller hair and healthier skin."],
  [/^FOXO4-DRI\b/i, "A senolytic peptide that clears out worn-out “zombie” cells, supporting healthy aging."],
  [/^Glutathione\b/i, "Your body\u2019s master antioxidant, supporting detox, immune function and brighter skin."],
  [/^SS-31\b/i, "A mitochondrial peptide that helps cells make energy efficiently, supporting endurance and healthy aging."],
  [/^HGH\b/i, "Human growth hormone, supporting lean muscle, fat loss, recovery, skin and energy."],
  [/^Testosterone Cyp/i, "The primary male hormone, given as testosterone replacement to support energy, muscle, libido and mood."],
  [/^Kisspeptin/i, "A natural brain peptide that switches on reproductive hormones and supports libido and fertility."],
  [/^Oxytocin\b/i, "The natural “bonding hormone”, supporting connection, intimacy and calm."],
  [/^PT-141\b/i, "A libido peptide that works in the brain, increasing sexual desire and arousal."],
  [/^CJC-1295 \/ Ipamorelin/i, "A two-peptide blend that boosts your own growth hormone for lean muscle, sleep and recovery."],
  [/^IGF-1 LR3\b/i, "A long-acting growth factor that drives muscle repair, recovery and growth."],
  [/^KLOW\b/i, "A four-peptide recovery blend supporting tissue repair, healthier skin and calmer inflammation."],
  [/^5-Amino-1MQ\b/i, "A small molecule that shifts metabolism toward burning fat while preserving lean muscle."],
  [/^DSIP\b/i, "Delta sleep-inducing peptide, promoting deep, restorative sleep and stress resilience."],
  [/^Epithalon\b/i, "A longevity peptide that supports healthy aging and restores natural sleep rhythms."],
  [/^Pinealon\b/i, "A brain bioregulator peptide that supports memory, sleep and circadian rhythm."],
  [/^Tadalafil\b/i, "A long-acting compound (Cialis) that improves blood flow for erections and vascular health."],
  [/^Melanotan I\b/i, "A selective tanning peptide that builds natural melanin for a gradual tan and sun protection."],
  [/^BAC Water\b/i, "Sterile water supplied to mix your peptides before research use."],
];
export function describe(name: string): string {
  for (const [re, d] of DESCRIPTIONS) if (re.test(name)) return d;
  return "";
}
export type Quote = { label: string; lines: Line[]; subtotal: number; bac: number; shipping: number; total: number; card: number; note?: string };

function bacFor(ml: number) {
  if (ml <= 0) return { name: "", qty: 0, amount: 0 };
  // 10 mL bottles ($4.99) up to 30 mL needed; 30 mL bottles ($9.99) above that.
  if (ml <= 30) { const q = Math.ceil(ml / 10); return { name: "BAC Water 10 mL", qty: q, amount: r2(q * BAC10) }; }
  const q = Math.ceil(ml / 30); return { name: "BAC Water 30 mL", qty: q, amount: r2(q * BAC30) };
}
const qtyText = (q: number, unit: "vial" | "tablet" | "bottle") => q + " " + unit + (q === 1 ? "" : "s");

function quoteFor(cycle: Cycle, sex: "male" | "female", label?: string): Quote {
  const lines: Line[] = [];
  let sub = 0, ml = 0;
  for (const it of cycle.items) {
    if (it.who && it.who !== "all" && it.who !== sex) continue;
    const amt = r2(it.lineTotal ?? it.qty * it.price);
    sub += amt;
    ml += (it.reconMl || 0) * (it.unit === "vial" ? it.qty : 0);
    lines.push({ name: it.name, qtyText: qtyText(it.qty, it.unit), amount: amt, desc: describe(it.name) });
  }
  const b = bacFor(ml);
  if (b.qty) { lines.push({ name: b.name, qtyText: qtyText(b.qty, "bottle"), amount: b.amount, desc: describe(b.name) }); sub += b.amount; }
  sub = r2(sub);
  const total = r2(sub + SHIP);
  return { label: label || cycle.name, lines, subtotal: sub, bac: b.amount, shipping: SHIP, total, card: cardTotal(total) };
}

export const HT_WOMEN_NOTE = "Holy Trinity is a men-only stack — reply to this email and our team can build a tailored women's equivalent.";

// Quotes to show for one cycle. Unknown sex: show the male and female versions
// when they differ (Longevity HGH count, male-only Testosterone).
export function cycleQuotes(cycle: Cycle, sex: Sex): Quote[] {
  if (cycle.menOnly) {
    if (sex === "female") return [{ label: cycle.name, lines: [], subtotal: 0, bac: 0, shipping: 0, total: 0, card: 0, note: HT_WOMEN_NOTE }];
    return [quoteFor(cycle, "male", cycle.name)]; // men, and unspecified sex: men's version only
  }
  const differs = cycle.items.some((it) => it.who && it.who !== "all") ;
  if (sex !== "unknown") return [quoteFor(cycle, sex)];
  if (!differs) return [quoteFor(cycle, "female")];
  const f = quoteFor(cycle, "female", cycle.name + " — Women"), m = quoteFor(cycle, "male", cycle.name + " — Men");
  return [f, m];
}

function table(q: Quote) {
  if (q.note) return `<div style="font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:1.4px;text-transform:uppercase;color:#8a6e2f;font-weight:700;margin:24px 0 10px;border-bottom:1px solid #ece6d8;padding-bottom:6px;">${esc(q.label)}</div>
<div style="padding:14px 18px;background:#faf8f3;border:1px solid #e8dfc8;border-radius:8px;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:13.5px;line-height:1.6;color:#3a3a3a;">${esc(q.note)}</div>`;
  const td = 'padding:11px 6px;border-bottom:1px solid #f0ede5;vertical-align:top;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:13.5px;color:#141414;';
  const rows = q.lines.map((l) => `<tr><td style="${td}"><span style="font-weight:600;">${esc(l.name)}</span>${l.desc ? `<div class="item-sub" style="margin-top:3px;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:12px;line-height:1.45;color:#7a7a7a;font-weight:400;">${esc(l.desc)}</div>` : ""}</td><td align="right" style="${td}text-align:right;white-space:nowrap;color:#3a3a3a;">${esc(l.qtyText)}</td><td align="right" style="${td}text-align:right;white-space:nowrap;">${l.amount == null ? esc(l.amountText || "") : money(l.amount)}</td></tr>`).join("");
  const th = 'text-align:left;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:11px;text-transform:uppercase;letter-spacing:0.9px;color:#777;padding:8px 6px;border-bottom:1px solid #e7e3d9;';
  const tr = (a: string, b: string, extra = "") => `<tr><td style="padding:4px 0;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:13.5px;color:#3a3a3a;${extra}">${a}</td><td align="right" style="padding:4px 0;text-align:right;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:13.5px;color:#3a3a3a;white-space:nowrap;${extra}">${b}</td></tr>`;
  return `<div style="font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:1.4px;text-transform:uppercase;color:#8a6e2f;font-weight:700;margin:24px 0 10px;border-bottom:1px solid #ece6d8;padding-bottom:6px;">${esc(q.label)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;">
<tr><th style="${th}">Compound</th><th align="right" style="${th}text-align:right;">Qty</th><th align="right" style="${th}text-align:right;">Price</th></tr>
${rows}
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#faf8f3" style="width:100%;margin-top:14px;background:#faf8f3;border:1px solid #e8dfc8;border-radius:8px;"><tr><td style="padding:14px 18px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;">
${tr("Compounds &amp; Supplies", money(q.subtotal))}
${tr("Shipping (2-Day UPS)", money(q.shipping))}
${tr("Estimated Total (Venmo / Zelle)", money(q.total), "font-size:16px;font-weight:700;color:#111214;border-top:1px solid #e2d7bc;padding-top:9px;")}
<tr><td colspan="2" align="right" style="padding:4px 0 0;text-align:right;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:12px;color:#6c6c6c;">Card / Apple Pay total: ${money(q.card)} (includes 3% card processing fee)</td></tr>
</table></td></tr></table>`;
}

function shell(test: boolean, inner: string) {
  const bar = test ? `<tr><td bgcolor="#2a271f" style="padding:8px 28px;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#CFB87C;text-align:center;">Test — preview only</td></tr>` : "";
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>BioLinked Solutions</title></head>
<body style="margin:0;padding:0;background:#f3f2ef;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f3f2ef" style="background:#f3f2ef;"><tr><td align="center" style="padding:24px 10px;">
<table role="presentation" width="620" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="width:100%;max-width:620px;background:#ffffff;border:1px solid #e6e2d8;border-radius:10px;overflow:hidden;">
${bar}
<tr><td bgcolor="#111214" style="background:#111214;padding:24px 28px;border-bottom:3px solid #C9AE6A;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td valign="middle" width="56" style="padding-right:14px;"><img src="https://biolinkedsolutions.com/icon-192.png" width="48" height="48" alt="BioLinked" style="display:block;border:0;border-radius:8px;width:48px;height:48px;"></td>
<td valign="middle"><div style="font-family:Georgia,'Times New Roman',Times,serif;color:#CFB87C;font-size:18px;letter-spacing:.16em;line-height:1.1;">BIOLINKED</div><div style="font-family:Montserrat,Arial,Helvetica,sans-serif;color:#C9AE6A;font-size:10px;letter-spacing:.28em;padding-top:4px;">SOLUTIONS</div></td>
</tr></table></td></tr>
<tr><td style="padding:28px;">${inner}</td></tr>
<tr><td style="padding:16px 28px 22px;border-top:1px solid #f0ede5;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:12px;color:#7c7c7c;">BioLinked Solutions &nbsp;·&nbsp; <a href="mailto:admin@biolinkedsolutions.com" style="color:#7c7c7c;text-decoration:none;">admin@biolinkedsolutions.com</a></td></tr>
</table></td></tr></table></body></html>`;
}

const P = 'font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#2b2b2b;margin:0 0 16px;';

export type ClientEmail = { subject: string; html: string; text: string; cycles: string[]; quotes: { label: string; total: number; card: number }[] };

export function buildClientEmail(answers: Record<string, string>, test = false): ClientEmail {
  const first = String(answers["First Name"] || "").replace(/^\s*(\[test\]|test(?=\s|$))\s*/i, "").trim();
  const hi = first ? `Hi ${esc(first)},` : "Hi,";
  const sex = readSex(answers);
  const cycles = selectedCycles(answers);
  const T = test ? "[TEST] " : "";
  const h1 = (t: string) => `<h1 style="font-family:Georgia,'Times New Roman',Times,serif;font-size:23px;color:#111214;margin:0 0 14px;font-weight:600;">${t}</h1>`;
  const ruo = `<div style="margin-top:22px;padding:14px 16px;background:#f7f7f7;border:1px solid #e4e4e4;border-radius:6px;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:11.5px;line-height:1.55;color:#555;">${RUO}</div>`;

  if (!cycles.length) {
    const inner = `${h1("We received your intake")}
<p style="${P}">${hi}</p>
<p style="${P}">Thank you for completing your BioLinked intake. Our team has received it and will follow up with you by email with your starting research options.</p>
<p style="${P}">Questions in the meantime? Just reply to this email.</p>
${ruo}`;
    const text = `${first ? "Hi " + first + "," : "Hi,"}\n\nThank you for completing your BioLinked intake. Our team has received it and will follow up with you by email with your starting research options.\n\nResearch Use Only (RUO): research and educational reference only — not medical advice, diagnosis, or treatment. It has not been reviewed against your lab work, health conditions, or current medications.\n\nBioLinked Solutions`;
    return { subject: `${T}We received your BioLinked intake`, html: shell(test, inner), text, cycles: [], quotes: [] };
  }

  const quotes = cycles.flatMap((c) => cycleQuotes(c, sex));
  const priced = quotes.filter((q) => !q.note);
  const commit12 = wants12Month(answers);
  const primaryFocus = readPrimaryFocus(answers);
  const names = cycles.map((c) => c.name);
  const sexLabel = sex === "male" ? "Male" : sex === "female" ? "Female" : "";
  const pill = (t: string) => `<span style="display:inline-block;background:#f8f4ea;border:1px solid #dfd2b2;color:#7a6127;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:12px;font-weight:600;padding:5px 11px;border-radius:999px;margin:0 6px 6px 0;">${esc(t)}</span>`;
  const unknownNote = sex === "unknown" && cycles.some((c) => cycleQuotes(c, sex).length > 1)
    ? `<p style="${P}font-size:13px;color:#555;">Because your intake did not list Male or Female, both versions are shown below where they differ.</p>` : "";
  const inner = `${h1("Your Starting Research Protocol")}
<p style="${P}">${hi}</p>
<p style="${P}">Thank you for completing your BioLinked intake. Based on your selected focus area${cycles.length > 1 ? "s" : ""}${sexLabel ? " and profile" : ""}, here is your automated starting research reference and estimated quote${cycles.length > 1 ? " for each cycle" : ""}.</p>
<div style="margin:0 0 8px;">${names.map(pill).join("")}${sexLabel ? pill("Profile: " + sexLabel) : ""}${primaryFocus ? pill("Primary Focus: " + primaryFocus) : ""}${commit12 ? pill(COMMIT12_LABEL) : ""}</div>
${unknownNote}
${quotes.map(table).join("\n")}
<div style="margin:24px 0 6px;padding:16px 18px;background:#111214;border-radius:8px;border-left:3px solid #C9AE6A;"><p style="margin:0;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:13.5px;line-height:1.6;color:#f0f0f0;">${esc(CTA)}</p><p style="margin:8px 0 0;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#CFB87C;">${esc(CREDIT_NOTE)}</p></div>
${ruo}`;

  const tl: string[] = [first ? `Hi ${first},` : "Hi,", "", ...(commit12 ? [COMMIT12_LABEL + " — show me a full 12-month protocol.", ""] : []), "Thank you for completing your BioLinked intake. Here is your automated starting research reference and estimated quote.", ""];
  for (const q of quotes) {
    tl.push(q.label.toUpperCase());
    if (q.note) { tl.push(q.note, ""); continue; }
    for (const l of q.lines) { tl.push(`- ${l.name} — ${l.qtyText} — ${l.amount == null ? "" : money(l.amount)}`); if (l.desc) tl.push(`    ${l.desc}`); }
    tl.push(`Shipping (2-Day UPS) — ${money(q.shipping)}`);
    tl.push(`Estimated Total (Venmo / Zelle): ${money(q.total)}`);
    tl.push(`Card / Apple Pay total: ${money(q.card)} (includes 3% card processing fee)`, "");
  }
  if (primaryFocus) tl.splice(1, 0, "", "Primary Focus: " + primaryFocus);
  tl.push(CTA, CREDIT_NOTE, "", "Research Use Only (RUO): This automated summary is provided strictly for research and educational reference only — not medical advice, diagnosis, or treatment. It was generated directly from your selected focus areas and has not been reviewed against your lab work, health conditions, or current medications. Always consult a licensed healthcare provider before use.", "", "BioLinked Solutions");
  // Subject (Papi review 2026-12-16): never cut mid-word. 1–2 cycles listed; 3+ summarised.
  // A woman who picked only Holy Trinity gets no quote table, so no "Starting Research Quote".
  const subject = priced.length === 0
    ? `${T}Your BioLinked Intake — Custom Protocol Options`
    : names.length >= 3
    ? `${T}Your BioLinked Starting Research Quote — ${names.length} Selected Cycles`
    : `${T}Your BioLinked Starting Research Quote — ${names.join(", ")}`;
  return { subject, html: shell(test, inner), text: tl.join("\n"), cycles: names, quotes: priced.map((q) => ({ label: q.label, total: q.total, card: q.card })) };
}

// Where the client email goes. Test runs only ever go to the owner inbox.
export function clientRecipient(answers: Record<string, string>, test: boolean): string | null {
  const e = String(answers["Email"] || "").trim();
  if (test) return OWNER_EMAIL;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : null;
}
