// 把樣式與程式合併成單一 HTML，不需要伺服器即可開啟。輸出 demo/dist/index.html（不納入版本控制）。
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8');
const js = ['../src/rules.js', '../src/dom.js'].map((f) => read(f).replace(/^import .*$/gm, '').replace(/^export /gm, '')).join('\n');
const { version } = JSON.parse(read('../package.json'));
const css = ['../src/zh-tw.css', '../src/optical.css'].map(read).join('\n');
mkdirSync(new URL('dist/', import.meta.url), { recursive: true });
writeFileSync(new URL('dist/index.html', import.meta.url), read('template.html').replaceAll('{{version}}', () => version).replace('/*{{css}}*/', () => css).replace('/*{{js}}*/', () => js));
