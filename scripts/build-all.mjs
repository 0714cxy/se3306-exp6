import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const run = (cmd) => {
  console.log(`\n> ${cmd}`);
  execSync(cmd, { cwd: root, stdio: 'inherit' });
};

function copyRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

run('npm --workspace=apps/remote-catalog run build');
run('npm --workspace=apps/remote-analytics run build');
run('npm --workspace=apps/host run build');

const outDir = path.join(root, 'dist');
fs.rmSync(outDir, { recursive: true, force: true });

copyRecursive(path.join(root, 'apps/host/dist'), outDir);
copyRecursive(
  path.join(root, 'apps/remote-catalog/dist'),
  path.join(outDir, 'remotes/catalog'),
);
copyRecursive(
  path.join(root, 'apps/remote-analytics/dist'),
  path.join(outDir, 'remotes/analytics'),
);

console.log('\nUnified Module Federation dist/ assembled successfully!');
console.log(' - Host: dist/index.html');
console.log(' - Remote A: dist/remotes/catalog/assets/remoteEntry.js');
console.log(' - Remote B: dist/remotes/analytics/assets/remoteEntry.js');
