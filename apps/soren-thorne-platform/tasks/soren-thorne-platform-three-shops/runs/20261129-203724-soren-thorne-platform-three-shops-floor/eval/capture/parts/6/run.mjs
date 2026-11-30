import { open, goto, shoot, done } from './harness/tools/capture-kit.mjs';
const jobs = [
 ['V36','A','9mdx','/office/messages/preview?ref=ST-9MDX&code=tz6bn4'],
 ['V36','A','4kq2','/office/messages/preview?ref=ST-4KQ2&code=hy3k9p'],
 ['V36','A','3000','/office/messages/preview?ref=ST-3000&code=xrgcqa'],
 ['V37','C','n2v7','/office/messages/preview?ref=ST-N2V7&code=k5h2sv'],
 ['V38','A','hem-1a81','/office/messages/preview?hem=HM-1A81'],
 ['V38','A','hem-1a2e','/office/messages/preview?hem=HM-1A2E'],
 ['V38','A','hem-19db','/office/messages/preview?hem=HM-19DB'],
 ['V39','B','digest-cu1','/office/messages/preview?digest=CU1&week=2026-11-19'],
 ['V39','B','digest-cu9','/office/messages/preview?digest=CU9&week=2026-11-19'],
 ['V40','A','reports','/office/reports'],
 ['V40','A','staff','/office/staff'],
 ['V40','A','merchandising','/office/catalog/merchandising'],
];
for (const [v,c,d,p] of jobs) {
  const pg = await open({ clock:c, office:'owner' });
  await goto(pg, p);
  console.log(v,d,pg.url(), (await pg.title()));
  await shoot(pg, v, d, { saves:['full'] });
}
await done();
