// Ticker: the content runs twice so the loop is seamless.
add('ticker', {
  make(s) {
    const { root, slides } = s;
    const view = el('div', 'ts__view');
    const track = el('div', 'ts__track');
    track.append(...slides, ...slides.map(x => {
      const c = x.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      c.inert = true;
      return c;
    }));
    view.append(track);
    root.append(view);
    const speed = +root.dataset.speed || 60; // pixels per second
    new ResizeObserver(() => root.style.setProperty('--ts-time', track.scrollWidth / 2 / speed + 's')).observe(track);
  }
});
