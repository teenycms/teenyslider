// Memory cards: every slide becomes a pair of cards. Turn over two at a time to find the pairs.
// When all are found the slider sends a teenyslider:done event with { moves }.
// The words: data-card, data-moves, data-done and data-again.
add('memory', {
  make(s) {
    const { root, slides } = s, d = root.dataset;
    const board = el('div', 'ts__board-game'), foot = el('div', 'ts__score'), text = el('p'), again = button('ts__replay');
    let open = [], found = 0, moves = 0;
    again.textContent = d.again || 'Play again';
    text.setAttribute('role', 'status');
    const score = extra => { text.textContent = `${extra ? extra + ' ' : ''}${d.moves || 'Moves:'} ${moves}`; };
    const name = x => x.dataset.title || x.querySelector('img')?.alt || x.textContent.trim();
    const turn = (c, up) => {
      c.classList.toggle('is-up', up);
      c.setAttribute('aria-label', up ? name(c.slide) : c.closed);
    };
    const deal = () => {
      const deck = [...slides, ...slides];
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.random() * (i + 1) | 0;
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      open = [];
      found = moves = 0;
      board.replaceChildren(...deck.map((slide, i) => {
        const c = button('ts__tile'), face = twin(slide);
        face.inert = true; // the button's label says what is on it
        c.slide = slide;
        c.closed = `${d.card || 'Card'} ${i + 1}`;
        c.append(face);
        turn(c, false);
        c.onclick = () => pick(c);
        return c;
      }));
      score();
    };
    const pick = c => {
      if (c.classList.contains('is-up')) return;
      if (open.length === 2) { // a wrong pair is still showing: turn it back first
        open.forEach(x => turn(x, false));
        open = [];
      }
      turn(c, true);
      open.push(c);
      if (open.length < 2) return;
      moves++;
      if (open[0].slide === open[1].slide) {
        open.forEach(x => x.classList.add('is-found'));
        open = [];
        found++;
      }
      score(found === slides.length ? d.done || 'All pairs found.' : '');
      if (found === slides.length) root.dispatchEvent(new CustomEvent('teenyslider:done', { detail: { moves } }));
    };
    again.onclick = () => {
      deal();
      board.firstChild.focus({ preventScroll: true });
    };
    foot.append(text, again);
    root.append(board, foot);
    slides.forEach(x => x.remove()); // they live on as the cards' faces
    deal();
  }
});
