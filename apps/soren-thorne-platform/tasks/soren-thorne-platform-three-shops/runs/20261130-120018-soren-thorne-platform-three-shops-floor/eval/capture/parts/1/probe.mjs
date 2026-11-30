import { open, goto, done } from './harness/tools/capture-kit.mjs';
import fs from 'fs';
const E='_runs/20261130-120018-soren-thorne-platform-three-shops-floor/eval/capture/parts/1/evidence/';
async function shot(clk,path,name,extra){
 const p = await open({ clock: clk });
 await goto(p, path);
 if(extra) await extra(p);
 await p.screenshot({path:E+name+'.png'});
 const t=await p.evaluate(()=>({txt:document.body.innerText,cards:document.querySelectorAll('main a[href^="/product"]').length,jeans:[...document.querySelectorAll('main a[href*="jeans"]')].map(a=>a.innerText.replace(/\n+/g,' ')),url:location.href,ls:JSON.stringify(localStorage)}));
 fs.writeFileSync(E+name+'.txt',JSON.stringify({...t,txt:undefined},null,1)+'\n'+t.txt);
 console.log(name,t.url,t.cards,t.jeans,t.ls);
}
await shot('A','/shop?store=fort-greene','V01-menu-header');
await shot('C','/shop?store=fort-greene','V02-menu-header');
await shot('B','/?store=fort-greene','V03-menu-header');
await shot('A','/shop?store=fort-greene','V06-listing-expanded',async p=>{await p.getByRole('button',{name:'Read more'}).click().catch(()=>{});await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));});
await shot('A','/shop?store=fort-greene&size=S&page=2','V07-listing-s-p2');
await shot('A','/shop?store=fort-greene&size=S','V07-jeans');
await shot('C','/shop?store=fort-greene&size=S&page=2','V08-listing-s-p2');
await done();
