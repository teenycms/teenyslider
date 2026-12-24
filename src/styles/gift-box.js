// Gift box: every slide starts wrapped. Press Open (or anywhere on the box) and the lid lifts off.
// data-open changes the button text.
add('gift-box', {
  fx: 1, hide: 1,
  init(s) {
    s.slides.forEach(x => {
      const box = el('div', 'ts__gift', '<i></i><i></i>'), b = button('ts__open');
      b.textContent = s.root.dataset.open || 'Open';
      box.append(b);
      box.onclick = () => {
        if (box.classList.contains('is-open')) return;
        box.classList.add('is-open');
        b.disabled = true;
        x.tabIndex = -1; // the button is gone, so the focus moves to what was inside
        x.focus({ preventScroll: true });
      };
      x.append(box);
    });
  }
});
