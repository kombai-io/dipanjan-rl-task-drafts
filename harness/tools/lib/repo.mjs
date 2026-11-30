// The repo the harness lives in (util.mjs REPO): the apps, their frozen bases and their tasks are
// folders in it, and a run reads them from committed state.
//
//   resolveCommit(ref)            the commit a tag, branch or hash names, or null
//   baseAt(ref, basePath)         where an app's base is at that commit: { commit, path, tree }
//   dirtyPaths(paths)             what `git status` shows for these paths (uncommitted or untracked)
//   exportTree(commit, rel, dest) the committed folder, written out (git archive), binary-safe
//   agentFiles(names)             CLAUDE.md, AGENTS.md and .claude/ among a list of paths
//   repoRel(abs)                  a path as the repo sees it
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { REPO, git, Stop } from './util.mjs';

export const repoRel = (abs) => path.relative(REPO, path.resolve(abs)).split(path.sep).join('/') || '.';

/** True when the path is the repo or lies inside it. */
export const inRepo = (abs) => {
  const rel = path.relative(REPO, path.resolve(abs));
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
};

/** The full hash of the commit a ref names (a tag, a branch, a hash), or null. */
export function resolveCommit(ref, repo = REPO) {
  if (typeof ref !== 'string' || !ref) return null;
  const result = git(repo, 'rev-parse', '-q', '--verify', `${ref}^{commit}`);
  return result.ok ? result.stdout.trim() : null;
}

/** The repo's HEAD commit, and its short form. */
export function head(repo = REPO) {
  const full = resolveCommit('HEAD', repo);
  return { commit: full, short: full ? full.slice(0, 7) : null };
}

/** The tree id of a folder at a commit, or null. */
export function treeAt(commit, rel, repo = REPO) {
  const spec = `${commit}:${rel.replace(/\/+$/, '')}`;
  if (git(repo, 'cat-file', '-t', spec).stdout.trim() !== 'tree') return null;
  const result = git(repo, 'rev-parse', '-q', '--verify', spec);
  return result.ok ? result.stdout.trim() : null;
}

/**
 * Where an app's base is at a commit. The base is where harness.json says (`basePath`, as the repo
 * has it now); a commit from before the app last moved has it elsewhere, so the base is then looked
 * for by its last two folder names (`<app>/base`). Exactly one match counts; none, or two, stops.
 * Returns { commit, path, tree, moved }.
 */
export function baseAt(ref, basePath, repo = REPO) {
  const commit = resolveCommit(ref, repo);
  if (!commit) throw new Stop(`This repo has no "${ref}" (a tag, branch or commit), which the task's base is pinned to. Nothing was started.`);
  const wanted = basePath.replace(/\/+$/, '');
  const tree = treeAt(commit, wanted, repo);
  if (tree) return { commit, path: wanted, tree, moved: false };
  const tailOf = wanted.split('/').slice(-2).join('/');
  const listing = git(repo, 'ls-tree', '-r', '-d', '--name-only', commit);
  const found = listing.ok ? listing.stdout.split('\n').filter((p) => p === tailOf || p.endsWith(`/${tailOf}`)) : [];
  if (found.length !== 1) {
    throw new Stop(`"${ref}" (${commit.slice(0, 7)}) has ${found.length ? `${found.length} folders named ${tailOf} (${found.join(', ')})` : `no ${wanted}, and no folder named ${tailOf}`}, so its base can't be found. Nothing was started.`);
  }
  return { commit, path: found[0], tree: treeAt(commit, found[0], repo), moved: true };
}

/** Every file under a folder at a commit, relative to the folder. */
export function listTree(commit, rel, repo = REPO) {
  const result = git(repo, 'ls-tree', '-r', '--name-only', `${commit}:${rel.replace(/\/+$/, '')}`);
  if (!result.ok) throw new Error(`git ls-tree ${commit}:${rel} failed:\n${result.out.trim()}`);
  return result.stdout.split('\n').filter(Boolean);
}

/**
 * What `git status` shows for these paths: modified, staged, deleted or untracked files, one
 * porcelain line each (`?? apps/x/tasks/y/task/new.md`). Ignored files don't count. Paths outside
 * the repo are left out.
 */
export function dirtyPaths(paths, repo = REPO) {
  const inside = paths.filter((p) => p && inRepo(p)).map((p) => path.relative(repo, path.resolve(p)) || '.');
  if (!inside.length) return [];
  const result = git(repo, 'status', '--porcelain', '--untracked-files=all', '--', ...inside);
  if (!result.ok) throw new Error(`git status failed:\n${result.out.trim()}`);
  return result.stdout.split('\n').filter(Boolean);
}

/** Write a committed folder out (git archive of commit:rel) into dest, which is created. Binary-safe. */
export function exportTree(commit, rel, dest, repo = REPO) {
  fs.mkdirSync(dest, { recursive: true });
  const archive = spawnSync('git', ['archive', '--format=tar', `${commit}:${rel.replace(/\/+$/, '')}`], {
    cwd: repo, maxBuffer: 1024 * 1024 * 1024,
  });
  if (archive.status !== 0) throw new Error(`git archive ${commit}:${rel} failed:\n${String(archive.stderr)}`);
  const untar = spawnSync('tar', ['-x', '-f', '-', '-C', dest], { input: archive.stdout, maxBuffer: 64 * 1024 * 1024 });
  if (untar.status !== 0) throw new Error(`tar -x into ${dest} failed:\n${String(untar.stderr)}`);
  return dest;
}

/** One committed file's bytes, or null. */
export function showFile(commit, rel, repo = REPO) {
  const result = spawnSync('git', ['show', `${commit}:${rel}`], { cwd: repo, maxBuffer: 256 * 1024 * 1024 });
  return result.status === 0 ? result.stdout : null;
}

const AGENT_FILE = /^(claude|agents|claude\.local)\.md$/i;

/**
 * The paths among these that would tell an agent how to behave: a CLAUDE.md, CLAUDE.local.md or
 * AGENTS.md anywhere, in any case, or anything inside a .claude folder.
 */
export function agentFiles(names) {
  return names.filter((name) => {
    const parts = name.split(/[\\/]/);
    return AGENT_FILE.test(parts.at(-1)) || parts.slice(0, -1).includes('.claude');
  });
}

/** agentFiles() over a folder on disk, leaving out node_modules and .git. */
export function agentFilesIn(dir) {
  const out = [];
  const walk = (rel) => {
    let entries;
    try {
      entries = fs.readdirSync(path.join(dir, rel), { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      const child = rel ? `${rel}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        if (entry.name === '.claude') out.push(`${child}/`);
        else walk(child);
      } else if (AGENT_FILE.test(entry.name)) out.push(child);
    }
  };
  walk('');
  return out;
}

/** The newest tag of the form `<task>/r<N>` whose task folder is the same tree as at `commit`, or null. */
export function taskRevision(taskName, rel, commit, repo = REPO) {
  const tree = treeAt(commit, rel, repo);
  if (!tree) return null;
  const tags = git(repo, 'tag', '--list', `${taskName}/r*`).stdout.split('\n').filter((t) => /\/r\d+$/.test(t));
  tags.sort((a, b) => Number(b.split('/r').at(-1)) - Number(a.split('/r').at(-1)));
  return tags.find((tag) => {
    const at = resolveCommit(tag, repo);
    return at && treeAt(at, rel, repo) === tree;
  }) ?? null;
}
