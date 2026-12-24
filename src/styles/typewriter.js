// Typewriter: types each slide's text, then deletes it and types the next.
// It plays once and stops on the last word; data-loop repeats it with a pause button.
// data-autoplay sets how long a word stays (default 1800 ms). Screen readers hear every word once.
add('typewriter', {
  bare: 1,
  make(s) {
    const { root, slides, o } = s;
    const words = slides.map(x => x.textContent.trim());
    const out = el('span', 'ts__type');
    const sr = el('span', 'ts-sr');
    sr.textContent = words.join(', ').replace(/([.!?,;:]), /g, '$1 ');
    out.setAttribute('aria-hidden', 'true');
    slides.forEach(x => (x.hidden = true));
    root.append(sr, out);
    if (reduce || words.length < 2) return (out.textContent = words[o.loop ? 0 : words.length - 1] || '');
    const hold = o.autoplay || 1800;
    let w = 0, c = 0, del = 0, t, paused;
    const tick = () => {
      if (!root.isConnected) return; // taken off the page
      const word = words[w];
      if (!del) {
        out.textContent = word.slice(0, ++c);
        if (c < word.length) return (t = setTimeout(tick, 70));
        if (!o.loop && w === words.length - 1) return;
        del = 1;
        return (t = setTimeout(tick, hold));
      }
      out.textContent = word.slice(0, --c);
      if (c > 0) return (t = setTimeout(tick, 35));
      del = 0;
      w = (w + 1) % words.length;
      t = setTimeout(tick, 300);
    };
    if (o.loop) {
      const pause = button('ts__pause', 'Pause typing');
      pause.onclick = () => {
        paused = root.classList.toggle('is-stopped');
        pause.setAttribute('aria-label', (paused ? 'Play' : 'Pause') + ' typing');
        clearTimeout(t);
        if (!paused) tick();
      };
      root.append(pause);
    }
    // Start typing when it first scrolls into view.
    new IntersectionObserver(([e], io) => {
      if (e.isIntersecting) { io.disconnect(); t || paused || tick(); } // unless Play already started it
    }).observe(root);
  }
});
