// Particles: the photo you leave breaks into small squares that fly away.
add('particles', {
  fx: 1, hide: 1, loop: 1,
  set(s, i, old) {
    const img = i !== old && !reduce && s.slides[old].querySelector('img');
    if (!img?.complete || !s.track.clientWidth) return;
    const COLS = 16, ROWS = 9, sx = i === (old + 1) % s.slides.length ? 1 : -1;
    const w = s.track.clientWidth, h = s.track.clientHeight;
    // Match object-fit: cover, so the squares line up with the photo.
    const zoom = Math.max(w / img.naturalWidth, h / img.naturalHeight), bw = img.naturalWidth * zoom, bh = img.naturalHeight * zoom;
    s.dust?.remove();
    const dust = s.dust = el('div', 'ts__dust');
    dust.setAttribute('aria-hidden', 'true');
    for (let k = 0; k < COLS * ROWS; k++) {
      const c = k % COLS, r = k / COLS | 0, bit = el('i');
      bit.style.background = `url(${JSON.stringify(img.currentSrc || img.src)}) ${(w - bw) / 2 - c * w / COLS}px ${(h - bh) / 2 - r * h / ROWS}px / ${bw}px ${bh}px`;
      dust.append(bit);
      const far = 40 + Math.random() * 160, angle = Math.random() * 6.28;
      bit.animate(
        { transform: ['none', `translate(${Math.cos(angle) * far + sx * 90}px, ${Math.sin(angle) * far - 40}px) rotate(${Math.random() * 300 - 150}deg) scale(0)`], opacity: [1, 1, 0] },
        { duration: 750, delay: (sx > 0 ? c : COLS - c) * 26 + Math.random() * 160, easing: 'cubic-bezier(.4,0,.8,.6)', fill: 'both' }
      );
    }
    s.track.append(dust);
    setTimeout(() => dust.remove(), 1400);
  }
});
