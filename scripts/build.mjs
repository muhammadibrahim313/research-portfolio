import { copyFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, 'dist');
// An explicit public-file list keeps project notes, credentials and tooling out of deployments.
const files = [
  'index.html', 'archive.html', 'styles.css', 'app.js', 'theme.js', 'data.json',
  'robots.txt', 'sitemap.xml',
  'assets/favicon.png', 'assets/portrait-neutral.png', 'assets/My_CV.pdf',
  'assets/instrument-serif.ttf', 'assets/instrument-serif-italic.ttf',
  'assets/manrope-regular.ttf', 'assets/manrope-semibold.ttf',
  'assets/Instrument-Serif-OFL.txt', 'assets/Manrope-OFL.txt'
];
await mkdir(path.join(output, 'assets'), { recursive: true });
for (const file of files) await copyFile(path.join(root, file), path.join(output, file));
console.log(`Built ${files.length} public files into dist/.`);
