import { buildClientEmail, selectedCycles, readSex, clientRecipient, wants12Month, CYCLES, CTA, HT_WOMEN_NOTE } from "../supabase/functions/_shared/intake-protocol-email.ts";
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
  "fat-loss": { any: 339.97 }, "cognitive": { any: 229.98 }, "recovery": { any: 179.97 },
  "longevity": { female: 1004.95, male: 1194.94 }, "sexual": { female: 119.97, male: 569.97 },
  "muscle": { any: 379.97 }, "sleep": { any: 184.97 }, "holy-trinity": { female: 0, male: 1609.97 },
  "energy": { any: 214.98 }, "skin": { any: 119.97 },
};
for (const c of CYCLES) for (const sex of ["Female", "Male"]) {
  const e = buildClientEmail({ "First Name": "Testy", Goals: c.name, Sex: sex });
  if (c.key === "holy-trinity" && sex === "Female") { ok(e.quotes.length === 0 && e.html.includes("men-only stack") && !e.html.includes("Estimated Total"), "HT female: note only, no quote"); writeFileSync("/workspace/intake-auto-email/out/holy-trinity-female.html", e.html); continue; }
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

// 2026-12-16 (Micah pt1475u): Armo $2/tab, AHK-Cu 50 mg, 12-month commitment badge.
const cog = buildClientEmail({ Goals: "Cognitive Enhancement", Sex: "Male" });
ok(cog.quotes[0].total === 229.98 && cog.quotes[0].card === 236.88 && cog.html.includes("$100.00"), "cognitive armo $2/tab totals " + JSON.stringify(cog.quotes));
const en = buildClientEmail({ Goals: "Energy Stack", Sex: "Female" });
ok(en.quotes[0].total === 214.98 && en.quotes[0].card === 221.43, "energy armo $2/tab totals " + JSON.stringify(en.quotes));
const sk = buildClientEmail({ Goals: "Skin & Beauty", Sex: "Female" });
ok(sk.html.includes("AHK-Cu 50 mg") && !sk.html.includes("AHK-Cu 100 mg") && sk.quotes[0].total === 119.97, "skin AHK-Cu 50 mg " + JSON.stringify(sk.quotes));
ok(wants12Month({ "12-Month Commitment": "Yes — show me a full 12-month protocol" }) && !wants12Month({ "12-Month Commitment": "No" }) && !wants12Month({}), "commitment parsing");
const all = buildClientEmail({ "First Name": "[TEST] All 10 Cycles", Goals: labels.join(", "), Sex: "Prefer not to say", "12-Month Commitment": "Yes — show me a full 12-month protocol" }, true);
ok(all.cycles.length === 10, "all 10 cycles");
ok(all.html.includes("12-Month Commitment Requested") && all.text.includes("12-Month Commitment Requested"), "12-month badge shown");
ok(all.html.includes("Longevity &amp; Anti-Aging — Women") && all.html.includes("Longevity &amp; Anti-Aging — Men"), "prefer not to say shows women + men longevity");
ok(!all.html.includes("Holy Trinity — Women") && !all.html.includes("Holy Trinity — Men") && all.html.includes("Holy Trinity (Men Only)") && all.html.includes("Sexual Health &amp; Hormonal Balance — Women") && all.html.includes("Sexual Health &amp; Hormonal Balance — Men"), "prefer not to say: HT men-only section once, both sexual");
ok(!all.html.includes("AHK-Cu 100 mg") && !/micah/i.test(all.html + all.text), "all-10 email: AHK 50 + no personal name");
const nob = buildClientEmail({ Goals: "Fat Loss", Sex: "Male", "12-Month Commitment": "No" });
ok(!nob.html.includes("12-Month Commitment Requested"), "no badge when not checked");
writeFileSync("/workspace/intake-auto-email/out/all-10-commit.html", all.html);
console.log("all-10 quotes:", JSON.stringify(all.quotes));
console.log(fail ? fail + " FAILED" : "ALL PASS (incl. 12-month)");

// 2026-12-16 (Micah pt1477u): remove AOD from Muscle Building, Kisspeptin women-only, Holy Trinity men only.
for (const sex of ["Female", "Male", "Prefer not to say"]) {
  const m = buildClientEmail({ Goals: "💪 Muscle Building", Sex: sex });
  ok(!m.html.includes("AOD") && m.quotes.length === 1 && m.quotes[0].total === 379.97 && m.quotes[0].card === 391.37, `muscle \${sex}: no AOD, \${JSON.stringify(m.quotes)}`);
}
const sxm = buildClientEmail({ Goals: "✨ Sexual Health & Hormonal Balance", Sex: "Male" });
ok(!sxm.html.includes("Kisspeptin") && sxm.html.includes("Testosterone Cyp") && sxm.html.includes("Oxytocin") && sxm.html.includes("PT-141") && sxm.quotes[0].total === 569.97 && sxm.quotes[0].card === 587.07, "sexual male: no Kisspeptin " + JSON.stringify(sxm.quotes));
const sxf = buildClientEmail({ Goals: "✨ Sexual Health & Hormonal Balance", Sex: "Female" });
ok(sxf.html.includes("Kisspeptin-10 10 mg") && sxf.quotes[0].total === 119.97, "sexual female: Kisspeptin kept " + JSON.stringify(sxf.quotes));
const sxu = buildClientEmail({ Goals: "✨ Sexual Health & Hormonal Balance", Sex: "Prefer not to say" });
ok(sxu.quotes.length === 2 && sxu.quotes[0].total === 119.97 && sxu.quotes[1].total === 569.97, "sexual unknown: women + men " + JSON.stringify(sxu.quotes));
for (const l of ["👑 Holy Trinity", "👑 Holy Trinity (Men Only)", "Holy Trinity (Men Only)", "Holy Trinity"]) ok(selectedCycles({ Goals: l })[0]?.key === "holy-trinity", "HT label maps: " + l);
const htm = buildClientEmail({ Goals: "👑 Holy Trinity (Men Only)", Sex: "Male" });
ok(htm.quotes.length === 1 && htm.quotes[0].label === "Holy Trinity (Men Only)" && htm.quotes[0].total === 1609.97 && htm.quotes[0].card === 1658.27 && htm.html.includes("Testosterone Cyp"), "HT male " + JSON.stringify(htm.quotes));
const htf = buildClientEmail({ Goals: "👑 Holy Trinity (Men Only)", Sex: "Female" });
ok(htf.quotes.length === 0 && htf.html.includes(HT_WOMEN_NOTE) && htf.text.includes(HT_WOMEN_NOTE) && !htf.html.includes("Retatrutide") && !htf.html.includes("Estimated Total"), "HT female: polite men-only note, no quote");
ok(htf.cycles.length === 1 && htf.html.includes("Your Starting Research Protocol"), "HT female still gets protocol email");
const htu = buildClientEmail({ Goals: "👑 Holy Trinity", Sex: "Prefer not to say" });
ok(htu.quotes.length === 1 && htu.quotes[0].label === "Holy Trinity (Men Only)" && htu.quotes[0].total === 1609.97 && !htu.html.includes("both versions"), "HT unknown: men-only section only " + JSON.stringify(htu.quotes));
const htf2 = buildClientEmail({ Goals: "👑 Holy Trinity, 💎 Skin & Beauty", Sex: "Female" });
ok(htf2.quotes.length === 1 && htf2.quotes[0].total === 119.97 && htf2.html.includes("men-only stack"), "HT + skin female: skin quote + HT note " + JSON.stringify(htf2.quotes));
ok(!/micah/i.test(htf.html + htm.html + sxm.html), "no personal name");
writeFileSync("/workspace/intake-auto-email/out/ht-female-note.html", htf.html);
writeFileSync("/workspace/intake-auto-email/out/ht-unknown.html", htu.html);
writeFileSync("/workspace/intake-auto-email/out/sexual-male.html", sxm.html);
console.log(fail ? fail + " FAILED" : "ALL PASS (incl. pt1477u)");

// 2026-12-16 (Micah pt1482u): 1-line compound descriptions + intake quick wins (Papi review).
import { describe as descOf, isTestIntake, CREDIT_NOTE } from "../supabase/functions/_shared/intake-protocol-email.ts";
{
  const missing: string[] = [];
  for (const c of CYCLES) for (const it of c.items) if (!descOf(it.name)) missing.push(it.name);
  ok(missing.length === 0 && !!descOf("BAC Water 30 mL"), "every cycle compound + BAC has a description " + missing.join(", "));
  for (const [, d] of (await import("../supabase/functions/_shared/intake-protocol-email.ts")).DESCRIPTIONS) {
    const w = d.split(/\s+/).length;
    ok(w >= 8 && w <= 16 && !/\b\d+(\.\d+)?\s?(u|iu|mg|mcg|ml)\b|recon|fasted|\bMon\b/i.test(d), `desc ok (${w}w): ${d}`);
  }
  const allNames: string[] = [];
  for (const sex of ["Female", "Male", "Prefer not to say"]) {
    const e = buildClientEmail({ "First Name": "Sarah", Goals: labels.join(", "), Sex: sex, "Primary Goal": "⏳ Longevity & Anti-Aging" });
    const rows = [...e.html.matchAll(/<span style="font-weight:600;">([^<]+)<\/span>(<div class="item-sub"[^>]*>([^<]*)<\/div>)?/g)];
    ok(rows.length > 0 && rows.every((r) => r[3] && r[3].trim()), `${sex}: every table row has .item-sub (${rows.length} rows)`);
    ok(e.html.includes("Primary Focus: Longevity &amp; Anti-Aging"), sex + ": primary focus pill");
    ok(e.html.includes(CREDIT_NOTE) && e.text.includes(CREDIT_NOTE), sex + ": $19.99 credit note");
    ok(!/BAC Water[^<]*<\/span>[\s\S]{0,400}?<td[^>]*>\d+ vials?<\/td>/.test(e.html), sex + ": BAC not in vials");
    ok(/BAC Water \d+ mL[\s\S]{0,600}?\d+ bottles?/.test(e.html) && /BAC Water \d+ mL — \d+ bottles?/.test(e.text), sex + ": BAC in bottles");
    ok(e.html.includes("Glutathione 1500 mg (12-month supply)") && e.html.includes("HGH 40 IU (12-month supply)"), sex + ": 12-month supply labels kept");
    ok(!/micah/i.test(e.html + e.text + e.subject), sex + ": no personal name");
    ok(!/\b\d+(\.\d+)?u\b|recon|fasted/i.test(e.text), sex + ": no dosing jargon");
    if (sex === "Female") { writeFileSync("/workspace/intake-auto-email/out/desc-all-female.html", e.html); console.log("subject:", e.subject); }
  }
  ok(isTestIntake({ "First Name": "Testa" }) === false && isTestIntake({ "First Name": "Testy" }) === false && isTestIntake({ "Electronic Signature": "Testa Rossi" }) === false, "Testa NOT flagged as test");
  ok(isTestIntake({ "First Name": "[TEST] Sarah" }) === true && isTestIntake({ "First Name": "test" }) === true && isTestIntake({ "First Name": "Test User" }) === true && isTestIntake({ "Electronic Signature": "[test] Bob" }) === true, "[TEST] / standalone test flagged");
  const testa = buildClientEmail({ "First Name": "Testa", Goals: "Fat Loss" });
  ok(testa.html.includes("Hi Testa,"), "Testa greeting kept");
  const allSub = buildClientEmail({ Goals: labels.join(", "), Sex: "Female" }, true);
  ok(allSub.subject === "[TEST] Your BioLinked Starting Research Quote — 10 Selected Cycles", "3+ cycles subject: " + allSub.subject);
  const two = buildClientEmail({ Goals: "⏳ Longevity & Anti-Aging, 💎 Skin & Beauty", Sex: "Female" });
  ok(two.subject === "Your BioLinked Starting Research Quote — Longevity & Anti-Aging, Skin & Beauty", "2 cycles subject: " + two.subject);
  const one = buildClientEmail({ Goals: "Fat Loss", Sex: "Female" });
  ok(one.subject === "Your BioLinked Starting Research Quote — Fat Loss", "1 cycle subject: " + one.subject);
  const htf3 = buildClientEmail({ Goals: "👑 Holy Trinity (Men Only)", Sex: "Female" });
  ok(htf3.subject === "Your BioLinked Intake — Custom Protocol Options", "female-only HT subject: " + htf3.subject);
  const htf4 = buildClientEmail({ Goals: "👑 Holy Trinity (Men Only), 💎 Skin & Beauty", Sex: "Female" });
  ok(htf4.subject.startsWith("Your BioLinked Starting Research Quote"), "female HT + skin keeps quote subject: " + htf4.subject);
  const pf2 = buildClientEmail({ Goals: "Fat Loss", "Primary Focus": "⚖️ Fat Loss" });
  ok(pf2.html.includes("Primary Focus: Fat Loss"), "Primary Focus key works");
  const pf0 = buildClientEmail({ Goals: "Fat Loss" });
  ok(!pf0.html.includes("Primary Focus:"), "no primary focus pill when absent");
}
console.log(fail ? fail + " FAILED" : "ALL PASS (incl. pt1482u descriptions + quick wins)");
