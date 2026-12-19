// Compare: before and after. A native range input does the keyboard and screen reader work.
add('compare', {
  make(s) {
    const { root, slides } = s;
    const view = el('div', 'ts__view');
    slides.slice(0, 2).forEach((x, i) => {
      const tag = el('span', 'ts__label ts__label--' + i);
      tag.textContent = x.dataset.label || (i ? 'After' : 'Before');
      view.append(x, tag);
    });
    const range = el('input', 'ts__range');
    Object.assign(range, { type: 'range', min: 0, max: 100, value: 50 });
    range.setAttribute('aria-label', root.getAttribute('aria-label'));
    range.oninput = () => root.style.setProperty('--ts-pos', range.value + '%');
    view.append(range, el('span', 'ts__handle', ICON + ICON));
    root.append(view);
  }
});
