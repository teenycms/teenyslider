// Retro TV: every change of channel shows a burst of static.
add('retro-tv', {
  fx: 1, hide: 1, loop: 1, dots: 0,
  init(s) {
    s.noise = el('div', 'ts__static');
    s.channel = el('div', 'ts__channel');
    s.channel.setAttribute('aria-hidden', 'true');
    s.track.append(s.noise, s.channel);
  },
  set(s, i, old) {
    s.channel.textContent = 'CH ' + String(i + 1).padStart(2, '0');
    if (i !== old && !reduce) s.noise.animate({ opacity: [1, 1, 0] }, 420);
  }
});
