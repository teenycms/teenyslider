// Instant camera: each photo slides out of the camera and slowly develops.
add('instant-camera', {
  fx: 1, hide: 1, loop: 1, foot: 1,
  init(s) {
    const camera = el('div', 'ts__camera', '<i></i><i></i>');
    camera.setAttribute('aria-hidden', 'true');
    s.view.prepend(camera);
  }
});
