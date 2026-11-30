// The capture brief for a folder-format task. The views and how to reach them are the task's own
// tests/capture.md, word for word; this adds where things are, the kit, the file names and the
// capture log. No scored item reaches the capture agent.
import { KIT } from '../util.mjs';
import { leftoverSection } from './scripted.mjs';

/** capture.md without its title line. */
const body = (captureMd) => captureMd.replace(/^# .*\n+/, '').trim();

/**
 * `leftover`: the scripted capture's result (capture/script/result.json), when a script ran first.
 * The brief then lists, for each of the part's views, what the script saved and the saves left.
 */
export function captureBriefV3({ baseUrl, site, evalDir, captureMd, clocks, views, viewport, tileHeight, part = null, leftover = null }) {
  const clockList = Object.entries(clocks).map(([k, v]) => `\`${k}\` = ${v}`).join(', ');
  const viewIds = part ? part.views : views.map((v) => v.id);
  const logDir = part ? `capture/parts/${part.n}` : 'capture';
  const logMd = part ? `${logDir}/capture.md` : 'capture.md';
  const someViews = part && viewIds.length < views.length;
  const split = part && part.total > 1
    ? ` What's left is split into ${part.total} parts, each done by its own agent at the same time, so it finishes sooner.`
    : '';
  let partText = '';
  if (part && leftover) {
    partText = `\n## Your part\n\nA script has already captured most of the views: its pictures are in \`screens/\`, its text in \`text/\`, and its log in \`capture/script/capture.md\`.${split} **Yours is part ${part.n}: ${viewIds.join(', ')}.** In these views, make only the saves listed for you below, and leave every other view alone: its files aren't yours to touch. **Never delete, move, redo or save over a picture the script made:** the kit refuses to save over one, and the harness puts back any that go missing. If one of the script's pictures looks wrong (the wrong page, an error, a page half loaded), leave it and say so in capture.md under its view. Where one of your saves starts from another state ("From V04, …", "C3 as in V11", "from V03"), take those steps again in your own browser, without saving them. Each save's name is given in full; the kit adds the save and any tile number to the name you pass (\`shoot(page, 'V04', 'listing-s', { saves: ['full', 's1', 's2'] })\`).\n\n## What's left for you\n\n${leftoverSection(leftover, viewIds)}\n`;
  } else if (part && (part.total > 1 || someViews)) {
    partText = `\n## Your part\n\nThe capture is split into ${part.total} part${part.total === 1 ? '' : 's'}, each done by its own agent at the same time, so it finishes sooner. **Yours is part ${part.n}: ${viewIds.join(', ')}.** Capture only these views; the others are being captured by someone else, and their files aren't yours to touch. Where one of your views starts from another view ("From V04, …", "C3 as in V11"), take that view's steps again in your own browser, without saving it.\n`;
  }
  const scriptedLogNote = part && leftover
    ? `\nWhere the script has already worked in one of your views, your section for it covers only the steps you took: the harness puts it under the script's section for that view. Your \`views.json\` entry covers the whole view: \`captured\` means every save the view asks for now exists, the script's and yours.\n`
    : '';
  return `# Capture brief

A website is running on this machine. Someone will review its design from screenshots and page text alone. They can't open the site, so what you save is all they will see. Your job is to bring the site into each view below, the way a customer would get there, and save what the customer sees. Reviewing it is their job: you record what is there, and you never say what you think of it.

- **Site:** ${baseUrl}. It is a finished build that is already being served. Don't start another server.
- **Source:** \`${site}\`. Read it when you need to work out how this design offers something: which control opens the shop selector, how a size is chosen, where the pickup cart's drawer is. Don't change anything in it.
- **Your folder:** \`${evalDir}\`. Save everything here.
- **Shell commands** have to start with \`cd ${evalDir}\` (or \`cd\` into the source folder, to search it). Commands that reach anywhere else are refused.
${partText}
## The views

Everything between the two lines below is the reviewer's own list of views, as they wrote it. Follow it exactly. Where it mentions the harness, that part is already done for you.

---

${body(captureMd)}

---

## What to save

File names follow the **File names** rule in the views above: \`screens/<view>-<detail>-<save>.png\`, where the detail is the page and then its state, in the words that rule gives (\`V07-polo-xs-pickup-open\`, \`V04-listing-s-expanded-full-01\`, \`V11-c3-switched-full\`). The kit adds the save and any tile number for you: you pass the view and the detail.

- **Saves.** \`shoot(page, 'V07', 'polo-xs', { saves: ['open', 'full'] })\` saves \`V07-polo-xs-open.png\` (the window from the top, 1440×900) and \`V07-polo-xs-full.png\` (the whole page). \`s1\` and \`s2\` are the first two screens. A whole page taller than ${tileHeight}px is saved in pieces, \`-full-01.png\`, \`-full-02.png\` and so on, top to bottom. Use exactly the saves the table's last column asks for.
- **Drawers.** Pass the drawer: \`shoot(page, 'V11', 'c2', { saves: ['open', 'full'], drawer: '<the drawer>' })\`. \`open\` is the drawer as it opens in the 1440×900 window; \`full\` makes the window just tall enough to show all of the drawer.
- **Text.** Every \`shoot()\` also saves the page's visible text in \`text/<view>.txt\`, under a heading for the state. Pre-formatted text (the emails and texts on the message preview) keeps its lines.
- **Things that are closed.** Where a page in your views has content collapsed by default (on a product page: the size guide, "Materials and care", "About" the brand), also save it once with all of it open, as an extra state, and let the kit open it: \`shoot(page, 'V07', 'polo-accordions', { saves: ['full'], openAll: true })\` opens every collapsed section of the page before it saves. Once per page is enough, in its first state. The kit leaves closed any control that opens a pop-up. The harness checks the kit's log for every \`-accordions\` save, so one whose sections you opened yourself doesn't count.
- **Stored cart lines.** \`saveStorage(page, 'V07', 'cart-lines', 'st-pickup-cart')\` saves what the browser has stored under that key, as text.
- **One view, one id.** A view's states all use its id; never save a picture for one view under another's id.

## The capture log

Two files, both in your folder, under \`${logDir}/\`.

**\`${logMd}\`** has one section per view, headed \`## ${viewIds[0]}\` and so on, in order, each with:

- **What I did:** the steps, in a customer's terms ("opened the selector in the header", "chose S in the size filter", "added the polo in XS from its page"). Where a step couldn't be done, say which one and what you did instead.
- **Files:** the pictures and text saved for the view.
- **On screen:** only what helps the reviewer find their way through the pictures, as plain facts: what changed after a step, a count, where on the page something is, or words quoted exactly as the page shows them. Often nothing is needed.

capture.md tells the reviewer how each picture came about. It must not tell them what to think of what the pictures show. Never write whether something works, is clear, good, confusing or well designed; what the page lacks, leaves out or doesn't say; words that hold the page up against what it ought to be ("still", "only", "just", "even", "correctly", "as expected"); or what a customer would think or need. The one absence you report is a step you couldn't take, because then a picture isn't what the view asked for. Say what you tried and what you saw, and draw no conclusion.

Give paths relative to your folder, and leave out selectors, script names and absolute paths.
${scriptedLogNote}
**\`${logDir}/views.json\`** says, for each of your views, how the capture went, so the harness can tell a design that doesn't offer a step from a capture that failed:

\`\`\`json
{
  "V01": { "status": "captured", "unsaved": [], "notOffered": [] },
  "V05": { "status": "captured", "unsaved": [{ "save": "V05-jeans-s", "offered": false, "reason": "the jeans page shows sizes 26 to 32 and no S", "evidence": "${logDir}/evidence/V05-jeans-s.png" }], "notOffered": [] },
  "V14": { "status": "page-broken", "unsaved": [], "notOffered": [], "note": "the page showed an error after Reserve: TypeError …" }
}
\`\`\`

- \`unsaved\` lists every save the view asks for that you didn't make, one entry per save, named exactly as this brief lists it (\`V05-jeans-s\`, not \`V05-jeans-s-open\`), each \`{ "save", "offered", "reason" }\`. \`"offered": false\` means the design gives no way to take the step (the button stays disabled, the page has no such choice): a fact about the design, not a failure. \`"offered": true\` means the design offers it and you couldn't capture it. Every entry has a reason: what you tried and what you saw. With every save made, \`unsaved\` is \`[]\`.
- Each \`"offered": false\` entry also has \`evidence\`: the path, in your folder, of a screenshot or the page's text that you saved of that state, showing there's no way to take the step. Save it in \`${logDir}/evidence/\`, not \`screens/\`, so it isn't taken for a save: \`await page.screenshot({ path: '${evalDir}/${logDir}/evidence/V05-jeans-s.png', fullPage: true })\`. The harness checks that the file is there.
- \`captured\`: every save the view asks for was made, or each one you didn't make is in \`unsaved\` with \`"offered": false\`.
- \`page-broken\`: a page of the view returns an error (a 404 or 5xx), or throws on load and its main content doesn't render, in a fresh browser at the view's clock. Quote the error in \`note\`.
- \`not-reached\`: the page renders and the element is there, but you couldn't capture it. Those saves go in \`unsaved\` with \`"offered": true\`; say why in \`note\`. Try hard before using this.
- \`notOffered\`: any other step the design gives no way to take, in a few words, that isn't a save of its own.

Each of your views (${viewIds.join(', ')}) has an entry, and only those.

## The kit

\`${KIT}\` wraps Playwright with this run's settings: the window (${viewport.width}×${viewport.height}), the frozen clock, New York time and the file names above. Write your scripts in \`${evalDir}/${logDir}/\` and run them from there:

\`\`\`bash
cd ${evalDir}/${logDir} && node ${viewIds[0].toLowerCase()}.mjs
\`\`\`

\`\`\`js
import { open, goto, shoot, saveStorage, done } from '${KIT}';

const page = await open({ clock: 'A' });                 // a fresh browser at clock A
await goto(page, '/product/cashmere-polo-jumper?store=fort-greene');
await shoot(page, 'V07', 'polo-before', { saves: ['open', 'full'] });
// … choose XS the way this design offers, then:
await shoot(page, 'V07', 'polo-xs', { saves: ['open', 'full'] });

await done();                                            // closes the browser; without it the script never exits
\`\`\`

- **Clocks.** ${clockList}. \`open({ clock })\` starts a fresh browser (no cart, no saved shop) at that clock and holds it on every page that browser opens, however you reach the page: \`goto\`, a click on a link, a form, a new tab. Open a new one for each view, and for each cart.
- \`goto(page, path)\` loads a path on the site and waits for it to settle. Use it rather than \`page.goto\`.
- \`shoot\` waits for fonts, images and scroll effects before it saves. It also takes \`{ focus }\` for an extra close-up (a selector, a locator, or a rectangle), saved as \`-focus.png\`, where small type in a long picture would be hard to read.
- Find the real selectors in the source. The ones in this brief are made up.
- One script per view, or per small group of views, keeps reruns cheap. Running a script again overwrites its files.

## When you're finished

Check a few of your pictures, drawers and close-ups especially, against what each view asks for, and fix what's wrong. Read your capture.md once more and take out anything that assesses the design. Check that every save you didn't make is in its view's \`unsaved\`, with a reason, and with evidence where it isn't offered. Then reply with a short summary: the views you captured, and any marked \`page-broken\` or \`not-reached\`.
`;
}
