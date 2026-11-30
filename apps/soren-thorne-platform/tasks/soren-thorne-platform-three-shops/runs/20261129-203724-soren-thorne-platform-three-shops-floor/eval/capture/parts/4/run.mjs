import { open, goto, shoot, done } from './harness/tools/capture-kit.mjs';
const log = [];
async function v(clock, opts, path, view, detail) {
  try {
    const p = await open({ clock, ...opts });
    await goto(p, path);
    await shoot(p, view, detail, { saves: ['full'] });
    log.push('ok ' + view + ' ' + detail);
  } catch (e) { log.push('FAIL ' + view + ' ' + detail + ' ' + e.message); }
}
await v('A',{},'/reservations?ref=ST-9MDX&code=tz6bn4','V21','9mdx a');
await v('B',{},'/reservations?ref=ST-9MDX&code=tz6bn4','V21','9mdx b');
await v('A',{},'/reservations?ref=ST-4KQ2&code=hy3k9p','V21','4kq2 a');
await v('C',{},'/reservations?ref=ST-N2V7&code=k5h2sv','V22','n2v7');
const m='maeve.lindgren@example.net';
for (const [p,d] of [['/account','overview'],['/account/reservations/ST-9MDX','reservation'],['/account/purchases','purchases'],['/account/wishlist','wishlist'],['/account/alerts','alerts']])
  await v('A',{customer:m},p,'V23',d);
await v('A',{customer:'lucia.vega@example.net'},'/account','V24','cu4-overview');
await v('A',{customer:'elin.park@example.org'},'/account/reservations/ST-45AE/change','V24','cu7-change');
await v('A',{customer:'samira.haddad@example.com'},'/account/hems','V25','cu6-hems');
await v('A',{customer:'samira.haddad@example.com'},'/account/hems/HM-1A81','V25','cu6-hem');
await v('A',{customer:'clara.mendes@example.com'},'/account','V25','cu3-overview');
await v('A',{customer:'clara.mendes@example.com'},'/account/reservations','V25','cu3-reservations');
const slugs=['pickup','trying-on','paying','returns','access','sizing','care','alterations','gift-wrapping','gift-cards','accounts','alerts','bar','events'];
await v('A',{},'/help?store=fort-greene','V26','help a');
for (const s of slugs) await v('A',{},`/help/${s}`,'V26',`${s} a`);
await v('C',{},'/help?store=fort-greene','V26','help c');
for (const s of ['pickup','trying-on','paying','access']) await v('C',{},`/help/${s}`,'V26',`${s} c`);
console.log(log.join('\n'));
await done();
