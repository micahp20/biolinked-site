#!/usr/bin/env python3
"""Build the order-form catalog overlay (removed items, Master prices, one TRT card).

The order forms (/product-line/, every client page's Order/Shop cart) read live
rows from Supabase pl_products. This overlay is applied on top of those rows in
the browser (bl-portal-shop.js, product-line/index.html) AND on the server
(supabase/functions/portal-stripe-checkout) so the card / Apple Pay total always
uses the same price the client saw. It never writes to pl_products or inventory.

Source of truth for prices: the Master Dosing Google Sheet (tab "Untitled").
Update MASTER_SELL below from that sheet, run this script, then redeploy
portal-stripe-checkout. Outputs (all generated, do not hand-edit):
  order-catalog.json
  supabase/functions/portal-stripe-checkout/order-catalog.json
  the ORDER-CATALOG block inside bl-portal-shop.js and product-line/index.html
"""
import json, pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parents[2]

# pl_products ids no longer carried (owner list, 2026-12-01)
HIDE = {
    15: "5-AMINO-1MQ - 10mg", 33: "5-AMINO-1MQ - 5mg", 31: "Cerebrolysin - 60mg",
    41: "Cortagen: 20mg", 42: "FOX04: 10mg", 17: "GLOW - 70mg",
    2: "HGH 24iu", 32: "HGH 36iu", 38: "Humanin - 10mg", 94: "Mazdutide - 10mg",
    20: "MOTS-C - 10mg", 18: "MOTS-C - 20mg", 50: "Retatrutide - 20mg",
    49: "Retatrutide - 40mg", 3: "L-Carnitine 600mg", 16: "SS-31 - 10mg",
    23: "Tirzepatide - 10mg", 81: "Wolverine 2.0 - Cartalax/TB-500/BPC-157 20mg",
}
# All testosterone cypionate cards collapse into one generic card (no brands).
TRT_LABEL = "TRT Cypionate 250 mg/mL \u00b7 10 mL"
TRT_MEMBERS = [90, 103, 43]   # Cypiomax, Powerbolic Testo-C, Testosterone cypionate 250mg
TRT_CANONICAL = 103

# Master Dosing sheet "Sell" column (tab Untitled), read 2026-12-01.
# pl_products id -> (Master compound / vial, sell price). None = Master row has no sell price.
MASTER_SELL = {
    27: ("5-Amino-1MQ 50 mg", 50), 71: ("Adamax 10 mg", 45), 40: ("Adamax 5 mg", 25),
    83: ("AHK-Cu 100 mg", 25), 59: ("AOD-9604 5 mg", 25), 19: ("BAC Water 10 mL", 4.99),
    89: ("BAC Water 30 mL", 9.99), 62: ("BPC-157 + TB-500 10 mg", 30), 1: ("BPC-157 10 mg", 25),
    53: ("Cagrilintide 10 mg", 40), 29: ("Cartalax 20 mg", 25), 4: ("CJC-1295 / Ipamorelin 10 mg (5/5)", 45),
    8: ("DSIP 10 mg", 25), 7: ("Epithalon 50 mg", 50), 25: ("GHK-Cu 50 mg", 25),
    5: ("Glutathione 1500 mg", 25), 22: ("HCG 5000 iu", 25), 82: ("HGH 40 iu", 45),
    28: ("IGF-1 LR3 1 mg", 50), 37: ("Kisspeptin-10 10 mg", 25), 21: ("KLOW 80 mg", 60),
    63: ("KPV 10 mg", 25), 55: ("Melanotan I 10 mg", 25), 9: ("MOTS-c 40 mg", 50),
    67: ("N-Acetyl Adamax Amidate 5 mg", 35), 66: ("N-Acetyl Selank Amidate 30 mg", 40),
    65: ("N-Acetyl Semax Amidate 30 mg", 40), 72: ("Oxytocin 10 mg", 25), 35: ("P21 5 mg", 55),
    30: ("PE-22-28 10 mg", 25), 13: ("Pinealon 10 mg", 25), 60: ("Pinealon 20 mg", 25),
    39: ("PT-141 10 mg", 25), 26: ("Retatrutide 30 mg", 50), 45: ("Retatrutide 60 mg", 100),
    24: ("Selank 10 mg", 25), 10: ("Semax 10 mg", 25), 61: ("Semax 30 mg", 45),
    52: ("SLU-PP-332 5 mg", 35), 44: ("SS-31 50 mg", 50), 12: ("Tesamorelin 20 mg", 60),
    74: ("Tesofensine tablets", 120), 51: ("Testagen 20 mg", 40), 46: ("Thymosin Alpha-1 5 mg", 35),
    56: ("Tirzepatide 30 mg", 50), 34: ("VIP 10 mg", 30), 36: ("Vesugen 20 mg", 30), 73: ("Vilon 10 mg", 40),
}
TRT_PRICE = 75  # Master "TRT Cypionate 250 mg/mL \u00b7 10 mL"

# Client pages that keep their old catalog (owner: do not touch Vanessa's page).
EXEMPT_CLIENTS = ["vbernal-quintana"]


def build():
    return {
        "version": 1,
        "source": "Master Dosing Google Sheet, tab Untitled (2026-12-01)",
        "hide": sorted(HIDE),
        "prices": {str(k): v[1] for k, v in sorted(MASTER_SELL.items()) if v[1] is not None},
        "merge": [{"label": TRT_LABEL, "canonical": TRT_CANONICAL, "members": TRT_MEMBERS,
                   "price": TRT_PRICE, "hk": "testosterone"}],
        "exempt": EXEMPT_CLIENTS,
    }


def patch_block(path, js):
    p = ROOT / path
    s = p.read_text()
    pat = re.compile(r"/\*ORDER-CATALOG:BEGIN\*/.*?/\*ORDER-CATALOG:END\*/", re.S)
    block = "/*ORDER-CATALOG:BEGIN*/var BL_OC=" + js + ";/*ORDER-CATALOG:END*/"
    if not pat.search(s):
        sys.exit("marker block missing in " + path)
    n = pat.sub(lambda m: block, s, count=1)
    if n != s:
        p.write_text(n)
    return n != s


if __name__ == "__main__":
    cat = build()
    compact = json.dumps(cat, separators=(",", ":"), ensure_ascii=False)
    pretty = json.dumps(cat, indent=1, ensure_ascii=False) + "\n"
    for f in ("order-catalog.json", "supabase/functions/portal-stripe-checkout/order-catalog.json"):
        (ROOT / f).write_text(pretty)
    for f in ("bl-portal-shop.js", "product-line/index.html"):
        print(f, "updated" if patch_block(f, compact) else "unchanged")
