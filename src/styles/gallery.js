// Gallery: a grid that opens a full-screen slider.
add('gallery', {
  role: 'gallery',
  make(s) {
    const { root, slides } = s;
    let dialog, inner;
    const open = i => {
      if (!dialog) {
        dialog = el('dialog', 'ts-dialog');
        dialog.setAttribute('aria-label', root.getAttribute('aria-label'));
        const close = button('ts-dialog__close', 'Close', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>');
        close.onclick = () => dialog.close();
        dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
        inner = el('div');
        inner.dataset.teenySlider = 'slide';
        inner.dataset.counter = '';
        inner.dataset.label = root.getAttribute('aria-label');
        inner.append(...slides.map(x => {
          const c = x.cloneNode(true);
          ['tabindex', 'role', 'aria-label', 'class'].forEach(a => c.removeAttribute(a));
          return c;
        }));
        dialog.append(close, inner);
        dialog.addEventListener('keydown', e => inner.teenySlider.key(e));
        document.body.append(dialog);
        new Slider(inner);
      }
      dialog.showModal();
      inner.teenySlider.layout();
      inner.teenySlider.go(i, 1);
    };
    slides.forEach((x, i) => {
      x.tabIndex = 0;
      x.setAttribute('role', 'button');
      x.setAttribute('aria-label', 'Open photo ' + (i + 1));
      x.onclick = () => open(i);
      x.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } };
    });
  }
});
