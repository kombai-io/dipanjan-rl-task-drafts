// Claiming names when several sessions work in this folder at once.
//
// A name is claimed by creating its folder with a plain mkdir, which either
// creates it or fails because it exists. There is no moment in between, so two
// sessions can never both believe a name is theirs.
import fs from 'node:fs';
import path from 'node:path';

/** True if this call created the folder; false if it was already there. */
export function claimDir(dir) {
  try {
    fs.mkdirSync(dir);
    return true;
  } catch (error) {
    if (error.code === 'EEXIST') return false;
    throw error;
  }
}

/**
 * Claims a group of n runs and creates their run folders.
 *
 * One run is named after the group (`<base>`); several are `<base>-1` … `<base>-n`.
 * If the group name or any of those run folders is taken, the next name is
 * tried: `<base>-2`, `<base>-3`, and so on.
 */
export function claimRuns({ runsDir, groupsDir, base, n }) {
  fs.mkdirSync(runsDir, { recursive: true });
  fs.mkdirSync(groupsDir, { recursive: true });
  for (let attempt = 1; attempt <= 500; attempt += 1) {
    const group = attempt === 1 ? base : `${base}-${attempt}`;
    if (!claimDir(path.join(groupsDir, group))) continue;
    const runs = n > 1 ? Array.from({ length: n }, (_, i) => `${group}-${i + 1}`) : [group];
    const made = [];
    let free = !fs.existsSync(path.join(runsDir, `${group}-SUMMARY.md`));
    for (const run of free ? runs : []) {
      if (claimDir(path.join(runsDir, run))) made.push(run);
      else {
        free = false;
        break;
      }
    }
    if (free) return { group, runs };
    // Someone else holds one of the run folders: give back what was taken and move on.
    for (const run of made) fs.rmdirSync(path.join(runsDir, run));
    fs.rmdirSync(path.join(groupsDir, group));
  }
  throw new Error(`Couldn't claim a run name starting with ${base}.`);
}
