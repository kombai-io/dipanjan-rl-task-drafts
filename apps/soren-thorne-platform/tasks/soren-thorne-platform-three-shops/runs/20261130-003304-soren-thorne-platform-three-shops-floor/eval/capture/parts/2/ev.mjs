import { open, goto, done } from './harness/tools/capture-kit.mjs';
const E='_runs/20261130-003304-soren-thorne-platform-three-shops-floor/eval/capture/parts/2/evidence/';
const pg0 = await open({ clock: 'A' });
await goto(pg0, '/product/brushed-alpaca-crewneck?store=fort-greene');
console.log('pin', await pg0.$eval('[aria-label="Visit the shop"]', e=>e.tagName+' '+e.getAttribute('href')));
for (const [name,p,size] of [['V10-add-polo-xs','/product/cashmere-polo-jumper?store=fort-greene','XS'],['V10-add-jeans-s','/product/wide-leg-selvedge-jeans?store=fort-greene','S'],['V10-add-bag','/product/suede-shoulder-bag?store=red-hook',null],['V10-add-alpaca-m','/product/brushed-alpaca-crewneck?store=fort-greene','M']]) {
  const pg = await open({ clock: 'A' });
  await goto(pg, p);
  if (size) await pg.locator(`label[data-size=${size}]`).click();
  await pg.waitForTimeout(500);
  const add = pg.locator('button[data-add]');
  console.log(name, 'addcount', await add.count(), size? await add.first().isDisabled():'' , await pg.evaluate(()=>localStorage.getItem('st-pickup-cart')));
  await pg.screenshot({path:E+name+'.png'});
}
await done();
