import { open, goto } from './harness/tools/capture-kit.mjs';
export const SLUG = { breton:'breton-long-sleeve', liner:'quilted-liner-jacket', polo:'cashmere-polo-jumper', alpaca:'brushed-alpaca-crewneck', cardigan:'ribbed-merino-cardigan', coat:'double-faced-wool-coat', jeans:'wide-leg-selvedge-jeans' };
export const CARTS = {
  c1: [['breton','S','fort-greene']],
  c2: [['liner','S','fort-greene'],['polo','M','red-hook']],
  c3: [['alpaca','S','fort-greene'],['cardigan','S','greenpoint']],
  c4: [['coat','S','red-hook'],['jeans','S','greenpoint']],
};
export async function add(p, key, size, store) {
  await goto(p, `/product/${SLUG[key]}?store=${store}`);
  await p.waitForTimeout(800);
  await p.locator(`label[data-size="${size}"]`).first().click();
  await p.waitForTimeout(300);
  if (await p.locator('[data-add]').isDisabled()) return 'Add to pickup cart was disabled after choosing ' + size + ': ' + (await p.locator('main').innerText()).split('\n').filter(l=>/rail|sold|left|out/i.test(l)).slice(0,3).join(' / ');
  await p.getByRole('button', { name: 'Add to pickup cart' }).click();
  await p.waitForTimeout(800);
  return null;
}
export async function cart(clock, items, log) {
  const p = await open({ clock });
  for (const it of items) { const r = await add(p, ...it); log.push([it.join(' '), r || 'added']); }
  return p;
}
export async function openDrawer(p) {
  if (!(await p.locator('dialog.cart.is-open').count())) await p.getByRole('button',{name:'Open pickup cart'}).click();
  await p.waitForTimeout(900);
}
