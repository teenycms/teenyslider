// Stories: segmented bars on top; tap the left third to go back, anywhere else to go on.
add('stories', {
  fx: 1, hide: 1, nav: 'seg', autoplay: 5000, loop: 1, arrows: 0,
  dress: b => b.append(el('i')),
  init(s) {
    s.view.addEventListener('click', e => {
      if (e.target.closest('button,a')) return;
      const r = s.view.getBoundingClientRect();
      (e.clientX - r.left < r.width / 3) !== s.rtl ? s.prev() : s.next();
    });
  }
});
