"""Step 9 (current-task parity): project V3's seed onto the current site's data shapes.

The current site is `1_V2. SørenAndThorne` at `release-2026-11-21`, which Task 1 v3 runs on.
Task 1 v3's fact generator reads five files from it:

  data/shop-system/shops.json         shop records
  data/shop-system/stock-export.json  {exportedAt, stock: slug -> shop -> size -> count}
  data/shop-system/movements.jsonl    one movement per line
  data/shop-system/reservations.json  reservations, in V2's Reservation shape
  src/data/products.json              the catalog, in listing order

This script builds those five files from a V3 checkout. It assembles V3's world the way V3 loads it,
then keeps what touches the 40 carried products:

  - shop system (shop-system/seed.ts, readSeed): the export is stock-export.json merged with
    stock-2026-11.json; movements are movements.jsonl + movements-2026-q4.json (sorted by time),
    then + movements-history.json (sorted again); reservations are reservations.json +
    reservations-2026-q4.json; shops are shops.json, passed through.
  - catalog (server/db/index.ts): products.json are the carried records at positions 0..39;
    autumn-products.json are the new ones; every slug's final position comes from
    catalog-order.json.

The carried 40 are the records in server/db/seed/products.json. Selection is by product, not by
file: every export row, movement and reservation in the assembled world that names a carried
product is kept, wherever it came from. So a generated movement or reservation that touched a
carried product would show up in the projection, and in its diff against V2.

Reservations are cut down to V2's Reservation type (src/lib/types.ts at the tag): top-level
ref, code, name, phone, when, createdAt, items; per line slug, size, storeId, qty, collectedAt.
Every dropped field is counted in the log. Key order and JSON formatting follow V2's files, so the
outputs can be byte-compared.

--window keeps only movements after the export (exportedAt < at), the span live stock reads.

Usage:
  python3 -I project_v3_to_v2.py <V3 checkout> <out site dir> [--window]
Writes the five files under <out site dir> plus projection_log.json.
"""

import datetime as dt
import json
import pathlib
import sys
from collections import Counter

V2_RESERVATION_KEYS = ['ref', 'code', 'name', 'phone', 'when', 'createdAt', 'items']
V2_LINE_KEYS = ['slug', 'size', 'storeId', 'qty', 'collectedAt']


def instant(s):
    return dt.datetime.fromisoformat(s.replace('Z', '+00:00'))


def load(path):
    return json.loads(path.read_text(encoding='utf8'))


def dump_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, indent=2, ensure_ascii=False) + '\n', encoding='utf8')


def main(argv):
    args = [a for a in argv if not a.startswith('--')]
    window = '--window' in argv
    if len(args) != 2:
        sys.exit(__doc__)
    v3 = pathlib.Path(args[0])
    out = pathlib.Path(args[1])
    seed = v3 / 'shop-system' / 'seed'
    db = v3 / 'server' / 'db' / 'seed'
    log = {'v3': str(v3), 'window': window, 'checks': {}, 'dropped': {}}

    # ---- Catalog, as server/db/index.ts seeds it ----
    catalog = load(db / 'products.json')
    autumn = load(db / 'autumn-products.json')
    order = load(db / 'catalog-order.json')
    position = {p['slug']: i for i, p in enumerate(catalog)}
    for p in autumn:
        position.setdefault(p['slug'], order.index(p['slug']) if p['slug'] in order else -1)
    for i, slug in enumerate(order):
        if slug in position:
            position[slug] = i
    carried = [p['slug'] for p in catalog]
    carried_set = set(carried)
    projected_products = sorted(catalog, key=lambda p: position[p['slug']])
    log['checks']['carried_products'] = len(carried)
    log['checks']['carried_isNew'] = sum(1 for p in catalog if p.get('isNew'))
    log['checks']['autumn_products'] = len(autumn)
    log['checks']['autumn_overlapping_carried'] = sorted(carried_set & {p['slug'] for p in autumn})
    log['checks']['catalog_order_length'] = len(order)
    log['checks']['catalog_order_missing'] = sorted(set(position) - set(order))
    log['checks']['carried_relative_order_kept'] = [p['slug'] for p in projected_products] == carried

    # ---- Shop system, as shop-system/seed.ts readSeed assembles it ----
    shops = load(seed / 'shops.json')
    exported = load(seed / 'stock-export.json')
    autumn_stock = load(seed / 'stock-2026-11.json')
    dupes = sorted(set(autumn_stock) & set(exported['stock']))
    if dupes:
        raise SystemExit('Duplicate inventory (readSeed would throw): ' + ', '.join(dupes))
    merged_stock = {**exported['stock'], **autumn_stock}
    exported_at = instant(exported['exportedAt'])

    rows = [json.loads(l) for l in (seed / 'movements.jsonl').read_text(encoding='utf8').splitlines() if l]
    sources = [('movements.jsonl', r) for r in rows]
    sources += [('movements-2026-q4.json', r) for r in load(seed / 'movements-2026-q4.json')]
    sources.sort(key=lambda x: instant(x[1]['at']))  # stable, like Array.prototype.sort
    history = seed / 'movements-history.json'
    if history.exists():
        sources += [('movements-history.json', r) for r in load(history)]
        sources.sort(key=lambda x: instant(x[1]['at']))

    reservations = [('reservations.json', r) for r in load(seed / 'reservations.json')]
    reservations += [('reservations-2026-q4.json', r) for r in load(seed / 'reservations-2026-q4.json')]

    # ---- Projection onto the carried 40 ----
    stock_rows = {slug: v for slug, v in merged_stock.items() if slug in carried_set}
    log['checks']['export_rows_carried'] = len(stock_rows)
    log['checks']['carried_missing_from_export'] = sorted(carried_set - set(stock_rows))
    log['checks']['export_rows_not_in_catalog'] = sorted(set(merged_stock) - set(position))
    projected_export = {'exportedAt': exported['exportedAt'], 'stock': stock_rows}

    kept = [(src, m) for src, m in sources if m['slug'] in carried_set]
    by_source = Counter(src for src, _ in kept)
    post = [(src, m) for src, m in kept if instant(m['at']) > exported_at]
    log['checks']['movements_assembled'] = len(sources)
    log['checks']['movements_on_carried_by_source'] = dict(by_source)
    log['checks']['movements_on_carried_after_export_by_source'] = dict(Counter(src for src, _ in post))
    log['checks']['movements_on_carried_before_export_by_type'] = dict(
        Counter(m['type'] for _, m in kept if instant(m['at']) <= exported_at))
    if window:
        kept = post
    projected_movements = [m for _, m in kept]

    chosen = [(src, r) for src, r in reservations if any(i['slug'] in carried_set for i in r['items'])]
    log['checks']['reservations_assembled'] = len(reservations)
    log['checks']['reservations_on_carried_by_source'] = dict(Counter(src for src, _ in chosen))
    log['checks']['reservations_on_carried_refs'] = [r['ref'] for _, r in chosen]
    log['checks']['reservations_with_mixed_lines'] = [
        r['ref'] for _, r in chosen if not all(i['slug'] in carried_set for i in r['items'])]
    refs = Counter(r['ref'] for _, r in reservations)
    log['checks']['duplicate_refs'] = sorted(ref for ref, n in refs.items() if n > 1)
    dropped_top, dropped_line = Counter(), Counter()
    projected_reservations = []
    for _, r in chosen:
        dropped_top.update(k for k in r if k not in V2_RESERVATION_KEYS)
        rec = {k: v for k, v in r.items() if k in V2_RESERVATION_KEYS}
        lines = []
        for i in r['items']:
            dropped_line.update(k for k in i if k not in V2_LINE_KEYS)
            lines.append({k: v for k, v in i.items() if k in V2_LINE_KEYS})
        rec['items'] = lines
        projected_reservations.append(rec)
    log['dropped'] = {'reservation': dict(dropped_top), 'line': dict(dropped_line)}

    # ---- Write ----
    dump_json(out / 'data/shop-system/shops.json', shops)
    dump_json(out / 'data/shop-system/stock-export.json', projected_export)
    p = out / 'data/shop-system/movements.jsonl'
    p.write_text(''.join(json.dumps(m, ensure_ascii=False) + '\n' for m in projected_movements), encoding='utf8')
    dump_json(out / 'data/shop-system/reservations.json', projected_reservations)
    dump_json(out / 'src/data/products.json', projected_products)
    log['written'] = {
        'shops': len(shops), 'export_rows': len(stock_rows), 'movements': len(projected_movements),
        'reservations': len(projected_reservations), 'products': len(projected_products)}
    dump_json(out / 'projection_log.json', log)
    print(json.dumps(log['written']))


if __name__ == '__main__':
    main(sys.argv[1:])
