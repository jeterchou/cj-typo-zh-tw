// 把樣式與程式合併成單一 HTML，不需要伺服器即可開啟。輸出 demo/dist/index.html（不納入版本控制）。
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8');
const js = ['../src/rules.js', '../src/dom.js'].map((f) => read(f).replace(/^import .*$/gm, '').replace(/^export /gm, '')).join('\n');
const { version } = JSON.parse(read('../package.json'));
const css = ['../src/zh-tw.css', '../src/optical.css'].map(read).join('\n');
// 明體子集（serif.woff2）只含 serif.txt 的字。改了主標或引文，要用 fonttools 重新產生：
// pyftsubset NotoSerifTC-Regular.otf --text-file=demo/serif.txt --layout-features=halt,kern --flavor=woff2 --name-IDs='*' --output-file=demo/serif.woff2
const template = read('template.html');
const covered = read('serif.txt');
const missing = [...template.matchAll(/data-serif>([^]*?)<\/(?:h1|p|div)>/g)].flatMap(([, html]) => [...html.replace(/<[^>]+>|\s/g, '')]).filter((char) => !covered.includes(char));
if (missing.length) throw new Error(`demo/serif.woff2 缺字：${missing.join('')}`);
const serif = readFileSync(new URL('serif.woff2', import.meta.url)).toString('base64');
mkdirSync(new URL('dist/', import.meta.url), { recursive: true });
writeFileSync(new URL('dist/index.html', import.meta.url), template.replaceAll('{{version}}', () => version).replace('{{serif}}', () => serif).replace('/*{{css}}*/', () => css).replace('/*{{js}}*/', () => js));
