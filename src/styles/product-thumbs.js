// Product thumbs: a product page gallery. Thumbnails stand beside the photo,
// and a child with data-info stays put as the details column.
add('product-thumbs', {
  nav: 'thumb', arrows: 0,
  pre(s) {
    if (s.root.children.length < 2) return; // no photos beside the details
    s.info = s.root.querySelector(':scope > [data-info]');
    s.info?.remove();
  },
  init(s) {
    if (s.navEl) s.view.append(s.navEl);
    if (s.info) s.root.append(s.info);
  }
});
