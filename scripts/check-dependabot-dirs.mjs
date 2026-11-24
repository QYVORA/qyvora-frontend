import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const text = readFileSync('.github/dependabot.yml', 'utf8');
const blocks = text.split(/^\s*-\s+package-ecosystem:\s*/m).slice(1);
let failed = false;
for (const block of blocks) {
  const ecosystem = block.split(/\s/)[0].replace(/["']/g, '');
  const match = block.match(/^\s*directory:\s*["']?([^\s"']+)/m);
  if (ecosystem !== 'npm' || !match) continue;
  const dir = match[1].replace(/^\/+|\/+$/g, '');
  const manifest = dir ? `${dir}/package.json` : 'package.json';
  const tracked = execFileSync('git', ['ls-files', manifest], { encoding: 'utf8' }).trim();
  if (!tracked) {
    console.error(`dependabot.yml: npm directory /${dir} has no tracked ${manifest}`);
    failed = true;
  }
}
if (failed) process.exit(1);
console.log('dependabot directories OK');
