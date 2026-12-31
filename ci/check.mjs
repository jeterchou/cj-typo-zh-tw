// 暫時的實機瀏覽器檢查：以 WebDriver 執行 test/browser.html，並擷取 Demo 畫面。
import { createServer } from 'node:http';
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
const [name, port, capsText] = process.argv.slice(2);
const caps = JSON.parse(capsText);
const root = path.resolve('zh-tw');
await mkdir('out', { recursive: true });
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.otf': 'font/otf' };
createServer(async (q, r) => {
  const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  try { const b = await readFile(p === '/font.otf' ? 'font.otf' : path.join(root, p)); r.setHeader('Content-Type', types[path.extname(p)] ?? 'application/octet-stream'); r.end(b); } catch { r.statusCode = 404; r.end(); }
}).listen(8126, '127.0.0.1');
const c = async (method, url, body) => {
  const res = await fetch(`http://127.0.0.1:${port}${url}`, { method, headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(400000) });
  const { value } = await res.json();
  if (value?.error) throw new Error(`${value.error}: ${value.message}`);
  return value;
};
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
let made;
for (let i = 0; !made; i += 1) try { made = await c('POST', '/session', { capabilities: { alwaysMatch: caps } }); } catch (e) { console.log('session', e.message); if (i > 5) process.exit(1); await sleep(5000); }
const s = `/session/${made.sessionId}`;
console.log('CAPS', JSON.stringify(made.capabilities));
const js = (script) => c('POST', `${s}/execute/sync`, { script, args: [] });
const shot = async (file) => writeFile(`out/${name}-${file}.png`, Buffer.from(await c('GET', `${s}/screenshot`), 'base64'));
const attempt = async (label, run) => { try { await run(); } catch (e) { console.log('FAILED STEP', label, e.message); process.exitCode = 1; } };
await attempt('timeouts', () => c('POST', `${s}/timeouts`, { script: 300000, pageLoad: 120000 }));
await attempt('size', () => name.startsWith('ios') || c('POST', `${s}/window/rect`, { width: 1280, height: 1000 }));
await attempt('tests', async () => {
  await c('POST', `${s}/url`, { url: 'http://127.0.0.1:8126/test/browser.html?font=/font.otf' });
  await sleep(1000);
  const r = await js('return window.run().catch(e => ({ checks: 0, failures: [String(e), e.stack], native: null }))');
  console.log(`RESULT ${name}: ${r.checks} checks, ${r.failures.length} failures, native=${r.native}`);
  console.log(r.ua); for (const line of r.failures.slice(0, 60)) console.log('  FAIL', line);
  if (r.failures.length || !r.checks) process.exitCode = 1;
});
await attempt('synth', async () => console.log('SYNTH', JSON.stringify(await js(`
  const out = {}; const m = document.createElement('div'); document.body.append(m);
  for (const w of [400, 700]) for (const [k, h] of [['one', '「'], ['colon', '：'], ['stop', '。」'], ['raw', '：「'], ['spans', '<span>：</span>「'], ['trimmed', '<span style="margin-inline-end:-.5em">：</span>「']]) {
    m.innerHTML = '<span style="display:inline-block;white-space:nowrap;font:' + w + ' 100px NoHalt">' + h + '</span>';
    out[w + k] = m.firstChild.getBoundingClientRect().width;
  } m.remove(); return out;`))));
await attempt('demo', async () => {
  await c('POST', `${s}/url`, { url: 'http://127.0.0.1:8126/demo/dist/index.html' });
  await sleep(2500); await shot('top');
  for (const [i, font] of ['sans', 'song', 'notosans', 'notoserif'].entries()) for (const [j, flow] of ['h', 'v'].entries()) {
    await js(`document.querySelectorAll('[name=font]')[${i}].click(); document.querySelectorAll('[name=flow]')[${j}].click();`);
    await sleep(i > 1 ? 4000 : 800);
    console.log('DEMO', font, flow, JSON.stringify(await js(`document.querySelector('#compare .panels').offsetParent ? document.querySelector('.switch').scrollIntoView() : document.getElementById('compare').scrollIntoView(); return { width: [document.documentElement.scrollWidth, innerWidth], status: document.getElementById('status').innerText, note: document.getElementById('font-status').textContent, mark: document.getElementById('mark-note').textContent, gap: document.getElementById('corner-gap').textContent, boxes: [...document.querySelectorAll('.trio div')].map((e) => e.getBoundingClientRect().height) }`)));
    await sleep(300); await shot(`${font}-${flow}-compare`);
    if (j) { await js(`document.getElementById('differs').scrollIntoView()`); await sleep(300); await shot(`${font}-differs`); }
    else if (i === 0) { await js(`document.getElementById('spacing').scrollIntoView()`); await sleep(300); await shot(`${font}-spacing`); }
  }
});
await c('DELETE', s).catch(() => {});
for (const f of await readdir('out')) { const b = (await readFile('out/' + f)).toString('base64'); for (let i = 0; i < b.length; i += 20000) console.log('IMG', f, b.slice(i, i + 20000)); }
setTimeout(() => process.exit(), 4000);
