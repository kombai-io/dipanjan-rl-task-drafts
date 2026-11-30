import { open, goto, shoot, done } from './harness/tools/capture-kit.mjs';
const EV = '_runs/20261130-120128-soren-thorne-platform-three-shops-opus/eval/capture/parts/3/evidence/';
const p = await open({ clock: 'A' });
for (const [path, size] of [['/product/brushed-alpaca-crewneck?store=fort-greene', 'S'], ['/product/ribbed-merino-cardigan?store=greenpoint', 'S']]) {
  await goto(p, path);
  await p.locator('label').filter({ has: p.getByRole('radio', { name: 'Size ' + size, exact: true }) }).click();
  await p.getByRole('button', { name: 'Add to pickup cart', exact: true }).click();
  await p.waitForTimeout(1000);
}
console.log(await p.evaluate(() => document.body.innerText));
const els = await p.evaluate(() => [...document.querySelectorAll('button,select,a')].filter(e => e.offsetParent).map(e => e.tagName + ':' + (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 60)));
console.log(els.join('\n'));
await p.screenshot({ path: EV + 'tmp-drawer.png' });
await done();
