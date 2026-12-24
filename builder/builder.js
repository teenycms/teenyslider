// Bundle builder: joins the engine and the ticked styles into two files, right in the browser.
(() => {
  const SITE = 'https://teenycms.github.io/teenyslider/';
  const GROUPS = {
    Basics: ['slide', 'fade', 'carousel', 'autoplay', 'thumbs', 'thumbs-vertical'],
    Photo: ['filmstrip', 'zoom', 'gallery', 'compare', 'polaroid', 'pinboard', 'contact-sheet', 'stories', 'postcard', 'projector', 'magnifier', 'scrapbook', 'museum-wall', 'compare-vertical', 'vertical', 'rows', 'video', 'parallax', 'drift', 'honeycomb', 'split-screen', 'bento', 'photo-album', 'iris', 'clock'],
    Shop: ['product', 'product-overlay', 'product-swatch', 'feature', 'device', 'product-card', 'product-hotspot', 'product-thumbs', 'menu', 'countdown', 'coupon', 'gift-box', 'comparison', 'stores'],
    Text: ['quote', 'typewriter', 'stats', 'ticker', 'flap', 'headline', 'news', 'timeline', 'pricing', 'steps', 'faq', 'picker', 'chat', 'team', 'schedule', 'hover-list'],
    '3D and fun': ['coverflow', 'stack', 'cube', 'accordion', 'page-flip', 'slot-machine', 'retro-tv', 'scratch-card', 'card-hand', 'bookshelf', 'ring', 'curtain', 'blinds', 'swipe-cards', 'panorama', 'dissolve', 'particles', 'prize-wheel', 'boarding-pass', 'instant-camera', 'memory']
  };
  const $ = id => document.getElementById(id);
  const list = $('b-list'), search = $('b-search'), size = $('b-size'), tip = $('b-tip'), html = $('b-html');
  const buttons = ['b-js', 'b-css', 'b-copy', 'b-link'].map($);
  let pieces, loading, files, turn = 0;

  const make = (tag, props, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids);
    return n;
  };

  // One fieldset per group. The names come from the playground's buttons, so they always match.
  Object.entries(GROUPS).forEach(([group, styles]) => {
    const all = make('button', { type: 'button', className: 'b-all' }, 'Tick all');
    const boxes = make('div', { className: 'b-boxes' }, ...styles.map(id => {
      const name = document.querySelector(`.chip[data-style="${id}"]`).dataset.name;
      const label = make('label', {}, make('input', { type: 'checkbox', value: id }), name);
      label.dataset.find = `${name} ${id}`.toLowerCase();
      return label;
    }));
    const set = make('fieldset', {}, make('legend', {}, group), all, boxes);
    all.onclick = () => {
      const shown = [...set.querySelectorAll('label:not([hidden]) input')];
      const on = shown.some(b => !b.checked);
      shown.forEach(b => (b.checked = on));
      changed();
    };
    list.append(set);
  });
  const inputs = [...list.querySelectorAll('input')];
  const picked = () => inputs.filter(b => b.checked).map(b => b.value);
  const link = () => `?styles=${picked().join(',')}#builder`;

  const load = () => loading ||= fetch('builder/pieces.json', { signal: AbortSignal.timeout(15000) }).then(r => {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }).then(p => {
    if (!inputs.every(b => p.styles[b.value]) || !p.engine.js) throw new Error('incomplete');
    pieces = p;
  }).catch(() => { loading = null; }); // the next tick tries again

  // The gzipped size, as a server would send it. Old browsers without CompressionStream get the plain size.
  const weigh = async text => {
    const blob = new Blob([text]);
    if (!window.CompressionStream) return blob.size;
    return (await new Response(blob.stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()).byteLength;
  };

  const join = ids => {
    const head = `/*! TeenySlider v${pieces.version} custom: ${ids.join(', ')} | Change it: ${SITE}${link()} */`;
    // Styles first: they wait in the queue, so they are all known when the engine starts.
    return {
      js: [head, pieces.queue, ...ids.map(id => pieces.styles[id].js), pieces.engine.js, ''].join('\n'),
      css: [head, pieces.engine.css, ...ids.map(id => pieces.styles[id].css).filter(Boolean), ''].join('\n')
    };
  };

  const kb = n => (n / 1000).toFixed(1) + ' KB';

  async function update() {
    const mine = ++turn; // a newer tick makes an older, slower update give up
    const ids = picked();
    list.querySelectorAll('fieldset').forEach(set => {
      const shown = [...set.querySelectorAll('label:not([hidden]) input')];
      set.hidden = !shown.length;
      set.querySelector('.b-all').textContent = shown.every(b => b.checked) ? 'Untick all' : 'Tick all';
    });
    $('b-none').hidden = inputs.some(b => !b.closest('label').hidden);
    files = null;
    buttons.forEach(b => (b.disabled = true));
    tip.textContent = '';
    if (!ids.length) {
      size.textContent = 'Nothing ticked yet';
      html.textContent = 'Tick a style to see its HTML here.';
      return;
    }
    if (!pieces) size.textContent = 'Loading...';
    await load();
    if (mine !== turn) return;
    if (!pieces) {
      size.textContent = 'Could not load the styles';
      tip.textContent = 'Check your connection, then tick a style again.';
      return;
    }
    const made = join(ids);
    const total = await weigh(made.js) + await weigh(made.css);
    if (mine !== turn) return;
    files = made;
    buttons.forEach(b => (b.disabled = false));
    size.textContent = `${ids.length} ${ids.length > 1 ? 'styles' : 'style'}, ${kb(total)}`;
    if (window.CompressionStream) {
      if (ids.every(id => pieces.core.styles.includes(id)) && pieces.core.size <= total) {
        tip.textContent = `The ready-made Core file has all of these and is smaller: ${kb(pieces.core.size)}.`;
      } else if (pieces.full.size <= total) {
        tip.textContent = `The full file has every style and is smaller: ${kb(pieces.full.size)}.`;
      }
    }
    html.textContent = `<link rel="stylesheet" href="teenyslider.custom.min.css">
<script defer src="teenyslider.custom.min.js"></script>

<div data-teeny-slider="${ids[0]}">
  ...
</div>`;
  }

  // Keep the picks in the address, so the page can be bookmarked or shared.
  function changed() {
    history.replaceState(null, '', picked().length ? link() : location.pathname + '#builder');
    update();
  }

  const save = (name, text, type) => {
    const a = make('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  };
  const copy = async (b, text) => {
    const old = b.textContent;
    let done = 'Copied!';
    try { await navigator.clipboard.writeText(text); } catch { done = 'Copy failed'; }
    b.textContent = done;
    b.disabled = true; // so a second click cannot take "Copied!" for the label
    setTimeout(() => { b.textContent = old; b.disabled = !files; }, 1600);
  };

  list.addEventListener('change', changed);
  search.oninput = () => {
    const words = search.value.toLowerCase().split(/\s+/);
    list.querySelectorAll('label').forEach(l => (l.hidden = !words.every(w => l.dataset.find.includes(w))));
    update();
  };
  $('b-js').onclick = () => files && save('teenyslider.custom.min.js', files.js, 'text/javascript');
  $('b-css').onclick = () => files && save('teenyslider.custom.min.css', files.css, 'text/css');
  $('b-copy').onclick = e => copy(e.target, html.textContent);
  $('b-link').onclick = e => copy(e.target, new URL(link(), location.href).href);

  // Picks from a shared link. Only names that match a box count.
  const wanted = (new URLSearchParams(location.search).get('styles') || '').split(',');
  inputs.forEach(b => (b.checked = wanted.includes(b.value)));
  update();
  // Fetch the pieces a little before the section scrolls into view.
  new IntersectionObserver(([e], io) => {
    if (e.isIntersecting) { io.disconnect(); load(); }
  }, { rootMargin: '600px' }).observe($('builder'));
})();
