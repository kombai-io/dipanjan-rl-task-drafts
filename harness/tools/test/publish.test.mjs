// What scrubText rewrites before a record is published: local paths, as before, and this
// machine's user name where it stands on its own. The names here are made up, or read at run time;
// the real one is never written into a file, since this repo is public.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { scrubText, localUsers } from '../lib/publish.mjs';

const NAME = 'quillonmarr';
// An absolute path from its parts, so the public scan doesn't read this file as holding a local path.
const abs = (...parts) => `/${parts.join('/')}`;

test("the user name in ls -l output's owner column becomes user", () => {
  const ls = [
    'total 552',
    `drwxr-xr-x@  25 ${NAME}  wheel     800 Nov 30 07:30 .`,
    `-rw-r--r--@   1 ${NAME}  staff   10369 Nov 30 07:30 README.md`,
    `-rw-r--r--@ 1 ${NAME}  wheel  392162 Nov 30 07:30 greenpoint.jpg`,
  ].join('\n');
  const out = scrubText(ls, { users: [NAME] });
  assert.equal(out, ls.split(NAME).join('user'));
  // The same, inside a JSON string as a trajectory holds it.
  const json = JSON.stringify({ content: ls });
  assert.equal(scrubText(json, { users: [NAME] }), JSON.stringify({ content: ls.split(NAME).join('user') }));
});

test("the user name inside a Claude Code project folder's slug becomes user", () => {
  const notice = `Output too large (31.7KB). Full output saved to: ~/.claude/projects/-Users-${NAME}--code-workspace/f6b6e70c/tool-results/b1.txt`;
  assert.equal(
    scrubText(notice, { users: [NAME] }),
    'Output too large (31.7KB). Full output saved to: ~/.claude/projects/-Users-user--code-workspace/f6b6e70c/tool-results/b1.txt',
  );
  assert.equal(scrubText(`-home-${NAME}-src`, { users: [NAME] }), '-home-user-src');
  assert.equal(scrubText(`-Users-${NAME}`, { users: [NAME] }), '-Users-user');
});

test('a name inside a longer word or a hyphenated name is left alone', () => {
  for (const kept of [`${NAME}x`, `x${NAME}`, `${NAME}_2`, `${NAME}-shop`, `big-${NAME}`, `-Users-${NAME}x-`]) {
    assert.equal(scrubText(kept, { users: [NAME] }), kept, kept);
  }
  // A regex character in a name is matched as itself.
  assert.equal(scrubText('jo.ann joxann', { users: ['jo.ann'] }), 'user joxann');
});

test('every name given is rewritten, the longest first', () => {
  assert.equal(scrubText(`${NAME} qm ${NAME}-x qm`, { users: ['qm', NAME] }), 'user user quillonmarr-x user');
  assert.equal(scrubText(`-Users-qm-- and ${NAME}`, { users: ['qm', NAME] }), '-Users-user-- and user');
});

test('the path rewrites are unchanged, and run before the name', () => {
  const home = os.homedir();
  assert.equal(scrubText(`${home}/notes/a.md`, { users: [] }), '~/notes/a.md');
  assert.equal(scrubText(`/Users/${NAME}/x and /home/${NAME}/y`, { users: [NAME] }), '~/x and ~/y');
  assert.equal(scrubText(`${abs('private', 'tmp', 'claude-501', '-Users-x--code', 'scratchpad', 'a.txt')} done`, { users: [] }), '<tmp> done');
  assert.equal(scrubText(abs('var', 'folders', 'ab', 'cd', 'T', 'x.json'), { users: [] }), '<tmp>');
  assert.equal(scrubText(`cd /Users/${NAME}/w && ls -l: ${NAME} wheel`, { users: [NAME] }), 'cd ~/w && ls -l: user wheel');
});

test("by default, this machine's own names, read at run time", () => {
  const names = localUsers();
  const expected = new Set([os.userInfo().username, path.basename(os.homedir())].filter((n) => n && n !== 'user'));
  assert.deepEqual(new Set(names), expected);
  for (const name of names) {
    const out = scrubText(`drwxr-xr-x@ 25 ${name}  wheel 800 Nov 30 07:30 .\n~/.claude/projects/-Users-${name}--code-workspace/s/tool-results/a.txt`);
    assert.ok(!out.includes(name), 'the name is gone');
    assert.match(out, /^drwxr-xr-x@ 25 user {2}wheel 800 Nov 30 07:30 \.$/m);
    assert.match(out, /-Users-user--code-workspace\//);
  }
});
