// Comparison: products side by side. The row names stay in view while the products slide.
// Each slide is a product: a heading, then <dl><dt>Weight</dt><dd>1.2 kg</dd>...</dl>, then an optional link.
// Give every product the same rows in the same order.
add('comparison', {
  foot: 1, perView: '1 480:2 760:3',
  init(s) {
    const names = el('div', 'ts__rows');
    names.setAttribute('aria-hidden', 'true'); // screen readers hear each name next to its value
    names.append(el('span'), ...[...s.slides[0].querySelectorAll('dt')].map(dt => {
      const n = el('span');
      n.textContent = dt.textContent;
      return n;
    }));
    const rows = Math.max(...s.slides.map(x => x.querySelectorAll('dd').length + [...x.children].filter(c => c.tagName !== 'DL').length));
    s.track.style.gridTemplateRows = `repeat(${rows}, auto)`;
    s.track.prepend(names);
    // The products slide underneath the names, so the names need the colour of the page behind them.
    for (let e = s.root; e; e = e.parentElement) {
      const colour = getComputedStyle(e).backgroundColor;
      if (!/^(transparent|rgba\(.*, 0\))$/.test(colour)) { names.style.background = colour; break; }
    }
  }
});
