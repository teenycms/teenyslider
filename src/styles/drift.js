// Drift: photos of different heights float slowly past, for ever. There is a pause button,
// and with reduced motion on it is a row you scroll yourself. data-speed is in pixels a second (default 30).
add('drift', {
  make(s) {
    const { root, slides } = s, view = el('div', 'ts__view'), track = el('div', 'ts__track');
    track.append(...slides);
    if (!reduce) track.append(...slides.map(x => {
      const c = twin(x); // a second set, so the loop has no gap
      c.setAttribute('aria-hidden', 'true');
      c.inert = true;
      return c;
    }));
    view.append(track);
    root.append(view);
    if (reduce) return;
    const pause = button('ts__pause', 'Pause photos');
    pause.onclick = () => pause.setAttribute('aria-label', (root.classList.toggle('is-stopped') ? 'Play' : 'Pause') + ' photos');
    view.append(pause);
    new ResizeObserver(() => root.style.setProperty('--ts-time', track.scrollWidth / 2 / (+root.dataset.speed || 30) + 's')).observe(track);
  }
});
