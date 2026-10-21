import { getConfig, getMetadata } from '../../scripts/ak.js';
import { loadFragment } from '../fragment/fragment.js';
import { SPARKLE_SVG } from '../../scripts/sparkle-icon.js';

const { locale } = getConfig();

const HEADER_PATH = '/fragments/nav/header';
const SVG_NS = 'http://www.w3.org/2000/svg';

const ICONS = {
  search: 'M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15zm5.3-2.2L21 21',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M5 5l14 14M19 5L5 19',
};

function icon(name) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('header-icon', `header-icon-${name}`);
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', ICONS[name]);
  svg.append(path);
  return svg;
}

/* ---------- menus ---------- */

function closeAllMenus(header) {
  header.querySelectorAll('.main-nav-item.is-open').forEach((li) => {
    li.classList.remove('is-open');
    li.querySelector(':scope > .main-nav-link')?.setAttribute('aria-expanded', 'false');
  });
}

function toggleMenu(header, li) {
  const open = li.classList.contains('is-open');
  closeAllMenus(header);
  if (open) return;
  li.classList.add('is-open');
  li.querySelector(':scope > .main-nav-link')?.setAttribute('aria-expanded', 'true');
}

/**
 * One top-level nav item, authored as `<li>[link|text]<ul>…</ul></li>`. An
 * item with a sub-list becomes a disclosure button + dropdown panel; sub-items
 * that carry their own list become column headings (a mega menu).
 */
let menuId = 0;
function decorateNavItem(header, li) {
  li.classList.add('main-nav-item');
  const label = li.querySelector(':scope > p') || li;
  const link = label.querySelector(':scope > a');
  const list = li.querySelector(':scope > ul');
  const text = (link?.textContent || [...label.childNodes]
    .filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent).join('')).trim();

  if (!list) {
    const a = link || document.createElement('a');
    a.className = 'main-nav-link';
    if (!link) a.textContent = text;
    if (label === li) li.replaceChildren(a); else label.replaceWith(a);
    return;
  }

  menuId += 1;
  const panel = document.createElement('div');
  panel.className = 'nav-menu';
  panel.id = `nav-menu-${menuId}`;
  const inner = document.createElement('div');
  inner.className = 'nav-menu-inner';
  const isMega = !!list.querySelector(':scope > li > ul');
  list.className = isMega ? 'nav-menu-columns' : 'nav-menu-links';
  if (isMega) {
    list.querySelectorAll(':scope > li').forEach((col) => {
      const head = col.querySelector(':scope > p, :scope > a');
      head?.classList.add('nav-menu-heading');
      if (col.querySelector('li > strong, li > a.btn')) col.classList.add('nav-menu-featured');
    });
  }
  // "**Title** description": one link with a bold title over a muted line.
  // (ak.js has usually already unwrapped the <strong> into `a.btn`.)
  list.querySelectorAll('li').forEach((item) => {
    const title = item.querySelector(':scope > strong > a, :scope > a.btn');
    const desc = title && item.querySelector(':scope > a:not(.btn)');
    if (!desc) return;
    const a = document.createElement('a');
    a.href = title.href;
    a.className = 'nav-menu-card';
    a.innerHTML = '<span class="nav-menu-card-title"></span><span class="nav-menu-card-desc"></span>';
    a.firstElementChild.textContent = title.textContent.trim();
    a.lastElementChild.textContent = desc.textContent.trim();
    item.replaceChildren(a);
  });
  // The authored top-level link (if any) becomes the panel's "overview" link.
  if (link) {
    const overview = document.createElement('a');
    overview.className = 'nav-menu-overview';
    overview.href = link.href;
    overview.textContent = `${text} overview`;
    inner.append(overview);
  }
  inner.append(list);
  panel.append(inner);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'main-nav-link';
  btn.textContent = text;
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', panel.id);
  btn.addEventListener('click', () => toggleMenu(header, li));
  if (label === li) {
    li.querySelectorAll(':scope > :not(ul)').forEach((n) => n.remove());
    [...li.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).forEach((n) => n.remove());
    li.prepend(btn);
  } else {
    label.replaceWith(btn);
  }
  li.append(panel);
}

function buildNav(header, section) {
  const list = section?.querySelector('ul');
  if (!list) return null;
  const nav = document.createElement('nav');
  nav.className = 'header-nav';
  nav.setAttribute('aria-label', 'Main');
  list.className = 'main-nav-list';
  [...list.children].forEach((li) => decorateNavItem(header, li));
  nav.append(list);
  return nav;
}

/* ---------- brand / utility / CTA ---------- */

function buildBrand(section) {
  const brand = document.createElement('a');
  brand.className = 'header-brand';
  brand.href = section?.querySelector('a')?.getAttribute('href') || '/';
  brand.setAttribute('aria-label', 'Gartner home');
  // The first image is the logo for the white header (a second, reversed one is ignored).
  const pic = section?.querySelector('picture, img');
  if (pic) {
    const img = pic.querySelector('img') || pic;
    img.loading = 'eager';
    img.alt = '';
    brand.append(pic);
  } else {
    brand.textContent = 'Gartner';
  }
  return brand;
}

function buildSearch(hint) {
  const form = document.createElement('form');
  form.className = 'header-search';
  form.setAttribute('role', 'search');
  form.action = '/en/search';
  // WebMCP: lets AI agents call the search form as a tool.
  form.setAttribute('toolname', 'search_or_ask');
  form.setAttribute('tooldescription', 'Search Gartner or ask the Gartner Concierge a question about insights, research tools, conferences or services. Opens the concierge with the answer.');
  form.innerHTML = '<label><span class="a11y">Search or ask Gartner</span><input type="search" name="keywords" placeholder="Search or ask a question" autocomplete="off" toolparamdescription="A topic or question, e.g. how should a CIO prioritize AI investments"></label>';
  // Search is answered by the Brand Concierge (grounded on gartner.com), not a results page.
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = form.keywords.value.trim();
    if (!q) return;
    form.keywords.value = '';
    form.classList.remove('is-open');
    import('../../scripts/brand-concierge-trigger.js').then(({ default: open }) => open(q));
  });
  if (hint) {
    hint.className = 'header-search-hint';
    form.append(hint);
  }
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'header-search-toggle';
  toggle.setAttribute('aria-label', 'Search');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.append(icon('search'));
  toggle.addEventListener('click', () => {
    const open = form.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    if (open) form.querySelector('input').focus();
  });
  const li = document.createElement('li');
  li.className = 'header-utility-search';
  li.append(toggle, form);
  return li;
}

/**
 * Utility list. A plain-text item is the search hint ("Gartner client? Log in
 * for personalized search results.") and a bold link is the CTA; both are
 * lifted out — the CTA moves into the main row.
 */
// Brand Concierge trigger (sparkle icon); opens the shared widget on demand.
function conciergeButton(className) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `header-concierge ${className}`;
  btn.setAttribute('aria-label', 'Ask the Gartner Concierge');
  btn.innerHTML = SPARKLE_SVG;
  btn.querySelector('svg')?.classList.add('header-icon');
  btn.addEventListener('click', async () => {
    const { default: open } = await import('../../scripts/brand-concierge-trigger.js');
    open();
  });
  return btn;
}

function buildUtility(section, cta) {
  const list = section?.querySelector('ul') || document.createElement('ul');
  list.className = 'header-utility-list';
  let hint;
  [...list.children].forEach((li) => {
    // ak.js has already turned a bold link into `a.btn` (and dropped the <strong>)
    const strong = li.querySelector('a.btn, strong a');
    if (strong) {
      cta.prepend(strong);
      li.remove();
    } else if (!li.querySelector('a')) {
      hint = document.createElement('p');
      hint.textContent = li.textContent.trim();
      li.remove();
    }
  });
  const concierge = document.createElement('li');
  concierge.className = 'header-utility-concierge';
  concierge.append(conciergeButton('header-concierge-utility'));
  list.prepend(buildSearch(hint), concierge);
  const bar = document.createElement('div');
  bar.className = 'header-utility';
  bar.append(list);
  return bar;
}

// Optional 4th section: a CTA link + note ("or call 1 800 213 4848").
function buildCta(section) {
  const cta = document.createElement('div');
  cta.className = 'header-cta';
  const link = section?.querySelector('a:not([href^="tel:"])');
  if (link) cta.append(link);
  const note = [...(section?.querySelectorAll('p') || [])].find((p) => p.textContent.trim());
  if (note) {
    note.className = 'header-cta-note';
    cta.append(note);
  }
  return cta;
}

function buildToggle(header) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'header-toggle';
  btn.setAttribute('aria-label', 'Open menu');
  btn.setAttribute('aria-expanded', 'false');
  btn.append(icon('menu'), icon('close'));
  btn.addEventListener('click', () => {
    const open = header.classList.toggle('is-mobile-open');
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('nav-open', open);
  });
  return btn;
}

/**
 * Header fragment (/fragments/nav/header):
 *   1. logo image
 *   2. main nav list (nested lists → dropdowns; "**Title** description" items)
 *   3. utility list (About, Newsroom, …, a plain-text search hint, **Get Started**)
 *   4. optional: CTA link + note ("or call 1 800 213 4848")
 * @param {Element} el The header element
 */
export default async function init(el) {
  // `header` metadata is the block name (ak.js); the fragment path is its own key.
  const path = getMetadata('header-path') || HEADER_PATH;
  const fragment = await loadFragment(`${locale.prefix}${path}`);
  const [brandSection, navSection, utilitySection, ctaSection] = fragment.querySelectorAll(':scope > .section');

  const cta = buildCta(ctaSection);
  const utility = buildUtility(utilitySection, cta);
  cta.querySelector('a')?.classList.add('btn', 'btn-primary');

  const main = document.createElement('div');
  main.className = 'header-main';
  const nav = buildNav(el, navSection);
  main.append(buildBrand(brandSection));
  if (nav) main.append(nav);
  main.append(cta, conciergeButton('header-concierge-mobile'), buildToggle(el));

  const content = document.createElement('div');
  content.className = 'header-content';
  content.append(utility, main);
  el.append(content);

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.main-nav-item')) closeAllMenus(el);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = el.querySelector('.main-nav-item.is-open > .main-nav-link');
    closeAllMenus(el);
    open?.focus();
  });
}
