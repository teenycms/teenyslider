// Postcard: the photo is the front, the element after it is the message on the back.
add('postcard', {
  fx: 1, hide: 1, loop: 1,
  init(s) {
    s.cards = s.slides.map(x => {
      const [front, back] = x.children;
      if (!back) return;
      const card = el('div', 'ts__card'), b = button('ts__turn');
      b.textContent = 'Turn over';
      back.classList.add('ts__back');
      card.append(front, back);
      x.append(card, b);
      const turn = on => {
        x.classList.toggle('is-turned', on);
        b.setAttribute('aria-pressed', on);
        front.inert = on; // only the side you see is read out
        back.inert = !on;
      };
      b.onclick = () => turn(!x.classList.contains('is-turned'));
      turn(false);
      return turn;
    });
  },
  // A card you leave goes back to its photo side.
  set(s, i, old) { if (i !== old) s.cards[old]?.(false); }
});
