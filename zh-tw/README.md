# CJ-Typo zh-TW

台灣正體中文（橫排）的標點擠壓與中西文間距。CSS 原生優先，缺少支援時以標記補足。目前為公開測試版，API 與規則仍可能調整，見[變更紀錄](CHANGELOG.md)。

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

| 選項 | 說明 |
| --- | --- |
| `langs` | 處理的語言，預設 `['zh-Hant', 'zh-TW']`，包含其子標籤 |
| `lang` | 只有 `markHtml`：片段沒有 `lang` 屬性時的語言 |
| `skip` | 額外略過的內容；`markHtml` 為函式，`markDom` 為選擇器 |
| `exclamation` | 調整 `！？` 與括號相鄰的空白，預設 `true` |
| `optical` | 加上光學校正標記，預設 `false` |
| `force` | 只有 `markDom`：一律使用標記，不採用原生擠壓 |

元素加上 `data-cjt-skip` 可略過。`code`、`pre`、`svg` 等內容本來就不處理。

### 字型沒有 `halt` 時

Chrome 與 Edge 需要字型的 `halt` 功能才能原生擠壓，部分系統字型沒有這項功能。`markDom` 會實際量測並自動改用標記。使用 `markHtml` 又以系統字型為主時，請在 `<html>` 加上 `data-cjt="marks"`，所有瀏覽器都會改用標記。

## 規則

- 縮半個字寬：開始括號連續、結束括號連續、結束括號接開始括號、點號接開始括號、結束括號接點號，以及間隔號與括號相鄰。
- `！？` 接開始括號、結束括號接 `！？`：同樣縮半個字寬。這是本專案加上的規則，瀏覽器原生不處理，所以一律使用標記；`exclamation: false` 可關閉。
- 不縮：`。」` 這類點號接結束括號（台灣字形的點號置中）；`？」` 這類驚嘆號、問號接結束括號。

規則依據 W3C《中文排版需求》：夾注符號與其他符號相鄰時，合計 2 字寬應縮為 1.5 字寬。同一份文件也指出，台灣許多印刷品採用完全不調整的風格，因此這是一種排版風格的選擇，不是台灣的強制規定。

彎引號在許多字型中是比例寬，縮減會造成重疊，因此標記不處理。字型把彎引號做成全形時，Chrome 與 Edge 的原生擠壓仍可能縮減，結果會與 Safari、Firefox 不同。

## 光學校正

單一括號外側的空白，例如 `文「`，規範沒有要求縮減。想調整時載入 `src/optical.css`、開啟 `optical: true`，並依自己的字型設定 `--cjt-optical-angle`、`--cjt-optical-corner`、`--cjt-optical-paren`、`--cjt-optical-pair`。預設全部為 0，本專案不提供建議值。

## 已知限制

- 只支援橫排。
- `markDom` 會加入 `span`，不適合由 React、Vue 等框架管理的節點。
- `markHtml` 需要標籤成對的 HTML。
- WebKit 若剛好在 `，「` 之間換行，行尾的逗號可能超出約 0.09em。

## 測試與 Demo

```sh
npm test               # 規則與 HTML 標記
npm run test:browser   # 需安裝 playwright；BROWSERS=chromium 可指定引擎，FONT=字型檔 可離線執行
npm run demo           # 產生 demo/dist/index.html，可直接開啟
```
