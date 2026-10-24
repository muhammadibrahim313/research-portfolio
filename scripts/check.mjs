import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { collections, filterRecords, paperTemplate } from '../content.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFile(path.join(root, file), 'utf8');
const data = JSON.parse(await read('data.json'));
const cv = 'https://drive.google.com/file/d/1sZ9hLKK1_8LqxUMnbc8G30kxwLQ9KD_M/view?usp=sharing';
assert.equal(data.profile.cv, cv);
assert.equal(data.profile.cvFilename, "Ibrahim's CV.pdf");
assert.equal(data.profile.email, 'ibrahimqasmi00@gmail.com');
assert.equal(data.education[0].cgpa, '3.50/4.00');
assert.equal(data.education[0].dates, '2022–present');
assert.equal(data.education[0].status, 'Expected completion September 2027');
assert.ok(data.education[0].college.includes('Government Graduate College Sahiwal'));
assert.equal(data.publications.preprints.length, 7);
assert.equal(data.publications.manuscripts.length, 4);
assert.equal(data.collaborations.length, 2);
assert.equal(data.projects.research.length, 3);
const papers = [...data.publications.preprints, ...data.publications.manuscripts];
assert.equal(new Set(papers.map(p => p.id)).size, papers.length);
for (const paper of papers) {
  for (const field of ['id','title','authors','year','type','status','summary']) {
    assert.ok(paper[field]?.trim(), `${paper.id} needs ${field}`);
  }
  assert.ok(paper.tags?.length);
  assert.ok(Array.isArray(paper.links));
  paper.links.forEach(link => assert.equal(new URL(link.url).protocol, 'https:'));
}
assert.ok(data.publications.preprints.every(p => p.type === 'Preprint' && p.links.length));
assert.ok(data.publications.manuscripts.every(p => p.type === 'Manuscript' && !p.links.length), 'Do not expose private manuscript resources');
assert.equal(papers.find(p => p.id === 'date-extremism').status, 'Under review');
assert.equal(papers.find(p => p.id === 'hyperparameter-transfer').authors, 'T. Sajjad; Muhammad Ibrahim Qasmi; Z. Ali; H. Mehmood');
assert.deepEqual(data.home.paperIds.slice(0,2), ['lora-forgetting','lora-merging']);
for (const id of data.home.paperIds) assert.ok(data.publications.preprints.some(p => p.id === id));
for (const id of data.home.projectIds) assert.ok(data.projects.featured.some(p => p.id === id));
assert.match(paperTemplate(papers[0],0), /<details/);
assert.match(paperTemplate(papers[0],0), /Not peer reviewed/);
assert.match(paperTemplate(papers[0],0), /rel="noopener"/);

const all = collections(data);
for (const [view, entries] of Object.entries(all)) {
  assert.ok(entries.length, `Empty collection: ${view}`);
  assert.equal(new Set(entries.map(p => p.title)).size, entries.length, `Duplicate entries in ${view}`);
  assert.equal(filterRecords(entries,'').length, entries.length);
  assert.equal(filterRecords(entries,'no-such-record-987654321').length, 0);
}
assert.equal(all.research.length, 13); // Seven preprints, four manuscripts, two collaborations.
assert.equal(all.projects.length, 27); // Three research resources and 24 retained applications.
assert.equal(filterRecords(all.research,'MAJOR REVISION').length, 2);
assert.equal(filterRecords(all.research,'Genuine Transfer').length, 1);
assert.equal(filterRecords(all.education,'September 2027').length, 1);

const references = new Set();
let visibleSource = JSON.stringify(data);
for (const page of ['index.html','archive.html']) {
  const html = await read(page);
  visibleSource += html;
  assert.match(html, /<html[^>]*lang="en"/);
  assert.match(html, /<title>.+<\/title>/);
  assert.ok(html.includes('{{profile.cv}}'), `${page} uses the shared CV`);
  assert.ok(html.includes('mailto:{{profile.email}}'));
  assert.match(html, /<noscript>[\s\S]*?\{\{profile.cv\}\}[\s\S]*?<\/noscript>/);
  assert.match(html, /id="load-error"[^>]*hidden/);
  assert.ok(!html.includes('assets/My_CV.pdf'), 'Legacy CV is not a primary destination');
  for (const [,token] of html.matchAll(/\{\{([a-zA-Z.]+)\}\}/g)) {
    assert.equal(typeof token.split('.').reduce((obj,key) => obj?.[key],data), 'string', token);
  }
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    references.add(match[1].replace(/\{\{([a-zA-Z.]+)\}\}/g, (_,token) => token.split('.').reduce((obj,key) => obj[key],data)));
  }
}
for (const stale of ['3.52','oppoibrahim23@gmail.com','Journal accepted','Strong performance in AI-related courses','BluWhale','youngest','first-ever','#1 global','100+ AI projects','50+ hackathons','95% success']) {
  assert.ok(!visibleSource.includes(stale), `Stale claim/contact: ${stale}`);
}
assert.ok(!visibleSource.includes('\u2014'), 'Avoid em dashes in public copy');
assert.ok(visibleSource.includes('https://devpost.com/oppoibrahim23'), 'Preserve the genuine Devpost username');
const home = await read('index.html');
const archive = await read('archive.html');
assert.match(home, /<span>Muhammad <\/span><span>Ibrahim /, 'The name needs natural spaces');
for (const view of Object.keys(all)) {
  assert.ok(home.includes(`archive.html?view=${view}`));
  assert.ok(archive.includes(`data-filter="${view}"`));
}
for (const match of (await read('styles.css')).matchAll(/url\(['"]?([^)'"\s]+)['"]?\)/g)) references.add(match[1]);
references.add(data.profile.portrait);
let checked = 0;
for (const reference of references) {
  if (!reference || /^(?:[a-z]+:|#|\/\/)/i.test(reference)) continue;
  const file = decodeURIComponent(reference.split(/[?#]/)[0]);
  if (!file || file === './') continue;
  await access(path.resolve(root,file));
  checked += 1;
}
console.log(`Content valid: ${papers.length} papers/manuscripts, six collections, ${checked} local references. CV, contacts, statuses and search checks passed.`);
