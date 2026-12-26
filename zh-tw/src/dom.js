// 瀏覽器使用：瀏覽器與字型已能原生擠壓時，只標記原生不處理的部分（！？ 與括號相鄰，以及光學校正）。
// 不要用在由 React、Vue 等框架管理的節點；那些內容請改用 markHtml。
import { markClass, matchesLang } from './rules.js';

const SKIP = 'code,kbd,math,pre,samp,script,select,style,svg,template,textarea,noscript,[data-cjt-skip],[contenteditable]';

/** 這個元素目前的字型是否真的會原生擠壓。只看 CSS.supports 不夠：字型沒有 halt 時，瀏覽器不會擠壓。 */
export function trimsNatively(element) {
  if (!CSS.supports('text-spacing-trim', 'normal')) return false;
  const probe = document.createElement('span');
  probe.textContent = '」「';
  probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font-size:100px;letter-spacing:0;text-spacing-trim:normal';
  element.append(probe);
  const trimmed = probe.getBoundingClientRect().width;
  probe.style.setProperty('text-spacing-trim', 'space-all');
  const full = probe.getBoundingClientRect().width;
  probe.remove();
  return full - trimmed > 25;
}

/** 移除 markDom 加上的標記，並合併被切開的文字節點。 */
export function unmarkDom(root) {
  if (root.dataset.cjt === 'marks') delete root.dataset.cjt;
  for (const span of root.querySelectorAll('span.cjt')) {
    const parent = span.parentNode;
    span.replaceWith(...span.childNodes);
    parent.normalize();
  }
}

/**
 * 使用網頁字型時，請在 document.fonts.ready 之後呼叫；判斷以 root 的字型為準。
 * @param {HTMLElement} root
 * @param {{langs?: string[], exclamation?: boolean, optical?: boolean, force?: boolean, skip?: string}} [options] skip：另外要略過的選擇器
 * @returns {number} 標記數量
 */
export function markDom(root, options = {}) {
  unmarkDom(root);
  const native = !options.force && trimsNatively(root);
  const skip = options.skip ? `${SKIP},${options.skip}` : SKIP;
  const found = [];
  let line = [];
  const flush = () => {
    for (let i = 0; i + 1 < line.length; i += 1) {
      const cls = markClass(line[i].char, line[i + 1].char, { ...options, trim: !native });
      if (cls) found.push({ ...line[i], cls });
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
    const { display, position, float } = getComputedStyle(node);
    if (display === 'none') return;
    const inline = (display === 'inline' && position !== 'absolute' && position !== 'fixed' && float === 'none' && node.localName !== 'br'
      && !/^(img|video|audio|canvas|iframe|object|embed|input|button)$/.test(node.localName)) || display === 'contents';
    if (!inline || node.matches(skip)) flush();
    if (node.matches(skip)) return;
    const inner = node.hasAttribute('lang') ? matchesLang(node.lang, options.langs) : on;
    for (const child of [...node.childNodes]) walk(child, inner);
    if (!inline) flush();
  };
  if (root.closest(skip)) return 0;
  if (!native) root.dataset.cjt = 'marks';
  walk(root, matchesLang(root.closest('[lang]')?.lang, options.langs));
  flush();
  // 由後往前切，前面的位置才不會改變。
  for (const { node, index, char, cls } of found.reverse()) {
    const target = node.splitText(index);
    target.splitText(char.length);
    const span = document.createElement('span');
    span.className = cls;
    target.replaceWith(span);
    span.append(target);
  }
  root.normalize();
  return found.length;
}
