import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFile(path.join(root, file), 'utf8');
const data = JSON.parse(await read('data.json'));
assert.ok(data.profile, 'Profile content must exist');
const references = new Set();
for (const page of ['index.html', 'archive.html']) {
  const html = await read(page);
  assert.match(html, /<html[^>]*lang="en"/, `${page} needs an English document language`);
  assert.match(html, /<title>.+<\/title>/, `${page} needs a page title`);
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) references.add(match[1]);
}
for (const match of (await read('styles.css')).matchAll(/url\(['"]?([^)'"\s]+)['"]?\)/g)) references.add(match[1]);
references.add(data.profile.portrait);
let checked = 0;
for (const reference of references) {
  if (!reference || /^(?:[a-z]+:|#|\/\/)/i.test(reference)) continue;
  const file = decodeURIComponent(reference.split(/[?#]/)[0]);
  if (!file || file === './') continue;
  await access(path.resolve(root, file));
  checked += 1;
}
console.log(`Content valid; ${checked} local asset/page references resolved.`);
