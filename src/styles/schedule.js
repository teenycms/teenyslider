// Schedule: pick a day, see what is on. The day comes from data-title, with a second line from data-text.
// Each item is <li><time>09:00</time><b>Talk</b><span>Room 1</span></li>
add('schedule', {
  fx: 1, hide: 1, nav: 'day', arrows: 0,
  dress(b, slide) {
    if (!slide.dataset.title) return;
    const name = el('b'), more = el('span');
    name.textContent = slide.dataset.title;
    more.textContent = slide.dataset.text || '';
    b.append(name, more);
    b.removeAttribute('aria-label'); // named by its own text
  }
});
