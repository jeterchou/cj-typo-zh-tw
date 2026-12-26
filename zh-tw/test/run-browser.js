// 以 Playwright 執行 browser.html。BROWSERS=chromium,firefox,webkit 可指定引擎；FONT 可指定本機字型檔。
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

const playwright = createRequire(import.meta.url)('playwright');
const root = path.resolve(import.meta.dirname, '..');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' };
const server = createServer(async (req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = url === '/font' && process.env.FONT ? process.env.FONT : path.join(root, path.normalize(url));
  try {
    const body = await readFile(file);
    res.setHeader('Content-Type', types[path.extname(file)] ?? 'application/octet-stream');
    res.end(body);
  } catch { res.statusCode = 404; res.end(); }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
for (const name of (process.env.BROWSERS ?? 'chromium,firefox,webkit').split(',')) {
  const browser = await playwright[name].launch();
  try {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${server.address().port}/test/browser.html${process.env.FONT ? '?font=/font' : ''}`);
    const { checks, failures, native } = await page.evaluate(() => window.run());
    console.log(`${name} ${browser.version()}：${checks} 項檢查，${failures.length} 項失敗（${native ? '原生' : '備援'}）`);
    for (const line of failures) console.log(`  ${line}`);
    if (failures.length) process.exitCode = 1;
  } finally { await browser.close(); }
}
server.close();
