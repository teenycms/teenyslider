// Photo album: an open book. Two children make one spread, and a page turns over with a photo on each side.
add('photo-album', {
  fx: 1,
  pre({ root }) {
    const pages = [...root.children].map(c => {
      const p = el('div', 'ts__page');
      c.replaceWith(p);
      p.append(c);
      return p;
    });
    if (pages.length % 2) pages.push(root.appendChild(el('div', 'ts__page'))); // an empty last page
    for (let i = 0; i < pages.length; i += 2) {
      const spread = el('div');
      root.append(spread);
      spread.append(pages[i], pages[i + 1]);
    }
  }
});
