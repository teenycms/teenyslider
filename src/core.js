/*!
 * TeenySlider v1.1.3 | Zero-dependency sliders, carousels and galleries
 * https://teenycms.github.io/teenyslider/ | License: Apache-2.0
 */
// Core: both engines, arrows, dots, thumbnails, counter and autoplay.
// Every style is a small module in styles/ that calls add(). build.sh joins
// core.js, the chosen styles and boot.js into one file inside one closure.
'use strict';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';

// Style options:
//   fx      stacked engine: all slides share one cell and CSS animates them
//   hide    stacked slides that are not active are invisible
//   pile    a cyclic deck: going forward throws the top card to the back
//   side    side slides stay visible and can be clicked
//   foot    arrows sit below the slides, in line with the dots (for text cards)
//   bare    no carousel region role (inline text styles)
//   role    aria-roledescription instead of "carousel"
//   nav, dots, arrows, loop, autoplay, progress, perView: defaults for the data-* options
// Hooks, each called with the slider:
//   pre(s)           before the children become slides (to take one out, for example)
//   make(s)          builds the style instead of the shared build()
//   init(s)          after the shared build, before the first layout
//   set(s, i, old)   after every change of position (and after layout)
//   dress(b, slide, k)  decorates one nav button
const STYLES = {};
const add = (name, def) => { STYLES[name] = def; };

const el = (tag, cls, html) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html) n.innerHTML = html; // only ever our own static SVG icons
  return n;
};
const button = (cls, label, html) => {
  const b = el('button', cls, html);
  b.type = 'button';
  if (label) b.setAttribute('aria-label', label);
  return b;
};
// A copy for looks only. It drops every id, because an id may be on the page once.
const twin = x => {
  const c = x.cloneNode(true);
  [c, ...c.querySelectorAll('[id]')].forEach(e => e.removeAttribute('id'));
  return c;
};
// A bare attribute or "true" switches an option on, "false" or "0" switches it off.
const read = (v, def) => v == null ? def : v === '' || v === 'true' ? true : v === 'false' || v === '0' ? 0 : isNaN(v) ? v : +v;

class Slider {
  constructor(root) {
    const d = root.dataset;
    const type = STYLES[d.teenySlider] ? d.teenySlider : 'slide';
    const p = this.p = STYLES[type] || {};
    const o = this.o = {
      type,
      fx: p.fx,
      nav: p.nav || (read(d.dots, p.dots ?? 1) ? 'dot' : ''),
      loop: read(d.loop, p.loop),
      arrows: read(d.arrows, p.arrows ?? 1),
      autoplay: reduce ? 0 : read(d.autoplay, p.autoplay),
      progress: read(d.progress, p.progress),
      counter: read(d.counter, 0),
      wheel: read(d.wheel, p.wheel),
      free: read(d.free, 0),
      fit: read(d.autoHeight, 0),
      perView: d.perView || p.perView
    };
    // Never more than one change a second: fast flashing can cause seizures.
    if (o.autoplay) o.autoplay = o.autoplay === true ? 5000 : Math.max(1000, +o.autoplay || 5000);
    this.root = root;
    this.index = 0;
    p.pre?.(this);
    // A bare <img> slide gets a wrapper, so every slide is a box (data-* moves with it).
    this.slides = [...root.children].map(c => {
      if (c.tagName !== 'IMG') return c;
      const w = el('div');
      Object.assign(w.dataset, c.dataset);
      c.replaceWith(w);
      w.append(c);
      return w;
    });
    if (!this.slides.length) return; // nothing to show yet; init() can try again later
    root.teenySlider = this;
    root.classList.add('ts', 'ts--' + type);
    ['fx', 'hide', 'pile', 'foot'].forEach(f => p[f] && root.classList.add('ts--' + f));
    ['free', 'fit'].forEach(f => o[f] && root.classList.add('ts--' + f));
    if (d.gap) root.style.setProperty('--ts-gap', isNaN(d.gap) ? d.gap : d.gap + 'px');
    if (d.ratio) root.style.setProperty('--ts-ratio', d.ratio);
    if (!p.bare) {
      root.setAttribute('role', 'region');
      root.setAttribute('aria-roledescription', p.role || 'carousel');
      if (!root.hasAttribute('aria-label')) root.setAttribute('aria-label', d.label || 'Slideshow');
    }
    this.slides.forEach(s => s.classList.add('ts__slide'));
    p.make ? p.make(this) : this.build();
  }

  build() {
    const { root, slides, o } = this;
    const n = slides.length;
    const view = this.view = el('div', 'ts__view');
    const track = this.track = el('div', 'ts__track');
    view.append(track);
    slides.forEach((s, i) => {
      s.setAttribute('role', 'group');
      s.setAttribute('aria-roledescription', 'slide');
      s.setAttribute('aria-label', `${i + 1} of ${n}`);
      track.append(s);
    });
    root.append(view);
    if (n < 2) o.arrows = o.nav = o.autoplay = 0;

    if (o.arrows) {
      this.prevBtn = button('ts__arrow ts__arrow--prev', 'Previous slide', ICON);
      this.nextBtn = button('ts__arrow ts__arrow--next', 'Next slide', ICON);
      this.prevBtn.onclick = () => this.prev();
      this.nextBtn.onclick = () => this.next();
      view.append(this.prevBtn, this.nextBtn);
    }
    if (o.counter) view.append(this.countEl = el('div', 'ts__count'));
    if (o.nav) root.append(this.navEl = el('div', 'ts__nav ts__nav--' + o.nav));
    if (o.autoplay) this.autoplay();

    root.addEventListener('keydown', e => this.key(e));
    root.addEventListener('dragstart', e => e.preventDefault());
    this.rtl = getComputedStyle(root).direction === 'rtl';
    o.fx ? this.stacked() : this.scroller();
    if (o.wheel) this.wheel();
    this.p.init?.(this);
    const ro = new ResizeObserver(() => this.layout());
    ro.observe(root);
    if (o.fit) slides.forEach(s => ro.observe(s));
    this.layout();
  }

  // Arrow keys while focus is inside the slider (or its gallery dialog).
  key(e) {
    const k = e.key;
    if (e.defaultPrevented || e.target.matches('input,textarea,select') || !/^Arrow(Left|Right)$/.test(k)) return;
    e.preventDefault();
    (k === 'ArrowRight') !== this.rtl ? this.next() : this.prev();
  }

  // data-wheel: the mouse wheel changes slides, and lets the page scroll on at both ends.
  wheel() {
    let last = -1e3;
    this.view.addEventListener('wheel', e => {
      const to = this.index + Math.sign(e.deltaY);
      if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) || to < 0 || to > this.last) return;
      e.preventDefault();
      if (e.timeStamp - last < 450) return; // one step per flick
      last = e.timeStamp;
      this.go(to);
    }, { passive: false });
  }

  /* ---------- Scroll engine: native scroll-snap, so touch feels native ---------- */
  scroller() {
    const { track } = this;
    let t;
    // Sync once scrolling settles, so dots do not flicker mid-swipe.
    track.addEventListener('scroll', () => {
      clearTimeout(t);
      t = setTimeout(() => this.drag || this.set(this.nearest()), 90);
    }, { passive: true });
    // Slide widths can change when images load (filmstrip), so measure again.
    track.addEventListener('load', () => this.layout(), true);
    this.dragger(track, (dx, start) => {
      let i = this.nearest();
      if (this.o.free) return this.set(i);
      if (i === start && Math.abs(dx) > 40) i += (dx < 0) !== this.rtl ? 1 : -1;
      this.go(i);
    }, (dx, start) => { track.scrollLeft = start - dx; });
  }

  // Distance from the start edge to each slide, clamped to the scroll range.
  positions() {
    const { track, slides } = this;
    const f = slides[0], max = track.scrollWidth - track.clientWidth;
    return slides.map(s => Math.min(max, Math.max(0, this.rtl
      ? f.offsetLeft + f.offsetWidth - s.offsetLeft - s.offsetWidth
      : s.offsetLeft - f.offsetLeft)));
  }

  nearest() {
    const now = Math.abs(this.track.scrollLeft);
    let best = 0;
    this.pos.forEach((p, i) => { if (Math.abs(p - now) < Math.abs(this.pos[best] - now)) best = i; });
    return best;
  }

  /* ---------- Stacked engine: every style with fx ---------- */
  stacked() {
    const { root } = this;
    this.dragger(this.view, dx => {
      root.style.removeProperty('--ts-drag');
      if (Math.abs(dx) > 40) (dx < 0) !== this.rtl ? this.next() : this.prev();
    }, dx => root.style.setProperty('--ts-drag', dx));
    // Side styles: click a side slide to open it.
    if (this.p.side) this.track.addEventListener('click', e => this.pick(e));
  }

  pick(e) {
    const i = this.slides.indexOf(e.target.closest('.ts__slide'));
    if (i > -1 && i !== this.index) { e.preventDefault(); this.go(i); }
  }

  // Pointer drag. Touch on the scroll engine stays native; a mouse drags it by hand.
  dragger(area, end, move) {
    area.addEventListener('pointerdown', e => {
      if (e.button || e.target.closest('button') || (!this.o.fx && e.pointerType !== 'mouse')) return;
      const x = e.clientX, scroll = this.track.scrollLeft, start = this.index;
      this.drag = 1;
      this.moved = 0;
      const mv = ev => {
        const dx = ev.clientX - x;
        if (!this.moved && Math.abs(dx) > 5) { this.moved = 1; this.root.classList.add('is-dragging'); }
        if (this.moved) move(dx, scroll);
      };
      const up = ev => {
        removeEventListener('pointermove', mv);
        removeEventListener('pointerup', up);
        removeEventListener('pointercancel', up);
        this.root.classList.remove('is-dragging');
        this.drag = 0;
        setTimeout(() => (this.moved = 0)); // after the click that ends the drag
        end(ev.type === 'pointerup' ? ev.clientX - x : 0, start);
      };
      addEventListener('pointermove', mv);
      addEventListener('pointerup', up);
      addEventListener('pointercancel', up);
    });
    // Swallow the click that ends a drag, so links inside slides do not fire.
    area.addEventListener('click', e => {
      if (this.moved) { e.preventDefault(); e.stopPropagation(); }
    }, true);
  }

  /* ---------- Shared ---------- */
  layout() {
    const { o, root } = this;
    if (this.pos && !root.clientWidth) return; // hidden, in a closed tab for example: keep the place
    if (o.perView) {
      // Container breakpoints: "1 560:2 900:3" is 1 per view, 2 from 560px wide, 3 from 900px.
      let pv = 1;
      o.perView.split(/\s+/).forEach(t => {
        const [a, b] = t.split(':');
        if (b == null) pv = +a; else if (root.clientWidth >= +a) pv = +b;
      });
      root.style.setProperty('--ts-pv', this.pv = pv);
    }
    if (o.fx) this.last = this.slides.length - 1;
    else {
      this.pos = this.positions();
      this.last = this.pos.indexOf(this.pos[this.pos.length - 1]);
    }
    this.set(Math.min(this.index, this.last));
  }

  // Any number, made into a slide that exists.
  at(i) {
    const n = this.last + 1;
    i = Math.round(i) || 0;
    return this.o.loop ? (i % n + n) % n || 0 : Math.max(0, Math.min(n - 1, i));
  }

  go(i, instant) {
    const { o, track } = this;
    if (!track) return; // a style with nothing to slide, such as gallery or ticker
    i = this.at(i);
    if (!o.fx) track.scrollTo({ left: this.pos[i] * (this.rtl ? -1 : 1), behavior: instant || reduce ? 'auto' : 'smooth' });
    this.set(i);
  }
  next() { this.go(this.index + 1); }
  prev() { this.go(this.index - 1); }

  // Apply index i to slides, nav, arrows and counter.
  set(i) {
    const { o, p, slides, last, root } = this;
    const old = this.index;
    const n = slides.length;
    // Moving forward through a deck throws the old top card away.
    if (p.pile && i !== old && i === (old + 1) % n) {
      const top = slides[old];
      top.classList.add('is-thrown');
      top.addEventListener('animationend', () => top.classList.remove('is-thrown'), { once: true });
    }
    this.index = i;
    slides.forEach((s, k) => {
      s.classList.toggle('is-active', k === i);
      if (!o.fx) return;
      let off = k - i;
      if (p.pile) off = (off + n) % n;
      else if (o.loop && Math.abs(off) > n / 2) off -= Math.sign(off) * n;
      s.style.setProperty('--o', off);
      s.style.setProperty('--a', Math.abs(off));
      s.style.zIndex = n - Math.abs(off);
      // Hidden slides leave the tab order; side slides stay clickable.
      if (p.side) s.setAttribute('aria-hidden', k !== i);
      else s.inert = k !== i;
    });
    if (o.nav) {
      const nav = this.navEl;
      if (nav.children.length !== last + 1) this.makeNav();
      [...nav.children].forEach((b, k) => b.setAttribute('aria-current', k === i));
      if (o.nav !== 'dot') this.reveal(nav.children[i]);
    }
    if (this.prevBtn) {
      this.prevBtn.disabled = !o.loop && i === 0;
      this.nextBtn.disabled = !o.loop && i === last;
    }
    // data-auto-height: as tall as the slides you can see.
    if (o.fit) {
      const h = Math.max(...slides.slice(i, i + Math.ceil(this.pv || 1)).map(s => s.offsetHeight));
      this.track.style.height = h ? h + 'px' : ''; // 0 while hidden
    }
    if (this.countEl) this.countEl.textContent = `${i + 1} / ${last + 1}`;
    p.set?.(this, i, old);
    if (i !== old) {
      if (o.autoplay) this.restart();
      root.dispatchEvent(new CustomEvent('teenyslider:change', { detail: { index: i, slide: slides[i] } }));
    }
  }

  // One nav button per position: dots and thumbnails here, other kinds in their style.
  makeNav() {
    const { navEl, slides, o } = this;
    navEl.textContent = '';
    for (let k = 0; k <= this.last; k++) {
      const s = slides[k], img = s.querySelector('img');
      const b = button('ts__' + o.nav, `Go to slide ${k + 1}`);
      if (o.nav === 'thumb' && img) {
        const t = el('img');
        t.src = s.dataset.thumb || img.currentSrc || img.src;
        t.alt = '';
        t.loading = 'lazy';
        b.append(t);
      }
      this.p.dress?.(b, s, k);
      b.onclick = () => this.go(k);
      navEl.append(b);
    }
  }

  // Scroll a thumbnail or tab into view inside its own strip, never the page.
  reveal(b) {
    const nav = this.navEl;
    if (b && (nav.scrollWidth > nav.clientWidth || nav.scrollHeight > nav.clientHeight)) nav.scrollTo({
      left: b.offsetLeft - (nav.clientWidth - b.offsetWidth) / 2,
      top: b.offsetTop - (nav.clientHeight - b.offsetHeight) / 2,
      behavior: reduce ? 'auto' : 'smooth'
    });
  }

  /* ---------- Autoplay: a CSS animation is the timer, so pausing is exact ---------- */
  autoplay() {
    const { root, o, view } = this;
    root.style.setProperty('--ts-time', o.autoplay + 'ms');
    const bar = this.bar = el('div', 'ts__bar', '<i></i>');
    if (!o.progress) bar.classList.add('ts__bar--hidden');
    // Autoplay always rewinds to the first slide after the last.
    bar.firstChild.addEventListener('animationend', () => this.go(this.index < this.last ? this.index + 1 : 0));
    const pause = button('ts__pause', 'Pause autoplay');
    pause.onclick = () => {
      const stop = root.classList.toggle('is-stopped');
      pause.setAttribute('aria-label', (stop ? 'Play' : 'Pause') + ' autoplay');
      view.setAttribute('aria-live', stop ? 'polite' : 'off');
    };
    view.setAttribute('aria-live', 'off');
    view.append(bar, pause);
    // Pause while the slider is off screen.
    new IntersectionObserver(([e]) => root.classList.toggle('is-away', !e.isIntersecting)).observe(root);
  }

  restart() {
    const i = this.bar.firstChild;
    i.style.animation = 'none';
    void i.offsetWidth; // reflow, so the animation starts again
    i.style.animation = '';
  }
}
