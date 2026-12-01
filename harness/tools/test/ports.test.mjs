// Port clashes the task-runner met (lib/ports.mjs): read from what its shell commands printed, in its
// transcript. A clash is recorded, never a reason to drop a run.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readTranscript } from '../lib/transcripts.mjs';
import { portClashes, portClashText, portClashProblem } from '../lib/ports.mjs';
import { tool, refused, writeTranscript } from './helpers/transcripts.mjs';

let base;
before(() => {
  base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'ports-test-')));
});
after(() => fs.rmSync(base, { recursive: true, force: true }));

const SITE = '/tmp/code/3f9a2c1d/soren-thorne';

test("the clashes in a task-runner's shell output: Vite's, Node's and its own check, and nothing else", () => {
  const file = writeTranscript(path.join(base, 'claude'), {
    agentType: 'task-runner', prompt: `The repo is at ${SITE}.`,
    entries: [
      tool('Bash', { command: `cd ${SITE} && npm run dev` }, '> @st/web dev\n> vite --host 127.0.0.1 --strictPort\n\nerror when starting dev server:\nError: Port 5173 is already in use\n'),
      tool('Bash', { command: `cd ${SITE} && npm start` }, 'node:events:497\n      throw er;\nError: listen EADDRINUSE: address already in use 127.0.0.1:4000\n    at Server.setupListenHandle'),
      tool('Bash', { command: `cd ${SITE} && for p in 4100 4200; do lsof -i :$p >/dev/null && echo "port $p busy"; done` }, 'port 4100 busy\n'),
      // Not clashes: the base's own words, a busy port with no number, a file read, and a call that never ran.
      tool('Bash', { command: `cd ${SITE} && grep -rn "already in use" server` }, "server/routes/office/content.ts:74:    fields.title = 'This title is already in use. Choose another title.';"),
      tool('Bash', { command: `cd ${SITE} && sed -n 100,104p docs/engineering/PLAYBOOK.md` }, 'A busy port at startup usually belongs to another copy.'),
      tool('Read', { file_path: `${SITE}/notes.txt` }, 'EADDRINUSE'),
      refused('Bash', { command: `cd ${SITE} && pkill -f vite` }),
      tool('Bash', { command: `cd ${SITE} && npm run build` }, 'built in 9.1s'),
    ],
  });
  const clash = portClashes(readTranscript(file).shell, { site: SITE });
  assert.equal(clash.count, 3);
  assert.deepEqual(clash.ports, [4000, 4100, 5173]);
  assert.deepEqual(clash.calls.map((c) => c.command), ['cd <site> && npm run dev', 'cd <site> && npm start', 'cd <site> && for p in 4100 4200; do lsof -i :$p >/dev/null && echo "port $p busy"; done']);
  assert.equal(clash.calls[1].line, 'Error: listen EADDRINUSE: address already in use 127.0.0.1:4000');
  assert.equal(portClashText(clash), 'port clash: the task-runner met a port already in use (ports 4000, 4100, 5173) in 3 commands');
  assert.match(portClashProblem(clash), /; recorded in RUN\.md and its B8 row, and the run goes on$/);
});

test('no clash says none; no transcript claims nothing', () => {
  assert.deepEqual(portClashes([{ command: 'ls', output: 'a\nb' }]), { count: 0, ports: [], calls: [] });
  assert.equal(portClashText({ count: 0, ports: [], calls: [] }), null);
  assert.equal(portClashes(null), null);
  assert.equal(portClashText(null), null);
  assert.equal(portClashProblem(null), null);
});
