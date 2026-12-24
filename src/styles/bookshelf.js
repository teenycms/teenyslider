// Bookshelf: book spines on a shelf; the chosen one turns to show its cover.
// The spine text comes from data-title, or the image alt.
add('bookshelf', {
  fx: 1, side: 1, dots: 0,
  init: s => s.slides.forEach(x => {
    const spine = el('span', 'ts__spine');
    spine.textContent = x.dataset.title || x.querySelector('img')?.alt || '';
    x.prepend(spine);
  })
});
