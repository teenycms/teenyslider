// Boarding pass: travel cards. When you move on, the stub tears off.
// data-from and data-to make the route; put the details in a <dl>, and any other element as a note.
add('boarding-pass', {
  fx: 1, hide: 1, foot: 1, loop: 1,
  init(s) {
    const PLANE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 13l8-1.5L15 3h2l-2.5 8H20l1.5-2H23l-1 3.5 1 3.5h-1.5L20 14h-5.5L17 22h-2l-5-8.5z"/></svg>';
    const route = x => {
      const r = el('p', 'ts__route', PLANE), from = el('b'), to = el('b');
      from.textContent = x.dataset.from;
      to.textContent = x.dataset.to;
      r.prepend(from);
      r.append(to);
      return r;
    };
    s.slides.forEach(x => {
      if (!x.dataset.from || !x.dataset.to) return;
      const stub = el('div', 'ts__tail');
      stub.setAttribute('aria-hidden', 'true'); // it repeats the route
      stub.append(route(x), el('i'));
      x.prepend(route(x));
      x.append(stub);
    });
  },
  set(s, i, old) {
    const stub = i !== old && !reduce && s.slides[old].querySelector('.ts__tail');
    if (stub) stub.animate({ transform: ['none', 'rotate(7deg)', 'translate(70px, 160px) rotate(38deg)'], opacity: [1, 1, 0], easing: 'ease-in' }, { duration: 650, fill: 'none' });
  }
});
