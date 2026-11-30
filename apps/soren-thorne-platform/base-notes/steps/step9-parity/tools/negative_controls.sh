#!/usr/bin/env bash
# Step 9 negative controls: prove the comparison catches a real change. Each control copies the
# main projection (proj-full) from a finished run_step9.sh work dir, plants one change of the kind
# seed_constraints.md §2 forbids, reruns the generator and the comparison, and expects a mismatch.
#
#   bash negative_controls.sh <work dir from run_step9.sh>
#
#   N1  a generated hold on a scenario piece after the export: polo M at Red Hook, Sat 14 Nov 11am
#   N2  a generated sale on a carried piece no scenario reads: one movement after the export
#   N3  the catalog order changed: the first two carried products that are both at Fort Greene at
#       clock A swap places (a swap across buckets, here vs elsewhere, changes no fact)
set -uo pipefail
WORK=$1
TOOLS=$(cd "$(dirname "$0")" && pwd)
cd "$WORK"
plant() {  # <name> <python body acting on site dir d>
  rm -rf "neg-$1"; cp -R proj-full "neg-$1"
  python3 -I -c "import json,pathlib,sys; d=pathlib.Path(sys.argv[1]); $2" "neg-$1"
}
plant N1 "p=d/'data/shop-system/movements.jsonl'; p.write_text(p.read_text()+json.dumps({'at':'2026-11-14T16:00:00.000Z','shop':'red-hook','slug':'cashmere-polo-jumper','size':'M','qty':-1,'type':'hold','ref':'ST-ZZ01'})+'\n')"
plant N2 "scen={'brushed-alpaca-crewneck','cashmere-polo-jumper','pleated-wool-trousers','fine-knit-midi-dress','suede-shoulder-bag','breton-long-sleeve','double-faced-wool-coat','wide-leg-selvedge-jeans','quilted-liner-jacket','ribbed-merino-cardigan','cashmere-crewneck','lambswool-scarf','heavy-jersey-tee'}; ex=json.loads((d/'data/shop-system/stock-export.json').read_text())['stock']; slug,shop,size=next((s,h,z) for s,b in ex.items() if s not in scen for h,zs in b.items() if h=='fort-greene' for z,n in zs.items() if n>0); print('N2 sells',slug,size,'at',shop); p=d/'data/shop-system/movements.jsonl'; p.write_text(p.read_text()+json.dumps({'at':'2026-11-20T17:00:00.000Z','shop':shop,'slug':slug,'size':size,'qty':-1,'type':'sale'})+'\n')"
plant N3 "h=json.loads(pathlib.Path('baseline/facts.json').read_text())['clocks']['sat-14-nov-2pm']['listings']['L-all']['here'][:2]; print('N3 swaps',*h); p=d/'src/data/products.json'; x=json.loads(p.read_text()); i,j=[[q['slug'] for q in x].index(s) for s in h]; x[i],x[j]=x[j],x[i]; p.write_text(json.dumps(x,indent=2,ensure_ascii=False)+'\n')"
all_caught=0
for n in N1 N2 N3; do
  TZ=America/New_York node --experimental-strip-types --no-warnings gen/generate_facts.mjs "neg-$n" "out/neg-$n" > "out/neg-$n.generator.log" 2>&1
  echo "generator on neg-$n: exit $? ($(tail -1 "out/neg-$n.generator.log"))"
  if [ ! -f "out/neg-$n/facts.json" ]; then
    echo "  caught: the generator stopped ($(grep -c '^FAILED' "out/neg-$n.generator.log") invariants failed, then $(grep -m1 -o '^[A-Za-z]*Error.*' "out/neg-$n.generator.log"))"
  elif python3 -I "$TOOLS/compare_facts.py" baseline/facts.json "out/neg-$n/facts.json" "out/compare-neg-$n.json" > "out/neg-$n.compare.log"; then
    echo "  NOT CAUGHT: $n"; all_caught=1
  else
    echo "  caught: $(head -1 "out/neg-$n.compare.log" | sed 's/^[^:]*: //')"
    grep -c MISMATCH "out/neg-$n.compare.log" | sed 's/^/  mismatching units: /'
  fi
done
exit $all_caught
