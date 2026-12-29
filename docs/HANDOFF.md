# webSimpleStopwatch 接手紀錄

## v017 · 雙鍵碼錶（定案追溯）

只補定案依據與驗收索引，未變更產品。見 [知識庫第一層](KNOWLEDGE.md) 的 `keep-simple-stopwatch` 與 [驗收範圍](../tools/test-profile.json)。相關修改先對照原例、邊界和恢復步驟。裝置能力另驗，索引不代表實機通過。


## v017 · Wave 3 `R114` 儲存鍵遷移與基準 Lint 修繕（2026-12-27）

- 基準：`v016`。`app.js` 由舊 `webSimpleStopwatch.*` 遷至 `simple-stopwatch.language`、`simple-stopwatch.time.v1`（保留資料夾／Repo／Pages 網址不搬站）；`tools/history.mjs` 未來封存下載檔名與前綴改為 `simple-stopwatch-vXXX.html` 與 `archive:simple-stopwatch:<ver>:`（既有 `history/*.html` 唯讀不動，`tools/history.test.mjs` 相容舊／新前綴）；`style.css` 新增 `[hidden] { display: none !important; }`；`version.js` 升為 `v017` 並重建 `offline.html`。

## v016 · 依 REVIEW.md 完成 Top 3 與關鍵 Bug 修繕（2026-12-26）

- 基準：`v015`。編版 `version.js` → `v016` 並以 `node tools/offline.mjs` 重建 `offline.html`（主畫面 `<main>` 雙鍵與憲法結構零變動）。
- **已完成**：
  - **桌機全域鍵盤控制與防焦點誤觸（`app.js`）**：當 `<dialog>` 未開啟且焦點不在表單元件時，全域支援 `Space` 開始／暫停（即使焦點留在 `#help` 或 `#reset` 亦攔截 `preventDefault()`，徹底解決關掉說明後按空白鍵重開說明的問題）；新增 `R` 鍵僅於停錶且有讀數（`watch.since === null && watch.elapsed > 0`）時觸發歸零。
  - **「？」資訊層級收斂與修補 `./LICENSE` PWA 死胡同（`index.html`、`style.css`、`locales.js`、`tools/offline.mjs`）**：
    - `<footer>` 內 `./LICENSE` 連結補上 `target="_blank" rel="noopener noreferrer"`，避免獨立安裝視窗點開純文字授權檔後無法返回（同步調整 `tools/offline.mjs` 正則使離線單檔仍轉為內嵌 `<details>`）。
    - 重排 `<dialog>` 內容順序為「分享 → 語言 → 操作說明 → iPhone / Android 安裝指南 → 媽媽陪爸爸復健的故事 → 預設折疊 `<details id="advanced">`（收納更新、離線下載與歷史版本）→ 頁尾授權」，並補齊 18 語 `advanced` 鍵值；透過 `@media (hover: none), (pointer: coarse)` 於觸控裝置隱藏 `Ctrl+S · ⌘S` 提示。
    - 修正 `@media (max-height: 500px)` 下 `header` 與 `#help` 高度不一致，統一為 `--tap-min`（`44px`）。
  - **狀態一致與遠距辨識度（`app.js`、`style.css`、`index.html`）**：
    - 未滿 1 秒（`< 1000ms`）就暫停時自動歸零，消除畫面顯示 `00:00` 卻亮起珊瑚紅歸零鍵的認知矛盾（`>= 1000ms` 仍完整保留毫秒）。
    - 計時進行中讓 `#digits .colon` 兩顆冒號輕微呼吸明暗切換（遵守 `prefers-reduced-motion: reduce`），暫停時降為 `0.45` 透明度，遠距一眼分辨運行與暫停態。
- **已驗證**：
  - `node tools/offline.mjs` 重建離線單檔通過。
  - `node --check app.js site.js download.js locales.js sw.js version.js versions.js home-names.js` 全數通過。
  - `node --test tools/verify.mjs` **27/27 通過**（新增 v016 修繕靜態／邏輯檢核與 `< 1s` 暫停測試）。
  - `webapp-kit/tools/stability-lint.mjs simple-stopwatch`：**0 error(s), 0 warn(s)**。
  - `webapp-kit/tools/stability-smoke.mjs simple-stopwatch`：**5/5 gates 通過**。
- **已知限制與實機待測**：iPhone／iPad Safari 與 Android Chrome 實機未測；`webApps` 公開清單同步交由協調佇列統一處理。

## v015 · R2 規範升級、UI 打磨、CI 與封存 v014（2026-12-25）

- 基準：`origin/main` `14bd429`（v014）。已於 `history/v014.html` 與 `history/index.json` 封存 v014，編版 `version.js` → `v015` 並重建 `offline.html`。
- **已完成（對齊 `webapp-kit` `d6540e5` 最新規範＋專業 UI 打磨）**：
  - **四層 `docs/KNOWLEDGE.md`**：升級為四層黃金結構（願景／憲法／真人原話 → 給人看的技術真相與決策依據 → 核心決策與踩坑 → 近期收件區），精簡維持 ≤ 150 行。
  - **穩健性底線**：`localStorage` 持久化資料補 `schemaVersion: 1`（相容舊版缺省欄位，損毀 JSON、非物件或未知版本安全降級不白屏）；新增全域 `window.onerror` / `unhandledrejection` 逃生出口 `#errorBanner`（平時隱藏、觸發時提供「重設並重新載入」與「重新載入」自救按鈕，使用 `location.assign(location.href)` 與精準 `removeItem` 以維持離線單檔與歷史封存安全）。
  - **系列一致性與 UI 打磨**：補齊共用 CSS Design Tokens（`--bg`、`--surface`、`--surface-2`、`--ink`、`--ink-muted`、`--accent`、`--danger`、`--warn`、`--line`、`--radius`、`--radius-lg`、`--tap-min: 44px`）、`@media (prefers-reduced-motion: reduce)`；補齊 Open Graph（`og:type`、`og:title`、`og:description`、`og:url`、`og:image`；其中外部網址僅放 `<!-- web:head -->` 內不污染 `offline.html`）。
  - **R053 分享鍵微互動與快捷鍵**：分享鍵維持置於「？」說明頁頂端並加上純 SVG 分享圖示；複製成功 `#shareStatus` 升級為不擠動版面的浮動 Toast（0px 位移、約 1.8 秒自動淡出），剪貼簿失敗時維持可手動選取網址框；補 `?` 快捷鍵開／關說明（搭配原生 `Esc` 關閉並清除 Toast 狀態）；實體按鍵加入細微按壓縮放與桌機 hover 回饋（尊重 `prefers-reduced-motion`）；對話框 sticky 標題列加邊線避免捲動穿幫；`select`、`#update`、`#offline`、`footer summary` 統一 ≥ 44px 觸控高度；補齊 18 語系逃生出口翻譯（`errorNotice`、`errorReload`、`errorReset`）。
  - **GitHub Actions CI**：新增 `.github/workflows/verify.yml` 與 `tools/smoke.mjs`（`tools/preview.mjs` 匯出 `isAllowedPreviewFile` 供重用），覆蓋靜態/離線檢查、Playwright 桌面／手機無頭煙霧測試及推送後 Pages 健康檢查。
- **已驗證**：
  - `node --check *.js tools/*.mjs` 全數通過。
  - `node --test tools/verify.mjs` **26/26 通過**（新增 `schemaVersion`/損毀降級、OG、CSS Tokens、`prefers-reduced-motion`、逃生出口、`?` 快捷鍵檢查）。
  - 無頭 Edge CDP 煙霧測試 **12/12 通過**（`0 console.error`、`0 pageerror`、`0 HTTP>=400`）：`1280×800`、`390×844`、`320×568`、`812×375`、`844×390`、`932×400`（頁首 `v015 by TaiOne` 與讀數淨距 ≥ 12px 無重疊）、計時／`schemaVersion: 1`／重整還原／損壞回復／`99:59` 上限、`?`/`Esc` 快捷鍵、R053 Toast（0px 位移、1.8s 淡出）與手動降級、`ar` RTL、逃生出口觸發、`file://` 離線單檔、`history/v014.html` 歷史封存檔。
- **已知限制與實機待測**：iPhone／iPad Safari 與 Android Chrome 實機未測（主畫面獨立視窗、原生分享選單、安全區、鎖屏補算、螢幕常亮、macOS `⌘S`）；GitHub Actions CI 首跑與 Pages 部署後線上版號待推送後自動／人工核對；`webApps` 公開清單留待協調者批次同步。

## v014 · 補齊 R053 分享鍵、R037 清單入口優先與 R034 說明粗體（2026-12-25）

- 基準：`origin/main` `0cbd2fd`（v013）。已獲使用者授權開工、存檔發布與收尾。
- **已完成**：
  - **R053 分享按鈕**：置於「？」說明頁頂端顯眼處（`#share` + `#shareStatus`），主頁維持「歸零／開始暫停」兩顆大按鍵不動；優先呼叫原生 `navigator.share`，取消不顯示錯誤，降級依序採 `navigator.clipboard.writeText` 與可選取網址提示；18 語與離線單檔同步。
  - **R037 清單入口優先（`from=webApps`）**：`sw.js` 辨認 `?from=webApps` 直接走 `browser` 快取不碰 `manual` 安裝快取；`site.js` 啟動即移除 `from`／`__launch` 內部參數並覆寫 `installedMode = false`（不影響既有獨立安裝版與統計路徑）。
  - **R034 說明重點粗體**：`app.js` 新增純 DOM（無 `innerHTML`）`setRichText()` 解析 `**...**` 為 `<strong>`，18 語說明段落均已標記關鍵操作與條件。
  - 編版 `version.js` → `v014` 並重建 `offline.html`。
- **已驗證**：`node --check *.js` 通過；`node --test tools/verify.mjs` **25/25 通過**（涵蓋 R053 分享鍵位置與 18 語鍵值、R034 18 語粗體平衡、R037 `from=webApps` 快取分流與參數清理、R042、歷史封存與離線單檔）。註：本輪無頭瀏覽器重啟逾時未跑成（主畫面 `<main>` 未變動，沿用 v013 17/17 無頭 Edge 驗證）；實機與瀏覽器實測留待後續複驗。
- **已知限制與實機待測**：iPhone／iPad Safari 與 Android Chrome 實機未測（主畫面獨立視窗、原生分享選單、安全區、鎖屏補算、螢幕常亮、macOS `⌘S`）。

## v013 · 補齊 R042、寬橫向重疊修正與知識庫（2026-12-25）

- 查核日：2026-12-25。依 `webapp-kit` 共通規範與 R042、知識庫規範完成修補，基準 `origin/main` `6230746`（v012）。本輪獲使用者授權本機存檔、推送發布至 GitHub Pages 並同步兩份清單（發布提交與線上驗收狀態見下方發布回報與最新 git log）。
- **已完成**：
  - R042：頁首版號旁加純文字 `by TaiOne`（`dir="ltr"`、不可點擊、無 `tabindex`、`#version` 僅留 `v013`）；「？」底部加 18 語 `#moreApps` 連結指向 `https://peterkuo.github.io/webApps/`（另開新分頁、`target="_blank" rel="noopener noreferrer"`、≥44px 觸控高度），離線單檔同步保留。
  - 版面修補：寬橫向 `@container (aspect-ratio > 2.2) and (min-width: 660px) and (max-height: 410px)` 的 `.display` 保留寬度自 `100cqw - 174px` 調為 `100cqw - 312px`，解決 `812×375`／`844×390`／`932×400` 頁首 `v013 by TaiOne` 與讀數重疊（無頭 Edge 複驗淨距 ≥20px）。
  - 文字與工具同步：`index.html` 的 `<meta name="description">` 將舊名 `webSimpleStopwatch` 改為 `Simple stopwatch`；`tools/history.mjs` 與 `tools/verify.mjs` 僅精確放行 R042 的 `#moreApps` 外連並補 R042 測試。
  - 新增 `docs/KNOWLEDGE.md`（三層知識結構，壓縮整理本專案原則、關鍵決策與踩坑）。
  - 已向共通規範立案提案 `R066`（事件 `#2738`）：將 R042 署名／18 語連結／離線與歷史白名單納入 `webapp-kit/template`，並補寬橫向不重疊檢查。
  - 預編版號 `version.js` → `v013` 並執行 `node tools/offline.mjs` 重建 `offline.html`。
- **怎麼測試**：
  - 建置離線檔：`node tools/offline.mjs`
  - 單元與靜態測試：`node --test tools/verify.mjs`（22/22 通過）與 `node --check *.js`
  - 本機預覽：`node tools/preview.mjs 4198`
  - 無頭 Edge CDP 驗收：17/17 通過（`1280×800`、`390×844`、`320×568`、`667×375`、`812×375`、`844×390`、`932×400`、`zh-TW`/`en`/`de`/`ar` RTL、`file://` 離線單檔；0 筆 `console.error`／`pageerror`／失敗請求；計時／暫停／重整還原／歸零／`99:59` 上限／損壞資料回退通過）。
- **已知限制與實機待測**：iPhone／iPad Safari 與 Android 手機／平板 Chrome 實機未測（主畫面獨立視窗、安全區、鎖屏補算、螢幕常亮、頂端清晰度）；macOS 實體鍵盤 `⌘S` 與其餘 14 語系母語校對待測。
- **下一步（待下次討論）**：R053 分享按鈕（建議放「？」頂端不增主頁按鈕）、R037 清單入口優先（`from=webApps`，需與 `webApps` 配合確認）、R034 說明重點粗體。

## v011 · 極簡碼表（R041，#476）

- 依使用者指定將繁中名稱改為「極簡碼表」。以 tools/directory-names.json 同步分頁、預設安裝名稱及離線版，保留其他語系、原網址、儲存鍵和計時操作。公開清單另同步繁中說明及舊名搜尋。既有主畫面圖示可能保留原名。
- 基準 v010 b17bf27。用 node tools/offline.mjs 重建，node --test tools/verify.mjs 驗收；手機實機安裝及舊圖示改名待測。

## v012 · 媽媽陪爸爸做復健的故事（#461 延續，發布批次 #481）

- 改名已獨立編為 v011（#476），故事順延為 v012。使用者確認 Git 與 GH，依遠端 main 的 5cdb809 封存 v011，保留「極簡碼表」名稱和原有計時邏輯。下方 v011 預覽紀錄僅供追溯。
- 已重建 v012 離線檔。21 項 Node 測試通過。隔離 Edge 重測一般網頁、模擬主畫面、斷網單檔，18 種語言各測手機與平板直橫向，共 216 組。確認繁中標題和故事角色、段落可見、無橫向溢出，關閉後能計時、暫停、歸零。尚未實機驗證。正式部署與目錄結果另見共用驗收紀錄。

### 原 v011 預覽 · 這個碼錶的小故事（個別委託 #461）

- 使用者核定故事並更正人物關係。媽媽每天陪爸爸做復健並幫他計時，爸爸從運動時間看見自己的成果。問號說明在作者署名前直接顯示故事，18 語與離線單檔同步，未變動主畫面與計時邏輯。
- 以本機及遠端 main 的 b17bf27（v010）為基準，已編本機 v011。重建 offline.html，node --test tools/verify.mjs 全部 20 項通過。隔離 Edge 測一般網頁、模擬主畫面與全新斷網 file，18 語各跑 320×568、844×390、768×1024、1024×768，共 216 組。故事出現在署名前，文字與語系相符，無橫向溢出，能捲至末段。三種模式繁中關閉說明後均可開始、暫停及歸零。尚未做實機驗證。
- 已刷新本機共用清單，Local v011、Pages v010。待使用者另行確認 Git 與 GH，尚未提交、封存 v010 或發布。發布工具依遠端前版推算下一號，本輪應沿用 v011。

## v008 更新說明（R030）

- 「？」把更新與下載說明各自放在對應操作旁。另存目前版本不會更新主畫面版。區網 HTTP 無 Service Worker 時不顯示手動更新指示。保留既有更新機制，依本輪授權提交及發布，手機實測待確認。

## v005 依開啟方式更新

- 一般分頁在開啟或重載時自動查版，主畫面與獨立安裝版保留舊有 manual 快取，只有從說明按「檢查更新並安裝」才更新。browser 快取獨立，整批取得成功才換版。離線沿用可用快取，下載的 HTML 維持原版。此規則取代下方舊版兩種方式都手動更新的紀錄。
- 保留 version.js 與原專案的操作保護。舊版 Service Worker 尚未交接時，可能需要再開啟一次。實機待測 iPhone、iPad、Android 手機與平板，特別是主畫面與瀏覽器交替開啟。
- 本機驗證通過 Node 測試 16 項。Edge 手機尺寸模擬以先前 Git 版建立快取，再切換新版，確認一般分頁自動升級、模擬主畫面保留原版、手動更新後兩種模式均可離線重開。

### 先前紀錄

- 本次發布目標 v004，分支 main。已驗證 18 份安裝檔及 Edge 本機繁中預填「簡易碼錶」。Node 測試 15 項通過。 上線後核對公開目錄、正式快取與本機清單。

## 主畫面預設名稱

- 安裝名稱跟隨當前介面，包含網址指定、手動選擇與切回自動。 名稱沿用公開目錄，啟動位置不隨語言改變。
- 修改 tools/directory-names.json 或圖示後執行 node tools/offline.mjs，同步更新 home-names.js、18 份安裝檔與單檔離線版。 sw.js 快取各語系安裝檔。
- 本機共用清單已刷新。Edge 手機尺寸模擬驗證 Apple 名稱、瀏覽器解析的安裝檔、語言切換和斷網重開。另測 file:// 離線開啟。 iPhone、iPad 及 Android 的實機新增、圖示文字與啟動仍待驗證。既有圖示不保證自動改名。本次主畫面名稱更新列入 v004，沿用 https://peterkuo.github.io/webSimpleStopwatch/ 的 main 根目錄部署。

## 舊版手動更新與頂端檢查（歷史紀錄）

本次列入 [webApps](https://peterkuo.github.io/webApps/) 公開目錄，README 加入回程連結。當時首次成功快取後，僅在問號內按「檢查更新並安裝」才查版。

Edge 模擬手機、平板直橫向與安全區，測過重開、復線不換版、更新失敗保留原版，以及安裝後斷網重開。仍需在 iPhone、iPad 的 Safari 和主畫面實測頂端清晰度及工具列伸縮，Android 手機和平板 Chrome 亦待實機確認。

## 目前狀態

2026-12-19，使用者選定 bf94bfe 的高對比介面作為 v001，已確認獨立公開發布。依 webapp-kit 建立，沒有修改 webTimer。共用規則無新增偏好，本專案使用建立時的 docs/WEBAPP-RULES.md 快照。

- 使用者要黑底大字、固定 MM:SS、只有歸零與開始／暫停兩個操作，重視長者易讀、穩定和實物手感。問號整合語言、說明和下載，安裝版另有手動更新。
- 本版設計採左歸零、右開始／暫停。計時中鎖住歸零以防誤觸，暫停保留毫秒。到 99:59 停住，避免超過兩位分鐘或循環歸零。這是實作選擇，待使用者試用回饋。
- index.html 和 style.css 處理全螢幕、安全區、圓鍵與說明。app.js 以固定位置的自繪 SVG 筆畫呈現數字，讀屏文字同步。依使用者回饋移除刻度，直向另繪較高的字形，寬橫向利用頂部兩側控制項間的空間放大數字。數字用柔白粗筆畫，縮小冒號，加大 6、9 開口，強化 1 與 7、3 與 8 的差異。頂部只保留版號與問號，橫向兩鍵分置下方兩側，放大文字。歸零可用時珊瑚紅，停用時深灰紅。開始綠，暫停琥珀黃。locales.js 含英文與其餘 17 語系。
- app.js 以 Date.now() 差值計時，背景回來補算，調整系統時間可能影響讀數。支援時請求螢幕常亮。localStorage 的 webSimpleStopwatch.time.v1 保存已計毫秒和起始時間，單檔另加檔案路徑，語言用 webSimpleStopwatch.language。儲存被禁用時僅當頁有效。
- version.js 為顯示版號。sw.js 快取依註冊範圍隔離。一般分頁開啟或重載時自動查版，安裝版由問號手動更新，正在計時或保留讀數時不自動重載。本次版面預覽使用 4198，避開前兩次預覽的同版快取。download.js 提供快捷鍵，offline.html 由工具產生並隨來源提交。授權與圖示見 [RIGHTS.md](RIGHTS.md)。

## 指令與測試清單

在本專案根目錄執行，詳見 [README](../README.md)。

```sh
node tools/offline.mjs
node --test tools/verify.mjs
node tools/preview.mjs 4198
```

已登記共用 webApps.html 的「極簡碼表」，本機路徑為 webSimpleStopwatch/，GitHub Pages 設定如下。每次部署後需重新核對清單上的正式版號。共用服務啟動後從 webapp-kit 執行 `node tools/catalog.mjs --refresh`。區網 HTTP 僅用於預覽，離線快取與手動更新請用 localhost 或 HTTPS 驗收。

## 驗收

- Node.js 24.20.0 測試 14 項通過，涵蓋統計限制、網站地圖、語言網址、全部 6,000 個整秒顯示、秒分進位、暫停續計、歸零保護、上限、資料損壞、語言、下載、快取及更新。
- Windows Edge 無頭瀏覽器模擬觸控。320×568、360×800、390×844、768×1024、800×1280、412×600、1440×900、430×932、667×375、1024×1366、375×812、768×900 及各自轉向，分別套用一般與模擬安全區，共 48 組。18 語系逐一切換，無水平溢出或按鍵移位。測過手動選語、重載、自動、網址覆寫、阿拉伯文方向、開始、暫停、歸零與上限。已檢視手機與平板截圖。依瀏覽器顯示的前景與背景色，讀數對比約 19.9:1，靜止時的開始、暫停、可用歸零鍵文字分別約 12.2:1、12.7:1、7.2:1。仍待長者實際試讀與操作。
- Ctrl+S、模擬 Meta+S 和問號下載皆與建置成品逐位元組相同。將單一檔案另存到空目錄，用全新離線環境從 file:// 開啟，計時、暫停、語言、重載和歸零通過，復線後無外部請求。
- 本機測試站模擬新版本，已驗證離線重開、復線仍維持原版、手動檢查最新、計時中更新延後至重開、重開保留讀數、下載失敗保留原版、重試成功。這些測試未變更產品版號或遠端。
- 未做實機驗收。Edge 的 standalone 媒體模擬未生效，不能當作加入主畫面實測。iPhone、iPad Safari 與 Android 手機、平板 Chrome 待測瀏覽器和主畫面直橫向、頂端清晰度、工具列、安全區、觸控、鎖屏恢復、螢幕常亮、離線冷啟動及升級。另待 macOS 實體鍵盤、母語者校對。

## 發布與查核

- 公開儲存庫 [peterkuo/webSimpleStopwatch](https://github.com/peterkuo/webSimpleStopwatch)，origin 指向該庫。GitHub Pages 來源為 main 根目錄，正式入口 [webSimpleStopwatch](https://peterkuo.github.io/webSimpleStopwatch/)。已設定英文 About、Website、README。保留原版操作、字形和離線單檔。自動入口與 18 種語言共 19 個網址，由 index.html、site.js、sitemap.xml 及測試維護。
- 收到發布指示後，於乾淨 main 執行 `node tools/publish.mjs`。以 `git rev-parse HEAD`、`git ls-remote origin refs/heads/main` 比對提交，另核對 Pages 部署對應提交、正式版 version.js、介面、下載與共用清單。使用乾淨瀏覽器避免手動快取影響驗收。
- v002 的英文 About 和 README 以「長者操作零失誤」為設計目標，未宣稱實測零錯誤。使用者指定 taione.goatcounter.com，site.js 只統計本工具正式站連線瀏覽，固定 /webSimpleStopwatch/ 與 webSimpleStopwatch，不綁按鍵。不將任意查詢參數送往統計服務。URL 有額外參數或片段時略過，離線單檔不載入。查核共用後台時僅看本工具的收件狀態。
- Google Search Console 需用本工具的完整正式網址前置字元，核對擁有權後提交 sitemap.xml。尚待登入驗證，不沿用其他專案的標籤。

## v009 · 直接更名

- webSimpleStopwatch 移至 [simple-stopwatch](https://peterkuo.github.io/simple-stopwatch/)，保留 Git 歷史、舊版封存與原有偏好儲存鍵。舊圖示可能需要從新網址重新加入主畫面。後續使用新專案名稱，較早的紀錄沿用當時路徑。
