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
  { id: 3, figure: ['iifr-framework.png', 2400, 1739, 'IIFR overview of identity and interference factor isolation', 'https://github.com/yblTech/IIFR-CCReID#framework-overview', 'Framework · Authors’ repository'] },
  { id: 4, figure: ['cuo-framework.png', 1752, 604, 'CUO framework for cumulative unified optimization of LoRA and the classifier', 'https://doi.org/10.1109/TPAMI.2026.3724818', 'Framework · IEEE TPAMI paper'] },
  { id: 5, figure: ['vpt-nsp2pp-framework.png', 1666, 504, 'VPT-NSP2++ framework for visual prompt tuning with orthogonal gradient projection', 'https://doi.org/10.1109/TPAMI.2025.3642298', 'Framework · IEEE TPAMI paper'] },
  { id: 6, summary: 'Aligns global and part-level cues across visible and infrared images and refines noisy pseudo-labels.', figure: ['salcr-figure-2.png', 1998, 1116, 'SALCR framework', 'https://arxiv.org/pdf/2504.19244#page=6', 'Figure 2 · Author manuscript'], code: 'https://github.com/FranklinLingfeng/code-for-SALCR' },
  { id: 8, figure: ['h2h-figure-2.png', 1660, 642, 'Framework for modality-unified label transfer and modality-invariant representation learning', 'https://arxiv.org/pdf/2402.00672#page=5', 'Figure 2 · Author manuscript'] },
  { id: 17, summary: 'Separates shared and task-specific LoRA updates to reuse prior knowledge and reduce interference.', figure: ['loda-figure-2.png', 1962, 882, 'LoDA framework', 'https://arxiv.org/pdf/2603.00191#page=3', 'Figure 2 · ICML paper'], code: 'https://github.com/HHHLF/LoDA_ICML2026' },
  { id: 16, figure: ['sikd-figure-3.png', 1818, 827, 'SIKD training pipeline and spatial symbiosis distillation', 'https://arxiv.org/pdf/2607.13452#page=4', 'Figure 3 · Author manuscript'] },
  { id: 13, summary: 'Aligns task-specific feature spaces and uses task confidence to combine adapters for more robust continual learning.', figure: ['ckaa-figure-3.png', 1732, 840, 'CKAA framework: dual-level knowledge alignment and task-confidence-guided adapter aggregation', 'https://arxiv.org/pdf/2507.09471#page=3', 'Figure 3 · Author manuscript'] },
  { id: 1, summary: 'Combines global and local body features with an improved triplet loss for person re-identification.', figure: ['triplet-figure-2.png', 968, 805, 'Triplet training framework with shared multi-channel CNNs', 'https://openaccess.thecvf.com/content_cvpr_2016/papers/Cheng_Person_Re-Identification_by_CVPR_2016_paper.pdf#page=3', 'Figure 2 · CVPR paper'] },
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
    line.append(author === 'De Cheng' ? element('strong', 'featured-author', author) : author);
    const role = paper.roles?.[author];
    if (role) {
      const corresponding = role === 'Corresponding Author';
      const label = corresponding ? 'Corresponding author' : 'Co-first author';
      const mark = element('sup', corresponding ? 'author-role author-role-email' : 'author-role', corresponding ? '✉︎' : '†');
      mark.title = label;
      mark.setAttribute('role', 'img');
      mark.setAttribute('aria-label', label);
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

const olderGroup = 'Before 2022';
const publicationGroup = (year) => year < 2022 ? olderGroup : String(year);

function renderPubs() {
  const terms = normalize(search.value).split(/\s+/).filter(Boolean);
  const filtered = publications.filter(({ year, type, venue, title, authors, alias = '' }) => {
    const corpus = normalize(`${year} ${venue} ${title} ${authors.join(' ')} ${alias} ${ccfA.has(venue) ? 'CCF A' : ''}`);
    return (!yearFilter.value || publicationGroup(year) === yearFilter.value)
      && (!typeFilter.value || type === typeFilter.value)
      && terms.every((term) => corpus.includes(term));
  });

  const content = document.createDocumentFragment();
  const byYear = new Map();
  for (const paper of filtered) {
    const { year, title, url } = paper;
    const yearGroup = publicationGroup(year);
    if (!byYear.has(yearGroup)) {
      const group = element('div', 'pub-group');
      const list = element('ul');
      group.append(element('h3', '', yearGroup), list);
      content.append(group);
      byYear.set(yearGroup, list);
    }
    const item = element('li', 'pub-item');
    const description = element('div');
    const titleNode = linkedText(title, url);
    titleNode.className = 'pub-title';
    description.append(titleNode);
    if (paper.forthcoming) description.append(element('span', 'venue-rank', 'Forthcoming'));
    description.append(authorNames(paper));
    item.append(venueLabel(paper, yearGroup === olderGroup || paper.forthcoming), description);
    byYear.get(yearGroup).append(item);
  }

  if (!filtered.length) content.append(element('p', 'empty', 'No publications match. Try a different term or clear the filters.'));
  results.replaceChildren(content);
  count.textContent = `${filtered.length} ${filtered.length === 1 ? 'publication' : 'publications'}`;
  scheduleSectionSync();
}

if (typeof publications !== 'undefined') {
  renderHighlights();
  const sortedYears = publications.map(({ year }) => year).sort((a, b) => b - a);
  const years = new Set(sortedYears.map(publicationGroup));
  years.forEach((year) => yearFilter.add(new Option(year, year)));
  controls.hidden = false;
  search.addEventListener('input', renderPubs);
  [yearFilter, typeFilter].forEach((filter) => filter.addEventListener('change', renderPubs));
  controls.addEventListener('submit', (event) => event.preventDefault());
  controls.addEventListener('reset', () => requestAnimationFrame(renderPubs));
  renderPubs();
}
scheduleSectionSync();
