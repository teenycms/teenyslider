// Parallax: the photo moves slower than the slide. Elements with data-depth float over it:
// 1 moves with the slide, 2 moves ahead of it, 0.5 lags behind.
add('parallax', {
  init(s) {
    const { track, slides } = s;
    slides.forEach(x => x.querySelectorAll('[data-depth]').forEach(l => l.style.setProperty('--depth', (parseFloat(l.dataset.depth) || 1) - 1)));
    if (reduce) return;
    // --p is how far a slide is from the middle: 0 in view, 1 a full slide to the right, -1 to the left.
    s.shift = () => {
      const v = track.getBoundingClientRect();
      if (v.width) slides.forEach(x => x.style.setProperty('--p', Math.max(-1, Math.min(1, (x.getBoundingClientRect().left - v.left) / v.width)).toFixed(4)));
    };
    track.addEventListener('scroll', s.shift, { passive: true });
  },
  set: s => s.shift?.()
});
