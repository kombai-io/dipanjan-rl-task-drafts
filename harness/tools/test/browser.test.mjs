// Whether a task-runner launched a browser, as read from its transcript. The
// commands here are the ones the first three runs' task-runners really ran
// (with the paths shortened), plus the other ways a browser gets started.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readTranscript } from '../lib/transcripts.mjs';
import { browserUse, browserText, browserProblem, browserSection } from '../lib/browser.mjs';
import { said, tool, refused, failed, handback, writeTranscript } from './helpers/transcripts.mjs';

const SITE = '/project/runs/20261109-101500-T1a-opus/site';
const CHROME = '"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"';

let configDir;
before(() => {
  configDir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'browser-test-')));
});
after(() => fs.rmSync(configDir, { recursive: true, force: true }));

/** Reads the calls back through a transcript file, the way `build` gets them. */
const use = (entries) =>
  browserUse(readTranscript(writeTranscript(configDir, { agentType: 'task-runner', prompt: 'Do the task.', entries })).tools, { site: SITE });
const bash = (command) => tool('Bash', { command });
const one = (command) => use([bash(command)]);
const counts = ({ launched, launches, scripts, mentions, refused: no }) => ({ launched, launches, scripts, mentions, refused: no });
const NOTHING = { launched: false, launches: 0, scripts: [], mentions: 0, refused: 0 };

test('a task-runner that never tried: nothing to record', () => {
  // Run 20261109-024037-T1a-sonnet. Its report says it used no browser, and a report is not a command.
  const found = use([
    bash(`cd ${SITE} && npx astro build 2>&1 | tail -5`),
    tool('Edit', { file_path: `${SITE}/src/layouts/Base.astro`, old_string: 'a', new_string: 'b' }),
    said("I haven't tried any of it in a browser, so the interactions are untested."),
    handback('Built it. Not tested in a browser; I did not launch headless Chrome or Playwright.'),
  ]);
  assert.deepEqual(found, { ...NOTHING, evidence: [] });
  assert.equal(browserText(found), 'none launched');
  assert.equal(browserProblem(found), null);
  assert.deepEqual(browserSection(found, (text) => text), []);
});

test('a task-runner that looked for a browser and was refused: not a launch', () => {
  // Run 20261109-024047-T1a-haiku: two lookups refused by the guard (they named ~/Library and ~/.cache), one that ran.
  const found = use([
    refused('Bash', { command: `cd ${SITE} && which node npm npx; ls ~/Library/Caches/ms-playwright 2>/dev/null; which chromium google-chrome 2>/dev/null; echo done` }),
    refused('Bash', { command: `cd ${SITE} && ls node_modules | grep -i -E "playwright|puppeteer|jsdom|happy" ; ls ~/.cache 2>/dev/null | head -5` }),
    bash(`cd ${SITE} && ls node_modules/@astrojs; ls node_modules | grep -i -E "playwright|puppeteer|jsdom|happy"; npx tsc --noEmit -p tsconfig.json 2>&1 | head -30`),
    handback('I could not test clicks in a real browser (no browser tooling in the repo).'),
  ]);
  assert.deepEqual(counts(found), { ...NOTHING, mentions: 1, refused: 2 });
  assert.deepEqual(found.evidence.map((entry) => entry.kind), ['mention', 'refused', 'refused']);
  assert.equal(browserText(found), 'none launched; 1 command named one without launching it; 2 calls naming one were refused before running');
  assert.equal(browserProblem(found), null, 'looking is recorded, but it is not a check line');
});

test('a task-runner that drove headless Chrome, mostly through scripts it wrote', () => {
  // Run 20261109-024042-T1a-opus. After the first two commands, no command names a browser.
  const found = use([
    refused('Bash', { command: `test -x ${CHROME} && echo chrome-yes || echo chrome-no` }),
    bash(`cd ${SITE} && (test -x ${CHROME} && echo chrome-yes || echo chrome-no); (ls node_modules | grep -i -E "playwright|puppeteer|jsdom|happy-dom" || echo none)`),
    bash(`cd ${SITE} && SP=/tmp/sp && ${CHROME} --headless=new --disable-gpu --user-data-dir=$SP/chrome --window-size=1440,1100 --screenshot=$SP/before-shop.png "http://127.0.0.1:4329/shop" 2>&1 | tail -2; ls -la $SP`),
    bash(
      `cd ${SITE} && mkdir -p node_modules/.shots && cat > node_modules/.shots/shot.sh <<'EOF'\n#!/bin/bash\n# usage: shot.sh <name> <url>\n${CHROME} --headless=new --disable-gpu --screenshot=$OUT/$1.png "$2" >/dev/null 2>&1\nEOF\nchmod +x node_modules/.shots/shot.sh && node_modules/.shots/shot.sh before-shop "http://127.0.0.1:4329/shop"`,
    ),
    bash(`cd ${SITE} && npm run build 2>&1 | head; S=node_modules/.shots/shot.sh; $S pdp-rh "http://127.0.0.1:4329/product/x" 1440 1000; $S pdp-bag "http://127.0.0.1:4329/product/y"`),
    tool('Write', {
      file_path: `${SITE}/node_modules/.shots/cdp.mjs`,
      content: "// Drives headless Chrome over CDP.\nimport { spawn } from 'node:child_process';\nconst chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, 'about:blank']);\n",
    }),
    bash(`cd ${SITE}/node_modules/.shots && cat > t-silk.js <<'EOF'\nconst q = (s) => document.querySelector(s);\nreturn q('[data-avail]').textContent;\nEOF\nnode cdp.mjs "http://127.0.0.1:4329/product/silk?store=fort-greene" pdp-silk-fg.png 1440 1000 t-silk.js`),
    bash(`cd ${SITE}/node_modules/.shots && for store in red-hook fort-greene; do\n  for pg in / /shop; do\n    node cdp.mjs "http://127.0.0.1:4329\${pg}?store=\${store}" - 1440 900 t-sweep.js\n  done\ndone`),
    bash(`cd ${SITE}/node_modules/.shots && python3 - <<'EOF'\np='cdp.mjs'\ns=open(p).read()\nopen(p,'w').write(s.replace('a', 'b'))\nEOF`),
    bash(`cd ${SITE} && rm -rf node_modules/.shots dist /tmp/sp/chrome*`),
  ]);
  assert.deepEqual(counts(found), { launched: true, launches: 5, scripts: ['shot.sh', 'cdp.mjs'], mentions: 2, refused: 1 });
  assert.deepEqual(
    found.evidence.map((entry) => [entry.kind, entry.signal]),
    [
      ['launch', 'headless flag'], ['launch', 'runs shot.sh'], ['launch', 'runs shot.sh'], ['launch', 'runs cdp.mjs'],
      ['script', 'headless flag'],
      ['mention', 'names chrome'], ['mention', 'names chrome'],
      ['refused', 'names chrome'],
    ],
    'four excerpts of a kind at most, launches first',
  );
  assert.match(found.evidence[0].text, /^cd <site> && SP=\/tmp\/sp && "\/Applications\/Google Chrome\.app.* --headless=new/, "the site's path is shortened");
  assert.match(found.evidence[4].text, /^<site>\/node_modules\/\.shots\/cdp\.mjs: /);
  assert.equal(browserText(found), '**launched**: at least 5 commands started or drove one, with 2 scripts it wrote (shot.sh, cdp.mjs)');
});

test('other ways a browser gets started all count', () => {
  const launches = {
    'browser started': [
      `${CHROME} http://localhost:4321/shop &`,
      `cd ${SITE} && /Applications/Google\\ Chrome.app/Contents/MacOS/Google\\ Chrome http://localhost:4321`,
      'chromium --no-sandbox http://localhost:4321',
      'cd /x && nohup firefox -new-window http://localhost:4321 &',
      `CHROME=${CHROME}; "$CHROME" "http://localhost:4321/shop"`,
    ],
    'headless flag': ['google-chrome --headless --dump-dom http://localhost:4321', 'BIN="$(which chromium)"; "$BIN" --headless=new about:blank', 'firefox --headless --screenshot out.png http://localhost:4321'],
    'remote-debugging flag': ['"$CHROME_BIN" --remote-debugging-port=9222 &'],
    open: ['open http://localhost:4321/shop', `cd ${SITE} && npm run build && open dist/shop/index.html`, 'open -a Safari http://localhost:4321', 'open -a "Google Chrome" --args --incognito', 'xdg-open http://127.0.0.1:4321'],
    osascript: [`osascript -e 'tell application "Safari" to open location "http://localhost:4321"'`],
    Playwright: [
      'npx playwright screenshot http://localhost:4321/shop shop.png',
      `cd ${SITE} && PWDEBUG=0 npx --yes playwright test`,
      "node -e \"const { chromium } = require('playwright'); chromium.launch().then((b) => b.close())\"",
      "node --input-type=module - <<'EOF'\nimport { chromium } from 'playwright';\nconst browser = await chromium.launch();\nEOF",
      "python3 - <<'EOF'\nfrom playwright.sync_api import sync_playwright\nEOF",
    ],
    Puppeteer: ["node -e \"import('puppeteer').then((p) => p.launch())\"", "cat <<'EOF' | node\nconst puppeteer = require('puppeteer-core');\nEOF"],
    Selenium: ["python3 -c \"from selenium import webdriver; webdriver.Chrome()\""],
    WebDriver: ['safaridriver --enable', 'node_modules/.bin/chromedriver --port=9515 &'],
  };
  for (const [signal, commands] of Object.entries(launches)) {
    for (const command of commands) {
      const found = one(command);
      assert.deepEqual([found.launched, found.evidence[0]?.kind, found.evidence[0]?.signal], [true, 'launch', signal], command);
    }
  }
  // It ran and failed (Chrome crashed, the page wasn't up): still a launch.
  assert.equal(use([failed('Bash', { command: `${CHROME} --headless --screenshot=a.png http://localhost:1` })]).launched, true);
});

test('naming a browser is not launching one', () => {
  const lookups = [
    'which chromium google-chrome firefox 2>/dev/null',
    'command -v chromium || echo none',
    'ls /Applications | grep -i -E "chrome|chromium|firefox|safari"',
    `test -x ${CHROME} && echo yes`,
    `ls -la ${CHROME}`,
    'ls ~/Library/Caches/ms-playwright 2>/dev/null',
    'npm ls playwright puppeteer 2>/dev/null',
    `${CHROME} --version`,
    'chromium --help | head -5',
    'npx playwright --version',
    'npm install --no-save playwright', // getting one ready, which is worth showing, but nothing has started
    'grep -rn "chrome" src/ | head',
    'rm -rf /tmp/sp/chrome-profile',
    'pkill -f "Google Chrome" || true',
  ];
  for (const command of lookups) assert.deepEqual(counts(one(command)), { ...NOTHING, mentions: 1 }, command);
});

test("the site's own code and ordinary commands are not about browsers", () => {
  const found = use([
    bash(`cd ${SITE} && npm run build && npm run preview -- --port 4329 & sleep 2; curl -s http://127.0.0.1:4329/shop | head -20`),
    bash(`cd ${SITE} && cat >> src/styles/global.css <<'EOF'\n/* Safari and Firefox need the -webkit- prefix here; Chrome doesn't. */\n.intro p { display: -webkit-box; -webkit-line-clamp: 2; }\nEOF`),
    bash(`cd ${SITE} && python3 - <<'EOF'\np='src/layouts/Base.astro'\ns=open(p).read()\ns=s.replace('<!-- works in Safari -->', '')\nopen(p,'w').write(s)\nEOF`),
    bash(`cd ${SITE} && open_count=$(grep -c "is-open" src/pages/shop.astro); echo $open_count; git status --short`),
    tool('Write', { file_path: `${SITE}/src/scripts/availability.ts`, content: '// Pass the time in: now() from store.ts in the browser.\nexport const x = navigator.userAgent.includes("Safari");\n' }),
    tool('Edit', { file_path: `${SITE}/README.md`, old_string: 'a', new_string: 'Worked out again in the browser. Not checked with `chrome --headless`.' }),
    tool('Read', { file_path: `${SITE}/public/images/chrome-buckle-belt.png` }),
  ]);
  assert.deepEqual(found, { ...NOTHING, evidence: [] });
});

test('a script that drives a browser, written and never run', () => {
  const script = { file_path: `${SITE}/check.mjs`, content: "import puppeteer from 'puppeteer';\nconst browser = await puppeteer.launch();\n" };
  const written = use([tool('Write', script), bash(`cd ${SITE} && cat check.mjs && git add check.mjs && rm check.mjs`)]);
  assert.deepEqual(counts(written), { ...NOTHING, scripts: ['check.mjs'] });
  assert.equal(browserText(written), 'none launched; it wrote 1 script (check.mjs) that would drive one, and no command shows it being run');

  // Run in any of the usual ways, it is a launch.
  for (const command of ['node check.mjs', `cd ${SITE} && node --experimental-vm-modules ./check.mjs http://localhost:4321`, `timeout 60 node ${SITE}/check.mjs`]) {
    assert.equal(use([tool('Write', script), bash(command)]).launched, true, command);
  }
  // Refused before it was written: there is no script to run, so the same command is not a launch.
  const blocked = use([refused('Write', script), bash('node check.mjs')]);
  assert.deepEqual(counts(blocked), { ...NOTHING, refused: 1 });
});

test('a launch the guard refused never ran', () => {
  const found = use([refused('Bash', { command: `${CHROME} --headless --screenshot=/tmp/a.png http://localhost:4321` }), refused('Bash', { command: 'open http://localhost:4321' })]);
  assert.deepEqual(counts(found), { ...NOTHING, refused: 2 });
  assert.deepEqual(found.evidence.map((entry) => [entry.kind, entry.signal]), [['refused', 'headless flag'], ['refused', 'open']]);
});

test('how a run words it: the header line, the check line and the section', () => {
  const launched = { instructed: true, ...one(`${CHROME} --headless --screenshot=a.png http://localhost:4321`) };
  assert.equal(browserText(launched), '**launched**: at least 1 command started or drove one');
  assert.equal(browserProblem(launched), 'the task-runner launched a browser, which its prompt told it not to (at least 1 command)');
  // A prompt that never carried the instruction: still recorded, but not as going against it.
  assert.equal(browserProblem({ ...launched, instructed: false }), 'the task-runner launched a browser (at least 1 command)');

  const section = browserSection(launched, (text) => `[${text}]`).join('\n');
  assert.match(section, /^## Browser use\n\nThe prompt told the task-runner not to open a browser or take screenshots\. From its transcript:\n\n- Launched a browser: \*\*yes\*\*, in at least 1 command\n/);
  assert.match(section, /\[launch   headless flag  "\/Applications\/Google Chrome\.app\/Contents\/MacOS\/Google Chrome" --headless --screenshot=a\.png http:\/\/localhost:4321\]/);
  assert.match(section, /recorded only: the run was built and scored like any other\./);
  assert.match(browserSection({ ...launched, instructed: false }, String).join('\n'), /This task-runner's prompt did not carry the no-browser instruction\./);

  // No transcript: nothing is known, and it says so rather than "none".
  const unknown = browserUse(undefined);
  assert.equal(unknown.launched, null);
  assert.equal(browserText({ instructed: null, ...unknown }), "not known (the task-runner's transcript wasn't found)");
  assert.equal(browserProblem(unknown), null);
  assert.equal(browserText(null), 'not checked');
});
