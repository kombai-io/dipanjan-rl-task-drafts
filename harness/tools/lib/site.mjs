// Everything done to a run's site/ folder: clone, dependencies, stopping what
// the task-runner left running, the build, and the preview server.
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { Stop, sh, git, mustGit, tail } from './util.mjs';

/** The commit a tag points at in the source repo, or null. */
export function tagCommit(sourceRepo, tag) {
  if (!fs.existsSync(path.join(sourceRepo, '.git'))) {
    throw new Stop(`The source repo isn't a git repo: ${sourceRepo}`);
  }
  const result = git(sourceRepo, 'rev-parse', '-q', '--verify', `refs/tags/${tag}^{commit}`);
  return result.ok ? result.stdout.trim() : null;
}

/**
 * Clone the tag into site/, cut the link back to the source, and leave the
 * clone looking like an ordinary repo: on a branch, with no tag names that
 * say what it is for.
 */
export function cloneSite({ sourceRepo, tag, site, history, neutralRefs }) {
  const args = ['clone', '--quiet', '--no-local', '--branch', tag];
  // Without history the clone holds only the tagged commit, so later commits
  // (which may hold what a task asks for) aren't in it to be found.
  if (history === 'none') args.push('--depth', '1');
  args.push(sourceRepo, site);
  const cloned = sh('git', args, { timeoutSec: 300 });
  if (!cloned.ok) throw new Error(`git clone failed:\n${cloned.out.trim()}`);
  mustGit(site, 'remote', 'remove', 'origin');
  const commit = mustGit(site, 'rev-parse', 'HEAD');

  if (neutralRefs) {
    mustGit(site, 'checkout', '--quiet', '-B', 'main');
    for (const name of mustGit(site, 'tag', '--list').split('\n').filter(Boolean)) {
      mustGit(site, 'tag', '--delete', name);
    }
    // Drop anything the removed refs kept alive.
    git(site, 'reflog', 'expire', '--expire=now', '--all');
    git(site, 'gc', '--quiet', '--prune=now');
  }
  return commit;
}

/** Copy the source repo's node_modules when the lockfiles match; otherwise npm ci. */
export function installDeps({ sourceRepo, site }) {
  const ours = path.join(site, 'package-lock.json');
  const theirs = path.join(sourceRepo, 'package-lock.json');
  const sourceModules = path.join(sourceRepo, 'node_modules');
  const same =
    fs.existsSync(ours) && fs.existsSync(theirs) && fs.existsSync(sourceModules) &&
    fs.readFileSync(ours).equals(fs.readFileSync(theirs));
  if (same) {
    const copied = sh('cp', ['-Rc', sourceModules, path.join(site, 'node_modules')], { timeoutSec: 300 });
    if (copied.ok) {
      // Tool caches carry the source repo's absolute paths.
      for (const cache of ['.vite', '.astro', '.cache']) {
        fs.rmSync(path.join(site, 'node_modules', cache), { recursive: true, force: true });
      }
      return 'copied from the source repo (lockfiles match)';
    }
    fs.rmSync(path.join(site, 'node_modules'), { recursive: true, force: true });
  }
  const installed = sh('npm', ['ci', '--no-audit', '--no-fund'], { cwd: site, timeoutSec: 600 });
  if (!installed.ok) throw new Error(`npm ci failed in ${site}:\n${tail(installed.out)}`);
  return same ? 'npm ci (the copy failed)' : 'npm ci (lockfiles differ)';
}

/** Stop dev and preview servers left in the site, however they were started. */
export function stopServers(site) {
  const stopped = [];
  for (const kind of ['dev', 'preview']) {
    const result = sh('npx', ['--no-install', 'astro', kind, 'stop'], { cwd: site, timeoutSec: 60 });
    if (/Stopped/i.test(result.out)) stopped.push(`astro ${kind}`);
  }
  // Anything else still running from inside the folder (npm run dev &, nohup ...).
  const real = fs.realpathSync(site);
  const listing = sh('lsof', ['-a', '-d', 'cwd', '-Fpn'], { timeoutSec: 60 });
  let pid = null;
  for (const line of listing.stdout.split('\n')) {
    if (line.startsWith('p')) pid = Number(line.slice(1));
    else if (line.startsWith('n') && pid && pid !== process.pid) {
      const cwd = line.slice(1);
      if (cwd === real || cwd.startsWith(real + path.sep)) {
        try {
          process.kill(pid, 'SIGTERM');
          stopped.push(`pid ${pid}`);
        } catch {
          // already gone
        }
      }
    }
  }
  return stopped;
}

/** What the run changed, as a patch against the commit it started from. */
export function changesPatch(site, commit) {
  mustGit(site, 'add', '-A');
  const diff = git(site, 'diff', '--cached', commit);
  if (!diff.ok) throw new Error(`git diff failed in ${site}:\n${diff.out.trim()}`);
  const names = mustGit(site, 'diff', '--cached', '--name-only', commit).split('\n').filter(Boolean);
  return { patch: diff.stdout, files: names };
}

export function buildSite(site, timeoutSec) {
  const started = Date.now();
  const result = sh('npm', ['run', 'build'], { cwd: site, timeoutSec });
  return { ok: result.ok, seconds: Math.round((Date.now() - started) / 100) / 10, log: result.out };
}

/** True if something is already listening on this port (on either loopback address). */
export async function portInUse(port) {
  const tryHost = (host) =>
    new Promise((resolve) => {
      const socket = net.connect({ host, port });
      const finish = (answer) => {
        socket.destroy();
        resolve(answer);
      };
      socket.setTimeout(400, () => finish(false));
      socket.once('connect', () => finish(true));
      socket.once('error', () => finish(false));
    });
  return (await tryHost('127.0.0.1')) || (await tryHost('::1'));
}

function freePort(host) {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, host, () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

/** Serve the build with `npm run preview` on a free port; returns its URL. */
export async function startPreview(site, host) {
  const port = await freePort(host);
  const started = sh('npm', ['run', 'preview', '--', '--background', '--port', String(port), '--host', host], {
    cwd: site,
    timeoutSec: 120,
  });
  let info = null;
  try {
    info = JSON.parse(fs.readFileSync(path.join(site, '.astro', 'preview.json'), 'utf8'));
  } catch {
    // fall through to the check below
  }
  const base = (info?.url ?? `http://${host}:${port}`).replace(/\/$/, '');
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(`${base}/`);
      if (response.ok) return { url: base, pid: info?.pid ?? null };
    } catch {
      // not up yet
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`The preview server didn't come up at ${base}:\n${tail(started.out)}`);
}

export function stopPreview(site, pid) {
  if (!fs.existsSync(site)) return;
  sh('npx', ['--no-install', 'astro', 'preview', 'stop'], { cwd: site, timeoutSec: 60 });
  if (pid) {
    try {
      process.kill(pid, 'SIGTERM');
    } catch {
      // already gone
    }
  }
}
