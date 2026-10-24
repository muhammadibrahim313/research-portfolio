import { escapeHTML, external, paperTemplate, collaborationTemplate, educationTemplate, projectTemplate, resultTemplate, highlightTemplate, hackathonTemplate, experienceTemplate, collections, filterRecords } from './content.js';

const root = document.documentElement;
const themeToggle = document.querySelector('.theme-toggle');
const setTheme = (theme) => {
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  const next = theme === 'dark' ? 'light' : 'dark';
  themeToggle.setAttribute('aria-label', `Switch to ${next} mode`);
  themeToggle.title = `Switch to ${next} mode`;
  themeToggle.querySelector('.theme-text').textContent = next === 'light' ? 'Light' : 'Dark';
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#171916' : '#f7f5ef';
};
setTheme(root.dataset.theme);
themeToggle.addEventListener('click', () => {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(theme);
  try { localStorage.setItem('iq-editorial-theme', theme); } catch {}
});

const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('.mobile-nav');
const closeMenu = () => {
  if (!menu) return;
  menu.hidden = true;
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.textContent = 'Menu';
};
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menu.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.textContent = open ? 'Close' : 'Menu';
});
menu?.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu && !menu.hidden) { closeMenu(); menuButton.focus(); }
});
document.addEventListener('click', event => { if (menu && !menu.hidden && !event.target.closest('.site-header')) closeMenu(); });
window.matchMedia('(min-width:801px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

let scrollTick = false;
const updateProgress = () => {
  const max = root.scrollHeight - innerHeight;
  document.querySelector('.reading-progress').style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0})`;
  scrollTick = false;
};
window.addEventListener('scroll', () => { if (!scrollTick) { requestAnimationFrame(updateProgress); scrollTick = true; } }, {passive:true});
window.addEventListener('resize', updateProgress);

const revealContent = () => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), {threshold:.05, rootMargin:'0px 0px -24px 0px'});
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
  root.classList.add('motion-ready');
};

function renderHome(data) {
  const papers = data.home.paperIds.map(id => data.publications.preprints.find(p => p.id === id));
  document.querySelector('#research-list').innerHTML = papers.map(paperTemplate).join('');
  document.querySelector('#research-interests').innerHTML = data.profile.researchInterests.map(item => `<li>${escapeHTML(item)}</li>`).join('');
  document.querySelector('#collaboration-list').innerHTML = data.collaborations.map(collaborationTemplate).join('');
  document.querySelector('#research-software').innerHTML = data.projects.research.map(projectTemplate).join('');
  document.querySelector('#education-content').innerHTML = data.education.map(educationTemplate).join('');
  const selected = data.home.projectIds.map(id => data.projects.featured.find(p => p.id === id));
  document.querySelector('#selected-projects').innerHTML = selected.map(projectTemplate).join('');
  document.querySelector('#selected-awards').innerHTML = data.competitions.awards.map(highlightTemplate).join('');
  document.querySelector('#selected-results').innerHTML = data.competitions.kaggle.slice(0,4).map(resultTemplate).join('');
  document.querySelector('#selected-hackathons').innerHTML = data.competitions.hackathons.slice(0,3).map(hackathonTemplate).join('');
  document.querySelector('#coding-highlight').textContent = data.competitions.coding.slice(0,3).map(p => `${p.name}: ${p.description}`).join(' ');
  document.querySelector('#community-highlights').innerHTML = ['BTAJI Crew','PEC / NCEAC-HEC','Topmate Mentorship'].map(name => data.community.find(p => p.name === name)).map(highlightTemplate).join('');
  document.querySelector('#experience-list').innerHTML = data.experience.map(experienceTemplate).join('');
  revealContent();
  if ('IntersectionObserver' in window) {
    const nav = [...document.querySelectorAll('.desktop-nav a')];
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        nav.forEach(link => {
          const active = link.hash === `#${entry.target.id}`;
          link.classList.toggle('active', active);
          if (active) link.setAttribute('aria-current','location'); else link.removeAttribute('aria-current');
        });
      });
    }, {rootMargin:'-10% 0px -55% 0px',threshold:0});
    document.querySelectorAll('#research,#work,#education,#contact').forEach(section => observer.observe(section));
  }
}

function renderArchive(data) {
  document.querySelector('#profile-links').innerHTML = data.socials.map(profile => external(profile.url,profile.name)).join('');
  const items = collections(data);
  const filters = [...document.querySelectorAll('[data-filter]')];
  const search = document.querySelector('#archive-search');
  const container = document.querySelector('#archive-content');
  const readURL = () => {
    const params = new URLSearchParams(location.search);
    const view = Object.hasOwn(items,params.get('view')) ? params.get('view') : 'research';
    return {view,query:params.get('q') || ''};
  };
  let state = readURL();
  search.value = state.query;
  const render = () => {
    filters.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.filter === state.view)));
    const query = state.query.trim().toLowerCase();
    const filtered = filterRecords(items[state.view],query);
    document.querySelector('#research-status-note').hidden = state.view !== 'research';
    const groups = [...new Set(filtered.map(item=>item.group))];
    container.innerHTML = groups.map(group=>`<section id="${group.toLowerCase().replace(/[^a-z0-9]+/g,'-')}" class="archive-group"><h2>${escapeHTML(group)}</h2>${filtered.filter(item=>item.group===group).map(item=>`<article class="archive-entry"><div class="entry-label">${escapeHTML(item.label)}</div><div><h3>${escapeHTML(item.title)}</h3>${item.meta ? `<p class="entry-meta">${escapeHTML(item.meta)}</p>`:''}<p class="entry-description">${escapeHTML(item.description)}</p>${item.extra}${item.links ? `<div class="project-links">${item.links}</div>`:''}</div></article>`).join('')}</section>`).join('');
    document.querySelector('#result-count').textContent = `${filtered.length} ${filtered.length===1?'entry':'entries'}${query ? ` matching “${state.query.trim()}”` : ' in this collection'}`;
    document.querySelector('#empty-state').hidden = filtered.length > 0;
    updateProgress();
  };
  const syncURL = (push = false) => {
    const params = new URLSearchParams({view:state.view});
    if (state.query) params.set('q',state.query);
    history[push ? 'pushState' : 'replaceState']({},'',`${location.pathname}?${params}`);
  };
  filters.forEach(button => button.addEventListener('click',()=>{
    state.view = button.dataset.filter;
    state.query = '';
    search.value = '';
    syncURL(true);
    render();
  }));
  search.addEventListener('input',()=>{state.query=search.value;syncURL();render();});
  window.addEventListener('popstate',()=>{state=readURL();search.value=state.query;render();});
  render();
  if (location.hash) {
    try { document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); } catch { /* Malformed hashes do not block the collection. */ }
  }
}

try {
  const response = await fetch('data.json', {cache:'no-cache'});
  if (!response.ok) throw new Error('Collection unavailable');
  const data = await response.json();
  if (document.body.dataset.page === 'archive') renderArchive(data); else renderHome(data);
  updateProgress();
} catch (error) {
  const errorElement = document.querySelector('#load-error');
  if (errorElement) errorElement.hidden = false;
  console.error('The portfolio collection could not load.', error);
}
