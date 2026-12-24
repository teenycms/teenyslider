// Vertical compare: before on top, after below, with a line you drag up and down.
// A native range input does the keyboard and screen reader work.
add('compare-vertical', {
  make(s) {
    const { root, slides } = s, view = el('div', 'ts__view');
    slides.slice(0, 2).forEach((x, i) => {
      const tag = el('span', 'ts__side');
      tag.textContent = x.dataset.label || (i ? 'After' : 'Before');
      view.append(x, tag);
    });
    const range = el('input', 'ts__lift');
    Object.assign(range, { type: 'range', min: 0, max: 100, value: 50 });
    range.setAttribute('aria-label', root.getAttribute('aria-label'));
    range.oninput = () => root.style.setProperty('--ts-pos', range.value + '%');
    view.append(range, el('span', 'ts__grip', ICON + ICON));
    root.append(view);
  }
});
