import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, 'dist');
// An explicit public-file list keeps project notes, credentials and tooling out of deployments.
const files = [
  'index.html', 'archive.html', 'styles.css', 'app.js', 'content.js', 'theme.js', 'data.json',
  'robots.txt', 'sitemap.xml',
  'assets/favicon.png', 'assets/portrait-neutral.png', 'assets/My_CV.pdf',
  'assets/instrument-serif.ttf', 'assets/instrument-serif-italic.ttf',
  'assets/manrope-regular.ttf', 'assets/manrope-semibold.ttf',
  'assets/Instrument-Serif-OFL.txt', 'assets/Manrope-OFL.txt'
];
await mkdir(path.join(output, 'assets'), { recursive: true });
for (const file of files) await copyFile(path.join(root, file), path.join(output, file));
// A new content version prevents a returning visitor from mixing new HTML with old styles or scripts.
const versions = {};
for (const asset of ['styles.css', 'app.js', 'content.js']) {
  versions[asset] = createHash('sha256').update(await readFile(path.join(root, asset))).digest('hex').slice(0,12);
}
versions['app.js'] = createHash('sha256').update(versions['app.js'] + versions['content.js']).digest('hex').slice(0,12);
const data = JSON.parse(await readFile(path.join(root, 'data.json'), 'utf8'));
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
for (const page of ['index.html', 'archive.html']) {
  let html = await readFile(path.join(root, page), 'utf8');
  // Profile tokens include noscript/error links, so the canonical CV works without JS.
  html = html.replace(/\{\{([a-zA-Z.]+)\}\}/g, (_, key) => {
    const value = key.split('.').reduce((object, field) => object?.[field], data);
    if (typeof value !== 'string') throw new Error(`Missing content token: ${key}`);
    return escapeHTML(value);
  });
  for (const [asset, version] of Object.entries(versions)) {
    html = html.replaceAll(`${asset}?v=20260909`, `${asset}?v=${version}`);
  }
  await writeFile(path.join(output, page), html);
}
// Version the imported renderer as well as its entry point.
const app = await readFile(path.join(root, 'app.js'), 'utf8');
await writeFile(path.join(output, 'app.js'), app.replace("'./content.js'", `'./content.js?v=${versions['content.js']}'`));
console.log(`Built ${files.length} public files into dist/.`);
