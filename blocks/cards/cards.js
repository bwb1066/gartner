/**
 * Cards — a list of short items (eyebrow, title, blurb, CTA link), one per row.
 *   cards            insight list: eyebrow + linked title + arrow link (2 across)
 *   cards (tiles)    ruled feature columns (4 across), like the home hero strip
 *   cards (conferences) large titles + location line (3 across)
 *   cards (plain)    same, on a light section
 * Authored bold links become arrow text links here, not solid buttons.
 * An image (its own cell, or a paragraph holding only an image) becomes the
 * card's media; in `conferences` it fills the card behind the text.
 */
export default function init(el) {
  const list = document.createElement('ul');
  list.className = 'cards-list';
  [...el.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-item';
    const cells = [...row.children];
    cells.forEach((cell) => {
      const pic = cell.querySelector(':scope > picture, :scope > p > picture');
      if (pic && !cell.textContent.trim()) {
        cell.className = 'cards-media';
      } else {
        cell.className = 'cards-body';
        // a short line before the title is the eyebrow
        const heading = cell.querySelector('h2, h3, h4, h5, h6');
        const prev = heading?.previousElementSibling;
        if (prev?.tagName === 'P' && !prev.querySelector('a, picture')) prev.className = 'cards-eyebrow';
        heading?.classList.add('cards-title');
        cell.querySelectorAll('a.btn').forEach((a) => {
          a.className = 'cards-link';
          a.closest('p')?.classList.add('cards-cta');
        });
      }
      li.append(cell);
    });
    // gather image-only paragraphs from the body into one media slot, first
    const media = li.querySelector('.cards-media') || document.createElement('div');
    media.className = 'cards-media';
    li.querySelectorAll('.cards-body > p').forEach((p) => {
      if (p.querySelector('picture') && !p.textContent.trim()) media.append(p);
    });
    if (media.children.length) {
      li.prepend(media);
      li.classList.add('has-media');
    }
    list.append(li);
  });
  el.replaceChildren(list);
}
