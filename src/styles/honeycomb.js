// Honeycomb: six-sided photos that fit together; the one you pick grows.
add('honeycomb', {
  fx: 1, side: 1, loop: 1, dots: 0,
  // Work out where every cell goes. This also runs after each change of size.
  set(s) {
    const width = s.track.clientWidth;
    if (!width || width === s.wide) return;
    s.wide = width;
    const n = s.slides.length, cols = Math.max(2, Math.min(n, Math.round(width / 190)));
    const w = width / (cols + (n > cols ? 0.5 : 0)), h = w * 1.1547; // a regular hexagon standing on its point
    s.slides.forEach((x, k) => {
      const row = k / cols | 0;
      Object.assign(x.style, { width: w + 'px', height: h + 'px', insetInlineStart: (k % cols + (row % 2) / 2) * w + 'px', top: row * h * 0.75 + 'px' });
    });
    s.track.style.height = ((Math.ceil(n / cols) - 1) * 0.75 + 1) * h + 'px';
  }
});
