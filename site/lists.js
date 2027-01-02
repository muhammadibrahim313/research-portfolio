/* Turns the lists in data.js into HTML. The build runs this once and writes the result into index.html,
   so the page has all its text before any script loads. The browser uses it again for search. */
const file = n => 'assets/' + n;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const out = u => u && !u.startsWith('#') ? ` href="${esc(u)}" target="_blank" rel="noopener"` : ` href="${esc(u)}"`;
const PENS = { research: 'Research', compete: 'Competitions', build: 'Projects', teach: 'Teaching', write: 'Everything' }; // their colours are in style.css
const penArt = `<svg viewBox="0 0 232 40" preserveAspectRatio="none" aria-hidden="true"><path d="M1 12 17 8v24L8 31Z" style="fill:var(--pen)"/><path d="M17 8h9l13-5v34l-13-5h-9Z" fill="#1c1c1c"/><path d="M39 2h193v36H39Z" style="fill:var(--pen)"/><path d="M39 2h193v7H39Z" fill="#fff" opacity=".16"/><path d="M39 31h193v7H39Z" opacity=".1"/><path d="M45 2h2v36h-2Z" opacity=".16"/></svg>`;
const pen = k => `<button class="pen" data-pen="${k}" aria-pressed="false">${penArt}<span>${PENS[k]}</span></button>`;
const LANG = {
  English: ['en', 'Anek'], Chinese: ['zh', 'Zh'], Spanish: ['es', 'Anek'], Portuguese: ['pt', 'Anek'], French: ['fr', 'Anek'], Vietnamese: ['vi', 'Anek'], German: ['de', 'Anek'], Japanese: ['ja', 'Ja'], Indonesian: ['id', 'Anek'],
  Arabic: ['ar', 'Ar', 1.6], Korean: ['ko', 'Ko'], Russian: ['ru', 'Ru'], Turkish: ['tr', 'Anek'], Persian: ['fa', 'Ar', 1.6], Urdu: ['ur', 'Ur', 2.15], Marathi: ['mr', 'Hi', 1.45], Hindi: ['hi', 'Hi', 1.45], Bengali: ['bn', 'Bn', 1.45], Tamil: ['ta', 'Ta', 1.4], Telugu: ['te', 'Te', 1.5], Punjabi: ['pa', 'Pa', 1.45]
};
const db = x => x.toFixed(2).replace('-', '−');
// 2,963 teams reads as “2,900+”: always rounded down, so it never claims too much.
const about = n => { const s = 10 ** (String(n).length - 2); return (Math.floor(n / s) * s).toLocaleString('en') + '+'; };
const nth = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'), big = Math.max(...KAGGLE.map(k => k.of));

// A free Streamlit app can need a minute to start. For these the name opens the code, and the card has the demo.
const naps = m => /streamlit\.app/.test(m.demo || ''), door = m => naps(m) ? m.code || m.demo : m.demo || m.code;

/* Everything on the page, grouped for search. Built from the same lists, so nothing is typed twice. */
const SHELVES = [
  ['research', 'Papers', PAPERS.map(p => ({ t: p.q, d: p.at, u: p.u, x: p.t + ' ' + (p.by || '') }))],
  ['compete', 'Competitions', [...KAGGLE.map(k => ({ t: k.t, d: `${nth(k.rank)} of ${about(k.of)} teams`, u: k.links[0]?.[1], x: k.say + ' kaggle ' + k.medal })), ...AWARDS.map(a => ({ t: a.t, d: a.d, u: a.u, y: a.y, proof: a.proof, x: a.k + ' ' + (a.made || '') }))]],
  ['build', 'Projects', MADE.map(m => ({ t: m.t, d: m.d, u: door(m), y: m.y }))],
  ['teach', 'Lessons and talks', [...LESSONS.map(l => ({ t: l.t, d: 'Research lesson, ' + l.len, u: l.u, y: 2026, x: 'urdu hindi video' })), ...ROOMS.map(r => ({ ...r, x: (r.links || []).map(l => l[0]).join(' ') }))]],
  ['write', 'News', NEWS.map(n => ({ t: n.t, d: n.y, u: n.u }))],
  ['write', 'Writing', WRITING.map(w => ({ ...w, y: '' }))],
  ['compete', 'Notebooks and data', SHELF]
];

/* One entry per element id in index.html. */
const PARTS = {
  'news-list': () => NEWS.map(n => `<li><time>${esc(n.y)}</time><a${out(n.u)}>${esc(n.t)}</a></li>`).join(''),
  pens: () => Object.keys(PENS).map(pen).join(''),
  dock: () => Object.keys(PENS).map(pen).join(''),
  'topics-medical': () => topics(TOPICS.medical),
  'topics-language': () => topics(TOPICS.language),
  papers: () => [...new Set(PAPERS.map(p => p.s))].map(s => `<div class="group"><h3>${s}</h3><div>${PAPERS.filter(p => p.s === s).map(p => { if (s === 'In review') return `<details class="line" id="paper-${p.id}"><summary><b><span>${esc(p.q)}</span></b><span>${esc(p.at)}</span></summary><p>${esc(p.t)}${/[.]$/.test(p.t) ? '' : '.'}${p.by ? ' ' + esc(p.by) + '.' : ''}</p></details>`; if (p.also) return `<div class="paper"><a${out(p.u)}><b><span>${esc(p.q)}</span></b></a><small>${esc(p.t)}<u>${esc([p.at, p.by].filter(Boolean).join('. '))}</u><a${out(p.also[1])}>${esc(p.also[0])}</a></small></div>`; const g = p.u ? 'a' : 'div'; return `<${g} class="paper"${p.u ? out(p.u) : ''}${p.id ? ` id="${p.id}"` : ''}><b><span>${esc(p.q)}</span></b><small>${esc(p.t)}<u>${p.s === 'Published' ? `<mark>${esc(p.at)}</mark>${p.by ? '. ' + esc(p.by) : ''}` : esc([p.at, p.by].filter(Boolean).join('. '))}</u></small></${g}>`; }).join('')}</div></div>`).join(''),
  ecg: () => '<div class="beat head"><span></span><span>Classic tracing</span><span>Our pipeline</span></div>' + [['clean', 'Clean scan', -1.95, 25.7], ['phone', 'Phone photo', -6.25, 25.66], ['screen', 'Photo of a screen', -7.17, 25.24], ['stained', 'Stained', -5.84, 25.5], ['damaged', 'Badly damaged', -5.12, 25.67]]
  .map(([f, t, a, b]) => `<div class="beat"><div>${t}<img src="${file(`ecg-${f}.jpg`)}" width="1000" height="168" alt="ECG trace, ${t.toLowerCase()}" loading="lazy"></div><em>${db(a)}</em><em><mark>${db(b)}</mark></em></div>`).join(''),
  field: () => KAGGLE.map(k => `<div class="run"><b>${nth(k.rank)}</b><div><p><strong>${esc(k.t)}</strong><span>of ${about(k.of)} teams${k.medal ? ', ' + k.medal.toLowerCase() : ''}</span>${k.links.map(([t, u]) => `<a${out(u)}>${t}</a>`).join('')}</p><p>${esc(k.say)}</p><i data-draw style="--w:${k.of / big};--r:${k.rank / k.of}"></i></div></div>`).join(''),
  ahead: () => CLIMB.map(c => `<div class="step"><b>${nth(c.rank)}</b><i data-draw style="--w:${((c.rank - 1) / (CLIMB[0].rank - 1)).toFixed(4)}"></i><p><a${out(c.u)}>${esc(c.t)}</a><span>${esc(c.y)}</span></p></div>`).join(''),
  awards: () => [[['Hackathon', 'Hackathons']], [['Contest', 'Programming contests']], [['Award', 'More awards'], ['Part', 'Also took part in']]].map(col => `<div>${col.map(([k, h]) => `<h3>${h}</h3><ul>${AWARDS.filter(a => a.k === k).map(a => `<li>${a.proof ? `<button data-proof="${a.proof}">${esc(a.t)}</button>` : `<a${out(a.u)}>${esc(a.t)}</a>`}<span>${esc(a.d)}${a.made ? ', with ' + esc(a.made) : ''}</span></li>`).join('')}</ul>`).join('')}</div>`).join(''),
  names: () => MADE.map((m, i) => `<a${door(m) ? out(door(m)) : ' tabindex="0"'}>${esc(m.t)}</a>`).join(', ') + '.',
  lessons: () => LESSONS.map(l => `<li><a${out(l.u)}>${esc(l.t)}</a><span>${l.len}</span><span><a${out(l.slides)}>Slides</a>&ensp;<a${out(l.notes)}>Notes</a></span></li>`).join(''),
  voices: () => QUOTES.map((q, i) => `<span><button>${esc(q.by)}</button>${i < QUOTES.length - 1 ? ',' : '.'}</span>`).join(' '),
  rooms: () => ROOMS.map(r => `<p><b>${r.u ? `<a${out(r.u)}>${esc(r.t)}</a>` : esc(r.t)}</b>${esc(r.d)}${r.y ? ', ' + r.y : ''}${r.proof ? ` <button data-proof="${r.proof}">${esc(r.label || 'Certificate')}</button>` : ''}${r.links ? ` <span class="more">${r.links.map(([t, u]) => `<a${out(u)}>${esc(t)}</a>`).join('')}</span>` : ''}</p>`).join(''),
  jobs: () => JOBS.map(j => `<dt>${j.y}</dt><dd><b>${esc(j.t)}</b>, ${esc(j.d)}</dd>`).join(''),
  langs: () => [['English', 1], ...Object.entries(TOKENS.ter)].sort((a, b) => a[1] - b[1]).map(([l, v]) => `<button class="lang" data-l="${l}" aria-pressed="false" style="--v:${v}"><span>${l}</span><i></i><em>${v.toFixed(2)}×</em></button>`).join('')
};
function topics(list) { return list.map(([t, d, u]) => { const g = u ? 'a' : 'div'; return `<li><${g}${u ? out(u) : ''}><b><span>${esc(t)}</span></b><small${/Scientific Reports|Journal/.test(d) ? ' class="done"' : ''}>${esc(d)}${u ? `<i class="${u[0] === '#' ? 'down' : 'away'}"></i>` : ''}</small></${g}></li>`; }).join(''); }
