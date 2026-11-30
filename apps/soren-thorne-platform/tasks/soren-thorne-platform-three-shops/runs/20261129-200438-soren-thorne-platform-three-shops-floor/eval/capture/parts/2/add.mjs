import { open, goto, shoot, saveStorage, done } from './harness/tools/capture-kit.mjs';
const jobs = [
 ['add-polo-xs','/product/cashmere-polo-jumper?store=fort-greene','XS'],
 ['add-jeans-s','/product/wide-leg-selvedge-jeans?store=fort-greene','S'],
 ['add-bag','/product/suede-shoulder-bag?store=red-hook',null],
 ['add-alpaca-m','/product/brushed-alpaca-crewneck?store=fort-greene','M'],
];
for (const [name,path,size] of jobs) {
  const p = await open({ clock: 'A' });
  await goto(p, path);
  await p.waitForFunction(()=>{const r=document.querySelector('input[name=size]'); return !r || !r.disabled;},null,{timeout:15000}).catch(()=>console.log(name,'stock wait timeout'));
  if (size) await p.locator(`label[data-size="${size}"]`).click({timeout:5000}).catch(e=>console.log(name,'size err',e.message.slice(0,150)));
  await p.waitForTimeout(500);
  const btn = p.locator('button[data-add]');
  console.log(name,'add disabled:',await btn.isDisabled(),'text:',await btn.innerText());
  console.log(await p.locator('.avail').innerText());
  if (await btn.isDisabled()) { await shoot(p,'TMP',name+'-notadd',{saves:['open']}).catch(()=>{}); continue; }
  await btn.click({timeout:5000});
  await p.waitForTimeout(1000);
  await shoot(p,'V10',name.replace('add-','add '),{saves:['open','full']});
  await saveStorage(p,'V10',name.replace('add-','add ')+' lines','st-pickup-cart');
}
await done();
