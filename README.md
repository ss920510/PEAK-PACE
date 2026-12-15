# Sport Crew｜多人運動揪團與即時通訊網站

供朋友群組管理 **爬山（內建台灣百岳 100 座＋台灣小百岳 100 座清單）、馬拉松、Harco、重訓與其他自訂運動** 的即時揪團與聊天網站，採用純免費 Firebase Spark 方案與 GitHub Pages 自動部署。

---

## 本機開發啟動

```bash
npm install
npm run dev
```

> 尚未設定 `.env.local` 時，開啟網頁會顯示設定引導與「**管理員通關密語 SHA-256 產生器**」，亦可先點擊「**先以本機預覽模式體驗完整功能**」試玩完整介面。

---

## 正式上線設定步驟（Firebase + GitHub Pages）

### 1. 建立 Firebase 專案（Spark 免費方案免綁卡）
1. 前往 [Firebase Console](https://console.firebase.google.com/) 建立專案，並新增一個 **Web 應用程式** 取得設定值。
2. 啟用 **Authentication → Sign-in method → Google**。
   - 前往 **Authentication → Settings → Authorized domains**，新增您的 GitHub Pages 網域：`<您的GitHub帳號>.github.io`。
3. 啟用 **Cloud Firestore**（選擇 `asia-east1 (台灣)` 區域，先以正式模式建立）。
4. 將本專案根目錄的 `firestore.rules` 內容貼上並發布至 **Firestore → 規則**；並依 `firestore.indexes.json` 建立複合索引（集合 `messages`：`channelId` 遞增、`createdAt` 遞減）。

### 2. 設定群組通關密語（不寫死在程式碼中）
1. 使用網頁內的「管理員輔助：產生通關密語 SHA-256 雜湊」工具，輸入您想設定的群組密語並複製 64 字元雜湊值。
2. 到 Firebase Console → **Firestore Database**，手動新增集合 `config`、文件 ID `secret`，新增欄位：
   - 欄位名稱：`passcodeHash`（型別 `string`）
   - 欄位值：剛複製的 SHA-256 雜湊字串

### 3. 本機環境變數設定
複製 `.env.example` 為 `.env.local` 並填入真實設定值（`.env.local` 已排除於 `.gitignore`，請勿提交至 Git）。

### 4. 部署至 GitHub Pages
1. 將專案推送至 GitHub 儲存庫的 `main` 分支。
2. 前往 GitHub 儲存庫 **Settings → Secrets and variables → Actions**，新增以下 6 個 Repository Secrets：
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
3. 前往 **Settings → Pages**，將 **Source** 選為 **GitHub Actions**。
4. 推送更新後，`.github/workflows/deploy.yml` 會自動建置並發布網站！

### 5. 進階安全強化（建議）
前往 Google Cloud Console → **API 和服務 → 憑證**，找到瀏覽器 API Key，設定「HTTP 參照網址限制」，僅允許 `https://<您的GitHub帳號>.github.io/*` 與開發用 `http://localhost:*`。
