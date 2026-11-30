// The examples in the capture and judge briefs, per site. The briefs' instructions
// are the same on every site; only the examples change, so that a capture agent
// on one site isn't shown another site's pages, controls and words.
//
// Søren & Thorne's are the words the briefs had before there was more than one
// site, character for character (test/briefs.test.mjs holds them to it), so
// new T1 and T2 runs stay comparable with the old ones. A site with no entry
// here gets the neutral ones.
//
//   manyViews    a state-table row that asks for one view per choice; its id is
//                the briefs' example of a state with several views (null: the first id)
//   detail       the example <detail> in screens/<state>-<detail>.png
//   clock        the capture brief's sentence about the clock
//   script       the lines of the kit example between open() and done(), and
//   scriptName   the name of the script the example runs
//   the rest     short phrases, each used once in the capture or judge brief

const SOREN_THORNE = {
  manyViews: /\b(?:each|every) size\b/i,
  detail: 's',
  exposes: 'which control picks a size, how the cart opens',
  clock: ({ nowParam }) =>
    nowParam
      ? "What it says about the clock is already done for you: the kit's `goto()` adds `?now=` to every URL, and it freezes the browser clock at the same moment."
      : 'This version of the site has no `?now=` support. The kit freezes the browser clock instead, which is what the instructions ask for.',
  perView: (ex) =>
    `Where the table says to click every size, that's one per size (\`${ex.sized}-xs.png\`, \`${ex.sized}-s.png\` and so on), as well as the page before any click.`,
  steps: 'open something, then switch',
  focusParts: 'the buy box, the open cart, the header, or the first rows of the listing',
  collapsed: 'accordions, an announcement bar that expands',
  perPage: 'not once per size',
  freshContext: 'no cart, no chosen shop',
  didExamples: '"opened the filter and clicked size L", "clicked the shop name in the header, then the second shop"',
  quoted: `"the button reads 'Add to bag'"`,
  lacks: `"it doesn't mention delivery"`,
  couldNot: 'Could not open the size guide: no link to it was on the page. Saved the product page as it was.',
  zone: "the shop's time zone",
  scriptName: () => 'b5.mjs',
  script: (ex) => `await goto(page, '/product/cashmere-polo-jumper?store=fort-greene');
await shoot(page, '${ex.sized}', { focus: '.buy-box' });          // screens/${ex.sized}.png, screens/${ex.sized}-focus.png, text/${ex.sized}.txt

await page.getByRole('button', { name: 'S', exact: true }).click();
await shoot(page, '${ex.sized}', 's', { focus: '.buy-box' });     // screens/${ex.sized}-s.png, screens/${ex.sized}-s-focus.png`,
  anotherView: 'a chosen size, a step',
  select: 'Fort Greene',
  flag: 'crossShopStock',
  bug: "Ready time says Sunday 11am; the rubric's data says 12pm.",
};

/** The capture brief's clock sentence for a site whose instructions may say nothing about a clock. */
const frozenClock = ({ nowParam, clock }) => {
  const zone = clock.timezone ? `, ${clock.timezone} time` : '';
  return nowParam
    ? `The kit's \`goto()\` adds \`?now=\` to every URL, and it freezes the browser clock at the same moment (${clock.now}${zone}).`
    : `The kit freezes the browser clock at ${clock.now}${zone}${zone ? ',' : ''} in every page it opens.`;
};

const TOLLIVERS = {
  manyViews: /\b(?:each|every) option\b/i,
  detail: 'no-herb-mayo',
  exposes: 'which control ticks an option, how you get to the basket',
  clock: frozenClock,
  perView: (ex) =>
    `Where the table says to tick every option, that's one per option (\`${ex.sized}-sourdough-roll.png\`, \`${ex.sized}-no-herb-mayo.png\` and so on), as well as the page before any tick.`,
  steps: 'tick an option, then add the dish to the order',
  focusParts: `the dish's options and its "Add to order" button, the basket's lines, the header, or the first dishes on the menu`,
  collapsed: 'accordions, a section that expands',
  perPage: 'not once per option',
  freshContext: 'an empty basket and no last order (nothing in `tollivers-basket` or `tollivers-last-order`)',
  didExamples: `"opened the grilled chicken roll, ticked the first option and clicked 'Add to order'", "clicked the basket count in the header, then removed the first line"`,
  quoted: `"the button reads 'Add to order'"`,
  lacks: `"it doesn't mention collection times"`,
  couldNot: 'Could not open the dish from the menu: no link to it was on its card. Saved the menu as it was.',
  zone: "the shop's time zone",
  scriptName: (ex) => `${ex.sized.toLowerCase()}.mjs`,
  script: (ex) => `await goto(page, '/menu/grilled-chicken-roll');
await shoot(page, '${ex.sized}', { focus: '.dish-options' });     // screens/${ex.sized}.png, screens/${ex.sized}-focus.png, text/${ex.sized}.txt

await page.getByLabel('Leave off the herb mayo').check();
await shoot(page, '${ex.sized}', 'no-herb-mayo', { focus: '.dish-options' });   // screens/${ex.sized}-no-herb-mayo.png, screens/${ex.sized}-no-herb-mayo-focus.png`,
  anotherView: 'a ticked option, a step',
  select: '2',
  flag: 'basketMatchesMenu',
  bug: 'The basket total says £12.40; its lines add up to £12.90.',
};

/** For a site with no words of its own: examples that belong to no site in particular. */
export const NEUTRAL = {
  manyViews: null,
  detail: 'second',
  exposes: 'which control makes a choice, how a page is reached',
  clock: frozenClock,
  perView: (ex) =>
    `Where the table asks for each of several choices, that's one per choice (\`${ex.sized}-first.png\`, \`${ex.sized}-second.png\` and so on), as well as the page before any choice.`,
  steps: 'open something, then change it',
  focusParts: 'the control the state is about, the header, or the first rows of a list',
  collapsed: 'accordions, a section that expands',
  perPage: 'not once per choice',
  freshContext: 'nothing an earlier state stored',
  didExamples: '"clicked the second link in the header", "opened the first item, then clicked its first button"',
  quoted: `"the button reads 'Continue'"`,
  lacks: `"it doesn't mention opening hours"`,
  couldNot: 'Could not open the second page: no link to it was on the first. Saved the first page as it was.',
  zone: "the site's time zone",
  scriptName: (ex) => `${ex.sized.toLowerCase()}.mjs`,
  script: (ex) => `await goto(page, '/');
await shoot(page, '${ex.sized}', { focus: 'main' });             // screens/${ex.sized}.png, screens/${ex.sized}-focus.png, text/${ex.sized}.txt

await page.getByRole('link', { name: 'Next' }).click();
await shoot(page, '${ex.sized}', 'second', { focus: 'main' });   // screens/${ex.sized}-second.png, screens/${ex.sized}-second-focus.png`,
  anotherView: 'a choice made, a step',
  select: 'First choice',
  flag: 'sameOnEveryPage',
  bug: "The date says Sunday; the rubric's data says Saturday.",
};

export const WORDS = { 'soren-thorne': SOREN_THORNE, tollivers: TOLLIVERS };

/** The briefs' examples for a site, by its id in harness.json. */
export const wordsFor = (siteId) => (Object.hasOwn(WORDS, siteId) ? WORDS[siteId] : NEUTRAL);

/** The examples briefs had before sites existed, for a caller that names none. */
export const DEFAULT_WORDS = SOREN_THORNE;
