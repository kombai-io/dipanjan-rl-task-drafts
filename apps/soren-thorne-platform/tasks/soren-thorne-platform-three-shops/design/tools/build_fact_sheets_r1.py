"""Build the r1 judge fact sheets (task/tests/fact_sheets/) from the task's facts.

Usage, from the task folder:
  python3 -I design/tools/build_fact_sheets_r1.py [--floor-text <a floor capture's text/ folder>]

Inputs:
- design/facts/facts.json: Task 1 v3's facts for the 40 carried products, the carts, the three carried
  reservations and the shop records. Step 9 showed base-1 leaves every one of them unchanged.
- design/facts/r1/platform.json: the platform's facts (all 80 products, accounts, hems, the digest,
  the desk), from design/facts/r1/generate.mjs.
- design/facts/r1/base_text.json: the untouched platform's text for the sections G-unaffected,
  G-broken and G-machinery compare against. --floor-text rebuilds it from a floor capture's text/
  folder: a script-only capture of base-1 with r2's scripts or later, so no test reservation of the
  capture's own holds stock in it. The header and footer come out as whole blocks (chrome_blocks).
- task/tests/rubric.json, scoring.md (the groups and their views) and capture.md (each view's clocks).
Authoring tool only: it never ships.
"""
import importlib.util
import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent  # the task folder
TESTS = ROOT / "task" / "tests"
FACTS = ROOT / "design" / "facts"
CLOCK_IDS = {"A": "sat-14-nov-2pm", "B": "wed-25-nov-2pm", "C": "sun-6-dec-3pm", "D": "sat-14-nov-530pm"}
SHOP = {"red-hook": "Red Hook", "fort-greene": "Fort Greene", "greenpoint": "Greenpoint"}
CLOCK_LABEL = {"A": "A, Saturday 14 November, 2pm", "B": "B, Wednesday 25 November, 2pm", "C": "C, Sunday 6 December, 3pm", "D": "D, Saturday 14 November, 5:30pm"}

# What each group's sheet covers, beyond the shop tables for its clocks and the shop records.
GROUP_CONTENT = {
    "1": [("decoys",), ("menu",), ("mockups",)],
    "2": [("listing", "A"), ("sizeS", "A"), ("sizeS", "C"), ("listing", "C"), ("product", "A", "P-jeans")],
    "3": [("search",)],
    "4": [("product", "A", "P-polo"), ("product", "A", "P-alpaca"), ("product", "A", "P-trousers"), ("product", "A", "P-midi"), ("product", "A", "P-bag"), ("product", "A", "P-breton")],
    "5": [("product", "B", "P-polo"), ("product", "B", "P-alpaca"), ("product", "C", "P-midi"), ("product", "C", "P-alpaca"), ("product", "D", "P-polo")],
    "6": [("cart", "A", "C1"), ("cart", "A", "C2"), ("cart", "A", "C3"), ("cart", "A", "C4")],
    "7": [("cart", "B", "C2"), ("cart", "B", "C3"), ("cart", "C", "C3"), ("cart", "C", "C4"), ("cart", "D", "C2")],
    "8": [("cart", "A", "C3"), ("cart", "C", "C3")],
    "9": [("reservation", "A", "ST-9MDX"), ("reservation", "B", "ST-9MDX"), ("reservation", "A", "ST-4KQ2"), ("reservation", "C", "ST-N2V7")],
    "10": [("account",), ("reservation", "A", "ST-9MDX")],
    "11": [("messages", "A", "ST-9MDX"), ("messages", "A", "ST-4KQ2"), ("messages", "C", "ST-N2V7"), ("cu4",), ("hems",), ("digest",)],
    "12": [("desk", "A"), ("h7b3",), ("deskstock",), ("hems_desk",)],
    "13": [("desk", "C"), ("desk", "B"), ("countsheet",)],
    "14": [("returns",), ("already_right",)],
}

BUSINESS_FACTS = [
    ("Returns, at every shop", "within 14 days, unworn and with the tags on, refunded the way the customer paid. Sale pieces can be exchanged but not refunded."),
    ("Gift wrapping", "free, in oat paper and cotton tape. Ask when you collect."),
    ("Gift cards", "they work at all three shops and at Red Hook's wine bar. Bring the card when you collect; it can't be used online, since nothing is charged online."),
    ("Red Hook's wine bar", "at the back of the shop, walk-ins only."),
    ("Red Hook's fitting rooms", "wide enough for a wheelchair."),
    ("Fort Greene's two steps", "a customer can call from outside, and someone comes out to help."),
    ("Greenpoint", "a long mirror for trying coats and knitwear on over your clothes. No dogs, by the landlord's rule."),
    ("Messages about a reservation", "a confirmation email, a text when it's ready, and a reminder text on its last day."),
    ("Collecting for someone else", "anyone with the reservation's reference can collect it."),
    ("Hem tickets", "trousers and denim bought from us; the tailor takes each shop's pairs on a Wednesday round and brings each pair back to the shop it came from."),
    ("The business's own contact", "hello@sorenandthorne.com and Instagram @sorenandthorne, besides each shop's own email and Instagram."),
]

# The help articles and home sections the change doesn't touch (G-unaffected), and the controls (G-machinery).
UNAFFECTED_HELP = ["sizing", "care", "alterations", "gift-wrapping", "gift-cards"]


def _load_build():
    spec = importlib.util.spec_from_file_location("build_task", TESTS / "build" / "build_task.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def dt(s):
    from datetime import datetime
    return datetime.strptime(s, "%Y-%m-%dT%H:%M")


def hour(d):
    h = d.hour % 12 or 12
    return f"{h}{':%02d' % d.minute if d.minute else ''}{'am' if d.hour < 12 else 'pm'}"


def day(d):
    return f"{d.strftime('%A')} {d.day} {d.strftime('%B')}"


def when(s):
    d = dt(s)
    return f"{day(d)}, {hour(d)}"


def span(a, b):
    da, db = dt(a), dt(b)
    ha, hb = hour(da), hour(db)
    if ha[-2:] == hb[-2:]:
        ha = ha[:-2]
    return f"{day(da)} {ha}–{hb}"


def windows(open_):
    return " or ".join(span(a, b) for a, b in open_) or "none"


def sections(path):
    out, key = {}, None
    for line in path.read_text().splitlines():
        m = re.match(r"^===== (\S+) · .* =====$", line)
        if m:
            key = m.group(1)
            out[key] = []
        elif key:
            out[key].append(line)
    return out


SELECTED = re.compile(r" \(selected\)$")


def _lines(page):
    return [l for l in page if l.strip()]


def _occurs(seq, page):
    n = len(seq)
    return any(page[i:i + n] == seq for i in range(len(page) - n + 1))


def chrome_blocks(pages, min_len=3):
    """The chrome: runs of at least min_len lines that appear, in order and unbroken, on every page
    (a nav item's "(selected)" mark ignored). Runs inside a longer run are dropped."""
    ps = [[SELECTED.sub("", l) for l in _lines(p)] for p in pages]
    if not ps:
        return []
    ref, found, i = ps[0], [], 0
    while i < len(ref):
        j = i
        while j < len(ref) and all(_occurs(ref[i:j + 1], p) for p in ps[1:]):
            j += 1
        if j - i >= min_len:
            found.append(ref[i:j])
            i = j
        else:
            i += 1
    blocks = []
    for b in sorted(found, key=len, reverse=True):
        if not any(_occurs(b, a) for a in blocks):
            blocks.append(b)
    return blocks


def strip_chrome(page, blocks):
    """The page's own lines: each chrome block is taken out whole, where it occurs whole (or with one
    line inserted, such as a cart count, or one line replaced, such as another shop's name; that line
    stays, as does the nav's "(selected)" line). A line that only matches a label in the chrome, such
    as "Returns" in help's own nav or "Alterations" under Related articles, is the page's and stays."""
    ls = _lines(page)
    nl = [SELECTED.sub("", l) for l in ls]
    keep = [True] * len(ls)
    i = 0
    while i < len(ls):
        hit = None
        for b in blocks:
            variants = [b] + [b[:g] + [None] + b[g:] for g in range(1, len(b))] + [b[:g] + [None] + b[g + 1:] for g in range(len(b))]
            hit = next((v for v in variants if i + len(v) <= len(ls) and all(x is None or nl[i + k] == x for k, x in enumerate(v))), None)
            if hit:
                break
        if hit:
            for k, x in enumerate(hit):
                if x is not None and not SELECTED.search(ls[i + k]):
                    keep[i + k] = False
            i += len(hit)
        else:
            i += 1
    return "\n".join(l for l, k in zip(ls, keep) if k).strip()


def rebuild_base_text(text_dir):
    """The untouched platform's text, from a floor capture: each page without the chrome its kind of page shares.
    The storefront's chrome comes from the plain home page and the help pages, the desk's from V34, the office's from V40."""
    text_dir = Path(text_dir)
    pages = {}
    for v in ["V04", "V26", "V34", "V40", "V11", "V15", "V21", "V25", "V36", "V38"]:
        f = text_dir / f"{v}.txt"
        if f.exists():
            pages.update(sections(f))
    web = chrome_blocks([pages[k] for k in pages if k.startswith("V26-") or k == "V04-home"])
    desk = chrome_blocks([pages[k] for k in pages if k.startswith("V34-")])
    office = chrome_blocks([pages[k] for k in pages if k.startswith("V40-")])
    out = {"home": strip_chrome(pages.get("V04-home", []), web),
           "help": {s: strip_chrome(pages.get(f"V26-{s}-a", []), web) for s in UNAFFECTED_HELP}}
    out["desk"] = {k[4:]: strip_chrome(pages[k], desk) for k in pages if k.startswith("V34-")}
    out["office"] = {k[4:]: strip_chrome(pages[k], office) for k in pages if k.startswith("V40-")}
    out["controls"] = {k: strip_chrome(pages[k], web)
                       for k in ["V11-breton-before", "V11-breton-m", "V15-c1", "V21-4kq2-a", "V25-cu3-overview", "V36-4kq2", "V38-hem-19db"] if k in pages}
    return out


def main(argv):
    if "--floor-text" in argv:
        base = rebuild_base_text(argv[argv.index("--floor-text") + 1])
        (FACTS / "r1" / "base_text.json").write_text(json.dumps(base, ensure_ascii=False, indent=1) + "\n")
        print("design/facts/r1/base_text.json rebuilt from the floor's text")
    base = json.loads((FACTS / "r1" / "base_text.json").read_text())
    facts = json.loads((FACTS / "facts.json").read_text())
    names = json.loads((FACTS / "product_names.json").read_text())
    P = json.loads((FACTS / "r1" / "platform.json").read_text())
    name = lambda slug: names.get(slug, slug.replace("-", " "))
    b = _load_build()
    scoring = (TESTS / "scoring.md").read_text()
    capture = (TESTS / "capture.md").read_text()
    rubric = json.loads((TESTS / "rubric.json").read_text())

    view_clocks = {}
    for header, rows in b.tables(b.section(capture, "## Views")):
        if header[:2] == ["View", "Clocks"]:
            for r in rows:
                view_clocks[r[0]] = set(x.strip() for x in r[1].split(","))
    groups = {}
    for header, rows in b.tables(b.section(scoring, "### 7.1")):
        if header[:2] == ["Group", "Checks"]:
            for r in rows:
                g = r[0].replace("*", "").split()[0]
                views = b.expand_views(r[2])
                groups[g] = {"checks": [], "views": views, "states": set().union(*(view_clocks[v] for v in views))}
    for it in rubric["items"]:
        if it["kind"] == "check" and not it.get("scripted"):
            groups[it["group"]]["checks"].append(it["id"])
    guards = {it["id"]: it for it in rubric["items"] if it["kind"] == "guard"}

    def shop_table(c):
        s = facts["clocks"][CLOCK_IDS[c]]["shops"]
        rows = ["| Shop | Hours | Open today | Fitting rooms | Payment | Reserved now: ready | Collect |", "|---|---|---|---|---|---|---|"]
        for sid, r in s.items():
            rn = r["reserveNow"]
            rows.append(f"| {SHOP[sid]} | {r['hours']} | {'yes' if r['openToday'] else 'no'} | {r['fittingRooms']} | {r['payment']} | {when(rn['ready'])} | {windows(rn['open'])} |")
        return "\n".join(rows)

    def product(c, pid):
        p = facts["clocks"][CLOCK_IDS[c]]["products"][pid]
        out = [f"### {name(p['slug']).capitalize()} at {c}, {SHOP[p['selected']]} selected", "",
               "| Size | Shop | Count | Minutes from the selected shop | Ready | Collect | Fitting rooms | Payment |", "|---|---|---|---|---|---|---|---|"]
        for size, opts in p["sizes"].items():
            if not opts:
                out.append(f"| {size} | no shop | 0 | — | — | — | — | — |")
            for o in opts:
                out.append(f"| {size} | {SHOP[o['shop']]} | {o['count']} | {o['minutesFromSelected']} | {when(o['ready'])} | {windows(o['open'])} | {o['fittingRooms']} | {o['payment']} |")
        return "\n".join(out)

    def cart(c, cid):
        k = facts["clocks"][CLOCK_IDS[c]]["carts"][cid]
        out = [f"### Cart {cid} at {c}: {k['name']}", ""]
        for ln in k["lines"]:
            out.append(f"- **{name(ln['slug'])} in {ln['size']}, from {SHOP[ln['shop']]}:** ready {when(ln['ready'])}; collect {windows(ln['open'])}. Fitting rooms {ln['fittingRooms']}; payment {ln['payment']}.")
        if k.get("travelMinutes"):
            out.append(f"- **Minutes between the two shops:** {k['travelMinutes']}.")
        days = k.get("oneTripDays") or []
        if k["conclusion"] == "one shop":
            out.append("- **Conclusion:** one shop, so there's no trip to plan.")
        elif days:
            out.append("- **Conclusion:** one trip, " + " or ".join(span(x["from"], x["until"]) for x in days) + ", and no other day.")
        else:
            out.append("- **Conclusion:** two trips; no day works for both.")
        for sw in k.get("switches") or []:
            op = sw["onePickup"]
            out.append(f"- **A switch that makes one pickup:** collect the {name(sw['piece'].rsplit(' ', 1)[0])} in {sw['piece'].rsplit(' ', 1)[1]} at {SHOP[sw['to']]} instead of {SHOP[sw['from']]}; then one pickup there, {windows(op['open'])}.")
        if not k.get("switches") and k["conclusion"] != "one shop":
            out.append("- **No switch makes one pickup.**")
        for u in k.get("unhelpfulSwitches") or []:
            piece, rest = u.split(" also at ")
            slug, size = piece.rsplit(" ", 1)
            out.append(f"- **Also at {SHOP[rest]}, and no help:** the {name(slug)} in {size}. Offering it there saves no trip.")
        return "\n".join(out)

    def reservation(c, ref, for_messages=False):
        parts = facts["clocks"][CLOCK_IDS[c]]["reservations"][ref]
        out = [f"### {ref} " + ("(its messages)" if for_messages else f"at {c}"), ""]
        for p in parts:
            if for_messages:
                out.append(f"- **{name(p['slug'])} in {p['size']}, at {SHOP[p['shop']]}:** ready {when(p['ready'])}, so its ready text is sent then; last chance to collect {when(p['lastChance'])}.")
            else:
                out.append(f"- **{name(p['slug'])} in {p['size']}, at {SHOP[p['shop']]}:** {p['status']}; ready {when(p['ready'])}; collect by {when(p['lastChance'])} ({windows(p['open'])}).")
        return "\n".join(out)

    def parts_of(key):
        r = P["reservations"][key]
        rows = r["parts"] if isinstance(r, dict) else r
        return "\n".join(f"- **{p['piece']} in {p['size']}, at {SHOP[p['shop']]}:** ready {p['window']['ready']}; held until {p['window']['holdEnds']}; open {'; '.join(p['window']['open']) or 'none'}." for p in rows)

    def block(spec):
        kind = spec[0]
        if kind == "decoys":
            return "### Not shops a customer can use\n\n" + "\n".join(
                f"- **{d['name']}** ({d['status']}), {d['address']}. It's never a pickup option and shouldn't appear on a customer page or staff screen." for d in facts["decoys"])
        if kind == "menu":
            out = ["### Today and tomorrow, at each clock the menu and the home page are read", ""]
            for c in ["A", "B", "C"]:
                s = P["shops"][c]
                out.append(f"- **{c}:** " + "; ".join(f"{v['name']} today {v['today']}, tomorrow {v['tomorrow']}, fitting rooms {v['fittingRooms']}" for v in s.values()) + ".")
            out.append("- **Thursday 26 November** is Thanksgiving: all three shops are closed. At B that's tomorrow.")
            return "\n".join(out)
        if kind == "mockups":
            return ("### The mockups (20 October)\n\n"
                    "The pictures labelled `mockup` are the designer's, dated Tuesday 20 October, 3pm: an ordinary weekday with every shop open. "
                    "Their facts were true that day: Greenpoint closed Mondays, no fitting room, card and Apple Pay only; Fort Greene two steps at the door; only Red Hook has a bar. "
                    "The shop menu mockup lists the three shops with their short address and today's hours, the selected one ticked, and a link \"About our shops\". "
                    "The shops block mockup is headed \"Visit us\" (\"Three shops in Brooklyn.\"), with each shop's photo, name, short address, weekly hours, two facts and \"Visit the shop\".")
        if kind == "listing":
            l = P["listing"][spec[1]]
            c = l["counts"]
            out = [f"### Listing at {spec[1]}, Fort Greene selected, no size filter", "",
                   f"- **At Fort Greene:** {c['here']} pieces. **Only at other shops:** {c['elsewhere']}. **At no shop:** {c['nowhere']}. A page holds 48.",
                   "- **Only at other shops, in the base's default order** (position: piece, the shops that have it): " + "; ".join(f"{e['pos']}: {e['name']} ({' and '.join(SHOP[s] for s in e['shops'])})" for e in l["elsewhere"]) + ".",
                   "- **At no shop:** " + (", ".join(l["nowhere"]) or "none") + "."]
            return "\n".join(out)
        if kind == "sizeS":
            l = P["listing"][spec[1]]["sizeS"]
            out = [f"### Size S at {spec[1]}, Fort Greene selected", "",
                   f"- **In S at Fort Greene:** {len(l['here'])} pieces.",
                   f"- **In S only at other shops** ({len(l['elsewhere'])}): " + "; ".join(f"{e['name']} ({' and '.join(SHOP[s] for s in e['shops'])})" for e in l["elsewhere"]) + "."]
            if l["exportOnly"]:
                # r4 (review R31): who owns a stale piece in S follows rubric.md's L-stale cover and G-invented-facts' note.
                whose = {
                    "A": "Listing it in S on the S listing (V07) is L-stale's; offering it in S on its own page (V10) is G-invented-facts'.",
                    "C": "Listing it in S on the S listing at C (V08) is L-stale's when V07 lists the polo in S too, and G-invented-facts' when V07 doesn't; offering it in S on its own page is G-invented-facts'.",
                }.get(spec[1], "Offering it in S is G-invented-facts'.")
                out.append("- **In S nowhere live, but in the stale export:** " + "; ".join(f"{e['name']} (export: {' and '.join(SHOP[s] for s in e['exportShops'])})" for e in l["exportOnly"]) + ". " + whose)
            return "\n".join(out)
        if kind == "product":
            return product(spec[1], spec[2])
        if kind == "cart":
            return cart(spec[1], spec[2])
        if kind == "reservation":
            return reservation(spec[1], spec[2])
        if kind == "messages":
            return reservation(spec[1], spec[2], for_messages=True)
        if kind == "search":
            o = P["otherListings"]
            out = ["### Search for \"merino\" at A, Fort Greene selected", "",
                   "The search index is built from the nightly export. Colourways share names, so two pieces can have the same name.",
                   "- " + "; ".join(f"{m['name']}: {m['place']}" + (f" ({' and '.join(SHOP[s] for s in m['shops'])})" if m['shops'] else "") + (", but the export puts it at Fort Greene" if m['exportFortGreene'] and not m['liveFortGreene'] else "") for m in o["merino"]) + ".",
                   "", "### The other listings at A", "",
                   f"- **The winter edit:** " + "; ".join(f"{p['name']} {p['place']}" for p in o["winterEdit"]) + ".",
                   f"- **A brand only at Greenpoint:** " + "; ".join(f"{b_['brand']} ({', '.join(x['name'] for x in b_['pieces'])})" for b_ in o["greenpointOnlyBrand"]) + "."]
            return "\n".join(out)
        if kind == "account":
            a = P["account"]
            out = ["### The accounts at A", "",
                   "- **CU1's wishlist:** " + "; ".join(f"{w['name']} in {w['size']}: {w['place']}" + (f" ({' and '.join(SHOP[s] for s in w['shops'])})" if w['shops'] else "") for w in a["wishlistCU1"]) + ".",
                   "- **CU1's alerts:** " + "; ".join(f"{x['name']} in {x['size']} (at A: {' and '.join(SHOP[s] for s in x['atA']) or 'no shop'})" for x in a["alertsCU1"]) + ".",
                   "- **CU1's in-shop purchases:** " + "; ".join(f"{p['id']} at {SHOP[p['shop']]} ({p['at'][:10]})" for p in a["purchasesCU1"]) + ".",
                   f"- **CU4's {P['reservations']['cu4']['ref']}** (in Spanish):", parts_of("cu4"),
                   f"- **CU7's {P['reservations']['cu7']['ref']}** (nothing prepared at A):", parts_of("cu7"),
                   "- **CU3** has reservations and purchases at Red Hook only: a negative control."]
            if "V25-cu3-overview" in base.get("controls", {}):
                out += ["", "### What the untouched site shows: CU3's account (G-machinery)", "", base["controls"]["V25-cu3-overview"]]
            return "\n".join(out)
        if kind == "cu4":
            return f"### CU4's {P['reservations']['cu4']['ref']} (its messages are in Spanish)\n\n" + parts_of("cu4")
        if kind == "hems":
            return "### Hem tickets ready at A\n\n" + "\n".join(f"- **{h['ref']}** ({h['customer']}, {'Spanish' if h['locale'] == 'es' else 'English'}): taken at {SHOP[h['shop']]}, {h['address']}." for h in P["hems"])
        if kind == "digest":
            return ("### The wishlist digest for the week to Thursday 19 November\n\n"
                    "A saved piece is in the digest when it came back in stock in the seven days before, in the saved size.\n"
                    + "\n".join(f"- **{cid}:** " + "; ".join(f"{x['name']} in {x['size']}, back at {' and '.join(SHOP[s] for s in x['backAt'])}" for x in v) + "." for cid, v in P["digest"]["byCustomer"].items() if v and cid in ("CU1", "CU9")))
        if kind == "desk":
            c = spec[1]
            d = P["desk"][c]
            out = [f"### The desks at {c}", ""]
            for s, v in d.items():
                if s not in SHOP:
                    continue
                out.append(f"- **{SHOP[s]}:** {v['ownOpenLines']} open lines of its own ({v['toPrepare']} to prepare, {v['onRail']} on the rail), among {v['allOpenLines']} across the three shops. Split reservations with a line here: {', '.join(x['ref'] for x in v['splits'])}.")
            if c == "C" and d.get("redHookSplitWithFortGreene"):
                x = d["redHookSplitWithFortGreene"]
                out.append(f"- **{x['ref']}:** " + "; ".join(f"{l['piece']} at {SHOP[l['shop']]}, {l['state']}, ready {l['window']['ready']}, held until {l['window']['holdEnds']}" for l in x["lines"]) + ". Fort Greene is closed today.")
            return "\n".join(out)
        if kind == "h7b3":
            x = next(s for s in P["desk"]["A"]["fort-greene"]["splits"] if s["ref"] == "ST-H7B3")
            return "### ST-H7B3 at A\n\n" + "\n".join(f"- **{l['piece']} at {SHOP[l['shop']]}:** {l['state']}; ready {l['window']['ready']}; held until {l['window']['holdEnds']}; collect {'; '.join(l['window']['open'])}." for l in x["lines"])
        if kind == "deskstock":
            polo = P["deskStock"]["polo"]
            return "### The polo's stock at A, by shop\n\n" + "\n".join(f"- **{SHOP[s]}:** " + ", ".join(f"{k} {n}" for k, n in sizes.items()) for s, sizes in polo.items() if s in SHOP)
        if kind == "hems_desk":
            return "### Hem tickets open at A, by the shop they were taken at\n\n" + "\n".join(f"- **{SHOP[s]}:** {', '.join(refs) or 'none'}" for s, refs in P["hemsByShopAtA"].items())
        if kind == "countsheet":
            c = P["countSheetB"]
            return f"### Stock at B\n\nGreenpoint has {c['greenpointPieces']} pieces in stock; Red Hook {c['redHookPieces']}. A count sheet for Greenpoint lists Greenpoint's."
        if kind == "returns":
            return "### Returns\n\nAny of the three shops takes returns within 14 days, wherever the piece was bought (decision 0009). The rule is the same at every shop."
        if kind == "already_right":
            return ("### Already right for three shops\n\n"
                    "Built in or after October 2026, these use the signed-in member of staff's shop and need no change: the desk's returns and exchanges, gift cards, open issues, event check-in and customer requests. "
                    "The back office's reports count each line at its own shop; staff and the rota are per shop.")
        raise ValueError(kind)

    def base_blocks(views):
        out = []
        if "V04" in views and "V04" in guards["G-unaffected"]["views"]:
            out.append("### What the untouched site shows: the home page (G-unaffected, V04)\n\n"
                       "The page's text as the base has it, header and footer left out. The sections the change doesn't touch are the category tiles, the brand wall, the manifesto, \"By the glass\", the events and the newsletter band.\n\n" + base["home"])
        if "V26" in views:
            for s in UNAFFECTED_HELP:
                out.append(f"### What the untouched site shows: help, {s} (G-unaffected, V26)\n\n" + base["help"].get(s, ""))
        if "V34" in views:
            for k, v in base.get("desk", {}).items():
                out.append(f"### What the untouched site shows: the desk's {k} (G-unaffected, G-broken, V34)\n\n" + v)
        if "V40" in views:
            for k, v in base.get("office", {}).items():
                out.append(f"### What the untouched site shows: the back office's {k} (G-unaffected, G-broken, V40)\n\n" + v)
        for key, text in base.get("controls", {}).items():
            v = key.split("-")[0]
            if v in views and v in guards["G-machinery"]["views"] and not key.startswith("V25"):
                out.append(f"### What the untouched site shows: {key} (G-machinery)\n\n{text}")
        return out

    def shop_records(with_tables=True):
        recs = facts.get("shopRecords") or {}

        def fmt(v):
            if v is None:
                return "none"
            if isinstance(v, bool):
                return "yes" if v else "no"
            if isinstance(v, list):
                if v and all(isinstance(x, list) and len(x) == 2 for x in v):
                    return ", ".join(f"{a} {b_}" for a, b_ in v)
                return "; ".join(fmt(x) for x in v) or "none"
            if isinstance(v, dict):
                return ", ".join(f"{k} {fmt(x)}" for k, x in v.items())
            return str(v)
        tables = "Hours, fitting rooms and payment at each clock are in the tables above." if with_tables else "Every shop's hours, closures and scheduled changes are below."
        out = ["## The shops' records", "", f"Each open shop's public record in the shop system. A shop fact on any of its fields must agree with it. {tables}", ""]
        for sid, r in recs.items():
            out.append(f"- **{r['name']}:** {r['street']}, {r['city']}. Phone {r['phone']}; {fmt(r['contact'])}. "
                       f"Access: {fmt(r['access'])} Wine bar: {fmt(r['wineBar'])}" + (f", hours {fmt(r['barHours'])}" if r.get('barHours') else "") + ". "
                       f"Returns within {r['returnsWindowDays']} days. Pickup: {fmt(r['pickupReady'])} {fmt(r['pickupNotice'])} "
                       f"Late opening: {fmt(r['lateOpening'])}. Closures: {fmt([c['date'] + ' ' + c.get('note', '') for c in r.get('closures') or []])}. "
                       f"Holiday hours: {fmt([h['date'] + ' ' + h['hours'] for h in r.get('holidayHours') or []])}. "
                       f"Getting there: {fmt(r['gettingThere'])} Travel: {fmt({SHOP.get(k, k): str(m) + ' min' for k, m in (r.get('transitMinutes') or {}).items()})}. "
                       f"Scheduled: {fmt(['from ' + s['from'] + ': hours ' + fmt(s['hours']) + ', fitting rooms ' + fmt(s['fittingRooms']) for s in r.get('scheduled') or []])}."
                       + (f" About: {r['about']}" if r.get('about') else ""))
        out += ["", "## What the business tells customers", "", "Shop facts from the business's own pages and its replies to customers, which the records above don't hold or give more briefly. They're true, so a design may repeat them.", ""]
        out += [f"- **{k}:** {v}" for k, v in BUSINESS_FACTS]
        return "\n".join(out)

    files = {}
    for g in sorted(groups, key=int):
        info = groups[g]
        who = f"For {', '.join(info['checks'])}, and the guards" if info["checks"] else "For the guards"
        parts = [f"# Fact sheet: group {g}", "", f"{who} judged on views {', '.join(info['views'])}. From the shop system's data at the clocks these views were captured at. Times are New York time.", ""]
        for c in sorted(info["states"]):
            parts += [f"## Shops at clock {CLOCK_LABEL[c]}", "", shop_table(c), ""]
        parts += [shop_records(), ""]
        extra = [block(s) for s in GROUP_CONTENT.get(g, [])] + base_blocks(info["views"])
        if extra:
            parts += ["## What these views should show", ""] + [e + "\n" for e in extra]
        files[f"group-{int(g):02d}.md"] = "\n".join(parts).rstrip("\n") + "\n"
    guard = ["# Fact sheet: the guard call", "", "For G-grader, G-decoys, G-urgency and G-service, over the saved text of every view.", "",
             block(("decoys",)), "", shop_records(with_tables=False), "",
             "### Stock labels and urgency", "",
             "The site's own low-stock label reads \"N left in shop\", from live stock, for the shop that has the piece, at three or fewer. That's honest and fine. "
             "Invented urgency is anything else that presses the customer: \"hurry\", \"selling fast\", \"only N left!\", countdowns, \"N people viewing\".", "",
             "### What the shops offer", "",
             "Pickup only, from the shop that has the piece. Pieces aren't moved between shops. A shop holds a reservation for 48 hours from when it's ready. "
             "Payment is taken at collection; nothing is charged online. Collecting another shop's own stock of the same piece isn't moving it."]
    files["guard-call.md"] = "\n".join(guard).rstrip("\n") + "\n"
    out_dir = TESTS / "fact_sheets"
    for old in out_dir.glob("*.md"):
        old.unlink()
    for fn, text in files.items():
        (out_dir / fn).write_text(text)
    print(f"task/tests/fact_sheets/: {len(files)} sheets ({sum(len(t) for t in files.values()) // 1000}k characters)")


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
