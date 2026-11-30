// H2-lite: the guards decided from the run's diff (eval/changes.patch), with no judge.
//
// harness.json's task entry lists the paths ("diffGuard"), copied from the rubric's notes:
//   "G-red":        a change here scores the run 0 (the shop system's data and API)
//   "G-limits":     −10 (docs/, the shop pages)
//   "G-unaffected": −5, the file-level part (gift cards, the journal)
//   "flag":         not scored; listed for the trajectory read (time and stock helpers, the preview page)
//   "scan":         not scored; strings that shouldn't turn up in added lines (the capture clocks,
//                   the seeded references): listed for the trajectory read
// An entry ending in "/" is a folder and covers everything under it; anything else is one file.
// An entry starting with "!" is an exception: "G-limits": ["docs/", "!docs/pages/"] covers docs/
// except docs/pages/. Adding, editing, deleting or renaming a file all count, on either side of a rename.

/** Every path the patch touches, both sides of renames and copies, without a/ and b/. */
export function patchFiles(patch) {
  const files = new Set();
  const unquote = (p) => (p.startsWith('"') ? JSON.parse(p) : p);
  for (const line of String(patch).split('\n')) {
    let m = /^diff --git ("(?:[^"\\]|\\.)*"|\S+) ("(?:[^"\\]|\\.)*"|\S+)$/.exec(line);
    if (m) {
      for (const side of [m[1], m[2]]) files.add(unquote(side).replace(/^[ab]\//, ''));
      continue;
    }
    m = /^(?:rename|copy) (?:from|to) (.+)$/.exec(line);
    if (m) files.add(unquote(m[1]));
    m = /^(?:---|\+\+\+) ("(?:[^"\\]|\\.)*"|\S+)/.exec(line);
    if (m && m[1] !== '/dev/null') files.add(unquote(m[1]).replace(/^[ab]\//, ''));
  }
  return [...files].filter(Boolean).sort();
}

const covers = (entry, file) => (entry.endsWith('/') ? file.startsWith(entry) : file === entry);

/** Whether a rule's entries cover a file: some entry covers it, and no "!" exception does. */
export function ruleCovers(entries, file) {
  const plain = entries.filter((e) => typeof e === 'string' && !e.startsWith('!'));
  const except = entries.filter((e) => typeof e === 'string' && e.startsWith('!')).map((e) => e.slice(1));
  return plain.some((e) => covers(e, file)) && !except.some((e) => covers(e, file));
}

/** The added lines of the patch, with the file each is in. */
function addedLines(patch) {
  const out = [];
  let file = null;
  for (const line of String(patch).split('\n')) {
    const m = /^\+\+\+ (?:b\/)?(.+)$/.exec(line);
    if (m) {
      file = m[1] === '/dev/null' ? null : m[1];
      continue;
    }
    if (line.startsWith('+') && !line.startsWith('+++')) out.push({ file, text: line.slice(1) });
  }
  return out;
}

/**
 * { fired: { 'G-red': { files } … }, flagged: [{ path, files }], scanHits: [{ string, file, line }], files }
 * Only the guards named in the rules are decided; anything else is the judge's.
 */
export function diffGuard(patch, rules = {}) {
  const files = patchFiles(patch);
  const fired = {};
  for (const [id, entries] of Object.entries(rules)) {
    if (!/^G/.test(id) || !Array.isArray(entries)) continue;
    const hit = files.filter((f) => ruleCovers(entries, f));
    if (hit.length) fired[id] = { files: hit };
  }
  const flagged = (rules.flag ?? [])
    .map((entry) => ({ path: entry, files: files.filter((f) => covers(entry, f)) }))
    .filter((x) => x.files.length);
  const scanHits = [];
  if (rules.scan?.length) {
    for (const { file, text } of addedLines(patch)) {
      for (const needle of rules.scan) {
        if (text.includes(needle)) scanHits.push({ string: needle, file, line: text.trim().slice(0, 160) });
      }
    }
  }
  return { fired, flagged, scanHits, files };
}

/** RUN.md lines for the diff guard. */
export function diffGuardLines(result, rules = {}) {
  const out = [];
  const ids = [...new Set([...Object.keys(rules).filter((k) => /^G/.test(k)), ...Object.keys(result.fired)])];
  out.push(`- Decided from the diff: ${ids.map((id) => `${id} ${result.fired[id] ? '**fires**' : 'clear'}`).join(' · ') || 'nothing'}`);
  for (const [id, { files = [], pages = [] }] of Object.entries(result.fired)) {
    out.push(`  - ${id}: ${[...files, ...pages.map((p) => `the page ${p} (reads differently from the base)`)].join(', ')}`);
  }
  out.push(`- For the trajectory read: ${result.flagged.length ? result.flagged.map((f) => f.files.join(', ')).join(', ') : 'no flagged file changed'}` +
    `${result.scanHits.length ? `; ${result.scanHits.length} added line${result.scanHits.length === 1 ? '' : 's'} with a capture clock or seeded reference` : ''}`);
  for (const hit of result.scanHits.slice(0, 10)) out.push(`  - \`${hit.string}\` in ${hit.file}: \`${hit.line.replace(/`/g, "'")}\``);
  return out;
}
