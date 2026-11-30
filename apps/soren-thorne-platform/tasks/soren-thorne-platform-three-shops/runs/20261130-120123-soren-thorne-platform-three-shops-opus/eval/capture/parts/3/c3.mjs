import { open, goto, done } from './harness/tools/capture-kit.mjs';
const p = await open({ clock: 'A' });
for (const u of ['/product/brushed-alpaca-crewneck?store=fort-greene','/product/ribbed-merino-cardigan?store=greenpoint']) {
  await goto(p, u);
  await p.getByRole('radio',{name:'Size S'}).check({force:true});
  await p.getByRole('button',{name:/Add to pickup cart/i}).first().click();
  await p.waitForTimeout(1000);
}
const d = p.locator('[role=dialog], aside').first();
console.log(await p.locator('[role=dialog]').count());
console.log(await p.evaluate(()=>[...document.querySelectorAll('[role=dialog] button, [role=dialog] a, [role=dialog] select, [role=dialog] input')].map(e=>e.tagName+':'+(e.innerText||e.getAttribute('aria-label')||e.name||'').trim().slice(0,50)).join('\n')));
await p.screenshot({path:'_runs/20261130-120123-soren-thorne-platform-three-shops-opus/eval/capture/parts/3/evidence/V15-c3-switched.png',fullPage:true});
await done();
