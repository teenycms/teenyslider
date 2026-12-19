// Feature: tabs beside a picture. Tab text comes from data-title and data-text (or the first heading).
add('feature', {
  fx: 1, hide: 1, nav: 'tab', autoplay: 6000, loop: 1, arrows: 0,
  dress(b, s) {
    const h = el('strong'), t = el('span');
    h.textContent = s.dataset.title || s.querySelector('h1,h2,h3,h4')?.textContent || '';
    t.textContent = s.dataset.text || '';
    if (h.textContent) b.removeAttribute('aria-label'); // a tab is named by its own text
    b.append(h, t, el('i'));
  }
});
