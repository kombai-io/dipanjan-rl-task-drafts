import { open, goto } from './harness/tools/capture-kit.mjs';
export async function buildC3() {
  const p = await open({ clock: 'A' });
  for (const path of ['/product/brushed-alpaca-crewneck?store=fort-greene','/product/ribbed-merino-cardigan?store=greenpoint']) {
    await goto(p, path);
    await p.locator('label').filter({has:p.getByRole('radio',{name:'Size S',exact:true})}).click();
    await p.getByRole('button',{name:'Add to pickup cart',exact:true}).click();
    await p.waitForTimeout(800);
  }
  return p;
}
