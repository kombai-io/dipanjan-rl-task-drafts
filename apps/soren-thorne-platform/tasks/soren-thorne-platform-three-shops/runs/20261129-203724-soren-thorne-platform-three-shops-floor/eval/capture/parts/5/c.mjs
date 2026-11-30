import { open, goto, done } from './harness/tools/capture-kit.mjs';
const p = await open({ clock:'A', desk:'fort-greene' });
await goto(p,'/desk/stock');
await p.getByLabel('Piece name').fill('polo');
await p.getByRole('button',{name:'Search stock'}).click();
await p.waitForTimeout(1000);
console.log(JSON.stringify(await p.locator('main a, main button').evaluateAll(a=>a.map(x=>x.textContent.trim()+' -> '+x.getAttribute('href')))));
await done();
