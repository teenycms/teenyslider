// Timeline: dates on a line; each one opens its slide. The date comes from data-title.
add('timeline', {
  fx: 1, hide: 1, nav: 'date', arrows: 0,
  dress(b, s) {
    if (!s.dataset.title) return;
    b.textContent = s.dataset.title;
    b.removeAttribute('aria-label'); // named by its own text
  }
});
