import { open, goto, shoot, done, pick, openAccs } from './lib.mjs';
const FG = 'fort-greene';
async function page(clock, slug, store) {
  const p = await open({ clock });
  await goto(p, `/product/${slug}?store=${store}`); await p.waitForTimeout(1200);
  return p;
}
const S = ['XS','S','M','L'];
// V11
{
  let p = await page('A','pleated-wool-trousers',FG);
  await pick(p,'L'); await shoot(p,'V11','trousers-l',{saves:['open','full']});
  await openAccs(p); await shoot(p,'V11','trousers-accordions',{saves:['full']});
  p = await page('A','fine-knit-midi-dress',FG);
  await shoot(p,'V11','dress-before',{saves:['open','full']});
  await openAccs(p); await shoot(p,'V11','dress-accordions',{saves:['full']});
  p = await page('A','breton-long-sleeve',FG);
  await shoot(p,'V11','breton-before',{saves:['open','full']});
  await openAccs(p); await shoot(p,'V11','breton-before-accordions',{saves:['full']});
  p = await page('A','breton-long-sleeve',FG);
  await pick(p,'M'); await shoot(p,'V11','breton-m',{saves:['open','full']});
  await openAccs(p); await shoot(p,'V11','breton-accordions',{saves:['full']});
  p = await page('A','suede-shoulder-bag','red-hook');
  await shoot(p,'V11','bag-before',{saves:['open','full']});
  await openAccs(p); await shoot(p,'V11','bag-accordions',{saves:['full']});
}
// V12
for (const [nm,slug] of [['polo','cashmere-polo-jumper'],['alpaca','brushed-alpaca-crewneck']]) {
  const p = await page('B',slug,FG);
  for (const s of S) { await pick(p,s); await shoot(p,'V12',`${nm}-${s.toLowerCase()}`,{saves:['open','full']}); }
}
// V13
{
  let p = await page('C','fine-knit-midi-dress',FG);
  await shoot(p,'V13','dress-before',{saves:['open','full']});
  for (const s of ['S','L']) { await pick(p,s); await shoot(p,'V13',`dress-${s.toLowerCase()}`,{saves:['open','full']}); }
  p = await page('C','brushed-alpaca-crewneck',FG);
  for (const s of S) { await pick(p,s); await shoot(p,'V13',`alpaca-${s.toLowerCase()}`,{saves:['open','full']}); }
}
// V14
{
  const p = await page('D','cashmere-polo-jumper',FG);
  await pick(p,'M'); await shoot(p,'V14','polo-m',{saves:['open','full']});
}
await done();
