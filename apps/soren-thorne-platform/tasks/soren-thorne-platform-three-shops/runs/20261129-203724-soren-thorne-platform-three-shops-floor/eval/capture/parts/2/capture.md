# Capture log, part 2

Window 1440x900. Every product page was opened with `?store=` as the brief names it, and a size was chosen by clicking the size box. Pages longer than the window are saved in tiles (`-full-01.png`, `-full-02.png`). "Accordions" saves have the page's collapsed sections opened by clicking them (Product details was already open; Materials and care, Pickup and holds and About <brand> were clicked open). The kit's own open-everything option was not used for these because it also opened the Size guide pop-up over the page.

Product page, in the order on screen: breadcrumb, photo(s), brand, name, price, colour, size boxes (XS S M L), a line of availability text, size guide / book a fitting links, "Add to pickup cart" button and a heart button, three small lines (Pickup only, Ready in 2 hours, Pay in the shop), a "Collect at <shop>" panel, four sections (Product details, Materials and care, Pickup and holds, About <brand>), then the rails "You may also like" and "Complete the look". The header shows the shop name as text ("FORT GREENE, BROOKLYN" / "RED HOOK, BROOKLYN"); there is no control on the page for choosing a shop.

## V10

**What I did** (clock A, fresh browser per piece.) Opened the polo and the alpaca at Fort Greene. Saved each before a size, then with the sections opened, then after clicking each of XS, S, M, L. For the polo, with XS chosen and again with M chosen, clicked "Pickup and holds" open and saved. Looked for a shop choice on the alpaca page to save M for each shop: none on the page. Then, in a fresh browser for each, opened the polo (Fort Greene), the wide-leg jeans (Fort Greene), the suede bag (Red Hook) and the alpaca (Fort Greene), chose the size named (XS, S, none because one size, M) and looked for the add button to work.

**Files** `V10-polo-before`, `V10-alpaca-before` (open, full); `V10-polo-accordions`, `V10-alpaca-accordions` (full); `V10-polo-xs`, `-s`, `-m`, `-l` and the same for alpaca (open, full); `V10-polo-xs-pickup`, `V10-polo-m-pickup` (open, full). Text in `text/V10.txt`. No add-* saves and no alpaca-m-<shop> saves were made.

**On screen**
- Polo at Fort Greene: all four size boxes are drawn struck through. Choosing XS shows "XS isn't on the rail right now." and an email box ("Leave your email and we'll let you know when it's back in the shop." / "Email me"); the add button is greyed.
- Alpaca at Fort Greene: XS is drawn plain with a dot, S, M and L are struck through.
- Add attempts: polo XS: "XS isn't on the rail right now.", button "Add to pickup cart" disabled. Jeans S: "S isn't on the rail right now.", disabled. Bag (one size, no size boxes): "Sold out", button reads "Sold out", disabled. Alpaca M: "M isn't on the rail right now.", disabled. No drawer opened and no `st-pickup-cart` value was stored, so add-polo-xs, add-jeans-s, add-bag and add-alpaca-m were not saved.

## V11

**What I did** (clock A.) Opened the trousers (Fort Greene) and chose L; the midi dress (Fort Greene) before a size; the Breton (Fort Greene) before a size, and in a fresh page chose M; the suede bag (Red Hook) with no size to choose. After each of those saves, clicked the collapsed sections open and saved the full page.

**Files** `V11-trousers-l`, `V11-dress-before`, `V11-breton-before`, `V11-breton-m`, `V11-bag-before` (open, full); `V11-trousers-accordions` (L chosen), `V11-dress-accordions`, `V11-breton-before-accordions` (no size chosen), `V11-breton-accordions` (M chosen), `V11-bag-accordions` (full).

**On screen** The bag has no size boxes; it shows "Sold out", the email box and a disabled "Sold out" button.

## V12

**What I did** (clock B.) Opened the polo and the alpaca at Fort Greene and clicked each size in turn.

**Files** `V12-polo-xs` ... `V12-polo-l`, `V12-alpaca-xs` ... `V12-alpaca-l` (open, full).

## V13

**What I did** (clock C.) Midi dress at Fort Greene before a size, then S, then L; the alpaca at Fort Greene, each size.

**Files** `V13-dress-before`, `V13-dress-s`, `V13-dress-l`, `V13-alpaca-xs` ... `V13-alpaca-l` (open, full).

**On screen** Dress with S chosen: "Last one in S · ready tomorrow from 12pm" and the add button is active.

## V14

**What I did** (clock D.) Polo at Fort Greene, chose M.

**Files** `V14-polo-m` (open, full).
