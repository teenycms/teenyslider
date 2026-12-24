// Headline: whole words roll up into place inside a sentence.
// Like typewriter, it plays once and stops on the last word; data-loop repeats it with a pause button.
// data-autoplay sets how long a word stays (default 2200 ms). Screen readers hear every word once.
add('headline', {
  bare: 1,
  make(s) {
    const { root, slides, o } = s, last = slides.length - 1;
    const sr = el('span', 'ts-sr'), box = el('span', 'ts__roll');
    sr.textContent = slides.map(x => x.textContent.trim()).join(', ').replace(/([.!?,;:]), /g, '$1 ');
    box.setAttribute('aria-hidden', 'true');
    box.append(...slides);
    root.append(sr, box);
    let i = reduce && !o.loop ? last : 0, t;
    const fit = () => { if (slides[i]) box.style.width = Math.ceil(slides[i].getBoundingClientRect().width) + 'px'; };
    const show = k => {
      slides.forEach((x, j) => {
        x.classList.toggle('is-past', j === i && k !== i);
        x.classList.toggle('is-active', j === k);
      });
      i = k;
      fit();
    };
    show(i);
    // The box is as wide as its word, so measure again when fonts load or sizes change.
    const ro = new ResizeObserver(fit);
    slides.forEach(x => ro.observe(x));
    if (reduce || last < 1) return;
    const stop = () => { clearInterval(t); t = 0; };
    const play = () => {
      stop();
      t = setInterval(() => {
        if (!root.isConnected) return stop(); // taken off the page
        show(i < last ? i + 1 : 0);
        if (!o.loop && i === last) stop();
      }, o.autoplay || 2200);
    };
    if (o.loop) {
      const pause = button('ts__pause', 'Pause headline');
      pause.onclick = () => {
        const stopped = root.classList.toggle('is-stopped');
        pause.setAttribute('aria-label', (stopped ? 'Play' : 'Pause') + ' headline');
        stopped ? stop() : play();
      };
      root.append(pause);
    }
    // Start when it first scrolls into view.
    new IntersectionObserver(([e], io) => {
      if (e.isIntersecting) { io.disconnect(); t || root.classList.contains('is-stopped') || play(); }
    }).observe(root);
  }
});
