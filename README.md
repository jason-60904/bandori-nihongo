# バンドリ日本語 🎸 — BanG Dream! 日文練習站（非官方）

給零基礎、30 天衝 JLPT N4 的學習者（課表 Day 1 = 2026-11-29）。純靜態網站（HTML／CSS／原生 JS，不需建置），可以直接放 GitHub Pages。

## 功能
- **假名測驗＋五十音表**（`kana.html`）：平假名／片假名／混合；勾選要練的行（含課表 Day 1〜3 預設）、清音／濁音・半濁音／拗音；四選一或打羅馬字（平文式、訓令式都可以）；認讀（あ→a）／回想（a→あ）；10／20／30／無限題；答對數、連對、最高連對；答錯的假名記成弱點，會多出幾次，也在五十音表上用紅框標出來。另外有 **角色名字拼讀挑戰**（MyGO!!!!!、Ave Mujica、Roselia 成員名字）。
- **用歌詞學文法**（`songs.html`）：32 首歌（MyGO!!!!! 9、Ave Mujica 6、Roselia 6、Poppin'Party 4、Afterglow 2、Morfonica 2、Pastel＊Palettes 1、Hello, Happy World! 1、RAISE A SUILEN 1），每首只引 1–2 句，拆成 N5–N4 文法，標上課表 Day，附小測驗、官方 YouTube 連結和完整歌詞連結。
- **角色名羅馬拼音**（`names.html`）：9 個樂團 45 位角色，看漢字名或假名讀音，打羅馬字作答。比對寬鬆（大小寫、空格、連字號、shi/si、tsu/tu、ō/ou/oo/o、ū/uu/u、n/n'、姓名順序）。答錯記入弱點（`nameStats`），包含在同步碼裡。比對邏輯在 `js/names-match.js`（純函式，Node 也能載入）。
- **梗圖學日文**（`memes.html`）：看梗圖中文台詞選日文，或看日文選梗圖；60 句日常用語。答題時會跳答對／答錯反應梗圖（可以關掉）。
- **進度**存在瀏覽器 localStorage（首頁可以看、可以清除）。
- **設定與同步**（`settings.html`）：手動指定課表第幾天（可回到依日期自動計算）；匯出／匯入「同步碼」把進度搬到另一台裝置（JSON → deflate 壓縮 → base64url，附 QR code；匯入前會先預覽內容，確認後覆蓋本機進度）。

## 本機執行
```bash
cd bandori-nihongo
python3 -m http.server 8000
# 打開 http://localhost:8000/
```
模擬 GitHub Pages 子路徑（`/<repo>/`）：
```bash
cd ..            # bandori-nihongo 的上一層
python3 -m http.server 8000
# 打開 http://localhost:8000/bandori-nihongo/
```
全部用相對路徑，放在子路徑底下也能用。

## 測試
```bash
pip install playwright && python -m playwright install chromium
python3 tests/e2e.py http://localhost:8000/bandori-nihongo/
```
會打開每一頁，檢查沒有 console 錯誤和 404，實際作答（答對、答錯、打字），確認分數、連對、梗圖、連結、localStorage 都正常。

## 部署到 GitHub Pages
建 repo → push `main` → Settings › Pages › Source 選「Deploy from a branch」、`main` / `(root)`。根目錄已經有 `.nojekyll`。

## 檔案
```
index.html  kana.html  songs.html  names.html  memes.html  settings.html  about.html
css/style.css  css/more.css（第二批功能的樣式）
js/common.js        共用：課表日、localStorage、羅馬字⇄假名、反應梗圖
js/kana-data.js     五十音、角色名字
js/names-data.js（45 位角色）  js/names-match.js（寬鬆羅馬字比對）  js/names-quiz.js
js/songs-data-extra.js  第二批 22 首歌
js/kana.js  js/songs-data.js  js/songs.js  js/memes-data.js  js/memes.js  js/home.js
js/sync.js          同步碼匯出／匯入　js/settings.js  設定頁
js/vendor/qrcode.js  QR code 產生器（qrcode-generator v1.4.4，MIT，授權見同資料夾 LICENSE-qrcode-generator.txt）
img/memes/          精選梗圖 77 張（縮圖 WebP）
tools/build_memes.py  從本機梗圖庫重新產生梗圖子集與 memes-data.js
tests/e2e.py        無頭瀏覽器測試（既有功能）
tests/e2e_names_songs.py  無頭瀏覽器測試（第二批歌曲、角色名練習、同步碼、手機版面）
SOURCES.md          歌詞與連結的查證紀錄、圖片來源
```

## 版權
非官方粉絲學習專案，與 Bushiroad、BanG Dream! 及相關公司無關。梗圖截圖版權屬 BanG Dream! MyGO!!!!! / Ave Mujica 原作（繁中字幕：木棉花），取自 [serser322/ave-mujica-images](https://github.com/serser322/ave-mujica-images)。歌詞只引用短句作文法解說，版權屬原作者。詳見 `SOURCES.md` 與網站的「關於」頁。
