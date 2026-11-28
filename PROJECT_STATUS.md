## 2026-11-28 — Todocia invoice header shipping-once
- Request: invoice tab header showed $514.95 by adding both quote totals, each with shipping; the cart already charged shipping once at $504.96.
- Paths: `tgonzales/index.html`, `tgonzales/sw.js`. Same renderPay adjustment as /jemery/.
- Checks: header and quoted-balance read $504.96 at 390 px; cart still $504.96; live verification after merge.

