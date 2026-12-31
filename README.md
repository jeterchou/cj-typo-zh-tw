[正體中文](README.zh-TW.md)

# CJ-Typo zh-TW

Punctuation spacing for Traditional Chinese (Taiwan) on the web.

Full-width punctuation marks each take up one character width, so two in a row leave a large gap. CJ-Typo zh-TW removes the extra half width and adds spacing between Chinese and Latin text. The text itself never changes.

![Before and after: the gap between adjacent punctuation marks becomes narrower](docs/zh-tw/images/before-after.png)

**[Live demo](https://jeterchou.github.io/cj-typo-zh-tw/)** · [Download](https://github.com/jeterchou/cj-typo-zh-tw/releases) · [Full documentation (Traditional Chinese)](zh-tw/README.md)

> This is a public beta (0.1.0-beta.3). The API and rules may still change. It is not on npm yet.

## Features

- **Native CSS first.** With a supporting font, Chrome and Edge handle most punctuation themselves. Safari, Firefox and other cases fall back to inline markup.
- **Made for Taiwan glyphs.** Commas and full stops sit in the centre of their box, so `。」` keeps its width, while `！「` and `」？` are adjusted.
- **No font required.** The Taiwan version bundles no fonts, and the fallback does not need the `halt` OpenType feature.
- **Reversible.** Running it twice gives the same result, and removing the markup restores the original HTML.

## Does your site need it?

Punctuation on the web deserves the same care as in books and magazines. For basic punctuation compression, whether you need this package depends only on whether your readers' browser and font already handle it.

| Readers use | Does the browser handle it? | Do you need this? |
| --- | --- | --- |
| Safari on iPhone, iPad and Mac | No | Yes |
| Firefox | No | Yes |
| Chrome or Edge, font without support | No | Yes |
| Chrome or Edge, font with support | Mostly, but not `！「` or `」？` | Only if you want `！？` handled too |

**You do not need it** if all readers use Chrome or Edge with a supporting font and you do not mind the gap between `！？` and brackets, or if your design keeps every mark at full width.

**Vertical text works too.** From 0.1.0-beta.3, text set with `writing-mode: vertical-rl` and similar follows the same rules. Native trimming in Chrome and Edge skips colons and semicolons next to brackets in vertical text, such as `：「`, so use the package if you want them to match.

**Optical spacing is separate.** Everything above is about basic punctuation compression. Optical spacing is an optional, advanced adjustment that also reduces the space outside a single bracket. It is off by default. Once on, it takes 0.2em off each group, and you can set each group to less, to `0em`, or to a negative value to open the space up. Native punctuation trimming does not include it, so you need the package only if you want it.

Not sure? The [live demo](https://jeterchou.github.io/cj-typo-zh-tw/) tests your current browser with the font you select. As Safari and Firefox add support, fewer sites will need this package, and removing it does not change your text.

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
| `optical` | Turn on optical spacing; also load `optical.css`. Adjust it with `--cjt-optical-angle`, `--cjt-optical-corner`, `--cjt-optical-paren` and `--cjt-optical-pair`. Default: `false` |
| `force` | `markDom` only: always use markup, never native trimming |

Add `data-cjt-skip` to an element to turn off everything there, including native trimming and spacing.

Only content whose `lang` is `zh-Hant`, `zh-TW` or one of their subtags is processed. A page can mix fonts: `markDom` measures each one and uses markup only where native trimming does not work. Run it again after fonts load late or content changes. Add `data-cjt-skip` to areas that React or Vue manages.

If you use `markHtml` with system fonts or vertical text, add `data-cjt="marks"` to `<html>`. Chrome and Edge can only trim natively when the font has `halt`, and some system fonts do not; in vertical text they also skip pairs such as `：「`. The attribute also works on a single section.

## Is this a standard?

It is a style choice, not a requirement. The W3C [Requirements for Chinese Text Layout draft](https://w3c.github.io/clreq/) describes how to adjust adjacent punctuation, and also notes that many printed works in Taiwan do not adjust it at all.

## Browser support

0.1.0-beta.3 passed automated tests in Safari 27.2 on macOS, Edge 159 on Windows, Safari 26.2 in the iPhone simulator, Chromium 159, Firefox 162 and WebKitGTK 2.52.6. Safari and Edge ran on machines hosted by GitHub, and screenshots of their vertical text were checked: brackets rotate and do not overlap. On a physical iPhone, vertical text in the system font was checked by hand in an in-app browser view. In the Safari app itself, only the punctuation rules in 0.1.0-beta.1 have been checked. The automated tests cover horizontal and vertical text. In WebKitGTK they confirm only the length of vertical spacing, because that port does not rotate brackets in vertical text.

## Improvements over the original CJ-Typo

[CJ-Typo](https://github.com/hiugiak/cj-typo) was published by Zhou Xiaojie in 2020, before browsers could trim punctuation themselves. It covers Simplified Chinese, Traditional Chinese and Japanese, and it already treated centred Taiwan punctuation differently. This project starts from that idea and reimplements it for Taiwan and for current browsers. The comparison below is with the original at [`511ce2f`](https://github.com/hiugiak/cj-typo/commit/511ce2f).

### Known issues improved

- **Adjacent punctuation rules.** [Issue #23](https://github.com/hiugiak/cj-typo/issues/23) in the original project reported that `）！` and corner brackets were not compressed in Simplified Chinese mode. The original can already handle more marks, including `！？` next to brackets, with `strictMode: false`. This project makes pairs such as `：「`, `！「` and `」？` part of the default rules for Taiwan.
- **Fonts without `halt`.** The original documents that compression requires a font with the `halt` feature, and it includes fonts that have it. The fallback here adjusts spacing instead, so it also works without `halt`.
- **Text editors on web pages.** [Issue #23](https://github.com/hiugiak/cj-typo/issues/23) in the original project also reported compatibility problems with text editors on web pages, and the original author then added the `skipSelectors` option. This project goes further with default exclusions that lower the compatibility risk when you adopt it: `textarea`, `contenteditable` and the CodeMirror, Ace and Monaco editors.

### Adapted to the modern web

- Uses native browser CSS first, adds markup only where needed, and avoids compressing twice.
- Measures native support with the actual font and punctuation pair, not just the browser version.
- Can add the markup at build time for static sites, so nothing runs in the reader's browser.

### New typographic features

- **Punctuation compression in vertical text.** The original relies on the font's `halt` feature, which has no effect in vertical text, so adjacent marks keep their full width. Here vertical and horizontal text follow the same rules.
- **Space between brackets and text.** The original has no setting for this. Optical spacing here can reduce or widen it, set separately for book title marks, corner brackets, parentheses and adjacent brackets. Off by default.

![Vertical text in three states: unadjusted, compressed, and with optical spacing. Adjacent marks take less length, and the space between brackets and text is reduced further](docs/zh-tw/images/vertical.png)

Also new:

- Diagnostics for browser and font support.
- An interactive comparison demo with controls for font, size, letter spacing and width.

### Remaining limits

- Areas managed by React, Vue or similar frameworks still need `data-cjt-skip`.
- Editor compatibility was tested only in Chromium, with CodeMirror 5 and 6, Ace, Monaco, Quill and `textarea`. It does not cover every editor or version.
- In vertical text, only punctuation compression is handled. Tate-chu-yoko, converting quotation marks and bopomofo are out of scope.
- Spacing between Chinese and Latin text relies on native browser support. The original can add it with a script; this project has no such fallback.

### Out of scope

Simplified Chinese and Japanese. This project does not address the Simplified Chinese punctuation cases in Issue #23. For Simplified Chinese or Japanese, use the [original project](README.upstream.md).

## Relationship to CJ-Typo

This is a fork of [hiugiak/cj-typo](https://github.com/hiugiak/cj-typo). The Taiwan version is new code in `zh-tw/`; the original code, fonts and documentation are kept unchanged. For Simplified Chinese or Japanese, see the original documentation in [English](README.upstream.md) or [Simplified Chinese](README.cn.md).

## License

[MIT](LICENSE). The original project is copyright Zhou Xiaojie. See [zh-tw/LICENSE](zh-tw/LICENSE) for the `zh-tw/` notice.
