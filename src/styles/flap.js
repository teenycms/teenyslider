// Split-flap: a departure board spells each slide's title (data-title, caption, heading or alt).
add('flap', {
  fx: 1, hide: 1, loop: 1,
  init(s) {
    s.titles = s.slides.map(x => (x.dataset.title || x.querySelector('figcaption,h1,h2,h3,h4')?.textContent || x.querySelector('img')?.alt || '').trim().toUpperCase().slice(0, 24));
    s.board = el('div', 'ts__board');
    s.board.setAttribute('aria-hidden', 'true');
    s.board.append(...Array.from({ length: Math.max(...s.titles.map(t => t.length)) }, () => el('span')));
    s.view.append(s.board);
  },
  // Every tile spins through random letters, then lands, left to right.
  set(s, i) {
    if (s.shown === i) return;
    s.shown = i;
    const tiles = [...s.board.children];
    const target = s.titles[i].padEnd(tiles.length);
    const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let tick = 0;
    clearInterval(s.ft);
    const step = () => {
      tick++;
      tiles.forEach((t, k) => {
        const want = target[k], now = t.textContent || ' ';
        if (now === want && (want === ' ' || tick > 4 + k)) return;
        t.textContent = tick > 4 + k || reduce ? want : ABC[Math.random() * 36 | 0];
        t.className = t.className === 'a' ? 'b' : 'a'; // swap names to replay the flip
      });
      if (tick > 4 + tiles.length || reduce) clearInterval(s.ft);
    };
    s.ft = setInterval(step, 55);
    step();
  }
});
