import { open, goto, shoot, done } from './harness/tools/capture-kit.mjs';
const p = await open({ clock: 'A' });
async function add(path, size){
  await goto(p, path);
  await p.locator('label').filter({ has: p.getByRole('radio', { name: 'Size '+size, exact: true }) }).click();
  await p.getByRole('button', { name: /Add to pickup cart/ }).click();
  await p.waitForTimeout(800);
}
await add('/product/brushed-alpaca-crewneck?store=fort-greene','S');
await add('/product/ribbed-merino-cardigan?store=greenpoint','S');
const dlg = p.getByRole('dialog');
console.log(await dlg.innerText());
console.log(await dlg.locator('button, a, select').evaluateAll(e=>e.map(x=>x.tagName+':'+(x.innerText||x.getAttribute('aria-label')).trim().slice(0,60))));
await p.screenshot({path:'probe.png'});
await done();
