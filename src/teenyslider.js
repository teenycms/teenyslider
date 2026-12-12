/*!
 * TeenySlider v1.0.0 | Zero-dependency sliders, carousels and galleries
 * 20 styles from one data-teeny-slider attribute. https://teenycms.github.io/teenyslider/
 * License: Apache-2.0
 */
(() => {
  'use strict';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';

  // Style presets. fx = stacked engine (all slides share one cell and CSS animates them).
  const PRESETS = {
    slide: {},
    fade: { fx: 1 },
    carousel: { perView: '1 560:2 900:3' },
    filmstrip: { dots: 0 },
    thumbs: { nav: 'thumb' },
    'thumbs-vertical': { nav: 'thumb' },
    autoplay: { autoplay: 5000, loop: 1, progress: 1 },
    zoom: { fx: 1, autoplay: 6000, loop: 1 },
    product: {},
    feature: { fx: 1, nav: 'tab', autoplay: 6000, loop: 1, arrows: 0 },
    coverflow: { fx: 1 },
    stack: { fx: 1, loop: 1 },
    compare: {},
    ticker: {},
    gallery: {},
    flap: { fx: 1, loop: 1 },
    stories: { fx: 1, nav: 'seg', autoplay: 5000, loop: 1, arrows: 0 },
    cube: { fx: 1, loop: 1 },
    accordion: { fx: 1, arrows: 0 },
    polaroid: { fx: 1, loop: 1 }
  };
  const PILE = /^(stack|polaroid)$/; // cyclic decks: the top card is thrown to the back
  const SIDE = /^(coverflow|accordion)$/; // side slides stay visible and clickable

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
  // A bare attribute or "true" switches an option on, "false" or "0" switches it off.
  const read = (v, def) => v == null ? def : v === '' || v === 'true' ? true : v === 'false' || v === '0' ? 0 : isNaN(v) ? v : +v;

  class Slider {
    constructor(root) {
      const d = root.dataset;
      const type = PRESETS[d.teenySlider] ? d.teenySlider : 'slide';
      const p = PRESETS[type];
      const o = this.o = {
        type,
        fx: p.fx,
        nav: p.nav || (read(d.dots, p.dots ?? 1) ? 'dot' : ''),
        loop: read(d.loop, p.loop),
        arrows: read(d.arrows, p.arrows ?? 1),
        autoplay: reduce ? 0 : read(d.autoplay, p.autoplay),
        progress: read(d.progress, p.progress),
        counter: read(d.counter, 0),
        perView: d.perView || p.perView
      };
      if (o.autoplay === true) o.autoplay = 5000;
      this.root = root;
      this.index = 0;
      // A bare <img> slide gets a wrapper, so every slide is a box (data-* moves with it).
      this.slides = [...root.children].map(c => {
        if (c.tagName !== 'IMG') return c;
        const w = el('div');
        Object.assign(w.dataset, c.dataset);
        c.replaceWith(w);
        w.append(c);
        return w;
      });
      root.teenySlider = this;
      root.classList.add('ts', 'ts--' + type);
      if (p.fx) root.classList.add('ts--fx');
      if (d.gap) root.style.setProperty('--ts-gap', isNaN(d.gap) ? d.gap : d.gap + 'px');
      if (d.ratio) root.style.setProperty('--ts-ratio', d.ratio);
      root.setAttribute('role', 'region');
      root.setAttribute('aria-roledescription', type === 'gallery' ? 'gallery' : 'carousel');
      if (!root.hasAttribute('aria-label')) root.setAttribute('aria-label', d.label || 'Slideshow');
      this.slides.forEach(s => s.classList.add('ts__slide'));
      /^(compare|ticker|gallery)$/.test(type) ? this[type]() : this.build();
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
      if (o.type === 'flap') {
        // Split-flap board: one tile per letter of the longest title (up to 24).
        this.titles = slides.map(s => (s.dataset.title || s.querySelector('figcaption,h1,h2,h3,h4')?.textContent || s.querySelector('img')?.alt || '').trim().toUpperCase().slice(0, 24));
        this.board = el('div', 'ts__board');
        this.board.setAttribute('aria-hidden', 'true');
        this.board.append(...Array.from({ length: Math.max(...this.titles.map(t => t.length)) }, () => el('span')));
        view.append(this.board);
      }
      if (o.nav) root.append(this.navEl = el('div', 'ts__nav ts__nav--' + o.nav));
      if (o.autoplay) this.autoplay();

      root.addEventListener('keydown', e => this.key(e));
      root.addEventListener('dragstart', e => e.preventDefault());
      this.rtl = getComputedStyle(root).direction === 'rtl';
      o.fx ? this.stacked() : this.scroller();
      new ResizeObserver(() => this.layout()).observe(root);
      this.layout();
    }

    // Arrow keys while focus is inside the slider (or its gallery dialog).
    key(e) {
      const k = e.key;
      if (e.defaultPrevented || e.target.matches('input,textarea,select') || !/^Arrow(Left|Right)$/.test(k)) return;
      e.preventDefault();
      (k === 'ArrowRight') !== this.rtl ? this.next() : this.prev();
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
      const { root, o, view } = this;
      this.dragger(this.view, dx => {
        root.style.removeProperty('--ts-drag');
        if (Math.abs(dx) > 40) (dx < 0) !== this.rtl ? this.next() : this.prev();
      }, dx => root.style.setProperty('--ts-drag', dx));
      const pick = e => {
        const i = this.slides.indexOf(e.target.closest('.ts__slide'));
        if (i > -1 && i !== this.index) { e.preventDefault(); this.go(i); }
      };
      // Coverflow and accordion: click a side slide (or hover an accordion panel) to open it.
      if (SIDE.test(o.type)) this.track.addEventListener('click', pick);
      if (o.type === 'accordion') this.track.addEventListener('pointerover', e => e.pointerType === 'mouse' && pick(e));
      // Stories: tap the left third to go back, anywhere else to go on.
      if (o.type === 'stories') view.addEventListener('click', e => {
        if (e.target.closest('button,a')) return;
        const r = view.getBoundingClientRect();
        (e.clientX - r.left < r.width / 3) !== this.rtl ? this.prev() : this.next();
      });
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
      if (o.perView) {
        // Container breakpoints: "1 560:2 900:3" is 1 per view, 2 from 560px wide, 3 from 900px.
        let pv = 1;
        o.perView.split(/\s+/).forEach(t => {
          const [a, b] = t.split(':');
          if (b == null) pv = +a; else if (root.clientWidth >= +a) pv = +b;
        });
        root.style.setProperty('--ts-pv', pv);
      }
      if (o.fx) this.last = this.slides.length - 1;
      else {
        this.pos = this.positions();
        this.last = this.pos.indexOf(this.pos[this.pos.length - 1]);
      }
      this.set(Math.min(this.index, this.last));
    }

    go(i, instant) {
      const { o, last } = this;
      i = o.loop ? (i + last + 1) % (last + 1) : Math.max(0, Math.min(last, i));
      if (!o.fx) this.track.scrollTo({ left: this.pos[i] * (this.rtl ? -1 : 1), behavior: instant || reduce ? 'auto' : 'smooth' });
      this.set(i);
    }
    next() { this.go(this.index + 1); }
    prev() { this.go(this.index - 1); }

    // Apply index i to slides, nav, arrows and counter.
    set(i) {
      const { o, slides, last, root } = this;
      const changed = i !== this.index;
      const n = slides.length;
      // Moving forward through a deck throws the old top card away.
      if (PILE.test(o.type) && changed && i === (this.index + 1) % n) {
        const top = slides[this.index];
        top.classList.add('is-thrown');
        top.addEventListener('animationend', () => top.classList.remove('is-thrown'), { once: true });
      }
      this.index = i;
      slides.forEach((s, k) => {
        s.classList.toggle('is-active', k === i);
        if (!o.fx) return;
        let off = k - i;
        if (PILE.test(o.type)) off = (off + n) % n;
        else if (o.loop && Math.abs(off) > n / 2) off -= Math.sign(off) * n;
        s.style.setProperty('--o', off);
        s.style.setProperty('--a', Math.abs(off));
        s.style.zIndex = n - Math.abs(off);
        // Hidden slides leave the tab order; side slides stay clickable.
        if (SIDE.test(o.type)) s.setAttribute('aria-hidden', k !== i);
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
      if (this.countEl) this.countEl.textContent = `${i + 1} / ${last + 1}`;
      if (this.board && this.shown !== i) this.flap(this.titles[this.shown = i]);
      if (changed) {
        if (o.autoplay) this.restart();
        root.dispatchEvent(new CustomEvent('teenyslider:change', { detail: { index: i, slide: slides[i] } }));
      }
    }

    // Dots, thumbnails or feature tabs: one button per position.
    makeNav() {
      const { navEl, slides, o } = this;
      navEl.textContent = '';
      for (let k = 0; k <= this.last; k++) {
        const s = slides[k], img = s.querySelector('img');
        const title = s.dataset.title || s.querySelector('h1,h2,h3,h4')?.textContent || '';
        // Tabs are named by their own text; dots and thumbnails need a label.
        const b = button('ts__' + o.nav, o.nav === 'tab' && title ? '' : `Go to slide ${k + 1}`);
        if (o.nav === 'thumb' && img) {
          const t = el('img');
          t.src = s.dataset.thumb || img.currentSrc || img.src;
          t.alt = '';
          t.loading = 'lazy';
          b.append(t);
        }
        if (o.nav === 'seg') b.append(el('i'));
        if (o.nav === 'tab') {
          const h = el('strong'), p = el('span');
          h.textContent = title;
          p.textContent = s.dataset.text || '';
          b.append(h, p, el('i'));
        }
        b.onclick = () => this.go(k);
        navEl.append(b);
      }
    }

    // Split-flap: every tile spins through random letters, then lands, left to right.
    flap(text) {
      const tiles = [...this.board.children];
      const target = text.padEnd(tiles.length);
      const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      let tick = 0;
      clearInterval(this.ft);
      const step = () => {
        tick++;
        tiles.forEach((t, k) => {
          const want = target[k], now = t.textContent || ' ';
          if (now === want && (want === ' ' || tick > 4 + k)) return;
          t.textContent = tick > 4 + k || reduce ? want : ABC[Math.random() * 36 | 0];
          t.className = t.className === 'a' ? 'b' : 'a'; // swap names to replay the flip
        });
        if (tick > 4 + tiles.length || reduce) clearInterval(this.ft);
      };
      this.ft = setInterval(step, 55);
      step();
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

    /* ---------- Compare: a native range input does the keyboard and a11y work ---------- */
    compare() {
      const { root, slides } = this;
      const view = el('div', 'ts__view');
      slides.slice(0, 2).forEach((s, i) => {
        const tag = el('span', 'ts__label ts__label--' + i);
        tag.textContent = s.dataset.label || (i ? 'After' : 'Before');
        view.append(s, tag);
      });
      const range = el('input', 'ts__range');
      Object.assign(range, { type: 'range', min: 0, max: 100, value: 50 });
      range.setAttribute('aria-label', root.getAttribute('aria-label'));
      range.oninput = () => root.style.setProperty('--ts-pos', range.value + '%');
      view.append(range, el('span', 'ts__handle', ICON + ICON));
      root.append(view);
    }

    /* ---------- Ticker: the content runs twice so the loop is seamless ---------- */
    ticker() {
      const { root, slides } = this;
      const view = el('div', 'ts__view');
      const track = el('div', 'ts__track');
      track.append(...slides, ...slides.map(s => {
        const c = s.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        c.inert = true;
        return c;
      }));
      view.append(track);
      root.append(view);
      const speed = +root.dataset.speed || 60; // pixels per second
      new ResizeObserver(() => root.style.setProperty('--ts-time', track.scrollWidth / 2 / speed + 's')).observe(track);
    }

    /* ---------- Gallery: a grid that opens a full-screen slider ---------- */
    gallery() {
      const { root, slides } = this;
      let dialog, inner;
      const open = i => {
        if (!dialog) {
          dialog = el('dialog', 'ts-dialog');
          dialog.setAttribute('aria-label', root.getAttribute('aria-label'));
          const close = button('ts-dialog__close', 'Close', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>');
          close.onclick = () => dialog.close();
          dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
          inner = el('div');
          inner.dataset.teenySlider = 'slide';
          inner.dataset.counter = '';
          inner.dataset.label = root.getAttribute('aria-label');
          inner.append(...slides.map(s => {
            const c = s.cloneNode(true);
            ['tabindex', 'role', 'aria-label', 'class'].forEach(a => c.removeAttribute(a));
            return c;
          }));
          dialog.append(close, inner);
          dialog.addEventListener('keydown', e => inner.teenySlider.key(e));
          document.body.append(dialog);
          new Slider(inner);
        }
        dialog.showModal();
        inner.teenySlider.layout();
        inner.teenySlider.go(i, 1);
      };
      slides.forEach((s, i) => {
        s.tabIndex = 0;
        s.setAttribute('role', 'button');
        s.setAttribute('aria-label', 'Open photo ' + (i + 1));
        s.onclick = () => open(i);
        s.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } };
      });
    }
  }

  const init = (scope = document) => {
    const found = [...scope.querySelectorAll('[data-teeny-slider]')];
    if (scope.matches?.('[data-teeny-slider]')) found.unshift(scope);
    found.forEach(r => r.teenySlider || new Slider(r));
  };

  window.teenyslider = { init, get: r => r.teenySlider };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', () => init()) : init();
})();
