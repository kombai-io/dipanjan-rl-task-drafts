import { open, goto, done } from './harness/tools/capture-kit.mjs';
const p = await open({ clock: 'A' });
for (const path of ['/product/brushed-alpaca-crewneck?store=fort-greene','/product/ribbed-merino-cardigan?store=greenpoint']) {
  await goto(p, path);
  await p.locator('label').filter({ has: p.getByRole('radio', { name: 'Size S', exact: true }) }).click();
  await p.getByRole('button', { name: 'Add to pickup cart', exact: true }).click();
  await p.waitForTimeout(800);
  if (path.includes('cardigan')===false) { await p.keyboard.press('Escape'); await p.waitForTimeout(500);}
}
console.log(await p.evaluate(()=>{const h=[...document.querySelectorAll('h1,h2,h3,div,span')].find(e=>/^Pickup cart/.test(e.textContent.trim())&&e.textContent.length<20);let n=h;while(n&&n.innerText.length<400)n=n.parentElement;return n.tagName+' '+n.className+'\n'+n.innerText+'\n'+[...n.querySelectorAll('button,a,select,input')].map(x=>x.tagName+':'+(x.getAttribute('aria-label')||x.innerText||x.name)).join(' | ')}));
await p.screenshot({path:'_runs/20261130-120018-soren-thorne-platform-three-shops-floor/eval/capture/parts/3/evidence/V15-c3-switched.png'});
await done();
