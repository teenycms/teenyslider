// Swipe cards: answer yes or no to each card. Drag it right or left, use the buttons, or the arrow keys.
// Each answer sends a teenyslider:choice event with { index, slide, choice: 'yes' or 'no' }.
// data-yes, data-no, data-done and data-again change the words.
add('swipe-cards', {
  fx: 1, arrows: 0, dots: 0,
  pre: s => { s.stacked = () => {}; }, // this deck has its own drag
  init(s) {
    const { root, view, slides } = s, d = root.dataset;
    const foot = el('div', 'ts__answers'), done = el('div', 'ts__done');
    const status = el('p', 'ts-sr');
    const say = (text, cls) => {
      const b = button(cls);
      b.textContent = text;
      return b;
    };
    const no = say(d.no || 'No', 'ts__no'), yes = say(d.yes || 'Yes', 'ts__yes'), again = say(d.again || 'Start over', 'ts__again');
    const stamps = [d.no || 'No', d.yes || 'Yes'].map((text, k) => {
      const t = el('span', 'ts__stamp ts__stamp--' + (k ? 'yes' : 'no'));
      t.setAttribute('aria-hidden', 'true');
      t.textContent = text;
      return t;
    });
    const text = el('p');
    text.textContent = d.done || 'That was the last one.';
    status.setAttribute('role', 'status');
    done.append(text, again);
    done.hidden = true;
    foot.append(no, yes);
    view.append(...stamps, done, status);
    root.append(foot);

    const choose = choice => {
      const i = s.index, card = slides[i];
      if (s.over) return;
      card.classList.add(choice === 'yes' ? 'is-yes' : 'is-no');
      if (i < s.last) s.set(i + 1);
      else {
        s.over = true;
        done.hidden = false;
        card.inert = no.disabled = yes.disabled = true;
        card.classList.remove('is-active');
        again.focus({ preventScroll: true });
      }
      status.textContent = s.over ? '' : `${s.index + 1} / ${slides.length}`;
      root.dispatchEvent(new CustomEvent('teenyslider:choice', { detail: { index: i, slide: card, choice } }));
    };
    s.next = () => choose('yes'); // the right arrow key
    s.prev = () => choose('no');
    no.onclick = s.prev;
    yes.onclick = s.next;
    again.onclick = () => {
      slides.forEach(x => x.classList.remove('is-yes', 'is-no'));
      s.over = no.disabled = yes.disabled = false;
      done.hidden = true;
      s.set(0);
      yes.focus({ preventScroll: true });
    };
    s.dragger(view, dx => {
      root.style.removeProperty('--ts-drag');
      if (Math.abs(dx) > 80) choose(dx > 0 ? 'yes' : 'no');
    }, dx => s.over || root.style.setProperty('--ts-drag', dx));
  }
});
