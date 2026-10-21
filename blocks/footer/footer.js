import { getConfig, getMetadata } from '../../scripts/ak.js';
import { loadFragment } from '../fragment/fragment.js';

const FOOTER_PATH = '/fragments/nav/footer';

/**
 * Link groups, authored as headings + lists:
 *   #### About Gartner        ← group (spans two columns on desktop)
 *   ##### Who We Are          ← column heading
 *   - [About Us](…)           ← links
 */
function decorateGroups(section) {
  const content = section.querySelector('.default-content') || section;
  const groups = document.createElement('div');
  groups.className = 'footer-groups';
  let group;
  let cols;
  let col;
  [...content.children].forEach((el) => {
    if (el.tagName === 'H4') {
      group = document.createElement('div');
      group.className = 'footer-group';
      el.className = 'footer-group-heading';
      cols = document.createElement('div');
      cols.className = 'footer-columns';
      group.append(el, cols);
      groups.append(group);
      col = null;
    } else if (el.tagName === 'H5' && cols) {
      col = document.createElement('div');
      col.className = 'footer-column';
      el.className = 'footer-column-heading';
      col.append(el);
      cols.append(col);
    } else if (el.tagName === 'UL' && (col || cols)) {
      el.className = 'footer-links';
      (col || cols).append(el);
    }
  });
  if (groups.children.length) content.replaceChildren(groups);
}

// Logo + a list of social icons (each image's alt names the network).
function decorateBrand(section) {
  section.classList.add('section-brand');
  section.querySelector('ul')?.classList.add('footer-social');
  section.querySelectorAll('.footer-social img').forEach((img) => {
    img.closest('li')?.setAttribute('title', img.alt);
  });
}

/**
 * loads and decorates the footer
 * @param {Element} el The footer element
 */
export default async function init(el) {
  const { locale } = getConfig();
  const path = getMetadata('footer-path') || FOOTER_PATH;
  const fragment = await loadFragment(`${locale.prefix}${path}`);
  fragment.classList.add('footer-content');

  const sections = [...fragment.querySelectorAll(':scope > .section')];
  // Last section: legal links + copyright line.
  const legal = sections.pop();
  legal?.classList.add('section-legal');
  sections.forEach((section) => {
    if (section.querySelector('h4')) {
      section.classList.add('section-groups');
      decorateGroups(section);
    } else {
      decorateBrand(section);
    }
  });
  el.append(fragment);
}
