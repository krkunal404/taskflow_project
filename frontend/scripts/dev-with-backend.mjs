import { spawn } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(__dirname, '..');
const backendDir = path.resolve(frontendDir, '..', 'backend');
const backendPort = Number(process.env.BACKEND_PORT || 5000);

function isPortOpen(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const socket = net.createConnection({ port, host });
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => resolve(false));
  });
}

async function main() {
  const children = [];
  const backendAlreadyRunning = await isPortOpen(backendPort);

  if (backendAlreadyRunning) {
    console.log(`[TaskFlow] Backend already running on port ${backendPort}.`);
  } else {
    console.log(`[TaskFlow] Starting backend on port ${backendPort}...`);
    const backendProc = spawn('npm', ['run', 'dev'], {
      cwd: backendDir,
      stdio: 'inherit',
      shell: true,
    });
    children.push(backendProc);
  }

  const viteArgs = ['vite', '--port', '5173', ...process.argv.slice(2)];
  const frontendProc = spawn('npx', viteArgs, {
    cwd: frontendDir,
    stdio: 'inherit',
    shell: true,
  });
  children.push(frontendProc);

  const shutdown = (signal) => {
    for (const child of children) {
      if (!child.killed) {
        child.kill(signal);
      }
    }
    process.exit(0);
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  frontendProc.on('exit', (code) => {
    for (const child of children) {
      if (child !== frontendProc && !child.killed) {
        child.kill('SIGTERM');
      }
    }
    process.exit(code ?? 0);
  });
}

main();
