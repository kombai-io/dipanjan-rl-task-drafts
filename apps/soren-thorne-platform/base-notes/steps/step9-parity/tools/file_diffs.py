"""Step 9: diff each projected file against V2's own at the tag.

For each of the five files the generator reads: sha256 of V2's file and of each projection, whether
they're byte-identical, and, where they aren't, what differs (movement lines only on one side, by
type, source span and effect on live stock; JSON paths that differ).

Usage: python3 -I file_diffs.py <V2 tree> <out.json> <label>=<projected site> [<label>=<site> ...]
"""

import datetime as dt
import hashlib
import json
import pathlib
import sys
from collections import Counter

FILES = ['data/shop-system/shops.json', 'data/shop-system/stock-export.json',
         'data/shop-system/movements.jsonl', 'data/shop-system/reservations.json', 'src/data/products.json']


def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def paths(a, b, at=''):
    if type(a) is not type(b):
        return [at or '/']
    if isinstance(a, dict):
        out = []
        for k in list(a) + [k for k in b if k not in a]:
            if k not in a or k not in b:
                out.append(f'{at}/{k}')
            else:
                out += paths(a[k], b[k], f'{at}/{k}')
        if not out and list(a) != list(b):
            out.append(f'{at} (key order)')
        return out
    if isinstance(a, list):
        if len(a) != len(b):
            return [f'{at} (length {len(a)} vs {len(b)})']
        out = []
        for n, (x, y) in enumerate(zip(a, b)):
            out += paths(x, y, f'{at}/{n}')
        return out
    return [] if a == b else [at]


def main(argv):
    v2 = pathlib.Path(argv[0])
    out_path = pathlib.Path(argv[1])
    sites = dict(x.split('=', 1) for x in argv[2:])
    exported_at = dt.datetime.fromisoformat(
        json.loads((v2 / FILES[1]).read_text())['exportedAt'].replace('Z', '+00:00'))
    report = {}
    for f in FILES:
        a = v2 / f
        entry = {'v2_sha256': sha(a), 'projections': {}}
        for label, site in sites.items():
            b = pathlib.Path(site) / f
            e = {'sha256': sha(b), 'byte_identical': a.read_bytes() == b.read_bytes()}
            if not e['byte_identical']:
                if f.endswith('.jsonl'):
                    la = [l for l in a.read_text().splitlines() if l]
                    lb = [l for l in b.read_text().splitlines() if l]
                    only_b = Counter(lb) - Counter(la)
                    only_a = Counter(la) - Counter(lb)
                    rows = [json.loads(l) for l in only_b.elements()]
                    ats = [dt.datetime.fromisoformat(r['at'].replace('Z', '+00:00')) for r in rows]
                    e.update({
                        'v2_lines': len(la), 'projected_lines': len(lb),
                        'only_in_projection': sum(only_b.values()), 'only_in_v2': sum(only_a.values()),
                        'only_in_projection_by_type': dict(Counter(r['type'] for r in rows)),
                        'only_in_projection_span': [min(r['at'] for r in rows), max(r['at'] for r in rows)] if rows else None,
                        'only_in_projection_after_export': sum(1 for t in ats if t > exported_at),
                        'common_lines_same_order': [l for l in lb if l in set(la)] == la,
                    })
                else:
                    ps = paths(json.loads(a.read_text()), json.loads(b.read_text()))
                    e.update({'differing_paths': len(ps), 'sample_paths': ps[:12],
                              'differing_leaf_names': dict(Counter(p.rsplit('/', 1)[-1] for p in ps))})
            entry['projections'][label] = e
        report[f] = entry
    out_path.write_text(json.dumps(report, indent=2) + '\n')
    for f, entry in report.items():
        print(f, ' | '.join(f"{k}: {'identical' if v['byte_identical'] else 'DIFFERS'}" for k, v in entry['projections'].items()))


if __name__ == '__main__':
    main(sys.argv[1:])
