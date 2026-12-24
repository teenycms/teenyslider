// Scrapbook: every photo gets a frame of its own, so a strip of tape can hold it.
add('scrapbook', {
  fx: 1, hide: 1, loop: 1,
  init: s => s.slides.forEach(x => x.querySelectorAll(':scope > img').forEach(img => {
    const snap = el('span', 'ts__snap');
    img.replaceWith(snap);
    snap.append(img);
  }))
});
