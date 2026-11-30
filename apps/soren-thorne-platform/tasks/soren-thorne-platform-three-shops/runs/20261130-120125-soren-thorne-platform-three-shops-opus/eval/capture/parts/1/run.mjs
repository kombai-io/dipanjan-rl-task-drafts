import { open, goto, shoot, done } from './harness/tools/capture-kit.mjs';
const pg = await open({clock:'A'}); await goto(pg,'/shop?store=fort-greene');
await pg.getByRole('button',{name:'Read more'}).click().catch(()=>{});
await pg.getByRole('link',{name:'Next'}).click(); await pg.waitForLoadState('networkidle');
console.log(pg.url());
await shoot(pg,'V06','listing-expanded',{saves:['full']});
await done();
