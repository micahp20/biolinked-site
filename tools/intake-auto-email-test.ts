import { buildClientEmail, selectedCycles, readSex, clientRecipient, CYCLES, CTA } from "../supabase/functions/_shared/intake-protocol-email.ts";
import { writeFileSync, mkdirSync } from "node:fs";
mkdirSync("/workspace/intake-auto-email/out", { recursive: true });
let fail = 0;
const ok = (c: boolean, m: string) => { if (!c) { fail++; console.log("FAIL", m); } else console.log("ok  ", m); };
const labels = ["⚖️ Fat Loss","🧠 Cognitive Enhancement","🩹 Recovery & Healing","⏳ Longevity & Anti-Aging","✨ Sexual Health & Hormonal Balance","💪 Muscle Building","🌙 Sleep & Stress Relief","👑 Holy Trinity","⚡ Energy Stack","💎 Skin & Beauty"];
for (const l of labels) ok(selectedCycles({ Goals: l }).length === 1, "maps " + l);
ok(selectedCycles({ Goals: "Sleep & Stress" })[0]?.key === "sleep", "Sleep & Stress alias");
ok(selectedCycles({ Goals: "Skin &amp; Beauty" })[0]?.key === "skin", "entity alias");
ok(selectedCycles({ Goals: labels.join(", ") }).length === 10, "all 10 in one Goals string");
ok(selectedCycles({ "Primary Goal": "👑 Holy Trinity" })[0]?.key === "holy-trinity", "primary goal fallback");
ok(readSex({ Sex: "Female" }) === "female" && readSex({ Sex: "Male" }) === "male" && readSex({ Sex: "Prefer not to say" }) === "unknown", "sex parsing");

const expect: Record<string, Record<string, number>> = {
  "fat-loss": { any: 339.97 }, "cognitive": { any: 179.98 }, "recovery": { any: 179.97 },
  "longevity": { female: 1004.95, male: 1194.94 }, "sexual": { female: 119.97, male: 619.97 },
  "muscle": { any: 429.97 }, "sleep": { any: 184.97 }, "holy-trinity": { female: 1009.97, male: 1609.97 },
  "energy": { any: 164.98 }, "skin": { any: 119.97 },
};
for (const c of CYCLES) for (const sex of ["Female", "Male"]) {
  const e = buildClientEmail({ "First Name": "Testy", Goals: c.name, Sex: sex });
  const q = e.quotes[0];
  const exp = expect[c.key].any ?? expect[c.key][sex.toLowerCase()];
  ok(q.total === exp, `${c.name} ${sex}: ${q.total} (card ${q.card}) expected ${exp}`);
  writeFileSync(`/workspace/intake-auto-email/out/${c.key}-${sex.toLowerCase()}.html`, e.html);
}
const lon = buildClientEmail({ "First Name": "Sarah", Goals: "⏳ Longevity & Anti-Aging", Sex: "Female" });
ok(lon.quotes[0].card === 1035.10, "longevity female card " + lon.quotes[0].card);
ok(lon.html.includes("Glutathione 1500 mg (12-month supply)") && lon.html.includes("HGH 40 IU (12-month supply)"), "12-month labels");
ok(lon.html.includes("9 vials") && !lon.html.includes("13 vials"), "female HGH 9");
ok(lon.html.includes(CTA.replace(/'/g, "&#39;")) || lon.html.includes(CTA), "CTA present");
ok(/Research Use Only \(RUO\)/.test(lon.html) && lon.html.includes("has not been reviewed against your lab work, health conditions, or current medications"), "RUO");
ok(!/micah/i.test(lon.html + lon.text + lon.subject), "no personal name");
ok(!/\b\d+(\.\d+)?u\b|recon|BAC mL|fasted|\bMon\b|\bmL\b(?<!Water)/i.test(lon.text.replace(/BAC Water \d+ mL/g,"")), "no dosing jargon");
const lm = buildClientEmail({ Goals: "Longevity & Anti-Aging", Sex: "Male" });
ok(lm.html.includes("13 vials") && lm.quotes[0].card === 1230.79, "male HGH 13 card " + lm.quotes[0].card);
const lu = buildClientEmail({ Goals: "Longevity & Anti-Aging", Sex: "Prefer not to say" });
ok(lu.quotes.length === 2 && lu.quotes[0].total === 1004.95 && lu.quotes[1].total === 1194.94, "unknown sex longevity shows both");
const sf = buildClientEmail({ Goals: "✨ Sexual Health & Hormonal Balance, 👑 Holy Trinity", Sex: "Female" });
ok(!sf.html.includes("Testosterone"), "female no testosterone");
const sm = buildClientEmail({ Goals: "✨ Sexual Health & Hormonal Balance, 👑 Holy Trinity", Sex: "Male" });
ok((sm.html.match(/Testosterone Cyp/g) || []).length === 2, "male testosterone in both");
const multi = buildClientEmail({ "First Name": "[TEST] Auto Email", Goals: "⏳ Longevity & Anti-Aging, 💎 Skin & Beauty", Sex: "Female" }, true);
ok(multi.quotes.length === 2 && multi.quotes[0].total === 1004.95 && multi.quotes[1].total === 119.97, "multi sections " + JSON.stringify(multi.quotes));
ok(multi.subject.startsWith("[TEST] ") && !multi.html.includes("[TEST] Auto Email") && multi.html.includes("Hi Auto Email,"), "test subject + name cleaned: " + multi.subject);
writeFileSync("/workspace/intake-auto-email/out/live-test-preview.html", multi.html);
const fb = buildClientEmail({ "First Name": "Jo", Goals: "Something else", Sex: "Male" });
ok(fb.cycles.length === 0 && fb.html.includes("We received your intake") && !fb.html.includes("Estimated Total"), "fallback");
writeFileSync("/workspace/intake-auto-email/out/fallback.html", fb.html);
writeFileSync("/workspace/intake-auto-email/out/unknown-longevity.html", lu.html);
writeFileSync("/workspace/intake-auto-email/out/male-sexual-ht.html", sm.html);
ok(clientRecipient({ Email: "real@example.com" }, true) === "admin@biolinkedsolutions.com", "test goes to owner");
ok(clientRecipient({ Email: "real@example.com" }, false) === "real@example.com", "real goes to client");
ok(clientRecipient({ Email: "bad" }, false) === null, "invalid email skipped");
console.log(fail ? `${fail} FAILED` : "ALL PASS");
