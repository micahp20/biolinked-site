#!/usr/bin/env python3
"""Rewrite the baked-in compound definitions on every client page from assets/bl-definitions.json.

Touches ONLY definition prose:
  * <p class="bl-compound-definition"><strong>Label.</strong> text</p>  -> entry label + short
  * templated role lines ("<Label> <old generic role>") and the old
    "Unpaid research reference; not an individualized treatment instruction." line -> entry role
  * hedging filler paragraphs/sentences listed in FILLER
  * "SubQ · clinician review required" -> "SubQ"
Never touches doses, units, schedules, recon, prices, invoices, cart or payment code.
Usage: apply_definitions.py [--dry] [--old-protocol-copy /path/to/old/protocol-copy.js]
"""
import json, os, re, sys, subprocess, glob
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
DEFS = json.load(open(os.path.join(REPO, 'assets', 'bl-definitions.json'), encoding='utf-8'))
ORDER = list(DEFS.keys())
RX = {k: re.compile(DEFS[k]['match'], re.I) for k in ORDER}
def find(name):
    s = str(name or '').strip()
    for k in ORDER:
        if RX[k].search(s): return DEFS[k]
    return None

DRY = '--dry' in sys.argv
OLD = sys.argv[sys.argv.index('--old-protocol-copy') + 1] if '--old-protocol-copy' in sys.argv else '/tmp/protocol-copy.orig.js'
old_entries = json.loads(subprocess.check_output(['node', '-e', 'const p=require(%r);console.log(JSON.stringify(p.entries.map(e=>({key:e.key,label:e.label,role:e.role}))))' % OLD]))

# old templated "<label> <role>" phrase -> new phrase
ROLE_SWAP = []
for e in old_entries:
    new = DEFS.get(e['key'])
    if not new: continue
    ROLE_SWAP.append((e['label'] + ' ' + e['role'], new['label'] + ' ' + new['role']))
ROLE_SWAP.sort(key=lambda x: -len(x[0]))

FILLER = [
    ('<p>Saved-cycle catalog option for clinician review; not a treatment recommendation.</p>', ''),
    (' Research reference only, pending clinician review.', ''),
    (' Mechanistic overlap does not establish the safety or effectiveness of combining them, and clinician review is required before use.', ''),
    (' These roles explain the rationale for grouping the compounds; the safety and effectiveness of this exact combination have not been established.', ''),
    (' Shared-pathway effects can overlap, so the grouping itself does not establish an added benefit.', ''),
    (' Overlap is not evidence of additional benefit from combining products.', ''),
    (' Shared goals do not by themselves establish an added benefit from combining them.', ''),
    ('SubQ \u00b7 clinician review required', 'SubQ'),
    ('SubQ \\u00b7 clinician review required', 'SubQ'),
    (' driver and the main compound in this 52-week plan.', ' driver in this 52-week plan.'),
    ('tissue repair, and the only compound', 'tissue repair and is the only compound'),
    ('A copper-peptide component associated with skin and scalp research. Human evidence, especially for hair growth, is limited and formulation dependent. These descriptions do not establish safety or effectiveness for injectable use.', 'AHK-Cu supports hair growth and skin.'),
]

DEF_RX = re.compile(r'(<p class=(\\?)"bl-compound-definition\2">)<strong>(.*?)</strong>(.*?)(</p>)', re.S)
ROLE_RX = re.compile(r'(<p class=(\\?)"bl-compound-role\2"><strong>(Role in (?:this|your) (?:plan|quote|order):)</strong>\s*)(.*?)(</p>)', re.S)
UNPAID = 'Unpaid research reference; not an individualized treatment instruction.'

def esc_for(ctx_backslash, s):
    return s  # texts use curly quotes/apostrophes only, safe in JSON, JS and HTML contexts

stats = {'files': 0, 'defs': 0, 'roles': 0, 'filler': 0, 'unmatched': {}}
def label_name(strong):
    t = re.sub(r'<[^>]+>', '', strong).strip()
    if len(t) > 70:  # whole definition was put inside <strong>
        t = t.split('.')[0]
    return t.rstrip('.').strip()

def fix(s, slug):
    n0 = s
    def d(m):
        name = label_name(m.group(3))
        e = find(name)
        if not e:
            stats['unmatched'][name] = stats['unmatched'].get(name, 0) + 1
            return m.group(0)
        new = m.group(1) + '<strong>' + e['label'] + '.</strong> ' + e['short'] + m.group(5)
        if new != m.group(0): stats['defs'] += 1
        return new
    s = DEF_RX.sub(d, s)
    # Unpaid placeholder role -> role from the definition just before it
    def r(m):
        body = m.group(4)
        if body.strip() == UNPAID:
            prev = s_cur[max(0, m.start() - 1500):m.start()]
            dm = list(DEF_RX.finditer(prev))
            e = find(label_name(dm[-1].group(3))) if dm else None
            if e:
                stats['roles'] += 1
                return m.group(1) + e['label'] + ' ' + e['role'] + '.' + m.group(5)
        return m.group(0)
    s_cur = s
    s = ROLE_RX.sub(r, s)
    for a, b in ROLE_SWAP:
        if a in s:
            stats['roles'] += s.count(a); s = s.replace(a, b)
    for a, b in FILLER:
        if a in s:
            stats['filler'] += s.count(a); s = s.replace(a, b)
    return s

changed = []
for f in sorted(glob.glob(os.path.join(REPO, '*', 'index.html')) + glob.glob(os.path.join(REPO, '*', '*', 'index.html'))):
    rel = os.path.relpath(f, REPO)
    if rel.startswith(('index/', 'tools/', 'node_modules/')): continue
    s = open(f, encoding='utf-8').read()
    if 'bl-compound-definition' not in s and 'clinician review required' not in s and 'Saved-cycle catalog option' not in s: continue
    n = fix(s, rel.split('/')[0])
    if n != s:
        changed.append(rel)
        if not DRY: open(f, 'w', encoding='utf-8').write(n)
stats['files'] = len(changed)
print(json.dumps(stats, indent=1, ensure_ascii=False))
open('/tmp/defs_changed_pages.txt', 'w').write('\n'.join(changed) + '\n')
