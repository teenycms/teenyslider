// Device: the slider sits in a browser window (default), a phone or a laptop.
// data-device="phone" or "laptop" picks the frame; data-url sets the browser's address bar.
add('device', {
  init: s => (s.view.dataset.url = s.root.dataset.url || '')
});
