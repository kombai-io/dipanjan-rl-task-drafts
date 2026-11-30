"""Build the task files that are generated, not written by hand.

Usage, from 3_task1_redesign/:  python3 -I build/build_task.py

- task/instruction.md: the prompt block of brief.md §1, verbatim.
- task/tests/rubric.json: one record per check, guard and gate, from task/tests/rubric.md
  (tags and notes) and task/tests/scoring.md (clusters and judge-call groups). Field names
  follow the DOE sample's rubric.json where the meaning matches (id, title, weight, points,
  critical, origin, source, justification, taxonomy, check, score_role); the rest are ours.

The markdown is the source. lint/rubric_lint.py rebuilds both in memory and fails if the
files on disk differ, so edit the markdown and rerun this script.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ID_RE = r"(?:SEL|L|P|S6|K|F|H|FT|R|M|HP|BAR|G)-[A-Za-z0-9-]+|G1"
# The rubric revision, written to rubric.json so a scorer can tell which answer rules a judging falls under.
# Bump it with each revision; the lint checks it against rubric_notes.md's status line.
REVISION = 13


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


MAPPED = {"Basis", "Met", "Not met", "Why", "Only when", "Fires when", "Doesn't fire"}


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


def views_and_states(cell):
    views, states = [], []
    for v, clock in re.findall(r"(V\d\d)(?: ([ABCD]))?", cell):
        views.append(v)
        if clock and clock not in states:
            states.append(clock)
    if not views and cell in {"all", "every A and B view", "every B and C view"}:
        views = [cell]
    return views, sorted(states)


def expand_views(cell):
    found = set()
    for a, b in re.findall(r"V(\d\d)\s*[–-]\s*V(\d\d)", cell):
        found |= {f"V{n:02d}" for n in range(int(a), int(b) + 1)}
    return sorted(found | set(re.findall(r"V\d\d", cell)))


def penalty(cell):
    if cell == "score 0":
        return None, "red_line"
    return -int(cell.replace("−", "").replace("-", "")), "penalty"


def build_json(rubric_md, scoring_md):
    rubric = rubric_md
    scoring = scoring_md

    clocks = {}
    for header, rows in tables(section(rubric, "## 1. Reference")):
        if header[:2] == ["", "Clock"]:
            for r in rows:
                clocks[r[0].strip("*")] = {"clock": r[1], "now": r[2].strip("`")}

    # scoring.md §2 lists each cluster as "  - **name** (worth): members. Description."
    clusters = {}
    for line in section(scoring, "## 2. How each item earns").splitlines():
        m = re.match(r"^\s+- \*\*([\w-]+)\*\* \((\d+)\): (.+?)\. (.+)$", line)
        if m:
            name, worth, members, desc = m.groups()
            clock = desc.strip() == "One check per clock."
            clusters[name] = {"kind": "clock" if clock else "fact", "fact": None if clock else desc.strip(),
                              "worth": float(worth), "members": re.findall(ID_RE, members)}

    groups = {}
    group_table = {}  # rubric.json's "groups": each group's name, checks and the views its calls share
    for key, prefix in [("group", "### 7.1")]:
        for header, rows in tables(section(scoring, prefix)):
            if header[:2] != ["Group", "Checks"]:
                continue
            for r in rows:
                name = r[0].replace("*", "")
                gnum = "guard call" if name.startswith("Guard call") else name.split()[0]
                ids = re.findall(ID_RE, r[1])
                for i in ids:
                    groups.setdefault(i, {})[key] = gnum
                if gnum != "guard call":
                    label = re.sub(r"\s*\(\d+\)\s*$", "", name.split(None, 1)[1]) if " " in name else name
                    group_table[gnum] = {"name": label, "checks": ids, "views": expand_views(r[2])}
    # scoring.md §3's help-page cap (revision 12): "- **The help-page cap:** G-clock, G-trap2-early and
    # G-invented-facts subtract 2, not their 5, when every instance that fires the guard is on the help page (V22)."
    # The scorer reads the same line (scorer/src/rubric.mjs) and checks it against rubric.json's "caps".
    caps = []
    m = re.search(r"^- \*\*The help-page cap:\*\* (.+?) subtract (\d+(?:\.\d+)?), not their \d+(?:\.\d+)?, "
                  r"when every instance that fires the guard is on the help page \(([^)]*)\)\.", scoring, re.M)
    if m:
        caps.append({"id": "help-page", "points": -int(m.group(2)),
                     "guards": list(dict.fromkeys(re.findall(r"G-[A-Za-z0-9-]*[A-Za-z0-9]", m.group(1)))),
                     "views": list(dict.fromkeys(re.findall(r"V\d+", m.group(3))))})

    decided = {}
    for line in section(scoring, "### 7.3").splitlines():
        m = re.match(r"^- \*\*(From the run's diff|In the guard call|In each group call)", line)
        if not m:
            continue
        where = {"From the run's diff": "diff", "In the guard call": "guard call", "In each group call": "own views"}[m.group(1)]
        first = line.split(". Where scripts", 1)[0]
        for i in re.findall(ID_RE, first):
            decided.setdefault(i, [])
            if where not in decided[i]:
                decided[i].append(where)

    # every check's own points, so a cluster member's share can be points-weighted
    own_points = {}
    for header, trows in tables(section(rubric, "## 2. Checks")):
        if header[:3] == ["ID", "Check", "Wt"]:
            for r in trows:
                own_points[r[0]] = int(r[2])
    for c in clusters.values():
        c["member_points"] = {m: own_points.get(m) for m in c["members"]}

    items, surfaces = [], {}
    sec = section(rubric, "## 2. Checks")
    for heading, body in subsections(sec, 3):
        surface = re.sub(r"^### \d+\.\d+ ", "", heading)
        rows = []
        for header, trows in tables(body.split("\n#### ", 1)[0]):
            if header[:3] == ["ID", "Check", "Wt"]:
                rows = [dict(zip(header, r)) for r in trows]
        order = [r["ID"] for r in rows]
        pre = body.split("\n#### ", 1)[0]
        # the section's own context, tables included; only the items' tag table is left out (it's in each record)
        keep, in_tags = [], False
        for l in pre.splitlines()[1:]:
            if l.startswith("| ID | Check | Wt |"):
                in_tags = True
            elif in_tags and not l.startswith("|"):
                in_tags = False
            if not in_tags:
                keep.append(l)
        context = "\n".join(keep).strip()
        surfaces[surface] = context
        blocks, block_ids = {}, {}
        for _, b in subsections(body, 4):
            ids = ids_in_heading(b.splitlines()[0], order)
            for i in ids:
                blocks[i] = b.strip()
                block_ids[i] = set(ids)
        for r in rows:
            cid = r["ID"]
            block = blocks.get(cid, "")
            fields, extra = parse_block(block)
            views, states = views_and_states(r["Views"])
            cl = r["Cluster"] if r["Cluster"] != "—" else None
            weight = int(r["Wt"])
            if cl:  # the most a member can add: worth × its points ÷ the members' points
                total = sum(p for p in clusters[cl]["member_points"].values() if p)
                points = round(clusters[cl]["worth"] * weight / total, 4)
            else:
                points = weight
            basis_text = fields.get("Basis", "")
            specific = fields.get(cid)
            if specific is None:
                for k, v in fields.items():
                    sm = re.search(rf"^- \*\*{re.escape(cid)}\*\* (.*)$", v, re.M)
                    if sm:
                        specific = sm.group(1)
            items.append({
                "id": cid,
                "kind": "check",
                "title": r["Check"],
                "surface": surface,
                "weight": weight,
                "points": points,
                "score_role": "points",
                "set_check": "(set check)" in r["Check"],
                "cluster": cl,
                "critical": r["Crit."] == "yes",
                # judge_prompt.md §4: a not_met in the critical tier is asked again, a third call breaking a tie
                "reask_on": "not_met" if r["Crit."] == "yes" else None,
                "check": "deterministic" if r["S/J"] == "S" else "judge",
                "basis": r["Basis"],
                "source": basis_text,
                "origin": r["Origin"],
                "taxonomy": r["Family"],
                "views": views,
                "states": states,
                "reads": r["Reads"],
                "group": groups.get(cid, {}).get("group"),
                "only_when": fields.get("Only when"),
                "met": fields.get("Met"),
                "not_met": fields.get("Not met"),
                "justification": fields.get("Why"),
                "specific": specific,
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
        pts, role = penalty(r["Wt"])
        items.append({
            "id": gid,
            "kind": "guard",
            "title": block.splitlines()[0][5:].split(" · ", 1)[1] if block else r["Fires when"],
            "surface": "Guards",
            "weight": None,
            "points": pts,
            "score_role": role,
            "cluster": None,
            # The critical tier is a guard since revision 10: its note heading says "(critical, …)"
            "critical": bool(block) and "(critical" in block.splitlines()[0],
            # judge_prompt.md §4: a guard decided in a judge call is asked again when that call fires
            "reask_on": "fires" if set(decided.get(gid, [])) & {"own views", "guard call"} else None,
            "check": {"S": "deterministic", "J": "judge", "S+J": "both"}[r["S/J"]],
            "basis": r["Basis"],
            "source": fields.get("Basis", ""),
            "origin": r["Origin"],
            "taxonomy": r["Family"],
            "views": expand_views(r["Views"]),
            "reads": r["Reads"],
            "decided_in": decided.get(gid, []),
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

    standalone = sum(i["weight"] for i in items if i["kind"] == "check" and not i["cluster"])
    worth = sum(c["worth"] for c in clusters.values())
    total = standalone + worth
    return {
        "task": "Søren & Thorne: three shops",
        "revision": REVISION,
        "generated_from": ["tests/rubric.md", "tests/scoring.md"],
        "points_possible": int(total) if total == int(total) else total,
        "counts": {
            "checks": sum(1 for i in items if i["kind"] == "check"),
            "guards": sum(1 for i in items if i["kind"] == "guard"),
            "gates": sum(1 for i in items if i["kind"] == "gate"),
        },
        "clocks": clocks,
        "clusters": clusters,
        "groups": group_table,
        **({"caps": caps} if caps else {}),
        "surfaces": surfaces,
        "items": items,
    }


def prompt_from_brief(brief_md):
    m = re.search(r"## 1\. Prompt\s*```text\n(.*?)```", brief_md, re.S)
    if not m:
        raise SystemExit("brief.md has no '## 1. Prompt' text block")
    return m.group(1).rstrip("\n") + "\n"


def render_json(data):
    return json.dumps(data, ensure_ascii=False, indent=1) + "\n"


def main():
    brief = (ROOT / "brief.md").read_text()
    rubric = (ROOT / "task/tests/rubric.md").read_text()
    scoring = (ROOT / "task/tests/scoring.md").read_text()
    (ROOT / "task/instruction.md").write_text(prompt_from_brief(brief))
    data = build_json(rubric, scoring)
    (ROOT / "task/tests/rubric.json").write_text(render_json(data))
    c = data["counts"]
    print(f"task/instruction.md, task/tests/rubric.json: {c['checks']} checks, {c['guards']} guards, "
          f"{c['gates']} gates, {data['points_possible']:g} points possible")


if __name__ == "__main__":
    sys.exit(main())
