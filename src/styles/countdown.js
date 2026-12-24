// Countdown: offer cards with a clock that runs to data-ends="2027-01-31T23:59" (the visitor's own time;
// add +08:00 for a fixed time zone). When it is over the card says so. It never starts again by itself.
// data-units and data-ended on the slider change the words.
add('countdown', {
  foot: 1, perView: '1 640:2',
  init(s) {
    const d = s.root.dataset;
    const units = (d.units || 'days,hours,minutes,seconds').split(',');
    const clocks = s.slides.map(x => {
      if (!x.dataset.ends) return;
      const end = +new Date(x.dataset.ends);
      if (!end) return console.warn('TeenySlider: data-ends needs a date, like "2027-01-31T23:59"', x);
      const clock = el('div', 'ts__clock');
      clock.setAttribute('role', 'timer');
      const parts = units.map(u => {
        const box = el('span'), n = el('b');
        box.append(n, ' ' + u.trim());
        clock.append(box);
        return n;
      });
      x.append(clock);
      return { x, end, clock, parts };
    }).filter(Boolean);
    const tick = () => {
      const now = Date.now();
      let running = 0;
      clocks.forEach(({ x, end, clock, parts }) => {
        const left = Math.floor((end - now) / 1000);
        if (left > 0) {
          running++;
          [left / 86400, left / 3600 % 24, left / 60 % 60, left % 60].forEach((v, k) => { if (parts[k]) parts[k].textContent = String(Math.floor(v)).padStart(2, '0'); });
        } else if (!x.classList.contains('is-over')) {
          x.classList.add('is-over');
          clock.textContent = d.ended || 'This offer has ended';
        }
      });
      if (!running || !s.root.isConnected) clearInterval(t);
    };
    const t = setInterval(tick, 1000);
    tick();
  }
});
