#!/usr/bin/env node
// Renders pages with the capture kit and saves the visible text of one element of each, for the
// page compare (lib/compare.mjs): the same pages, at the same clocks, on a run's stacks and on the
// base's, so a guard can tell whether a page reads differently from the base.
//
//   node render-text.mjs --out <dir> --selector <css> --clock A [--clock C …] -- /path [/path …]
//
// CAPTURE_KIT names the kit.json (whose "stacks" say where each clock's apps are) and
// CAPTURE_KIT_MODULE the kit. Writes <out>/<clock>/<slug>.txt for each page and <out>/result.json:
// { pages: [{ clock, path, ok, chars, error? }] }. A page that doesn't load, or has no such
// element, is recorded with ok false; the script still exits 0.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const args = { clocks: [], paths: [] };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i += 1) {
  if (argv[i] === '--') {
    args.paths.push(...argv.slice(i + 1));
    break;
  }
  if (argv[i] === '--clock') args.clocks.push(argv[++i]);
  else if (argv[i] === '--out') args.out = argv[++i];
  else if (argv[i] === '--selector') args.selector = argv[++i];
}
if (!args.out || !args.clocks.length || !args.paths.length) {
  console.error('usage: render-text.mjs --out <dir> --selector <css> --clock A [--clock C] -- /path …');
  process.exit(2);
}

// The same name lib/compare.mjs gives a page's file.
const slugOf = (p) => String(p).replace(/^\/+/, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'home';

const kit = await import(pathToFileURL(process.env.CAPTURE_KIT_MODULE).href);
const selector = args.selector || 'main';
const result = { selector, pages: [] };
for (const clock of args.clocks) {
  let page;
  try {
    page = await kit.open({ clock });
  } catch (error) {
    for (const p of args.paths) result.pages.push({ clock, path: p, ok: false, error: `couldn't open a browser at ${clock}: ${String(error.message).split('\n')[0]}` });
    continue;
  }
  for (const p of args.paths) {
    try {
      await kit.goto(page, p);
      await kit.settle(page);
      const element = page.locator(selector).first();
      if (!(await element.count())) throw new Error(`no ${selector} on the page`);
      const text = await element.innerText({ timeout: 15000 });
      const file = path.join(args.out, clock, `${slugOf(p)}.txt`);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, text);
      result.pages.push({ clock, path: p, ok: true, chars: text.length });
    } catch (error) {
      result.pages.push({ clock, path: p, ok: false, error: String(error.message).split('\n')[0].slice(0, 300) });
    }
  }
  await page.context().close().catch(() => {});
}
await kit.done();
fs.mkdirSync(args.out, { recursive: true });
fs.writeFileSync(path.join(args.out, 'result.json'), `${JSON.stringify(result, null, 2)}\n`);
process.exit(0);
