import { open, goto, done } from './harness/tools/capture-kit.mjs';
const E='_runs/20261130-003304-soren-thorne-platform-three-shops-floor/eval/capture/parts/1/evidence/';
async function menu(clock,path,name){
  const p=await open({clock}); await goto(p,path);
  await p.locator('.hdr-loc').click({force:true}); await p.waitForTimeout(400);
  await p.screenshot({path:E+name+'.png'});
  const pin=p.locator('a[aria-label="Visit the shop"]'); console.log(name,'pin href',await pin.getAttribute('href'));
}
await menu('A','/shop?store=fort-greene','V01-menu');
await menu('C','/shop?store=fort-greene','V02-menu');
await menu('B','/?store=fort-greene','V03-menu');
let p=await open({clock:'A'});
await goto(p,'/shop?store=fort-greene');
await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight)); await p.waitForTimeout(400);
await p.screenshot({path:E+'V06-listing-expanded.png'});
await goto(p,'/shop?store=fort-greene&size=S&page=2');
await p.screenshot({path:E+'V07-listing-s-p2.png'});
await goto(p,'/shop?store=fort-greene&size=S');
await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight)); await p.waitForTimeout(400);
await p.screenshot({path:E+'V07-jeans.png'});
console.log(await p.evaluate(()=>[...document.querySelectorAll('main a')].filter(a=>/jeans/i.test(a.href+a.innerText)).map(a=>a.href)));
await goto(p,'/shop?store=fort-greene&q=wide-leg');
const c=await open({clock:'C'});
await goto(c,'/shop?store=fort-greene&size=S&page=2');
await c.screenshot({path:E+'V08-listing-s-p2.png'});
console.log(await c.evaluate(()=>document.querySelectorAll('main .card').length));
await done();
