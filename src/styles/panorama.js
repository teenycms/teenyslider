// Panorama: slides form a curved wall around you.
add('panorama', {
  fx: 1, side: 1, loop: 1,
  // A slide that goes round the back jumps there, so it never crosses the wall in front of you.
  set: s => s.slides.forEach(x => {
    const o = +x.style.getPropertyValue('--o');
    x.style.transition = Math.abs(o - (x.was ?? o)) > 1 ? 'none' : '';
    x.was = o;
  })
});
