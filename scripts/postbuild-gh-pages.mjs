import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const indexFile = path.join(distDir, 'index.html');
const fallbackFile = path.join(distDir, '404.html');
const noJekyll = path.join(distDir, '.nojekyll');

if (fs.existsSync(indexFile)) {
  fs.copyFileSync(indexFile, fallbackFile);
  fs.writeFileSync(noJekyll, '');
  console.log('GitHub Pages SPA 404.html & .nojekyll created.');
}
