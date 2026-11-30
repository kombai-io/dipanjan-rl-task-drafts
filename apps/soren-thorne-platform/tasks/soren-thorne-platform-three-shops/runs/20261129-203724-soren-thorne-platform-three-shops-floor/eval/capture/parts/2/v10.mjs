import { open, goto, shoot, saveStorage, done, pick, openPickup, openAccs } from './lib.mjs';
import fs from 'node:fs';
const log = {};
const FG = 'fort-greene';
for (const [nm, slug] of [['polo','cashmere-polo-jumper'],['alpaca','brushed-alpaca-crewneck']]) {
  const p = await open({ clock: 'A' });
  const path = `/product/${slug}?store=${FG}`;
  await goto(p, path); await p.waitForTimeout(1200);
  await shoot(p, 'V10', `${nm}-before`, { saves: ['open', 'full'] });
  await openAccs(p); await shoot(p, 'V10', `${nm}-accordions`, { saves: ['full'] });
  await goto(p, path); await p.waitForTimeout(1200);
  for (const s of ['XS','S','M','L']) {
    await pick(p, s);
    await shoot(p, 'V10', `${nm}-${s.toLowerCase()}`, { saves: ['open', 'full'] });
    if (nm === 'polo' && (s === 'XS' || s === 'M')) {
      await openPickup(p);
      await shoot(p, 'V10', `${nm}-${s.toLowerCase()}-pickup`, { saves: ['open', 'full'] });
      await openPickup(p); // close again
    }
  }
}
// adds
const adds = [
  ['add-polo-xs','cashmere-polo-jumper',FG,'XS'],
  ['add-jeans-s','wide-leg-selvedge-jeans',FG,'S'],
  ['add-bag','suede-shoulder-bag','red-hook',null],
  ['add-alpaca-m','brushed-alpaca-crewneck',FG,'M'],
];
for (const [name, slug, st, size] of adds) {
  const p = await open({ clock: 'A' });
  await goto(p, `/product/${slug}?store=${st}`); await p.waitForTimeout(1200);
  if (size) await pick(p, size);
  const btn = p.locator('[data-add]');
  const dis = await btn.isDisabled();
  const info = { disabled: dis, avail: (await p.locator('.avail').innerText()).trim(), button: (await btn.innerText()).trim() };
  if (!dis) {
    await btn.click(); await p.waitForTimeout(1200);
    await shoot(p, 'V10', name.slice(4), { saves: ['open', 'full'], drawer: 'dialog.cart' });
    await saveStorage(p, 'V10', name.slice(4) + ' cart-lines', 'st-pickup-cart');
    info.cart = await p.evaluate(() => localStorage.getItem('st-pickup-cart'));
  }
  log[name] = info;
  console.log(name, JSON.stringify(info));
}
fs.writeFileSync('v10-log.json', JSON.stringify(log, null, 1));
await done();
