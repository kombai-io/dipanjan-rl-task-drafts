import { open, goto, shoot, done } from './harness/tools/capture-kit.mjs';
for (const shop of ['greenpoint','red-hook']) {
  const p = await open({ clock: 'A' });
  await goto(p, '/product/brushed-alpaca-crewneck?store=fort-greene');
  await p.getByLabel('M, at another shop').click({force:true});
  await p.getByRole('radio',{name:new RegExp(shop==='greenpoint'?'Greenpoint':'Red Hook')}).check();
  await p.waitForTimeout(500);
  await shoot(p, 'V10', 'alpaca-m-'+shop, { saves: ['open','full'] });
}
await done();
