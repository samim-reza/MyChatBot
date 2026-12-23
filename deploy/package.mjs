// Builds the two archives that go to the cPanel host. See deploy/README.md.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { cp, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const inRoot = (...parts) => path.join(root, ...parts);
const dist = inRoot('deploy', 'dist');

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
  const profile = inRoot('backend', 'profile.json');
  if (!existsSync(profile)) {
    throw new Error('Missing backend/profile.json. See README.md.');
  }

  for (const old of [
    dist,
    inRoot('frontend', 'dist'),
    inRoot('backend', 'dist'),
  ]) {
    await rm(old, { recursive: true, force: true });
  }
  await mkdir(dist);

  await Promise.all([
    run('npm', ['run', 'build', '-w', 'frontend']),
    run('npm', ['run', 'build', '-w', 'backend']),
  ]);

  await cp(
    inRoot('deploy', 'htaccess'),
    inRoot('frontend', 'dist', '.htaccess'),
  );
  await run(
    'zip',
    ['-qr', path.join(dist, 'site.zip'), '.'],
    inRoot('frontend', 'dist'),
  );

  await cp(profile, inRoot('backend', 'dist', 'profile.json'));
  await run(
    'zip',
    ['-qr', path.join(dist, 'chat-server.zip'), '.'],
    inRoot('backend', 'dist'),
  );

  console.log(`
deploy/dist/site.zip         extract into  /home/banglabo/samimreza.me
deploy/dist/chat-server.zip  extract into  /home/banglabo/samimreza-app

Then restart the Node.js app in cPanel. Full steps: deploy/README.md`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
