// Shared by the playground and the bundle builder: which style is in which group.
// A new style goes in here once, and both of them have it.
const STYLE_GROUPS = {
  Basics: ['slide', 'fade', 'carousel', 'autoplay', 'thumbs', 'thumbs-vertical'],
  Photo: ['filmstrip', 'zoom', 'gallery', 'compare', 'polaroid', 'pinboard', 'contact-sheet', 'stories', 'postcard', 'projector', 'magnifier', 'scrapbook', 'museum-wall', 'compare-vertical', 'vertical', 'rows', 'video', 'parallax', 'drift', 'honeycomb', 'split-screen', 'bento', 'photo-album', 'iris', 'clock'],
  Shop: ['product', 'product-overlay', 'product-swatch', 'feature', 'device', 'product-card', 'product-hotspot', 'product-thumbs', 'menu', 'countdown', 'coupon', 'gift-box', 'comparison', 'stores'],
  Text: ['quote', 'typewriter', 'stats', 'ticker', 'flap', 'headline', 'news', 'timeline', 'pricing', 'steps', 'faq', 'picker', 'chat', 'team', 'schedule', 'hover-list'],
  '3D and fun': ['coverflow', 'stack', 'cube', 'accordion', 'page-flip', 'slot-machine', 'retro-tv', 'scratch-card', 'card-hand', 'bookshelf', 'ring', 'curtain', 'blinds', 'swipe-cards', 'panorama', 'dissolve', 'particles', 'prize-wheel', 'boarding-pass', 'instant-camera', 'memory']
};

// Change one part of the page's address and leave the rest alone. An empty value removes that part.
const setAddress = (name, value, hash) => {
  const rest = location.search.slice(1).split('&').filter(p => p && !p.startsWith(name + '='));
  if (value) rest.push(name + '=' + value);
  history.replaceState(null, '', location.pathname + (rest.length ? '?' + rest.join('&') : '') + hash);
};
