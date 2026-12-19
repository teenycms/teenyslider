// Product swatch: each slide is one colour of a product, picked with round colour buttons.
// On a slide: data-color="#7a9a7e" and data-title="Sage" (or the image alt) name the colour.
add('product-swatch', {
  fx: 1, hide: 1, nav: 'swatch', arrows: 0,
  dress(b, s, k) {
    const name = s.dataset.title || s.querySelector('img')?.alt || 'Colour ' + (k + 1);
    b.setAttribute('aria-label', b.title = name);
    b.style.setProperty('--c', s.dataset.color || '#ccc');
  },
  init(s) {
    if (s.navEl) s.root.append(s.name = el('p', 'ts__name'));
  },
  set(s, i) {
    if (s.name) s.name.textContent = s.navEl.children[i]?.title || '';
  }
});
