// Opens index.html in Chrome like a visitor, types a name, saves a video and checks the file.
//   node test/play.mjs            saves 2 seconds, about 1 minute in all
//   node test/play.mjs --full     saves the whole film and keeps it as test/pictures/film.mp4
//   node test/play.mjs --no-gpu   for machines without a graphics chip: slow, saves only 4 pictures
// Chrome on Linux can't write MP4 sound, so the saving checks are skipped there.
// Needs Node 22 or newer and Chrome, Edge or Chromium. Set CHROME to the program's path if it isn't found.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), out = path.join(root, 'test', 'pictures');
const noGpu = process.argv.includes('--no-gpu'), full = process.argv.includes('--full'), wide = noGpu ? 900 : 120;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const e = process.env, win = [e.PROGRAMFILES, e['PROGRAMFILES(X86)'], e.LOCALAPPDATA].filter(Boolean);
const bin = [e.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ...win.flatMap(d => [path.join(d, 'Google/Chrome/Application/chrome.exe'), path.join(d, 'Microsoft/Edge/Application/msedge.exe')]),
  ...['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'].flatMap(n => ['/usr/bin/', '/usr/local/bin/', '/snap/bin/'].map(d => d + n))].find(f => f && fs.existsSync(f));
if (typeof WebSocket === 'undefined') { console.error('Node 22 or newer is needed.'); process.exit(1); }
if (!bin) { console.error('No Chrome, Edge or Chromium found. Set CHROME to its path.'); process.exit(1); }

const before = out + '-before';
if (fs.existsSync(out)) { fs.rmSync(before, { recursive: true, force: true }); fs.renameSync(out, before); }
fs.mkdirSync(out, { recursive: true });
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'new-year-wish-'));
const chrome = spawn(bin, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', '--mute-audio', '--autoplay-policy=no-user-gesture-required',
  ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []), ...(noGpu ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
for (const [signal, code] of [['SIGINT', 130], ['SIGTERM', 143], ['SIGHUP', 129]]) process.on(signal, () => { chrome.kill(); process.exit(code); });
let failed = 0;
const check = (ok, what) => { if (!ok) failed++; console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${what}`); };

try {
  const port = await new Promise((ok, no) => { let b = ''; chrome.stderr.on('data', d => { b += d; const m = b.match(/127\.0\.0\.1:(\d+)/); if (m) ok(m[1]); }); chrome.on('exit', () => no(new Error('Chrome did not start'))); });
  const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
  let id = 0; const waiting = new Map(), errors = new Set(), web = new Set();
  ws.onmessage = m => {
    m = JSON.parse(m.data); const p = m.params;
    if (m.id) { waiting.get(m.id)?.(m); waiting.delete(m.id); }
    else if (m.method === 'Runtime.exceptionThrown') errors.add(p.exceptionDetails.exception?.description || p.exceptionDetails.text);
    else if (m.method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.add(p.args.map(a => a.value ?? a.description).join(' '));
    else if (m.method === 'Network.requestWillBeSent' && /^(https?|wss?):/.test(p.request.url)) web.add(p.request.url);
  };
  const send = (method, params = {}) => new Promise((ok, no) => {
    const me = ++id, late = setTimeout(() => { waiting.delete(me); no(new Error(`${method}: no answer for ${wide} s`)); }, wide * 1000);
    waiting.set(me, m => { clearTimeout(late); if (m.error) no(new Error(`${method}: ${m.error.message}`)); else ok(m); });
    ws.send(JSON.stringify({ id: me, method, params }));
  });
  const get = async code => { const r = (await send('Runtime.evaluate', { expression: code, returnByValue: true, awaitPromise: true })).result; if (r?.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r?.result?.value; };
  const until = async (code, seconds) => { for (const t = Date.now(); Date.now() - t < seconds * 1000; await sleep(100)) if (await get(code)) return true; return false; };
  const size = (width, height, mobile) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  const shot = async name => fs.writeFileSync(path.join(out, name + '.jpg'), Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 })).result.data, 'base64'));
  // average colour and contrast of a part of the picture, in fractions of its size
  const look = (from, x, y, w, h) => get(`(() => { const s = document.getElementById('${from}'), W = s.videoWidth || s.width, H = s.videoHeight || s.height, c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.drawImage(s, W * ${x}, H * ${y}, W * ${w}, H * ${h}, 0, 0, 64, 64);
    const d = g.getImageData(0, 0, 64, 64).data, a = [0, 0, 0]; let v = 0, lime = 0; for (let i = 0; i < d.length; i += 4) { for (let j = 0; j < 3; j++) a[j] += d[i + j] / 4096; if (d[i + 1] > 130 && d[i + 1] > d[i] * 1.2 && d[i + 1] > d[i + 2] * 1.5) lime++; } for (let i = 0; i < d.length; i += 4) v += (d[i] - a[0]) ** 2 / 4096; return { light: (a[0] + a[1] + a[2]) / 3, contrast: Math.sqrt(v), lime: lime / 4096 }; })()`);
  // how often the picture changes between light and dark along one line: letters do it often, a plain bar never
  const strokes = (from, y) => get(`(() => { const s = document.getElementById('${from}'), W = s.videoWidth || s.width, H = s.videoHeight || s.height, c = document.createElement('canvas'); c.width = 1080; c.height = 4; const g = c.getContext('2d'); g.drawImage(s, 0, H * ${y}, W, H * 4 / 1920, 0, 0, 1080, 4);
    const d = g.getImageData(0, 1, 1080, 1).data; let n = 0, on = false; for (let x = 200; x < 880; x++) { const v = d[x * 4]; if (!on && v > 150) { on = true; n++; } else if (on && v < 90) on = false; } return n; })()`);
  const SEVEN = [.80, .435, .06, .035], sevens = p => check(p.lime < .12, `the year ends in 7, not 6 (${p.lime.toFixed(2)} lime in the gap of the 7)`);
  const frame = t => get(`import('film').then(m => { m.frame(${t}); return true; })`);
  const keep = async name => fs.writeFileSync(path.join(out, name + '.jpg'), Buffer.from((await get(`document.getElementById('c').toDataURL('image/jpeg', .9)`)).split(',')[1], 'base64'));

  await send('Runtime.enable'); await send('Network.enable'); await send('Page.enable'); await size(1280, 900, false);
  await send('Page.navigate', { url: pathToFileURL(path.join(root, 'index.html')).href });
  check(await until('window.ready === true', wide), 'the page opens');
  await shot('page-laptop'); await size(390, 844, true); await shot('page-phone');
  check(await get('document.documentElement.scrollWidth <= 390'), 'the page fits a phone'); await size(1280, 900, false);

  // the name: nothing without one, and a different picture with one
  await frame(16); const blank = await strokes('c', .597);
  await get(`document.getElementById('name').focus()`); await send('Input.insertText', { text: 'The Müller Family' }); await sleep(noGpu ? 4000 : 800);
  await frame(16);
  const letters = await strokes('c', .597); check(letters >= 12 && letters > blank + 8, `the name is written in the film (${letters} strokes, ${blank} without a name)`); await keep('film-name');
  for (const [t, what] of noGpu ? [[5, 'phoenix'], [15.4, 'end']] : [[0, 'start'], [2, 'burning'], [4.3, 'rising'], [5, 'phoenix'], [6, 'turn'], [7.5, 'flight'], [8.6, 'bridge'], [9.7, 'pass'], [10.8, 'approach'], [11.4, 'explosion'], [15.4, 'end']]) {
    await frame(t); await keep('film-' + what); const p = await look('c', 0, 0, 1, 1); if (p.light < 12 || p.contrast < 12) check(false, `the picture "${what}" is empty`);
    if (what === 'end') check((await look('c', .13, .35, .75, .13)).lime > .11, '2027 is there, in lime'); if (what === 'end') sevens(await look('c', ...SEVEN)); if (what === 'phoenix') check((await look('c', 0, 0, 1, 1)).lime < .002, 'nothing else is lime');
  }

  // stop, then save for real
  const seconds = noGpu ? 4 / 30 : full ? await get(`import('film').then(m => m.seconds)`) : 2, from = full ? 0 : 15;
  const can = await get(`import('save').then(m => m.canSave(document.getElementById('c')))`);
  if (!can && process.platform === 'linux') console.log('  skip saving: Chrome on Linux has no AAC encoder'); else {
  if (!noGpu) { await get(`document.getElementById('make').click()`); await sleep(1500); await get(`document.getElementById('cancel').click()`); check(await until(`!document.getElementById('make').hidden && !window.lastFile`, 20), 'stopping works'); }
  await get(`window.testSeconds = ${seconds}; window.testFrom = ${from}; document.getElementById('make').click()`); const t0 = Date.now();
  const saved = await until('!!window.lastFile || !document.getElementById("make").hidden', wide * (full ? 5 : 1)) && await get('!!window.lastFile');
  check(saved, `a video is saved${saved ? ` (${seconds.toFixed(1)} s of film took ${((Date.now() - t0) / 1000).toFixed(0)} s)` : ': ' + await get('document.getElementById("status").textContent')}`);
  if (saved) {
    await until('document.getElementById("film").readyState > 1', 20);
    const v = await get('(() => { const f = document.getElementById("film"); return [f.videoWidth, f.videoHeight, f.duration]; })()');
    check(v[0] === 1080 && v[1] === 1920 && Math.abs(v[2] - seconds) < .06, `it plays: ${v[0]}x${v[1]}, ${v[2].toFixed(2)} s`);
    if (!noGpu) { await get(`new Promise(r => { const f = document.getElementById("film"); f.pause(); f.onseeked = r; f.currentTime = ${15.7 - from}; })`); const n = await strokes('film', .597); check(n >= 12 && n > blank + 8, `the saved film has the name (${n} strokes)`); sevens(await look('film', ...SEVEN)); }
    const s = await get('(async () => { const b = await new OfflineAudioContext(2, 48000, 48000).decodeAudioData(await lastFile.arrayBuffer()), d = b.getChannelData(0); let m = 0; for (const x of d) m = Math.max(m, Math.abs(x)); return [b.duration, m]; })()');
    check(Math.abs(s[0] - seconds) < .1 && (noGpu || s[1] > .02) && s[1] <= 1, `it has sound: ${s[0].toFixed(2)} s, loudest ${s[1].toFixed(2)}`);
    if (!noGpu) { const ms = await get(`(async () => { const mono = async b => (await new OfflineAudioContext(2, 48000, 48000).decodeAudioData(b)).getChannelData(0), a = await mono(await lastFile.arrayBuffer()), b = await mono(await (await fetch(FILES['score.m4a'])).arrayBuffer()), at = ${from * 48000} + 24000; let best = -1, off = 0;
      for (let k = -4800; k <= 4800; k += 24) { let s = 0; for (let i = 0; i < 36000; i += 3) s += a[24000 + k + i] * b[at + i]; if (s > best) { best = s; off = k; } } return off / 48; })()`); check(Math.abs(ms) < 6, `sound and picture are together (${ms.toFixed(1)} ms apart)`); }
    check(await get('(() => { const d = document.getElementById("download"); return !d.hidden && d.download.endsWith(".mp4") && d.href.startsWith("blob:"); })()'), 'the download button is ready'); await shot('page-done');
    if (full) fs.writeFileSync(path.join(out, 'film.mp4'), Buffer.from(await get('new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(",")[1]); f.readAsDataURL(lastFile); })'), 'base64'));
  }
  }
  check(!web.size, web.size ? 'loads from the internet: ' + [...web].join(', ') : 'nothing is loaded from the internet');
  check(!errors.size, errors.size ? 'page errors: ' + [...errors].join(' | ') : 'no page errors');
} catch (err) { check(false, err.message); }
chrome.kill(); await sleep(500); try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
console.log(failed ? `${failed} failed` : 'all passed'); process.exit(failed ? 1 : 0);
