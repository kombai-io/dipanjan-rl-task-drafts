// Reads a task file: the prompt block, its variants, the rubric, and the part
// of the rubric the capture agent gets (Setup and the state table, without the
// scored items). Task files keep changing, so this parses by structure and
// stops with a clear message when the structure isn't what it expects.
import { Stop } from './util.mjs';

/** The text under an H2 heading, up to the next H2. */
function section(text, heading) {
  const start = new RegExp(`^## ${heading}[ \\t]*$`, 'm').exec(text);
  if (!start) return null;
  const rest = text.slice(start.index + start[0].length);
  const next = /^## /m.exec(rest);
  return next ? rest.slice(0, next.index) : rest;
}

export function parseTaskFile(text, name = 'the task file') {
  const promptSection = section(text, 'Prompt');
  if (promptSection === null) throw new Stop(`${name} has no "## Prompt" section.`);
  const fence = /^```[^\n]*\n([\s\S]*?)\n```[ \t]*$/m.exec(promptSection);
  if (!fence) throw new Stop(`${name} has no fenced prompt block under "## Prompt".`);
  const prompt = fence[1];

  // Variants: "- **T1b:** replace ... " bullets under "### Variants".
  const variants = {};
  const variantsAt = /^### Variants[ \t]*$/m.exec(promptSection);
  if (variantsAt) {
    const body = promptSection.slice(variantsAt.index + variantsAt[0].length).split(/^#{1,3} /m)[0];
    for (const line of body.split('\n')) {
      const bullet = /^- \*\*([A-Za-z0-9]+?)([a-z]):\*\*\s*(.+)$/.exec(line.trim());
      if (bullet) variants[bullet[2]] = { id: bullet[1] + bullet[2], text: bullet[3].trim() };
    }
  }

  const rubricBody = section(text, 'Rubric');
  if (rubricBody === null) throw new Stop(`${name} has no "## Rubric" section.`);
  const rubric = `## Rubric\n${rubricBody}`.trimEnd() + '\n';

  const snapshot = /\*\*Snapshot:\*\*\s*`([^`]+)`/.exec(text);
  const { excerpt, states } = captureExcerpt(rubric, name);
  return { prompt, variants, rubric, captureExcerpt: excerpt, states, snapshotTag: snapshot?.[1] ?? null };
}

/**
 * From the rubric: the Setup paragraph(s), the state table and any notes
 * directly under it, stopping before the checks and scored items.
 */
function captureExcerpt(rubric, name) {
  const lines = rubric.split('\n');
  const start = lines.findIndex((l) => l.startsWith('**Setup.**'));
  if (start < 0) throw new Stop(`${name}: the rubric has no "**Setup.**" paragraph.`);
  const tableStart = lines.findIndex((l, i) => i > start && l.trim().startsWith('|'));
  if (tableStart < 0) throw new Stop(`${name}: the rubric has no state table after Setup.`);
  let tableEnd = tableStart;
  while (tableEnd + 1 < lines.length && lines[tableEnd + 1].trim().startsWith('|')) tableEnd += 1;
  let end = tableEnd + 1;
  while (end < lines.length && !lines[end].startsWith('**') && !lines[end].startsWith('#')) end += 1;

  const states = [];
  for (const row of lines.slice(tableStart + 2, tableEnd + 1)) {
    const cells = row.split('|').map((c) => c.trim());
    const id = cells[1];
    if (!id || !/^[A-Za-z]+\d+$/.test(id)) continue;
    const only = /^\*?(T[A-Za-z0-9]+?)([a-z]) only/i.exec(cells[2] ?? '');
    states.push({ id, onlyVariant: only ? only[2].toLowerCase() : null });
  }
  if (!states.length) throw new Stop(`${name}: couldn't read any state ids from the state table.`);
  return { excerpt: lines.slice(start, end).join('\n').trim(), states };
}

const QUOTED = String.raw`\*["“](.+?)["”]\*`;
const AS_WRITTEN = /^the prompt as written\b/i;
const REPLACE = new RegExp(`^replace ${QUOTED} with ${QUOTED}`, 'i');
const ADD_FACT = new RegExp(`^add this fact: ${QUOTED}`, 'i');
const FACTS_HEADING = /^(?:ADDITIONAL INFORMATION|Facts):?$/i;

/**
 * Applies a variant to the prompt exactly as its bullet describes. It knows the
 * three forms the task files use. Anything else stops, rather than guessing.
 */
export function applyVariant(prompt, variant) {
  const text = variant.text;
  if (AS_WRITTEN.test(text)) return { prompt, how: 'the prompt as written' };

  const replace = REPLACE.exec(text);
  if (replace) {
    const [, from, to] = replace;
    const count = prompt.split(from).length - 1;
    if (count !== 1) {
      throw new Stop(
        `Variant ${variant.id} replaces a sentence that appears ${count} times in the prompt (it has to appear exactly once):\n  "${from}"`,
      );
    }
    return { prompt: prompt.replace(from, () => to), how: `replaced "${from}" with "${to}"` };
  }

  const add = ADD_FACT.exec(text);
  if (add) {
    // The facts are the bullet list under "ADDITIONAL INFORMATION" (or "Facts:").
    const lines = prompt.split('\n');
    const headingAt = lines.findIndex((l) => FACTS_HEADING.test(l.trim()));
    if (headingAt < 0) {
      throw new Stop(
        `Variant ${variant.id} adds a fact, but the prompt has no "ADDITIONAL INFORMATION" or "Facts:" list to add it to.\n` +
          'Write the full prompt for this variant to a file and pass it with --prompt-file <path>.',
      );
    }
    let first = headingAt + 1;
    while (first < lines.length && lines[first].trim() === '') first += 1;
    let last = first - 1;
    while (last + 1 < lines.length && lines[last + 1].startsWith('- ')) last += 1;
    if (last < first) throw new Stop(`Variant ${variant.id} adds a fact, but there's no bullet list under "${lines[headingAt].trim()}".`);
    lines.splice(last + 1, 0, `- ${add[1]}`);
    return {
      prompt: lines.join('\n'),
      how: `added the fact "${add[1]}" at the end of the "${lines[headingAt].trim()}" list`,
    };
  }

  throw new Stop(
    `Variant ${variant.id} is described in a form this harness can't apply mechanically:\n  ${text}\n` +
      'Write the full prompt for this variant to a file, exactly as the description says, and pass it with --prompt-file <path>.',
  );
}

/** The state ids that apply to this variant. */
export function statesFor(states, variant) {
  return states.filter((s) => !s.onlyVariant || s.onlyVariant === variant).map((s) => s.id);
}
