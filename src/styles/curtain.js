// Curtain: two velvet halves close, the slide changes behind them, and they open again.
add('curtain', {
  fx: 1, hide: 1, loop: 1,
  init: s => s.view.append(s.drape = el('div', 'ts__drape', '<i></i><i></i>')),
  set(s, i, old) {
    if (i === old || reduce) return;
    [...s.drape.children].forEach((half, k) => {
      const out = `translateX(${k ? 102 : -102}%)`;
      half.getAnimations().forEach(a => a.cancel()); // a quick second click starts over
      half.animate({ transform: [out, 'none', 'none', out], offset: [0, 0.42, 0.58, 1], easing: 'ease-in-out' }, 1300);
    });
  }
});
