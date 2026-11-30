import { open, goto, shoot, done } from './harness/tools/capture-kit.mjs';
const p = await open({ clock: 'A' });
async function add(path, size){
  await goto(p, path);
  await p.locator('label').filter({has:p.getByRole('radio',{name:'Size '+size,exact:true})}).click();
  await p.getByRole('button',{name:/Add to pickup cart/i}).click();
  await p.waitForTimeout(800);
}
await add('/product/brushed-alpaca-crewneck?store=fort-greene','S');
await add('/product/ribbed-merino-cardigan?store=greenpoint','S');
const t=await p.locator('body').innerText(); const i=t.indexOf('Pickup cart (2)'); (await import('fs')).writeFileSync('evidence/V15-c3-switched.txt', t.slice(i));
await p.screenshot({path:'evidence/V15-c3-switched.png'});
await done();
