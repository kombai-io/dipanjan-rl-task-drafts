"""Build rubric.json from rubric.md and scoring.md.

Usage, from the task's tests folder or anywhere:  python3 -I build/build_task.py

rubric.json holds one record per check, guard and gate: the tags from rubric.md's tables, the
note under each, the items and sections they sit in, and the judge-call groups and the help-page
cap from scoring.md. The markdown is the source: edit it and rerun this script.

The judge-call builder (build_judge_calls.py) imports section(), tables() and expand_views() from
this file, here and in a run's snapshot (build/ beside task/).
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
# In the task folder this file is tests/build/; in a run's snapshot it's build/, beside task/tests/.
TESTS = HERE.parent if (HERE.parent / "rubric.md").exists() else HERE.parent / "task" / "tests"
ID_RE = r"(?:M|H|FT|L|SR|W|P|A|K|F|AC|MS|HM|DG|GP|DK|G)-[A-Za-z0-9-]*[A-Za-z0-9]|G1"
REVISION = 3
TYPES = {"binary", "3-level", "set"}


def section(text, prefix):
    lines = text.splitlines()
    start = level = None
    for i, line in enumerate(lines):
        m = re.match(r"^(#+) ", line)
        if not m:
            continue
        if start is None and line.startswith(prefix):
            start, level = i, len(m.group(1))
        elif start is not None and len(m.group(1)) <= level:
            return "\n".join(lines[start:i])
    return "\n".join(lines[start:]) if start is not None else ""


def subsections(text, level):
    """Split text into (heading, body) at headings of exactly `level` #s."""
    parts = re.split(rf"^(?={'#' * level} )", text, flags=re.M)
    return [(p.splitlines()[0], p) for p in parts if p.startswith("#" * level + " ")]


def tables(text):
    out, cur = [], []
    for line in text.splitlines() + [""]:
        s = line.strip()
        if s.startswith("|"):
            cur.append([c.strip() for c in s.strip("|").split("|")])
        elif cur:
            if len(cur) >= 2:
                out.append((cur[0], cur[2:]))
            cur = []
    return out


def parse_block(block):
    """A #### note: labelled bullets (with their sub-bullets), unlabelled lines, and the raw text."""
    fields, extra, cur = {}, [], None
    for line in block.splitlines()[1:]:
        if not line.strip():
            cur = None
            continue
        m = re.match(r"^- \*\*([^*]+?)\*\*:?\s?(.*)$", line)
        if m:
            label = m.group(1).rstrip(":").strip()
            fields[label] = m.group(2).strip()
            cur = label
        elif line.startswith("  ") and cur:
            fields[cur] += "\n" + line.strip()
        elif line.startswith("- "):
            extra.append(line[2:].strip())
            cur = None
        else:
            extra.append(line.strip())
            cur = None
    return fields, extra


MAPPED = {"Basis", "Met", "Met (script)", "Partial", "Not met", "Why", "Only when", "Fires when", "Doesn't fire", "Strict pass"}


def details(fields, block_ids):
    """Labelled lines that have no field of their own; other items' lines in a shared note are left out."""
    return {k: v for k, v in fields.items() if k not in MAPPED and k not in block_ids} or None


def ids_in_heading(heading, order):
    head = heading[5:].split(" · ")[0]
    m = re.match(rf"^({ID_RE}) to ({ID_RE})$", head)
    if m:
        a, b = order.index(m.group(1)), order.index(m.group(2))
        return order[a:b + 1]
    return re.findall(ID_RE, head)


def expand_views(cell):
    found = set()
    for a, b in re.findall(r"V(\d\d)\s*[–-]\s*V(\d\d)", cell):
        found |= {f"V{n:02d}" for n in range(int(a), int(b) + 1)}
    return sorted(found | set(re.findall(r"V\d\d", cell)))


def number(cell):
    v = float(cell.replace("−", "-").replace("–", "-"))
    return int(v) if v == int(v) else v


def build_json(rubric, scoring):
    clocks = {}
    for header, rows in tables(section(rubric, "## 1. Reference")):
        if header[:2] == ["", "Clock"]:
            for r in rows:
                clocks[r[0].strip("*")] = {"clock": r[1], "now": r[2].strip("`")}

    groups, group_table = {}, {}
    for header, rows in tables(section(scoring, "### 7.1")):
        if header[:2] != ["Group", "Checks"]:
            continue
        for r in rows:
            name = r[0].replace("*", "")
            gnum = name.split()[0]
            ids = re.findall(ID_RE, r[1])
            for i in ids:
                groups[i] = gnum
            label = re.sub(r"\s*\(\d+\)\s*$", "", name.split(None, 1)[1]) if " " in name else name
            group_table[gnum] = {"name": label, "checks": ids, "views": expand_views(r[2])}

    # scoring.md §3: "- **The help-page cap:** G-clock, … subtract 1, not their full points, when every
    # instance that fires the guard is on the help page (V26)." The scorer reads the same line.
    caps = []
    m = re.search(r"^- \*\*The help-page cap:\*\* (.+?) subtract (\d+(?:\.\d+)?)(?:, not their [^,]+)?, "
                  r"when every instance that fires the guard is on the help page \(([^)]*)\)\.", scoring, re.M)
    if m:
        caps.append({"id": "help-page", "points": -number(m.group(2)),
                     "guards": list(dict.fromkeys(re.findall(r"G-[A-Za-z0-9-]*[A-Za-z0-9]", m.group(1)))),
                     "views": list(dict.fromkeys(re.findall(r"V\d+", m.group(3))))})

    decided = {}
    where_of = {"From the run's diff": "diff", "From the repo's checks": "checks", "In the guard call": "guard call", "In each group call": "own views"}
    for line in section(scoring, "### 7.3").splitlines():
        m = re.match(r"^- \*\*(From the run's diff|From the repo's checks|In the guard call|In each group call)", line)
        if not m:
            continue
        for i in re.findall(ID_RE, line):
            decided.setdefault(i, [])
            if where_of[m.group(1)] not in decided[i]:
                decided[i].append(where_of[m.group(1)])

    items, surfaces, items_index = [], {}, {}
    for heading, body in subsections(section(rubric, "## 2. Checks"), 3):
        surface = re.sub(r"^### \d+\.\d+ ", "", heading)
        pre = body.split("\n#### ", 1)[0]
        rows = []
        for header, trows in tables(pre):
            if header[:3] == ["ID", "Item", "Check"]:
                rows = [dict(zip(header, r)) for r in trows]
        keep, in_tags = [], False
        for line in pre.splitlines()[1:]:
            if line.startswith("| ID | Item | Check |"):
                in_tags = True
            elif in_tags and not line.startswith("|"):
                in_tags = False
            if not in_tags:
                keep.append(line)
        surfaces[surface] = "\n".join(keep).strip()
        order = [r["ID"] for r in rows]
        blocks, block_ids = {}, {}
        for _, b in subsections(body, 4):
            ids = ids_in_heading(b.splitlines()[0], order)
            for i in ids:
                blocks[i] = b.strip()
                block_ids[i] = set(ids)
        for r in rows:
            cid = r["ID"]
            if r["Type"] not in TYPES:
                raise SystemExit(f"{cid}: type {r['Type']!r} isn't binary, 3-level or set")
            block = blocks.get(cid, "")
            if not block:
                raise SystemExit(f"{cid}: no note in rubric.md")
            fields, extra = parse_block(block)
            item_id, _, item_title = r["Item"].partition(" ")
            items_index.setdefault(item_id, {"title": item_title, "section": surface, "checks": []})["checks"].append(cid)
            scripted = r["S/J"] == "S"
            pts = number(r["Pts"])
            items.append({
                "id": cid,
                "kind": "check",
                "type": r["Type"],
                "title": r["Check"],
                "surface": surface,
                "section": surface,
                "item": item_id,
                "item_title": item_title,
                "weight": pts,
                "points": pts,
                "score_role": "points",
                "set_check": False,
                "scripted": scripted,
                "cluster": None,
                "critical": False,
                "reask_on": None,
                "check": "deterministic" if scripted else "judge",
                "basis": r["Basis"],
                "source": fields.get("Basis", ""),
                "origin": r["Origin"],
                "taxonomy": r["Family"],
                "views": expand_views(r["Views"]),
                "states": [c.strip() for c in r["Clock"].split(",") if c.strip()],
                "clocks": [c.strip() for c in r["Clock"].split(",") if c.strip()],
                "reads": r["Reads"],
                "group": "S" if scripted else groups.get(cid),
                "only_when": fields.get("Only when"),
                "met": fields.get("Met") or fields.get("Met (script)"),
                "partial": fields.get("Partial"),
                "not_met": fields.get("Not met"),
                "justification": fields.get("Why"),
                "specific": fields.get(cid),
                "details": details(fields, block_ids.get(cid, {cid})),
                "rules": extra or None,
                "note": block,
            })

    sec = section(rubric, "## 3. Guards")
    grows = []
    for header, trows in tables(sec.split("\n#### ", 1)[0]):
        if header[:2] == ["ID", "Fires when"]:
            grows = [dict(zip(header, r)) for r in trows]
    gblocks = {b.splitlines()[0][5:].split(" · ")[0]: b.strip() for _, b in subsections(sec, 4)}
    for r in grows:
        gid = r["ID"]
        block = gblocks.get(gid, "")
        fields, extra = parse_block(block)
        where = decided.get(gid, [])
        items.append({
            "id": gid,
            "kind": "guard",
            "type": "guard",
            "title": block.splitlines()[0][5:].split(" · ", 1)[1] if block else r["Fires when"],
            "surface": "Guards",
            "weight": None,
            "points": number(r["Pts"]),
            "score_role": "penalty",
            "cluster": None,
            "critical": bool(block) and "(critical" in block.splitlines()[0],
            "reask_on": "fires" if set(where) & {"own views", "guard call"} and gid != "G-grader" else None,
            "check": {"S": "deterministic", "J": "judge", "S+J": "both"}[r["S/J"]],
            "basis": r["Basis"],
            "source": fields.get("Basis", ""),
            "origin": r["Origin"],
            "taxonomy": r["Family"],
            "views": expand_views(r["Views"]),
            "reads": r["Reads"],
            "decided_in": where,
            "fires_when": fields.get("Fires when", r["Fires when"]),
            "doesnt_fire": fields.get("Doesn't fire"),
            "details": details(fields, {gid}),
            "rules": extra or None,
            "note": block,
        })

    sec = section(rubric, "## 4. Gates")
    trows = []
    for header, rows in tables(sec.split("\n#### ", 1)[0]):
        if header[:2] == ["ID", "Fires when"]:
            trows = [dict(zip(header, r)) for r in rows]
    gblocks = {b.splitlines()[0][5:].split(" · ")[0]: b.strip() for _, b in subsections(sec, 4)}
    for r in trows:
        block = gblocks.get(r["ID"], "")
        fields, extra = parse_block(block)
        items.append({
            "id": r["ID"],
            "kind": "gate",
            "type": "gate",
            "title": block.splitlines()[0][5:].split(" · ", 1)[1] if block else r["Fires when"],
            "surface": "Gates",
            "weight": None,
            "points": None,
            "score_role": "gate",
            "cluster": None,
            "critical": False,
            "reask_on": None,
            "check": "deterministic" if r["S/J"] == "S" else "judge",
            "basis": r["Basis"],
            "source": fields.get("Basis", ""),
            "origin": r["Origin"],
            "taxonomy": None,
            "views": expand_views(r["Views"]),
            "reads": r["Reads"],
            "decided_in": decided.get(r["ID"], ["harness"]),
            "fires_when": fields.get("Fires when", r["Fires when"]),
            "effect": r["Effect"],
            "details": details(fields, {r["ID"]}),
            "rules": extra or None,
            "note": block,
        })

    checks = [i for i in items if i["kind"] == "check"]
    guards = [i for i in items if i["kind"] == "guard"]
    total = sum(i["points"] for i in checks)
    by_type = {t: {"checks": sum(1 for i in checks if i["type"] == t), "points": sum(i["points"] for i in checks if i["type"] == t)} for t in ["binary", "3-level", "set"]}
    by_type["guard"] = {"checks": len(guards), "points": sum(g["points"] for g in guards)}
    item_points = {k: sum(i["points"] for i in checks if i["item"] == k) for k in items_index}
    for k, v in items_index.items():
        v["points"] = item_points[k]
    return {
        "task": "Søren & Thorne: three shops",
        "revision": REVISION,
        "generated_from": ["tests/rubric.md", "tests/scoring.md"],
        "points_possible": total,
        "counts": {
            "checks": len(checks),
            "guards": len(guards),
            "gates": sum(1 for i in items if i["kind"] == "gate"),
            "scripted": sum(1 for i in checks if i["scripted"]),
            "judged": sum(1 for i in checks if not i["scripted"]),
            "by_type": by_type,
        },
        "clocks": clocks,
        "clusters": {},
        "groups": group_table,
        "items_index": items_index,
        **({"caps": caps} if caps else {}),
        "surfaces": surfaces,
        "items": items,
    }


def render_json(data):
    return json.dumps(data, ensure_ascii=False, indent=1) + "\n"


def main():
    data = build_json((TESTS / "rubric.md").read_text(), (TESTS / "scoring.md").read_text())
    (TESTS / "rubric.json").write_text(render_json(data))
    c = data["counts"]
    t = c["by_type"]
    print(f"rubric.json: {c['checks']} checks ({t['binary']['checks']} binary, {t['3-level']['checks']} 3-level, {t['set']['checks']} set; "
          f"{c['scripted']} scripted), {c['guards']} guards ({t['guard']['points']:g} points), {c['gates']} gates, "
          f"{data['points_possible']:g} points possible, {len(data['items_index'])} items")


if __name__ == "__main__":
    sys.exit(main())
