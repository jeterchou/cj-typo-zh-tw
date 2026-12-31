[English](README.md)

# CJ-Typo zh-TW

讓網頁上的台灣正體中文標點不再空得太開。

相鄰的全形標點各佔一個字寬，中間會留下一大塊空白。CJ-Typo zh-TW 收掉多餘的半個字寬，並在中文與英數字之間加上間距。文字內容不會改變。

![調整前後對照：「他說：「好」、「好」，他說」、「《山城》《海風》」與「太好了！「走吧」」，調整後相鄰標點之間的空白變窄](docs/zh-tw/images/before-after.png)

**[線上 Demo](https://jeterchou.github.io/cj-typo-zh-tw/)** ・ [下載](https://github.com/jeterchou/cj-typo-zh-tw/releases) ・ [完整說明](zh-tw/README.md)

> 目前是公開測試版（0.1.0-beta.3），API 與規則仍可能調整，尚未發布到 npm。

## 特色

- **優先使用瀏覽器原生 CSS。** Chrome 與 Edge 搭配支援的字型時，由瀏覽器處理大部分標點；Safari、Firefox 與其他情況改用標記補足。
- **依台灣字形設計。** 句號、逗號置中，所以 `。」` 維持原寬；`！「` 和 `」？` 會調整。
- **不綁定字型。** 正體中文版不附字型，備援方式也不需要字型的 `halt` 功能。
- **可以還原。** 重複執行結果相同，移除標記就能回到原本的 HTML。

## 你的網站需要它嗎？

網頁的標點值得和書刊一樣講究。基本的標點壓縮要不要用這個套件，只看讀者的瀏覽器和字型是否已經自己做到。

| 讀者使用 | 瀏覽器自己會處理嗎 | 需要套件嗎 |
| --- | --- | --- |
| iPhone、iPad 與 Mac 的 Safari | 不會 | 需要 |
| Firefox | 不會 | 需要 |
| Chrome、Edge，字型不支援 | 不會 | 需要 |
| Chrome、Edge，字型支援 | 大部分會，但 `！「` 和 `」？` 不會 | 想連 `！？` 一起處理才需要 |

**不需要的情況：** 讀者只用 Chrome 或 Edge，字型也支援，而且不在意 `！？` 與括號之間的空白；或設計上要讓每個標點維持一個字寬。

**直排也適用。** 從 0.1.0-beta.3 起，`writing-mode: vertical-rl` 等直排文字使用相同的規則。Chrome 與 Edge 的原生功能在直排不處理冒號、分號與括號相鄰，例如 `：「`；需要一致時請使用套件。

**視覺校正是另一件事。** 以上說的都是基本的標點壓縮。視覺校正是進階的選用功能，會再縮減單一括號外側的空白，預設關閉。開啟後每組收 0.2 個字寬，也可以分別改小、設為 0，或用負值拉開，做法見[完整說明](zh-tw/README.md#視覺校正)。瀏覽器原生的標點擠壓不包含這項調整，想用才需要套件。

不確定時，打開[線上 Demo](https://jeterchou.github.io/cj-typo-zh-tw/)，就會看到目前的瀏覽器與所選字型的實測結果。等 Safari 與 Firefox 也支援，需要套件的情況就會變少，到時移除也不影響文字。

Chrome 與 Edge 從 123 版開始支援原生的 `text-spacing-trim`。支援狀態依 [Can I use](https://caniuse.com/mdn-css_properties_text-spacing-trim) 於 2026 年 12 月 27 日查核。

## 快速開始

1. 從 [Releases](https://github.com/jeterchou/cj-typo-zh-tw/releases) 下載壓縮檔，把 `src` 資料夾放進網站，例如改名為 `cj-typo`。
2. 頁面標示語言，並載入樣式與程式：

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

`lang` 必須是 `zh-Hant`、`zh-TW` 或其子標籤，否則不會處理。頁面可以混用不同字型，會分別判斷。由 React 或 Vue 管理的區塊請加上 `data-cjt-skip`。

靜態網站也可以在建置時處理，讀者的瀏覽器就不必執行程式：

```js
import { markHtml } from './cj-typo/html.js';
const output = markHtml(html);
```

選項、完整規則與已知限制請見[完整說明](zh-tw/README.md)。

## 這是標準做法嗎？

調整相鄰標點有明確的規範可以依循，但不是強制規定。W3C《中文排版需求》[草案](https://w3c.github.io/clreq/)提供了調整原則，也指出台灣許多印刷品採用不調整的風格。因此要不要調整是設計選擇，本專案讓想調整的網站在每種瀏覽器上都做得到。各地規範比較與實測數據請見[技術基準](docs/zh-tw/technical-baseline.md)。

## 瀏覽器支援

0.1.0-beta.3 已在 macOS 的 Safari 27.2、Windows 的 Edge 159、iPhone 模擬器的 Safari 26.2，以及 Chromium 159、Firefox 162、WebKitGTK 2.52.6 通過自動化測試。Safari 與 Edge 使用 GitHub 提供的主機執行，並檢查過直排截圖：括號有轉向，也沒有重疊。實體 iPhone 已在 App 內建的瀏覽畫面，以人工確認系統黑體的直排；Safari App 本身只確認過 0.1.0-beta.1 的標點規則。自動化測試包含橫排與直排，但 WebKitGTK 的直排只能確認間距長度，見[已知限制](zh-tw/README.md#已知限制)。

## 相較於原始 CJ-Typo 的改善

[CJ-Typo](https://github.com/hiugiak/cj-typo) 由 Zhou Xiaojie 於 2020 年公開，當時瀏覽器還沒有原生的標點擠壓。它同時支援簡體中文、正體中文與日文，也早已處理台灣置中標點的差異。本專案沿用這個出發點，針對台灣正體中文與現在的瀏覽器重新實作。以下與原專案的 [`511ce2f`](https://github.com/hiugiak/cj-typo/commit/511ce2f) 版本比較。

### 既有問題的改善

- **相鄰標點的規則。** 原專案的 [Issue #23](https://github.com/hiugiak/cj-typo/issues/23) 提到，簡體設定下 `）！` 與直角引號沒有擠壓。原專案的 `strictMode: false` 已能處理更多標點，包含 `！？` 與括號。本專案把 `：「`、`！「`、`」？` 等組合列為台灣正體中文的預設規則，不必另外設定。
- **字型沒有 `halt` 時的備援。** 原專案的說明註明，標點擠壓需要支援 `halt` 的字型，並附上可用的字型。本專案的備援改用間距調整，字型沒有 `halt` 也能收窄。
- **網頁文字編輯器。** 原專案的 [Issue #23](https://github.com/hiugiak/cj-typo/issues/23) 曾回報網頁文字編輯器的相容性問題，原作者後續提供 `skipSelectors` 選項。本專案進一步加入預設排除規則，降低導入時的相容性風險，範圍包含 `textarea`、`contenteditable`，以及 CodeMirror、Ace、Monaco 編輯器。

### 因應現代網頁技術的改造

- 優先使用瀏覽器原生 CSS，只在需要時加上標記，並避免兩者重複壓縮。
- 依實際字型與標點組合量測原生支援，不只看瀏覽器版本。
- 靜態網站可以在建置階段加上標記，讀者的瀏覽器不必執行程式。

### 新增的排版功能

- **直排的標點擠壓。** 原專案使用字型的 `halt` 功能，在直排沒有效果，相鄰標點維持原寬。本專案的直排與橫排使用相同規則。
- **括號與文字的間距。** 原專案沒有這項設定。本專案的視覺校正可以縮減或拉開，書名號、直角引號、圓括號與相鄰括號分別設定，預設關閉。

![直排的三種狀態：未調整、標點擠壓、加上視覺校正。相鄰標點的長度依序變短，括號與文字之間的空白也再縮減](docs/zh-tw/images/vertical.png)

其他：

- 瀏覽器與字型的支援診斷。
- 可調整字型、字級、字距與寬度的互動式比較 Demo。

### 仍有的限制

- 由 React、Vue 等框架管理的區塊仍需加上 `data-cjt-skip`。
- 編輯器相容性只在 Chromium 實測過 CodeMirror 5 與 6、Ace、Monaco、Quill 與 `textarea`，不代表所有編輯器與版本。
- 直排只處理標點擠壓。縱中橫、直排引號的轉換與注音不在範圍內。
- 中西文間距只使用瀏覽器原生功能。原專案能以程式補上間距，本專案沒有這項備援。

### 不在支援範圍

簡體中文與日文。Issue #23 中關於簡體標點的部分，本專案沒有修正；需要簡體中文或日文時，請使用[原專案](README.upstream.md)。

## 與原專案的關係

本專案是 [hiugiak/cj-typo](https://github.com/hiugiak/cj-typo) 的 Fork。台灣正體中文版是 `zh-tw/` 內新寫的程式，原專案的程式、字型與說明都保留，沒有更動。需要簡體中文或日文規則，請看原專案說明：[English](README.upstream.md)、[简体中文](README.cn.md)。

## 授權

[MIT](LICENSE)。原專案著作權屬 Zhou Xiaojie，`zh-tw/` 的授權聲明見 [zh-tw/LICENSE](zh-tw/LICENSE)。
