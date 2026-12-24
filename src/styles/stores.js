// Stores: branch cards. data-address on a slide shows the address and adds a link
// that opens directions in the visitor's map app or Google Maps. Nothing from Google loads on your page.
// data-directions on the slider changes the link text.
add('stores', {
  foot: 1, perView: '1 560:2 900:3',
  init: s => s.slides.forEach(x => {
    const where = x.dataset.address;
    if (!where) return;
    const address = el('address'), a = el('a', 'ts__way');
    address.textContent = where;
    a.textContent = s.root.dataset.directions || 'Get directions';
    a.href = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(where);
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    const name = x.querySelector('h2,h3,h4')?.textContent.trim();
    if (name) a.setAttribute('aria-label', `${a.textContent}: ${name}`);
    x.append(address, a);
  })
});
