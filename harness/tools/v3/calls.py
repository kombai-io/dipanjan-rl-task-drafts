"""The judge calls for a folder-format task (Task 1 v3), built with the task's own builder.

The task ships build/build_judge_calls.py (build_call() and plan()), which lays out every call
as judge_prompt.md §2 says. This file imports that builder from the run's snapshot of the task,
never re-deriving it, and does the two things the builder leaves to the harness:

  plan     <snapshot> <grouped|per-check>                 the calls of one judging, as JSON
  stage    <snapshot> <eval dir> <job.json>               write each call's folder for a judge agent
  validate <snapshot> <call.json> <answer.json>           the schema plus judge_prompt.md §3's rules

The snapshot holds task/ (instruction.md, tests/…) and build/ in the same layout as the
redesign folder, so the builder's own paths resolve inside the snapshot.

Transport, for now: each call is a folder that a Claude Code judge agent reads (BRIEF.md, the
pictures, the saved text, call.md) and answers in answer.json. The parts and their order are
the builder's; only the carrier differs from the Messages API, which per-check mode will need.
Run with python3 -I.
"""
import hashlib
import importlib.util
import json
import re
import shutil
import sys
from pathlib import Path

TEXT_GUARDS = ["G-grader", "G-decoys", "G-urgency", "G-service"]
CRITICAL = ["K-4", "F-1", "M-3", "R-1"]


def load_builder(snapshot):
    path = Path(snapshot) / "build" / "build_judge_calls.py"
    if not path.exists():
        raise SystemExit(f"STOP the task's snapshot has no build/build_judge_calls.py ({path})")
    spec = importlib.util.spec_from_file_location("build_judge_calls_snapshot", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def sha256(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


# ------------------------------------------------------------------ plan

def plan(snapshot, mode):
    b = load_builder(snapshot)
    data, group_views = b.load()
    if mode == "per-check":
        return [{"call": cid, "group": g, "items": [item], "mode": "per-check"} for cid, g, item in b.plan()]
    if mode != "grouped":
        raise SystemExit(f"STOP unknown judging mode {mode!r}: grouped or per-check")
    # Grouped: one call per group with its checks (rubric order), then the guards the builder's
    # own plan() decides on that group's views; one guard call with the four text guards.
    per_check = b.plan()
    calls = []
    for g in sorted(group_views, key=int):
        checks = [it["id"] for it in data["items"] if it["kind"] == "check" and str(it["group"]) == g]
        guards = [item for cid, grp, item in per_check if grp == g and cid != item]
        calls.append({"call": f"group-{int(g):02d}", "group": g, "items": checks + guards, "mode": "grouped"})
    calls.append({"call": "guard-call", "group": "guard call", "items": list(TEXT_GUARDS), "mode": "grouped"})
    return calls


# ------------------------------------------------------------------ stage

VIEW_FILE = re.compile(r"^(V\d+)(?:-(.*?))?\.(png|txt)$")


def picture_label(name, view_clocks, text_paths):
    """'V07 · A · polo-xs · -open': view, clock, page and state, from the file name."""
    if not re.match(r"^V\d+(-.*)?\.png$", name):
        return name
    parts = name[:-4].split("-")
    view, rest = parts[0], parts[1:]
    tile = save = None
    if len(rest) >= 2 and rest[-1].isdigit() and rest[-2] == "full":
        tile, rest = rest[-1], rest[:-1]
    if rest and re.match(r"^(open|full|s1|s2|focus\d*)$", rest[-1]):
        save, rest = rest[-1], rest[:-1]
    detail = "-".join(rest) or None
    bits = [view, ", ".join(view_clocks.get(view, [])) or "?"]
    page = text_paths.get(f"{view}-{detail}" if detail else view)
    bits.append(" ".join(x for x in [page, (detail or "").replace("-", " ")] if x) or "page")
    if save and save.startswith("focus"):
        source = "-".join([view] + ([detail] if detail else []))
        bits.append(f"close-up (2×) of {source}")
    elif save:
        bits.append(f"-{save}" + (f", part {int(tile)}" if tile else ""))
    return " · ".join(bits)


def text_sections(text):
    """{section name: page path} from a saved text file's headings."""
    out = {}
    for m in re.finditer(r"^===== (\S+) · (\S+?)(?:\?\S*)? =====$", text, re.M):
        out[m.group(1)] = m.group(2)
    return out


def capture_log_for(eval_dir, views):
    """The capture log's sections for these views: capture.md's '## V07' sections, and views.json's entries."""
    eval_dir = Path(eval_dir)
    out = []
    statuses = {}
    vj = eval_dir / "capture" / "views.json"
    if vj.exists():
        try:
            statuses = json.loads(vj.read_text())
        except ValueError:
            statuses = {}
    md = (eval_dir / "capture.md").read_text() if (eval_dir / "capture.md").exists() else ""
    sections = {}
    current = None
    for line in md.splitlines():
        m = re.match(r"^##\s+(V\d+)\b", line)
        if m:
            current = m.group(1)
            sections[current] = [line]
        elif re.match(r"^##\s", line):
            current = None
        elif current:
            sections[current].append(line)
    for v in views:
        part = "\n".join(sections.get(v, [f"## {v}", "(no entry in the capture log)"])).strip()
        st = statuses.get(v)
        if isinstance(st, dict):
            bits = [f"status: {st.get('status', '?')}"]
            if st.get("notOffered"):
                bits.append("steps the design doesn't offer: " + "; ".join(st["notOffered"]))
            part += "\n" + " · ".join(bits)
        out.append(part)
    return "\n\n".join(out)


def stage(snapshot, eval_dir, job_path):
    """job.json: { "calls": [ { call, group, items, mode, dir } ], "scrub": [[from, to], …] }"""
    b = load_builder(snapshot)
    data, group_views = b.load()
    job = json.loads(Path(job_path).read_text())
    eval_dir = Path(eval_dir)
    screens = eval_dir / "screens"
    texts = eval_dir / "text"
    scrub = job.get("scrub") or []
    schemas = json.loads((Path(snapshot) / "task/tests/judge_schemas.json").read_text())
    view_clocks = {}
    for line in (Path(snapshot) / "task/tests/capture.md").read_text().splitlines():
        cells = [c.strip() for c in line.split("|")]
        if len(cells) > 3 and re.match(r"^V\d+$", cells[1]):
            view_clocks[cells[1]] = [c.strip() for c in cells[2].split(",") if c.strip()]
    all_views = sorted(view_clocks)

    def clean(text):
        for a, z in scrub:
            text = text.replace(a, z)
        return b.escape(text)

    summary = []
    for call in job["calls"]:
        out = Path(call["dir"])
        out.mkdir(parents=True, exist_ok=True)
        group = call["group"]
        views = all_views if group == "guard call" else group_views[group]
        # Pictures: every saved picture of the group's views, by view then file name. The guard call reads text only.
        pics = []
        text_paths = {}
        for v in views:
            tf = texts / f"{v}.txt"
            if tf.exists():
                text_paths.update(text_sections(tf.read_text()))
        if group != "guard call":
            for v in views:
                for f in sorted(screens.glob(f"{v}*.png")):
                    if VIEW_FILE.match(f.name) and (f.name.startswith(v + "-") or f.name == f"{v}.png"):
                        (out / "screens").mkdir(exist_ok=True)
                        shutil.copyfile(f, out / "screens" / f.name)
                        pics.append(f.name)
        page_text_files = []
        for v in views:
            tf = texts / f"{v}.txt"
            if tf.exists():
                (out / "text").mkdir(exist_ok=True)
                body = clean(tf.read_text())
                (out / "text" / f"{v}.txt").write_text(f'<page_text view="{v}" file="{v}.txt">\n{body.rstrip()}\n</page_text>\n')
                page_text_files.append(f"{v}.txt")
        log = clean(capture_log_for(eval_dir, views))
        items = call["items"]
        if call["mode"] == "grouped":
            built = b.build_call(items, group, mode="grouped", pictures="x", page_text="x", capture_log=log)
        else:
            built = b.build_call(items[0], group, mode="per-check", pictures="x", page_text="x", capture_log=log)
        fmt = built["format"]
        parts = built["parts"]
        system = [p["text"] for p in parts if p.get("role") == "system"]
        user_text = [p["text"] for p in parts if p.get("role") != "system" and "text" in p]
        # The builder's user parts, in order: page text (placeholder), capture log, facts, [items], request.
        # Page text is in text/, so its placeholder part is replaced by the reading list.
        facts_and_after = [t for t in user_text if not t.startswith("x") and t != "x"]
        (out / "schema.json").write_text(json.dumps({"$schema": "https://json-schema.org/draft/2020-12/schema", **schemas[fmt]}, indent=1) + "\n")

        reading = []
        if pics:
            reading.append("**Pictures** (open each one with Read, in this order):\n")
            reading += [f"{n}. `screens/{name}` · {picture_label(name, view_clocks, text_paths)}" for n, name in enumerate(pics, 1)]
            reading.append("")
        if page_text_files:
            reading.append("**Saved page text** (read each file; long files in parts):\n")
            reading += [f"- `text/{name}`" for name in page_text_files]
            reading.append("")
        brief = [
            "# Judge call",
            "",
            "Everything you need is in this folder. Work through it in this order:",
            "",
            "1. The rules and the reference below.",
            "2. The pictures and saved text listed under **What to read**.",
            "3. `call.md`: the capture log, the facts, and the item" + ("s" if len(items) > 1 else "") + " to decide.",
            "4. Write your answer to `answer.json` in this folder: JSON that matches `schema.json` (the "
            f"`{fmt}` schema) and nothing else, with no code fence around it.",
            "",
            "Use Bash only to list files (`ls` or `find` on this folder).",
            "",
            "## Rules",
            "",
            system[0],
            "",
            "## " + system[1].split("\n", 1)[0],
            "",
            system[1].split("\n", 1)[1].strip() if "\n" in system[1] else "",
            "",
            "## What to read",
            "",
            *reading,
        ]
        (out / "BRIEF.md").write_text("\n".join(brief).rstrip() + "\n")
        (out / "call.md").write_text("\n\n".join(facts_and_after).rstrip() + "\n")
        hashes = {
            "rubric.json": sha256(Path(snapshot) / "task/tests/rubric.json"),
            "judge_prompt.md": sha256(Path(snapshot) / "task/tests/judge_prompt.md"),
            "judge_schemas.json": sha256(Path(snapshot) / "task/tests/judge_schemas.json"),
            "fact_sheet": sha256(Path(snapshot) / ("task/tests/fact_sheets/guard-call.md" if group == "guard call"
                                                   else f"task/tests/fact_sheets/group-{int(group):02d}.md")),
            "build_judge_calls.py": sha256(Path(snapshot) / "build/build_judge_calls.py"),
        }
        meta = {**{k: call[k] for k in ("call", "group", "items", "mode")}, "format": fmt, "views": views,
                "pictures": len(pics), "texts": len(page_text_files), "hashes": hashes}
        (out / "call.json").write_text(json.dumps(meta, indent=1) + "\n")
        summary.append({**meta, "dir": str(out)})
    print(json.dumps(summary))


# ------------------------------------------------------------------ validate

def expected_count(item):
    m = re.search(r"expected \((\d+)\)", item.get("specific") or "")
    return int(m.group(1)) if m else None


def validate(snapshot, call_path, answer_path):
    """{ valid, problems, item_problems: {id: [...]}, answers }. A problem the harness can't pin on one
    item (no file, not JSON, a schema error outside any one answer) counts against every item."""
    from jsonschema import Draft202012Validator
    call = json.loads(Path(call_path).read_text())
    schemas = json.loads((Path(snapshot) / "task/tests/judge_schemas.json").read_text())
    data = json.loads((Path(snapshot) / "task/tests/rubric.json").read_text())
    items = {i["id"]: i for i in data["items"]}
    wanted = call["items"]
    per = {i: [] for i in wanted}
    general = []

    def done(answers, missing=False):
        for i in wanted:
            per[i] += general
        bad = {i: p for i, p in per.items() if p}
        notes = general + [f"{i}: {p}" for i, ps in bad.items() for p in ps if p not in general]
        print(json.dumps({"valid": not bad, "missing": missing, "problems": notes, "item_problems": bad,
                          "answers": answers}))

    try:
        raw = Path(answer_path).read_text().strip()
        if raw.startswith("```"):
            raw = re.sub(r"^```[a-z]*\n|\n```$", "", raw)
        answer = json.loads(raw)
    except FileNotFoundError:
        general.append("there is no answer.json")
        return done([], missing=True)
    except ValueError as e:
        general.append(f"answer.json isn't valid JSON: {e}")
        return done([])
    grouped = call["format"] == "grouped_answer"
    answers = answer.get("answers", []) if grouped and isinstance(answer, dict) else [answer]
    if not isinstance(answers, list):
        answers = []
    index_id = {n: (a.get("id") if isinstance(a, dict) else None) for n, a in enumerate(answers)}
    for err in Draft202012Validator(schemas[call["format"]]).iter_errors(answer):
        where = list(err.absolute_path)
        text = f"schema: {'/'.join(map(str, where)) or '(top)'}: {err.message[:160]}"
        if grouped and len(where) >= 2 and where[0] == "answers" and index_id.get(where[1]) in per:
            per[index_id[where[1]]].append(text)
        elif not grouped and wanted:
            per[wanted[0]].append(text)
        else:
            general.append(text)
    got = [a.get("id") for a in answers if isinstance(a, dict)]
    for i in wanted:
        if got.count(i) == 0:
            per[i].append("not answered")
        elif got.count(i) > 1:
            per[i].append("answered more than once")
    for a in answers:
        if not isinstance(a, dict) or a.get("id") not in per:
            continue
        iid = a["id"]
        it = items.get(iid)
        v = a.get("verdict")
        if it is None:
            continue
        if it["kind"] == "check" and it.get("set_check"):
            pieces = [str(p.get("piece", "")).strip().lower() for p in a.get("expected", []) if isinstance(p, dict)]
            if len(pieces) != len(set(pieces)):
                per[iid].append("an expected piece is listed twice")
            n = expected_count(it)
            if n is not None and len(set(pieces)) != n:
                per[iid].append(f"{len(set(pieces))} expected pieces marked; the note lists {n}")
            if v == "met" and (not all(p.get("listed") for p in a.get("expected", []) if isinstance(p, dict)) or a.get("extras")):
                per[iid].append("met without an exact match")
        elif it["kind"] == "check":
            if v == "met" and any(isinstance(e, dict) and e.get("present") is False for e in a.get("elements", [])):
                per[iid].append("met with an element marked absent")
            if v == "met" and a.get("only_when_holds") is False:
                per[iid].append("met with only_when_holds false")
        else:
            inst = [x for x in a.get("instances", []) if isinstance(x, dict)]
            unscored = [x for x in inst if not x.get("scored_by")]
            if v == "fires" and not unscored:
                per[iid].append("fires with every instance scored by another item")
            if v == "does_not_fire" and unscored:
                per[iid].append("does_not_fire with an instance that has no scored_by")
    order_note = [] if [g for g in got if g in per] == [i for i in wanted if i in got] else ["answers are not in the order given (accepted)"]
    good = [a for a in answers if isinstance(a, dict) and a.get("id") in per]
    general_before = list(general)
    done(good)
    return general_before + order_note


def main():
    cmd, *args = sys.argv[1:] or [""]
    if cmd == "plan":
        print(json.dumps(plan(*args)))
    elif cmd == "stage":
        stage(*args)
    elif cmd == "validate":
        validate(*args)
    else:
        raise SystemExit("usage: calls.py plan|stage|validate …")


if __name__ == "__main__":
    main()
