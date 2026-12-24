// Hover list: big names; point at one, tab to it or tap it, and its photo appears.
// The names come from data-title, or the image alt.
add('hover-list', {
  fx: 1, hide: 1, nav: 'entry', arrows: 0,
  dress(b, slide) {
    b.textContent = slide.dataset.title || slide.querySelector('img')?.alt || b.getAttribute('aria-label');
    b.removeAttribute('aria-label'); // named by its own text
  },
  init(s) {
    const show = e => {
      const k = s.navEl ? [...s.navEl.children].indexOf(e.target.closest('button')) : -1;
      if (k > -1 && k !== s.index) s.go(k);
    };
    s.navEl?.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') show(e); });
    s.navEl?.addEventListener('focusin', show);
  }
});
