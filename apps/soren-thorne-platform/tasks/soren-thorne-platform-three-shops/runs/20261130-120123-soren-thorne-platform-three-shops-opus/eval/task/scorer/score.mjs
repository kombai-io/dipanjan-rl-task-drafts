#!/usr/bin/env node
/* Scores a judged run of the three-shops task and writes score.json. The judge's per-item answers go in;
   every number is worked out here.

     node score.mjs --rubric <tests/rubric.json> --judging <judging folder> [options]

   --rubric <file>    the task's rubric.json. scoring.md and judge_schemas.json are read from the
                      same folder unless --scoring or --schemas says otherwise
   --judging <dir>    the run's saved judge calls, one folder per call (see src/grade.mjs)
   --diff <file>      the diff guard's result ({ fired: {…} }), or the harness's v3.json (its `diff`)
   --broken <file>    the views the agent broke ({ V14: "reason" }), or v3.json (its `broken`)
   --functional <file> the functional layer's results (the harness's functional.json)
   --restore <file>   the restore flag ({ touched }), or v3.json (its `restore`)
   --checks <file>    the repo's checks ({ ran, checks: [{ id, ok, summary }] }), or v3.json (its `checks`)
   --out <file>       where to write score.json (default: print it)
   --max-asks <n>     asks before an invalid answer means rerunning the judge (default 3)
   --check-rubric     only check that the rubric adds up, and say so

   Exit codes:
     0  scored: score.json holds a total that counts
     2  the rubric doesn't add up: nothing is scored
     3  not scored yet: an item has no valid answer, a critical re-ask is owed, or a capture
        needs redoing (cannot_verify). score.json says which and what to do; its total is null
        (a red-line run is the exception: it scores 0 whatever is open, exit 0)
     1  anything else (a file missing, bad arguments) */

import fs from 'node:fs';
import path from 'node:path';
import { loadTests, readJudging, grade, RubricError } from './src/grade.mjs';
import { headline } from './src/total.mjs';

function args(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--check-rubric') out.checkRubric = true;
    else if (a.startsWith('--')) out[a.slice(2)] = argv[(i += 1)];
    else throw new Error(`unexpected argument: ${a}`);
  }
  return out;
}

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

function main() {
  const opt = args(process.argv.slice(2));
  if (!opt.rubric) throw new Error('--rubric is required (the task\'s tests/rubric.json)');
  const { rubric, schemas, warnings, files } = loadTests(path.dirname(opt.rubric), { rubricPath: opt.rubric, scoringPath: opt.scoring, schemasPath: opt.schemas });
  for (const w of warnings) console.error(`warning: ${w}`);
  if (opt.checkRubric) {
    console.log(`The rubric adds up: ${rubric.checks.length} checks, ${rubric.guards.length} guards, ${rubric.gates.length} gates, ${Object.keys(rubric.clusters).length} clusters, ${rubric.pointsPossible} points, ${rubric.groups.length} groups.`);
    const asked = [rubric.reask.checks.length ? `${rubric.reask.checks.join(', ')} when not_met` : '', rubric.reask.guards.length ? `${rubric.reask.guards.join(', ')} when they fire` : ''].filter(Boolean).join('; ') || 'nothing';
    const strict = [...rubric.critical.map((id) => `${id} met`), ...rubric.criticalGuards.map((id) => `${id} doesn't fire`)].join(', ') || 'nothing critical';
    console.log(`Answer rules: ${rubric.rules.picEvidence ? 'picture guards cite pictures' : 'as before revision 9'} (from ${rubric.rules.from}). Asked again: ${asked} (from ${rubric.reask.from}). Strict pass: ${strict}.`);
    return 0;
  }
  if (!opt.judging) throw new Error('--judging is required (the run\'s saved judge calls)');
  const diffFile = opt.diff ? readJson(opt.diff) : null;
  const brokenFile = opt.broken ? readJson(opt.broken) : null;
  const diff = diffFile ? (diffFile.diff ?? diffFile) : { fired: {} };
  const broken = brokenFile ? (brokenFile.broken ?? (brokenFile.diff ? {} : brokenFile)) : {};
  const calls = readJudging(opt.judging);
  const pick = (file, key) => (file ? (readJson(file)[key] ?? readJson(file)) : null);
  const functional = opt.functional ? pick(opt.functional, 'functional') : null;
  const restore = opt.restore ? pick(opt.restore, 'restore') : null;
  const checks = opt.checks ? pick(opt.checks, 'checks') : null;
  const result = grade({ rubric, schemas, calls, diff, broken, maxAsks: Number(opt['max-asks'] ?? 3), functional, restore, checks });
  const score = {
    ...result.score,
    scorer: { rubric_sha256: rubric.sha256, rubric: files.rubric, judging: opt.judging, calls: result.checked },
  };
  const text = `${JSON.stringify(score, null, 2)}\n`;
  if (opt.out) fs.writeFileSync(opt.out, text);
  else process.stdout.write(text);
  console.error(headline(score));
  if (typeof score.provisional_total === 'number') console.error(`  provisional, not a score: ${score.provisional_total}% (the open items counted as 0)`);
  for (const m of score.missing) console.error(`  open     ${m.id}${m.call ? ` (${m.call})` : ''}: ${m.problems.slice(0, 2).join('; ')} → ${m.action}`);
  for (const note of score.notes) console.error(`  note     ${note}`);
  return score.valid ? 0 : 3;
}

try {
  process.exitCode = main();
} catch (err) {
  console.error(err instanceof RubricError ? err.message : `error: ${err.message}`);
  process.exitCode = err instanceof RubricError ? 2 : 1;
}
