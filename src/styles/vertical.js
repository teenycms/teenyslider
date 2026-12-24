// Vertical: slides move up and down with native scroll snap, so touch and the wheel feel natural
// and the page scrolls on at both ends. Up and Down keys work as well as Left and Right.
add('vertical', {
  init(s) {
    const { root, track } = s;
    // The scroll engine measures sideways; these do the same from top to bottom.
    s.positions = () => {
      const max = track.scrollHeight - track.clientHeight;
      return s.slides.map(x => Math.min(max, x.offsetTop - s.slides[0].offsetTop));
    };
    s.nearest = () => {
      let best = 0;
      s.pos.forEach((p, i) => { if (Math.abs(p - track.scrollTop) < Math.abs(s.pos[best] - track.scrollTop)) best = i; });
      return best;
    };
    s.go = (i, instant) => {
      i = s.at(i);
      track.scrollTo({ top: s.pos[i], behavior: instant || reduce ? 'auto' : 'smooth' });
      s.set(i);
    };
    root.addEventListener('keydown', e => {
      const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (!d || e.defaultPrevented || e.target.matches('input,textarea,select')) return;
      e.preventDefault();
      s.go(s.index + d);
    });
  }
});
