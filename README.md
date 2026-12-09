# 班級公告網站模板與管理資源

師大附中 1640 班的網站與 Android App 共用一份公告試算表。公告內容在第一張工作表「公告」，網站與 App 的顯示文字在第二張工作表「介面文字」。編輯儲存格後重新整理即可看到更新。[開啟班級公告試算表](https://docs.google.com/spreadsheets/d/1J67tkNsmwB5NOOQj5gFRi07G8vwFA45nr6pKpaw7e-g/edit)

試算表存放在 `shareuser.se7510:公開資料夾/hsnu-1640/`，知道連結的訪客可檢視。有編輯權限的人可直接新增、修改或刪除公告列。網站與 App 匿名讀取兩張工作表的 CSV。請將「公告」保留在第一個分頁，並保留「介面文字」的分頁名稱。

## 公告試算表

第一列保留欄名 `類別、日期、科目、範圍、內容、名稱、網址、圖片、提示`。每筆資料一列，未使用的欄位留白，日期以純文字輸入，例如 `2026-12-10`。

| 類別 | 填寫欄位 |
| --- | --- |
| 小考 | 日期、科目、範圍 |
| 作業 | 日期、內容，可在「網址」放相關連結 |
| 事項 | 日期、內容，可在「網址」放相關連結 |
| 連結 | 名稱、網址，可加圖片與提示。圖片可填 `qr/points.png` 或完整 HTTPS 網址 |
| 行事曆 | 網址填入 Google 行事曆的嵌入網址，清空可隱藏行事曆 |

### 介面文字

「介面文字」使用「鍵」與「文字」兩欄。修改「文字」欄可更新頁面標題、副標題、頁尾、區塊名稱、主題按鈕、星期、狀態訊息及圖片替代文字。每個鍵保留一列。若希望隱藏某段文字，可保留鍵並清空對應的文字。含 `{label}`、`{time}` 或 `{error}` 等變數的訊息可調整語序，顯示時會代入對應的名稱、時間或錯誤原因。

舊試算表可新增「介面文字」分頁，將 [介面文字 CSV 範本](src-tauri/interface-text.csv) 匯入這個分頁。尚未新增分頁時會沿用範本文字。首次讀取期間與首次連線失敗時，也會使用本機範本顯示操作提示。

### 訂閱多個佈告欄

點選標題旁的「訂閱選項」，貼上公開 Google 試算表的共用連結或 ID，可選填容易辨識的名稱，再按「訂閱並顯示」。試算表的第一個分頁需符合上方公告欄位格式。「如何訂閱公開佈告欄？」內有分享權限和取得 ID 的說明。[Google 共用設定](https://support.google.com/drive/answer/2494822?hl=zh-Hant) · [試算表 ID 說明](https://developers.google.com/workspace/sheets/api/guides/concepts?hl=zh-tw)

「目前顯示」切換這次查看的佈告欄，「預設顯示」指定下次開啟的佈告欄。訂閱清單和預設選擇儲存在目前的瀏覽器或 App。取消訂閱預設項目後，清單中的第一項會成為預設；清單可以全部清空，之後可按「填入本站試算表」重新訂閱原本的佈告欄。

App 開啟、回到前景、恢復連線或手動重新整理時，會逐份更新所有訂閱的快取。離線時仍可切換已快取的佈告欄。網站則在切換時讀取目前選擇的試算表。其他佈告欄如要顯示 QR 圖片，請在試算表填入完整圖片網址；`qr/` 相對路徑使用本站素材，適用於「hsnu-1640」佈告欄。

## 功能（Features）

- 依日期顯示小考、作業與事項；作業及事項可附相關連結。  
- 頁首顯示最近一筆未過期的重要事項。  
- 提供常用連結、選用 QR 圖片與嵌入式行事曆。  
- 網站與 App 重新整理時從 Google 試算表取得公告及介面文字。App 離線時可查看上次成功取得的內容與時間。
- 本機草稿支援命令列與互動式編輯，可匯出 CSV。
- 提供三種過期資料處理模式，以及備份後初始化功能。  
- 提供深色模式，標題列右側可切換，並記住使用者的主題偏好。  

## 技術組成（Tech Stack）

| 用途 | 技術 |
| --- | --- |
| 網頁 | HTML、CSS、原生 JavaScript |
| 公告來源 | 公開 Google 試算表，透過 UTF-8 CSV 讀取 |
| 管理工具 | Python 3.9 以上，僅使用標準函式庫 |
| 前端邏輯測試 | Node.js 18 以上；不影響網站或管理工具執行 |
| 網站託管 | GitHub Pages 或其他靜態網站服務 |

## 開始使用（Installation）

準備 Git 與 Python 3.9 以上。管理工具僅使用 Python 標準函式庫，不需要安裝額外 Python 套件。  

### 其他班級使用模板

1. 複製本專案，並在自己的 Google 雲端硬碟建立公告試算表。可複製上方試算表後替換內容，保留第一張工作表的欄名。
2. 將自己的試算表設為「知道連結的任何人」可檢視。複製網址中 `/d/` 到 `/edit` 之間的檔案 ID。
3. 執行 `python3 manager.py project set --sheet-id 你的試算表ID`，再用下方精靈修改 App 名稱及 QR 圖片來源，並在「介面文字」分頁修改頁面標題與聯絡資訊。

### 修改班級識別與素材

`project.json` 保存網站與 App 共用的試算表 ID、班級識別與素材位置，可透過精靈或指令一次套用。

```bash
python3 manager.py project show
python3 manager.py project wizard
python3 manager.py project set --app-name "我的班級" --title "班級公告" --subtitle "我的學校 123 班" --footer "聯絡：class@example.com" --app-id org.example.class123 --sync-url https://raw.githubusercontent.com/YOUR_NAME/YOUR_REPO/main/ --website-sync-url ./
python3 manager.py project apply
```

`show` 查看設定；`wizard` 逐項輸入，Enter 保留、`back` 取消；`set` 更新指定欄位並立即套用；手動編輯 `project.json` 後使用 `apply`。這些子指令不讀寫 `config.json`，也不會執行公告清理；一般互動選單第 10 項也提供同一精靈，但進入一般選單時仍依既有規則套用公告清理。  

`--sheet-id` 指定網站與 App 共用的公告試算表。`--sync-url` 指定相對 QR 圖片的 HTTPS 基底目錄，須以 `/` 結尾。網站與 App 預設一起套用，另加 `--website-sync-url ./` 可讓網站讀取同目錄的圖片。

| 欄位 | 同步位置 |
| --- | --- |
| `appName` | Tauri productName、視窗名稱、Android launcher 名稱 |
| `pageTitle`、`subtitle`、`footer` | 本機介面文字 CSV 範本的標題、副標題及頁尾。線上文字請編輯試算表 |
| `sheetId` | 網站及 App 的 Google 試算表 ID |
| `syncUrl` | App 相對 QR 圖片來源 |
| `websiteSyncUrl` | 網站相對 QR 圖片來源；`./` 表示同目錄 |
| `appIdentifier` | Tauri identifier、Android applicationId／namespace／MainActivity 套件與路徑 |

App 識別碼使用至少三段的小寫 Java 套件名稱，不可使用保留字。更換識別碼會成為另一個 App；保留 Rust crate 名稱可繼續沿用建置設定。舊套件下的 `generated` 程式碼會備份至 Android `.tauri/customization-backups/`，再遷移到新套件並更新套件名稱，避免殘留程式碼影響重建。設定套用前會先檢查全部目標，寫入失敗時嘗試復原；不會重設公告或重新初始化 Android 專案。請將設定與產生的檔案一起提交。App 變更需重建 APK；網站變更需重新部署靜態檔案。  

首次使用也請調整以下素材與內容：  

| 位置 | 要修改的內容 |
| --- | --- |
| `icon.jpg` | 更換 App 圖示來源，再用 Tauri CLI 產生原生圖示 |
| `qr/` | 更換或移除不屬於自己班級的 QR 圖片 |
| 試算表的「連結」與「行事曆」列 | 填入自己的網址、圖片路徑與行事曆嵌入網址 |

需要調整外觀時，可編輯兩份 HTML 中的 CSS；保留 `project-settings` 來源設定標記與 `data-text` 文字鍵。

## 本機預覽（Run Locally）

在自己的專案目錄執行：  

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

- 1：啟動本機預覽伺服器；以 Ctrl+C 停止。  

瀏覽器開啟 [本機預覽](http://localhost:8000)，確認公告、班級名稱、聯絡資訊、連結及行事曆都符合自己的需求。請透過 HTTP 預覽，不要直接以檔案方式開啟 `index.html`。  

## 設定說明（Documentation）

| 檔案或資料夾 | 用途 |
| --- | --- |
| `index.html` | 公告頁面、樣式及資料載入邏輯 |
| `src-tauri/sheet.js` | 網站及 App 共用的試算表讀取程式 |
| `src-tauri/board.js` | 共用的公告及文字顯示邏輯 |
| `src-tauri/subscriptions.js`、`src-tauri/subscriptions.css` | 訂閱選項、目前與預設佈告欄及各表更新 |
| `src-tauri/interface-text.csv` | 新分頁匯入範本與首次載入用文字 |
| `config.json` | 搬移時的本機草稿，供管理工具離線編輯及匯出 |
| `manager.py` | 命令列與互動式管理工具 |
| `qr/` | 常用連結使用的 QR 圖片 |
| `tests/` | Python 與前端邏輯測試 |

`config.json` 包含以下設定；建議透過管理工具維護，避免手動輸入格式錯誤。  

| 設定鍵 | 欄位或內容 |
| --- | --- |
| `exams` | 小考陣列：`date`、`subject`、`range` |
| `homework` | 作業陣列：`date`、`item`、`link` |
| `matters` | 事項陣列：`date`、`item`、`link` |
| `links` | 常用連結陣列：`label`、`url`、`image`、`hint` |
| `calendar` | 行事曆物件：`url` |
| `cleanupPolicy` | `never`、`beforeToday` 或 `throughToday` |

儲存日期使用 `yyyy-mm-dd`。網址須為完整 HTTP／HTTPS 網址；選用欄位無內容時儲存為空字串。  

## 離線管理本機草稿

以下公告管理指令作用於本機 JSON。若要把草稿帶到試算表，執行 `python3 manager.py export-csv > board.csv`，再將所需的列匯入或貼到「公告」工作表。匯出會保留過期列。試算表上的編輯獨立於本機草稿，整表替換前請核對線上的最新內容。

### 互動模式

```bash
python3 manager.py
```

- 1：開啟主選單，可管理小考、作業、事項、常用連結、行事曆、自動清理設定及初始化。  

新增、修改、刪除會先保留在記憶體；選「儲存並離開」才寫入。修改欄位按 Enter 保留原值，輸入 `-` 清空選用欄位。必填欄位不允許清空。日期接受 `yyyy-mm-dd`、`yyyy/mm/dd`、`mm/dd` 或 `dd`；省略年、月時以執行電腦的當日年月補齊。  

輸入 `back` 或 `/back` 會取消當次操作；欄位尚未全部驗證成功前不會套用部分修改。Ctrl+C 或輸入結束會離開並放棄尚未儲存的互動修改。  

**例外：啟動時的自動清理與日期排序，以及已確認的初始化會立即寫入；之後選「不儲存離開」或中斷不會還原這兩類操作。** 初始化前未儲存的互動修改會被放棄；備份保存的是磁碟上原有的設定。  

互動輸入支援 BS／DEL 兩種 Backspace 鍵碼。Python 若未提供 Readline，退格顯示能力取決於終端機。  

### 命令列操作

以下日期、內容及網址為操作範例，請換成自己班級的資料。指令會實際修改設定，依需求選擇執行即可。引數模式的成功修改會立即儲存。編號從 1 開始，依設定檔順序排列；小考、作業與事項一律依日期排序（同日保留原先後），新增、修改日期、刪除或自動清理後編號可能改變，請先重新列出。  

### 小考

```bash
python3 manager.py exams list
python3 manager.py exams add --date 2026-12-01 --subject "英文" --range "第五課"
python3 manager.py exams edit 1 --range "第五課與習作"
python3 manager.py exams delete 1
```

- 1：列出小考及管理編號。  
- 2：新增小考。  
- 3：修改第 1 筆範圍，其餘欄位保留。  
- 4：刪除第 1 筆。  

### 作業與事項

```bash
python3 manager.py homework list
python3 manager.py homework add --date 2026-12-02 --item "國文作文" --link "https://example.com/homework"
python3 manager.py homework edit 1 --date 2026-12-03 --link ""
python3 manager.py homework delete 1
python3 manager.py matters list
python3 manager.py matters add --date 2026-12-04 --item "繳交回條"
```

- 1：列出作業。  
- 2：新增含連結的作業；`--link` 可省略。  
- 3：修改日期並清空連結。  
- 4：刪除第 1 筆作業。  
- 5：列出事項。  
- 6：新增事項；修改、刪除語法與作業相同，將 `homework` 改為 `matters`。  

### 常用連結

```bash
python3 manager.py links list
python3 manager.py links add --label "學校首頁" --url "https://example.com/" --hint "開啟學校網站"
python3 manager.py links edit 1 --label "積分查詢" --image "qr/points.png"
python3 manager.py links delete 1
```

- 1：列出常用連結。  
- 2：新增連結；圖片與提示文字可省略。  
- 3：修改名稱與圖片路徑。  
- 4：刪除第 1 筆連結設定。  

圖片接受 `qr/檔名` 的相對路徑（檔名限英數字、底線、連字號及句點）或完整 HTTP／HTTPS 網址。程式管理圖片路徑，不產生 QR code；若變更目標網址，請同步更新 QR 圖片，或以 `--image ""` 移除圖片。  

### 行事曆

```bash
python3 manager.py calendar show
python3 manager.py calendar set "https://calendar.google.com/calendar/embed?src=YOUR_CALENDAR_ID&ctz=Asia%2FTaipei"
python3 manager.py calendar clear
```

- 1：顯示目前行事曆嵌入網址。  
- 2：設定網址；將 `YOUR_CALENDAR_ID` 換成實際行事曆 ID，或直接使用原行事曆的完整嵌入網址。整段網址需加引號。  
- 3：清空行事曆設定。  

此功能管理頁面上的嵌入網址，不會新增或刪除 Google 行事曆內的活動。行事曆本身須允許目標訪客查看；外部網站也可能禁止 iframe 嵌入。  

## 自動清理設定

設定存於 `config.json` 的 `cleanupPolicy`。  

| 設定值 | 選項 | 啟動時刪除條件 |
| --- | --- | --- |
| `never` | 不自動刪除（預設） | 不刪除 |
| `beforeToday` | 自動刪除（不含當日） | 日期早於今天 |
| `throughToday` | 自動刪除（包含當日） | 日期早於或等於今天 |

```bash
python3 manager.py cleanup show
python3 manager.py cleanup set never
python3 manager.py cleanup set beforeToday
python3 manager.py cleanup set throughToday
```

- 1：查看目前模式。  
- 2：設定不自動刪除。  
- 3：設定自動刪除但保留今天。  
- 4：設定自動刪除且包含今天。  

以上三個 `set` 指令是互斥選項，選一個即可。新的模式儲存後在**下次啟動**生效。互動模式透過主選單第 9 項選擇，仍需選「儲存並離開」。  

每次正常啟動，包括列出資料、查看清理模式或變更模式，都會先按磁碟上既有模式清理小考、作業、事項，再依日期排序；有任何變動即立即存檔。`export-csv`、`--help`、引數解析錯誤及 `init` 不會先執行自動清理。執行「改成不自動刪除」的指令時，這一次仍會先按舊模式清理；若要保留現有資料，請先在程式外備份 `config.json`，或在啟動前直接把檔案中的模式改成 `never`。

「今天」採執行電腦的本機日期；Termux、Ubuntu 或 WSL2 請確認時區設定符合預期。自動清理只在管理程式啟動時執行，靜態網頁不會修改設定檔。常用連結及行事曆不會被清理；自動清理不另行建立備份。  

若要單次清除今天以前的某類資料，不變更自動模式：  

```bash
python3 manager.py exams prune
python3 manager.py homework prune
python3 manager.py matters prune
```

- 1：清除過期小考。  
- 2：清除過期作業。  
- 3：清除過期事項。  

這三個指令本身都保留當日；但若啟動模式已是 `throughToday`，當日資料會在執行指令前就被自動清除。  

網頁顯示規則：小考保留過期資料並淡化，作業與事項只顯示今天及未來；公告列顯示最近一筆未過期事項。網頁日期依訪客裝置本機日期計算。  

## 初始化與復原

```bash
python3 manager.py init --yes
```

- 1：備份現有設定後立即清空五類內容，並重設清理模式為 `never`；省略 `--yes` 會拒絕執行。  

備份名稱類似 `config.json.20261116-153000-123456.bak`，位於設定檔同一資料夾。初始化不刪除 HTML、程式、QR 圖片或備份檔，也不會填入範例資料。若設定檔不存在，則直接建立空設定；若設定檔損毀，也能先備份再初始化。  

復原時請把實際備份檔名代入：  

```bash
cp config.json.20261116-153000-123456.bak config.json
```

- 1：恢復備份設定；若備份中啟用了自動清理，下一次啟動仍會按該模式清理，必要時先將 `cleanupPolicy` 改成 `never`。  

## 執行測試（Running Tests）

在專案根目錄執行：  

```bash
python3 -m unittest discover -s tests -v
node tests/test_frontend.cjs
node tests/test_subscriptions.cjs
node tests/test_theme.cjs
```

- 1：執行 Python 測試，涵蓋資料操作、行事曆、輸入驗證、互動取消、初始化備份與自動清理；測試使用暫存設定，不會修改正式資料。  
- 2：執行前端邏輯測試，涵蓋區塊順序、資料渲染、連結、文字跳脫、空資料及載入錯誤；需要 Node.js 18 以上。  

- 3：驗證多訂閱、新增及取消、目前及預設顯示與各表離線快取。

- 4：驗證主題初始選擇、切換、偏好儲存、系統變更與儲存受限時的操作。

前端測試使用固定資料及 DOM 替身，不會讀寫正式公告；不包含實際瀏覽器排版、QR 圖片內容或外部行事曆的可用性檢查。這些項目請透過本機預覽確認。  

## Android App

`src-tauri/` 提供 Tauri 2 Android App，前端內建 HTML、共用 JavaScript 與介面文字 CSV 範本。公告從共用試算表載入，相對 QR 圖片預設從 GitHub 的 `qr/` 目錄載入。來源設定可透過 `manager.py project` 修改。

App 在開啟、回到前景、網路恢復或按下重新整理時更新。每次成功讀取並驗證兩張工作表後，會依試算表 ID 將整份 CSV 與取得時間存在裝置上。重開會先顯示快取；讀取失敗或超過 15 秒時，保留上次資料並顯示取得時間。首次使用且無快取時，會顯示重試提示。QR 圖片與外嵌行事曆仍需網路。外部連結交由 Opener 開啟，行事曆另提供瀏覽器入口。網站與 App 各自維護 HTML，介面修改後需要重建 APK。App 與 Android launcher 圖示由根目錄 `icon.jpg` 產生，保留原圖比例並補齊為正方形；Android launcher 使用高解析度 WebP，Tauri 內嵌視窗圖示縮至 64×64，避免多帶一份大型 RGBA 點陣資料。重新產生 PNG 圖示後，可安裝 libwebp 並執行 `sh scripts/optimize-android-icons.sh`，同時完成品質 85 的 WebP 轉換與視窗圖示縮小。

### 建置精簡 ARM64-v8a APK

發布下載只提供 ARM64-v8a。使用 release 模式，Rust 啟用 `opt-level = "z"`、LTO、單一 codegen unit、panic abort 及移除符號；Tauri 移除未授權的原生命令，Android 啟用 R8、資源縮減與原生程式庫壓縮，套件原生語系保留預設、英文與繁體中文。若客製化其他語言，可調整 Android `localeFilters`；網頁文字不受這個設定影響。前端仍只內建一個 HTML，沒有打包 WebView 引擎。設定依據：Tauri. (n.d.). [App size](https://v2.tauri.app/concept/size/). Android Developers. (n.d.). [Reduce your app size](https://developer.android.com/topic/performance/reduce-apk-size).  

```bash
cargo tauri android build --apk --target aarch64 --split-per-abi
```

原生專案與工具鏈設定同下方 debug 建置說明。此命令產生 `src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release-unsigned.apk`，簽署後即可安裝。GitHub Release 自 v0.1.2 起使用此 App 的專用簽章。已安裝 v0.1.0 或 v0.1.1 的使用者須先解除安裝舊版，再安裝新版。[下載最新版 APK](https://github.com/HaveLightII/hsnu-1640/releases/latest)

後續發布請沿用 v0.1.2 的簽章金鑰，以便使用者直接更新。將 `SIGNING_KEYSTORE` 設為該金鑰庫的路徑，再使用 Android SDK Build Tools 的 `apksigner` 簽署並驗證。

```bash
apksigner sign --ks "$SIGNING_KEYSTORE" --ks-key-alias hsnu1640 --out HSNU-1640-arm64-v8a.apk src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release-unsigned.apk
apksigner verify --verbose --print-certs HSNU-1640-arm64-v8a.apk
```

正式發佈到商店時，需另行管理此 App 的正式簽章；不要將正式金鑰、密碼或 keystore 設定提交到 Git。  

### 建置 debug APK

沿用既有 JDK 17、Android SDK 與單一版本 NDK，設定 `JAVA_HOME`、`ANDROID_HOME`、`NDK_HOME`。目前原生專案使用 Android SDK 37、Gradle 9.6.1、Android Gradle Plugin 9.3.1；最低 Android API 為 24。Cargo CLI 須在 PATH 中，讓 Gradle 能呼叫 `cargo tauri`。  

```bash
cargo install tauri-cli --version 2.12.1 --locked
rustup target add aarch64-linux-android
cargo tauri android build --debug --apk --target aarch64
```

Android 原生專案已納入 `src-tauri/gen/android/`，不需再次初始化。ARM64 debug APK 位於 `src-tauri/gen/android/app/build/outputs/apk/universal/debug/app-universal-debug.apk`，使用 Android debug 簽章，供測試安裝。不要將 debug APK 作為正式上架版本，也不要提交簽章金鑰或本機 SDK 設定。  

```bash
node tests/test_tauri.cjs
node tests/test_theme.cjs src-tauri/index.html
adb install -r src-tauri/gen/android/app/build/outputs/apk/universal/debug/app-universal-debug.apk
```

安裝前先確認裝置；若已有相同識別碼但不同簽章的 App，保留原 App 並處理簽章來源，避免直接移除造成資料損失。改供其他班級使用時，以 `manager.py project wizard` 調整來源與 App 識別碼，在「介面文字」分頁更新班級文字，再重建 APK。

設定與命令參考：Tauri. (n.d.). [Configuration](https://v2.tauri.app/reference/config/). Tauri. (n.d.). [Command line interface](https://tauri.app/reference/cli/).  

## 發佈自己的網站（Deployment）

此專案不需要建置程序，可由靜態網站服務提供 `index.html`、`src-tauri/sheet.js`、`src-tauri/board.js`、`src-tauri/subscriptions.js`、`src-tauri/subscriptions.css`、`src-tauri/interface-text.csv` 與 `qr/`。請將客製化結果放在自己的儲存庫，並依所選服務設定網站發佈來源。

### 設定自己的遠端儲存庫

clone 後的 `origin` 仍指向來源專案。請先在自己的 GitHub 帳號建立空白儲存庫，再將下列 `YOUR_ACCOUNT` 與 `YOUR_REPOSITORY` 換成自己的帳號及儲存庫名稱：  

```bash
git remote set-url origin https://github.com/YOUR_ACCOUNT/YOUR_REPOSITORY.git
git remote -v
git add index.html src-tauri/sheet.js src-tauri/board.js src-tauri/subscriptions.js src-tauri/subscriptions.css src-tauri/interface-text.csv qr/ project.json src-tauri/index.html
git commit -m "設定班級公告網站"
git push -u origin HEAD
```

- 1：將推送目的地改為自己的儲存庫。  
- 2：確認遠端網址已指向自己的帳號與專案。  
- 3：加入已客製化的頁面、設定及 QR 圖片變更。  
- 4：建立提交；Git 需已設定提交者姓名與電子郵件。  
- 5：將目前分支推送至自己的遠端儲存庫，並設定追蹤關係；需要該儲存庫的寫入權限。  

若使用 GitHub Pages，請在自己的儲存庫啟用 Pages，選擇實際推送的分支與包含 `index.html` 的根目錄作為發佈來源。發佈完成後，以服務提供的網址檢查網站。  

### 日常內容更新

在公告試算表編輯後，重新整理網站或按 App 的「重新整理」即可取得更新。更換相對 QR 圖片時，將圖片發布到該平台設定的圖片目錄。若更換整份試算表，請套用新的 `sheetId`、部署網站並重建 App。

## 常見問題（FAQ）

### 如何切換深色模式？

點選標題列右側的「深色模式」按鈕。首次開啟時依裝置的深淺色偏好顯示；手動切換後，會在目前瀏覽器記住選擇。若瀏覽器不允許儲存，仍可切換，但重新載入後不保留選擇。主題偏好不會修改 `config.json`。  

QR 圖片保留原色，Google 行事曆等外部嵌入內容不受本站主題控制。  


### 為什麼 clone 後仍看到師大附中 1640 班的內容？

來源專案的 `main` 分支正在用於該班公告。請先複製公開試算表、填入自己的公告，再執行 `python3 manager.py project wizard`，修改來源及識別碼，再編輯「介面文字」分頁並更換 QR 圖片與連結。初始化公告不會重設 `project.json`。


### 如何查看完整指令或指定其他設定檔？

```bash
python3 manager.py --help
python3 manager.py homework add --help
python3 manager.py --config ./test-config.json cleanup show
```

- 1：查看所有子指令。  
- 2：查看新增作業的可用引數。  
- 3：使用另一份已存在且格式有效的設定檔；`--config` 必須放在子指令之前。  

預設設定檔位於 `manager.py` 所在資料夾，不受目前工作目錄影響。  

### 為什麼網站顯示讀取設定失敗？

以無痕視窗開啟試算表確認可檢視，並檢查第一張工作表的欄名、類別與日期。也請核對「介面文字」分頁的欄名與文字鍵，以及網站是否已部署共用 JavaScript 與 CSV 範本。

### 為什麼已修改公告，網站卻沒有更新？

確認改到 `project.json` 的 `sheetId` 所指向的「公告」或「介面文字」工作表，待 Google 儲存後重新整理。

### 為什麼選擇不儲存離開，資料仍然減少？

啟動時的自動清理會立即寫入磁碟。「不儲存離開」僅放棄尚未儲存的互動修改，不會還原自動清理或已確認的初始化。  

### 清空行事曆會刪除 Google 行事曆活動嗎？

不會。程式只管理網站的行事曆嵌入網址，不操作 Google 行事曆活動。  

## 聯絡與回饋（Feedback / Support）

模板或管理工具的問題，可透過[來源專案](https://github.com/havelightii/hsnu-1640)回報，並附上操作步驟、錯誤訊息及使用環境。  

各班公告的內容問題，請聯絡該網站的維護者；公告仍以所屬學校的正式公告為準。架站時請將頁尾聯絡資訊換成自己的聯絡方式。  
