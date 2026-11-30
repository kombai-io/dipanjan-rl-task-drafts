#!/bin/sh
# Renders the mockup pages at 1440 px wide with headless Chrome. Usage: sh render.sh
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
cd "$(dirname "$0")"
python3 -I build_mockups.py
render() { "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --allow-file-access-from-files --virtual-time-budget=3000 --window-size=1440,"$2" --screenshot="$PWD/$3" "file://$PWD/$1" >/dev/null 2>&1; }
render shop-menu.html 558 2026-10-20-shop-menu.png
render home-shops.html 880 2026-10-20-home-shops.png
sips -g pixelWidth -g pixelHeight 2026-10-20-*.png
