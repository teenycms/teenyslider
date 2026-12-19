// Stats: cards whose numbers count up the first time the slider comes into view.
// The number is the slide's first element (or its [data-count] element); text around it stays.
add('stats', {
  perView: '1 420:2 760:4', dots: 0,
  init(s) {
    if (reduce) return;
    const nums = s.slides.map(x => {
      const n = x.querySelector('[data-count]') || x.firstElementChild;
      const text = n?.textContent || '', m = text.match(/\d[\d,]*(\.\d+)?/);
      if (!m) return;
      const sr = el('span', 'ts-sr');
      sr.textContent = text;
      n.after(sr);
      n.setAttribute('aria-hidden', 'true');
      const to = +m[0].replace(/,/g, ''), dec = m[1] ? m[1].length - 1 : 0;
      const show = v => (n.textContent = text.replace(m[0], m[0].includes(',')
        ? v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })
        : v.toFixed(dec)));
      show(0);
      return [show, to, text, n];
    }).filter(Boolean);
    new IntersectionObserver(([e], io) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const frame = now => {
        const t = Math.min(1, (now - start) / 1600);
        nums.forEach(([show, to, text, n]) => t < 1 ? show(to * (1 - (1 - t) ** 3)) : (n.textContent = text));
        if (t < 1) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }).observe(s.root);
  }
});
