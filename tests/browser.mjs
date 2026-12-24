// The smallest thing that can drive Chrome: a web server for this folder, and pages opened in a
// headless Chrome over its own protocol. No packages to install.
// The server swaps every photo, video and font for a local stand-in, so tests never touch the internet.
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const PACKS = ['core', 'shop', 'text', 'photo', 'fun'];
const CHROME = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'
].find(p => p && existsSync(p));

export const wait = ms => new Promise(r => setTimeout(r, ms));

const picture = seed => {
  const hue = [...seed].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 360, 7);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675"><rect width="100%" height="100%" fill="hsl(${hue} 50% 55%)"/><circle cx="600" cy="330" r="150" fill="#fff8"/></svg>`;
};

// Pages by query: ?packs loads the core and the packs, ?packs=late the packs first, ?rtl right to left.
// pieces: 'hang' never answers the bundle builder, 'bad' sends it the wrong thing.
export function serve({ pieces } = {}) {
  const server = createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    const send = (type, body) => { res.setHeader('content-type', type); res.end(body); };
    if (url.pathname === '/pic') return send('image/svg+xml', picture(url.search));
    if (url.pathname === '/hang') return;
    if (url.pathname.endsWith('pieces.json') && pieces === 'hang') return;
    if (url.pathname.endsWith('pieces.json') && pieces === 'bad') return send('application/json', '{"version":"1"}');
    const file = resolve(ROOT, '.' + (url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname));
    if (!file.startsWith(ROOT + sep) || !existsSync(file)) { res.statusCode = 404; return res.end(); }
    let body = readFileSync(file);
    if (extname(file) === '.html') {
      body = String(body).replace(/https:\/\/picsum\.photos\/seed\/([\w${}+ ]+)\/[^"`?]*(\?[^"`]*)?/g, '/pic?$1').replace(/https:[^"`]+\.mp4/g, '/dead')
        .replace(/<link[^>]*(googleapis|gstatic)[^>]*>/g, '');
      if (url.searchParams.has('rtl')) body = body.replace('<html', '<html dir="rtl"');
      if (url.searchParams.has('packs')) {
        const order = url.searchParams.get('packs') === 'late' ? [...PACKS].reverse() : PACKS;
        body = body.replace(/<link rel="stylesheet" href="[^"]*teenyslider\.min\.css">/, PACKS.map(p => `<link rel="stylesheet" href="/dist/teenyslider.${p}.min.css">`).join(''))
          .replace(/<script src="[^"]*teenyslider\.min\.js" defer><\/script>/, order.map(p => `<script defer src="/dist/teenyslider.${p}.min.js"></script>`).join(''));
      }
    }
    send(TYPES[extname(file)] || 'text/plain', body);
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r({ url: `http://127.0.0.1:${server.address().port}`, close: () => { server.closeAllConnections(); server.close(); } })));
}

// Runs in the page before each step.
const HELPERS = `
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const slider = name => document.querySelector('.ts--' + name);
  const openTab = async id => { document.getElementById('tab-' + id).click(); await wait(300); };
  const group = name => slider(name).closest('.panel').id;
  const mount = html => { const d = document.createElement('div'); d.style.width = '700px'; d.innerHTML = html; document.body.prepend(d); return d; };`;

export async function open(url, { width = 1000, height = 800, phone = false, reduce = false } = {}) {
  if (!CHROME) throw new Error('Chrome was not found. Set CHROME to its path.');
  const profile = mkdtempSync(join(tmpdir(), 'teenyslider-'));
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', 'about:blank']);
  const address = await new Promise((ok, no) => {
    let text = '';
    chrome.stderr.on('data', d => { text += d; const m = text.match(/ws:\S+/); if (m) ok(m[0]); });
    chrome.on('exit', () => no(new Error('Chrome closed: ' + text.slice(-300))));
  });
  const socket = new WebSocket(address), waiting = new Map(), errors = [];
  await new Promise(r => { socket.onopen = r; });
  socket.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id) { waiting.get(m.id)(m); waiting.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
  };
  let id = 0;
  const raw = (method, params = {}, sessionId) => new Promise((ok, no) => {
    waiting.set(++id, m => m.error ? no(new Error(`${method}: ${m.error.message}`)) : ok(m.result));
    socket.send(JSON.stringify({ id, method, params, sessionId }));
  });
  const { targetId } = await raw('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await raw('Target.attachToTarget', { targetId, flatten: true });
  const send = (method, params) => raw(method, params, sessionId);
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: phone });
  if (phone) await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  if (reduce) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await send('Page.navigate', { url });
  await wait(1200);
  return {
    errors,
    // Run a function in the page. It gets plain values and must return plain values.
    async run(fn, ...args) {
      const r = await send('Runtime.evaluate', { expression: `(async () => { ${HELPERS}\n return (${fn})(...${JSON.stringify(args)}) })()`, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    },
    async key(key) {
      const code = { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Enter: 13, Escape: 27 }[key];
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key, windowsVirtualKeyCode: code, text: key === 'Enter' ? '\r' : undefined });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key, windowsVirtualKeyCode: code });
    },
    async drag(from, to, steps = 8) {
      const at = k => ({ x: from[0] + (to[0] - from[0]) * k / steps, y: from[1] + (to[1] - from[1]) * k / steps });
      const mouse = (type, k, buttons) => send('Input.dispatchMouseEvent', { type, ...at(k), button: 'left', buttons, clickCount: 1 });
      await mouse('mousePressed', 0, 1);
      for (let k = 1; k <= steps; k++) await mouse('mouseMoved', k, 1);
      await mouse('mouseReleased', steps, 0);
    },
    async swipe(from, to, steps = 8) {
      const touch = (type, k) => send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: from[0] + (to[0] - from[0]) * k / steps, y: from[1] + (to[1] - from[1]) * k / steps }] });
      await touch('touchStart', 0);
      for (let k = 1; k <= steps; k++) { await touch('touchMove', k); await wait(16); }
      await touch('touchEnd');
    },
    wheel: (x, y, deltaY) => send('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY }),
    async close() {
      const gone = new Promise(r => chrome.on('exit', r));
      raw('Browser.close').catch(() => {});
      await Promise.race([gone, wait(3000)]);
      chrome.kill();
      socket.close();
      try { rmSync(profile, { recursive: true, force: true, maxRetries: 3 }); } catch { /* Windows may still hold a file; it is in the temp folder */ }
    }
  };
}
