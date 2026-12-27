import test from 'node:test';
import assert from 'node:assert/strict';
import { matchesLang, opticalGroup, shouldTrim, shouldTrimExclamation } from '../src/rules.js';
import { markHtml, unmarkHtml } from '../src/html.js';

const brief = (html, options = { lang: 'zh-Hant' }) => markHtml(html, options)
  .replace(/<span class="cjt ([^"]+)">([^<]*)<\/span>/g, (_, c, t) => `[${t}${c.replace(/cjt-(optical-)?/g, '').replace('trim', '-')}]`);

test('擠壓規則', () => {
  for (const pair of ['，「', '。《', '：「', '」，', '》。', '「『', '」』', '」「', '【「', '」】', '・「', '》·', '」）', '(「', '」)', '」　', '　「']) assert.ok(shouldTrim(...pair), pair);
  for (const pair of ['。」', '，」', '：」', '！「', '？」', '」！', '文「', '」文', '，，', '“‘', 'A(']) assert.ok(!shouldTrim(...pair), pair);
  assert.ok(!shouldTrim('', '「') && !shouldTrim('」', ''));
});

test('！？ 與括號相鄰', () => {
  for (const pair of ['！「', '？《', '」！', '》？', '）！']) assert.ok(shouldTrimExclamation(...pair), pair);
  for (const pair of ['？」', '！）', '！？', '文！', '！文', '，「']) assert.ok(!shouldTrimExclamation(...pair), pair);
  assert.equal(brief('好！「走」？'), '好[！--always]「走[」--always]？');
  assert.equal(brief('好！「走」？', { lang: 'zh-TW', exclamation: false }), '好！「走」？');
});

test('光學校正分類', () => {
  assert.deepEqual(['》文', '文「', '）A', '」《', '。」', '，「', '」！'].map((p) => opticalGroup(...p)), ['angle', 'corner', 'paren', 'pair', '', '', '']);
});

test('語言範圍', () => {
  assert.deepEqual(['zh-Hant', 'zh-hant-TW', 'zh-TW', 'zh', 'zh-Hans', 'zh-CN', 'ja', null].map((l) => matchesLang(l)), [true, true, true, false, false, false, false, false]);
});

test('跨行內元素判斷，遇到區塊、換行與略過的元素則中斷', () => {
  assert.equal(brief('<p>看<a href="/x">「甲」</a>，乙</p>'), '<p>看<a href="/x">「甲[」-]</a>，乙</p>');
  assert.equal(brief('<p>甲，</p><p>「乙</p>'), '<p>甲，</p><p>「乙</p>');
  assert.equal(brief('甲，<br>「乙'), '甲，<br>「乙');
  assert.equal(brief('甲，<wbr>「乙'), '甲[，-]<wbr>「乙');
  assert.equal(brief('甲，<!-- 註 -->「乙'), '甲[，-]<!-- 註 -->「乙');
  assert.equal(brief('甲，<img src="a">「乙'), '甲，<img src="a">「乙');
});

test('不更動程式碼、屬性、字元實體、其他語言與指定略過的內容', () => {
  for (const same of ['<code>，「</code>', '<p title="，「 > 」，">甲</p>', '<script>"<p>，「"</script>', '<style>a::before{content:"，「"}</style>', '，&amp;「', '<p lang="ja">，「</p>',
    '<p data-cjt-skip>，「</p>', '<div contenteditable>，「</div>', '<svg><path d=""/><text>，「</text></svg>']) assert.equal(brief(same), same);
  assert.equal(brief('<i class="x">，「</i>', { lang: 'zh-TW', skip: (tag) => tag.includes('"x"') }), '<i class="x">，「</i>');
  assert.equal(brief('<svg><g/></svg>，「'), '<svg><g/></svg>[，-]「');
  assert.equal(brief('，「', {}), '，「');
  assert.equal(brief('<html lang="en"><body><p>，「</p><p lang=zh-TW>，「</p></body></html>', {}), '<html lang="en"><body><p>，「</p><p lang=zh-TW>[，-]「</p></body></html>');
});

test('光學校正預設關閉', () => {
  assert.equal(brief('甲「乙」丙'), '甲「乙」丙');
  assert.equal(brief('甲「乙」《丙', { lang: 'zh-TW', optical: true }), '[甲corner]「乙[」- pair]《丙');
});

test('可重複執行，也可完整還原', () => {
  const html = '<!DOCTYPE html><html lang="zh-Hant"><head><title>，「</title></head><body>\n<p>甲：「乙『丙』」，<em>丁</em>𠮷」《戊》。</p>\n</body></html>';
  for (const optical of [false, true]) {
    const once = markHtml(html, { optical });
    assert.notEqual(once, html);
    assert.equal(markHtml(once, { optical }), once);
    assert.equal(unmarkHtml(once), html);
  }
});
