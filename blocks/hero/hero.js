function setBackgroundFocus(img) {
  const { title } = img.dataset;
  if (!title?.includes('data-focal')) return;
  delete img.dataset.title;
  const [x, y] = title.split(':')[1].split(',');
  img.style.objectPosition = `${x}% ${y}%`;
}

function decorateBackground(bg) {
  const bgPic = bg.querySelector('picture');
  if (!bgPic) return;

  const img = bgPic.querySelector('img');
  setBackgroundFocus(img);

  const vidLink = bgPic.closest('a[href*=".mp4"]');
  if (!vidLink) return;
  const video = document.createElement('video');
  video.src = vidLink.href;
  video.loop = true;
  video.muted = true;
  video.inert = true;
  video.setAttribute('playsinline', '');
  video.setAttribute('preload', 'none');
  video.load();
  video.addEventListener('canplay', () => {
    video.play();
    bgPic.remove();
  });
  vidLink.parentElement.append(video, bgPic);
  vidLink.remove();
}

function decorateForeground(fg) {
  const { children } = fg;
  for (const [idx, child] of [...children].entries()) {
    const heading = child.querySelector('h1, h2, h3, h4, h5, h6');
    // a cell holding only an image (even wrapped in a <p>) is media, not text
    const mediaOnly = child.querySelector('picture') && !child.textContent.trim();
    const text = !mediaOnly && (heading || child.querySelector('p, a, ul'));
    if (heading) {
      heading.classList.add('hero-heading');
      const detail = heading.previousElementSibling;
      if (detail) {
        detail.classList.add('hero-detail');
      }
    }
    // An image-only column makes this a split hero (gartner.com: copy left, art right).
    if (!text && child.querySelector('picture')) {
      child.classList.add('fg-media');
      child.closest('.hero').classList.add('hero-split');
    }
    // Determine foreground column types
    if (text) {
      child.classList.add('fg-text');
      if (idx === 0) {
        child.closest('.hero').classList.add('hero-text-start');
      } else {
        child.closest('.hero').classList.add('hero-text-end');
      }
    }
  }
}

/**
 * An image authored above the heading in the same cell (as on the Gartner home
 * page) is lifted into its own column, so the hero renders split: copy | art.
 */
function liftLeadImage(fg) {
  const cell = fg.firstElementChild;
  const lead = cell?.firstElementChild;
  if (fg.children.length !== 1 || !lead?.querySelector('picture')) return;
  if (lead.textContent.trim() || !cell.querySelector('h1, h2, h3')) return;
  const img = lead.querySelector('img');
  img.loading = 'eager';
  img.fetchPriority = 'high';
  const media = document.createElement('div');
  media.append(lead);
  fg.append(media);
}

export default async function init(el) {
  const rows = [...el.querySelectorAll(':scope > div')];
  const fg = rows.pop();
  liftLeadImage(fg);
  fg.classList.add('hero-foreground');
  decorateForeground(fg);
  if (rows.length) {
    const bg = rows.pop();
    bg.classList.add('hero-background');
    decorateBackground(bg);
  }
}
