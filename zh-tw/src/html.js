// 建置階段使用：在 HTML 字串中標記需要調整的標點。文字與屬性不變，unmarkHtml 可完整還原。
// 輸入須為標籤成對的 HTML；省略結束標籤時，lang 的繼承可能不正確。
import { markClass, matchesLang } from './rules.js';

const TOKEN = /(<!--[^]*?-->|<(script|style|textarea|title)\b(?:[^>"']|"[^"]*"|'[^']*')*>[^]*?<\/\2\s*>|<[!/]?[a-zA-Z](?:[^>"']|"[^"]*"|'[^']*')*>)/i;
const UNIT = /&(?:#\d+|#x[\da-f]+|[a-z][\da-z]*);|[^]/giu; // 字元實體視為一個不參與規則的字元
const INLINE = new Set('a abbr b bdi bdo cite data del dfn em font i ins mark q s small span strong sub sup time u'.split(' '));
const SKIP = new Set('code kbd math pre samp select svg template noscript'.split(' '));
const VOID = new Set('area base br col embed hr img input link meta source track wbr'.split(' '));
const MARK = /<span class="cjt(?: cjt-[a-z-]+)+">([^<]*)<\/span>/g;

const attribute = (tag, name) => {
  const m = new RegExp(`\\s${name}(?:\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+)))?(?=[\\s/>])`, 'i').exec(tag.replace(/>$/, ' >'));
  return m ? m[1] ?? m[2] ?? m[3] ?? '' : null;
};

/** 移除 markHtml 加上的標記。 */
export const unmarkHtml = (html) => html.replace(MARK, '$1');

/**
 * @param {string} html 完整頁面或片段
 * @param {{lang?: string, langs?: string[], trim?: boolean, exclamation?: boolean, optical?: boolean, skip?: (tag: string) => boolean}} [options]
 *   lang：片段本身沒有 lang 屬性時的語言。skip：傳入開始標籤，回傳 true 則略過該元素。
 */
export function markHtml(html, options = {}) {
  const parts = unmarkHtml(html).split(TOKEN).filter((_, i) => i % 3 !== 2); // 去掉第二個擷取群組
  const stack = [{ name: '', on: matchesLang(options.lang, options.langs), skip: false, inline: false }];
  const marks = new Map();
  let line = [];
  const flush = () => {
    for (let i = 0; i + 1 < line.length; i += 1) {
      const cls = markClass(line[i].char, line[i + 1].char, options);
      if (cls) marks.set(line[i].part, [...(marks.get(line[i].part) ?? []), { ...line[i], cls }]);
    }
    line = [];
  };
  parts.forEach((part, k) => {
    const state = stack.at(-1);
    if (k % 2 === 0) {
      if (!state.on || state.skip) { if (part) flush(); return; }
      for (const m of part.matchAll(UNIT)) line.push({ part: k, index: m.index, char: m[0].length > 2 ? '' : m[0] });
      return;
    }
    if (part.startsWith('<!')) return;
    const name = /^<\/?([^\s/>]+)/.exec(part)[1].toLowerCase();
    if (part[1] === '/') {
      const at = stack.findLastIndex((s, i) => i > 0 && s.name === name);
      if (at < 0) return;
      if (stack.slice(at).some((s) => !s.inline)) flush();
      stack.length = at;
      return;
    }
    if (name === 'wbr') return;
    const lang = attribute(part, 'lang');
    const next = {
      name,
      on: lang === null ? state.on : matchesLang(lang, options.langs),
      skip: state.skip || SKIP.has(name) || attribute(part, 'data-cjt-skip') !== null || attribute(part, 'contenteditable') !== null || Boolean(options.skip?.(part)),
    };
    next.inline = INLINE.has(name) && next.on === state.on && next.skip === state.skip;
    if (!next.inline) flush();
    const closed = VOID.has(name) || /^<(script|style|textarea|title)\b/i.test(part) || (part.endsWith('/>') && state.skip);
    if (!closed) stack.push(next);
  });
  flush();
  for (const [k, list] of marks) {
    let out = '';
    let from = 0;
    for (const { index, char, cls } of list) {
      out += `${parts[k].slice(from, index)}<span class="${cls}">${char}</span>`;
      from = index + char.length;
    }
    parts[k] = out + parts[k].slice(from);
  }
  return parts.join('');
}
