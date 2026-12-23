// Builds the two archives that go to the cPanel host. See docs/deployment.md.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { cp, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const inRoot = (...parts) => path.join(root, ...parts);

function run(command, args, cwd = root) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, stdio: 'inherit' });
    child.on('error', reject);
    child.on('exit', (code) =>
      code === 0
        ? resolve()
        : reject(new Error(`${command} ${args.join(' ')} failed (${code})`)),
    );
  });
}

async function main() {
  const profile = inRoot('data', 'profile.json');
  if (!existsSync(profile)) {
    throw new Error('Missing data/profile.json. See README.md.');
  }

  await rm(inRoot('dist'), { recursive: true, force: true });
  await mkdir(inRoot('dist'));

  await run('npm', ['run', 'build:static']);
  await cp(inRoot('deploy', 'htaccess'), inRoot('dist', 'site', '.htaccess'));
  await run(
    'zip',
    ['-qr', inRoot('dist', 'site.zip'), '.'],
    inRoot('dist', 'site'),
  );

  await run('npm', ['run', 'build:chat']);
  await cp(profile, inRoot('dist', 'chat-server', 'profile.json'));
  await run(
    'zip',
    ['-qr', inRoot('dist', 'chat-server.zip'), '.'],
    inRoot('dist', 'chat-server'),
  );

  console.log(`
dist/site.zip         extract into  /home/banglabo/samimreza.me
dist/chat-server.zip  extract into  /home/banglabo/samimreza-app

Then restart the Node.js app in cPanel. Full steps: docs/deployment.md`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
