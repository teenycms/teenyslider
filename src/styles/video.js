// Video: one video per slide, with a big play button. A video stops when you leave its slide.
// data-play starts the video you are on by itself, without sound (never with reduced motion on).
add('video', {
  pre: ({ root }) => root.querySelectorAll(':scope > video').forEach(v => {
    const box = el('div');
    Object.assign(box.dataset, v.dataset);
    v.replaceWith(box);
    box.append(v);
  }),
  init(s) {
    s.films = s.slides.map(x => {
      const v = x.querySelector('video');
      if (!v) return;
      const b = button('ts__play', 'Play ' + (x.dataset.title || 'video'), '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l14 8-14 8z"/></svg>');
      v.playsInline = true;
      v.controls = false;
      b.onclick = () => {
        v.play().catch(() => {});
        v.focus();
      };
      v.addEventListener('play', () => { v.controls = b.hidden = true; });
      v.addEventListener('ended', () => { v.controls = b.hidden = false; });
      // Dragging the video's own time bar must not drag the slider.
      v.addEventListener('pointerdown', e => { if (v.controls) e.stopPropagation(); });
      x.append(b);
      return v;
    });
  },
  set(s, i, old) {
    if (i !== old) s.films[old]?.pause();
    if ('play' in s.root.dataset && !reduce && s.root.clientWidth && s.showing !== i) {
      s.showing = i;
      const v = s.films[i];
      if (v) {
        v.muted = true;
        v.play().catch(() => {});
      }
    }
  }
});
