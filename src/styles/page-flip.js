// Page flip: pages turn over like a book. Turned pages sit above the rest, so they flip on top.
add('page-flip', {
  fx: 1,
  set: s => s.slides.forEach(x => (x.style.zIndex = 50 - x.style.getPropertyValue('--o')))
});
