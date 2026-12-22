// Magnifier: a round lens over the photo. A mouse shows it on hover. The Magnify button keeps it on
// for touch (drag the lens) and the keyboard (arrow keys move it, Escape puts it away).
// data-zoom sets the strength (default 2.5); data-large on a slide is a bigger photo for the lens.
add('magnifier', {
  fx: 1, hide: 1, nav: 'thumb',
  init(s) {
    const { root, view, track } = s, zoom = +root.dataset.zoom || 2.5;
    const lens = s.lens = el('div', 'ts__lens'), img = s.big = el('img');
    let x = 0.5, y = 0.5, on = false;
    img.alt = '';
    lens.setAttribute('aria-hidden', 'true');
    lens.append(img);
    lens.hidden = true;
    // x and y run from 0 to 1 across the photo.
    const move = (nx, ny) => {
      x = Math.min(1, Math.max(0, nx));
      y = Math.min(1, Math.max(0, ny));
      const w = track.clientWidth, h = track.clientHeight, r = lens.clientWidth / 2;
      lens.style.left = x * w + 'px';
      lens.style.top = y * h + 'px';
      Object.assign(img.style, { width: w * zoom + 'px', height: h * zoom + 'px', left: r - x * w * zoom + 'px', top: r - y * h * zoom + 'px' });
    };
    const show = () => { lens.hidden = false; move(x, y); };
    const follow = e => {
      const r = track.getBoundingClientRect();
      lens.hidden = false;
      move((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    };
    const b = button('ts__magnify');
    b.textContent = 'Magnify';
    const toggle = v => {
      on = v;
      b.setAttribute('aria-pressed', on);
      root.classList.toggle('is-magnified', on);
      on ? show() : (lens.hidden = true);
    };
    b.onclick = () => toggle(!on);
    b.onkeydown = e => {
      if (!on) return;
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (e.key === 'Escape') toggle(false);
      if (!d) return;
      e.preventDefault(); // so the arrows move the lens and not the slides
      move(x + d[0] * 0.06, y + d[1] * 0.06);
    };
    view.addEventListener('pointermove', e => {
      if (e.target.closest('button')) { if (!on) lens.hidden = true; }
      else if (e.pointerType === 'mouse' || on) follow(e);
    });
    view.addEventListener('pointerleave', () => { if (!on) lens.hidden = true; });
    // While the lens is on, a drag moves it and does not change the slide.
    view.addEventListener('pointerdown', e => {
      if (on && !e.target.closest('button')) { e.stopPropagation(); follow(e); }
    }, true);
    s.refit = () => { if (!lens.hidden) move(x, y); };
    toggle(false);
    view.append(lens, b);
  },
  set(s, i) {
    const own = s.slides[i].querySelector('img');
    const src = s.slides[i].dataset.large || own?.currentSrc || own?.src;
    if (src && s.big.src !== src) s.big.src = src;
    s.refit();
  }
});
