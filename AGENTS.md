# simple-stopwatch 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 先查 README.md、docs/HANDOFF.md、docs/RIGHTS.md 和 Git 工作區。保留既有修改。新偏好依共用流程維護，不在多個專案重複改寫。
- 修改後執行 `node tools/offline.mjs`、`node --test tools/verify.mjs` 及產品測試，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。按階段本機存檔。
- 收到明確「存檔並發布」才依共用流程發布。確認該 App 的 GitHub 目的地、隱私、授權與 Pages 設定，乾淨的 main 使用 `node tools/publish.mjs`，不可跳過版本更新。另行等待 Pages 部署並核對線上版號及離線檔。

## 本專案特有需求

- 黑底、高對比、大字、固定兩位分與兩位秒，數字下方不放刻度。直橫向都盡量放大讀數，維持歸零在左、開始／暫停在右。橫向按鍵靠近左右下角。歸零可用時才亮紅，停用時深灰紅。開始綠、暫停黃，圖示與文字同步切換。使用者要的是易讀、低負擔、有實體按鍵感的簡單碼表。語言、安裝與下載集中在問號裡。
- 目前設計在計時時禁用歸零，暫停後可續計或歸零，到 99:59 停住。變動時驗收背景恢復、數字進位、按鍵位置及匿名離線檔。
- 本專案獨立於 webTimer 和 webStopwatch。已確認公開儲存庫 [peterkuo/simple-stopwatch](https://github.com/peterkuo/simple-stopwatch)，以 main 根目錄發布至 [GitHub Pages](https://peterkuo.github.io/simple-stopwatch/)。不得沿用其他 App 的發布目的地或追蹤設定。


維護「雙鍵碼錶」前、送驗與交付前，先讀 [知識庫第一層](docs/KNOWLEDGE.md) 的 `keep-simple-stopwatch` 及原決議。依 [驗收索引](tools/test-profile.json) 與前版獨立封存比對。缺件、衝突或改變真人取捨時，暫停相關自動改寫及放行，保留原始證據。 執行 `node --test tests/constitution.test.mjs`。指紋異動須核對前一份獨立封存與取代授權，不得為使測試通過而重建。
