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
const selected = document.querySelector('#selected-works');

const ccfA = new Set(['IEEE TPAMI', 'IJCV', 'IEEE TIP', 'IEEE TIFS', 'CVPR', 'ICCV', 'ICML', 'NeurIPS', 'AAAI', 'IJCAI', 'ACM MM']);
const highlights = [
  { id: 2, summary: 'Separates shared and domain-specific prompt information using language guidance to improve generalization to unseen domains.', figure: ['padg-figure-2.png', 2085, 1131, 'PADG framework', 'https://arxiv.org/pdf/2507.02288#page=4', 'Figure 2 · Author manuscript'] },
  { id: 3 },
  { id: 4 },
  { id: 5 },
  { id: 6, summary: 'Aligns global and part-level cues across visible and infrared images and refines noisy pseudo-labels.', figure: ['salcr-figure-2.png', 1998, 1116, 'SALCR framework', 'https://arxiv.org/pdf/2504.19244#page=6', 'Figure 2 · Author manuscript'], code: 'https://github.com/FranklinLingfeng/code-for-SALCR' },
  { id: 8 },
  { id: 17, summary: 'Separates shared and task-specific LoRA updates to reuse prior knowledge and reduce interference.', figure: ['loda-figure-2.png', 1962, 882, 'LoDA framework', 'https://arxiv.org/pdf/2603.00191#page=3', 'Figure 2 · ICML paper'], code: 'https://github.com/HHHLF/LoDA_ICML2026' },
  { id: 16 },
  { id: 18, summary: 'Separates detection-head supervision from backbone distillation to reduce interference when learning new classes.', figure: ['fachd-figure-1.png', 2010, 678, 'FaCHD-RPSC framework', 'https://openaccess.thecvf.com/content/CVPR2026/papers/Yin_Incremental_Object_Detection_via_Future-Aware_Decoupled_Cross-Head_Distillation_CVPR_2026_paper.pdf#page=4', 'Figure 1 · CVPR paper'] },
  { id: 1, summary: 'Combines global and local body features with an improved triplet loss for person re-identification.' },
];

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function normalize(value) {
  return value.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function linkedText(label, url) {
  if (!url) return element('span', '', label);
  const link = element('a', '', label);
  link.href = url;
  return link;
}

function authorNames(paper) {
  const line = element('p', 'authors');
  paper.authors.forEach((author, index) => {
    if (index) line.append(', ');
    line.append(author === 'De Cheng' ? element('strong', '', author) : author);
    const role = paper.roles?.[author];
    if (role) {
      const mark = element('sup', 'author-role', role === 'Corresponding Author' ? '∗' : '†');
      mark.title = role;
      mark.setAttribute('aria-label', role);
      line.append(mark);
    }
  });
  return line;
}

function venueLabel(paper, showYear = false) {
  const venue = element('span', 'venue', showYear ? `${paper.venue} ${paper.year}` : paper.venue);
  if (ccfA.has(paper.venue)) venue.append(element('span', 'venue-rank', 'CCF A'));
  return venue;
}

function renderHighlights() {
  const byId = new Map(publications.map((paper) => [paper.id, paper]));
  for (const { id, summary, figure, code } of highlights) {
    const paper = byId.get(id);
    const article = element('article', figure ? 'work' : 'work work-text');
    const details = element('div', 'work-detail');
    const meta = element('p', 'paper-meta');
    meta.append(venueLabel(paper, true));
    if (id === 1) {
      const citations = linkedText('1,600+ Google Scholar citations', 'https://web.xidian.edu.cn/dcheng/');
      citations.className = 'citation-note';
      citations.title = 'Citation count reported on the Xidian University profile';
      meta.append(citations);
    }
    const title = element('h3');
    title.append(linkedText(paper.title, paper.url));
    details.append(meta, title, authorNames(paper));
    if (summary) details.append(element('p', 'work-summary', summary));
    if (code) {
      const links = element('p', 'paper-links');
      links.append(linkedText('Code', code));
      details.append(links);
    }
    if (figure) {
      const [file, width, height, alt, source, caption] = figure;
      const image = element('img', 'work-art');
      const preview = linkedText('', `assets/${file}`);
      preview.className = 'figure-preview';
      preview.target = '_blank';
      preview.rel = 'noopener';
      preview.setAttribute('aria-label', `Open the full-size ${alt} figure in a new tab`);
      Object.assign(image, { src: preview.href, width, height, alt, loading: 'lazy' });
      preview.append(image);
      const fig = element('figure', 'work-figure');
      const figcaption = element('figcaption');
      figcaption.append(linkedText(caption, source));
      fig.append(preview, figcaption);
      article.append(fig);
    }
    article.append(details);
    selected.append(article);
  }
}

function renderPubs() {
  const terms = normalize(search.value).split(/\s+/).filter(Boolean);
  const filtered = publications.filter(({ year, type, venue, title, authors, alias = '' }) => {
    const corpus = normalize(`${year} ${venue} ${title} ${authors.join(' ')} ${alias} ${ccfA.has(venue) ? 'CCF A' : ''}`);
    return (!yearFilter.value || String(year) === yearFilter.value)
      && (!typeFilter.value || type === typeFilter.value)
      && terms.every((term) => corpus.includes(term));
  });

  const content = document.createDocumentFragment();
  const byYear = new Map();
  for (const paper of filtered) {
    const { year, title, url } = paper;
    if (!byYear.has(year)) {
      const group = element('div', 'pub-group');
      const list = element('ul');
      group.append(element('h3', '', String(year)), list);
      content.append(group);
      byYear.set(year, list);
    }
    const item = element('li', 'pub-item');
    const description = element('div');
    const titleNode = linkedText(title, url);
    titleNode.className = 'pub-title';
    description.append(titleNode, authorNames(paper));
    item.append(venueLabel(paper), description);
    byYear.get(year).append(item);
  }

  if (!filtered.length) content.append(element('p', 'empty', 'No publications match. Try a different term or clear the filters.'));
  results.replaceChildren(content);
  count.textContent = `${filtered.length} ${filtered.length === 1 ? 'publication' : 'publications'}`;
  scheduleSectionSync();
}

if (typeof publications !== 'undefined') {
  renderHighlights();
  const years = [...new Set(publications.map(({ year }) => year))].sort((a, b) => b - a);
  years.forEach((year) => yearFilter.add(new Option(String(year), String(year))));
  controls.hidden = false;
  search.addEventListener('input', renderPubs);
  [yearFilter, typeFilter].forEach((filter) => filter.addEventListener('change', renderPubs));
  controls.addEventListener('submit', (event) => event.preventDefault());
  controls.addEventListener('reset', () => requestAnimationFrame(renderPubs));
  renderPubs();
}
scheduleSectionSync();
