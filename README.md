# Sheet Bulletin 公開佈告欄

用一份 Google 試算表發布活動、待辦、重要事項、常用連結與行事曆。社區、社團、團隊或班級都可以建立自己的佈告欄。發布者編輯試算表，讀者重新整理網站或 Android App 就能看到更新。

- **網站**　第一次造訪本專案的 Cloudflare Pages 會顯示師大附中 1640 班。之後可以訂閱其他佈告欄，並選擇每次開啟時要看的那一個。[開啟 1640 班佈告欄](https://sheet-bulletin.pages.dev/)
- **Android App**　這份原始碼建置的 App 首次啟動時，訂閱清單是空的。打開「訂閱選項」，貼上發布者提供的公開試算表網址或 ID，按「訂閱並顯示」。第一個訂閱會成為預設，成功載入後也能離線查看。[已發布的 APK](https://github.com/HaveLightII/sheet-bulletin/releases/latest)

## 在 App 訂閱師大附中 1640 班公告

1. 開啟 App 的「訂閱選項」。
2. 將下方網址貼到「Google 試算表網址或 ID」。顯示名稱可填「師大附中 1640 班」。
3. 按「訂閱並顯示」。若已有其他訂閱，可在「預設顯示」選擇下次開啟時要看的佈告欄。

```text
https://docs.google.com/spreadsheets/d/1J67tkNsmwB5NOOQj5gFRi07G8vwFA45nr6pKpaw7e-g/edit
```

安裝 v0.3.0 前請確認舊版版本。GitHub 發布的 v0.1.0、v0.1.1 可直接更新。v0.1.2、v0.2.0 使用另一把簽章金鑰，請先記下各訂閱的試算表網址或 ID，再解除安裝舊版、安裝新版並重新訂閱。解除安裝會清除本機訂閱、偏好和離線快取。

## 建立自己的佈告欄

1. 建立 Google 試算表，將公告放在第一個分頁。可下載 [公告 CSV 範本](board-template.csv)，用 Google 試算表的「檔案 → 匯入」載入，再把範例改成自己的日期與公告。
2. 若要設定名稱與區塊標題，新增名為「介面文字」的分頁，匯入 [介面文字 CSV 範本](src-tauri/interface-text.csv)。例如將 `pageTitle` 的文字改為「青禾社區佈告欄」。只有公告分頁也能使用，介面會採用內建文字。
3. 點選「共用」，將「一般存取權」設為「知道連結的任何人」並選「檢視者」。將共用連結交給讀者，他們就能在網站或 App 訂閱。日後只需在同一份試算表更新內容。[Google 共用設定](https://support.google.com/drive/answer/2494822?hl=zh-Hant)

### 公告分頁格式

第一列保留 `類別、日期、主題、說明、內容、名稱、網址、圖片、提示` 九個欄名。每筆公告一列，未使用的欄位留白。日期用純文字 `yyyy-mm-dd`，例如 `2027-01-16`。

| 類別 | 填寫欄位 | 顯示方式 |
| --- | --- | --- |
| 活動 | 日期、主題、說明 | 依日期排序，標記最近一場，已過期的活動淡化顯示 |
| 待辦 | 日期、內容，可加網址 | 顯示今天及未來要完成的事 |
| 事項 | 日期、內容，可加網址 | 顯示今天及未來的公告，最近一筆也會出現在頁首 |
| 連結 | 名稱、網址，選填圖片與提示 | 顯示常用資源，可附 QR 圖片 |
| 行事曆 | 網址 | 顯示 Google 行事曆嵌入頁。留白時顯示尚未設定 |

舊班級試算表可繼續使用「小考、作業」類別和「科目、範圍」欄名，分別對應「活動、待辦」和「主題、說明」。每個欄位選一種欄名。若仍有讀者使用舊版 App，請沿用班級格式。畫面上的區塊名稱由各表的「介面文字」決定。

### 自訂文字與圖片

「介面文字」分頁有「鍵」與「文字」兩欄。保留範本的鍵，每個鍵一列，修改對應文字即可。除了標題、副標題和頁尾，也能修改區塊名稱、主題按鈕、星期、狀態訊息與圖片替代文字。可清空文字，或調整含 `{label}`、`{time}`、`{error}` 等變數的訊息。首次讀取期間與首次連線失敗時使用本機範本。

多個佈告欄共用同一個閱讀介面，請在試算表的「圖片」欄填入公開的完整 HTTPS 圖片網址。本專案網站預設的佈告欄另支援 `qr/points.png` 這類相對路徑，網站和 App 分別使用 `project.json` 指定的素材目錄。程式會顯示圖片，QR code 由發布者製作。更換連結目標時也請更新 QR 圖片。

## 閱讀與訂閱

- 「目前顯示」可立即切換佈告欄。「預設顯示」指定下次開啟的佈告欄。訂閱及主題偏好儲存在各自的瀏覽器或 App。
- 取消訂閱預設項目後，清單中的第一項會成為預設。清單可以全部清空。網站的「填入本站試算表」可填回網站預設來源。App 可隨時用試算表連結重新訂閱。
- 網站在開啟或切換時讀取所選的試算表。App 在開啟、回到前景、恢復連線或按「重新整理」時更新所有訂閱。每份表的公告、介面文字及成功取得時間分開快取，離線也能切換。
- App 更新逾時（15 秒）或失敗時會顯示上次資料與時間。若該表還沒有快取，畫面會提示重試。QR 圖片與嵌入的行事曆仍需連網，行事曆另提供在瀏覽器開啟的入口。
- 頁首的主題按鈕可切換深淺色。首次開啟依裝置偏好顯示。手動切換後，瀏覽器或 App 會記住選擇。

## 架設自己的網站

只要分享試算表就可以讓別人訂閱。若希望讀者一開啟網址就看到你的公告，可複製本專案，將自己網站的預設來源指向該試算表。

1. 複製此儲存庫。從試算表網址的 `/d/` 和 `/edit` 之間複製檔案 ID。
2. 在專案根目錄執行下列指令設定來源，並以瀏覽器預覽。將 `YOUR_SHEET_ID` 換成剛複製的 ID。網站使用原生 HTML、CSS 和 JavaScript，管理工具使用 Python 3.9 以上的標準函式庫。

   ```bash
   python3 manager.py project set --sheet-id YOUR_SHEET_ID
   python3 -m http.server 8000 --bind 127.0.0.1
   ```

3. 開啟 [本機預覽](http://localhost:8000)，確認標題、公告、連結、圖片與行事曆。按 Ctrl+C 停止預覽。
4. 本站採用 **Cloudflare Pages 直接上傳**。自架時，在 Cloudflare 控制台的 **Workers & Pages** 建立 **Pages → Direct Upload** 專案，並將 `wrangler.jsonc` 的 `name` 換成自己的專案名稱。使用現有專案的人可直接進行下一步。[Cloudflare 直接上傳說明](https://developers.cloudflare.com/pages/get-started/direct-upload/)
5. 安裝 Node.js 與 npm，在專案根目錄執行下列指令。第一次使用 Wrangler 時需授權登入 Cloudflare 帳號。

   ```bash
   npx wrangler@4 login
   sh scripts/build-pages.sh
   npx wrangler@4 pages deploy dist --branch main
   ```

`scripts/build-pages.sh` 會重建 `dist/`，放入網站 HTML、共用 JavaScript、樣式、介面文字及 QR 圖片。可執行 `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist` 預覽待發布檔案。修改網站程式後重新執行建置與上傳兩個指令。GitHub 保存原始碼，正式網站由 Cloudflare Pages 提供。日常編輯試算表後，讀者重新整理即可看到公告。

### 專案設定

`project.json` 可用 `project show` 查看、`project wizard` 互動修改，或以 `project set` 更新個別欄位。手動編輯後執行 `project apply`。將設定與產生的檔案一起提交。以下例子會更新本機設定。

```bash
python3 manager.py project show
python3 manager.py project set --app-name "青禾佈告欄" --title "青禾社區佈告欄" \
  --subtitle "活動與通知" --footer "聯絡 board@example.com"
python3 manager.py project wizard
python3 manager.py project apply
```

| 欄位 | 作用 |
| --- | --- |
| `sheetId` | 網站的預設試算表，也是可以使用本專案相對 QR 路徑的佈告欄。App 的初始訂閱清單為空 |
| `appName` | Tauri 產品名、視窗名稱與 Android 啟動器名稱 |
| `pageTitle`、`subtitle`、`footer` | 本機介面文字範本。線上佈告欄的標題與聯絡方式請填入該表的「介面文字」分頁 |
| `syncUrl`、`websiteSyncUrl` | App 與網站的相對 QR 圖片基底。`--sync-url` 使用以 `/` 結尾的 HTTPS 目錄，會同時套用兩端。可另加 `--website-sync-url ./` 讓網站讀自己的 `qr/` 目錄 |
| `appIdentifier` | Android applicationId、namespace 與 MainActivity 套件，也會同步到 Tauri identifier。另行發行獨立 App 時可用 `--app-id org.example.bulletin` |

精靈中按 Enter 保留現值，輸入 `back` 取消。`project` 指令獨立於公告草稿。更換 App 識別碼會產生另一個 App，升級既有 App 請沿用原識別碼與簽章。變更套件時，工具會備份舊套件的 `generated` 程式至 Android `.tauri/customization-backups/` 再遷移。它會先核對各目標檔案，寫入失敗時嘗試復原。

網站與 App 各自使用一份 HTML，共用試算表讀取、渲染及訂閱程式。自訂樣式時保留 `project-settings` 標記與 `data-text` 文字鍵。網站設定變更後需重新部署，App 變更後需重建 APK。

## 離線編輯與匯出

有 Google 試算表編輯權限的人可直接在線上維護。若想離線準備內容，可以用 `manager.py` 編輯 JSON 草稿，再將 CSV 匯入「公告」分頁。預設草稿 `config.json` 從空白開始。以下範例用獨立的 `my-board.json` 建立社區佈告欄。原 1640 班的草稿另行保存在[班級範例](examples/hsnu-1640.json)，可用 `--config examples/hsnu-1640.json` 繼續管理。

```bash
python3 manager.py --config my-board.json init --yes
python3 manager.py --config my-board.json events add --date 2027-01-16 \
  --title "社區讀書會" --description "下午兩點在一樓交誼廳集合"
python3 manager.py --config my-board.json tasks add --date 2027-01-14 --item "回覆出席人數"
python3 manager.py --config my-board.json export-csv > board.csv
```

`--config` 放在子指令之前。省略時會使用 `manager.py` 同目錄的 `config.json`。`export-csv` 保留過期資料，搭配 `--class-format` 可輸出舊版班級欄名與類別。本機草稿與線上試算表各自儲存，匯入前請核對線上最新資料。

### 互動選單與指令

執行 `python3 manager.py --config my-board.json` 開啟互動選單。新增、修改與刪除會在選「儲存並離開」時寫入。按 Enter 保留原值，輸入 `-` 清空選用欄位，`back` 或 `/back` 取消當次操作。Ctrl+C 或輸入結束會放棄尚未儲存的互動修改。選單第 10 項可開啟專案設定精靈。

命令列修改完成就會儲存。`list` 顯示從 1 起算的編號。活動、待辦及事項依日期排序，同日保留原順序。增刪或修改日期後，請重新列出編號。日期接受 `yyyy-mm-dd`、`yyyy/mm/dd`、`mm/dd` 或 `dd`，省略的年月採用電腦的本機日期。

| 指令 | 操作與欄位 |
| --- | --- |
| `events` | `list`、`add`、`edit 編號`、`delete 編號`、`prune`。欄位為 `--date`、`--title`、`--description` |
| `tasks`、`matters` | 操作同 `events`。欄位為 `--date`、`--item`，可加 `--link` |
| `links` | `list`、`add`、`edit 編號`、`delete 編號`。必填 `--label`、`--url`，可選 `--image`、`--hint` |
| `calendar` | `show`、`set "嵌入網址"`、`clear`。清空只會移除頁面上的行事曆嵌入網址 |

`exams` 與 `homework` 是 `events` 與 `tasks` 的相容名稱，舊參數 `--subject` 與 `--range` 也可繼續使用。本機 JSON 沿用 `exams`、`homework`、`matters`、`links` 陣列與 `calendar`、`cleanupPolicy` 設定。可用 `python3 manager.py --help` 或 `python3 manager.py events add --help` 查看完整語法。

網址需為完整 HTTP 或 HTTPS 網址。相對 QR 圖片限用 `qr/檔名`，檔名可含英數字、底線、連字號及句點。用 `--image ""` 或 `--link ""` 可清空對應選填欄位。

### 清理、備份與復原

`cleanup show` 顯示設定，`cleanup set 模式` 選擇下次啟動的清理方式。`never`（預設）保留全部，`beforeToday` 清除今天以前，`throughToday` 清除今天及以前。只會清除有日期的活動、待辦及事項。若只想清理一種類別，可使用該類的 `prune`，例如 `tasks prune`。日期依執行電腦的時區計算。

**啟動時的自動清理、日期排序，以及已確認的初始化，都會立即寫入磁碟。** 即使之後選「不儲存離開」，這些操作仍會生效。`prune` 本身保留當天，若啟用 `throughToday`，當日資料會在執行前依設定清除。自動清理不另作備份。

`init --yes` 會先備份磁碟上原有的 JSON，再清空內容並把清理模式重設為 `never`。若檔案尚未存在，會直接建立空草稿。備份位於原檔同一目錄，例如 `my-board.json.20261116-153000-123456.bak`。要復原時，把所需的備份複製回原檔名，並核對還原的清理模式。

## 建置 Android App

`src-tauri/` 是 Tauri 2 專案，原生 Android 專案已包含在 `src-tauri/gen/android/`。準備 JDK 17、Android SDK 37、對應 NDK 並設定 `JAVA_HOME`、`ANDROID_HOME`、`NDK_HOME`，將 Cargo CLI 放入 `PATH`。專案使用 Gradle 9.6.1 與 Android Gradle Plugin 9.3.1，最低支援 Android API 24。

```bash
cargo install tauri-cli --version 2.12.1 --locked
rustup target add aarch64-linux-android
cargo tauri android build --debug --apk --target aarch64
```

測試 APK 位於 `src-tauri/gen/android/app/build/outputs/apk/universal/debug/app-universal-debug.apk`，使用 Android debug 簽章。可用 `adb install -r APK路徑` 安裝到測試裝置。更新已安裝的版本需要相同簽章。

### 發布 ARM64-v8a 版本

```bash
cargo tauri android build --apk --target aarch64 --split-per-abi
```

未簽署的產物位於 `src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release-unsigned.apk`。v0.3.0 使用 release 模式建置，由原發布者以這台 Mac 的 Android debug 金鑰簽署。簽章憑證的 SHA-256 為 `7f30278f730f686e272c4249becde81aca64240138fb398565e0de5ae61f3932`。其他電腦產生的 debug 金鑰有各自的憑證。

原發布者使用以下命令簽署已對齊的 APK，並以 Android SDK Build Tools 驗證。GitHub Release 的 `SHA256SUMS.txt` 提供最終 APK 的檔案校驗碼。

```bash
java -jar ~/bin/uber-apk-signer.jar --ksDebug ~/.android/debug.keystore --skipZipAlign \
  --apks src-tauri/gen/android/app/build/outputs/apk/arm64/release/app-arm64-release-unsigned.apk --out signed
zipalign -c -P 16 4 signed/app-arm64-release-debugSigned.apk
apksigner verify --verbose --print-certs signed/app-arm64-release-debugSigned.apk
```

發布版本只提供 ARM64-v8a，使用 Rust LTO、單一 codegen unit、`opt-level = "z"`、panic abort 與符號移除。Android 啟用 R8、縮減資源，保留預設、英文及繁體中文原生語系。前端內建 HTML、JavaScript、CSS 與文字範本，使用裝置的 WebView。[Tauri 設定](https://v2.tauri.app/reference/config/) · [Android 縮減 App 大小](https://developer.android.com/topic/performance/reduce-apk-size)

圖示來源是 `icon.jpg`。重新產生原生圖示後，可在已安裝 libwebp 的環境執行 `sh scripts/optimize-android-icons.sh`，將 Android 啟動器圖示轉為 WebP，並將 Tauri 視窗圖示縮為 64×64。

## 測試與問題排查

在專案根目錄執行。Python 測試使用暫存草稿，前端測試使用 Node.js 18 以上及固定試算表資料。

```bash
python3 -m unittest discover -s tests -v
node tests/test_frontend.cjs
node tests/test_subscriptions.cjs
node tests/test_tauri.cjs
node tests/test_theme.cjs
node tests/test_theme.cjs src-tauri/index.html
```

- **訂閱失敗**　以無痕視窗開啟共用連結，確認試算表允許匿名檢視。貼上整個共用連結或 `/d/` 後的檔案 ID，網址尾端的 `gid` 是分頁編號。[Google 試算表 ID 說明](https://developers.google.com/workspace/sheets/api/guides/concepts?hl=zh-tw)
- **資料未更新**　確認「目前顯示」是正在編輯的試算表。第一個分頁必須包含公告欄名，日期格式為 `yyyy-mm-dd`。「介面文字」需使用正確的分頁名稱及鍵。等 Google 儲存後，重新整理網站或 App。
- **複製後仍看到 1640 班**　網站預設來源保存在 `project.json`。用 `project set --sheet-id` 指定自己的試算表並重新部署，再以無痕視窗檢查首次開啟的結果。App 中的讀者可直接訂閱新連結。
- **圖片或行事曆無法載入**　以瀏覽器確認資源允許讀者存取。其他佈告欄的圖片使用完整 HTTPS 網址，Google 行事曆使用允許嵌入的公開網址。

程式與管理工具問題可附上操作步驟、錯誤訊息及使用環境回報。公告內容的問題請聯絡各佈告欄的發布者。[專案 Issues](https://github.com/HaveLightII/sheet-bulletin/issues)
