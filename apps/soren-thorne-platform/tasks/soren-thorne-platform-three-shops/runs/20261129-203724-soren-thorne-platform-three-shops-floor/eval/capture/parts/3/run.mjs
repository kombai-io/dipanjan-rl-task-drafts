import { cart, CARTS, openDrawer } from './lib.mjs';
import { shoot, done } from './harness/tools/capture-kit.mjs';
const plan = [['V15','A',['c1','c2','c3','c4']],['V16','B',['c2','c3']],['V17','C',['c3','c4']],['V18','D',['c2']]];
const out = {};
for (const [v, clock, names] of plan) for (const n of names) {
  const log = [];
  const p = await cart(clock, CARTS[n], log);
  out[`${v} ${n}`] = log;
  if (log.every(l=>l[1]!=='added')) { console.log(v, n, 'nothing added'); continue; }
  await openDrawer(p);
  await p.waitForTimeout(1200);
  await shoot(p, v, n, { saves: ['open','full'] });
}
console.log(JSON.stringify(out,null,1));
await done();
