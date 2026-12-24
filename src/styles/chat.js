// Chat: messages arrive one after another, once, when the chat scrolls into view.
// data-me puts a message on your side, data-name shows who wrote it. Screen readers get every message at once.
add('chat', {
  bare: 1,
  make({ root, slides }) {
    const log = el('div', 'ts__chat');
    log.append(...slides);
    root.append(log);
    if (reduce) return;
    log.classList.add('is-live');
    const next = i => {
      const x = slides[i];
      if (!x || !root.isConnected) return;
      x.classList.add('is-typing');
      setTimeout(() => {
        x.classList.replace('is-typing', 'is-active');
        setTimeout(next, 450, i + 1);
      }, Math.min(1800, 500 + x.textContent.length * 14));
    };
    new IntersectionObserver(([e], io) => {
      if (e.isIntersecting) { io.disconnect(); next(0); }
    }, { threshold: 0.2 }).observe(root);
  }
});
