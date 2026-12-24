// Prize wheel: press Spin and the wheel stops on one of the slides. The words on it come from data-title.
// It picks in the visitor's browser, so it is for fun: check real prizes on your server.
// data-spin changes the button text.
add('prize-wheel', {
  fx: 1, hide: 1, arrows: 0, dots: 0, loop: 1,
  init(s) {
    const { root, view, slides } = s, n = slides.length, step = 360 / n;
    const COLOURS = ['#ffd166', '#fff4d6', '#ff9a73', '#bfe3d0'];
    const stand = el('div', 'ts__stand'), disc = s.disc = el('div', 'ts__disc'), b = button('ts__whirl');
    const paint = slides.map((x, k) => COLOURS[k && k === n - 1 && k % 4 === 0 ? 2 : k % 4]); // the last never matches the first
    disc.style.background = `conic-gradient(from ${-step / 2}deg, ${paint.map((c, k) => `${c} ${k * step}deg ${(k + 1) * step}deg`)})`;
    disc.setAttribute('aria-hidden', 'true');
    slides.forEach((x, k) => {
      const word = el('span');
      word.textContent = x.dataset.title || k + 1;
      word.style.rotate = k * step + 'deg';
      disc.append(word);
    });
    s.angle = 0;
    // Turn the disc, the way it was going, until slide i is under the pointer.
    s.face = (i, rounds = 0) => {
      const need = ((-i * step - s.angle) % 360 + 360) % 360;
      disc.style.rotate = (s.angle += need + rounds * 360) + 'deg';
    };
    b.textContent = root.dataset.spin || 'Spin';
    b.onclick = () => {
      if (s.spinning) return;
      const i = Math.random() * n | 0;
      const land = () => {
        s.spinning = 0;
        root.classList.remove('is-spinning');
        view.setAttribute('aria-busy', 'false');
        s.go(i);
      };
      s.spinning = 1;
      view.setAttribute('aria-busy', 'true');
      root.classList.add('is-spinning');
      s.face(i, reduce ? 0 : 5);
      reduce ? land() : setTimeout(land, 4100);
    };
    if (!s.o.autoplay) view.setAttribute('aria-live', 'polite');
    stand.append(disc, b);
    root.prepend(stand);
  },
  set(s, i) { if (!s.spinning) s.face(i); }
});
