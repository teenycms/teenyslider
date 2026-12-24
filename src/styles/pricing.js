// Pricing: plan cards side by side. data-featured marks the plan to stand out;
// when only some cards fit, the slider opens on that one. data-featured="Most popular" adds a label.
add('pricing', {
  foot: 1, perView: '1 560:2 860:3',
  set(s) {
    if (s.opened || !s.track.clientWidth) return;
    s.opened = 1;
    const k = s.slides.findIndex(x => 'featured' in x.dataset);
    if (k > 0 && s.last) s.go(Math.min(k, s.last), 1);
  }
});
