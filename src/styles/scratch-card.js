// Scratch card: rub the silver off to see each slide, or press the button.
// data-cover changes the words on the silver.
add('scratch-card', {
  fx: 1, hide: 1,
  init(s) {
    const COLS = 12, ROWS = 8;
    const words = s.root.dataset.cover || 'Scratch here';
    s.covers = s.slides.map(x => {
      const c = el('canvas', 'ts__cover'), g = c.getContext('2d');
      const seen = new Set();
      let px, py;
      c.setAttribute('aria-hidden', 'true');
      const cover = () => {
        const w = c.width = x.clientWidth, h = c.height = x.clientHeight;
        if (!w || !h) return;
        const fill = g.createLinearGradient(0, 0, w, h);
        ['#b9bcc2', '#e6e8ec', '#a9adb5', '#d5d8dd'].forEach((v, k) => fill.addColorStop(k / 3, v));
        g.fillStyle = fill;
        g.fillRect(0, 0, w, h);
        g.fillStyle = '#5b5f68';
        g.font = `700 ${Math.max(16, w / 18)}px system-ui, sans-serif`;
        g.textAlign = 'center';
        g.fillText(words, w / 2, h / 2, w * 0.9);
        g.globalCompositeOperation = 'destination-out'; // from here on, drawing rubs the silver off
        g.lineWidth = Math.max(36, w / 12);
        g.lineCap = g.lineJoin = 'round';
        seen.clear();
      };
      const show = on => {
        c.classList.toggle('is-gone', on);
        if (!on) cover();
        s.label?.();
      };
      const rub = e => {
        const r = c.getBoundingClientRect(), nx = e.clientX - r.left, ny = e.clientY - r.top;
        px ??= nx;
        py ??= ny;
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(nx, ny);
        g.stroke();
        // Count the parts of the card this stroke crossed; at 40%, the rest comes off by itself.
        for (let k = 0; k <= 10; k++) {
          seen.add(((px + (nx - px) * k / 10) / r.width * COLS | 0) + ' ' + ((py + (ny - py) * k / 10) / r.height * ROWS | 0));
        }
        px = nx;
        py = ny;
        if (seen.size > COLS * ROWS * 0.4) show(true);
      };
      c.onpointerdown = e => {
        if (e.button) return;
        e.stopPropagation(); // scratching must not swipe to the next slide
        px = py = undefined;
        c.setPointerCapture(e.pointerId);
        rub(e);
      };
      c.onpointermove = e => { if (c.hasPointerCapture(e.pointerId)) rub(e); };
      new ResizeObserver(cover).observe(x);
      x.append(c);
      return { c, show };
    });
    const b = button('ts__reveal');
    b.onclick = () => {
      const { c, show } = s.covers[s.index];
      show(!c.classList.contains('is-gone'));
    };
    s.label = () => { b.textContent = s.covers[s.index].c.classList.contains('is-gone') ? 'Cover again' : 'Reveal'; };
    s.view.after(b);
  },
  set: s => s.label()
});
