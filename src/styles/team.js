// Team: cards with a photo, name and role. An element with data-bio goes on the back.
// data-more and data-close on the slider change the button text.
add('team', {
  foot: 1, perView: '1 440:2 760:3',
  init(s) {
    const d = s.root.dataset;
    s.slides.forEach(x => {
      const bio = x.querySelector(':scope > [data-bio]');
      const front = el('div', 'ts__front'), card = el('div', 'ts__flip');
      front.append(...[...x.childNodes].filter(n => n !== bio));
      card.append(front);
      x.append(card);
      if (!bio) return;
      const more = button('ts__more'), close = button('ts__more');
      const name = front.querySelector('h2,h3,h4')?.textContent.trim();
      more.textContent = d.more || 'Read more';
      close.textContent = d.close || 'Close';
      if (name) more.setAttribute('aria-label', `${more.textContent}: ${name}`);
      front.append(more);
      bio.append(close);
      card.append(bio);
      const turn = on => {
        x.classList.toggle('is-turned', on);
        front.inert = on; // only the side you see is read out
        bio.inert = !on;
      };
      more.onclick = () => { turn(true); close.focus({ preventScroll: true }); };
      close.onclick = () => { turn(false); more.focus({ preventScroll: true }); };
      turn(false);
    });
  }
});
