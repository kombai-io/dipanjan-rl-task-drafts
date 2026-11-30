import { open, goto, shoot, done } from './harness/tools/capture-kit.mjs';
const p = await open({ clock:'A', desk:'fort-greene' });
await goto(p,'/desk/stock');
await p.getByRole('link',{name:'Cashmere Polo Jumper'}).first().click();
await p.waitForTimeout(1000); console.log(p.url());
await shoot(p,'V30','stock-polo-detail',{saves:['full']});
await done();
