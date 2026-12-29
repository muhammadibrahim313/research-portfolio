// Stops a deploy when a list has a gap, a link is malformed or a file is missing.
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { load, page } from './build.mjs';

const d = await load(), html = await page(), here = f => new URL('../site/' + f, import.meta.url);
const need = (list, name, ...fields) => list.forEach((o, i) => fields.forEach(f => assert.ok(o[f] || o[f] === 0, `${name}[${i}] (${o.t || o.q || ''}) needs "${f}"`)));
need(d.NEWS, 'NEWS', 'y', 't', 'u'); need(d.PAPERS, 'PAPERS', 'q', 't', 'at', 's'); need(d.KAGGLE, 'KAGGLE', 't', 'rank', 'of', 'say', 'links'); need(d.AWARDS, 'AWARDS', 't', 'd', 'k');
need(d.MADE, 'MADE', 't', 'd'); need(d.LESSONS, 'LESSONS', 't', 'u', 'len', 'slides', 'notes'); need(d.ROOMS, 'ROOMS', 't', 'd'); need(d.QUOTES, 'QUOTES', 'q', 'by'); need(d.JOBS, 'JOBS', 't', 'd', 'y');

for (const p of d.PAPERS) {
  assert.ok(['Published', 'Preprints', 'In review'].includes(p.s), `Unknown status "${p.s}" for ${p.q}`);
  assert.equal(Boolean(p.u), p.s !== 'In review', `Published papers and preprints need a link, papers in review must not have one: ${p.q}`);
}
for (const list of [d.PAPERS.map(p => p.q), d.MADE.map(m => m.t), d.KAGGLE.map(k => k.t)]) assert.equal(new Set(list).size, list.length, 'The same thing is listed twice');
need(d.CLIMB, 'CLIMB', 'rank', 't', 'y', 'u'); d.CLIMB.forEach((c, i) => assert.ok(!i || c.rank < d.CLIMB[i - 1].rank, `${c.t}: the ranks should only get better`));
d.KAGGLE.forEach(k => assert.ok(k.rank <= k.of, `${k.t}: rank is larger than the number of teams`));

for (const [tag, href] of html.matchAll(/<a\b[^>]*?href="([^"]*)"[^>]*>/g)) {
  if (href.startsWith('#')) { assert.ok(html.includes(`id="${href.slice(1)}"`), `Nothing on the page has the id ${href}`); continue; }
  assert.ok(['https:', 'mailto:'].includes(new URL(href).protocol), `Bad link: ${href}`);
  if (href.startsWith('https:')) assert.match(tag, /target="_blank" rel="noopener"/, `Should open in a new tab: ${href}`);
}
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]); assert.equal(new Set(ids).size, ids.length, 'Two elements share an id');
assert.doesNotMatch(html, />[^<]*\b(undefined|NaN|\[object)\b/, 'A list printed an empty value');

const css = await readFile(here('style.css'), 'utf8');
const files = new Set([...html.matchAll(/(?:src|href)="(assets\/[^"?]+)/g), ...css.matchAll(/url\((assets\/[^)]+)\)/g), ...html.matchAll(/research\.ibrahimqasmi\.com\/(assets\/[^"]+)/g)].map(m => m[1]));
[...d.AWARDS, ...d.ROOMS].forEach(a => [a.proof, ...(a.more || [])].forEach(f => f && files.add('assets/' + f))); d.MADE.forEach(m => m.pic && files.add('assets/' + m.pic));
for (const f of files) await access(here(f)).catch(() => assert.fail(`Missing file: site/${f}`));
console.log(`Checked ${d.SHELVES.reduce((n, s) => n + s[2].length, 0)} entries and ${files.size} files.`);
