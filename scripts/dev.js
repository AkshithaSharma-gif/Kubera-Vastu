/**
 * Kubera — Single-Command Local Application Launcher (Pure Node.js).
 *
 * Starts both:
 * 1. Express.js backend server (http://127.0.0.1:8000)
 * 2. React/Vite frontend server (http://127.0.0.1:5173)
 *
 * Usage:
 *   npm run dev
 *   OR
 *   npm start
 *   OR
 *   node scripts/dev.js
 */

import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SERVER_DIR = path.join(ROOT_DIR, 'server');
const CLIENT_DIR = path.join(ROOT_DIR, 'client');

const HOST = process.env.HOST || '127.0.0.1';
const BACKEND_PORT = process.env.PORT || '8000';
const FRONTEND_PORT = process.env.CLIENT_PORT || '5173';

const serverEntry = path.join(SERVER_DIR, 'src', 'server.js');
const viteBin = path.join(CLIENT_DIR, 'node_modules', 'vite', 'bin', 'vite.js');

if (!fs.existsSync(serverEntry)) {
  console.error(`[Launcher] Missing backend entry: ${serverEntry}`);
  process.exit(1);
}

if (!fs.existsSync(viteBin)) {
  console.error(
    `[Launcher] Missing Vite binary at ${viteBin}. Run "npm run install:all" first.`
  );
  process.exit(1);
}

console.log('='.repeat(60));
console.log('  KUBERA — STARTING FULL-STACK LOCAL APPLICATION (NODE.JS)');
console.log('='.repeat(60));
console.log(`  Backend API:  http://${HOST}:${BACKEND_PORT}`);
console.log(`  Health Check: http://${HOST}:${BACKEND_PORT}/api/health`);
console.log(`  Frontend UI:  http://${HOST}:${FRONTEND_PORT}`);
console.log('='.repeat(60));
console.log('  Press Ctrl+C to stop both servers.');
console.log('='.repeat(60));

const backendProc = spawn(process.execPath, [serverEntry], {
  cwd: SERVER_DIR,
  env: {
    ...process.env,
    HOST,
    PORT: BACKEND_PORT,
  },
  stdio: 'inherit',
});

const frontendProc = spawn(
  process.execPath,
  [viteBin, '--host', HOST, '--port', FRONTEND_PORT],
  {
    cwd: CLIENT_DIR,
    env: {
      ...process.env,
    },
    stdio: 'inherit',
  }
);

const children = [
  { name: 'Backend', proc: backendProc },
  { name: 'Frontend', proc: frontendProc },
];

let shuttingDown = false;

function killProcessTree(proc) {
  if (!proc || proc.killed || proc.exitCode !== null) {
    return;
  }
  try {
    proc.kill('SIGTERM');
  } catch {
    // Ignore cleanup errors if process already exited
  }
  if (process.platform === 'win32') {
    try {
      spawnSync('taskkill', ['/F', '/T', '/PID', String(proc.pid)], {
        stdio: 'ignore',
      });
    } catch {
      // Ignore cleanup errors if taskkill is unavailable in restricted environments
    }
  }
}

function shutdown(reason, exitCode = 0) {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;
  console.log(`\n[Launcher] Stopping Kubera servers (${reason})...`);

  for (const { proc } of children) {
    killProcessTree(proc);
  }

  console.log('[Launcher] All servers stopped cleanly.');
  process.exit(exitCode);
}

for (const { name, proc } of children) {
  proc.on('error', (err) => {
    console.error(`[Launcher] ${name} process error:`, err.message);
    if (!shuttingDown) {
      shutdown(`${name} error`, 1);
    }
  });

  proc.on('exit', (code, signal) => {
    if (!shuttingDown) {
      console.log(
        `\n[Launcher] ${name} exited unexpectedly (code=${code}, signal=${signal})`
      );
      shutdown(`${name} exited`, code ?? 1);
    }
  });
}

if (process.platform === 'win32' && process.stdin.isTTY) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  rl.on('SIGINT', () => shutdown('SIGINT', 0));
}

process.on('SIGINT', () => shutdown('SIGINT', 0));
process.on('SIGTERM', () => shutdown('SIGTERM', 0));
process.on('SIGBREAK', () => shutdown('SIGBREAK', 0));
process.on('message', (msg) => {
  if (msg === 'shutdown') {
    shutdown('IPC', 0);
  }
});
