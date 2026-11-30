// Committing a run when other sessions are committing theirs to the same repo.
//
// Only the given paths are added and committed (`git add -- <paths>`,
// `git commit -- <paths>`), so nothing another session has staged is swept in.
// Git allows one writer at a time and says so by failing on .git/index.lock or
// on the branch ref; those failures are waited out and retried.
import fs from 'node:fs';
import path from 'node:path';
import { sh } from './util.mjs';

const BUSY = /index\.lock|Unable to create '.*\.lock'|cannot lock ref|but expected|Another git process/i;
const NOTHING = /nothing (added )?to commit|no changes added to commit/i;

const pause = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function gitWhenFree(repo, args, { attempts, waitMs }) {
  const lock = path.join(repo, '.git', 'index.lock');
  let result;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    // Another git process is at work: wait for it rather than run into it.
    for (let waited = 0; fs.existsSync(lock) && waited < 20; waited += 1) pause(waitMs);
    result = sh('git', args, { cwd: repo });
    if (result.ok || !BUSY.test(result.out)) return result;
    pause(waitMs + Math.floor(Math.random() * waitMs));
  }
  return result;
}

/**
 * Adds and commits exactly these paths. Returns the short hash of the commit,
 * or null when there was nothing to commit.
 */
export function commitPaths(repo, message, paths, { attempts = 60, waitMs = 250 } = {}) {
  const relative = paths.map((p) => path.relative(repo, path.resolve(repo, p)));
  const added = gitWhenFree(repo, ['add', '--', ...relative], { attempts, waitMs });
  if (!added.ok) throw new Error(`git add failed:\n${added.out.trim()}`);
  const committed = gitWhenFree(repo, ['commit', '--quiet', '-m', message, '--', ...relative], { attempts, waitMs });
  if (!committed.ok) {
    if (NOTHING.test(committed.out)) return null;
    throw new Error(`git commit failed:\n${committed.out.trim()}`);
  }
  // Not HEAD: by now another session may have committed on top.
  const log = sh('git', ['log', '-1', '--format=%h', '--', ...relative], { cwd: repo });
  return log.stdout.trim() || null;
}
