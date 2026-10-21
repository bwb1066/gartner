/**
 * Carousel — one slide per row, scroll-snapped, with prev/next arrows.
 *   carousel (video)  tall rounded poster cards with a play badge; a slide
 *                     that carries a link (video URL) opens it on click.
 */
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';

function slide(row, isVideo) {
  const li = document.createElement('li');
  li.className = 'carousel-slide';
  li.append(...[...row.children].flatMap((cell) => [...cell.childNodes]));
  const link = li.querySelector('a[href]');
  if (isVideo) {
    const badge = document.createElement(link ? 'a' : 'span');
    badge.className = 'carousel-play';
    if (link) {
      badge.href = link.href;
      badge.target = '_blank';
      badge.setAttribute('aria-label', `Play ${li.querySelector('img')?.alt || 'video'}`);
      link.closest('p')?.remove();
    } else {
      badge.setAttribute('aria-hidden', 'true');
    }
    li.append(badge);
  }
  return li;
}

export default function init(el) {
  const isVideo = el.classList.contains('video');
  const track = document.createElement('ul');
  track.className = 'carousel-track';
  track.setAttribute('tabindex', '0');
  track.setAttribute('aria-label', 'Carousel');
  track.append(...[...el.children].map((row) => slide(row, isVideo)));

  const nav = document.createElement('div');
  nav.className = 'carousel-nav';
  const prev = document.createElement('button');
  const next = document.createElement('button');
  prev.type = 'button';
  next.type = 'button';
  prev.className = 'carousel-prev';
  next.className = 'carousel-next';
  prev.setAttribute('aria-label', 'Previous slide');
  next.setAttribute('aria-label', 'Next slide');
  prev.innerHTML = ARROW;
  next.innerHTML = ARROW;
  nav.append(prev, next);

  const step = () => (track.querySelector('.carousel-slide')?.offsetWidth || 300) + 40;
  prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
  next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  const sync = () => {
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  };
  track.addEventListener('scroll', sync, { passive: true });
  new ResizeObserver(sync).observe(track);

  el.replaceChildren(track, nav);
}
