import { spawn } from 'node:child_process';

const command = process.argv[2] ?? 'dev';
if (!['dev', 'start'].includes(command)) throw new Error('Unknown service command: ' + command);
process.env.SHOP_SYSTEM_MAX_PER_MINUTE ??= '10000';
const services = ['shop-system', 'messaging', 'server', 'web', 'desk', 'office'];
const active = new Set();
let stopping = false;
function stop(code) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of active) {
    try {
      process.kill(-child.pid, 'SIGTERM');
    } catch (error) {
      if (error.code !== 'ESRCH') throw error;
    }
  }
}
for (const name of services) {
  const child = spawn(
    process.execPath,
    [process.env.npm_execpath, 'run', command, '-w', '@st/' + name],
    {
      stdio: 'inherit',
      detached: true,
    },
  );
  active.add(child);
  child.once('error', (error) => {
    console.error(error);
    stop(1);
  });
  child.once('exit', (code, signal) => {
    active.delete(child);
    if (!stopping) stop(code || (signal ? 1 : 0));
  });
}
process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));
