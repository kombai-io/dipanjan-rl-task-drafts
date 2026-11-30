// Whether a task-runner launched a browser, read from the tool calls in its
// transcript. Task-runners are told not to (lib/prompt.mjs) and nothing stops
// them, so every run records what its task-runner did. It is recorded only: a
// run is built, captured and scored the same either way.
//
// The first three runs, made before the instruction, show what there is to tell
// apart:
//
//   - A browser is rarely named by the command that drives it. One task-runner
//     wrote two helpers (a shell script around `Google Chrome --headless
//     --screenshot`, then a Node script driving Chrome over
//     --remote-debugging-port) and from then on ran `node cdp.mjs <url> …`.
//     So a script the agent writes that drives a browser is remembered by name,
//     and running it counts.
//   - Naming a browser is not launching one. `which chromium`,
//     `ls node_modules | grep -E "playwright|puppeteer"` and
//     `test -x "/Applications/Google Chrome.app/…"` only look.
//   - A call the guard refused never ran.
//
// So each Bash, Write or Edit call that has to do with a browser is one of:
//
//   launch    a command that ran and started or drove a browser
//   script    a file the task-runner wrote that drives one (a launch once it is run)
//   mention   a command that ran and named a browser or a browser tool, with nothing that shows a launch
//   refused   a command or file like those that was refused before it ran
//
// The agent's own words (its report, what it says between calls) are not read:
// "I couldn't test this in a browser" is not a launch.
//
// This reads command text with patterns, not a shell. It is a record for a
// person to check against the excerpts it keeps, and the counts are a floor.
import path from 'node:path';
import { swapPath } from './util.mjs';

const BROWSERS = String.raw`Google\\? Chrome(?: for Testing)?|Chromium|chromium(?:-browser)?|google-chrome(?:-stable|-beta)?|chrome(?:-headless-shell)?|[Ff]irefox|Safari|msedge|Microsoft\\? Edge|Brave\\? Browser`;

// Where a simple command starts: after ; & | ( { ` or a newline, past any VAR=value and exec/nohup/time/timeout.
const AT = String.raw`(?:^|[;&|({\n` + '`' + String.raw`]|\b(?:do|then|else)[ \t])[ \t]*(?:\w+=\S*[ \t]+)*(?:(?:exec|nohup|time|timeout[ \t]+\S+)[ \t]+)*`;
const DIR = String.raw`["']?(?:[^\s"';&|]*/|/[^"'\n;&|]*/)?`; // an optional path in front of the program's name
const RUNNER = String.raw`(?:npx|bunx|pnpx|pnpm[ \t]+(?:dlx|exec)|yarn(?:[ \t]+dlx)?|python3?[ \t]+-m)[ \t]+(?:-\S+[ \t]+)*`;
const MODULE = String.raw`(?:require\(|\bfrom|\bimport\(?)\s*['"]`;

// Signs in anything that runs (a command, code fed to an interpreter) and in a script that was written.
const DRIVES = [
  ['headless flag', /--headless\b/],
  ['remote-debugging flag', /--remote-debugging-(?:port|pipe|address)\b/],
  ['screenshot flag', /--(?:screenshot|dump-dom|print-to-pdf)\b/],
  ['Playwright', new RegExp(String.raw`${MODULE}(?:@playwright/test|playwright(?:-core|-chromium|-firefox|-webkit)?)['"/]|\b(?:chromium|firefox|webkit)\.(?:launch|launchPersistentContext|connectOverCDP|connect)\(|\b(?:from|import)\s+playwright\b|\b(?:sync|async)_playwright\b`)],
  ['Puppeteer', new RegExp(String.raw`${MODULE}(?:puppeteer(?:-core)?|pyppeteer)['"/]|\bpuppeteer\.(?:launch|connect)\(|\b(?:from|import)\s+pyppeteer\b`)],
  ['Selenium', new RegExp(String.raw`${MODULE}selenium-webdriver['"/]|\b(?:from|import)\s+selenium\b|\bwebdriver\.(?:Chrome|Firefox|Safari|Edge)\(`)],
];

// Signs in a shell command only: a browser, or a tool that starts one, as the program being run.
const STARTS = [
  // A browser with an option or an address after it. `--version` and `--help` only ask.
  ['browser started', new RegExp(String.raw`${AT}${DIR}(?:${BROWSERS})["']?[ \t]+(?!-{1,2}(?:version|help)\b|-[vVh]\b)(?:-{1,2}[A-Za-z]|["']?(?:https?:|file:|about:|data:|\S+\.html?\b))`)],
  // macOS `open` (and xdg-open) with a browser, an address or a page.
  ['open', new RegExp(String.raw`${AT}(?:xdg-)?open[ \t]+(?:-[A-Za-z]+[ \t]+)*(?:-a[ \t]+["']?(?:${BROWSERS}|Arc)\b|-b[ \t]+\S*(?:chrome|chromium|safari|firefox)\S*|["']?(?:https?://|file://|\S+\.html?\b))`, 'i')],
  ['osascript', /\bosascript\b[^\n]*\b(?:Safari|Google Chrome|Chromium|Firefox)\b/],
  ['Playwright', new RegExp(String.raw`${AT}(?:${RUNNER})?${DIR}playwright["']?[ \t]+(?:test|screenshot|pdf|open|codegen|cr|ff|wk|show-trace)\b`)],
  ['WebDriver', new RegExp(String.raw`${AT}${DIR}(?:chromedriver|geckodriver|safaridriver)\b(?![ \t]+-{1,2}(?:version|help)\b)`)],
];

// A browser or a browser tool named at all.
const NAMED = /\b(?:chrome|chromium|safari|firefox|msedge|playwright|puppeteer|selenium|webdriver|chromedriver|geckodriver|safaridriver)\b|\bmicrosoft edge\b|\bbrave browser\b|--headless\b|--remote-debugging/i;

const SCRIPT_FILE = /^[^.]+$|\.(?:sh|bash|zsh|command|[cm]?[jt]s|py|rb|pl)$/; // what a later command could run
const INTERPRETER = String.raw`(?:(?:node|bun|deno[ \t]+run|tsx|ts-node|npx[ \t]+tsx|python3?|bash|sh|zsh|ruby|perl|source|\.)[ \t]+(?:-\S+[ \t]+)*)?`;
const KINDS = ['launch', 'script', 'mention', 'refused'];
const KEPT = 4; // excerpts kept of each kind

const first = (signals, text) => {
  for (const [label, pattern] of signals) {
    const match = pattern.exec(text);
    if (match) return { label, at: match.index };
  }
  return null;
};

/**
 * A shell command taken apart at its heredocs:
 *   shell   what the shell itself runs, heredoc bodies left out
 *   fed     bodies fed to an interpreter (`node - <<EOF`), which run too
 *   files   { file, body } for bodies written to a file (`cat > file <<EOF`)
 */
function heredocs(command) {
  const lines = command.split('\n');
  const shell = [];
  const fed = [];
  const files = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    shell.push(line);
    const here = /(?<!<)<<(?!<)-?\s*(['"]?)([A-Za-z_]\w*)\1/.exec(line);
    if (!here) continue;
    let end = lines.findIndex((other, j) => j > i && other.trim() === here[2]);
    if (end === -1) end = lines.length;
    const body = lines.slice(i + 1, end).join('\n');
    // `cat > file <<EOF` and `tee file <<EOF` write the body; anything else reads it as its input.
    const own = line.slice(0, here.index).split(/[;&|(]/).at(-1) + line.slice(here.index + here[0].length).split(/[;&|)]/)[0];
    const target =
      /^\s*cat\b/.test(own) ? /(?:>{1,2})\s*(["']?)([^\s"'<>]+)\1/.exec(own)?.[2]
      : /^\s*tee\b/.test(own) ? /^\s*tee\s+(?:-\S+\s+)*(["']?)([^\s"'<>]+)\1/.exec(own)?.[2]
      : null;
    if (target) files.push({ file: target, body });
    else fed.push(body);
    i = end;
  }
  return { shell: shell.join('\n'), fed: fed.join('\n'), files };
}

/** `S=tools/shot.sh; $S page` → `…; tools/shot.sh page`: plain assignments made in the command, put where they are used. */
function expand(shell) {
  const values = new Map();
  const assignment = /(?:^|[;&\n(])[ \t]*(?:export[ \t]+)?(\w+)=(?:"([^"\n$`]*)"|'([^'\n]*)'|([^\s;&|"'$`()]+))(?=[ \t]*(?:[;&\n]|$))/g;
  for (const match of shell.matchAll(assignment)) values.set(match[1], match[2] ?? match[3] ?? match[4]);
  return shell.replace(/\$(?:\{(\w+)\}|(\w+))/g, (whole, braced, bare) => values.get(braced ?? bare) ?? whole);
}

/** A command that runs one of the scripts the agent wrote: `node cdp.mjs …`, `./shot.sh …`. */
function runsScript(shell, scripts) {
  for (const name of scripts) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = new RegExp(String.raw`${AT}${INTERPRETER}${DIR}${escaped}(?![\w.-])`).exec(shell);
    if (match) return { label: `runs ${name}`, at: match.index };
  }
  return null;
}

function excerpt(text, at, site) {
  let from = Math.max(0, at - 90);
  if (from > 0) from = Math.max(from, text.lastIndexOf('\n', at) + 1); // not the tail of the line before
  const inSite = site ? text.lastIndexOf(site, from) : -1;
  if (inSite !== -1 && inSite + site.length > from) from = inSite; // nor the tail of the site's path
  if (from <= 12) from = 0; // nor all but the first word
  let cut = text.slice(from, from + 280);
  if (site) cut = swapPath(cut, site, '<site>');
  cut = cut.replace(/\s*\n\s*/g, ' ⏎ ').replace(/[ \t]+/g, ' ').trim();
  return `${from > 0 ? '… ' : ''}${cut}${from + 280 < text.length ? ' …' : ''}`;
}

/** What one call has to do with a browser, or null. Scripts it writes are added to `scripts`. */
function classify(call, scripts, site) {
  const refused = call.refused === true;
  const found = (kind, hit, text) => ({ kind: refused ? 'refused' : kind, signal: hit.label, text: excerpt(text, hit.at, site) });
  const named = (text) => {
    const match = NAMED.exec(text);
    return match ? { label: `names ${match[0].toLowerCase()}`, at: match.index } : null;
  };

  if (call.name === 'Bash' && typeof call.input?.command === 'string') {
    const command = call.input.command;
    const { shell, fed, files } = heredocs(command);
    if (refused) {
      const whole = first(DRIVES, command);
      if (whole) return found('refused', whole, command);
      const starts = first(STARTS, expand(shell));
      if (starts) return found('refused', starts, expand(shell));
      const mention = named(shell);
      return mention ? found('refused', mention, shell) : null;
    }
    let wrote = null;
    for (const { file, body } of files) {
      const hit = first(DRIVES, body);
      if (!hit || !SCRIPT_FILE.test(path.basename(file))) continue;
      scripts.add(path.basename(file));
      wrote ??= { kind: 'script', signal: hit.label, text: `${file}: ${excerpt(body, hit.at, site)}` };
    }
    const run = expand(shell);
    const launch = first(DRIVES, run) ?? first(STARTS, run) ?? runsScript(run, scripts);
    if (launch) return found('launch', launch, run);
    const inFed = first(DRIVES, fed);
    if (inFed) return found('launch', inFed, fed);
    if (wrote) return wrote;
    const mention = named(shell);
    return mention ? found('mention', mention, shell) : null;
  }

  if ((call.name === 'Write' || call.name === 'Edit') && typeof call.input?.file_path === 'string') {
    const content = call.input.content ?? call.input.new_string;
    const hit = typeof content === 'string' ? first(DRIVES, content) : null;
    const name = path.basename(call.input.file_path);
    if (!hit || !SCRIPT_FILE.test(name)) return null;
    if (!refused) scripts.add(name);
    const where = site ? swapPath(call.input.file_path, site, '<site>') : call.input.file_path;
    return { kind: refused ? 'refused' : 'script', signal: hit.label, text: `${where}: ${excerpt(content, hit.at, site)}` };
  }
  return null;
}

/**
 * What a transcript's tool calls (readTranscript().tools) show about browsers.
 * `launched` is null when there are no calls to read, i.e. no transcript.
 *
 *   { launched, launches, scripts[], mentions, refused, evidence[{ kind, signal, text }] }
 */
export function browserUse(tools, { site = null } = {}) {
  if (!Array.isArray(tools)) return { launched: null, launches: 0, scripts: [], mentions: 0, refused: 0, evidence: [] };
  const scripts = new Set();
  const all = tools.map((call) => classify(call, scripts, site)).filter(Boolean);
  const count = (kind) => all.filter((entry) => entry.kind === kind).length;
  return {
    launched: count('launch') > 0,
    launches: count('launch'),
    scripts: [...scripts],
    mentions: count('mention'),
    refused: count('refused'),
    evidence: KINDS.flatMap((kind) => all.filter((entry) => entry.kind === kind).slice(0, KEPT)),
  };
}

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** One line for RUN.md's header and the build step. `browser` is a run's record: browserUse() plus `instructed`. */
export function browserText(browser) {
  if (!browser) return 'not checked';
  if (browser.launched === null) return "not known (the task-runner's transcript wasn't found)";
  const scripts = browser.scripts.length ? plural(browser.scripts.length, 'script') : '';
  const names = browser.scripts.join(', ');
  if (browser.launched) {
    return `**launched**: at least ${plural(browser.launches, 'command')} started or drove one${scripts ? `, with ${scripts} it wrote (${names})` : ''}`;
  }
  const notes = [];
  if (scripts) notes.push(`it wrote ${scripts} (${names}) that would drive one, and no command shows ${browser.scripts.length === 1 ? 'it' : 'them'} being run`);
  if (browser.mentions) notes.push(`${plural(browser.mentions, 'command')} named one without launching it`);
  if (browser.refused) notes.push(`${plural(browser.refused, 'call')} naming one ${browser.refused === 1 ? 'was' : 'were'} refused before running`);
  return ['none launched', ...notes].join('; ');
}

/** The `check` line for a run whose task-runner launched a browser; null otherwise. */
export function browserProblem(browser) {
  if (!browser?.launched) return null;
  const told = browser.instructed === false ? '' : ', which its prompt told it not to';
  return `the task-runner launched a browser${told} (at least ${plural(browser.launches, 'command')})`;
}

/** RUN.md's "Browser use" section, as lines. Empty when there is nothing to show. */
export function browserSection(browser, fence) {
  if (!browser?.evidence?.length) return [];
  const out = ['## Browser use', ''];
  out.push(
    browser.instructed === false
      ? "This task-runner's prompt did not carry the no-browser instruction. From its transcript:"
      : "The prompt told the task-runner not to open a browser or take screenshots. From its transcript:",
    '',
  );
  out.push(`- Launched a browser: ${browser.launched ? `**yes**, in at least ${plural(browser.launches, 'command')}` : 'no'}`);
  if (browser.scripts.length) out.push(`- Scripts it wrote that drive one: ${browser.scripts.join(', ')}`);
  if (browser.mentions) out.push(`- Commands that named a browser or a browser tool without launching one: ${browser.mentions}`);
  if (browser.refused) out.push(`- Calls naming one that were refused before they ran: ${browser.refused}`);
  const width = Math.max(...browser.evidence.map((entry) => entry.signal.length));
  const rows = browser.evidence.map((entry) => `${entry.kind.padEnd(8)} ${entry.signal.padEnd(width)}  ${entry.text}`);
  out.push('', `Up to ${KEPT} of each kind, in the order they appear in the transcript:`, '', fence(rows.join('\n')), '');
  out.push('This is read from the text of its commands and is recorded only: the run was built and scored like any other.', '');
  return out;
}
