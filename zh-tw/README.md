# CJ-Typo zh-TW

台灣正體中文（橫排與直排）的標點擠壓與中西文間距。CSS 原生優先，缺少支援時以標記補足。目前為公開測試版，API 與規則仍可能調整，見[變更紀錄](CHANGELOG.md)。

本目錄是在 [hiugiak/cj-typo](https://github.com/hiugiak/cj-typo)（MIT，Copyright (c) 2020 Zhou Xiaojie）的 Fork 上新寫的程式，上游的 `src/` 沒有更動。新增部分同樣採 MIT 授權。

## 使用

從 [Releases](https://github.com/jeterchou/cj-typo-zh-tw/releases) 下載壓縮檔並解壓縮到專案中，不需要安裝其他套件。尚未發布到 npm。

載入 `src/zh-tw.css`，頁面標示 `lang="zh-Hant"` 或 `lang="zh-TW"`，再選一種標記方式。

建置階段，適合靜態網站：

```js
import { markHtml, unmarkHtml } from './src/html.js';
const output = markHtml(html); // 文字不變；重複執行結果相同；unmarkHtml(output) 還原
```

瀏覽器執行：

```js
import { markDom } from './src/dom.js';
document.fonts.ready.then(() => markDom(document.body)); // 已能原生擠壓時，只標記原生不處理的部分
```

`markDom` 傳回標記數量，`unmarkDom(root)` 可還原。動態加入內容或更換字型後，再執行一次 `markDom` 即可，不會重複標記。

| 選項 | 說明 |
| --- | --- |
| `langs` | 處理的語言，預設 `['zh-Hant', 'zh-TW']`，包含其子標籤 |
| `lang` | 只有 `markHtml`：片段沒有 `lang` 屬性時的語言 |
| `skip` | 額外略過標記的內容；`markHtml` 為函式，`markDom` 為選擇器。不影響原生 CSS |
| `exclamation` | 調整 `！？` 與括號相鄰的空白，預設 `true` |
| `optical` | 開啟視覺校正，需載入 `src/optical.css`，預設 `false` |
| `force` | 只有 `markDom`：一律使用標記，不採用原生擠壓 |

元素加上 `data-cjt-skip` 可完全略過，原生擠壓、中西文間距與標記都不套用。`skip` 選項只略過標記，要連原生 CSS 一起關閉，請使用 `data-cjt-skip`。`code`、`kbd`、`pre`、`samp` 也完全略過；CodeMirror、Ace、Monaco 編輯器也是。`svg`、`textarea`、`contenteditable` 等內容不加標記。

### 語言標籤

只有 `lang` 為 `zh-Hant`、`zh-TW` 或其子標籤（例如 `zh-Hant-TW`）的內容會處理。沒有 `lang`，或模板預設成 `lang="en"` 的頁面，請先修正 `<html lang>`：本專案不會處理這些內容，瀏覽器也可能選用日文或簡體字形，把 `。」` 誤縮成 1.5 個字寬。文章中的外文段落另外標示 `lang`，就不會被當成中文處理。

### 字型沒有 `halt` 時

Chrome 與 Edge 需要字型的 `halt` 功能才能原生擠壓，部分系統字型沒有這項功能。`markDom` 會實際量測並自動改用標記。使用 `markHtml` 又以系統字型為主時，請在 `<html>` 加上 `data-cjt="marks"`，所有瀏覽器都會改用標記。

### 直排

`writing-mode` 為 `vertical-rl`、`vertical-lr` 等直排的文字，規則與橫排相同，不需要另外設定。同一頁可以混用橫排與直排，`markDom` 會依每組標點的實際方向分別量測。執行後才切換方向時，請再執行一次 `markDom`。

- Chrome 與 Edge 的原生擠壓在直排需要字型的 `vhal` 功能，而且不處理冒號、分號與括號相鄰（例如 `：「`、`」；`）。`markDom` 會自動改用標記補足。
- 使用 `markHtml` 時，請在直排的區塊加上 `data-cjt="marks"`，否則這些組合在 Chrome 與 Edge 不會收窄。
- `text-combine-upright: all`（縱中橫）的內容，`markDom` 不會更動。縱中橫的設定、引號轉換與注音不在本專案範圍。

### 同一頁使用多種字型

標題、內文、引文可以使用不同字型。`markDom` 會依每組標點實際使用的字型分別量測，包含字重不同與缺字時換用其他字型的情況。需要標記的元素會加上 `data-cjt="auto"`，只在該範圍關閉原生擠壓；`unmarkDom` 會移除它，但不會移除你自己加上的 `data-cjt="marks"`。

- 量測的是執行當下的字型。字型較晚載入時，請在載入後再執行一次。
- `markHtml` 在建置時無法得知字型。頁面混用有 `halt` 與沒有 `halt` 的字型時，請使用 `data-cjt="marks"`，可以加在 `<html>`，也可以只加在該區塊。

## 規則

- 縮半個字寬：開始括號連續、結束括號連續、結束括號接開始括號、點號接開始括號、結束括號接點號，以及間隔號與括號相鄰。
- `！？` 接開始括號、結束括號接 `！？`：同樣縮半個字寬。這是本專案加上的規則，瀏覽器原生不處理，所以一律使用標記；`exclamation: false` 可關閉。
- 不縮：`。」` 這類點號接結束括號（台灣字形的點號置中）；`？」` 這類驚嘆號、問號接結束括號。

規則依據 W3C《中文排版需求》：夾注符號與其他符號相鄰時，合計 2 字寬應縮為 1.5 字寬。同一份文件也指出，台灣許多印刷品採用完全不調整的風格，因此這是一種排版風格的選擇，不是台灣的強制規定。

彎引號在許多字型中是比例寬，縮減會造成重疊，因此標記不處理。字型把彎引號做成全形時，Chrome 與 Edge 的原生擠壓仍可能縮減，結果會與 Safari、Firefox 不同。

## 視覺校正

單一括號外側的空白，例如 `文「`，規範沒有要求縮減，因此預設關閉。想調整時做兩件事：

1. 載入 `src/optical.css`。
2. 在 `markDom` 或 `markHtml` 使用 `optical: true`。

```html
<link rel="stylesheet" href="/cj-typo/zh-tw.css">
<link rel="stylesheet" href="/cj-typo/optical.css">
<script type="module">
  import { markDom } from '/cj-typo/dom.js';
  document.fonts.ready.then(() => markDom(document.body, { optical: true }));
</script>
```

開啟後，每組括號外側預設各收 0.2 個字寬。這是以 Noto Sans TC 比較後選定的視覺偏好，不是排版標準，其他字型可能需要不同的數值。四組可以分別設定，沒設定的維持 0.2：

```css
:root {
  --cjt-optical-angle: .1em;   /* 書名號《》〈〉：收少一點 */
  --cjt-optical-corner: 0em;   /* 直角引號「」『』：不收 */
  --cjt-optical-paren: -.1em;  /* 圓括號與其他括號：拉開，比原本更寬 */
  --cjt-optical-pair: .2em;    /* 結束括號接開始括號，例如 」「 */
}
```

數值越大越緊，`0em` 不收，負值拉開。橫排與直排都適用，也可以只設定在某個區塊。

## 已知限制

- 直排在 iPhone 只以 Noto Sans TC 看過一次畫面，系統字型與 Mac 尚未實機測試。
- Linux 的 WebKitGTK 在直排不會改用括號的直排字形，括號沒有轉向，縮減後會和相鄰的字重疊。因此 WebKitGTK 的直排測試只能確認間距長度，不能代表 Safari 的畫面。macOS 的 Safari 與 iPhone 模擬器沒有這個問題。
- `markDom` 會加入 `span`，不適合由 React、Vue 等框架管理的節點。請只對文章容器執行，或在框架的掛載點加上 `data-cjt-skip`；框架的內容可以先用 `markHtml` 處理，再以 HTML 輸出。
- `markHtml` 需要標籤成對的 HTML。
- WebKit 若剛好在 `，「` 之間換行，行尾的逗號可能超出約 0.09em。

## 測試與 Demo

```sh
npm test               # 規則與 HTML 標記
npm run test:browser   # 需安裝 playwright；BROWSERS=chromium 可指定引擎，FONT=字型檔（OTF 或 TTF）可離線執行
npm run demo           # 產生 demo/dist/index.html，可直接開啟
```
