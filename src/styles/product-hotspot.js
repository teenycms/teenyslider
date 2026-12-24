// Product hotspot: pins on the photo open a short note.
// Any element in a slide with data-pin="30 45" becomes a note pinned 30% from the left, 45% from the top.
add('product-hotspot', {
  fx: 1, hide: 1,
  init(s) {
    s.pins = [];
    s.slides.forEach(x => x.querySelectorAll('[data-pin]').forEach((note, k) => {
      const [left, top] = note.dataset.pin.split(/[\s,]+/).map(parseFloat);
      if (!(left >= 0 && left <= 100 && top >= 0 && top <= 100)) {
        return console.warn('TeenySlider: data-pin needs two numbers from 0 to 100, like "30 45"', note);
      }
      const pin = el('div', 'ts__pin'), b = button('', note.dataset.title || 'Detail ' + (k + 1));
      pin.style.left = left + '%';
      pin.style.top = top + '%';
      pin.classList.toggle('is-end', left > 50); // the note opens towards the middle of the photo
      pin.classList.toggle('is-low', top > 50);
      note.classList.add('ts__note');
      note.replaceWith(pin);
      pin.append(b, note);
      b.onclick = () => s.note(b.getAttribute('aria-expanded') === 'true' ? null : pin);
      s.pins.push(pin);
    }));
    // Open one note, or none.
    s.note = open => s.pins.forEach(p => {
      p.lastChild.hidden = p !== open;
      p.firstChild.setAttribute('aria-expanded', p === open);
    });
    s.note();
    s.root.addEventListener('keydown', e => { if (e.key === 'Escape') s.note(); });
    s.view.addEventListener('click', e => { if (!e.target.closest('.ts__pin')) s.note(); });
  },
  set(s, i, old) { if (i !== old) s.note(); }
});
