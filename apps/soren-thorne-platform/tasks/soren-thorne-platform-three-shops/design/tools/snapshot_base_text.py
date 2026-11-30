"""Snapshot the untouched base's text for the guards that compare against it.

Usage, from 3_task1_redesign/:  python3 -I build/snapshot_base_text.py "<site repo>"
Writes facts/base_text.json, which build/build_fact_sheets.py reads. Run it once per base tag;
it reads the site repo and never writes to it.

- **Guarded sections** (G-unaffected, G-pdp-unaffected): their rendered text, read from the
  base's prerendered pages in dist/client. These sections don't depend on the selected shop.
- **Negative controls** (G-machinery): the lines where the untouched site says where to go,
  taken literally from the base's templates and data with Fort Greene selected. These pages
  render in the browser, so the 2.2 floor run's saved text is the fuller record; it should
  agree with these lines.
"""
import json
import sys
from pathlib import Path

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
PRODUCTS = ["cashmere-polo-jumper", "brushed-alpaca-crewneck", "pleated-wool-trousers", "fine-knit-midi-dress",
            "breton-long-sleeve", "suede-shoulder-bag"]  # the product pages in V07 and V08


def text(node):
    return " ".join(node.get_text(" ", strip=True).split()) if node else None


def main():
    site = Path(sys.argv[1])
    client = site / "dist/client"
    soup = lambda rel: BeautifulSoup((client / rel).read_text(), "html.parser")

    home = soup("index.html")
    out = {"source": "the base's prerendered pages (dist/client) and templates, release-2026-11-20",
           "home": {}, "help": {}, "product": {}, "negative_controls": {}}
    for label, sel in [("Category tiles", "section.cats"), ("This month", "section.month"),
                       ("Manifesto (Clothes at the front. Wine at the back.)", "section#bar .mf-left"),
                       ("By the glass this week", "section#bar .mf-list"), ("Events", "section#events"),
                       ("Newsletter", "section.news")]:
        out["home"][label] = text(home.select_one(sel))

    helpp = soup("help/index.html")
    for sid, label in [("sizing", "Sizing"), ("care", "Caring for wool, cashmere and silk"), ("alterations", "Alterations"),
                       ("gift-wrapping", "Gift wrapping"), ("gift-cards", "Gift cards")]:
        out["help"][label] = text(helpp.select_one(f"section#{sid}"))

    for slug in PRODUCTS:
        p = soup(f"product/{slug}/index.html")
        accs = {}
        for d in p.select("details.acc"):
            title = text(d.find("summary"))
            if title != "Pickup and holds":  # the pickup section isn't guarded: it's P-7's and P-cash's
                accs[title] = text(d.select_one(".acc-body"))
        out["product"][slug] = {
            "gallery": [img.get("alt") for img in p.select("div.gal figure img")],
            "size guide": text(p.select_one("[data-sizeguide]")),
            **accs,
            "heart button": (p.select_one("button[data-save]") or {}).get("aria-label"),
        }

    # Negative controls: literal lines from the templates, filled from data/shop-system with Fort Greene selected.
    out["negative_controls"] = {
        "Breton page (V08), Fort Greene selected": [
            "Every size is selectable; the button reads \"Add to pickup cart\".",
            "Perks under the button: \"Pickup only · no shipping\", \"Ready in 2 hours\", \"Pay in the shop\".",
            "Pickup box: \"Collect at Fort Greene\", \"212 DeKalb Avenue, Brooklyn, NY 11205\", "
            "\"Shop open Mon–Sat 10am–6pm, closed Sun. We hold your pieces for 48 hours at the counter.\"",
            "It names no other shop, no travel time and no choice of shop.",
        ],
        "Breton card on the listing (V03)": [
            "Picture, brand, name and price. Fort Greene has five, so no low-stock label. No shop named.",
        ],
        "Cart C1 (V11), the Breton in S from Fort Greene": [
            "One line: the piece's name, brand, colour, size S and price, with no shop named.",
            "Under the heading: \"Pickup only · pay in the shop\". Above the form: \"Nothing is charged online. You pay in the shop when you collect.\"",
            "\"Collect\" choices: \"Today, after 3pm\", \"Tomorrow, from 11am\", \"This week, held 48h\". Then name, mobile and \"Reserve for pickup\".",
        ],
        "ST-4KQ2's lookup (V17), at A": [
            "Status \"Ready to collect\": \"It's steamed, tagged and waiting at the counter, with a fitting room set aside.\"",
            "Where: \"Søren & Thorne, 317 Van Brunt Street, Brooklyn, NY 11231\"; Red Hook's hours; its getting-there line.",
            "Collect by Sunday November 15, 6pm. \"Nothing is charged online. Pay when you collect, by card, Apple Pay or cash.\"",
            "That's right for this one-shop reservation, which is at Red Hook.",
        ],
        "ST-4KQ2's messages (V20)": [
            "Confirmation email: \"Where: our shop at 317 Van Brunt Street, Red Hook, Brooklyn, NY 11231\"; a ready time; the 48-hour hold; "
            "\"You pay when you collect, by card, Apple Pay or cash. There's a fitting room set aside for you, so you can try everything on first.\"",
            "Ready text: \"Søren & Thorne: your pieces are ready at 317 Van Brunt St (ref ST-4KQ2).\" with Red Hook's closing time and the last day to collect.",
            "All right for this one-shop reservation at Red Hook.",
        ],
    }

    # Spot checks that the rendered text matches the source
    help_src = (site / "src/pages/help.astro").read_text()
    assert "Wash knitwear less than you think" in help_src and "Wash knitwear less than you think" in out["help"]["Caring for wool, cashmere and silk"]
    assert out["product"]["breton-long-sleeve"]["heart button"] == "Save for later"
    for slug, p in out["product"].items():
        assert p["gallery"], slug
    (ROOT / "facts/base_text.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
    print("facts/base_text.json:", len(out["home"]), "home sections,", len(out["help"]), "help sections,", len(out["product"]), "product pages,",
          len(out["negative_controls"]), "negative controls")


if __name__ == "__main__":
    main()
