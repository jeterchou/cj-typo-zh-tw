// 相鄰標點的擠壓規則（台灣正體，橫排與直行共用）。不依賴 DOM。
// 依據：W3C《中文排版需求》連續標點擠壓，以及 CSS Text 4 的 text-spacing-trim: normal。
// 點號（、。，．：；）在台灣字形中置中，後面接結束括號時不擠壓。

const OPEN = new Set('「『《〈（【〔〖［｛｟〘〚');
const CLOSE = new Set('」』》〉）】〕〗］｝｠〙〛');
const CENTRED = new Set('、。，．：；·‧・\u3000');
const EXCLAMATION = new Set('！？');
const TEXT = /[\p{Script=Han}\p{Script=Bopomofo}\p{Script=Latin}\p{Nd}]/u;

/** 這兩個相鄰字元是否要合計縮減半個字寬。 */
export function shouldTrim(first, second) {
  if (!first || !second) return false;
  if (OPEN.has(second)) return OPEN.has(first) || CLOSE.has(first) || CENTRED.has(first) || /\p{Ps}/u.test(first);
  if (CLOSE.has(first)) return CLOSE.has(second) || CENTRED.has(second) || /\p{Pe}/u.test(second);
  return false;
}

/** 需要擠壓時，收掉空白的是後面的開始括號（true），或前面的結束括號（false）。 */
export const trimsSecond = (second) => OPEN.has(second);

/**
 * ！？ 與括號相鄰時，是否收掉括號外側的半個字寬：「！「」「」？」要收，「？」」不收（！？ 置中，中間沒有括號的空白）。
 * 依據是《中文排版需求》「夾注符號與其他符號連續排列」的原則；瀏覽器原生不處理這一項。
 */
export function shouldTrimExclamation(first, second) {
  return (EXCLAMATION.has(first) && OPEN.has(second)) || (CLOSE.has(first) && EXCLAMATION.has(second));
}

const group = (bracket) => ('《》〈〉'.includes(bracket) ? 'angle' : '「」『』'.includes(bracket) ? 'corner' : 'paren');

/** 可選的視覺校正類別：單一括號外側（angle、corner、paren），或結束括號接開始括號（pair）。沒有則為空字串。 */
export function opticalGroup(first, second) {
  if (!first || !second) return '';
  if (CLOSE.has(first)) return OPEN.has(second) ? 'pair' : TEXT.test(second) ? group(first) : '';
  return OPEN.has(second) && TEXT.test(first) ? group(second) : '';
}

/** 第一個字元需要的 class；不需要標記時為空字串。 */
export function markClass(first, second, { trim = true, exclamation = true, optical = false } = {}) {
  const classes = [];
  if (trim && shouldTrim(first, second)) classes.push('cjt-trim');
  if (exclamation && shouldTrimExclamation(first, second)) classes.push('cjt-trim-always');
  const kind = optical ? opticalGroup(first, second) : '';
  if (kind) classes.push(`cjt-optical-${kind}`);
  return classes.length ? `cjt ${classes.join(' ')}` : '';
}

/** 語言標籤是否屬於處理範圍；zh-Hant 也涵蓋 zh-Hant-TW。 */
export function matchesLang(tag, langs = ['zh-Hant', 'zh-TW']) {
  const value = (tag ?? '').toLowerCase();
  return langs.some((lang) => value === lang.toLowerCase() || value.startsWith(`${lang.toLowerCase()}-`));
}
