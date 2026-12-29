const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ---------- pens ---------- */
// One hand-drawn stroke, tinted per pen. Slanted chisel ends, uneven edges, a darker patch where the pen stops.
const colour = k => getComputedStyle(document.documentElement).getPropertyValue('--' + k).trim();
for (const k in PENS) {
  const fill = `fill='${colour(k)}'`;
  const shapes = [
    ["M1.6 3.2C30 1.4 62 2.6 96 1.7s72 .6 103-.5L198 37.6c-26 1.5-58 .3-92 1.3S36 37.7 0 39Z", "M196.4 1.4 199 1.2 198 37.6 194.8 37.8ZM1.6 3.2 4 3 2.6 38.9 0 39Z", "M118 6.1C142 5.5 171 5.9 197 5.200L197 6C170 6.800 143 6.200 118 6.500Z"],
    ["M.4 2.1C28 3 70 .9 110 1.900S170 3.200 199.600 2.600L198.200 38.800C160 37.400 120 39.300 84 38.300S24 39.200 1.400 37.500Z", "M197 2.700 199.600 2.600 198.200 38.800 195.600 38.600ZM.4 2.100 2.600 2.200 3.500 37.700 1.400 37.500Z", "M40 33.600C90 34.700 150 33.200 198 34L198 34.900C150 34.200 92 35.500 40 34Z"],
    ["M2.200 1.200C52 2.600 96 1 138 2.300S184 1.300 198.400 3L199.800 37.200C150 38.900 110 37.300 70 38.700S20 37.900 .2 38.800Z", "M196 2.700 198.400 3 199.800 37.200 197.200 37.300ZM2.200 1.200 4.500 1.300 2.700 38.700 .2 38.800Z", "M92 8.400C130 7.900 166 8.900 198 8.300L198 8.900C166 9.700 130 8.600 92 8.800ZM150 32C168 32.500 184 31.800 199 32.200L199 32.800C184 32.500 168 33 150 32.400Z"]
  ];
  shapes.forEach(([body, ends, dry], i) => {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 40' preserveAspectRatio='none'><path ${fill} d='${body}'/><path fill='#000' opacity='.06' d='${ends}'/><path fill='#fff' opacity='.5' d='${dry}'/></svg>`;
    document.documentElement.style.setProperty('--s-' + k + (i || ''), `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
  });
}
// No two strokes in a row are the same shape.
$$('.mark').forEach((m, i) => i % 3 && m.style.setProperty('--ink-stroke', `var(--s-${m.dataset.pen}${i % 3})`));
// The highlight is drawn by a pen you can see, then the pen lifts away.
function draw(m) {
  const r = m.getClientRects(); m.classList.add('in'); if (calm || r.length !== 1) return;
  const b = r[0], h = Math.max(22, b.height * .36), n = document.createElement('div'); n.className = 'nib'; n.dataset.pen = m.dataset.pen; n.setAttribute('aria-hidden', 'true'); n.innerHTML = penArt;
  n.style.cssText = `width:${h * 5.8}px;height:${h}px;left:${b.left + scrollX}px;top:${b.top + scrollY + b.height * .56 - h / 2}px`; document.body.append(n);
  n.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${b.width}px,0)` }], { duration: 750, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'forwards' });
  n.animate([{ opacity: 0 }, { opacity: 1, offset: .08 }, { opacity: 1, offset: .82 }, { opacity: 0, translate: '1.2rem -2.4rem' }], { duration: 1050, fill: 'forwards' }).onfinish = () => n.remove();
}
let held = null;
const hold = k => {
  held = k; $$('.pen').forEach(b => b.setAttribute('aria-pressed', b.dataset.pen === k));
  const r = document.documentElement.style;
  if (!k) { r.removeProperty('--sel'); $('main').style.cursor = ''; return; }
  r.setProperty('--sel', `var(--${k})`);
  const c = `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32'><g transform='rotate(45 16 16)' stroke='#131313' stroke-width='1.3' stroke-linejoin='round'><path fill='${colour('pen-' + k)}' d='M-1 13 5 11v10l-4-1Z'/><path fill='#1c1c1c' d='M5 11 10 9v14L5 21Z'/><path fill='${colour('pen-' + k)}' d='M10 9h20v14H10Z'/></g></svg>`;
  $('main').style.cursor = `url("data:image/svg+xml,${encodeURIComponent(c)}") 5 27, text`;
};
const sayPhrase = k => $$('.bio span').forEach(s => s.classList.toggle('in', k === 'write' || s.dataset.pen === k));
$$('.pen').forEach(b => {
  const k = b.dataset.pen;
  // With a mouse you also pick the pen up, to mark text with. On a phone the pens are only the menu.
  b.onclick = () => { if (matchMedia('(hover:hover) and (min-width:821px)').matches) { if (held === k && here === k) return hold(null); hold(k); } $('#' + k).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); };
  if (b.closest('#pens')) { b.onpointerenter = b.onfocus = () => sayPhrase(k); b.onpointerleave = b.onblur = () => sayPhrase(null); }
});
addEventListener('keydown', e => e.key === 'Escape' && hold(null));
// The menu comes in once the pens at the top have scrolled away, and shows which section you are in.
let here = null;
const dockWhen = () => {
  $('#dock').classList.toggle('out', $('#pens').getBoundingClientRect().bottom < 0);
  const y = innerHeight * .4, top = e => $(e).getBoundingClientRect().top; let k = null;
  for (const id in PENS) if (top('#' + id) <= y) k = id;
  if (top('footer') <= y) k = null;
  if (k !== here) { here = k; $$('#dock .pen').forEach(b => b.dataset.pen === k ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); }
};
addEventListener('scroll', dockWhen, { passive: true }); addEventListener('resize', dockWhen); dockWhen();

/* ---------- visitors can mark the page with the pen they hold ---------- */
if (window.Highlight && CSS.highlights) {
  const css = document.createElement('style'), H = {}; let notes = [];
  for (const k in PENS) { CSS.highlights.set('pen-' + k, H[k] = new Highlight()); css.textContent += `::highlight(pen-${k}){background-color:var(--${k});color:#131313}`; }
  document.head.append(css);
  const tray = $('#tray'), show = t => { tray.hidden = !notes.length; $('span', tray).textContent = t || (notes.length === 1 ? '1 thing marked' : notes.length + ' things marked'); };
  document.addEventListener('pointerup', () => setTimeout(() => {
    const s = getSelection(); if (!held || !s.rangeCount || s.isCollapsed) return;
    const r = s.getRangeAt(0), t = s.toString().replace(/\s+/g, ' ').trim(); if (t.length < 2 || !$('main').contains(r.commonAncestorContainer)) return;
    H[held].add(r.cloneRange()); notes.push(t); s.removeAllRanges(); show();
  }));
  tray.onclick = async e => {
    const d = e.target.dataset.do;
    if (d === 'clear') { notes = []; for (const k in H) H[k].clear(); show(); }
    if (d === 'copy') { try { await navigator.clipboard.writeText('Muhammad Ibrahim Qasmi, research.ibrahimqasmi.com\n\n' + notes.map(n => '“' + n + '”').join('\n')); show('Copied'); } catch { show('Your browser blocked copying'); } }
  };
}

/* ---------- tokens ---------- */
// Paints one strip per token behind the text. Tokens smaller than a letter share that letter's width.
function paint(box, [text, spans], lang, { tall = 1.12, shift = 0 } = {}) {
  const p = $('p', box), layer = $('.strips', box), node = p.firstChild, base = box.getBoundingClientRect(), em = parseFloat(getComputedStyle(p).fontSize), rtl = getComputedStyle(p).direction === 'rtl';
  const cut = [...new Intl.Segmenter(lang, { granularity: 'grapheme' }).segment(text)].map(g => [g.index, g.index + g.segment.length]);
  const groups = [];
  spans.forEach(([a, b]) => {
    const s = cut.find(c => a < c[1])[0], e = cut.findLast(c => b > c[0])[1], g = groups.at(-1);
    if (g && s < g.e) { g.e = Math.max(g.e, e); g.n++; } else groups.push({ s, e, n: 1 });
  });
  const html = []; let i = 0;
  for (const g of groups) {
    const r = document.createRange(); r.setStart(node, g.s); r.setEnd(node, g.e);
    const lines = []; for (const c of r.getClientRects()) { if (c.width < .5) continue; const l = lines.find(l => Math.abs(l.y - (c.top + c.bottom) / 2) < em * .4); if (l) { l.a = Math.min(l.a, c.left); l.b = Math.max(l.b, c.right); } else lines.push({ a: c.left, b: c.right, y: (c.top + c.bottom) / 2 }); }
    const total = lines.reduce((t, l) => t + l.b - l.a, 0) || 1; let left = g.n;
    lines.forEach((l, j) => {
      const n = j === lines.length - 1 ? left : Math.min(left - (lines.length - 1 - j), Math.max(1, Math.round(g.n * (l.b - l.a) / total))); if (n < 1) return; left -= n; const w = (l.b - l.a) / n;
      for (let k = 0; k < n; k++, i++) html.push(`<i style="left:${((rtl ? l.b - (k + 1) * w : l.a + k * w) - base.left).toFixed(1)}px;top:${(l.y - base.top - em * (tall / 2 - shift)).toFixed(1)}px;width:${(w + .4).toFixed(1)}px;height:${(em * tall).toFixed(1)}px;background:var(--strip-${i % 5});animation-delay:${Math.round(i / spans.length * 850)}ms"></i>`);
    });
  }
  layer.innerHTML = html.join('');
  return i;
}
let ask = 0, lang = 'English', tick;
const FIT = { Urdu: { tall: 1.75, shift: .02 }, Arabic: { tall: 1.35 }, Persian: { tall: 1.35 } };
async function say(l, { count = true } = {}) {
  lang = l; const [code, font, lh = 1.32] = LANG[l], q = TOKENS.q[ask][l], p = $('#sentence p');
  await document.fonts.load(`600 40px ${font}`, q[0]).catch(() => {}); if (lang !== l || TOKENS.q[ask][l] !== q) return;
  p.textContent = q[0]; p.lang = code; p.dir = ['ur', 'ar', 'fa'].includes(code) ? 'rtl' : 'ltr';
  p.style.cssText = `font-family:${font},Anek,sans-serif;line-height:${lh};`;
  p.style.fontSize = `calc(clamp(1.9rem,5.2vw,7.6rem)*${{ Urdu: .84, Tamil: .76, Telugu: .92, Russian: .9, Korean: .92, Vietnamese: .94 }[l] || 1})`;
  paint($('#sentence'), q, code, FIT[l]);
  $$('.lang').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
  const n = q[1].length, base = TOKENS.q[ask].English[1].length; cancelAnimationFrame(tick);
  $('#nsay').textContent = l === 'English' ? 'pieces in English' : `pieces in ${l}. English needs ${base}.`;
  if (calm || !count) return void ($('#n').textContent = n);
  const t0 = performance.now(), step = t => { const k = Math.min(1, (t - t0) / 1000); $('#n').textContent = Math.max(1, Math.round(n * k)); if (k < 1) tick = requestAnimationFrame(step); }; tick = requestAnimationFrame(step);
}
let touched = false;
$$('.lang').forEach(b => { b.onclick = () => { touched = true; say(b.dataset.l); }; });
$('#another').onclick = () => { touched = true; ask = (ask + 1) % TOKENS.q.length; say(lang); };

/* ---------- lists ---------- */
$$('[data-proof]').forEach(b => b.onclick = () => {
  const d = $('#proof'), o = [...AWARDS, ...ROOMS].find(x => x.proof === b.dataset.proof) || { t: b.textContent };
  $('img', d).src = file(b.dataset.proof); $('img', d).alt = (o.label || 'Certificate') + ': ' + o.t;
  const all = [b.dataset.proof, ...(o.more || [])], row = $('.shots', d); row.hidden = all.length < 2; d.classList.toggle('many', all.length > 1);
  row.innerHTML = all.length < 2 ? '' : all.map((f, i) => `<button type="button" data-f="${f}" aria-label="Picture ${i + 1} of ${all.length}" aria-pressed="${!i}"><img src="${file(f)}" alt=""></button>`).join('');
  $('p', d).innerHTML = esc(o.t) + (o.check ? ` <a${out(o.check)}>Check it with the issuer</a>` : '') + (o.event ? ` <a${out(o.event)}>Event page</a>` : '') + (o.linkedin ? ` <a${out(o.linkedin)}>LinkedIn</a>` : ''); d.showModal();
});
$('#proof').onclick = e => {
  const s = e.target.closest('.shots button');
  if (s) { $('#proof > img').src = file(s.dataset.f); return $$('.shots button').forEach(x => x.setAttribute('aria-pressed', x === s)); }
  if (e.target.id === 'proof' || e.target.tagName === 'BUTTON') $('#proof').close();
};
const card = i => {
  const m = MADE[i], demo = /doi|zenodo/.test(m.demo) ? 'Data' : /pypi/.test(m.demo) ? 'Install' : 'Demo'; $$('#names a').forEach((b, j) => b.classList.toggle('on', i === j));
  $('#card').innerHTML = `<div><h3>${esc(m.t)}</h3><p>${esc(m.d)}</p>${m.demo ? `<a class="go"${out(m.demo)}>${demo}</a>` : ''}${m.code ? `<a class="go code"${out(m.code)}>Code</a>` : ''}</div>${m.pic ? `<a class="peek"${out(m.demo || m.code)} tabindex="-1" aria-hidden="true"><img src="${file(m.pic)}" width="760" height="475" alt=""></a>` : ''}`; level(i);
};
// Beside the names, the text stands level with the name it belongs to; the picture goes below it, or above it near the end. On a phone the card stays above the names.
const level = i => {
  const c = $('#card'), k = $('.peek', c), b = $('.bench'), top = $$('#names a')[i].getClientRects()[0].top, y = top - b.getBoundingClientRect().top, room = b.offsetHeight + 90; c.classList.remove('up');
  if (innerWidth <= 820) return c.style.translate = '';
  const lift = k ? k.offsetHeight + parseFloat(getComputedStyle(c).rowGap) : 0, up = lift && y >= lift && (y + c.offsetHeight > room || (top + c.offsetHeight > innerHeight && top >= lift)); c.classList.toggle('up', up);
  c.style.translate = `0 ${up ? y - lift : Math.max(0, Math.min(y, room - c.offsetHeight))}px`;
};
new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); MADE.forEach(m => { if (m.pic) new Image().src = file(m.pic); }); } }, { rootMargin: '600px' }).observe($('#build'));
// Mouse: point to read, click to open. Touch: tap to read, then open it from the card.
let rest, touch = false; addEventListener('pointerdown', e => touch = e.pointerType !== 'mouse', true);
$$('#names a').forEach((b, i) => { b.onpointermove = e => { clearTimeout(rest); if (e.pointerType === 'mouse' && !b.classList.contains('on')) rest = setTimeout(card, 70, i); }; b.onpointerleave = () => clearTimeout(rest); b.onfocus = () => card(i); b.onclick = e => { if (touch) { e.preventDefault(); card(i); } }; }); card(0);
const voice = i => { $$('#voices button').forEach((b, j) => b.classList.toggle('on', i === j)); $('#voice').className = QUOTES[i].q.length > 210 ? 'long' : ''; $('#voice').innerHTML = `<span>${esc(QUOTES[i].q)}</span>`; };
$$('#voices button').forEach((b, i) => { b.onpointerenter = e => e.pointerType === 'mouse' && voice(i); b.onfocus = b.onclick = () => voice(i); }); voice(0);

/* ---------- search ---------- */
const opened = new Set(), FEW = innerWidth <= 820 ? 4 : 9;
function shelve() {
  const words = $('#q').value.toLowerCase().trim().split(/\s+/).filter(Boolean); let hits = 0, all = 0;
  $('#index').innerHTML = SHELVES.map(([k, name, list], i) => {
    const m = list.filter(o => { const s = [o.t, o.d, o.y, o.x, name].join(' ').toLowerCase(); return words.every(w => s.includes(w)); }); hits += m.length; all += list.length; if (!m.length) return '';
    const cut = !words.length && !opened.has(i) && m.length > FEW + 2 ? m.slice(0, FEW) : m;
    return `<div class="shelf" data-pen="${k}"><h3><span>${name}</span></h3><ul>${cut.map(o => `<li>${o.u ? `<a${out(o.u)}>${esc(o.t)}</a>` : o.proof ? `<button data-p="${o.proof}">${esc(o.t)}</button>` : `<b>${esc(o.t)}</b>`}<small>${esc(o.d)}${o.y ? (/[.]$/.test(o.d) ? ' ' : ', ') + o.y : ''}</small></li>`).join('')}</ul>${cut.length < m.length ? `<button class="plain" data-more="${i}">Show all ${m.length}</button>` : ''}</div>`;
  }).join('');
  $('#found').textContent = words.length ? (hits ? `${hits} of ${all}` : 'Nothing here with that word.') : `${all} things so far`;
}
$('#q').value = new URLSearchParams(location.search).get('q') || ''; // links to the old archive page carry ?q=
$('#q').oninput = shelve; shelve();
$('#index').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.more) { opened.add(+b.dataset.more); shelve(); } if (b.dataset.p) $(`[data-proof="${b.dataset.p}"]`).click(); };

/* ---------- things that happen when you reach them ---------- */
const seen = (els, f, o = { threshold: .6 }) => { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); f(e.target); } }), o); els.forEach(e => io.observe(e)); };
document.fonts.ready.then(async () => {
  $$('h1 .mark').forEach((m, i) => setTimeout(() => draw(m), calm ? 0 : 350 + i * 760));
  seen($$('.mark:not(h1 .mark)'), draw, { threshold: .5 }); seen($$('[data-draw]'), e => e.classList.add('in'), { threshold: .4 });
  await document.fonts.load('40px Gulzar', TOKENS.name.ur[0]).catch(() => {});
  await say('English', { count: false });
  seen([$('.bill')], async () => { for (const l of ['English', 'Urdu']) { if (touched) return; await say(l); await new Promise(r => setTimeout(r, calm ? 0 : 1900)); } });
  const names = () => { paint($('#name-en'), TOKENS.name.en, 'en'); paint($('#name-ur'), TOKENS.name.ur, 'ur', { tall: 1.62, shift: -.2 }); };
  seen([$('.names2')], names, { threshold: .3 });
  let w = innerWidth, t; addEventListener('resize', () => { if (w === innerWidth) return; w = innerWidth; clearTimeout(t); t = setTimeout(() => { say(lang, { count: false }); names(); level($$('#names a').findIndex(a => a.classList.contains('on'))); }, 120); });
});

/* ---------- links to sections of the site before December 2026 ---------- */
const OLD = { contact: 'write-to-me', education: 'write-to-me', work: 'build', recognition: 'compete', collaborations: 'research', explore: 'write' };
if (OLD[location.hash.slice(1)]) location.replace('#' + OLD[location.hash.slice(1)]);

/* ---------- links that open something further down this page ---------- */
const openLine = hash => { const line = /^#paper-/.test(hash) && document.getElementById(hash.slice(1)); if (line) line.open = true; };
document.addEventListener('click', e => { const a = e.target.closest('.area a[href^="#"], .also a[href^="#"]'); if (!a) return; openLine(a.hash); if (a.hash === '#build') card(0); });
openLine(location.hash);
document.addEventListener('touchstart', () => {}, { passive: true }); // lets iPhones show the pressed state
