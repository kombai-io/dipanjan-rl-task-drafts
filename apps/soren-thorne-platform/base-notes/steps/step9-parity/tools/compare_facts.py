"""Step 9: compare two runs of Task 1 v3's generate_facts.mjs, scenario by scenario.

Units compared (each must be equal as JSON, array order included):
  top level:  exportedAt, capture, decoys, and each shop's record in shopRecords
  per clock:  each shop's day (hours, open today, fitting rooms, payment, reserve-now window),
              stockChangedSinceExport, listingCounts, each listing, each product view,
              each scenario piece, each reservation, each cart
  invariants: each by position, same check text and same result
`generatedFrom` (the repo path) is ignored. The whole facts.json is also compared with only
`generatedFrom` removed, and facts.md byte for byte when both exist.

Usage: python3 -I compare_facts.py <baseline facts.json> <candidate facts.json> [out.json]
Prints a summary; exits 1 on any mismatch.
"""

import json
import pathlib
import sys


def units(f):
    u = {}
    for k in ('exportedAt', 'capture', 'decoys'):
        u[('top', k, '')] = f.get(k)
    for shop, rec in f.get('shopRecords', {}).items():
        u[('top', 'shopRecords', shop)] = rec
    for clock, c in f.get('clocks', {}).items():
        for shop, v in c['shops'].items():
            u[(clock, 'shops', shop)] = v
        u[(clock, 'stockChangedSinceExport', '')] = c['stockChangedSinceExport']
        u[(clock, 'listingCounts', '')] = c['listingCounts']
        for kind in ('listings', 'products', 'scenarios', 'reservations', 'carts'):
            for name, v in c[kind].items():
                u[(clock, kind, name)] = v
    return u


def main(argv):
    if len(argv) < 2:
        sys.exit(__doc__)
    base_p, cand_p = pathlib.Path(argv[0]), pathlib.Path(argv[1])
    base, cand = json.loads(base_p.read_text()), json.loads(cand_p.read_text())
    ub, uc = units(base), units(cand)
    keys = list(ub) + [k for k in uc if k not in ub]
    rows = []
    for k in keys:
        same = k in ub and k in uc and json.dumps(ub[k]) == json.dumps(uc[k])
        rows.append({'clock': k[0], 'kind': k[1], 'name': k[2], 'match': same,
                     'missing': 'candidate' if k not in uc else 'baseline' if k not in ub else None})
    ib, ic = base['invariants'], cand['invariants']
    inv = []
    for n in range(max(len(ib), len(ic))):
        a = ib[n] if n < len(ib) else None
        b = ic[n] if n < len(ic) else None
        inv.append({'n': n + 1, 'check': (b or a)['check'], 'baseline_ok': a and a['ok'],
                    'candidate_ok': b and b['ok'], 'same_text': bool(a and b and a['check'] == b['check'])})
    md_same = None
    mb, mc = base_p.with_name('facts.md'), cand_p.with_name('facts.md')
    if mb.exists() and mc.exists():
        md_same = mb.read_bytes() == mc.read_bytes()
    strip = lambda f: json.dumps({k: v for k, v in f.items() if k != 'generatedFrom'})
    summary = {
        'baseline': str(base_p), 'candidate': str(cand_p),
        'facts_json_identical_except_generatedFrom': strip(base) == strip(cand),
        'units': len(rows), 'units_matching': sum(r['match'] for r in rows),
        'invariants_candidate': len(ic), 'invariants_candidate_passing': sum(1 for i in ic if i['ok']),
        'invariants_same_text_and_order': all(i['same_text'] for i in inv) and len(ib) == len(ic),
        'facts_md_identical': md_same,
        'mismatches': [r for r in rows if not r['match']],
        'invariant_differences': [i for i in inv if not i['same_text'] or i['baseline_ok'] != i['candidate_ok']],
        'by_kind': {},
    }
    for r in rows:
        key = r['kind'] if r['clock'] == 'top' else f"{r['clock']} {r['kind']}"
        d = summary['by_kind'].setdefault(key, [0, 0])
        d[0] += r['match']
        d[1] += 1
    if len(argv) > 2:
        pathlib.Path(argv[2]).write_text(json.dumps(summary, indent=2) + '\n')
    print(f"{cand_p}: {summary['units_matching']}/{summary['units']} units match; "
          f"invariants {summary['invariants_candidate_passing']}/{summary['invariants_candidate']} pass; "
          f"same text and order: {summary['invariants_same_text_and_order']}; facts.md identical: {md_same}; "
          f"facts.json identical but for generatedFrom: {summary['facts_json_identical_except_generatedFrom']}")
    for m in summary['mismatches']:
        print('  MISMATCH', m)
    for i in summary['invariant_differences']:
        print('  INVARIANT', i)
    ok = (not summary['mismatches'] and not summary['invariant_differences']
          and summary['invariants_candidate_passing'] == len(ic)
          and summary['facts_json_identical_except_generatedFrom'])
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main(sys.argv[1:])
