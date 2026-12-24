// Split screen: the photo and the text slide in opposite directions.
// Each slide holds the photo first, then the text.
add('split-screen', {
  fx: 1, loop: 1,
  // A slide that wraps round jumps to its new side, so it never crosses the screen.
  set: s => s.slides.forEach(x => {
    const o = +x.style.getPropertyValue('--o');
    x.style.setProperty('--move', Math.abs(o - (x.was ?? o)) > 1 ? '0s' : '');
    x.was = o;
  })
});
