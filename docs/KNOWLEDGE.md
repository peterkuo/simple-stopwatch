# simple-stopwatch 專案知識庫

> 最後壓縮日期：2026-12-25
> 本檔為 `simple-stopwatch` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 定案索引 keep-simple-stopwatch

**雙鍵碼錶**　黑底大字，固定 MM:SS、兩顆固定大鍵。左鍵歸零，運行中禁止誤歸零，右鍵開始或暫停。不加分圈、刻度或功能列。

儲存鍵另依交接 R114 辦理。舊 web 前綴僅作沿革，不因保留操作手感而回改鍵名或重做遷移。

回測方式　反覆開始、暫停、繼續及歸零，確認字位與兩鍵不移動，運行時左鍵不清除。

依據為本層原有決議與交接。歷史對照 v012（6230746705cb4d95573fd251764a38b1e963a8ac），僅作相關行為參考。v017 核對。回測方式是驗證建議，不能推定真人核准整版。

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 為長者與復健計時情境打造的極簡碼表（繁中「極簡碼表」），以「**長者操作零失誤**」為設計目標，讓人在運動或復健時一眼看清、絕不誤觸。

### 🏛️ 不可動憲法原則
- **極簡長者友善介面**：黑底、高對比、大字、固定兩位分與兩位秒（MM:SS），數字下方不放刻度；只保留「歸零在左、開始／暫停在右」兩顆實體感大按鈕，橫向靠近左右下角，語言、安裝、分享與下載全收進「？」。
- **防誤觸保護**：計時進行中鎖住歸零鍵（深灰紅）；只有暫停或停止後才可歸零（亮珊瑚紅）。開始綠、暫停琥珀黃，圖示與文字同步切換。
- **獨立儲存與發布邊界**：獨立於 `webTimer` / `webStopwatch`，發布目的地固定 `peterkuo/simple-stopwatch`（`main` 根目錄 → `https://peterkuo.github.io/simple-stopwatch/`）；保留既有儲存鍵 `webSimpleStopwatch.time.v1` 與 `webSimpleStopwatch.language`。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
- `2026-12-19`（專案規則紀錄）：「易讀、低負擔、有實體按鍵感的簡單碼表。語言、安裝與下載集中在問號裡。」
- `2026-12-22`（v012 故事文案核定）：媽媽每天陪爸爸做復健並幫他計時，爸爸從運動時間看見自己的成果（已收錄於 18 語「？」署名前）。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

> 用白話記錄「AI 知道、但真人未必清楚」的平台限制、隱藏假設、技術取捨代價與未來升級選項。

- `2026-12-19`｜`Date.now()` 差值計時＋螢幕常亮｜手機鎖屏或切 App 時瀏覽器會暫停 `setTimeout`，因此改靠裝置時鐘差值補算；代價是若使用者手動調快或調慢系統時間，讀數會跟著變。另不採用無聲音訊防休眠，避免干擾音樂或助聽器。
- `2026-12-20`｜雙快取隔離（`browser` / `manual`）｜一般分頁連網開啟就自動換新版，主畫面安裝版則維持「？」手動更新且計時／有讀數時延後重載；代價是兩套快取可能同時佔用空間，且舊版 SW 首次交接時可能要再重開一次頁面。
- `2026-12-21`｜路徑改名但不改儲存鍵｜公開網址由 `/webSimpleStopwatch/` 遷至 `/simple-stopwatch/`，但保留 `webSimpleStopwatch.*` 儲存鍵與 `archive:webSimpleStopwatch:` 封存前綴，讓舊資料與歷史版本不會失效或衝突；代價是舊主畫面圖示可能需重新加入。
- `2026-12-25`｜R053 分享按鈕放「？」頂端｜純個人即時工具守住主頁只有兩顆按鈕的極簡底線，分享鍵集中放在「？」頂端；原生分享取消不報錯，剪貼簿失敗時保留可手動選取的網址框（不會自動淡出）。
- `2026-12-25`｜全域錯誤逃生出口禁寫 `location.reload`｜`tools/verify.mjs` 禁止 `offline.html` 出現 `location.reload`（避免離線檔自我重整更新），因此逃生出口改用 `location.assign(location.href)` 進行安全重載，且僅移除本工具的兩個儲存鍵（不用 `localStorage.clear()`，符合 `history.mjs` 安全隔離檢查）。
- `2026-12-25`｜Open Graph 圖片只放 `<!-- web:head -->` 內｜`og:type`／`og:title`／`og:description` 同時保留於網頁與 `offline.html`，但 `og:url` 與 `og:image`（絕對網址）放在 `<!-- web:head -->` 內，避免 `offline.html` 違反零外部網址檢核。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-19`｜計時上限 `99:59`｜超過兩位分鐘會破壞版面比例與長者易讀性；到 `99:59` 自動停住等待歸零。｜捨棄：自動進位小時或循環歸零。
- `2026-12-19`｜自繪 SVG 等寬筆畫數字｜直向用較高字形、橫向利用寬度；縮小冒號、加大 6/9 開口、區分 1/7 與 3/8，杜絕進位抖動。｜捨棄：系統字型數字。
- `2026-12-22`｜「這個碼錶的小故事」（v012）｜18 語於「？」署名前加入媽媽陪爸爸復健的故事，離線單檔同步。
- `2026-12-25`｜補齊 R042（v013）｜頁首版號旁加純文字 `by TaiOne`（`dir="ltr"`、不可點擊、無焦點）；「？」底部加 18 語 `moreApps` 連結指向 `webApps`（另開分頁）；已立案提案 `R066`。
- `2026-12-25`｜補齊 R053／R037／R034（v014）｜分享鍵放「？」頂端；`sw.js`／`site.js` 支援 `from=webApps` 優先走瀏覽器快取；`app.js` 以無 `innerHTML` 的 `setRichText()` 渲染 18 語說明重點粗體。
- `2026-12-25`｜R2 規範升級、UI 打磨與 CI（v015）｜對齊共用 CSS Design Tokens、`prefers-reduced-motion`、OG 預覽卡、`schemaVersion: 1` 安全降級、全域錯誤逃生出口、`?` 快捷鍵、分享成功 1.8s 浮動 Toast 不擠動版面、實體按鍵微互動、`footer summary` ≥ 44px、補 `tools/smoke.mjs` 與 `.github/workflows/verify.yml`。

### 踩坑與解法（防重踩）
- `2026-12-20`｜舊 SW 升級未含 `versions.js`｜`sw.js` 啟用與更新檢查時呼叫 `completeHistoryMenu()` 單獨補檔，不推進安裝版版號。
- `2026-12-20`｜寬橫向手機讀數與頁首重疊｜`@container (aspect-ratio > 2.2) and (min-width: 660px) and (max-height: 410px)` 將 `.display` 寬度調為 `min(182cqh, 100cqw - 312px)`，保留頁首 `vXXX by TaiOne` 淨距。
- `2026-12-20`｜多語系按鍵文字溢出｜`app.js` `render()` 動態縮放 `label.style.fontSize`，確保長譯文不超過按鈕寬度 82%。
- `2026-12-25`｜R042 連結觸發離線/歷史檢核誤攔｜`tools/verify.mjs` 與 `tools/history.mjs` 僅精確放行 `<a id="moreApps" href="https://peterkuo.github.io/webApps/" ...>`。
- `2026-12-25`｜`history.mjs` 掃描裸露 `localStorage` 字樣｜在會被打包進 `offline.html` 的 `app.js` 裡，僅使用 `localStorage.getItem/setItem/removeItem(...)`，註解與變數不可出現其他 `localStorage` 字樣或 `.clear()`。
- `2026-12-25`｜`dialog` 內 Toast 的 top layer 與手動複製區隔｜`#shareStatus` 必須留在 `<dialog>` 內才能浮在 `showModal()` 的 top layer 上方；複製成功用 `data-kind="toast"`（固定浮層、1.8s 淡出、不擠動版面），剪貼簿失敗改 `data-kind="manual"`（留置可選取網址）。

## 📥 第四層：近期討論收件區（待壓縮）

> 日常討論拍板、解坑、換題、收尾或點名記錄時自動追加於此；滿 10 則、超過 180 行、滿 30 天或里程碑完成時壓縮上移並清空。

- `2026-12-26`｜v016 依 `docs/REVIEW.md` 修繕｜補齊桌機全域 `Space`/`R` 快捷鍵（攔截 `#help` 焦點防誤開說明）、`< 1s` 暫停自動歸零消除 `00:00` 亮紅鍵矛盾、冒號運行呼吸／暫停降透明、「？」工程項目收納進 `<details id="advanced">`（18 語補 `advanced`，觸控裝置隱藏 `Ctrl+S · ⌘S`）、`./LICENSE` 補 `target="_blank" rel="noopener noreferrer"`、矮橫屏 `header` 與 `#help` 統一 `44px`。


## 領域與參考關係

```knowledge-links
{"app":"simple-stopwatch","domain":"碼錶","families":["docs/KNOWLEDGE-TIMER-RHYTHM.md"],"links":[]}
```
