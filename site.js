'use strict';

const navLinks = [...document.querySelectorAll('nav a[href^="#"]')];
const navSections = navLinks.map((link) => document.querySelector(link.hash));
const header = document.querySelector('.site-header');
let scheduled = false;

function syncCurrentSection() {
  const readingLine = header.getBoundingClientRect().bottom + 72;
  let activeIndex = 0;
  for (let i = 0; i < navSections.length; i += 1) {
    if (navSections[i].getBoundingClientRect().top <= readingLine) activeIndex = i;
  }
  navLinks.forEach((link, index) => {
    if (index === activeIndex) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  scheduled = false;
}

function scheduleSectionSync() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(syncCurrentSection);
}

window.addEventListener('scroll', scheduleSectionSync, { passive: true });
window.addEventListener('resize', scheduleSectionSync);

const controls = document.querySelector('#pub-controls');
const search = document.querySelector('#pub-search');
const yearFilter = document.querySelector('#pub-year');
const typeFilter = document.querySelector('#pub-type');
const results = document.querySelector('#pub-list');
const count = document.querySelector('#pub-count');

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function normalize(value) {
  return value.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function renderPubs() {
  const terms = normalize(search.value).split(/\s+/).filter(Boolean);
  const filtered = publications.filter(([year, type, venue, title, authors, , aliases = '']) => {
    const corpus = normalize(`${year} ${venue} ${title} ${authors} ${aliases}`);
    return (!yearFilter.value || String(year) === yearFilter.value)
      && (!typeFilter.value || type === typeFilter.value)
      && terms.every((term) => corpus.includes(term));
  });

  const content = document.createDocumentFragment();
  const byYear = new Map();
  for (const [year, , venue, title, authors, url] of filtered) {
    if (!byYear.has(year)) {
      const group = element('div', 'pub-group');
      const list = element('ul');
      group.append(element('h3', '', String(year)), list);
      content.append(group);
      byYear.set(year, list);
    }
    const item = element('li', 'pub-item');
    const description = element('div');
    const link = element('a', '', title);
    link.href = url;
    const authorLine = element('p', 'authors');
    authors.split(', ').forEach((author, index) => {
      if (index) authorLine.append(', ');
      authorLine.append(author === 'De Cheng' ? element('strong', '', author) : author);
    });
    description.append(link, authorLine);
    item.append(element('span', 'venue', venue), description);
    byYear.get(year).append(item);
  }

  if (!filtered.length) content.append(element('p', 'empty', 'No publications match. Try a different term or clear the filters.'));
  results.replaceChildren(content);
  count.textContent = `${filtered.length} ${filtered.length === 1 ? 'publication' : 'publications'}`;
  scheduleSectionSync();
}

if (typeof publications !== 'undefined') {
  const years = [...new Set(publications.map(([year]) => year))].sort((a, b) => b - a);
  years.forEach((year) => yearFilter.add(new Option(String(year), String(year))));
  controls.hidden = false;
  search.addEventListener('input', renderPubs);
  [yearFilter, typeFilter].forEach((filter) => filter.addEventListener('change', renderPubs));
  controls.addEventListener('submit', (event) => event.preventDefault());
  controls.addEventListener('reset', () => requestAnimationFrame(renderPubs));
  renderPubs();
}
scheduleSectionSync();
