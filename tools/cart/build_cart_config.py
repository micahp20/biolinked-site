#!/usr/bin/env python3
"""Build the ONE shared checkbox-cart config from the client pages' INV data.

Writes the same JSON to:
  cart-config.json                                         (read by portal-extras.js / applepay.js)
  supabase/functions/create-payment-intent/cart-config.json (bundled into the edge function)
Run from the repo root:  python3 tools/cart/build_cart_config.py [--check]
--check exits 1 if either file is missing or out of date (no writes).

Rules (AGENTS.md "Invoice cycle selection" + "Standard quote and order charges"):
- A client is in the cart if it has 2+ unpaid (due/quote) invoices, or is a legacy cart pilot.
- Per quote: merch = every line except Shipping lines and the standard BAC line
  (a single "BAC Water" line of exactly $4.99). Shipping ($9.99) and standard BAC
  ($4.99) are charged ONCE per order, and only if a selected quote carries them.
- Card / Apple Pay is offered only for clients listed in CARD below; the edge
  function charges round(base x 1.03) and never trusts a browser amount.
"""
import json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
LEGACY = ['dbarajas', 'lprice', 'eprice', 'jemery']
CARD = ['dbarajas', 'lprice', 'eprice', 'jemery']          # card + Apple Pay in the cart
OWN_SHEET = ['dbarajas']                                   # single quote opens the page's own sheet
SKIP = {'sample'}                                          # demo page, no amounts
SHIP, STD_BAC = 999, 499

def qid(label):
    m = re.match(r'Cycle (\d+)', label)
    return 'cycle-' + m.group(1) if m else re.sub(r'^-+|-+$', '', re.sub(r'[^a-z0-9]+', '-', label.lower()))

def cents(v): return int(round(float(v or 0) * 100))

def build():
    out = {'version': 1, 'shipping_cents': SHIP, 'standard_bac_cents': STD_BAC, 'card_fee_pct': 3, 'clients': {}}
    for d in sorted(p for p in ROOT.iterdir() if p.is_dir() and (p / 'index.html').exists()):
        if d.name in SKIP: continue
        m = re.search(r'^\s*(?:var|const|let) INV\s*=\s*(\[.*?\]);?\s*$', (d / 'index.html').read_text(), re.M)
        if not m: continue
        inv = json.loads(m.group(1))
        unpaid = [(i, o) for i, o in enumerate(inv) if o.get('status') in ('due', 'quote')]
        if len(unpaid) < 2 and d.name not in LEGACY: continue
        quotes = []
        for i, o in unpaid:
            items = o.get('items') or []
            if any(it.get('amt') is None for it in items): break
            ship = any(re.match(r'Shipping\b', it['n'], re.I) for it in items)
            std = [it for it in items if re.match(r'BAC Water\b', it['n'], re.I) and cents(it['amt']) == STD_BAC]
            bac = bool(std)
            merch = sum(cents(it['amt']) for it in items
                        if not re.match(r'Shipping\b', it['n'], re.I) and not (std and it is std[0]))
            if merch + (SHIP if ship else 0) + (STD_BAC if bac else 0) != cents(o.get('total')):
                break  # totals not itemized: leave this client out rather than guess
            quotes.append({'i': i, 'id': qid(o['label']), 'label': o['label'], 'merch': merch, 'bac': bac, 'ship': ship})
        else:
            if len({q['id'] for q in quotes}) != len(quotes): continue
            out['clients'][d.name] = {'card': d.name in CARD, 'own_sheet': d.name in OWN_SHEET, 'quotes': quotes}
    return json.dumps(out, indent=1, ensure_ascii=False) + '\n'

if __name__ == '__main__':
    text = build()
    targets = [ROOT / 'cart-config.json', ROOT / 'supabase/functions/create-payment-intent/cart-config.json']
    if '--check' in sys.argv:
        stale = [str(t.relative_to(ROOT)) for t in targets if not t.exists() or t.read_text() != text]
        print('stale: ' + ', '.join(stale) if stale else 'cart config up to date'); sys.exit(1 if stale else 0)
    for t in targets: t.write_text(text)
    print(len(json.loads(text)['clients']), 'cart clients:', ' '.join(json.loads(text)['clients']))
