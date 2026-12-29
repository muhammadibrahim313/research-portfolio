// Writes the lists from site/data.js into index.html and copies the site to dist/. No dependencies.
import { cp, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url)), site = path.join(root, 'site'), dist = path.join(root, 'dist');
const read = f => readFile(path.join(site, f), 'utf8');

export async function load() {
  const code = (await Promise.all(['tokens.js', 'data.js', 'lists.js'].map(read))).join('\n');
  return new Function(code + '\nreturn { NEWS, PARTS, SHELVES, PAPERS, TOPICS, KAGGLE, CLIMB, AWARDS, MADE, LESSONS, ROOMS, WRITING, SHELF, QUOTES, JOBS, TOKENS };')();
}

export async function page() {
  const { PARTS, TOKENS, QUOTES } = await load(); let html = await read('index.html');
  const fill = (from, to) => { if (html.split(from).length !== 2) throw new Error(`Expected exactly one ${from} in index.html`); html = html.replace(from, () => to); };
  for (const [id, make] of Object.entries(PARTS)) {
    const tag = html.match(new RegExp(`<(\\w+)[^>]*\\bid="${id}"[^>]*></\\1>`))?.[0];
    if (!tag) throw new Error(`No empty element with id "${id}" in index.html`);
    fill(tag, tag.replace('></', () => '>' + make() + '</'));
  }
  fill('<div class="strips" aria-hidden="true"></div><p></p>', `<div class="strips" aria-hidden="true"></div><p>${TOKENS.q[0].English[0]}</p>`);
  fill('<blockquote id="voice" aria-live="polite"></blockquote>', `<blockquote id="voice" aria-live="polite">${QUOTES[0].q}</blockquote>`);
  // A new version on every change, so nobody gets a new page with an old script.
  for (const f of ['style.css', 'tokens.js', 'data.js', 'lists.js', 'site.js']) fill(`"${f}"`, `"${f}?v=${createHash('sha256').update(await read(f)).digest('hex').slice(0, 10)}"`);
  return html;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const html = await page();
  await cp(site, dist, { recursive: true, filter: f => !path.basename(f).startsWith('.') });
  await writeFile(path.join(dist, 'index.html'), html);
  await writeFile(path.join(dist, 'news.json'), JSON.stringify((await load()).NEWS)); // ibrahimqasmi.com shows the same list
  console.log(`Built dist/ (index.html ${Math.round(html.length / 1024)} KB)`);
}
