// Start every slider on the page, and keep the API small.
const init = (scope = document) => {
  const found = [...scope.querySelectorAll('[data-teeny-slider]')];
  if (scope.matches?.('[data-teeny-slider]')) found.unshift(scope);
  found.forEach(r => r.teenySlider || new Slider(r));
};

window.teenyslider = { init, get: r => r.teenySlider };
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', () => init()) : init();
