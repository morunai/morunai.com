// Zips dist/ into morunai-site.zip for upload to the cPanel public_html folder.
import { execFileSync } from 'node:child_process';
import { existsSync, rmSync, statSync } from 'node:fs';

const zip = 'morunai-site.zip';
if (!existsSync('dist/index.html')) throw new Error('dist/ is missing: run astro build first');
rmSync(zip, { force: true });
execFileSync('zip', ['-rq', `../${zip}`, '.', '-x', '*.DS_Store'], { cwd: 'dist', stdio: 'inherit' });
console.log(`${zip}: ${(statSync(zip).size / 1e6).toFixed(2)} MB`);
