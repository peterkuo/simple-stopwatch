# webSimpleStopwatch 接手紀錄

## v011 · 極簡碼表（R041，#476）

- 依使用者指定將繁中名稱改為「極簡碼表」。以 tools/directory-names.json 同步分頁、預設安裝名稱及離線版，保留其他語系、原網址、儲存鍵和計時操作。公開清單另同步繁中說明及舊名搜尋。既有主畫面圖示可能保留原名。
- 基準 v010 b17bf27。用 node tools/offline.mjs 重建，node --test tools/verify.mjs 驗收；手機實機安裝及舊圖示改名待測。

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
