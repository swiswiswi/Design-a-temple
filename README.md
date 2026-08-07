# 設計一間廟 · 給孩子的第一堂廟宇課

館藏文物線上典藏網站，收錄木構件、彩繪與器物照片及對應的資料 PDF。

**線上版本**：https://swiswiswi.github.io/Design-a-temple/

## 結構

- `index.html` — 首頁，依展區與展櫃分組展示文物
- `artifact.html` — 單件文物詳情頁（大圖＋資料欄＋文物介紹＋內嵌 PDF）
- `data/artifacts.json` — 文物資料（40 件，由 `generate.py` 產生，請勿手改）
- `data/descriptions.json` — 文物介紹長文
- `文物資料填寫表.csv` — ★ 資料來源，要改內容改這裡 ★
- `generate.py` — 讀 CSV + descriptions 產生 `artifacts.json`
- `更新網站.command` — 雙擊即可套用 CSV 變更（不需懂程式）
- `操作手冊.html` / `使用說明.md` — 給維護者的說明文件
- `images/` — 文物照片（網頁用，長邊 2000px）
- `pdfs/` — 文物資料 PDF
- `css/`、`js/` — 樣式與程式

## 如何更新內容

1. 編輯 `文物資料填寫表.csv`
2. 雙擊 `更新網站.command`
3. commit 並 push，GitHub Pages 會自動重新發布

## 備註

網頁圖片為長邊 2000px 壓縮版，原始 6240×4160 相機檔未收錄於此 repo。
