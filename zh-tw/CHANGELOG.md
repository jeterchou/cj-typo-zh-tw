# 變更紀錄

## 0.1.0-beta.3

新增

- 支援直排（`writing-mode: vertical-rl`、`vertical-lr` 等）的標點擠壓，規則與橫排相同，同一頁可以混用。`markDom` 改為依文字的實際方向量測；先前一律以橫排量測，直排在 Chrome 與 Edge 會漏收部分標點。
- Chrome 與 Edge 原生不處理直排的冒號、分號與括號相鄰（例如 `：「`），現在由標記補足，與橫排一致。使用 `markHtml` 時，直排區塊請加上 `data-cjt="marks"`。
- `markDom` 不更動縱中橫（`text-combine-upright: all`）的內容。

- Demo 的「同一段文字」可以切換橫排與直排，環境診斷也依所選方向實測。頁首列出版號與本版變更，後段新增「與原專案的差異」，並列直排的三種狀態。
- Demo 的視覺校正滑桿從預設的 0.2 開始，可以歸零或拉開。

調整

- 視覺校正仍預設關閉。載入 `optical.css` 並使用 `optical: true` 之後，未設定的組別改為各收 0.2 個字寬，先前是 0。已開啟這項功能、但只設定部分變數的網站，請把不想收的組別設為 `0em`。
- 視覺校正可以設為負值來拉開空白，橫排與直排都有測試。數值寫成沒有單位的 `0` 也有效；不支援 `@property` 的舊瀏覽器請寫 `0em`。

未開啟視覺校正時，橫排的結果不變。自動化測試：macOS 的 Safari 27.2、Windows 的 Edge 159、iPhone 模擬器的 Safari 26.2、Chromium 159、Firefox 162、WebKitGTK 2.52。Safari 與 Edge 在 GitHub 提供的主機執行，直排截圖中的括號都有轉向，沒有重疊。WebKitGTK 不會轉換括號的直排字形，因此直排只能確認間距長度。實體 iPhone 已在 App 內建的瀏覽畫面確認系統黑體的直排，Safari App 本身尚未確認這一版。

## 0.1.0-beta.2

修正

- `lang` 與 `data-cjt="marks"` 在同一個元素，或對有 `lang` 的元素使用 `markDom(element, { force: true })` 時，Chrome 與 Edge 會重複收窄，兩個標點合計只剩 1 個字寬。現在恢復為 1.5 個字寬。Safari 與 Firefox 不受影響。
- 同一個容器混用不同字型時，`markDom` 改為依每組標點實際使用的字型判斷，不再漏收或重複收窄。
- `data-cjt-skip` 現在也會關閉原生擠壓與中西文間距，與說明一致。先前只略過標記。
- `markDom` 與 `unmarkDom` 不再改動沒有標記的節點。先前會合併整個範圍的文字節點，即使加了 `data-cjt-skip`，範圍內的 Vue、React 元件仍可能更新失敗。
- CodeMirror、Ace、Monaco 編輯器預設略過；`markHtml` 也會略過 `contenteditable`。
- 隱藏中的區塊（例如分頁）也能正確判斷字型。

調整

- `markDom` 自動加上的屬性改為 `data-cjt="auto"`。手動加上的 `data-cjt="marks"` 會保留，範圍內一律使用標記。
- 基礎語言規則的選擇器權重降為 0，網站自己的 `text-spacing-trim` 與 `text-autospace` 設定會優先。
- Demo 增加範例文字、字級、字距、容器寬度，以及四種括號各自的視覺校正。預設仍全部關閉。
- Demo 重新設計為可操作的排版樣張：並列調整前後的實際排版，青色標示相鄰標點合計的寬度，洋紅色標示縮減的留白；手機可用頁籤切換四種處理方式。頁面內嵌 Noto Serif TC 的部分字形（SIL OFL 1.1，授權全文見 `demo/serif-OFL.txt`）。
- 說明文件與 Demo 增加「需不需要這個套件」與瀏覽器支援表，Demo 會依目前的瀏覽器與所選字型顯示結論。
- README 增加與原始 CJ-Typo 的比較，列出改善、限制與不支援的範圍。
- 中文文件的「光學校正」改稱「視覺校正」。功能、`optical` 選項與 CSS 變數名稱不變。
- Demo 的空隙數值改以頁面實際的字寬與擠壓量計算；Canvas 與頁面的字型或字寬不一致時，標示為無法可靠量測。原生支援改為逐組標點實測。

自動化測試：Chromium 159、Firefox 162、WebKitGTK 2.52.6。iPhone 的 Safari 曾以人工確認 0.1.0-beta.1 的標點規則，不包含這一版的變更。macOS 的 Safari 與 Windows 的 Edge 尚未實機測試。

## 0.1.0-beta.1

第一個公開測試版。API 與規則在正式版之前仍可能調整。

- 台灣正體中文橫排的相鄰標點擠壓：原生 CSS 優先，缺少支援時改用標記。
- `！？` 與括號相鄰的調整，可用 `exclamation: false` 關閉。
- 中西文間距使用瀏覽器原生的 `text-autospace`。
- 建置用的 `markHtml`、瀏覽器用的 `markDom`，都可重複執行與還原。
- 選用的視覺校正，預設關閉，不附建議值。

已在 Chromium 159、Firefox 162、WebKitGTK 2.52.6 測試。macOS 與 iOS 的 Safari App 尚未完整測試。
