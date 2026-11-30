import { open, goto, done } from './harness/tools/capture-kit.mjs';
const D='_runs/20261129-222238-soren-thorne-platform-three-shops-floor/eval/capture/parts/2/evidence/';
for (const [p,s,n] of [['/product/cashmere-polo-jumper?store=fort-greene','XS','V10-add-polo-xs'],['/product/wide-leg-selvedge-jeans?store=fort-greene','S','V10-add-jeans-s'],['/product/suede-shoulder-bag?store=red-hook',null,'V10-add-bag'],['/product/brushed-alpaca-crewneck?store=fort-greene','M','V10-add-alpaca-m']]) {
const pg = await open({ clock: 'A' });
await goto(pg, p);
if (s) { await pg.locator(`input[name=size][value=${s}]`).click({force:true}); await pg.waitForTimeout(600); }
const b=pg.locator('button.cta').first();
const info = await b.evaluate(e=>e.innerText+' disabled='+e.disabled);
const cart = await pg.evaluate(()=>localStorage.getItem('st-pickup-cart'));
console.log(n, info, 'cart=',cart);
await pg.screenshot({path:D+n+'.png'});
}
await done();
