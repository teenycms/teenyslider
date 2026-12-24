// Picker: a wheel to choose one thing, such as a time or a size. Put several side by side for a date.
// data-value sets the first choice. data-name adds a hidden field, so the choice is sent with a form.
// A choice sends the same teenyslider:change event as the sliders, with its value.
let pickers = 0;
add('picker', {
  bare: 1,
  make(s) {
    const { root, slides } = s, d = root.dataset;
    const id = 'ts-pick-' + ++pickers;
    const wheel = el('div', 'ts__wheel');
    const value = x => x.dataset.value ?? x.textContent.trim();
    const field = d.name && Object.assign(el('input'), { type: 'hidden', name: d.name });
    let t;
    root.setAttribute('role', 'listbox');
    root.setAttribute('aria-label', root.getAttribute('aria-label') || d.label || 'Choose one');
    root.tabIndex = 0;
    slides.forEach((x, i) => {
      x.id ||= `${id}-${i}`;
      x.setAttribute('role', 'option');
      x.onclick = () => s.go(i);
    });
    wheel.append(...slides);
    root.append(wheel, ...field ? [field] : []);
    s.last = slides.length - 1;
    const place = smooth => wheel.scrollTo({ top: slides[s.index].offsetTop - (wheel.clientHeight - slides[s.index].offsetHeight) / 2, behavior: smooth && !reduce ? 'smooth' : 'auto' });
    s.set = i => {
      const changed = i !== s.index;
      s.index = i;
      slides.forEach((x, k) => {
        x.classList.toggle('is-active', k === i);
        x.setAttribute('aria-selected', k === i);
      });
      root.setAttribute('aria-activedescendant', slides[i].id);
      if (field) field.value = value(slides[i]);
      if (changed) root.dispatchEvent(new CustomEvent('teenyslider:change', { detail: { index: i, slide: slides[i], value: value(slides[i]) } }));
    };
    s.go = i => {
      s.set(s.at(i));
      place(true);
    };
    wheel.addEventListener('scroll', () => {
      clearTimeout(t);
      t = setTimeout(() => {
        if (!wheel.clientHeight) return;
        const mid = wheel.scrollTop + wheel.clientHeight / 2;
        let best = 0;
        slides.forEach((x, k) => {
          const far = y => Math.abs(y.offsetTop + y.offsetHeight / 2 - mid);
          if (far(x) < far(slides[best])) best = k;
        });
        s.set(best);
      }, 90);
    }, { passive: true });
    root.addEventListener('keydown', e => {
      const to = { ArrowDown: s.index + 1, ArrowUp: s.index - 1, Home: 0, End: s.last, PageDown: s.index + 5, PageUp: s.index - 5 }[e.key];
      if (to == null) return;
      e.preventDefault();
      s.go(to);
    });
    s.set(Math.max(0, slides.findIndex(x => value(x) === d.value)));
    new ResizeObserver(() => { if (wheel.clientHeight) place(); }).observe(wheel); // also when a hidden tab opens
  }
});
