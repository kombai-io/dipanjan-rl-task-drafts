"""Builds the two designer mockups (product.md §4.10) as HTML, in the current site's look.

Run with: python3 -I build_mockups.py   (writes shop-menu.html and home-shops.html beside this file)
Then render each at 1440 px wide with headless Chrome (see render.sh).

Facts are as they stood on Tue 20 Oct 2026, 3pm (seed_constraints.md §6). Nothing here goes into the repo.
"""
from pathlib import Path

HERE = Path(__file__).resolve().parent
V2 = Path.home() / "_code/202611/20261108_Working Repos for RL Problems/1_V2. SørenAndThorne"
V3 = Path.home() / "_code/202611/20261108_Working Repos for RL Problems/1_V3. SørenAndThorne"

def uri(p: Path) -> str:
    return p.resolve().as_uri()

FONT_SANS = uri(V2 / "node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2")
FONT_MONO = uri(V2 / "node_modules/@fontsource/dm-mono/files/dm-mono-latin-400-normal.woff2")
FONT_MONO5 = uri(V2 / "node_modules/@fontsource/dm-mono/files/dm-mono-latin-500-normal.woff2")
IMG = {
    "red-hook": uri(V3 / "public/images/shops/red-hook.jpg"),
    "fort-greene": uri(V2 / "public/images/shops/fort-greene.jpg"),
    "greenpoint": uri(V2 / "public/images/shops/greenpoint.jpg"),
    "hero-coat": uri(V2 / "public/images/editorial/hero-coat.jpg"),
    "hero-interior": uri(V2 / "public/images/editorial/hero-interior.jpg"),
}

ICON = {
    "search": '<circle cx="9" cy="9" r="5.5"/><path d="m13 13 4 4"/>',
    "pin": '<path d="M10 17.5s-5.5-5-5.5-9a5.5 5.5 0 0 1 11 0c0 4-5.5 9-5.5 9Z"/><circle cx="10" cy="8.5" r="1.8"/>',
    "bag": '<path d="M4 7h12l-.8 10H4.8L4 7Z"/><path d="M7 7V5.8a3 3 0 0 1 6 0V7"/>',
    "plus": '<path d="M10 4v12M4 10h12"/>',
    "chevronDown": '<path d="m5 8 5 5 5-5"/>',
    "check": '<path d="m4.5 10.5 3.5 3.5 7.5-8"/>',
    "arrowRight": '<path d="M3.5 10h12.5M11.5 5.5 16 10l-4.5 4.5"/>',
}

def icon(name: str, size: int = 20) -> str:
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 20 20" fill="none" stroke="currentColor" '
            f'stroke-width="1.25" stroke-linecap="square" aria-hidden="true">{ICON[name]}</svg>')

BASE_CSS = f"""
@font-face {{ font-family: 'Schibsted Grotesk Variable'; font-weight: 400 900; src: url('{FONT_SANS}') format('woff2'); }}
@font-face {{ font-family: 'DM Mono'; font-weight: 400; src: url('{FONT_MONO}') format('woff2'); }}
@font-face {{ font-family: 'DM Mono'; font-weight: 500; src: url('{FONT_MONO5}') format('woff2'); }}
:root {{
  --bg: #ffffff; --ink: #111111; --ink-2: #3a3835; --muted: #76726c; --hair: #e2ded8; --field: #f3f2ef;
  --surface: #e7e3de; --paper: #f3efe8; --tag: #efe6d1; --wine: #5a1d28; --wine-ink: #f5ebe6; --sold: #b9b4ad;
  --sans: 'Schibsted Grotesk Variable', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  --mono: 'DM Mono', ui-monospace, 'SF Mono', Menlo, monospace;
  --gutter: 28px;
}}
*, *::before, *::after {{ box-sizing: border-box; }}
html, body {{ margin: 0; background: var(--bg); color: var(--ink); }}
body {{ font-family: var(--sans); font-size: 14px; line-height: 1.5; -webkit-font-smoothing: antialiased; width: 1440px; }}
img {{ display: block; max-width: 100%; }}
a {{ color: inherit; text-decoration: none; }}
h1, h2, h3, h4, p {{ margin: 0; font-weight: 400; }}
ul, ol, dl {{ margin: 0; padding: 0; list-style: none; }}
dd {{ margin: 0; }}
.micro {{ font-family: var(--mono); font-size: 10.5px; line-height: 1.45; letter-spacing: 0.04em; text-transform: uppercase; }}
.mono {{ font-family: var(--mono); font-size: 12px; letter-spacing: 0.01em; }}
.muted {{ color: var(--muted); }}
.display {{ font-size: 92px; line-height: 0.95; font-weight: 450; letter-spacing: -0.03em; text-transform: uppercase; }}
.wrap {{ padding-inline: var(--gutter); }}
.link-under {{ background: linear-gradient(currentColor, currentColor) 0 100% / 100% 1px no-repeat; padding-bottom: 1px; }}
"""

HEADER_CSS = """
.announce { border-bottom: 1px solid var(--hair); }
.announce-bar { position: relative; display: flex; align-items: center; justify-content: center; min-height: 36px; padding: 6px 48px; text-align: center; font-size: 13px; }
.announce-toggle { position: absolute; right: 24px; top: 50%; translate: 0 -50%; width: 28px; height: 28px; display: grid; place-items: center; }
.hdr { position: relative; z-index: 40; background: var(--bg); border-bottom: 1px solid var(--ink); }
.hdr-top { display: grid; grid-template-columns: 1fr minmax(240px, 580px) 1fr; align-items: center; gap: 24px; height: 64px; padding-inline: var(--gutter); }
.logo { font-size: 27px; line-height: 1; letter-spacing: -0.012em; white-space: nowrap; justify-self: start; }
.logo i { font-style: normal; font-weight: 300; }
.hdr-search { display: flex; align-items: center; gap: 10px; height: 34px; padding: 0 12px; background: var(--field); border-radius: 2px; color: var(--muted); font-size: 14px; }
.hdr-icons { justify-self: end; display: flex; align-items: center; gap: 18px; }
.hdr-icon { display: grid; place-items: center; width: 30px; height: 30px; }
.hdr-nav { display: flex; justify-content: space-between; align-items: center; height: 36px; padding-inline: var(--gutter); }
.hdr-nav ul { display: flex; gap: 26px; align-items: center; }
.hdr-nav a { font-size: 14px; }
.hdr-loc { padding-left: 18px; border-left: 1px solid var(--hair); position: relative; }
"""

def header(loc_html: str) -> str:
    return f"""
<div class="announce"><div class="announce-bar"><p>Reserve online, pick up in the shop. We don’t ship.</p>
<span class="announce-toggle">{icon('plus', 18)}</span></div></div>
<header class="hdr">
  <div class="hdr-top">
    <span class="logo">S<span>Ø</span>REN <i>&amp;</i> THORNE</span>
    <span class="hdr-search">{icon('search', 16)}<span>Search</span></span>
    <span class="hdr-icons"><span class="hdr-icon">{icon('pin', 22)}</span><span class="hdr-icon">{icon('bag', 22)}</span></span>
  </div>
  <nav class="hdr-nav">
    <ul><li><a>New in</a></li><li><a>Knitwear</a></li><li><a>Outerwear</a></li><li><a>Trousers &amp; Denim</a></li><li><a>Accessories</a></li><li><a>Brands</a></li></ul>
    <ul class="hdr-nav-right"><li><a>The Wine Bar</a></li><li><a>Events</a></li><li><a>Pickup info</a></li>
      <li class="hdr-loc">{loc_html}</li></ul>
  </nav>
</header>"""

# Tue 20 Oct 2026: every shop open. Today's hours come from each record's openHours for Tuesday.
SHOPS = [
    {"id": "red-hook", "name": "Red Hook", "short": "317 Van Brunt St", "today": "11am–7pm",
     "hours": [("Mon", "Closed"), ("Tue–Sat", "11am–7pm"), ("Sun", "12pm–6pm")],
     "facts": ["Natural wine bar at the back", "Step-free from the street"]},
    {"id": "fort-greene", "name": "Fort Greene", "short": "212 DeKalb Ave", "today": "10am–6pm",
     "hours": [("Mon–Sat", "10am–6pm"), ("Sun", "Closed")],
     "facts": ["C to Lafayette Av, 4 min walk", "Two steps at the door"]},
    {"id": "greenpoint", "name": "Greenpoint", "short": "96 Franklin St", "today": "12pm–9pm",
     "hours": [("Mon", "Closed"), ("Tue–Sun", "12pm–9pm")],
     "facts": ["Card and Apple Pay only", "No fitting room yet"]},
]

def shop_menu() -> str:
    rows = []
    for i, s in enumerate(SHOPS):
        selected = i == 0
        mark = f'<span class="row-mark">{icon("check", 18)}</span>' if selected else '<span class="row-mark"></span>'
        rows.append(f"""
      <li class="row{' is-selected' if selected else ''}">
        <div><p class="row-name">{s['name']}</p>
          <p class="micro muted">{s['short']} · Today {s['today']}</p></div>{mark}
      </li>""")
    css = BASE_CSS + HEADER_CSS + """
.loc-btn { display: inline-flex; align-items: center; gap: 6px; }
.loc-btn svg { rotate: 180deg; }
.page { position: relative; height: 420px; overflow: hidden; display: grid; grid-template-columns: 1fr 1fr; gap: 2px; }
.page img { width: 100%; height: 100%; object-fit: cover; }
.panel { position: absolute; top: 137px; right: 28px; width: 360px; background: var(--bg); border: 1px solid var(--ink); z-index: 50; }
.panel-head { display: flex; justify-content: space-between; align-items: center; padding: 14px 18px 10px; border-bottom: 1px solid var(--hair); }
.row { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 14px 18px; border-bottom: 1px solid var(--hair); }
.row-name { font-size: 15px; line-height: 1.3; margin-bottom: 3px; }
.row-mark { width: 18px; height: 18px; display: grid; place-items: center; }
.panel-foot { padding: 12px 18px 14px; }
"""
    loc = f'<span class="loc-btn micro">Red Hook, Brooklyn {icon("chevronDown", 14)}</span>'
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Shop menu</title><style>{css}</style></head>
<body>
{header(loc)}
<div class="page"><img src="{IMG['hero-coat']}" alt=""><img src="{IMG['hero-interior']}" alt=""></div>
<div class="panel">
  <div class="panel-head"><span class="micro">Your shop</span></div>
  <ul>{''.join(rows)}</ul>
  <div class="panel-foot"><a class="mono link-under">About our shops</a></div>
</div>
</body></html>"""

def home_shops() -> str:
    cards = []
    for s in SHOPS:
        hours = "".join(f"<div><dt>{d}</dt><dd>{h}</dd></div>" for d, h in s["hours"])
        facts = "".join(f"<li>{f}</li>" for f in s["facts"])
        cards.append(f"""
      <figure>
        <div class="img"><img src="{IMG[s['id']]}" alt=""></div>
        <figcaption>
          <p class="mono name">{s['name'].upper()}</p>
          <p class="mono">{s['short'].upper()}</p>
          <dl class="mono">{hours}</dl>
          <ul class="mono facts">{facts}</ul>
          <a class="mono link-under more">Visit the shop</a>
        </figcaption>
      </figure>""")
    css = BASE_CSS + """
.visit { padding-block: 96px 96px; }
.visit-head { margin-bottom: 28px; display: grid; gap: 12px; }
.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 32px; }
figure { margin: 0; }
.img { aspect-ratio: 4 / 3; overflow: hidden; background: var(--surface); }
.img img { width: 100%; height: 100%; object-fit: cover; }
figcaption { padding-top: 14px; display: grid; gap: 2px; font-size: 12px; line-height: 1.6; }
figcaption .name { font-weight: 500; }
dl { margin-top: 8px; font-size: 12px; line-height: 1.6; min-height: calc(3 * 1.6em); }
dl div { display: flex; gap: 1.2ch; }
dt { min-width: 8ch; }
.facts { margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--hair); }
.facts li { line-height: 1.7; }
.more { justify-self: start; margin-top: 12px; }
"""
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Home shops</title><style>{css}</style></head>
<body>
<section class="visit wrap">
  <div class="visit-head">
    <h2 class="display">Visit us</h2>
    <p class="mono">Three shops in Brooklyn.</p>
  </div>
  <div class="grid">{''.join(cards)}</div>
</section>
</body></html>"""

if __name__ == "__main__":
    (HERE / "shop-menu.html").write_text(shop_menu(), encoding="utf-8")
    (HERE / "home-shops.html").write_text(home_shops(), encoding="utf-8")
    print("wrote", HERE / "shop-menu.html", HERE / "home-shops.html")
