#!/usr/bin/env bash
# Step 9 (current-task parity run) for Søren & Thorne at scale. Read-only on every repo it names.
#
#   bash run_step9.sh <V3 repo> <V3 ref> <V2 repo> <V2 tag> <Task 1 v3 facts dir> <work dir>
#
# 1. Clones V3 at <ref> into <work>/v3 and exports V2 at <tag> into <work>/v2 (git reads use
#    GIT_OPTIONAL_LOCKS=0; nothing is written to either repo).
# 2. Projects V3's seed onto V2's data shapes twice: all movements on the carried 40 (proj-full,
#    the main run) and only those after the export (proj-window). Each gets V2's src/lib.
#    proj-v3logic is proj-full with V3's packages/shared/pickup.ts and stock.ts in src/lib.
# 3. Runs a scratch copy of Task 1 v3's generate_facts.mjs on V2 and on each projection.
# 4. Compares each facts.json with Task 1 v3's committed facts.json, diffs the projected files
#    against V2's, and checks §2's new line fields on V3's carried reservations (extra).
# 5. Runs the negative controls (negative_controls.sh): three planted changes that must be caught.
# Exit 0 only if every comparison matches, the line fields pass and every control is caught.
set -uo pipefail
V3_REPO=$1; V3_REF=$2; V2_REPO=$3; V2_TAG=$4; FACTS_DIR=$5; WORK=$(mkdir -p "$6" && cd "$6" && pwd)
TOOLS=$(cd "$(dirname "$0")" && pwd)
export GIT_OPTIONAL_LOCKS=0
# Only clear an empty folder or one an earlier run of this script made.
if [ -n "$(ls -A "$WORK")" ] && [ ! -f "$WORK/out/run_info.txt" ]; then
  echo "refusing to clear $WORK: not empty and not an earlier step 9 work dir" >&2; exit 2
fi
rm -rf "$WORK"; mkdir -p "$WORK/out"
cd "$WORK"

git clone -q --no-checkout "$V3_REPO" v3 && git -C v3 checkout -q "$V3_REF"
mkdir v2 && git -C "$V2_REPO" archive "$V2_TAG" | tar -x -C v2
{
  echo "v3_ref=$V3_REF"
  echo "v3_commit=$(git -C v3 rev-parse HEAD)"
  echo "v3_tree=$(git -C v3 rev-parse 'HEAD^{tree}')"
  echo "v3_repo_main=$(git -C "$V3_REPO" rev-parse main)"
  echo "v2_tag=$V2_TAG"
  echo "v2_commit=$(git -C "$V2_REPO" rev-parse "$V2_TAG^{commit}")"
  echo "generator_sha256=$(shasum -a 256 "$FACTS_DIR/generate_facts.mjs" | cut -d' ' -f1)"
  echo "baseline_facts_sha256=$(shasum -a 256 "$FACTS_DIR/facts.json" | cut -d' ' -f1)"
  echo "node=$(node --version)"
  echo "run_at=$(date -u +%Y-%m-%dT%H:%M:%SZ)"
} > out/run_info.txt

mkdir gen baseline
cp "$FACTS_DIR/generate_facts.mjs" gen/
cp "$FACTS_DIR/facts.json" "$FACTS_DIR/facts.md" baseline/

python3 -I "$TOOLS/project_v3_to_v2.py" v3 proj-full
python3 -I "$TOOLS/project_v3_to_v2.py" v3 proj-window --window
for d in proj-full proj-window; do mkdir -p "$d/src/lib" && cp v2/src/lib/*.ts "$d/src/lib/"; done
cp -R proj-full proj-v3logic
cp v3/packages/shared/pickup.ts v3/packages/shared/stock.ts proj-v3logic/src/lib/

status=0
for site in v2 proj-full proj-window proj-v3logic; do
  TZ=America/New_York node --experimental-strip-types --no-warnings gen/generate_facts.mjs "$site" "out/$site" \
    > "out/$site.generator.log" 2>&1
  echo "generator on $site: exit $? ($(tail -1 "out/$site.generator.log"))"
done
for site in v2 proj-full proj-window proj-v3logic; do
  python3 -I "$TOOLS/compare_facts.py" baseline/facts.json "out/$site/facts.json" "out/compare-$site.json" || status=1
done
python3 -I "$TOOLS/file_diffs.py" v2 out/file_diffs.json proj-full=proj-full proj-window=proj-window
cp proj-full/projection_log.json out/projection_log-full.json
cp proj-window/projection_log.json out/projection_log-window.json
TZ=America/New_York node --experimental-strip-types --no-warnings "$TOOLS/check_line_fields.mjs" v3 out/line_fields.json || status=1
bash "$TOOLS/negative_controls.sh" "$WORK" || status=1
echo "step 9: $([ $status = 0 ] && echo PASS || echo FAIL) on $(git -C v3 rev-parse --short HEAD)"
exit $status
