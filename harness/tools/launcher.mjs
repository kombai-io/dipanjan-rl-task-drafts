#!/usr/bin/env node
// Makes the launcher: the folder a pilot session is opened in (lib/launcher.mjs says why).
//
//   node tools/launcher.mjs            make it again where it is (or at ~/_code/workspace, the first time)
//   node tools/launcher.mjs <folder>   make it at <folder> and record that
//   node tools/launcher.mjs --check    say whether it matches the harness (exit 1 if not)
//
// Run it again after any change to .claude/ (agents, commands, settings): the preflight refuses a
// stale launcher. It never writes into a folder that holds files it didn't make.
import { Stop } from './lib/util.mjs';
import { DEFAULT_LAUNCHER, launcherPath, makeLauncher, launcherStatus, projectSlug } from './lib/launcher.mjs';

try {
  const args = process.argv.slice(2);
  if (args.includes('--check')) {
    const status = launcherStatus();
    console.log(status.ok ? `launcher: up to date at ${status.path}` : `launcher: ${status.path ? `${status.path}: ` : ''}${status.problems.join('; ')}`);
    process.exit(status.ok ? 0 : 1);
  }
  const folder = args[0] ?? launcherPath() ?? DEFAULT_LAUNCHER;
  const made = makeLauncher(folder);
  console.log(`launcher: made at ${made.folder} (${made.files.length} files)`);
  console.log(`  open Claude Code there for pilot runs; its scratchpads will be named ${projectSlug(made.folder)}`);
} catch (error) {
  if (error instanceof Stop) {
    console.error(`STOP  ${error.message}`);
    process.exit(1);
  }
  throw error;
}
