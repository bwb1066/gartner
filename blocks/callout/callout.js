/**
 * Callout — a full-width promotional band (gartner.com "Featured Tool"):
 * heading, blurb, CTA on a blue gradient. An image (its own cell, or a
 * paragraph holding only an image) becomes the band's background art.
 */
export default function init(el) {
  const panel = document.createElement('div');
  panel.className = 'callout-panel';
  const body = document.createElement('div');
  body.className = 'callout-body';
  let art;
  el.querySelectorAll(':scope > div > div').forEach((cell) => {
    [...cell.children].forEach((child) => {
      const isArt = child.querySelector('picture') && !child.textContent.trim();
      if (isArt) {
        art ??= document.createElement('div');
        art.className = 'callout-art';
        art.append(child);
      } else {
        body.append(child);
      }
    });
  });
  if (art) {
    el.closest('.section')?.classList.add('has-callout-art');
    el.prepend(art);
  }
  panel.append(body);
  el.append(panel);
  el.querySelectorAll(':scope > div:not(.callout-art, .callout-panel)').forEach((d) => d.remove());
}
