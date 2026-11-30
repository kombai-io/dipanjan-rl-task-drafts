import { open, goto, done } from './harness/tools/capture-kit.mjs';
import fs from 'fs';
const D='_runs/20261130-073853-soren-thorne-platform-three-shops-floor/eval/capture/parts/2/evidence/';
const items=[['V10-add-polo-xs','/product/cashmere-polo-jumper?store=fort-greene','XS'],['V10-add-jeans-s','/product/wide-leg-selvedge-jeans?store=fort-greene','S'],['V10-add-bag','/product/suede-shoulder-bag?store=red-hook',null],['V10-add-alpaca-m','/product/brushed-alpaca-crewneck?store=fort-greene','M'],['V10-alpaca-m-shop','/product/brushed-alpaca-crewneck?store=fort-greene','M']];
for(const [n,path,s] of items){
 const p=await open({clock:'A'}); await goto(p,path);
 if(s) await p.locator(`input[type=radio][aria-label^="${s},"]`).first().check({force:true});
 await p.waitForTimeout(400);
 await p.screenshot({path:D+n+'.png',fullPage:true});
 const cart=await p.evaluate(()=>localStorage.getItem('st-pickup-cart'));
 fs.writeFileSync(D+n+'-cart.txt','st-pickup-cart = '+cart+'\n');
 console.log(n,cart);
}
await done();
