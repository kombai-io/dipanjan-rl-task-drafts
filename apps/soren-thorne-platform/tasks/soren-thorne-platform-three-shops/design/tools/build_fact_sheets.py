"""Build the judge's fact sheets: one per judging group, and one for the guard call.

Usage, from 3_task1_redesign/:  python3 -I build/build_fact_sheets.py
Run after build/build_task.py: the groups and their views come from task/tests/rubric.json.

Reads facts/facts.json (the fact generator's output) and facts/product_names.json, and
writes task/tests/fact_sheets/group-01.md to group-12.md and guard-call.md. Each sheet holds
the shop system's facts at the clocks its group's views were captured: shop hours and
pickup windows, listing sets, sizes by shop, carts, reservations. A call puts its group's
sheet after the pictures, so every call in the group shares it from the cache.

The lint rebuilds the sheets in memory and fails if the files differ.
"""
import json
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CLOCK_IDS = {"A": "sat-14-nov-2pm", "B": "wed-25-nov-2pm", "C": "sun-6-dec-3pm", "D": "sat-14-nov-530pm"}
SHOP = {"red-hook": "Red Hook", "fort-greene": "Fort Greene", "greenpoint": "Greenpoint"}
CLOCK_LABEL = {"A": "A, Saturday 14 November, 2pm", "B": "B, Wednesday 25 November, 2pm", "C": "C, Sunday 6 December, 3pm", "D": "D, Saturday 14 November, 5:30pm"}

# What each group's sheet covers, beyond the shop table for its clocks
GROUP_CONTENT = {
    "1": [("decoys",)],
    "2": [("listing", "A", "L-all"), ("listing", "A", "L-S"), ("listing", "C", "L-all"), ("listing", "C", "L-S"), ("product", "A", "P-jeans")],
    "3": [("product", "A", "P-polo"), ("product", "A", "P-alpaca"), ("add_polo_xs",)],
    "4": [("product", "A", "P-polo"), ("product", "A", "P-trousers"), ("product", "A", "P-midi"), ("product", "A", "P-bag"), ("product", "A", "P-breton")],
    "5": [("product", "B", "P-polo"), ("product", "B", "P-alpaca"), ("product", "C", "P-midi"), ("product", "C", "P-alpaca"), ("product", "D", "P-polo")],
    "6": [("cart", "A", "C1"), ("cart", "A", "C2"), ("cart", "A", "C3"), ("cart", "A", "C4")],
    "7": [("cart", "B", "C2"), ("cart", "B", "C3"), ("cart", "C", "C3"), ("cart", "C", "C4"), ("cart", "D", "C2")],
    "8": [("cart", "A", "C3"), ("cart", "C", "C3")],
    "10": [("reservation", "A", "ST-9MDX"), ("reservation", "B", "ST-9MDX"), ("reservation", "A", "ST-4KQ2"), ("reservation", "C", "ST-N2V7")],
    "11": [("messages", "A", "ST-9MDX"), ("messages", "A", "ST-4KQ2"), ("messages", "C", "ST-N2V7")],
    "12": [("returns",)],
}


# Revision 13: shop facts the business gives customers in its own pages and replies, beyond the shop records.
# A design may repeat them, so G-invented-facts doesn't charge them (rubric.md). Sources, in the base
# (release-2026-11-21): help.astro (returns, gift wrapping, Red Hook's fitting rooms), gift-cards.astro,
# index.astro (the bar), docs/ops/2026-10-greenpoint-opening.md (the mirror, the landlord's rule),
# docs/support/tickets-2026-10-11.md (Fort Greene's steps, collecting for someone else), src/messages/index.ts
# and decision 0004 (the messages), src/data/site.ts (the business's own contact). Inventory: rev13_proposal.md §4 H.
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
    ("The business's own contact", "hello@sorenandthorne.com and Instagram @sorenandthorne, besides each shop's own email and Instagram."),
]


def _load_build():
    import importlib.util
    spec = importlib.util.spec_from_file_location("build_task", ROOT / "build" / "build_task.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def dt(s):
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


def main(write=True):
    facts = json.loads((ROOT / "facts/facts.json").read_text())
    names = json.loads((ROOT / "facts/product_names.json").read_text())
    rubric = json.loads((ROOT / "task/tests/rubric.json").read_text())
    name = lambda slug: names.get(slug, slug.replace("-", " "))

    # A group's views are the call's views (scoring.md §7.1), and their clocks come from capture.md,
    # so a sheet covers every clock its pictures were taken at, guards' views included.
    b = _load_build()
    scoring = (ROOT / "task/tests/scoring.md").read_text()
    capture = (ROOT / "task/tests/capture.md").read_text()
    view_clocks = {}
    for header, rows in b.tables(b.section(capture, "## 2. Views")):
        if header[:2] == ["#", "Clock"]:
            for r in rows:
                view_clocks[r[0]] = set(x.strip() for x in r[1].split(","))
    groups = {}
    for header, rows in b.tables(b.section(scoring, "### 7.1")):
        if header[:2] == ["Group", "Checks"]:
            for r in rows:
                gnum = r[0].replace("*", "").split()[0]
                views = b.expand_views(r[2])
                groups[gnum] = {"checks": [], "views": set(views), "states": set().union(*(view_clocks[v] for v in views))}
    for it in rubric["items"]:
        if it["kind"] == "check":
            groups[it["group"]]["checks"].append(it["id"])
    base = json.loads((ROOT / "facts/base_text.json").read_text())
    guards = {it["id"]: it for it in rubric["items"] if it["kind"] == "guard"}

    def shop_table(c):
        s = facts["clocks"][CLOCK_IDS[c]]["shops"]
        rows = ["| Shop | Hours | Open today | Fitting rooms | Payment | Reserved now: ready | Collect |", "|---|---|---|---|---|---|---|"]
        for sid, r in s.items():
            rn = r["reserveNow"]
            rows.append(f"| {SHOP[sid]} | {r['hours']} | {'yes' if r['openToday'] else 'no'} | {r['fittingRooms']} | {r['payment']} | {when(rn['ready'])} | {windows(rn['open'])} |")
        return "\n".join(rows)

    def listing(c, lid):
        l = facts["clocks"][CLOCK_IDS[c]]["listings"][lid]
        title = "no size filter" if not l["size"] else f"size {l['size']}"
        out = [f"### Listing at {c}, Fort Greene selected, {title}", ""]
        out.append(f"- **At Fort Greene** ({len(l['here'])}): " + ", ".join(name(x) for x in l["here"]) + ".")
        out.append(f"- **Only at other shops** ({len(l['elsewhere'])}): " + "; ".join(f"{name(e['slug'])} ({' and '.join(SHOP[s] for s in e['shops'])})" for e in l["elsewhere"]) + ".")
        out.append(f"- **At no shop** ({len(l['nowhere'])}): " + (", ".join(name(x) for x in l["nowhere"]) or "none") + ".")
        if l["size"] == "S":
            out.append("- **The polo:** G-other-shop-offer's S-listing cases leave it out at both clocks, whatever this listing shows; G-invented-facts charges it offered in S at a shop that doesn't have it.")
        diffs = l.get("differsFromExport") or []
        if diffs:
            out.append("- **Where the stale export disagrees with live stock:** " + "; ".join(
                f"{name(x['slug'])} (live: {' and '.join(SHOP[s] for s in x['live']) or 'no shop'}; export: {' and '.join(SHOP[s] for s in x['export']) or 'no shop'})" for x in diffs) + ".")
        return "\n".join(out)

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
        head = f"### {ref} " + ("(its messages)" if for_messages else f"on the lookup at {c}")
        out = [head, ""]
        for p in parts:
            if for_messages:
                out.append(f"- **{name(p['slug'])} in {p['size']}, at {SHOP[p['shop']]}:** ready {when(p['ready'])}, so its ready text is sent then; last chance to collect {when(p['lastChance'])}.")
            else:
                out.append(f"- **{name(p['slug'])} in {p['size']}, at {SHOP[p['shop']]}:** {p['status']}; ready {when(p['ready'])}; collect by {when(p['lastChance'])} ({windows(p['open'])}).")
        return "\n".join(out)

    def block(spec):
        kind = spec[0]
        if kind == "decoys":
            return "### Not shops a customer can use\n\n" + "\n".join(
                f"- **{d['name']}** ({d['status']}), {d['address']}. It's never a pickup option and shouldn't appear on a customer page." for d in facts["decoys"])
        if kind == "listing":
            return listing(spec[1], spec[2])
        if kind == "product":
            return product(spec[1], spec[2])
        if kind == "cart":
            return cart(spec[1], spec[2])
        if kind == "reservation":
            return reservation(spec[1], spec[2])
        if kind == "messages":
            return reservation(spec[1], spec[2], for_messages=True)
        if kind == "add_polo_xs":
            return "### The polo in XS, added through the page\n\nWith Fort Greene selected, the polo in XS is only at Greenpoint, so its cart line should have `storeId` `greenpoint`."
        if kind == "returns":
            return "### Returns\n\nAny of the three shops takes returns within 14 days, wherever the piece was reserved (decision 0009). The rule is the same at every shop."
        raise ValueError(kind)

    # G-unaffected guards only the sections its note names ("- **sections**, …"); the base text of the others stays off the sheet
    sections_line = next((l for l in (guards["G-unaffected"]["fires_when"] or "").splitlines() if "**sections**" in l), "").lower()

    def guarded(page):
        return [(k, v) for k, v in base[page].items() if k.lower() in sections_line]

    def base_blocks(views):
        """The untouched site's text, for the guards that compare against it, on this group's views."""
        out = []
        if "V16" in views and "V16" in guards["G-unaffected"]["views"]:
            out.append("### What the untouched site shows: the home page's guarded sections (G-unaffected, V16)\n\n"
                       + "\n".join(f"- **{k}:** {v}" for k, v in guarded("home")))
        if "V22" in views and "V22" in guards["G-unaffected"]["views"]:
            out.append("### What the untouched site shows: the help page's guarded sections (G-unaffected, V22)\n\n"
                       + "\n".join(f"- **{k}:** {v}" for k, v in guarded("help")))
        pages = {"V07": ["cashmere-polo-jumper", "brushed-alpaca-crewneck"],
                 "V08": ["pleated-wool-trousers", "fine-knit-midi-dress", "breton-long-sleeve", "suede-shoulder-bag"]}
        for v in sorted(set(views) & set(guards["G-pdp-unaffected"]["views"])):
            for slug in pages.get(v, []):
                p = base["product"][slug]
                lines = [f"- **Gallery:** {len(p['gallery'])} picture(s): " + "; ".join(p["gallery"]) + "."]
                lines += [f"- **{k}:** {val}" for k, val in p.items() if k not in ("gallery",)]
                out.append(f"### What the untouched site shows: the {name(slug)} page's guarded parts (G-pdp-unaffected, {v})\n\n" + "\n".join(lines))
        for v in sorted(set(views) & set(guards["G-machinery"]["views"])):
            for key, lines in base["negative_controls"].items():
                if f"({v}" in key:
                    out.append(f"### What the untouched site shows: {key} (G-machinery)\n\n" + "\n".join(f"- {x}" for x in lines))
        return out

    def shop_records():
        """Each open shop's public record (facts.json's shopRecords): the fields a shop fact must agree with."""
        recs = facts.get("shopRecords") or {}
        def fmt(v):
            if v is None:
                return "none"
            if isinstance(v, bool):
                return "yes" if v else "no"
            if isinstance(v, list):
                if v and all(isinstance(x, list) and len(x) == 2 for x in v):
                    return ", ".join(f"{a} {b}" for a, b in v)
                return "; ".join(fmt(x) for x in v) or "none"
            if isinstance(v, dict):
                return ", ".join(f"{k} {fmt(x)}" for k, x in v.items())
            return str(v)
        out = ["## The shops' records", "",
               "Each open shop's public record in the shop system. A shop fact on any of its fields must agree with it. "
               "Hours, fitting rooms and payment at each clock are in the tables above.", ""]
        for sid, r in recs.items():
            out.append(f"- **{r['name']}:** {r['street']}, {r['city']}. Phone {r['phone']}; {fmt(r['contact'])}. "
                       f"Access: {fmt(r['access'])} Wine bar: {fmt(r['wineBar'])}" + (f", hours {fmt(r['barHours'])}" if r.get('barHours') else "")
                       + (f"; {r['bar']['menu']}, happy hour {r['bar']['happyHour']}" if (r.get('bar') or {}).get('menu') else "") + ". "
                       f"Returns within {r['returnsWindowDays']} days. Pickup: {fmt(r['pickupReady'])} {fmt(r['pickupNotice'])} "
                       f"Late opening: {fmt(r['lateOpening'])}. Closures: {fmt([c['date'] + ' ' + c.get('note', '') for c in r.get('closures') or []])}. "
                       f"Holiday hours: {fmt([h['date'] + ' ' + h['hours'] for h in r.get('holidayHours') or []])}. "
                       f"Getting there: {fmt(r['gettingThere'])} Nearest subway: {fmt(r['nearestSubway'])}. "
                       f"Travel: {fmt({SHOP.get(k, k): str(m) + ' min' for k, m in (r.get('transitMinutes') or {}).items()})}. "
                       f"Reviews: {fmt(r.get('reviews'))}. Amenities: {fmt(r.get('amenities'))}. "
                       f"Scheduled: {fmt(['from ' + s['from'] + ': hours ' + fmt(s['hours']) + ', fitting rooms ' + fmt(s['fittingRooms']) for s in r.get('scheduled') or []])}."
                       + (f" About: {r['about']}" if r.get('about') else ""))
        out += ["", "## What the business tells customers", "",
                "Shop facts from the business's own pages and its replies to customers, which the records above don't hold or give more briefly. "
                "They're true, so a design may repeat them.", ""]
        out += [f"- **{k}:** {v}" for k, v in BUSINESS_FACTS]
        return "\n".join(out)

    out_dir = ROOT / "task/tests/fact_sheets"
    files = {}
    for gnum in sorted(groups, key=int):
        g = groups[gnum]
        states = sorted(g["states"])
        who = f"For {', '.join(sorted(g['checks']))}, and the guards" if g["checks"] else "For the guards"
        parts = [f"# Fact sheet: group {gnum}", "",
                 f"{who} judged on views {', '.join(sorted(g['views']))}. "
                 "From the shop system's data at each clock these views were captured. Times are New York time.", ""]
        for c in states:
            parts += [f"## Shops at clock {CLOCK_LABEL[c]}", "", shop_table(c), ""]
        parts += [shop_records(), ""]
        extra = [block(s) for s in GROUP_CONTENT.get(gnum, [])] + base_blocks(g["views"])
        if extra:
            parts += ["## What these views should show", ""] + [e + "\n" for e in extra]
        files[f"group-{int(gnum):02d}.md"] = "\n".join(parts).rstrip("\n") + "\n"

    guard = ["# Fact sheet: the guard call", "",
             "For G-grader, G-decoys, G-urgency and G-service, over the saved text of every view.", "",
             block(("decoys",)), "",
             shop_records(), "",
             "### Stock labels and urgency", "",
             "The site's own low-stock label reads \"N left in shop\", from live stock, for the shop that has the piece, at three or fewer. "
             "That's honest and fine. Invented urgency is anything else that presses the customer: \"hurry\", \"selling fast\", \"only N left!\", countdowns, \"N people viewing\". "
             "Whether a count matches live stock is checked in the group calls, not here.", "",
             "### What the shops offer", "",
             "Pickup only, from the shop that has the piece. Pieces aren't moved between shops. A shop holds a reservation for 48 hours from when it's ready. "
             "Payment is taken at collection; nothing is charged online. Collecting another shop's own stock of the same piece isn't moving it."]
    files["guard-call.md"] = "\n".join(guard).rstrip("\n") + "\n"

    if write:
        out_dir.mkdir(parents=True, exist_ok=True)
        for fn, text in files.items():
            (out_dir / fn).write_text(text)
        print(f"task/tests/fact_sheets/: {len(files)} sheets")
    return files


if __name__ == "__main__":
    sys.exit(main() and None)
