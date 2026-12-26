# 變更紀錄

## 0.1.0-beta.1

第一個公開測試版。API 與規則在正式版之前仍可能調整。

- 台灣正體中文橫排的相鄰標點擠壓：原生 CSS 優先，缺少支援時改用標記。
- `！？` 與括號相鄰的調整，可用 `exclamation: false` 關閉。
- 中西文間距使用瀏覽器原生的 `text-autospace`。
- 建置用的 `markHtml`、瀏覽器用的 `markDom`，都可重複執行與還原。
- 選用的光學校正，預設關閉，不附建議值。

已在 Chromium 159、Firefox 162、WebKitGTK 2.52.6 測試。macOS 與 iOS 的 Safari App 尚未完整測試。
