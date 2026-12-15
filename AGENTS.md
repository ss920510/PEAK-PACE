# AGENTS.md — Sport Crew 專案開發與協作規範

本文件為 **Sport Crew（多人運動揪團與即時通訊網站）** 的最高開發準則。所有參與本專案的 AI 代理（Agents）與開發者在規劃、撰寫程式碼、審查與部署時，皆須嚴格遵守以下規範。

---

## 1. 專案定位與核心場景

- **產品目標**：供朋友與運動社群管理**爬山（內建台灣百岳、小百岳清單）、馬拉松、Harco、重訓與其他自訂運動**的活動揪團、即時報名狀態切換（參加 / 不參加 / 待定）與即時聊天互動（含群組大廳與單一活動專屬討論串）。
- **核心原則**：低操作門檻、即時同步、零雲端月費（最大化運用免費額度）、戶外與通勤單手好操作。

---

## 2. 專案技術棧（Tech Stack）

為兼顧即時狀態同步穩定性、防範聊天室 XSS、零成本靜態部署與後續擴充性，本專案採用以下技術棧：

- **前端框架與語言**：React 18+ 搭配 TypeScript（Vite 建置工具，產出純靜態資源 `dist/`）
- **樣式與響應式設計**：Tailwind CSS（Mobile-First 斷點設計）+ Lucide React 圖示庫
- **後端與即時資料庫（BaaS）**：
  - **Firebase Authentication**：採用 Google OAuth 一鍵登入（搭配首次群組通關密語驗證與 LINE 外部瀏覽器開啟引導）
  - **Cloud Firestore**：儲存成員設定、運動活動、報名狀態與即時聊天訊息（採用 Modular SDK `firebase/firestore` v11+）
- **頭貼儲存策略（免綁卡免費額度最佳化）**：
  - 內建多款運動主題預設頭貼（爬山、路跑、Harco、重訓等 SVG / 圖示）
  - 自訂上傳圖片採用瀏覽器端 **HTML5 Canvas 自動裁切與壓縮（`128×128` WebP，約 5～15 KB）** 轉為 Data URL 存入 `users` 文件，免除 Cloud Storage 綁定信用卡門檻與額外請求成本
- **靜態網頁部署**：採用 **GitHub Pages**，透過 **GitHub Actions** 自動建置 `dist/` 並發布，環境變數統一由 GitHub Repository Secrets 注入（需同步將 `<username>.github.io` 加入 Firebase Auth 授權網域與 GCP API Key 網域白名單）。

---

## 3. 繁體中文介面規範（Traditional Chinese UI Guidelines）

所有面向使用者的介面文字、提示與錯誤訊息，一律使用**台灣習慣之自然繁體中文（`zh-TW`）**：

1. **HTML 與語系設定**：`index.html` 必須設定 `<html lang="zh-TW">`，並搭配適合繁體中文閱讀的系統字體堆疊（如 `Noto Sans TC`, `PingFang TC`, `Microsoft JhengHei`, `sans-serif`）。
2. **台灣在地化運動與系統用語**：
   - 使用台灣慣用詞彙：如「頭貼」、「顯示名稱」、「揪團」、「報名狀態」、「參加 / 待定 / 不參加」、「聊天大廳」、「討論串」、「發起活動」、「集合地點」、「通關密語」、「登出」。
   - 避免中國大陸慣用術語（如避免使用「頭像」、「昵稱」、「群聊」、「發送」、「加載中」、「網絡錯誤」；應改用「頭貼」、「顯示名稱」、「群組聊天」、「傳送」、「載入中」、「網路連線異常」）。
3. **禁止殘留英文預設字串**：
   - 表單 `placeholder`、按鈕、空狀態提示（Empty State）、載入狀態、時間格式與錯誤通知皆須完整中文化。
   - Firebase Auth / Firestore 拋出的原生英文錯誤碼（如 `permission-denied`、`popup-closed-by-user`、`network-request-failed`）必須透過錯誤映射表轉換為友善的繁體中文說明。
4. **日期與時間顯示格式**：
   - 統一使用台灣直覺格式，並標示星期以利揪團判斷，例如：`2026/12/20（日）06:30`；聊天訊息顯示相對或簡潔時間（如 `今日 14:30`、`昨日 21:15`）。

---

## 4. 手機優先設計原則（Mobile-First Design Principles）

運動群組高度依賴手機操作（從 LINE 點開連結、通勤中報名、登山口集合確認、健身房休息空檔傳訊），所有 UI/UX 必須以手機體驗為第一優先，再向上延伸至平板與桌機：

1. **由小到大撰寫樣式（Mobile-First CSS）**：
   - 預設 CSS / Tailwind 樣式皆針對手機窄螢幕（`360px`～`430px`）設計，再透過 `md:`（`768px+`）與 `lg:`（`1024px+`）擴充為桌機雙欄/三欄版面。
   - 嚴禁出現非預期的水平捲軸（`overflow-x: hidden` 檢查，長網址與長文字須支援 `break-words`）。
2. **單手拇指友善與觸控目標（Thumb-Friendly Touch Targets）**：
   - 所有可點擊按鈕（尤其是「參加 / 待定 / 不參加」報名切換鈕、底部導覽列、傳送按鈕）最小觸控區域須達 **`44px × 44px`** 以上，並保持適當間距避免誤觸。
   - 手機版主導覽置於**畫面底部（Bottom Navigation Bar）**，重要新增動作與聊天輸入框固定於拇指易觸及區。
3. **行動瀏覽器與鍵盤適配**：
   - 版面高度優先使用動態視窗單位 **`100dvh`**（取代傳統 `100vh`），避免 iOS Safari / Android Chrome 網址列與虛擬鍵盤彈出時遮擋聊天室輸入框。
   - 底部固定元件須預留安全邊距：`padding-bottom: env(safe-area-inset-bottom)`，適配 iPhone 底部橫條。
   - 所有 `<input>` 與 `<textarea>` 文字大小至少為 **`16px`**（`text-base`），防止 iOS Safari 點擊輸入框時自動強制放大畫面。
4. **戶外弱網與省流體驗**：
   - 考量山區或馬拉松會場網路不穩，介面須提供明確的連線/送出狀態回饋、骨架屏（Skeleton）或輕量載入指示，並控制單次查詢筆數（如聊天室預設載入最新 50 則，往上捲動再載入歷史訊息）。

---

## 5. 資安與金鑰管理規範（Security & No Hardcoded Secrets）

嚴格保護雲端資源額度與群組隱私，**絕對禁止將任何金鑰、密語或憑證寫死（Hardcode）在原始碼中**：

1. **環境變數隔離**：
   - 所有 Firebase 設定值（`VITE_FIREBASE_API_KEY`、`VITE_FIREBASE_AUTH_DOMAIN`、`VITE_FIREBASE_PROJECT_ID` 等）一律透過 `.env.local` 注入，透過 `import.meta.env.VITE_*` 讀取。
   - `.gitignore` 必須明確排除 `.env`、`.env.local`、`.env.*.local` 以及任何 `*service-account*.json` 檔案。
   - 儲存庫僅可提交不含真實數值的 `.env.example` 範本檔，供協作者對照欄位。
2. **禁止在前端存放私密金鑰與明文通關密語**：
   - 前端專案**嚴禁**引入 Firebase Admin SDK、Service Account 私鑰或任何第三方私密 API Secret。
   - 若採用「群組通關密語」機制，**禁止**在前端程式碼或環境變數中寫死明文密語做前端 `if` 比對；必須將密語雜湊值（SHA-256）存放於受保護的後端規則驗證集合（客戶端不可讀取），由 Firestore Security Rules 在寫入成員資格時於伺服器端比對。
3. **縱深防禦（Defense in Depth）**：
   - 由於前端建置後 Firebase Web Config 仍會存在於靜態資源中，安全性**不可**僅依賴隱藏設定檔，必須同時落實：
     1. **Firestore Security Rules 最小權限原則**：未登入或未驗證成員一律拒絕讀寫；成員僅能修改自己的個人檔案（`users/{uid}`）與自己在活動中的報名欄位（`rsvps.{uid}`）；所有欄位皆須驗證型別與字數上限。
     2. **Google Cloud Console API Key 網域限制**：部署上線時，須於 GCP 憑證設定將 Web API Key 限制於正式網域（HTTP Referrers 白名單，如 `https://<github-username>.github.io/*` 與開發用 `http://localhost:*`），並於 Firebase Authentication「授權網域」加入 `<github-username>.github.io`。
     3. **CI/CD Secrets**：使用 GitHub Actions 自動部署時，環境變數一律存放於 GitHub Repository Secrets。
4. **內容安全（防範 XSS）**：
   - 聊天訊息、活動說明與使用者名稱一律以純文字渲染，嚴禁使用 `dangerouslySetInnerHTML` 或 `innerHTML` 直接插入未消毒之使用者輸入。

---

## 6. Firestore 免費額度最佳化守則

為確保長期穩定運行於 Firebase 免費額度（每日 50,000 次讀取、20,000 次寫入）內：

- **避免 N+1 查詢**：活動報名名單直接內嵌於 `activities/{activityId}` 的 `rsvps` Map 欄位中，單次讀取活動清單即可渲染所有報名人數與成員頭貼。
- **即時監聽必須帶上限與清理**：所有 `onSnapshot` 監聽器必須在 React `useEffect` 卸載時確實呼叫 `unsubscribe()`，且訊息查詢一律加上 `limit()`（例如最新 50 則）。
- **成員快取共用**：全站共用單一已驗證成員快取（`UsersContext`），讓活動卡片與聊天室訊息即時映射最新頭貼與名稱，避免重複讀取 `users` 文件。
