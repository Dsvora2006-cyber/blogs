const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const backendDir = path.join(__dirname, 'backend');
const frontendDir = path.join(__dirname, 'frontend');
const backendInstalled = fs.existsSync(path.join(backendDir, 'node_modules'));
const frontendInstalled = fs.existsSync(path.join(frontendDir, 'node_modules'));

if (!backendInstalled || !frontendInstalled) {
  console.log('\nDependencies are not installed yet.');
  if (!backendInstalled) console.log(' - Missing: backend/node_modules');
  if (!frontendInstalled) console.log(' - Missing: frontend/node_modules');
  console.log('\nRun this command first (with internet connected):');
  console.log('  npm run install:all\n');
  process.exit(1);
}

const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const children = [];

function startProcess(name, cwd) {
  const child = spawn(npmCmd, ['run', 'dev'], {
    cwd,
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: process.platform === 'win32',
  });

  const prefix = `[${name}] `;
  child.stdout.on('data', (data) => {
    data
      .toString()
      .split(/\r?\n/)
      .filter(Boolean)
      .forEach((line) => console.log(prefix + line));
  });

  child.stderr.on('data', (data) => {
    data
      .toString()
      .split(/\r?\n/)
      .filter(Boolean)
      .forEach((line) => console.error(prefix + line));
  });

  child.on('exit', (code) => {
    if (code !== null && code !== 0) {
      console.error(`${prefix}exited with code ${code}`);
    }
  });

  children.push(child);
}

console.log('Starting backend (http://localhost:5000) and frontend (http://localhost:5173)...');
console.log('Press Ctrl+C to stop both.\n');

startProcess('backend', backendDir);
startProcess('frontend', frontendDir);

function shutdown() {
  for (const child of children) {
    if (!child.killed) {
      if (process.platform === 'win32' && child.pid) {
        spawn('taskkill', ['/pid', String(child.pid), '/f', '/t'], { stdio: 'ignore' });
      } else {
        child.kill('SIGINT');
      }
    }
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
