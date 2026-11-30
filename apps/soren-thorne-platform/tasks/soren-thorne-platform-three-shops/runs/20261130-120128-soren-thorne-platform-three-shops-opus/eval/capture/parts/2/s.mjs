import { open, goto, shoot, done } from './harness/tools/capture-kit.mjs';
const p = await open({ clock: 'A' });
await goto(p, '/product/brushed-alpaca-crewneck?store=fort-greene');
await p.locator('input[name=size][value=M]').check({force:true});
await p.waitForTimeout(500);
for (const [n,t] of [['red-hook','Red Hook'],['greenpoint','Greenpoint']]) {
  await p.getByText(new RegExp('^'+t+' ·')).first().click();
  await p.waitForTimeout(500);
  console.log(n, await p.locator('text=We don’t move pieces').first().textContent().catch(()=>'?'));
  await shoot(p, 'V10', 'alpaca-m-'+n, { saves: ['open','full'] });
}
await done();
