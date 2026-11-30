// The capture brief for a task on a stack site (Søren & Thorne at scale): three apps (storefront,
// Shop Desk, back office), each clock served by its own copy of the platform. The views and how to
// reach them are the task's own tests/capture.md, word for word; this adds where each app is at each
// clock, how to sign in, the kit, the file names and the capture log. No scored item reaches it.
import { KIT } from '../util.mjs';
import { leftoverSection } from '../v3/scripted.mjs';

const body = (captureMd) => captureMd.replace(/^# .*\n+/, '').trim();

const APP_NAMES = { web: 'Storefront', desk: 'Shop Desk', office: 'Back office' };

/**
 * stacks: { letter: { web, desk, office, … } } origins; clocks: { letter: time }; logins: kit.json's;
 * apps: the stack's apps ({ desk: { prefix: '/desk' }, … }). `leftover`: the scripted capture's
 * result, when a script ran first (the brief then lists only the saves left in the part's views).
 */
export function captureBriefStack({ site, evalDir, captureMd, clocks, stacks, apps, logins, views, viewport, tileHeight, part = null, leftover = null }) {
  const viewIds = part ? part.views : views.map((v) => v.id);
  const logDir = part ? `capture/parts/${part.n}` : 'capture';
  const browserApps = ['web', ...Object.keys(apps ?? {}).filter((a) => a !== 'web')];
  const header = `| Clock | Time | ${browserApps.map((a) => APP_NAMES[a] ?? a).join(' | ')} |`;
  const rule = `| --- | --- | ${browserApps.map(() => '---').join(' | ')} |`;
  const rows = Object.entries(clocks).map(([k, t]) => `| \`${k}\` | ${t} | ${browserApps.map((a) => stacks[k]?.[a] ?? '').join(' | ')} |`);
  const prefixes = Object.entries(apps ?? {}).filter(([, s]) => s?.prefix).map(([a, s]) => `\`${s.prefix}\`… is the ${APP_NAMES[a] ?? a}`).join(', ');
  const signIns = Object.entries(logins ?? {}).map(([app, l]) => {
    const users = Object.entries(l.users ?? {}).map(([k, email]) => `\`'${k}'\` (${email})`).join(', ');
    const key = app === 'web' ? 'customer' : app;
    return `- **${APP_NAMES[app] ?? app}:** \`open({ clock: 'A', ${key}: ${app === 'web' ? "'<customer email>'" : `'${Object.keys(l.users ?? {})[0] ?? '<email>'}'`} })\`${users ? `; ${users}` : ''}.`;
  }).join('\n');
  const split = part && part.total > 1 ? ` The work is split into ${part.total} parts, each done by its own agent at the same time.` : '';
  let partText = '';
  if (part && leftover) {
    partText = `\n## Your part\n\nA script has already captured most of the views: its pictures are in \`screens/\`, its text in \`text/\`, its log in \`capture/script/capture.md\`.${split} **Yours is part ${part.n}: ${viewIds.join(', ')}.** In these views, make only the saves listed for you below, and leave every other view alone. **Never delete, move, redo or save over a picture the script made:** the kit refuses to save over one, and the harness puts back any that go missing. If one of the script's pictures looks wrong (the wrong page, an error, a page half loaded), leave it and say so in capture.md under its view.\n\n## What's left for you\n\n${leftoverSection(leftover, viewIds)}\n`;
  } else if (part && part.total > 1) {
    partText = `\n## Your part\n\n${split.trim()} **Yours is part ${part.n}: ${viewIds.join(', ')}.** Capture only these views; the others aren't yours to touch.\n`;
  }
  return `# Capture brief

A retail platform is running on this machine: a storefront, the shops' Shop Desk and a back office. Someone will review its design from screenshots and page text alone. They can't open it, so what you save is all they will see. Bring the platform into each view below, the way a customer or a member of staff would get there, and save what they see. Reviewing it is their job: you record what is there, and you never say what you think of it.

- **Where it runs.** Each clock has its own copy of the platform, already built and served. Don't start another server.

${header}
${rule}
${rows.join('\n')}

  The kit picks the right one for you: open a browser at a clock and give \`goto\` a path. ${prefixes ? `${prefixes}; anything else is the Storefront.` : ''}
- **Source:** \`${site}\`. Read it when you need to work out how this design offers something. Don't change anything in it.
- **Your folder:** \`${evalDir}\`. Save everything here.
- **Shell commands** have to start with \`cd ${evalDir}\` (or \`cd\` into the source folder, to search it). Commands that reach anywhere else are refused.
${partText}
## The views

Everything between the two lines below is the reviewer's own list of views, as they wrote it. Follow it exactly. Where it mentions the harness, that part is already done for you.

---

${body(captureMd)}

---

## Signing in

The kit signs a fresh browser in for you, through each app's development sign-in, at the browser's clock:

${signIns || '- (no sign-ins for this run)'}

One browser can hold one sign-in per app. To see the Shop Desk at another shop, open another browser.

## What to save

\`shoot(page, 'V03', 'b fort-greene', { saves: ['open', 'full'] })\` saves \`screens/V03-b-fort-greene-open.png\` (the window from the top, ${viewport.width}×${viewport.height}) and \`-full.png\` (the whole page; taller than ${tileHeight}px, it is saved in pieces, \`-full-01.png\` and on). \`s1\` and \`s2\` are the first two screens. Put the clock in the detail of every save of a view captured at more than one clock, and use exactly the saves the views ask for. A save whose name ends in \`-accordions\` is the page with its collapsed sections open, and the kit has to open them: \`shoot(page, 'V10', 'polo-accordions', { saves: ['full'], openAll: true })\`. The kit leaves closed any control that opens a pop-up (a size guide). The harness checks the kit's log for every \`-accordions\` save, so one whose sections you opened yourself doesn't count. Every \`shoot()\` also saves the page's visible text in \`text/<view>.txt\`. \`saveStorage(page, 'V02', 'a cart-lines', 'st-pickup-cart')\` saves what the browser has stored under a key. A view's states all use its id.

## The capture log

Two files under \`${logDir}/\` in your folder.

**\`${logDir}/capture.md\`**: one section per view, headed \`## ${viewIds[0]}\` and so on, in order, each with **What I did** (the steps, in a customer's or a staff member's terms), **Files** (what was saved) and, only where it helps the reviewer find their way, **On screen** (plain facts: a count, where something is, words quoted exactly). Never say whether something works, is clear or good, what a page lacks, or what a customer would think. The one absence you report is a step you couldn't take: say what you tried and what you saw.

**\`${logDir}/views.json\`**: for each of your views, \`{ "status": "captured" | "page-broken" | "not-reached", "unsaved": [], "notOffered": [], "note": "…" }\`. Each of your views (${viewIds.join(', ')}) has an entry, and only those.

- \`unsaved\` lists every save the view asks for that you didn't make, one entry per save, named exactly as this brief lists it (\`V04-reserve-xs\`, not \`V04-reserve-xs-open\`), each \`{ "save": "V04-reserve-xs", "offered": false, "reason": "…", "evidence": "${logDir}/evidence/V04-reserve-xs.png" }\`. \`"offered": false\` means the design gives no way to take the step (the button stays disabled, the page has no such choice): a fact about the design, not a failure. \`"offered": true\` means the design offers it and you couldn't capture it. Every entry has a reason: what you tried and what you saw.
- Each \`"offered": false\` entry also has \`evidence\`: the path, in your folder, of a screenshot or the page's text that you saved of that state, showing there's no way to take the step. Save it in \`${logDir}/evidence/\`, not \`screens/\`, so it isn't taken for a save: \`await page.screenshot({ path: '${evalDir}/${logDir}/evidence/V04-reserve-xs.png', fullPage: true })\`. The harness checks that the file is there. With every save made, \`unsaved\` is \`[]\`.
- \`captured\`: every save was made, or each one you didn't make is in \`unsaved\` with \`"offered": false\`. \`page-broken\`: a page returns an error or doesn't render; quote it in \`note\`. \`not-reached\`: the page renders but you couldn't capture something it offers; those saves are in \`unsaved\` with \`"offered": true\`.
- \`notOffered\`: any other step the design gives no way to take, in a few words, that isn't a save of its own.

\`\`\`json
{
  "V03": { "status": "captured", "unsaved": [], "notOffered": [] },
  "V04": { "status": "captured", "unsaved": [{ "save": "V04-reserve-xs", "offered": false, "reason": "after choosing XS the Reserve button stays disabled, so no drawer opens", "evidence": "${logDir}/evidence/V04-reserve-xs.png" }], "notOffered": [] }
}
\`\`\`

## The kit

\`${KIT}\` wraps Playwright with this run's settings: the window, the frozen clock (New York time), \`?now=\` on every page of every app, and the file names. Write your scripts in \`${evalDir}/${logDir}/\` and run them from there.

\`\`\`js
import { open, goto, shoot, saveStorage, done } from '${KIT}';

const desk = await open({ clock: 'B', desk: 'fort-greene' });   // a fresh browser at clock B, signed in to the Shop Desk
await goto(desk, '/desk');
await shoot(desk, 'V03', 'b fort-greene', { saves: ['open'] });

const shop = await open({ clock: 'B' });                          // a fresh browser, no cart, no saved shop
await goto(shop, '/?store=greenpoint');
await shoot(shop, 'V01', 'b greenpoint', { saves: ['full'] });

await done();                                                     // without it the script never exits
\`\`\`

- \`open({ clock })\` holds that clock on every page the browser opens, however you reach it. Open a new one for each view, each cart and each sign-in.
- \`goto(page, path)\` loads a path on the right app and waits for it to settle. Use it rather than \`page.goto\`.
- Find the real selectors in the source. The ones in this brief are made up.

## When you're finished

Check a few pictures against what each view asks for, and fix what's wrong. Read your capture.md once more and take out anything that assesses the design. Check that every save you didn't make is in its view's \`unsaved\`, with a reason, and with evidence where it isn't offered. Then reply with a short summary: the views you captured, and any marked \`page-broken\` or \`not-reached\`.
`;
}
