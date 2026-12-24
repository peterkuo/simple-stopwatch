# simple-stopwatch 專案知識庫

> 最後壓縮日期：2026-12-25
> 本檔只記錄 `simple-stopwatch` 專案專屬的關鍵原則、決策與踩坑（壓縮後建議 ≤ 120 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

- **R053 分享按鈕位置**：本專案屬純個人即時工具，依規範建議放「？」說明頁頂端顯眼處（不增主頁第三顆按鈕），待使用者拍板與文案確認。
- **R037 清單入口優先（`from=webApps`）**：`site.js` 與 `sw.js` 尚未讀取 `from=webApps`，需與 `webApps` 配合確認後補齊。
- **R034 說明重點粗體**：`usage`、`clock`、`browserUpdates`、`updates`、`downloadHelp` 目前為純文字 `textContent`，若要局部加粗需改渲染結構或分段，待確認。

## 🏛️ 第一層：憲法原則（不可動底線）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。

- **極簡長者友善目標**：黑底高對比大字、固定兩位分與兩位秒（MM:SS），數字下方不放刻度；只保留「歸零在左、開始／暫停在右」兩顆實體感大按鈕，語言、安裝與下載全收進「？」。
- **防誤觸保護**：計時進行中鎖住歸零鍵（深灰紅）；只有暫停或停止後才可歸零（亮珊瑚紅）。開始綠、暫停琥珀黃，圖示與文字同步切換。
- **獨立儲存與發布邊界**：獨立於 `webTimer` / `webStopwatch`，發布目的地固定 `peterkuo/simple-stopwatch`（`main` 根目錄 → `https://peterkuo.github.io/simple-stopwatch/`）；保留既有儲存鍵 `webSimpleStopwatch.time.v1` 與 `webSimpleStopwatch.language`。

## ⭐ 第二層：核心重點與現行決策（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-19`｜計時上限 `99:59`｜超過兩位分鐘會破壞版面比例與長者易讀性；到 `99:59` 自動停住等待歸零。｜捨棄：自動進位小時或循環歸零。
- `2026-12-19`｜自繪 SVG 等寬筆畫數字｜直向用較高字形、橫向利用寬度；縮小冒號、加大 6/9 開口、區分 1/7 與 3/8，杜絕進位抖動。｜捨棄：系統字型數字。
- `2026-12-19`｜`Date.now()` 差值計時 + Screen Wake Lock｜鎖屏或切 App 返回時依裝置時鐘補算，禁用無聲音訊防休眠；`setTimeout` 僅負責重繪。｜捨棄：累加 tick 計時。
- `2026-12-20`｜雙快取隔離（`browser` / `manual`）｜一般分頁開啟/重載自動查版；獨立安裝版維持「？」手動更新，整批 `cache.addAll` 原子替換；計時或有讀數時延後重載。｜捨棄：單一快取自動強制更新。
- `2026-12-21`｜改名與路徑遷移（v009–v011）｜路徑改為 `/simple-stopwatch/`，繁中顯示「極簡碼表」；保留舊儲存鍵與 `archive:webSimpleStopwatch:` 隔離前綴以維持歷史相容。
- `2026-12-22`｜「這個碼錶的小故事」（v012）｜18 語於「？」署名前加入媽媽陪爸爸復健的故事，離線單檔同步。
- `2026-12-25`｜補齊 R042（v013）｜頁首版號旁加純文字 `by TaiOne`（`dir="ltr"`、不可點擊、無焦點）；「？」底部加 18 語 `moreApps` 連結指向 `https://peterkuo.github.io/webApps/`（另開分頁）；同步立案共通規範提案 `R066`。

### 踩坑與解法（防重踩）
- `2026-12-20`｜舊 SW 升級未含 `versions.js`｜`sw.js` 啟用與更新檢查時呼叫 `completeHistoryMenu()` 單獨補檔，避免進階推動安裝版版號。
- `2026-12-20`｜寬橫向手機讀數空間｜`@container (aspect-ratio > 2.2) and (min-width: 660px) and (max-height: 410px)` 調整 `.display` 寬度與上距，須確認頁首 `v013 by TaiOne` 不會重疊讀數。
- `2026-12-20`｜多語系按鍵文字溢出｜`app.js` `render()` 動態縮放 `label.style.fontSize`，確保長譯文不超過按鈕寬度 82%。
- `2026-12-25`｜R042 連結觸發離線/歷史檢核誤攔｜`offline.html` 依 R042 保留單一 `webApps` 外連；同步放寬 `tools/verify.mjs` 與 `tools/history.mjs` 的 `/(?:href|src)=/i` 檢查，僅精確放行 `<a id="moreApps" href="https://peterkuo.github.io/webApps/" ...>`。

## 📥 第三層：近期討論收件區（待壓縮）

> 日常討論拍板、解坑、換題或點名記錄時自動追加於此；滿 10 則、超過 180 行、滿 30 天或里程碑完成時壓縮上移並清空。
