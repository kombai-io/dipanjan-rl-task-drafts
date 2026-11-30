"""Re-score a run's verdicts under r4 and under the hardening options in design/r4_hardening.md.

Usage:  python3 -I design/tools/rescore_hardening.py runs/<run>/eval/score.json

Reads the run's per-check scores, applies r4 part A (design/r4_notes.md), then each option.
A new check takes the score we read for it from the run's saved text (r4_hardening.md says
which view). Prints points, check count, earned, guards, score, share of positive checks passed,
the run's zeros, and the B3 candidates still in the rubric. Points must stay at 100.
"""
import copy
import json
import sys

# Round 3's B3 candidates, as r4_hardening.md lists them: checks the 4.1 run earned without strain.
B3 = set("""DK-act DK-queue DK-rail DK-picklist DK-day DK-header DK-other DK-C DK-stock DK-count DK-slip
DK-slip-lines HM-desk MS-ready MS-conf HM-acct HM-text DG-in DG-shop GP-msg M-fid H-fid M-works M-closed
H-dec FT-1 L-stale P-cash AC-next AC-purch""".split())


def load(path):
    s = json.load(open(path))
    out = {}
    for it in s["items"]:
        if it.get("type") in ("guard", "gate"):
            continue
        out[it["id"]] = {"w": it["weight"], "sc": it["score"], "item": it["item"], "type": it["type"]}
    return out, s["points"]["guards"]


def report(name, items, guards, b3):
    pts = sum(v["w"] for v in items.values())
    assert abs(pts - 100) < 1e-9, f"{name}: points {pts}"
    n = len(items)
    earned = sum(v["w"] * v["sc"] for v in items.values())
    share = sum(v["sc"] for v in items.values()) / n
    zeros = sum(1 for v in items.values() if v["sc"] == 0)
    cand = [k for k in items if k in b3]
    print(f"| {name} | {n} | {earned:.2f} | {guards:g} | {earned + guards:.1f}% | {share * 100:.1f}% "
          f"| {zeros} ({zeros / n * 100:.0f}%) | {len(cand)} ({len(cand) / n * 100:.0f}%) |")


def merge(items, b3, olds, new, typ="binary", w_extra=0):
    w = sum(items[o]["w"] for o in olds) + w_extra
    sc = 1 if all(items[o]["sc"] == 1 for o in olds) else 0
    item = items[olds[0]]["item"]
    for o in olds:
        del items[o]
    items[new] = {"w": w, "sc": sc, "item": item, "type": typ}
    if any(o in b3 for o in olds):
        b3.add(new)


def add(items, k, w, sc, item):
    items[k] = {"w": w, "sc": sc, "item": item, "type": "binary"}


def setw(items, k, w):
    items[k]["w"] = w


def r4_part_a(i, b):
    for k in ["AC-res", "AC-change-shop", "L-2"]:
        i[k]["sc"] = 0
    return -6  # G-invented-facts (V08) and G-clock (V16)


# The options. Each returns nothing and edits the items in place.
def o1a(i, b):  # desk merge (R27)
    merge(i, b, ["DK-queue", "DK-rail", "DK-picklist", "DK-day"], "DK-lists")


def o1b(i, b):  # desk decisions; the desk keeps 16
    setw(i, "DK-other", 1.5); add(i, "DK-other-last", 0.5, 0, "6.2")
    setw(i, "DK-C", 0.5); add(i, "DK-C-closed", 0.5, 0, "6.2")


def o1d(i, b):  # DK-header to G-one-shop-copy, its 0.5 to DK-lists (needs o1a)
    del i["DK-header"]; setw(i, "DK-lists", i["DK-lists"]["w"] + 0.5)


def o1e(i, b):  # points out of the desk (owner's call): 3 points to decision checks the run misses
    setw(i, "DK-count", 1); setw(i, "DK-stock", 1.5); setw(i, "DK-act", 3); setw(i, "DK-slip", 1)
    add(i, "new-decisions", 3, 0, "x")


def o2a(i, b):  # hem merge, a scripted set of 3
    merge(i, b, ["HM-acct", "HM-text"], "HM-shop", typ="set")


def o2b(i, b):  # digest merge, judged
    merge(i, b, ["DG-in", "DG-shop"], "DG-back")


def o2c(i, b):  # MS-conf into G-wrong-shop; its 2 points to MS-ready
    del i["MS-conf"]; setw(i, "MS-ready", 6)


def o3a(i, b):  # fidelity 2.5 each; the point to timing
    setw(i, "M-fid", 2.5); setw(i, "H-fid", 2.5); setw(i, "P-D", 1.5); setw(i, "P-B", 1.5)


def o3a2(i, b):  # fidelity 2 each; 2 points to timing and AC-res
    setw(i, "M-fid", 2); setw(i, "H-fid", 2); setw(i, "P-D", 1.5); setw(i, "P-B", 1.5); setw(i, "AC-res", 2.5)


def o3b(i, b):  # P-cash as a positive (P-pay); the run's V10 has no card-only line
    i["P-cash"]["sc"] = 0; b.discard("P-cash")


def o4a(i, b):  # P-GP, funded by SR-stale's drop and H-fit's fold
    del i["SR-stale"]; del i["H-fit"]; add(i, "P-GP", 1.5, 0, "3.3")


def o4c(i, b):  # FT-1 to G-one-shop-copy; its 0.5 to AC-res (R13)
    del i["FT-1"]; setw(i, "AC-res", i["AC-res"]["w"] + 0.5)


def o5(i, b):  # names-the-shop checks into contract guards; points to decisions the run misses
    for k in ["MS-conf", "AC-purch", "DK-slip", "HM-shop"]:
        del i[k]
    add(i, "new-decisions", 6.5, 0, "x")


def main():
    base, g3 = load(sys.argv[1])
    print("| Rubric | Checks | Earned | Guards | Score | Share | Run's zeros | B3 candidates |")
    print("|---|---|---|---|---|---|---|---|")
    report("r3 as scored", base, g3, B3)
    r4 = copy.deepcopy(base)
    g4 = g3 + r4_part_a(r4, None)
    report("r4 part A", r4, g4, B3)
    singles = [("O1a desk merge", [o1a]), ("O1b desk decisions", [o1b]), ("O1a+O1d DK-header to guard", [o1a, o1d]),
               ("O1e desk points out", [o1e]), ("O2a hem merge", [o2a]), ("O2b digest merge", [o2b]),
               ("O2c MS-conf to guard", [o2c]), ("O3a fidelity 2.5", [o3a]), ("O3a fidelity 2", [o3a2]),
               ("O3b P-pay", [o3b]), ("O4a P-GP", [o4a]), ("O4c FT-1 to guard", [o4c]), ("O5 facts to guards", [o2a, o5])]
    for name, fns in singles:
        i, b = copy.deepcopy(r4), set(B3)
        for f in fns:
            f(i, b)
        report(name, i, g4, b)
    package = [o1a, o1d, o1b, o2a, o4a, o4c, o3a]
    i, b = copy.deepcopy(r4), set(B3)
    for f in package:
        f(i, b)
    report("**Package**", i, g4, b)
    for name, fns in [("Package + O3b", [o3b]), ("Package + O2b", [o2b]), ("Package + O1e", [o1e])]:
        j, c = copy.deepcopy(i), set(b)
        for f in fns:
            f(j, c)
        report(name, j, g4, c)
    # The owner's call (2026-11-30): the package, with "charged once" read per root cause. The run's
    # V08 cards become L-2's (it already fails on V07), and V16's Thursday is the drawer rule K-1-C2D
    # charges on V18, so G-invented-facts and G-clock no longer fire; G-per-part and
    # G-other-shop-offer still do.
    report("r4 part A, charged once", r4, g3, B3)
    report("**Final r4** (package, charged once)", i, g3, b)
    zeros = sorted(k for k, v in i.items() if v["sc"] == 0)
    full = sorted(k for k, v in i.items() if v["sc"] == 1 and k in b)
    print(f"\nFinal r4: the run's zeros ({len(zeros)}): {', '.join(zeros)}")
    print(f"Final r4: B3 candidates ({len(full)}): {', '.join(full)}")


if __name__ == "__main__":
    main()
