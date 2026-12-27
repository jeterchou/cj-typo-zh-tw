[正體中文](README.zh-TW.md)

# CJ-Typo zh-TW

Punctuation spacing for Traditional Chinese (Taiwan) on the web.

Full-width punctuation marks each take up one character width, so two in a row leave a large gap. CJ-Typo zh-TW removes the extra half width and adds spacing between Chinese and Latin text. The text itself never changes.

![Before and after: the gap between adjacent punctuation marks becomes narrower](docs/zh-tw/images/before-after.png)

**[Live demo](https://jeterchou.github.io/cj-typo-zh-tw/)** · [Download](https://github.com/jeterchou/cj-typo-zh-tw/releases) · [Full documentation (Traditional Chinese)](zh-tw/README.md)

> This is a public beta (0.1.0-beta.2). The API and rules may still change. It is not on npm yet.

## Features

- **Native CSS first.** With a supporting font, Chrome and Edge handle most punctuation themselves. Safari, Firefox and other cases fall back to inline markup.
- **Made for Taiwan glyphs.** Commas and full stops sit in the centre of their box, so `。」` keeps its width, while `！「` and `」？` are adjusted.
- **No font required.** The Taiwan version bundles no fonts, and the fallback does not need the `halt` OpenType feature.
- **Reversible.** Running it twice gives the same result, and removing the markup restores the original HTML.

## Does your site need it?

Punctuation on the web deserves the same care as in books and magazines. Whether you need this package depends only on whether your readers' browser and font already handle it.

| Readers use | Does the browser handle it? | Do you need this? |
| --- | --- | --- |
| Safari on iPhone, iPad and Mac | No | Yes |
| Firefox | No | Yes |
| Chrome or Edge, font without support | No | Yes |
| Chrome or Edge, font with support | Mostly, but not `！「` or `」？` | Only if you want `！？` handled too |

**You do not need it** if all readers use Chrome or Edge with a supporting font and you do not mind the gap between `！？` and brackets, if your design keeps every mark at full width, or if your text is vertical.

Not sure? The [live demo](https://jeterchou.github.io/cj-typo-zh-tw/) tests your current browser and font. As Safari and Firefox add support, fewer sites will need this package, and removing it does not change your text.

Chrome and Edge support native `text-spacing-trim` from version 123. Support was checked on [Can I use](https://caniuse.com/mdn-css_properties_text-spacing-trim) on 27 December 2026.

## Quick start

1. Download the zip from [Releases](https://github.com/jeterchou/cj-typo-zh-tw/releases) and put its `src` folder in your site, for example as `cj-typo`.
2. Set the page language, then load the stylesheet and script:

```html
<html lang="zh-Hant-TW">
<head>
  <link rel="stylesheet" href="/cj-typo/zh-tw.css">
  <script type="module">
    import { markDom } from '/cj-typo/dom.js';
    document.fonts.ready.then(() => markDom(document.body));
  </script>
</head>
```

Static sites can add the markup at build time instead, so nothing runs in the reader's browser:

```js
import { markHtml } from './cj-typo/html.js';
const output = markHtml(html);
```

## Options

| Option | Description |
| --- | --- |
| `langs` | Languages to process, including their subtags. Default: `['zh-Hant', 'zh-TW']` |
| `lang` | `markHtml` only: the language of a fragment that has no `lang` attribute |
| `skip` | Extra content to leave unmarked: a function for `markHtml`, a selector for `markDom`. Native CSS still applies there |
| `exclamation` | Adjust `！` and `？` next to brackets. Default: `true` |
| `optical` | Add markup for optional optical spacing. Default: `false` |
| `force` | `markDom` only: always use markup, never native trimming |

Add `data-cjt-skip` to an element to turn off everything there, including native trimming and spacing.

Only content whose `lang` is `zh-Hant`, `zh-TW` or one of their subtags is processed. A page can mix fonts: `markDom` measures each one and uses markup only where native trimming does not work. Run it again after fonts load late or content changes. Add `data-cjt-skip` to areas that React or Vue manages.

If you use `markHtml` with system fonts, add `data-cjt="marks"` to `<html>`. Chrome and Edge can only trim natively when the font has `halt`, and some system fonts do not. The attribute also works on a single section.

## Is this a standard?

It is a style choice, not a requirement. The W3C [Requirements for Chinese Text Layout draft](https://w3c.github.io/clreq/) describes how to adjust adjacent punctuation, and also notes that many printed works in Taiwan do not adjust it at all.

## Browser support

Tested in Chromium 159, Firefox 162 and WebKitGTK 2.52.6. The punctuation rules of the previous beta were checked by hand in Safari on iPhone. Safari on macOS and Edge on Windows have not been tested on real devices. Horizontal text only.

## Relationship to CJ-Typo

This is a fork of [hiugiak/cj-typo](https://github.com/hiugiak/cj-typo). The Taiwan version is new code in `zh-tw/`; the original code, fonts and documentation are kept unchanged. For Simplified Chinese or Japanese, see the original documentation in [English](README.upstream.md) or [Simplified Chinese](README.cn.md).

## License

[MIT](LICENSE). The original project is copyright Zhou Xiaojie. See [zh-tw/LICENSE](zh-tw/LICENSE) for the `zh-tw/` notice.
