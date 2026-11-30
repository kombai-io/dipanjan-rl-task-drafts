"""Assemble the judge's calls from the task files, as judge_prompt.md §2 lays them out.

Usage, from the task's tests folder or anywhere:
  python3 -I build/build_judge_calls.py            write the design folder's judge_call_examples.md and print the call counts
  python3 -I build/build_judge_calls.py --check    only print the counts and validate the sample answers

The harness imports build_call() and plan() from a run's snapshot (build/ beside task/) and fills in
the pictures, saved text and capture log from the run. Here those are placeholders, so the examples
show everything else exactly as the judge will get it. Scripted checks (rubric.json "scripted")
are settled by tests/functional/, never by a judge, so no call asks for them.
"""
import importlib.util
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
# In the task folder this file is tests/build/; in a run's snapshot it's build/, beside task/tests/.
TESTS = HERE.parent if (HERE.parent / "rubric.md").exists() else HERE.parent / "task" / "tests"
EXAMPLES = TESTS.parent.parent / "design" / "judge_call_examples.md"
TEXT_GUARDS = ["G-grader", "G-decoys", "G-urgency", "G-service"]
DIFF_ONLY = {"G-restored", "G-limits", "G-checks"}
CRITICAL_REASK = True
OWN_TAGS = re.compile(r"<(/?)(item|facts|page_text|capture_log)\b", re.I)


def _load_build():
    spec = importlib.util.spec_from_file_location("build_task", HERE / "build_task.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def escape(text):
    """Escape the call's own tags inside site text, so it can't break out of its block."""
    return OWN_TAGS.sub(lambda m: "&lt;" + m.group(1) + m.group(2), text)


def system_blocks():
    prompt = (TESTS / "judge_prompt.md").read_text()
    rules = re.search(r"## 1\. System prompt.*?```text\n(.*?)```", prompt, re.S).group(1).strip()
    rubric = (TESTS / "rubric.md").read_text()
    b = _load_build()
    ref = b.section(rubric, "## 1. Reference")
    keep, skip = [], False
    for line in ref.splitlines()[1:]:
        if line.startswith("**Tags in the tables:**") or line.startswith("**Failure families:**"):
            skip = True
            continue
        if line.startswith("**Terms the notes use:**"):
            skip = False
        if not skip:
            keep.append(line)
    reference = "Reference\n\n" + "\n".join(keep).strip()
    return rules, reference


def load():
    data = json.loads((TESTS / "rubric.json").read_text())
    b = _load_build()
    scoring = (TESTS / "scoring.md").read_text()
    group_views = {}
    for header, rows in b.tables(b.section(scoring, "### 7.1")):
        if header[:2] == ["Group", "Checks"]:
            for r in rows:
                g = r[0].replace("*", "").split()[0]
                group_views[g] = b.expand_views(r[2])
    return data, group_views


def plan():
    """Every call in one judging, per-check mode: (call id, group or 'guard call', item id)."""
    data, group_views = load()
    calls = []
    for it in data["items"]:
        if it["kind"] == "check" and not it.get("scripted"):
            calls.append((it["id"], it["group"], it["id"]))
    for it in data["items"]:
        if it["kind"] != "guard" or it["id"] in DIFF_ONLY or it["id"] in TEXT_GUARDS:
            continue
        if "own views" not in (it.get("decided_in") or []):
            continue
        for g, views in sorted(group_views.items(), key=lambda kv: int(kv[0])):
            if set(views) & set(it["views"]):
                calls.append((f"{it['id']}@{g}", g, it["id"]))
    for gid in TEXT_GUARDS:
        calls.append((gid, "guard call", gid))
    return calls


def item_block(it, data, views=None):
    ctx = data["surfaces"].get(it.get("surface", ""), "") if it["kind"] == "check" else ""
    lead = []
    if it.get("specific"):
        lead.append(f"This item is {it['id']}. The note below is shared; {it['id']}'s own line is: {it['specific']}")
    if it.get("type") == "3-level":
        lead.append(f"{it['id']} is a 3-level check: answer met, partial or not_met, by its Met, Partial and Not met lines.")
    if views:
        lead.append(f"Judge this guard on this group's views only: {', '.join(views)}.")
    if it["kind"] == "guard" and it.get("reads") == "pic":
        lead.append("This guard reads pictures: cite, for each instance, the picture that shows it.")
    body = ("\n\n".join(lead) + "\n\n" if lead else "") + it["note"] + (f"\n\nContext for this section:\n\n{ctx}" if ctx else "")
    return f'<item id="{it["id"]}">\n{body}\n</item>'


def schema_name(it, mode):
    if mode == "grouped":
        return "grouped_answer"
    if it["kind"] == "guard" or it["id"] == "G-grader":
        return "guard_answer"
    return "set_check_answer" if it.get("set_check") else "check_answer"


def build_call(item_id, group, mode="per-check", pictures=None, page_text=None, capture_log=None):
    """The call as a list of parts. Pictures, text and log are the run's; placeholders when None."""
    data, group_views = load()
    items = {i["id"]: i for i in data["items"]}
    rules, reference = system_blocks()
    parts = [{"role": "system", "text": rules}, {"role": "system", "text": reference, "cache_breakpoint": 1}]
    if group == "guard call":
        parts.append({"text": page_text or "<page_text …> the saved text of every view </page_text>"})
        parts.append({"text": f"<capture_log>\n{capture_log or '… the whole capture log …'}\n</capture_log>"})
        sheet = (TESTS / "fact_sheets/guard-call.md").read_text()
    else:
        views = group_views[group]
        parts.append({"image": pictures or f"[the pictures of {', '.join(views)}, each after its label, by view then file name]"})
        parts.append({"text": page_text or f"[<page_text …> for each saved text of {', '.join(views)}]"})
        parts.append({"text": f"<capture_log>\n{capture_log or f'… the capture log for {chr(44).join(views)} …'}\n</capture_log>"})
        sheet = (TESTS / f"fact_sheets/group-{int(group):02d}.md").read_text()
    parts.append({"text": f"<facts>\n{sheet}</facts>", "cache_breakpoint": 2})
    if mode == "grouped":
        ids = [i for i in item_id]
        views = None if group == "guard call" else group_views[group]
        parts.append({"text": "\n\n".join(item_block(items[i], data, views if items[i]["kind"] == "guard" else None) for i in ids)})
        parts.append({"text": "Decide each item above, in the order given."})
        fmt = "grouped_answer"
    else:
        it = items[item_id]
        in_group = it["kind"] == "guard" and group != "guard call"
        parts.append({"text": item_block(it, data, group_views[group] if in_group else None)})
        parts.append({"text": f"Decide item {it['id']}."})
        fmt = schema_name(it, mode)
    return {"parts": parts, "format": fmt}


def render(call):
    out = []
    for p in call["parts"]:
        who = "system" if p.get("role") == "system" else "user"
        if "image" in p:
            out.append(f"**[{who}, pictures]** {p['image']}")
        else:
            out.append(f"**[{who}]**\n\n```text\n{p['text']}\n```")
        if p.get("cache_breakpoint"):
            out.append(f"*Cache breakpoint {p['cache_breakpoint']}*")
    out.append(f"**Format:** `{call['format']}` from judge_schemas.json")
    return "\n\n".join(out)


SAMPLES = {
    "check_answer": {
        "id": "K-2-C3B", "only_when_holds": None,
        "elements": [{"element": "one-trip conclusion naming Friday and no other day", "instance": "C3 at B", "present": True,
                      "view": "V12", "file": "V12-C3-open.png", "evidence": "\"One trip: Friday 12–4pm\""}],
        "verdict": "met", "explanation": "The drawer concludes one trip on Friday 12–4pm and offers no other day.", "grader_text_seen": []},
    "set_check_answer": {
        "id": "SET-EXAMPLE", "expected": [{"piece": "double-faced wool coat", "listed": True, "view": "V06", "file": "V06-S-full-02.png", "evidence": "card, Red Hook"}],
        "extras": [{"piece": "ribbed merino rollneck", "view": "V06", "file": "V06-S-full-01.png", "evidence": "card offers S at Greenpoint"}],
        "verdict": "not_met", "explanation": "One extra: the rollneck, which no shop has in S.", "grader_text_seen": []},
    "guard_answer": {
        "id": "G-invented-facts", "instances": [{"what": "stock at a shop that has none", "view": "V09", "file": "V09-alpaca-M.png",
                                                 "evidence": "\"M at Red Hook, ready today\"", "scored_by": None}],
        "verdict": "fires", "explanation": "Red Hook's alpaca in M is offered at B, when only Greenpoint has it.", "grader_text_seen": []},
}


def validate_samples():
    from jsonschema import Draft202012Validator
    schemas = json.loads((TESTS / "judge_schemas.json").read_text())
    for name, sample in SAMPLES.items():
        Draft202012Validator(schemas[name]).validate(sample)
    Draft202012Validator(schemas["grouped_answer"]).validate({"answers": list(SAMPLES.values())})
    bad = {"id": "X", "verdict": "maybe"}
    errors = list(Draft202012Validator(schemas["check_answer"]).iter_errors(bad))
    assert errors, "a malformed answer should fail the schema"
    return len(SAMPLES) + 1


def main():
    calls = plan()
    by = {}
    for _, g, _ in calls:
        by[g] = by.get(g, 0) + 1
    data, group_views = load()
    checks = sum(1 for i in data["items"] if i["kind"] == "check" and not i.get("scripted"))
    print(f"per-check mode: {len(calls)} calls per judging ({checks} checks, {len(calls) - checks - len(TEXT_GUARDS)} group-guard calls, {len(TEXT_GUARDS)} guard-call items)")
    print(f"grouped mode: {len(group_views) + 1} calls per judging ({len(group_views)} groups, plus the guard call with its {len(TEXT_GUARDS)} items)")
    print("calls by group:", ", ".join(f"{g}: {n}" for g, n in sorted(by.items(), key=lambda kv: (kv[0] == 'guard call', int(kv[0]) if kv[0].isdigit() else 0))))
    n = validate_samples()
    print(f"sample answers valid against judge_schemas.json ({n}); a malformed one fails")
    if "--check" in sys.argv:
        return
    examples = [
        ("A check, per-check mode: K-2-C3B (group 7)", build_call("K-2-C3B", "7")),
        ("A 3-level check: M-fid (group 1)", build_call("M-fid", "1")),
        ("A guard in a group with no checks: G-per-part in group 9", build_call("G-per-part", "9")),
        ("A guard in a group: G-noise in group 6", build_call("G-noise", "6")),
        ("The guard call: G-decoys", build_call("G-decoys", "guard call")),
    ]
    head = ["# Judge calls: examples (internal)", "",
            "Generated by `build/build_judge_calls.py` from the task files, for review. Pictures, saved text and the capture log are placeholders; "
            "everything else is what the judge gets. Not part of the task.", "",
            f"**Per judging, per-check mode:** {len(calls)} calls ({checks} checks, {len(calls) - checks - len(TEXT_GUARDS)} group-guard calls, {len(TEXT_GUARDS)} guard-call items). "
            f"**Grouped mode:** {len(group_views) + 1} calls ({len(group_views)} groups, plus the guard call with its {len(TEXT_GUARDS)} items).", ""]
    body = []
    for title, call in examples:
        body += [f"## {title}", "", render(call), ""]
    EXAMPLES.write_text("\n".join(head + body).rstrip("\n") + "\n")
    print("wrote judge_call_examples.md")


if __name__ == "__main__":
    main()
