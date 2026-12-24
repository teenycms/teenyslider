// Rows: a carousel with more than one row. data-rows sets how many (default 2).
// Items fill each column from top to bottom, and a column slides as one.
add('rows', {
  perView: '2 640:3 960:4',
  pre({ root }) {
    const n = Math.max(1, +root.dataset.rows || 2), items = [...root.children];
    for (let i = 0; i < items.length; i += n) {
      const col = el('div', 'ts__col');
      root.append(col);
      col.append(...items.slice(i, i + n));
    }
  }
});
