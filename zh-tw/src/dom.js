// 瀏覽器使用：瀏覽器與字型已能原生擠壓時，只標記原生不處理的部分（！？ 與括號相鄰，以及視覺校正）。
// 不要用在由 React、Vue 等框架管理的節點；那些內容請改用 markHtml。
import { markClass, matchesLang, shouldTrim, trimsSecond } from './rules.js';

const SKIP = 'code,kbd,math,pre,samp,script,select,style,svg,template,textarea,noscript,[data-cjt-skip],[contenteditable],.ace_editor,.CodeMirror,.monaco-editor';

// 會影響「用哪個字型、字型功能是否開啟」的屬性。字級不影響，量測時固定為 100px。
const FONT = ['font-family', 'font-weight', 'font-style', 'font-stretch', 'font-size-adjust', 'font-synthesis', 'font-optical-sizing',
  'font-kerning', 'font-variant', 'font-feature-settings', 'font-variation-settings', 'font-language-override', 'text-rendering'];
// 會影響擠壓方向與結果的書寫方向。直行用的是字型的 vhal，而且 Chrome 在直行不處理冒號、分號與括號相鄰，所以要依實際方向量測。
const FLOW = ['writing-mode', 'text-orientation'];
const PROPS = [...FONT, ...FLOW];
const supported = () => CSS.supports('text-spacing-trim', 'normal');

const isVertical = (mode) => /^(vertical|sideways)-/.test(mode ?? '');

/**
 * 一次量測多組相鄰標點在各自字型與書寫方向下是否會原生擠壓。直接量實際的字元，所以字型未載入、缺字而換用其他字型時也準確。
 * 先全部加入再一起讀取，只觸發一次排版。放在 body，所以隱藏中的區塊（分頁、摺疊選單）也能正確量測。
 */
function measure(queries) {
  const box = document.createElement('span');
  box.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;letter-spacing:0;text-indent:0';
  for (const { font, lang, pair } of queries) {
    for (const trim of ['normal', 'space-all']) {
      const probe = document.createElement('span');
      probe.textContent = pair;
      probe.lang = lang;
      PROPS.forEach((name, i) => probe.style.setProperty(name, font[i]));
      probe.style.setProperty('font-size', '100px');
      probe.style.setProperty('display', 'inline-block');
      probe.style.setProperty('text-spacing-trim', trim);
      box.append(probe);
    }
  }
  document.body.append(box);
  const widths = [...box.children].map((probe, i) => {
    const { width, height } = probe.getBoundingClientRect();
    return isVertical(queries[i >> 1].mode) ? height : width;
  });
  box.remove();
  return queries.map((_, i) => widths[2 * i + 1] - widths[2 * i] > 25);
}

const query = (element, pair) => {
  const style = getComputedStyle(element);
  return { font: PROPS.map((name) => style.getPropertyValue(name)), mode: style.writingMode, lang: element.closest('[lang]')?.lang ?? '', pair };
};

/** 這組標點（預設為 」「）在這個元素目前的字型與書寫方向下是否真的會原生擠壓，不代表其他組合。只看 CSS.supports 不夠：字型沒有 halt 時，瀏覽器不會擠壓。 */
export function trimsNatively(element, pair = '」「') {
  return supported() && measure([query(element, pair)])[0];
}

// markDom 建立的 span，以及切開後新增的文字節點；還原時只合併這些節點。
const OWN = new WeakSet();

/** 移除 markDom 加上的標記，並合併被切開的文字節點。 */
export function unmarkDom(root) {
  for (const box of [root, ...root.querySelectorAll('[data-cjt="auto"]')]) if (box.dataset.cjt === 'auto') delete box.dataset.cjt;
  for (const span of root.querySelectorAll('span.cjt')) {
    if (span.isContentEditable && !root.isContentEditable) continue; // 編輯器中的內容不更動
    const text = span.firstChild;
    const next = span.nextSibling;
    const known = OWN.has(span);
    span.replaceWith(...span.childNodes);
    if (text?.nodeType !== Node.TEXT_NODE) continue;
    // 只合併切開過的文字節點。不使用 normalize()：它會一併移除框架放置的空白節點，造成後續更新失敗。
    const joins = (node) => node?.nodeType === Node.TEXT_NODE && node.data !== '';
    const before = text.previousSibling;
    let head = text;
    if (joins(before) && (!known || OWN.has(text))) { before.appendData(text.data); text.remove(); head = before; }
    if (joins(next) && head.nextSibling === next && (!known || OWN.has(next))) { head.appendData(next.data); next.remove(); }
  }
}

const MANUAL = '[data-cjt="marks"]';

/** 決定哪些組合要用標記（marked），並在需要關閉原生擠壓的元素加上 data-cjt="auto"。 */
function chooseMarks(root, pairs, force) {
  if (!pairs.length) return;
  const all = () => {
    for (const pair of pairs) pair.marked = true;
    if (!root.closest(MANUAL)) root.dataset.cjt = 'auto';
  };
  if (force || !supported() || root.closest(MANUAL)) { all(); return; }
  const queries = new Map();
  const styles = new Map();
  for (const pair of pairs) {
    if (pair.owner.closest(MANUAL)) continue;
    if (!styles.has(pair.owner)) styles.set(pair.owner, query(pair.owner));
    const text = pair.first.char + pair.second.char;
    const key = JSON.stringify([styles.get(pair.owner), text]);
    if (!queries.has(key)) queries.set(key, { ...styles.get(pair.owner), pair: text });
    pair.key = key;
  }
  const keys = [...queries.keys()];
  const native = new Map(measure([...queries.values()]).map((value, i) => [keys[i], value]));
  const failed = new Set(pairs.filter((pair) => pair.key && !native.get(pair.key)).map((pair) => pair.owner));
  // 全部都不支援時，只需要在 root 加一個屬性。
  if (failed.size && !keys.some((key) => native.get(key))) { all(); return; }
  for (const box of failed) if (!box.parentElement.closest('[data-cjt="auto"]')) box.dataset.cjt = 'auto';
  for (const pair of pairs) pair.marked = Boolean(pair.owner.closest(`${MANUAL},[data-cjt="auto"]`));
}

/**
 * 使用網頁字型時，請在 document.fonts.ready 之後呼叫。同一個 root 內可以混用不同字型，會分別判斷。
 * 已有 data-cjt="marks" 的範圍一律使用標記。
 * @param {HTMLElement} root
 * @param {{langs?: string[], exclamation?: boolean, optical?: boolean, force?: boolean, skip?: string}} [options] skip：另外要略過的選擇器
 * @returns {number} 標記數量
 */
export function markDom(root, options = {}) {
  unmarkDom(root);
  const skip = options.skip ? `${SKIP},${options.skip}` : SKIP;
  const pairs = [];
  let line = [];
  const flush = () => {
    for (let i = 0; i + 1 < line.length; i += 1) {
      const [first, second] = [line[i], line[i + 1]];
      if (!markClass(first.char, second.char, options)) continue;
      // 實際收窄的那個字元所在的元素，決定原生擠壓是否生效。
      const trims = options.trim !== false && shouldTrim(first.char, second.char);
      pairs.push({ first, second, trims, owner: (trimsSecond(second.char) ? second : first).node.parentElement });
    }
    line = [];
  };
  const walk = (node, on) => {
    if (node.nodeType === Node.TEXT_NODE) {
      if (!on) { if (node.data) flush(); return; }
      let index = 0;
      for (const char of node.data) { line.push({ node, index, char }); index += char.length; }
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE || node.localName === 'wbr') return;
    const { display, position, float, writingMode, textCombineUpright } = getComputedStyle(node);
    if (display === 'none') return;
    // 縱中橫：整組佔一個字的位置，拆開會破壞排版。
    if (textCombineUpright === 'all' && isVertical(writingMode)) { flush(); return; }
    const inline = (display === 'inline' && position !== 'absolute' && position !== 'fixed' && float === 'none' && node.localName !== 'br'
      && !/^(img|video|audio|canvas|iframe|object|embed|input|button)$/.test(node.localName)) || display === 'contents';
    if (!inline || node.matches(skip)) flush();
    if (node.matches(skip)) return;
    const inner = node.hasAttribute('lang') ? matchesLang(node.lang, options.langs) : on;
    for (const child of [...node.childNodes]) walk(child, inner);
    if (!inline) flush();
  };
  if (root.closest(skip)) return 0;
  walk(root, matchesLang(root.closest('[lang]')?.lang, options.langs));
  flush();
  chooseMarks(root, pairs.filter((pair) => pair.trims), options.force);
  const found = [];
  for (const { first, second, trims, marked } of pairs) {
    const cls = markClass(first.char, second.char, { ...options, trim: trims && marked });
    if (!cls) continue;
    // 前一字元在關閉範圍之外（例如「：<b>「」），.cjt-trim 不會生效，改用一律生效的類別。
    const outside = marked && supported() && !first.node.parentElement.closest(`${MANUAL},[data-cjt="auto"]`);
    found.push({ ...first, cls: outside ? cls.replace(/\bcjt-trim(?!-)/, 'cjt-trim-always') : cls });
  }
  // 由後往前切，前面的位置才不會改變。
  for (const { node, index, char, cls } of found.reverse()) {
    const target = index ? node.splitText(index) : node;
    if (index) OWN.add(target);
    if (target.length > char.length) OWN.add(target.splitText(char.length));
    const span = document.createElement('span');
    OWN.add(span);
    span.className = cls;
    target.replaceWith(span);
    span.append(target);
  }
  return found.length;
}
