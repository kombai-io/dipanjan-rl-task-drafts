import { open, goto, done } from './harness/tools/capture-kit.mjs';
const p = await open({ clock: 'A' });
await goto(p, '/product/brushed-alpaca-crewneck?store=fort-greene');
await p.getByRole('button',{name:/fort greene/i}).first().click().catch(async e=>{console.log('nobtn');});
await p.waitForTimeout(600);
console.log(await p.evaluate(()=>[...document.querySelectorAll('[role=dialog] *, [role=menu] *')].filter(e=>e.children.length==0).map(e=>e.tagName+'|'+e.innerText).join('\n')));
await p.screenshot({path:'_runs/20261130-120018-soren-thorne-platform-three-shops-floor/eval/capture/parts/2/probe.png'});
await done();
