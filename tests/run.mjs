// All tests, in a real Chrome. Usage: node tests/run.mjs [part of a test's name]
// Needs Node 22 or newer and Chrome, and nothing from npm.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { open, serve, wait } from './browser.mjs';

const tests = [];
const test = (name, options, body) => tests.push({ name, options, body });
const DEMO = '/demo/', SITE = '/';
const COUNT = readFileSync(new URL('../README.md', import.meta.url), 'utf8').match(/^\| \d+ \| `/gm).length;

/* ---------- Every style ---------- */

for (const [name, url] of [['full file', DEMO], ['core and packs', DEMO + '?packs'], ['packs before the core', DEMO + '?packs=late'], ['right to left', DEMO + '?rtl']]) {
  test('every style starts: ' + name, { url }, async p => {
    const r = await p.run(() => {
      const all = [...document.querySelectorAll('[data-teeny-slider]')];
      return { wrong: all.filter(x => x.teenySlider?.o.type !== x.dataset.teenySlider).map(x => x.dataset.teenySlider), styles: new Set(all.map(x => x.dataset.teenySlider)).size };
    });
    assert.deepEqual(r, { wrong: [], styles: COUNT });
  });
}

for (const [name, options] of [['desktop', { url: DEMO }], ['phone', { url: DEMO, width: 375, phone: true }], ['right to left', { url: DEMO + '?rtl' }], ['phone website', { url: SITE, width: 375, phone: true }]]) {
  test('the page never scrolls sideways: ' + name, options, async p => {
    const r = await p.run(async () => {
      const wide = [], check = where => { const d = document.documentElement; if (d.scrollWidth > d.clientWidth) wide.push(where); };
      const tabs = document.querySelectorAll('[role="tab"]');
      if (!tabs.length) check('page');
      for (const t of tabs) { t.click(); await wait(300); check(t.id); }
      return wide;
    });
    assert.deepEqual(r, []);
  });
}

// One bundle per style must look exactly like the full file, or a style leans on another one's CSS.
for (const part of [0, 1, 2]) {
  test(`each style looks the same in its own bundle (${part + 1} of 3)`, { url: SITE, reduce: true, limit: 150000 }, async p => {
    const r = await p.run(async part => {
      const pieces = await (await fetch('/builder/pieces.json')).json();
      const demo = new DOMParser().parseFromString(await (await fetch('/demo/')).text(), 'text/html');
      const full = { js: await (await fetch('/dist/teenyslider.min.js')).text(), css: await (await fetch('/dist/teenyslider.min.css')).text() };
      const frame = async (f, html) => {
        const i = document.createElement('iframe');
        i.style.cssText = 'position:fixed;inset:0 auto auto 0;width:900px;height:900px;opacity:.01';
        i.srcdoc = `<!doctype html><style>${f.css}</style><body>${html}<script>${f.js.replace(/<\/script/g, '<\\/script')}<\/script>`;
        document.body.append(i);
        await new Promise(r => { i.onload = r; });
        await wait(250);
        return i;
      };
      // Margins are left out: Chrome sometimes reports an auto margin as 0. A wrong margin still shows, as a wrong position.
      const look = i => [...i.contentDocument.querySelectorAll('body *:not(script)')].map(e => {
        const r = e.getBoundingClientRect();
        const css = [null, '::before', '::after'].map(x => { const c = i.contentWindow.getComputedStyle(e, x); return x && c.content === 'none' ? '' : [...c].filter(k => !/^(--|margin)/.test(k)).map(k => k + c.getPropertyValue(k)).join(); });
        return [e.className, r.x.toFixed(1), r.y.toFixed(1), r.width.toFixed(1), r.height.toFixed(1), ...css].join('|');
      }).join('\n');
      const different = [];
      for (const [id, piece] of Object.entries(pieces.styles).filter((_, k) => k % 3 === part)) {
        const html = demo.querySelector(`[data-teeny-slider="${id}"]`).outerHTML;
        const a = await frame({ js: [pieces.queue, piece.js, pieces.engine.js].join('\n'), css: pieces.engine.css + piece.css }, html), b = await frame(full, html);
        let same = look(a) === look(b);
        for (let k = 0; k < 6 && !same; k++) { await wait(400); same = look(a) === look(b); }
        if (!same) different.push(id);
        a.remove();
        b.remove();
      }
      return different;
    }, part);
    assert.deepEqual(r, []);
  });
}

test('reduced motion: nothing moves', { url: DEMO, reduce: true }, async p => {
  const r = await p.run(async () => {
    const moving = [];
    for (const t of document.querySelectorAll('[role="tab"]')) {
      t.click();
      await wait(200);
      for (const x of document.querySelectorAll('.panel:not([hidden]) .ts')) {
        x.teenySlider.next?.();
        await wait(20);
        if (x.getAnimations({ subtree: true }).length) moving.push(x.dataset.teenySlider);
      }
    }
    return moving;
  });
  assert.deepEqual(r, []);
});

for (const part of [0, 1, 2]) test(`the arrow keys move every sliding style (${part + 1} of 3)`, { url: DEMO }, async p => {
  const all = await p.run(() => [...new Set([...document.querySelectorAll('[data-teeny-slider]')].filter(x => x.teenySlider.track && x.querySelector('button')).map(x => x.dataset.teenySlider))]);
  const stuck = [];
  for (const name of all.filter((_, k) => k % 3 === part)) {
    const can = await p.run(async name => {
      await openTab(group(name));
      const x = slider(name), s = x.teenySlider;
      if (name !== 'swipe-cards') s.go(0, 1);
      await wait(250);
      [...x.querySelectorAll('button:not(:disabled)')].find(b => b.offsetWidth && getComputedStyle(b).visibility === 'visible')?.focus({ preventScroll: true });
      return s.last > 0 && x.contains(document.activeElement);
    }, name);
    if (!can) continue;
    await p.key('ArrowRight');
    if (await p.run(async name => { await wait(500); return slider(name).teenySlider.index; }, name) !== 1) stuck.push(name);
  }
  assert.deepEqual(stuck, []);
  assert.ok(all.length > 50, 'too few styles were tried');
});

/* ---------- Trying to break it ---------- */

test('garbage and hostile settings', { url: DEMO }, async p => {
  const r = await p.run(async () => {
    const samples = {}, problems = [];
    const page = new DOMParser().parseFromString(await (await fetch('/demo/')).text(), 'text/html');
    page.querySelectorAll('[data-teeny-slider]').forEach(x => { samples[x.dataset.teenySlider] ??= x.outerHTML; });
    window.hits = 0;
    window.hit = () => window.hits++;
    window.addEventListener('error', e => problems.push(e.message));
    console.warn = () => {};
    console.error = (...a) => problems.push(String(a.at(-1)));
    const bad = ['', '-1', '0', 'abc', '1e9', 'NaN', '0.5', '"><img src=x onerror=hit()>', 'url(javascript:hit())', ';}*{display:none}'];
    const onSlider = ['autoplay', 'loop', 'perView', 'arrows', 'dots', 'gap', 'ratio', 'rows', 'speed', 'zoom', 'thumbs', 'cover', 'tag', 'value', 'name', 'yes', 'no', 'done', 'units', 'ended', 'spin', 'label', 'device', 'url', 'wheel', 'free', 'autoHeight', 'counter', 'directions', 'card'];
    const onSlide = ['title', 'text', 'ends', 'code', 'from', 'to', 'address', 'color', 'pin', 'depth', 'bio', 'featured', 'badge', 'label', 'thumb', 'large'];
    for (const [name, html] of Object.entries(samples)) for (const v of bad) {
      const d = mount(html), x = d.firstElementChild;
      onSlider.forEach(a => { x.dataset[a] = v; });
      [...x.children].forEach(c => onSlide.forEach(a => { if (a in c.dataset || a === 'title') c.dataset[a] = v; }));
      try {
        teenyslider.init(d);
        const s = x.teenySlider;
        s?.next();
        s?.prev();
        d.querySelectorAll('button').forEach(b => b.click());
      } catch (e) { problems.push(`${name} [${v}] ${e.message}`); }
      d.remove();
    }
    await wait(1500);
    return { problems: [...new Set(problems)], ran: window.hits };
  });
  assert.deepEqual(r, { problems: [], ran: 0 });
});

test('go() with any number lands on a real slide', { url: DEMO }, async p => {
  const r = await p.run(() => {
    const wrong = [];
    for (const x of document.querySelectorAll('[data-teeny-slider]')) {
      const s = x.teenySlider, name = x.dataset.teenySlider;
      for (const v of [-10, 99, 1.5, NaN, '2', undefined, -1, Infinity]) {
        try {
          s.go(v);
          s.next();
          s.prev();
        } catch (e) { wrong.push(`${name} go(${v}) ${e.message}`); }
        if (!s.track && name !== 'picker') continue; // a style with nothing to slide only has to stay calm
        if (!Number.isInteger(s.index) || s.index < 0 || s.index > s.last) wrong.push(`${name} go(${v}) is at ${s.index}`);
      }
    }
    return wrong;
  });
  assert.deepEqual(r, []);
});

test('one broken slider does not stop the others', { url: DEMO }, async p => {
  const r = await p.run(() => {
    const d = mount('<div data-teeny-slider="slide"><img src="/pic?a"></div><div data-teeny-slider="fade"><img src="/pic?b"></div>');
    Object.defineProperty(d.firstChild, 'dataset', { get: () => ({ teenySlider: 'slide', get gap() { throw new Error('broken on purpose'); } }) });
    let said = 0;
    console.error = () => said++;
    teenyslider.init(d);
    return [!!d.lastChild.teenySlider, said];
  });
  assert.deepEqual(r, [true, 1]);
});

test('empty sliders, one slide, plain text', { url: DEMO }, async p => {
  const r = await p.run(async () => {
    const names = [...new Set([...document.querySelectorAll('[data-teeny-slider]')].map(x => x.dataset.teenySlider))], problems = [];
    console.error = (...a) => problems.push(String(a.at(-1)));
    const d = mount(names.map(n => `<div data-teeny-slider="${n}"></div><div data-teeny-slider="${n}" data-auto-height data-wheel data-free><img src="/pic?a"></div><div data-teeny-slider="${n}"><p>a</p><p>b</p></div>`).join(''));
    teenyslider.init(d);
    await wait(400);
    for (const x of d.children) x.teenySlider?.next();
    await wait(300);
    return { problems, started: d.querySelectorAll('.ts').length - names.length * 2 };
  });
  assert.deepEqual(r.problems, []);
  assert.ok(r.started >= 0);
});

test('many clicks at once', { url: DEMO, limit: 120000 }, async p => {
  const r = await p.run(async () => {
    const wrong = [];
    let seed = 7;
    const random = n => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
    for (const x of [...document.querySelectorAll('[data-teeny-slider]')]) {
      const s = x.teenySlider, name = x.dataset.teenySlider;
      const tab = document.getElementById('tab-' + x.closest('.panel').id);
      if (tab.getAttribute('aria-selected') !== 'true') { tab.click(); await wait(200); }
      for (let k = 0; k < 60; k++) {
        const buttons = [...x.querySelectorAll('button:not(:disabled)')], what = random(4);
        try { what === 0 ? s.next() : what === 1 ? s.prev() : buttons.length && buttons[random(buttons.length)].click(); } catch (e) { wrong.push(`${name}: ${e.message}`); }
        if (k % 20 === 19) await wait(20);
      }
      if (!s.track) continue;
      let good = false;
      for (let k = 0; k < 12 && !good; k++) {
        await wait(250);
        const active = s.slides.filter(y => y.classList.contains('is-active')).length;
        good = (active === 1 || name === 'swipe-cards') && s.index >= 0 && s.index <= s.last && (s.p.fx || s.nearest() === s.index);
      }
      if (!good) wrong.push(`${name} did not settle`);
      document.querySelectorAll('dialog[open]').forEach(d => d.close());
    }
    return wrong;
  });
  assert.deepEqual(r, []);
});

test('photos that fail or never answer, and sliders removed halfway', { url: DEMO }, async p => {
  const r = await p.run(async () => {
    const page = await (await fetch('/demo/')).text(), problems = [];
    window.addEventListener('error', e => problems.push(e.message));
    console.error = (...a) => problems.push(String(a.at(-1)));
    for (const src of ['/dead', '/hang']) {
      const parsed = new DOMParser().parseFromString(page.replace(/\/pic\?[^"]*/g, src), 'text/html');
      for (const x of parsed.querySelectorAll('[data-teeny-slider]')) {
        const d = mount(x.outerHTML);
        try {
          teenyslider.init(d);
          d.firstChild.teenySlider.next();
          d.querySelectorAll('button').forEach(b => b.click());
        } catch (e) { problems.push(`${x.dataset.teenySlider}: ${e.message}`); }
        src === '/hang' ? d.remove() : setTimeout(() => d.remove(), 200);
      }
    }
    await wait(5000);
    return [...new Set(problems)];
  });
  assert.deepEqual(r, []);
});

test('500 slides start quickly', { url: DEMO }, async p => {
  const r = await p.run(() => ['slide', 'fade', 'thumbs', 'gallery', 'stories', 'honeycomb', 'ring', 'picker', 'prize-wheel', 'memory'].map(n => {
    const d = mount(`<div data-teeny-slider="${n}">${'<img src="/pic?a" alt="x">'.repeat(500)}</div>`), t = performance.now();
    teenyslider.init(d);
    void d.offsetHeight;
    const ms = Math.round(performance.now() - t);
    d.remove();
    return [n, ms];
  }).filter(([, ms]) => ms > 1500));
  assert.deepEqual(r, []);
});

/* ---------- Single promises ---------- */

test('autoplay is never faster than once a second', { url: DEMO }, async p => {
  const r = await p.run(async () => {
    const d = mount('<div data-teeny-slider="fade" data-autoplay="1"><img src="/pic?a"><img src="/pic?b"><img src="/pic?c"></div>');
    let n = 0;
    scrollTo(0, 0);
    d.firstChild.addEventListener('teenyslider:change', () => n++);
    teenyslider.init(d);
    await wait(3400);
    return n;
  });
  assert.ok(r >= 1 && r <= 3, `${r} changes in 3.4 seconds`);
});

test('copies never repeat an id', { url: DEMO }, async p => {
  const r = await p.run(() => {
    const names = ['ticker', 'drift', 'gallery', 'memory'];
    const d = mount(names.map(n => `<div data-teeny-slider="${n}"><a id="one-${n}"><img id="two-${n}" src="/pic?a" alt="x"></a></div>`).join(''));
    teenyslider.init(d);
    d.querySelector('.ts--gallery .ts__slide').click();
    return names.flatMap(n => [document.querySelectorAll('#one-' + n).length, document.querySelectorAll('#two-' + n).length]).filter(n => n > 1);
  });
  assert.deepEqual(r, []);
});

test('timers stop when a slider leaves the page', { url: DEMO }, async p => {
  const r = await p.run(async () => {
    const live = new Set(), set = window.setInterval, clear = window.clearInterval;
    window.setInterval = (f, ms) => { const i = set(f, ms); live.add(i); return i; };
    window.clearInterval = i => { live.delete(i); clear(i); };
    const d = mount(`<span data-teeny-slider="headline" data-loop data-autoplay="1000"><b>a</b><b>b</b></span><div data-teeny-slider="countdown"><div data-ends="${new Date(Date.now() + 1e8).toISOString()}">x</div></div>`);
    scrollTo(0, 0);
    teenyslider.init(d);
    await wait(500);
    const running = live.size;
    d.remove();
    await wait(2300);
    return [running, live.size];
  });
  assert.deepEqual(r, [2, 0]);
});

test('a slider in a closed tab keeps its place', { url: DEMO }, async p => {
  const r = await p.run(async () => {
    await openTab('basics');
    slider('carousel').teenySlider.go(2);
    await wait(1000);
    await openTab('fun');
    await openTab('basics');
    const s = slider('carousel').teenySlider;
    return [s.index, s.nearest()];
  });
  assert.deepEqual(r, [2, 2]);
});

test('mouse wheel, auto height and free scroll', { url: DEMO }, async p => {
  const at = await p.run(async () => {
    const x = document.querySelector('[data-wheel]');
    x.scrollIntoView({ block: 'center' });
    await wait(500);
    const r = x.getBoundingClientRect();
    return { x: r.left + 200, y: r.top + 100, height: x.teenySlider.track.offsetHeight, page: scrollY };
  });
  await p.wheel(at.x, at.y, 100);
  await wait(1000);
  const one = await p.run(() => { const s = document.querySelector('[data-wheel]').teenySlider; return { index: s.index, height: s.track.offsetHeight, page: scrollY }; });
  assert.equal(one.index, 1);
  assert.equal(one.page, at.page);
  assert.ok(one.height > at.height, 'the taller slide did not make the slider taller');
  await p.wheel(at.x, at.y, 100);
  await wait(1000);
  await p.wheel(at.x, at.y, 100);
  await wait(500);
  assert.ok(await p.run(() => scrollY) > at.page, 'the page did not scroll on at the last slide');
});

test('swipe cards: touch, keys and the end of the deck', { url: DEMO, width: 375, phone: true }, async p => {
  const at = await p.run(async () => {
    await openTab('fun');
    const x = slider('swipe-cards');
    window.answers = [];
    x.addEventListener('teenyslider:choice', e => window.answers.push(e.detail.choice));
    x.scrollIntoView({ block: 'center' });
    await wait(400);
    const r = x.querySelector('.is-active').getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  });
  await p.swipe(at, [at[0] + 140, at[1]]);
  await p.run(async () => { await wait(300); slider('swipe-cards').querySelector('.ts__yes').focus(); });
  await p.key('ArrowLeft');
  await p.key('ArrowRight');
  await p.key('ArrowRight');
  const r = await p.run(() => [window.answers, slider('swipe-cards').querySelector('.ts__done').hidden, document.activeElement.className]);
  assert.deepEqual(r, [['yes', 'no', 'yes', 'yes'], false, 'ts__again']);
});

test('picker, coupon, gift box, countdown and memory', { url: DEMO }, async p => {
  await p.run(async () => { await openTab('text'); slider('picker').scrollIntoView({ block: 'center' }); await wait(400); slider('picker').focus(); });
  await p.key('ArrowDown');
  const r = await p.run(async () => {
    await wait(500);
    const out = { picker: slider('picker').querySelector('input').value };
    await openTab('shop');
    const copy = slider('coupon').querySelector('.ts__copy');
    let copied;
    navigator.clipboard.writeText = async t => { copied = t; };
    slider('coupon').querySelector('.ts__tear').click();
    copy.click();
    out.coupon = [copied, document.activeElement === copy];
    slider('gift-box').querySelector('.ts__open').click();
    out.gift = document.activeElement === slider('gift-box').teenySlider.slides[0];
    out.over = slider('countdown').querySelectorAll('.is-over').length;
    const m = slider('memory'), cards = () => [...m.querySelectorAll('.ts__tile')];
    let moves;
    m.addEventListener('teenyslider:done', e => { moves = e.detail.moves; });
    out.hidden = cards().every(c => /^Card \d+$/.test(c.getAttribute('aria-label')));
    for (const c of cards()) if (!c.classList.contains('is-up')) { c.click(); cards().find(o => o !== c && o.slide === c.slide).click(); }
    out.memory = moves === cards().length / 2;
    return out;
  });
  assert.deepEqual(r, { picker: '10', coupon: ['COFFEE20', true], gift: true, over: 1, hidden: true, memory: true });
});

test('scratch card and both compares work with a mouse', { url: DEMO }, async p => {
  const box = async (name, inside, tab) => p.run(async (name, inside, tab) => {
    await openTab(tab);
    const x = slider(name);
    x.scrollIntoView({ block: 'center' });
    await wait(400);
    const r = x.querySelector(inside).getBoundingClientRect();
    return [r.left, r.top, r.width, r.height];
  }, name, inside, tab);
  let [x, y, w, h] = await box('scratch-card', 'canvas', 'fun');
  for (let k = 1; k < 8; k++) await p.drag([x + 10, y + h * k / 8], [x + w - 10, y + h * k / 8], 12);
  assert.ok(await p.run(() => slider('scratch-card').querySelector('canvas').classList.contains('is-gone')), 'the silver did not come off');
  [x, y, w, h] = await box('compare', '.ts__view', 'photo');
  await p.drag([x + w / 2, y + h / 2], [x + w * 0.8, y + h / 2]);
  assert.ok(await p.run(() => +slider('compare').querySelector('input').value) > 70);
  [x, y, w, h] = await box('compare-vertical', '.ts__view', 'photo');
  await p.drag([x + w / 2, y + h / 2], [x + w / 2, y + h * 0.8]);
  assert.ok(await p.run(() => +slider('compare-vertical').querySelector('input').value) > 70);
});

/* ---------- Website ---------- */

test('playground shows every style', { url: SITE }, async p => {
  const r = await p.run(async () => {
    const options = [...document.querySelectorAll('#pick-list [role="option"]')], wrong = [];
    for (const o of options) {
      o.click();
      await wait(30);
      if (document.querySelector('#stage > div').teenySlider?.o.type !== o.dataset.style || !location.search.includes('style=' + o.dataset.style)) wrong.push(o.dataset.style);
    }
    return { wrong, count: options.length, boxes: document.querySelectorAll('#b-list input').length };
  });
  assert.deepEqual(r, { wrong: [], count: COUNT, boxes: COUNT });
});

test('playground: search, keys, categories and arrows', { url: SITE }, async p => {
  const state = () => p.run(() => ({
    style: document.querySelector('#stage > div').dataset.teenySlider, name: document.getElementById('pick-open').innerText, count: document.getElementById('pick-count').textContent,
    open: !document.getElementById('pick-pop').hidden, shown: [...document.querySelectorAll('#pick-list [role="option"]')].filter(o => o.offsetHeight).length, focus: document.activeElement.id
  }));
  const type = text => p.run(text => { const f = document.getElementById('pick-find'); f.value = text; f.dispatchEvent(new Event('input')); }, text);
  assert.deepEqual(await state(), { style: 'slide', name: 'Slide', count: `1 of ${COUNT}`, open: false, shown: 0, focus: '' });

  await p.run(() => document.getElementById('pick-open').click());
  assert.deepEqual(await state().then(({ focus, shown }) => [focus, shown]), ['pick-find', COUNT]);
  await type('RESTAURANT menu');
  assert.equal((await state()).shown, 1);
  await p.key('Enter');
  assert.deepEqual(await state().then(({ style, open, focus }) => [style, open, focus]), ['menu', false, 'pick-open']);

  await p.key('Enter');
  await type('no such <b>style</b>');
  assert.equal((await state()).shown, 0);
  await p.key('Enter');
  assert.equal((await state()).style, 'menu', 'Enter with nothing found must change nothing');
  await p.key('Escape');
  assert.deepEqual(await state().then(({ open, focus }) => [open, focus]), [false, 'pick-open']);

  // A category limits the list and the arrows, and the arrows go round.
  await p.run(() => document.querySelector('[data-cat="Text"]').click());
  const first = await state();
  assert.deepEqual([first.style, first.count.split(' ')[0]], ['quote', '1']);
  await p.run(() => document.getElementById('pick-prev').click());
  const last = await state();
  assert.equal(last.count, last.count.replace(/^(\d+) of \d+$/, '$1 of $1'), 'going back from the first must land on the last');
  await p.run(() => document.getElementById('pick-next').click());
  assert.equal((await state()).style, 'quote');
  await p.run(() => document.getElementById('pick-open').click());
  await type('carousel');
  assert.equal((await state()).shown, 0);
  await p.run(() => document.getElementById('pick-all').click());
  assert.ok((await state()).shown > 0, 'looking in every category must find it');
  await p.key('ArrowDown');
  await p.key('ArrowUp');
  await p.key('Enter');
  assert.equal((await state()).open, false);
});

for (const [name, query, style] of [['a real one', '?style=menu&styles=ring,fade', 'menu'], ['a made-up one', '?style=__proto__', 'slide'], ['code', '?style=%22%3E%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E', 'slide']]) {
  test('playground: a link to a style, ' + name, { url: SITE + query + '#playground' }, async p => {
    const r = await p.run(async () => {
      const before = document.querySelector('#stage > div').dataset.teenySlider, ticks = document.querySelectorAll('#b-list input:checked').length;
      document.getElementById('pick-next').click();
      return { before, ticks, address: location.search, images: document.querySelectorAll('img[src="x"]').length };
    });
    assert.equal(r.before, style);
    assert.equal(r.images, 0);
    if (style === 'menu') {
      assert.equal(r.ticks, 2);
      assert.match(r.address, /^\?styles=ring,fade&style=/, 'choosing a style must keep the ticks in the address');
    }
  });
}

test('bundle builder: 200 quick ticks give the right file', { url: SITE }, async p => {
  const r = await p.run(async () => {
    const boxes = [...document.querySelectorAll('#b-list input')], files = [];
    for (let k = 0; k < 200; k++) boxes[k * 37 % boxes.length].click();
    await wait(2500);
    URL.createObjectURL = b => { files.push(b); return 'blob:x'; };
    HTMLAnchorElement.prototype.click = () => {};
    document.getElementById('b-js').click();
    const named = (await files[0].text()).split('\n')[0].split('custom: ')[1].split(' |')[0].split(', ');
    return [boxes.filter(b => b.checked).map(b => b.value).sort().join(), named.sort().join()];
  });
  assert.equal(r[0], r[1]);
});

test('bundle builder: a shared link only takes real names', { url: SITE + '?styles=__proto__,constructor,carousel,carousel,%2A%2F%3Cscript%3Ealert(1)%3C%2Fscript%3E#builder' }, async p => {
  assert.deepEqual(await p.run(() => [...document.querySelectorAll('#b-list input:checked')].map(b => b.value)), ['carousel']);
});

for (const [pieces, ms] of [['hang', 16000], ['bad', 500]]) {
  test(`bundle builder: a server that ${pieces === 'hang' ? 'never answers' : 'sends the wrong thing'}`, { url: SITE + '?styles=carousel#builder', pieces }, async p => {
    await wait(ms);
    assert.deepEqual(await p.run(() => [document.getElementById('b-size').textContent, document.getElementById('b-js').disabled]), ['Could not load the styles', true]);
  });
}

/* ---------- Run them, a few browsers at a time ---------- */

const wanted = process.argv[2]?.toLowerCase();
const queue = tests.filter(t => !wanted || t.name.toLowerCase().includes(wanted));
const total = queue.length, failed = [];
if (!total) throw new Error(`No test has "${wanted}" in its name.`);

const work = async () => {
  for (let t; (t = queue.shift());) {
    const { url, pieces, limit = 90000, ...how } = t.options, started = Date.now();
    let server, page, timer;
    try {
      server = await serve({ pieces });
      page = await open(server.url + url, how);
      await Promise.race([t.body(page), new Promise((_, no) => { timer = setTimeout(no, limit, new Error(`took longer than ${limit / 1000} seconds`)); })]);
      assert.deepEqual(page.errors, [], 'errors on the page');
      console.log(`ok    ${t.name} (${((Date.now() - started) / 1000).toFixed(1)} s)`);
    } catch (e) {
      failed.push(t.name);
      console.log(`FAIL  ${t.name}\n      ${e.message.replace(/\n/g, '\n      ')}`);
    }
    clearTimeout(timer);
    await page?.close();
    server?.close();
  }
};
await Promise.all(Array.from({ length: 5 }, work));
console.log(failed.length ? `\n${failed.length} of ${total} failed` : `\nAll ${total} passed`);
process.exit(failed.length ? 1 : 0);
