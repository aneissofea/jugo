/**
 * List every Node dev server listening on this machine, with the project
 * directory it belongs to — so you can see which port runs which project
 * and kill stragglers (e.g. servers left behind by AI agents or old
 * terminal sessions).
 *
 * Usage: npm run dev:who        (works from any project that has it)
 * Kill one: kill <PID>
 */
import {execSync} from 'node:child_process';

const sh = (cmd) => {
  try {
    return execSync(cmd, {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']});
  } catch {
    return '';
  }
};

// All listening TCP sockets owned by node processes: "pid port"
const listeners = new Map(); // pid -> Set(ports)
for (const line of sh('lsof -nP -iTCP -sTCP:LISTEN').split('\n')) {
  const cols = line.trim().split(/\s+/);
  if (cols.length < 9 || !/^node/i.test(cols[0])) continue;
  const pid = cols[1];
  const port = cols[8].match(/:(\d+)$/)?.[1];
  if (!port) continue;
  if (!listeners.has(pid)) listeners.set(pid, new Set());
  listeners.get(pid).add(port);
}

if (listeners.size === 0) {
  console.log('No Node dev servers are listening.');
  process.exit(0);
}

const rows = [];
for (const [pid, ports] of listeners) {
  const cwd = sh(`lsof -a -p ${pid} -d cwd -Fn`).match(/^n(.+)$/m)?.[1] ?? '?';
  const started = sh(`ps -o lstart= -p ${pid}`).trim();
  const cmd = sh(`ps -o command= -p ${pid}`).trim();
  const label = cmd.includes('nuxt dev') ? 'nuxt dev'
      : cmd.includes('.output/server') ? 'nuxt ssr (start)'
          : cmd.split(' ').slice(0, 2).join(' ').slice(0, 30);
  rows.push({
    pid,
    ports: [...ports].sort((a, b) => a - b).join(','),
    label,
    started,
    project: cwd.replace(process.env.HOME, '~'),
    current: cwd === process.cwd(),
  });
}

rows.sort((a, b) => Number(a.ports.split(',')[0]) - Number(b.ports.split(',')[0]));

const width = (key) => Math.max(...rows.map((r) => String(r[key]).length), key.length);
const pad = (val, key) => String(val).padEnd(width(key));

console.log([
  pad('PORTS', 'ports'), pad('PID', 'pid'), pad('LABEL', 'label'),
  pad('STARTED', 'started'), 'PROJECT',
].join('  '));
for (const r of rows) {
  console.log([
    pad(r.ports, 'ports'), pad(r.pid, 'pid'), pad(r.label, 'label'),
    pad(r.started, 'started'), r.project + (r.current ? '  ← this project' : ''),
  ].join('  '));
}
console.log('\nKill one with: kill <PID>');
