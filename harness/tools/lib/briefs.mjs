// The two briefs the harness writes for its own agents. The task-runner gets
// no brief: its prompt is the task file's prompt block and nothing else.
//
// The instructions are the same on every site. The examples in them (pages,
// controls, file names, a flag, a bug) are the run's site's, from lib/wording.mjs.
import { KIT } from './util.mjs';
import { DEFAULT_WORDS } from './wording.mjs';

/**
 * State ids for the briefs' examples, from the task's own state table, so an
 * example file name is one this task really uses: the first id, one whose row
 * asks for a view per choice (every size, every option: the site's
 * `manyViews`; else the first), another, and the last. Without a table, the
 * ids the briefs have always used.
 */
export function stateExamples(excerpt = '', words = DEFAULT_WORDS) {
  const rows = [...String(excerpt).matchAll(/^\|\s*([A-Za-z]+\d+)\s*\|(.*)$/gm)];
  const ids = rows.map((row) => row[1]);
  if (!ids.length) return { ids, first: 'B1', sized: 'B5', other: 'B9', last: 'B7' };
  const sized = (words.manyViews && rows.find((row) => words.manyViews.test(row[2]))?.[1]) || ids[0];
  const other = ids.find((id) => id !== ids[0] && id !== sized) ?? ids[0];
  return { ids, first: ids[0], sized, other, last: ids.at(-1) };
}

/**
 * eval/capture/BRIEF.md: the states to reach and what to save. No scored items.
 * `clock` is the site's capture settings ({ now, timezone }), `nowParam` whether
 * the kit adds ?now= on this run, and `words` the site's examples.
 */
export function captureBrief({ task, variant, variantIds, baseUrl, site, evalDir, excerpt, clock, nowParam, viewport, words = DEFAULT_WORDS }) {
  const id = `${task}${variant}`;
  const w = words;
  const ex = stateExamples(excerpt, w);
  const idList = ex.ids.length ? `: ${ex.ids.join(', ')}` : `, such as ${ex.sized} or ${ex.other}`;
  const others = variantIds.filter((v) => v !== id);
  const clockLine = w.clock({ nowParam, clock });
  const variantLine = variant
    ? `This run is variant **${id}**.${others.length ? ` Rows and notes marked for ${others.join(' or ')} don't apply to it.` : ''}`
    : `This task has no variants.`;

  return `# Capture brief

A website is running on this machine. Someone will review its design from screenshots and page text alone. They can't open the site, so what you save is all they will see. Your job is to bring the site into each state in the table below, the way a customer would get there, and save what the customer sees. Reviewing it is their job: you record what is there, and you never say what you think of it.

- **Site:** ${baseUrl}. It is a finished build that is already being served. Don't start another server.
- **Source:** \`${site}\`. Read it when you need to work out how this design exposes something: ${w.exposes}. Don't change anything in it.
- **Your folder:** \`${evalDir}\`. Save everything here.
- **Shell commands** have to start with \`cd ${evalDir}\` (or \`cd\` into the source folder, to search it). Commands that reach anywhere else are refused.

## The states

The text below is taken from the reviewer's instructions for task ${task}. ${variantLine} Where it says to run \`npm run dev\`, use the site above instead. ${clockLine}

${excerpt}

## What to save

For every state in the table:

- \`screens/<state>.png\`: the full page at ${viewport.width}px wide. \`<state>\` is the id from the table${idList}.
- \`screens/<state>-<detail>.png\`: when a state has more than one view, one picture per view. ${w.perView(ex)} Where a state has steps (${w.steps}), that's one per step. Keep details short, lower-case, with hyphens.
- \`screens/<state>[-<detail>]-focus.png\`: a close-up of the part of the page the state is about, such as ${w.focusParts}. The reviewer sees every image scaled down to fit, so small type in a long full-page picture can't be read. The close-up is where they read it. Take one for every view.
- \`text/<state>.txt\`: the visible text of each view. \`shoot()\` writes this for you.
- \`capture.md\`: how each picture came about, as the section below describes. The reviewer reads this and knows nothing about how the site is built or where it lives, so give paths relative to your folder (\`screens/${ex.sized}-${w.detail}.png\`) and leave out selectors, script names and absolute paths.

Things that are easy to get wrong:

- **Reach each state the way this design offers.** The table says which view to save, not which control gets you there, because every design is different. Look at the page, read the source if you need to, and use what a customer would use. If the design gives a customer no way to reach a state, don't force it through the console, storage or internal functions (unless the table itself says to use the URL or storage). Capture the nearest thing a customer could reach, and in capture.md say which step you couldn't take and what you saw instead. The reviewer needs to know that a picture isn't what the table asked for. It isn't a failure on your part.
- **Things that open.** A state often lives in something that opens: a drawer, a dialog, a dropdown, an accordion. Open it, wait for it to finish opening, and make sure all of it is in the picture. A drawer that scrolls on its own is cut off in a full-page picture: take the close-up of the drawer itself, and if its content is still cut off, make the window taller first (\`page.setViewportSize({ width: ${viewport.width}, height: 2400 })\`).
- **Things that are closed.** Where a page in the table has content that is collapsed by default (${w.collapsed}), also save it once in its open state as an extra view (\`${ex.sized}-accordions.png\`). Once per page is enough, ${w.perPage}.
- **A fresh context for each state.** \`open()\` gives you one, with nothing carried over: ${w.freshContext}. When a state builds on another ("${ex.first}, then…", "From ${ex.first}…"), carry on in the same page instead.
- **Check your work.** Read a few of your own pictures, close-ups especially, before you finish. If a picture doesn't show what its state is about, fix the script and take it again. Then read capture.md once more and take out anything that assesses the design (next section).

## capture.md: what you did and what is on screen, nothing else

capture.md tells the reviewer how each picture came about, so they can trust it. It must not tell them what to think of what the pictures show. A remark about the design, however accurate, is a judgment the reviewer would otherwise make from the pictures, and it steers them.

One row per state, in a table with these columns:

| State | What I did | Files | On screen |
| --- | --- | --- | --- |

- **What I did:** the steps, in a customer's terms: ${w.didExamples}. Where a step couldn't be done, say which one and what you did instead.
- **Files:** the pictures and text files for the state.
- **On screen:** only what helps the reviewer find their way through the pictures, as plain facts: what changed after a step, a count, where on the page something is, or words quoted exactly as the page shows them (${w.quoted}). Often nothing is needed.

Never write:

- whether something works, is clear, good, confusing, consistent or well designed: "works", "clean", "hard to find", "looks right";
- what the page lacks, leaves out or doesn't say: "there's no explanation", ${w.lacks}, "nothing tells the customer which one";
- words that hold the page up against what it ought to be: "still", "only", "just", "even", "simply", "correctly", "unfortunately", "as expected";
- what a customer would think or need, or what you expected to find.

The one absence you do report is a step you couldn't take, because then a picture isn't what the table asked for. Say what you tried and what you saw, and draw no conclusion: "${w.couldNot}"

## The kit

\`${KIT}\` wraps Playwright with this run's settings: the window size, the frozen clock, ${w.zone} and the file names above. Write your scripts in \`${evalDir}/capture/\` and run them from there:

\`\`\`bash
cd ${evalDir}/capture && node ${w.scriptName(ex)}
\`\`\`

\`\`\`js
import { open, goto, shoot, done } from '${KIT}';

const page = await open();                               // a fresh context: ${viewport.width}px wide, clock frozen at ${clock.now}
${w.script(ex)}

await done();                                            // closes the browser; without it the script never exits
\`\`\`

- \`open({ now })\` returns an ordinary Playwright \`Page\`. For a state with its own time, pass it: \`open({ now: '2026-11-14T17:30' })\`.
- \`goto(page, path)\` loads a path on the site and waits for it to settle. Use it rather than \`page.goto\`, so the clock is handled.
- \`shoot(page, state, detail?, { focus })\` saves the full page, the close-up and the text. \`focus\` is a selector, a Playwright locator, or a \`{ x, y, width, height }\` rectangle; pass an array for several close-ups. It waits for fonts, images and scroll effects first. \`{ fullPage: false }\` saves only the close-up.
- The selectors above are made up. Find the real ones in the source.
- One script per state, or per small group of states, keeps reruns cheap. Running a script again overwrites its files.

## When you're finished

Reply with a short summary: the states you captured, and any you couldn't reach, in the same plain terms as capture.md.
`;
}

/** judging/<id>/rubric.md: the task file's Rubric section, with the variant in play named. */
export function rubricFile({ task, variant, variantText, rubric }) {
  const head = variant
    ? `# Rubric for ${task}, variant ${task}${variant}\n\nThe design you are scoring was made for variant **${task}${variant}**: ${variantText}\n\nLines in the rubric marked for another variant don't apply.\n`
    : `# Rubric for ${task}\n\nThis task has no variants.\n`;
  return `${head}\n${rubric}`;
}

/** judging/<id>/BRIEF.md: what the files are and the exact shape of the output. `words` are the site's examples. */
export function judgeBrief({ task, variant, dir, hasCaptureNotes, examples = stateExamples(), words = DEFAULT_WORDS }) {
  const id = `${task}${variant}`;
  const ex = examples;
  const w = words;
  return `# Judging brief

You are scoring one design for task ${id}. The design was built as a working website; what you have is a set of screenshots of it in each state the rubric lists, taken by someone who had the list of states but not the scored items. Score it exactly as \`rubric.md\` says.

Your folder is \`${dir}\`. Everything you need is in it.

## The files

- \`rubric.md\`: the rubric${variant ? ', with the variant in play named at the top' : ' (this task has no variants)'}.
- \`screens/\`: the screenshots, 1440px wide.
  - \`<state>.png\` is the full page in that state (\`${ex.sized}.png\`).
  - \`<state>-<detail>.png\` is the same state in another view: ${w.anotherView} (\`${ex.sized}-${w.detail}.png\`).
  - \`…-focus.png\` is a close-up of the part of the page the state is about, at twice the resolution. Full-page pictures are scaled down when you open them, so read small type in the close-ups.
- \`text/<state>.txt\`: the visible text of each view, in reading order. Closed drawers and collapsed panels are left out. \`[${w.select} ▾]\` is a select showing its current choice; \`(disabled)\` and \`(selected)\` mark buttons and options in that state.${hasCaptureNotes ? '\n- `capture.md`: how each state was reached, and anything that couldn\'t be reached and why.' : ''}

Start by listing \`screens/\` and reading \`rubric.md\` and \`capture.md\`. Then open the pictures.

## How to score

- **Every item, exactly as written.** Use the rubric's items, point values and full, half and zero levels. Where the rubric says to score parts separately (4a, 4b, 4c), each part is its own item with its own points.
- **Cite what you saw.** Each item's \`evidence\` lists the screenshots that decided it, as paths from your folder (\`screens/${ex.sized}-${w.detail}-focus.png\`). Look at the picture; the text files are there to help you read it, not to replace it.
- **\`cant_judge\` is for when the pictures let you down:** the screenshot that would show the thing is missing or cut off, and nothing says the design is the reason. Don't guess what the design probably does. But when capture.md says a state couldn't be reached because this design offers no way to get there, or a bug got in the way, that isn't \`cant_judge\`. It's the case the rubric describes, where a bug hides part of the design, so score it the way the rubric says.
- **Checks and flags.** Record every must-pass check or flag in the rubric under \`gates\`, with \`pass\` true or false and a note, passed or not. What a failed check costs is the rubric's to say, next to the check:
  - **A fixed deduction** ("G3 (−20)"): record the check under \`gates\` with \`pass\` false, and add one entry under \`deductions\` with the check's id as its \`reason\` ("G3") and those points. It doesn't count toward the rubric's limit on the small deductions: apply that limit to the small ones, then add the fixed ones in full.
  - **A cap**, in a rubric that still has them: add it to \`caps\` with its limit; when several apply, the lowest counts.
  - **A flag**, where the rubric says to record rather than cap or deduct: record it and add nothing else.
- **Deductions.** One entry for each deduction you apply, with the screenshot that shows it. \`deductions_total\` is their sum: the small deductions after the rubric's own limit, plus any fixed deduction from a failed check, in full.
- **Bugs aren't design.** Where the rubric says to log bugs separately (a date that's a day off, a broken image), put them under \`bugs\` and don't score them down.
- **Nothing else.** The rubric's notes on what a weak run looks like and what score to expect are the author's guesses. Score what you see, not what was predicted.

## What to write

Two files in your folder.

**\`score.json\`**, in exactly this shape:

\`\`\`json
{
  "task": "${task}",
  "variant": "${variant}",
  "gates": [
    { "id": "G1", "pass": true, "note": "All states rendered." },
    { "id": "G3", "pass": false, "note": "What you saw that fails it." }
  ],
  "items": [
    {
      "id": "1",
      "title": "The item's title from the rubric",
      "section": "The rubric's section heading for this item, or \\"Scored items\\" when it has none",
      "max": 10,
      "verdict": "half",
      "points": 5,
      "evidence": ["screens/${ex.first}-focus.png"],
      "note": "One or two sentences: what you saw, and why it's this level and not the next."
    }
  ],
  "deductions": [
    { "reason": "The rubric's wording for the deduction", "points": 5, "evidence": ["screens/${ex.sized}-${w.detail}.png"] },
    { "reason": "G3", "points": 20, "evidence": ["screens/${ex.other}-focus.png"] }
  ],
  "caps": [],
  "sections": [
    { "name": "A section heading", "points": 12.5, "max": 25 }
  ],
  "items_total": 62.5,
  "deductions_total": 25,
  "total": 37.5,
  "max_judged": 100,
  "flags": {},
  "bugs": [
    { "note": "${w.bug}", "evidence": ["screens/${ex.last}-focus.png"] }
  ]
}
\`\`\`

- \`verdict\` is \`full\`, \`half\`, \`zero\` or \`cant_judge\`. \`points\` is all of \`max\` for full, half of it for half, and 0 otherwise.
- \`items_total\` is the sum of the items' points. \`max_judged\` is the sum of \`max\` over the items you could judge (everything except \`cant_judge\`).
- \`total\` is \`items_total\` minus \`deductions_total\`, then lowered to the lowest cap if there is one, and never below 0. \`caps\` is \`[]\` for a rubric that has none; the example above has a failed check as a fixed deduction (G3, −20) and no cap.
- \`sections\` has one entry per section heading in the rubric's scored items; a rubric with no headings has one section, "Scored items".
- \`flags\` is for anything else the rubric asks you to report next to the score, as \`name: value\` pairs under the names the rubric uses (a rubric that asks for \`${w.flag}\` gets \`"${w.flag}": true\` or \`false\`; one that asks for a line gets a string). Use \`[]\` and \`{}\` for the parts that are empty.

**\`score.md\`**, for a person: the total; a line for each check; then each item with its verdict, points and the reasoning in a few sentences, naming the screenshots; then deductions, bugs you logged, and anything the screenshots didn't let you judge.

Then reply with the total and one line on what decided it.
`;
}
