// Shared rendering keeps the introduction and the full index on the same record.
export const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export const external = (url, label, context = label) => {
  if (!url || !/^https:\/\//.test(url)) return '';
  return `<a class="text-link" href="${escapeHTML(url)}" target="_blank" rel="noopener" aria-label="${escapeHTML(context)}">${escapeHTML(label)}</a>`;
};
const links = (items, context) => (items || []).map(link => external(link.url, link.label, `${link.label}: ${context}`)).join('');
const paperMetadata = paper => [paper.authors, paper.venue, paper.date].filter(Boolean).map(escapeHTML).join(' · ');
export const paperTemplate = (paper, index) => `<details class="paper reveal">
  <summary><span class="paper-number">${String(index + 1).padStart(2,'0')}</span><div><h3>${escapeHTML(paper.title)}</h3><p class="paper-tags">${paper.tags.map(escapeHTML).join(' / ')}</p></div><div class="paper-status"><span>${escapeHTML(paper.type)}</span>${escapeHTML(paper.year)}</div><span class="expand-symbol" aria-hidden="true"><span class="when-closed">Details</span><span class="when-open">Close</span></span></summary>
  <div class="paper-body"><p>${escapeHTML(paper.summary)}</p><p class="authors">${paperMetadata(paper)}</p><p class="editorial-status">${escapeHTML(paper.status)}</p><div class="project-links">${links(paper.links, paper.title)}</div></div>
</details>`;
const collaboratorList = item => `<ul class="collaborator-list">${item.collaborators.map(person => `<li>${escapeHTML(person)}</li>`).join('')}</ul>`;
export const collaborationTemplate = item => `<article class="collaboration reveal"><p class="eyebrow">${escapeHTML(item.dates)}</p><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.summary)}</p><p class="editorial-status">${escapeHTML(item.status)}</p><details class="collaborator-details"><summary>Collaborators &amp; affiliations</summary>${collaboratorList(item)}</details></article>`;
export const educationTemplate = item => `<article class="education-layout reveal"><div><h2>${escapeHTML(item.degree)}</h2><p class="institution">${escapeHTML(item.institution)}</p><p class="affiliated-college">${escapeHTML(item.college)}</p><p class="education-dates">${escapeHTML(item.dates)}<br>${escapeHTML(item.status)}</p></div><div class="education-focus"><p class="eyebrow">RESEARCH PREPARATION</p><p>${escapeHTML(item.description)}</p><p class="degree-score"><strong>${escapeHTML(item.cgpa.split('/')[0])}</strong><span>/ 4.00 CGPA</span></p></div></article>`;
const projectLinks = item => external(item.repository,'View repository',`View ${item.name} repository`)+external(item.dataset,'Dataset on Zenodo',`View ${item.name} on Zenodo`)+external(item.demo,'Open prototype',`Open ${item.name} prototype`);
export const projectTemplate = (item, index) => `<article class="project reveal"><div class="project-top"><p class="eyebrow">${escapeHTML(item.category)}</p><span class="project-number">${String(index+1).padStart(2,'0')}</span></div><h3>${escapeHTML(item.name)}</h3><p>${escapeHTML(item.description)}</p>${item.note ? `<p class="project-note">${escapeHTML(item.note)}</p>` : ''}<div class="project-links">${projectLinks(item)}</div></article>`;
const medal = item => `<span class="medal ${['gold','silver','bronze'].includes(item.medal) ? item.medal : ''}">${escapeHTML(item.result)}</span>`;
export const resultTemplate = item => `<article class="result-row reveal"><div><h3>${escapeHTML(item.name)}</h3><p>${medal(item)}</p></div>${external(item.url,item.linkLabel,`${item.linkLabel}: ${item.name}`)}</article>`;
export const highlightTemplate = item => `<article class="highlight reveal"><p class="eyebrow">${escapeHTML(item.result || item.role)}${item.year || item.dates ? ` · ${escapeHTML(item.year || item.dates)}` : ''}</p><h3>${escapeHTML(item.name)}</h3><p>${escapeHTML(item.description)}</p>${external(item.url,item.linkLabel || 'Explore',`Explore ${item.name}`)}</article>`;
export const hackathonTemplate = item => `<article class="hackathon-item reveal"><p class="eyebrow">${escapeHTML(item.result)}</p><h4>${escapeHTML(item.name)}</h4><p>${escapeHTML(item.description)}</p>${external(item.url,'Event page',`${item.name} event page`)}</article>`;
export const experienceTemplate = item => `<article class="experience reveal"><div class="experience-header"><h3>${escapeHTML(item.organization)}</h3><p class="dates">${escapeHTML(item.dates)}</p></div><p class="role">${[item.role,item.type,item.location].filter(Boolean).map(escapeHTML).join(' · ')}</p><p class="description">${escapeHTML(item.description)}</p></article>`;
const record = (group,title,description,label='',meta='',links='',extra='') => ({group,title,description,label,meta,links,extra});
export function collections(data) {
  return {
    research: [
      ...data.publications.preprints.map(p => record('Preprints',p.title,p.summary,`${p.type} · ${p.year}`,[p.authors,p.venue,p.date].filter(Boolean).join(' · '),links(p.links,p.title),`<p class="entry-status">${escapeHTML(p.status)}</p><p class="entry-tags">${p.tags.map(escapeHTML).join(' / ')}</p>`)),
      ...data.publications.manuscripts.map(p => record('Manuscripts',p.title,p.summary,`${p.type} · ${p.year}`,p.authors,links(p.links,p.title),`<p class="entry-status">${escapeHTML(p.status)}</p><p class="entry-tags">${p.tags.map(escapeHTML).join(' / ')}</p>`)),
      ...data.collaborations.map(p => record('Research collaborations',p.title,p.summary,p.dates,p.status,'',collaboratorList(p)))
    ],
    projects: [
      ...data.projects.research.map(p => record('Research software & data',p.name,p.description,p.category,p.note,projectLinks(p))),
      ...data.projects.featured.map(p => record('Application prototypes',p.name,p.description,p.category,'',projectLinks(p))),
      ...data.projects.archive.map(p => record('Project archive',p.name,p.description,'Applied AI','',projectLinks(p)))
    ],
    competitions: [
      ...data.competitions.awards.map(p => record('Awards & recognition',p.name,p.description,[p.result,p.year].filter(Boolean).join(' · '),'',external(p.url,p.linkLabel))),
      ...data.competitions.kaggle.map(p => record('Kaggle',p.name,p.description,p.year || 'Competition result',p.rank ? `${p.rank}${p.teams ? ` of ${p.teams} teams` : ''}` : '',external(p.url,p.linkLabel,`${p.linkLabel}: ${p.name}`),medal(p))),
      ...data.competitions.hackathons.map(p => record('Hackathons',p.name,p.description,p.result,'',external(p.url,'Event page',`${p.name} event page`))),
      ...data.competitions.coding.map(p => record('Coding competitions',p.name,p.description,'Competitive programming'))
    ],
    education: data.education.map(p => record('Education',p.degree,p.description,p.dates,`${p.institution} · ${p.college}`,'',`<p class="entry-status">${escapeHTML(p.status)}</p><p class="entry-description">CGPA ${escapeHTML(p.cgpa)}</p>`)),
    background: [
      record('About',data.profile.name,data.profile.bio,data.profile.location,data.profile.role),
      ...data.experience.map(p => record('Professional experience',`${p.role} · ${p.organization}`,p.description,p.dates,[p.type,p.location].filter(Boolean).join(' · '))),
      ...data.skills.map(p => record('Technical practice',p.category,p.items.join(' · '),'Tools & methods'))
    ],
    community: [
      ...data.community.map(p => record('Community & mentoring',p.name,p.description,p.role,p.dates || '',external(p.url,'Explore',`Explore ${p.name}`))),
      ...data.publications.writing.map(p => record('Technical writing',p.title,p.topic,p.date,'',external(p.url,p.url === 'https://medium.com/@ibrahim313' ? 'Medium profile' : 'Read article')))
    ]
  };
}
export const filterRecords = (items, query) => items.filter(item => [item.title,item.description,item.label,item.meta,item.group,item.extra.replace(/<[^>]*>/g,' ')].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
