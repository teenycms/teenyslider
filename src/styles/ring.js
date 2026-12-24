// 3D ring: photos stand in a circle that turns. The ring keeps count of its angle,
// so going past the last photo carries on round and never spins back.
add('ring', {
  fx: 1, side: 1, loop: 1,
  init(s) {
    s.root.style.setProperty('--n', s.slides.length);
    s.slides.forEach((x, k) => x.style.setProperty('--k', k));
    s.turn = 0;
  },
  set(s, i, old) {
    const n = s.slides.length;
    let d = i - old;
    if (Math.abs(d) > n / 2) d -= Math.sign(d) * n; // the short way round
    s.root.style.setProperty('--turn', s.turn += d);
  }
});
