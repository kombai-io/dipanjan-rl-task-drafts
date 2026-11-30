import { open, goto, done } from './harness/tools/capture-kit.mjs';
const E='_runs/20261130-120018-soren-thorne-platform-three-shops-floor/eval/capture/parts/2/evidence/';
for (const [n,path,size] of [['V10-add-polo-xs','/product/cashmere-polo-jumper?store=fort-greene','XS'],['V10-add-jeans-s','/product/wide-leg-selvedge-jeans?store=fort-greene','S'],['V10-add-bag','/product/suede-shoulder-bag?store=red-hook',null],['V10-add-alpaca-m','/product/brushed-alpaca-crewneck?store=fort-greene','M']]) {
 const p = await open({ clock: 'A' });
 await goto(p, path);
 if(size){ await p.getByText(size,{exact:true}).first().click({force:true}); await p.waitForTimeout(600);}
 const b=p.getByRole('button',{name:/Add to pickup cart|Sold out/}).first();
 console.log(n, await b.innerText(), 'disabled=',await b.isDisabled(), await p.evaluate(()=>localStorage.getItem('st-pickup-cart')));
 await b.scrollIntoViewIfNeeded();
 await p.screenshot({path:E+n+'.png'});
}
const p = await open({ clock: 'A' });
await goto(p, '/product/brushed-alpaca-crewneck?store=fort-greene');
await p.getByText('M',{exact:true}).first().click({force:true});
await p.screenshot({path:E+'V10-alpaca-m-shop-choice.png',fullPage:true});
await done();
