// Slot machine: slides sit on a reel that rolls down. The Spin button whirls it to a random slide.
add('slot-machine', {
  fx: 1, loop: 1, dots: 0,
  init(s) {
    const { root, slides, view } = s, n = slides.length;
    if (n < 2) return;
    if (!s.o.autoplay) view.setAttribute('aria-live', 'polite');
    const lever = button('ts__spin');
    lever.textContent = 'Spin';
    lever.onclick = () => {
      if (root.classList.contains('is-spinning')) return;
      let steps = 1 + (Math.random() * (n - 1) | 0); // never lands where it started
      if (reduce) return s.go((s.index + steps) % n);
      steps += n * 2;
      root.classList.add('is-spinning');
      view.setAttribute('aria-busy', 'true');
      const t = setInterval(() => {
        if (--steps < 1) {
          clearInterval(t);
          root.classList.remove('is-spinning'); // the last step lands slowly, with a bounce
          view.setAttribute('aria-busy', 'false');
        }
        s.go((s.index + 1) % n);
      }, 90);
    };
    root.append(lever);
  },
  // A slide that wraps round the reel jumps without a transition, so it never crosses the window.
  set: s => s.slides.forEach(x => {
    const o = +x.style.getPropertyValue('--o');
    x.style.transition = Math.abs(o - (x.was ?? o)) > 1 ? 'none' : '';
    x.was = o;
  })
});
