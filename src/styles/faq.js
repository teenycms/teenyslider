// FAQ: cards with a question; press one to read the answer.
// The first element of each slide is the question, the rest is the answer.
add('faq', {
  foot: 1, perView: '1 560:2 900:3',
  init(s) {
    s.slides.forEach(x => {
      const [q, ...rest] = x.children;
      if (!rest.length) return;
      const b = button('ts__ask'), a = el('div', 'ts__answer');
      b.append(...q.childNodes);
      q.append(b);
      a.append(...rest);
      x.append(a);
      const open = on => {
        a.hidden = !on;
        b.setAttribute('aria-expanded', on);
      };
      b.onclick = () => open(a.hidden);
      open(false);
    });
  }
});
