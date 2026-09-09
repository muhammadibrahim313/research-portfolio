import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFile(path.join(root, file), 'utf8');
const data = JSON.parse(await read('data.json'));
assert.ok(data.profile, 'Profile content must exist');
const papers = [...data.publications.preprints, ...data.publications.published, ...data.publications.accepted];
assert.equal(new Set(papers.map(paper => paper.id)).size, papers.length, 'Paper IDs must be unique');
for (const paper of papers) {
  for (const field of ['id', 'title', 'authors', 'venue', 'date', 'year', 'status', 'description']) {
    assert.ok(paper[field]?.trim(), `${paper.id} needs ${field}`);
  }
  assert.ok(paper.tags?.length, `${paper.id} needs subject labels`);
  if (paper.url) assert.equal(new URL(paper.url).protocol, 'https:', `${paper.id} needs an HTTPS source`);
}
for (const topic of data.publications.inProgress) {
  assert.ok(topic.title && topic.status && topic.description, 'Research topics need title, status and description');
}
assert.ok(data.education.length, 'The education collection must not be empty');
const publicData = {...data};
delete publicData.sourceNotes;
assert.ok(!JSON.stringify(publicData).includes('\u2014'), 'Use plain punctuation instead of em dashes in portfolio copy');
const references = new Set();
for (const page of ['index.html', 'archive.html']) {
  const html = await read(page);
  assert.match(html, /<html[^>]*lang="en"/, `${page} needs an English document language`);
  assert.match(html, /<title>.+<\/title>/, `${page} needs a page title`);
  assert.ok(!html.includes('\u2014'), `${page} must not contain em dashes`);
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) references.add(match[1]);
}
const home = await read('index.html');
const archive = await read('archive.html');
for (const collection of ['research', 'projects', 'competitions', 'education', 'background', 'community']) {
  assert.ok(home.includes(`archive.html?view=${collection}`), `${collection} needs a visible homepage route`);
  assert.ok(archive.includes(`data-filter="${collection}"`), `${collection} needs a matching collection control`);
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
console.log(`Content valid; ${papers.length} paper records and ${checked} local asset/page references checked.`);
