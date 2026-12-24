// Start every slider on the page, and keep the API small.
let ready = document.readyState === 'complete';
const init = (scope = document) => {
  const found = [...scope.querySelectorAll('[data-teeny-slider]')];
  if (scope.matches?.('[data-teeny-slider]')) found.unshift(scope);
  // Until the page is ready, an unknown style waits: its pack may still be loading.
  // After that it falls back to a plain slide.
  found.forEach(r => {
    if (r.teenySlider || !(ready || STYLES[r.dataset.teenySlider])) return;
    try {
      new Slider(r);
    } catch (e) {
      console.error('TeenySlider: this slider could not start', r, e); // the others still do
    }
  });
};
const start = () => { if (document.readyState !== 'loading') init(); };
const late = () => { ready = true; init(); };

// use() is how a pack adds its styles: it gets the core's helpers and registers with add().
// A pack that loads before the core leaves its styles in a small queue (q), picked up here.
const kit = { add, el, button, twin, reduce, ICON, Slider };
const queue = window.teenyslider?.q || [];
window.teenyslider = {
  init,
  get: r => r.teenySlider,
  use(pack) { pack(kit); start(); }
};
queue.forEach(pack => pack(kit));
start();
document.addEventListener('DOMContentLoaded', late);
addEventListener('load', late); // for a script that arrives after DOMContentLoaded
