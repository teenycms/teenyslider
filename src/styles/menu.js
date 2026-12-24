// Menu: restaurant menu pages. The page names come from data-title.
// Each dish is a list item: <li><span>Dish</span><b>Price</b><small>What is in it</small></li>
add('menu', {
  fx: 1, hide: 1, nav: 'course', arrows: 0,
  dress(b, slide) {
    if (!slide.dataset.title) return;
    b.textContent = slide.dataset.title;
    b.removeAttribute('aria-label'); // named by its own text
  }
});
