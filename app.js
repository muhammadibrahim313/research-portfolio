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

const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const external = (url, label, context = label) => {
  if (!url || !/^https:\/\//.test(url)) return '';
  return `<a class="text-link" href="${escapeHTML(url)}" target="_blank" rel="noopener" aria-label="${escapeHTML(context)}">${escapeHTML(label)}</a>`;
};
const paperMetadata = paper => [paper.authors, paper.venue, paper.date].filter(Boolean).map(escapeHTML).join(' · ');
const paperLink = paper => external(paper.url, paper.status === 'Preprint' ? 'Read the preprint' : 'Read the paper', `Read ${paper.title}`);
const paperTemplate = (paper, index) => `<details class="paper reveal">
  <summary><span class="paper-number">${String(index + 1).padStart(2,'0')}</span><div><h3>${escapeHTML(paper.title)}</h3><p class="paper-tags">${paper.tags.map(escapeHTML).join(' / ')}</p></div><div class="paper-status"><span>${escapeHTML(paper.status)}</span>${escapeHTML(paper.year)}</div><span class="expand-symbol" aria-hidden="true"><span class="when-closed">Details</span><span class="when-open">Close</span></span></summary>
  <div class="paper-body"><p>${escapeHTML(paper.description)}</p><p class="authors">${paperMetadata(paper)}</p>${paperLink(paper)}</div>
</details>`;
const pipelineTemplate = paper => `<article class="pipeline-item reveal"><p class="pipeline-status">${escapeHTML(paper.status)}</p><h4>${escapeHTML(paper.title)}</h4><p>${escapeHTML(paper.description)}</p></article>`;
const educationTemplate = education => `<article class="education-layout reveal"><div><h2>${escapeHTML(education.degree)}</h2><p class="institution">${escapeHTML(education.institution)}</p><p class="education-dates">${escapeHTML(education.dates)} · ${escapeHTML(education.status)}</p></div><div class="education-focus"><p class="eyebrow">ACADEMIC FOUNDATION</p><p>${escapeHTML(education.focus)}</p><p class="degree-score"><strong>${escapeHTML(education.cgpa.split(' / ')[0])}</strong><span>/ 4.0 CGPA</span></p></div></article>`;
const projectTemplate = (project, index) => `<article class="project reveal"><div class="project-top"><p class="eyebrow">${escapeHTML(project.category)}</p><span class="project-number">0${index + 1}</span></div><h3>${escapeHTML(project.name)}</h3><p>${escapeHTML(project.description)}</p><div class="project-links">${external(project.repository,'View code',`View ${project.name} code on GitHub`)}${external(project.demo,'Live project',`Open ${project.name} live project`)}</div></article>`;
const medal = result => `<span class="medal ${['gold','silver','bronze'].includes(result.medal) ? result.medal : ''}">${escapeHTML(result.result)}</span>`;
const resultTemplate = result => `<a class="result-row reveal" href="${escapeHTML(result.url)}" target="_blank" rel="noopener"><span class="result-rank">${escapeHTML(result.rank)}</span><div><h3>${escapeHTML(result.name)}</h3><p>${medal(result)}<span class="result-separator">/</span>${escapeHTML(result.teams)} teams</p></div><span class="result-action">View result</span></a>`;
const hackathonTemplate = event => `<article class="hackathon-item reveal"><p class="eyebrow">${escapeHTML(event.result || 'Hackathon')}</p><h4>${escapeHTML(event.name)}</h4><p>${escapeHTML(event.description)}</p></article>`;
const experienceTemplate = role => `<article class="experience reveal"><div class="experience-header"><h3>${escapeHTML(role.organization)}</h3><p class="dates">${escapeHTML(role.dates)}</p></div><p class="role">${escapeHTML(role.role)} · ${escapeHTML(role.location)}</p><p class="description">${escapeHTML(role.description)}</p></article>`;

const revealContent = () => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), {threshold:.05, rootMargin:'0px 0px -24px 0px'});
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
  root.classList.add('motion-ready');
};

function renderHome(data) {
  const papers = [...data.publications.published, ...data.publications.preprints, ...data.publications.accepted];
  document.querySelector('#research-list').innerHTML = papers.map(paperTemplate).join('');
  document.querySelector('#research-pipeline').innerHTML = data.publications.inProgress.map(pipelineTemplate).join('');
  document.querySelector('#education-content').innerHTML = data.education.map(educationTemplate).join('');
  const selected = ['legal-buddy','dr-well','humans-to-mars','periodcare'].map(id => data.projects.featured.find(project => project.id === id));
  document.querySelector('#selected-projects').innerHTML = selected.map(projectTemplate).join('');
  document.querySelector('#selected-results').innerHTML = data.competitions.kaggle.slice(0,4).map(resultTemplate).join('');
  document.querySelector('#selected-hackathons').innerHTML = data.competitions.hackathons.filter(event => ['Cursor x Replit Hackathon','AI Astronauts: Space Agents','ULEFUSA Generative AI Training Hackathon'].includes(event.name)).map(hackathonTemplate).join('');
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
    document.querySelectorAll('#research,#work,#background,#contact').forEach(section => observer.observe(section));
  }
}

const record = (group, title, description, label = '', meta = '', links = '', extra = '') => ({group,title,description,label,meta,links,extra});
function collections(data) {
  return {
    research: [
      ...[...data.publications.published,...data.publications.preprints,...data.publications.accepted].map(p => record('Research papers', p.title, p.description, `${p.status} · ${p.year}`, [p.authors,p.venue,p.date].filter(Boolean).join(' · '), paperLink(p))),
      ...data.publications.inProgress.map(p => record('Ongoing & forthcoming work',p.title,p.description,p.status,'Working topic; final title and journal details to follow.'))
    ],
    projects: [
      ...data.projects.featured.map(p => record('Featured applications',p.name,p.description,p.category,p.award || '',external(p.repository,'View code',`View ${p.name} code`)+external(p.demo,'Live project',`Open ${p.name}`))),
      ...data.projects.archive.map(p => record('Project archive',p.name,p.description,'Applied AI','',external(p.repository,'View code',`View ${p.name} code`)))
    ],
    competitions: [
      ...data.competitions.kaggle.map(p => record('Kaggle',p.name,`${p.rank} of ${p.teams} teams`,p.year,'',external(p.url,p.url.includes('/ibrahimqasimi/') ? 'View Kaggle results' : 'Open competition',`View ${p.name} on Kaggle`),medal(p))),
      ...data.competitions.hackathons.map(p => record('Hackathons',p.name,p.description,p.result || 'Hackathon','')),
      ...data.competitions.coding.map(p => record('Coding competitions',p.name,p.description,'Competitive programming'))
    ],
    education: data.education.map(p => record('Education',p.degree,p.description,p.dates,`${p.institution} · ${p.status} · CGPA ${p.cgpa}`,'',`<p class="entry-courses">${p.courses.map(escapeHTML).join(' · ')}</p><p class="entry-description">${escapeHTML(p.highlights)}</p>`)),
    background: [
      record('About',data.profile.name,data.profile.bio,data.profile.location,data.profile.role),
      ...data.experience.map(p => record('Professional experience',`${p.role} · ${p.organization}`,p.description,p.dates,`${p.type} · ${p.location}`,'',`<ul>${p.responsibilities.map(item=>`<li>${escapeHTML(item)}</li>`).join('')}</ul>`)),
      ...data.skills.map(p => record('Technical practice',p.category,p.items.join(' · '),'Tools & methods'))
    ],
    community: [
      ...data.community.map(p => record('Community & mentoring',p.name,p.description,p.role,p.dates || '',external(p.url,'Explore',`Explore ${p.name}`))),
      ...data.publications.writing.map(p => record('Technical writing',p.title,p.topic,p.date,'',external(p.url,p.url.includes('medium.com/@ibrahim313') ? 'Visit Medium profile' : 'Read article',p.url.includes('medium.com/@ibrahim313') ? `Find ${p.title} on Medium` : `Read ${p.title}`)))
    ]
  };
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
    const filtered = items[state.view].filter(item => [item.title,item.description,item.label,item.meta,item.group,item.extra.replace(/<[^>]*>/g,' ')].join(' ').toLowerCase().includes(query));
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
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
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
  else document.querySelector('#research-list').innerHTML = '<p>Read my research on <a class="text-link" href="https://scholar.google.com/citations?user=vo4psiEAAAAJ">Google Scholar</a>, or reload this page to explore the collection.</p>';
  console.error('The portfolio collection could not load.', error);
}
