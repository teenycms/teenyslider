// Bento: one big tile with small ones around it. Pick a tile and it trades places with the big one.
add('bento', {
  fx: 1, side: 1, loop: 1, dots: 0,
  // The browser lays the tiles out; this plays the move from the old place to the new one.
  set(s, i, old) {
    const box = s.track.getBoundingClientRect();
    if (!box.width) return;
    s.slides.forEach(x => {
      x.move?.cancel(); // measure where it belongs, not where it is on the way
      const r = x.getBoundingClientRect(), now = { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height }, was = x.place;
      x.place = now;
      if (i === old || !was || reduce) return;
      x.move = x.animate({ transform: [`translate(${was.x - now.x}px, ${was.y - now.y}px) scale(${was.w / now.w}, ${was.h / now.h})`, 'none'] }, { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)' });
    });
  }
});
