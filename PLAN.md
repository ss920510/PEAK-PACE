# PLAN.md — Sport Crew 多人運動揪團與即時通訊網站實作規劃書

> **專案目標**：打造一個低門檻、零月費、支援多人即時互動的運動社群網站，供朋友群組輕鬆管理**爬山（內建台灣百岳與小百岳清單）、馬拉松、Harco、重訓與其他自訂運動**的活動揪團與即時討論（含群組大廳與單一活動專屬討論串）。

---

## 一、系統架構與檔案目錄結構

### 1.1 系統架構總覽

本系統採用 **純前端單頁應用（SPA）+ Serverless BaaS（Firebase）** 架構，無需自建與維護後端伺服器，完全運行於免費雲端額度內：

```mermaid
flowchart LR
    subgraph Client["使用者裝置（手機 / 桌機瀏覽器）"]
        UI["React + Tailwind UI\n(Mobile-First 繁體中文介面)"]
        Canvas["HTML5 Canvas\n(頭貼自動裁切壓縮 <= 15KB)"]
        SDK["Firebase Modular SDK"]
        UI --> Canvas
        UI --> SDK
    end

    subgraph Hosting["免費靜態網頁託管（已定案）"]
        Static["GitHub Pages\n(GitHub Actions 自動部署)"]
    end

    subgraph Firebase["Firebase 免費雲端服務（Spark Plan）"]
        Auth["Firebase Authentication\n(身分驗證)"]
        Rules["Firestore Security Rules\n(密語核對 + 欄位權限控管)"]
        DB[("Cloud Firestore\nusers / activities / messages")]
        Auth --> Rules
        Rules --> DB
    end

    Static -. "載入靜態網頁 (dist/)" .-> Client
    SDK <-->|"HTTPS / WebSocket 即時同步"| Auth
    SDK <-->|"onSnapshot 即時監聽"| Rules
```

### 1.2 免費雲端額度與技術取捨重點

1. **為什麼頭貼上傳不依賴 Firebase Cloud Storage？**
   - 近年新建 Firebase 專案啟用 Cloud Storage 常被要求先升級綁定信用卡（Blaze 計費帳戶）。
   - 為確保 **100% 純免費（Spark 方案免綁卡）** 即可運作，使用者上傳手機照片時，將由前端透過 **HTML5 `<canvas>` 自動置中裁切為 `128×128` 並壓縮成 WebP（約 5～15 KB）**，以 Data URL 直接存入 Firestore `users/{uid}` 文件中（遠低於單一文件 1 MiB 上限），同時提供多款運動風內建預設頭貼，達成零儲存桶設定、零破圖與秒速載入。
2. **單一活動專屬討論串（Activity Thread）評估結論（已定案納入 MVP 第一版）**
   - **痛點分析**：運動群組常同時進行多個活動（例如「本週日陽明山縱走」、「下個月台北馬拉松」、「週三 Harco 團練」）。若所有裝備、共乘、配速討論全部混在同一個「群組大廳」，重要集合資訊極易被洗版淹沒。
   - **成本評估**：只要在 `messages` 集合設計 `channelId` 欄位（大廳為 `"lobby"`，活動討論串為 `"activity_{activityId}"`），前端即可 **100% 共用同一個聊天室元件**，且每次僅訂閱當前開啟頻道的最新 50 則訊息，反而比所有訊息擠在同一頻道更省讀取額度。
   - **已核准策略**：**第一版（MVP）直接同步實作「群組大廳」與「單一活動專屬討論串」**。
3. **免費額度容量估算（Firebase Spark 每日上限）**
   - 每日免費額度：**50,000 次讀取 / 20,000 次寫入 / 1 GiB 儲存空間**。
   - 以 30～50 人活躍運動群組估算，採用「報名名單內嵌於活動文件」與「成員快取共用」設計後，每人每次開啟網站約消耗 20～60 次讀取，每日總消耗通常不到免費額度的 **5%～10%**，充裕安全。

### 1.3 專案檔案目錄結構

```text
Sport_Crew/
├── .github/
│   └── workflows/
│       └── deploy.yml            # GitHub Actions 自動建置並部署至 GitHub Pages（讀取 Repo Secrets）
├── AGENTS.md                     # 專案開發規範（技術棧、繁中用語、Mobile-First、資安守則）
├── PLAN.md                       # 本實作規劃書
├── .env.example                  # 環境變數範本（不含真實金鑰，可安全提交至 Git）
├── .env.local                    # 本地環境變數（已列入 .gitignore，嚴禁提交）
├── .gitignore                    # Git 忽略清單（排除 .env*、dist、node_modules 等）
├── index.html                    # HTML 入口（設定 lang="zh-TW" 與 viewport）
├── package.json                  # 套件相依設定與建置指令
├── tsconfig.json                 # TypeScript 型別設定
├── vite.config.ts                # Vite 建置設定（動態適配 GitHub Pages base 子路徑）
├── firestore.rules               # Firestore 安全規則原始碼
├── firestore.indexes.json        # Firestore 複合索引設定（訊息頻道 + 時間排序）
├── public/
│   └── avatars/                  # 內建運動主題預設頭貼（爬山、馬拉松、Harco、重訓 SVG）
└── src/
    ├── main.tsx                  # React 應用掛載入口
    ├── App.tsx                   # 響應式主框架（手機底部導覽 / 桌機多欄面板切換）
    ├── index.css                 # Tailwind CSS 引入、中文字體與 Safe-Area 樣式
    ├── data/
    │   └── taiwanPeaks.ts        # 內建台灣百岳（100 座）與台灣小百岳（100 座）清單資料（山名/縣市/海拔）
    ├── types/
    │   └── models.ts             # UserProfile、Activity、PeakInfo、RsvpEntry、ChatMessage 型別定義
    ├── lib/
    │   ├── firebase.ts           # 讀取 import.meta.env.VITE_FIREBASE_* 初始化 SDK
    │   ├── avatarCompressor.ts   # Canvas 圖片裁切與 WebP 壓縮工具（限制 <= 25KB）
    │   ├── crypto.ts             # Web Crypto SHA-256（供群組通關密語雜湊驗證）
    │   ├── dateUtils.ts          # 台灣繁體中文日期與星期格式化工具
    │   └── errorMessages.ts      # Firebase 英文錯誤碼轉繁體中文友善提示映射表
    ├── contexts/
    │   ├── AuthContext.tsx       # 登入狀態、成員密語驗證狀態與個人資料同步
    │   └── UsersContext.tsx      # 全站成員快取（即時對應頭貼與最新顯示名稱）
    ├── hooks/
    │   ├── useActivities.ts      # 活動清單即時訂閱、新增/編輯與三態報名切換
    │   └── useChatMessages.ts    # 指定頻道（大廳 / 活動討論串）即時訊息訂閱與發送
    └── components/
        ├── auth/
        │   ├── LoginGate.tsx         # 登入頁 + 通關密語驗證畫面
        │   └── LineBrowserBanner.tsx # LINE 內建瀏覽器偵測與「以預設瀏覽器開啟」引導條
        ├── layout/
        │   ├── MobileTabBar.tsx      # 手機版底部拇指導覽列（活動 / 大廳 / 個人）
        │   └── DesktopSidebar.tsx    # 桌機版左側導覽與運動類型篩選欄
        ├── profile/
        │   ├── ProfileModal.tsx      # 修改顯示名稱、挑選預設頭貼或上傳自訂照片
        │   └── UserAvatar.tsx        # 通用頭貼元件（含預設圖示與載入失敗備援）
        ├── activities/
        │   ├── CategoryFilter.tsx    # 運動分類篩選膠囊（全部/爬山/馬拉松/Harco/重訓/其他）
        │   ├── PeakSelector.tsx      # 爬山專屬：百岳 / 小百岳 / 自訂山岳搜尋選擇器
        │   ├── ActivityList.tsx      # 活動卡片列表與空狀態引導
        │   ├── ActivityCard.tsx      # 單張活動卡（日期、地點、山岳/自訂運動標籤、報名按鈕、三態頭貼）
        │   ├── RsvpSelector.tsx      # 「參加 / 待定 / 不參加」大觸控區即時切換器
        │   ├── RsvpAvatarGroup.tsx   # 各報名狀態人數與成員頭貼堆疊展示（可展開名單）
        │   ├── ActivityDetail.tsx    # 活動完整說明、各狀態名單與專屬討論串容器
        │   └── ActivityFormModal.tsx # 發起新活動 / 編輯活動表單（動態切換爬山清單與其他自訂運動輸入）
        └── chat/
            ├── ChatPanel.tsx         # 共用即時聊天室容器（支援群組大廳與單一活動頻道）
            ├── MessageBubble.tsx     # 訊息氣泡（顯示傳送者頭貼、顯示名稱與時間）
            └── ChatInputBar.tsx      # 底部訊息輸入列（防 iOS 縮放與虛擬鍵盤遮擋）
```

---

## 二、登入與身分識別方案建議

針對朋友運動群組最常見的使用情境（經常從 **LINE 群組**點擊連結、跨手機與電腦查看活動、數週後回來更改報名狀態），以下比較兩種主流方案：

### 2.1 方案比較表

| 評估維度 | 方案 A：免註冊通關密語<br>（Firebase 匿名登入 + 群組密語） | 方案 B：Google 帳號登入<br>（Google OAuth + 首次群組密語驗證） |
| :--- | :--- | :--- |
| **首次進入門檻** | **極低**：輸入群組密語 + 自訂名稱即可直接開始使用 | **低**：點擊「使用 Google 登入」+ 首次輸入一次群組密語 |
| **LINE 內建瀏覽器相容性** | **極佳**：在 LINE 點開連結可直接操作，不會被阻擋 | **受限**：Google 官方阻擋嵌入式 WebView OAuth（`403 disallowed_useragent`），需引導切換至 Safari / Chrome 開啟 |
| **跨裝置與長期身分一致性** | **弱**：`uid` 綁在單一瀏覽器快取；若從 LINE 換到 Safari、換手機、或用電腦開，會產生**新的分身**，導致同一人在活動名單出現兩次且無法修改舊報名 | **極佳**：手機、平板、公司電腦登入同一 Google 帳號皆為同一 `uid`，報名狀態與聊天身分**永久一致不走失** |
| **防止冒名與安全性** | **普通**：任何人只要名字取一樣容易混淆，且清除瀏覽器資料就會失去原身分編輯權 | **高**：每個 `uid` 由 Google OAuth 嚴格驗證，Firestore 規則可確保只有本人能改自己的報名狀態與活動 |
| **預設頭貼與名稱帶入** | 需手動輸入名稱並選擇頭貼 | 首次登入可自動帶入 Google 名稱與頭貼作為初值，之後仍可在站內自由改成群組綽號與自訂頭貼 |

### 2.2 綜合建議與已定案方案

> **【已核准定案】採用：「方案 B — Google 一鍵登入 + 首次進入群組通關密語綁定」，並內建「LINE 外部瀏覽器自動跳轉引導」。**

**定案重點與部署注意事項：**
1. **長週期運動活動不會出現「幽靈分身」**：馬拉松報名、百岳抽籤或 Harco 備賽往往提前 1～3 個月發起，朋友們極常在「LINE 點開看一眼 → 回家用電腦看 → 出發前用 Safari 改狀態」。Google 登入能徹底避免同一人在「參加」與「待定」重複出現的混亂。
2. **兼顧私密群組保護**：搭配「首次登入輸入一次群組通關密語」（驗證成功後永久記錄於 `member_passes/{uid}`，之後免重複輸入），就算網址不小心外流，非朋友群組的路人即使有 Google 帳號也無法看到活動與聊天內容。
3. **優雅解決 LINE 點開連結問題**：
   - 站內提供「複製 LINE 分享連結」按鈕，自動在網址尾端加上 `?openExternalBrowser=1`（LINE 官方支援參數，點擊時會直接呼叫手機預設 Safari / Chrome 開啟！）。
   - 若有人直接貼不含參數的網址，前端偵測到 LINE User-Agent（`Line/`）時，立即在畫面中央顯示醒目的繁體中文引導卡（提示點擊右下角「以預設瀏覽器開啟」）。
4. **GitHub Pages 網域授權設定**：部署上線後，需於 Firebase Console → `Authentication` → `Settings` → `Authorized domains` 新增 `<您的GitHub帳號>.github.io`，以啟用線上 Google OAuth 視窗。

---

## 三、Firestore 資料庫集合設計與安全規則草案

### 3.1 資料庫集合與欄位設計

#### 1. `config/secret`（系統密語雜湊設定 — 僅管理員於後台建立，前端完全禁止讀取）
| 欄位名稱 | 型別 | 必填 | 說明 |
| :--- | :--- | :---: | :--- |
| `passcodeHash` | `string` | 是 | 群組通關密語經 SHA-256 計算後之 64 字元十六進位字串（不存明文） |
| `updatedAt` | `Timestamp` | 否 | 密語最後更新時間 |

#### 2. `member_passes/{uid}`（成員通行憑證 — 紀錄誰已通過群組密語驗證）
| 欄位名稱 | 型別 | 必填 | 說明 |
| :--- | :--- | :---: | :--- |
| `passcodeHash` | `string` | 是 | 使用者首次進入時提交之密語 SHA-256 雜湊（由 Security Rules 直接與 `config/secret` 比對） |
| `verifiedAt` | `Timestamp` | 是 | 通過驗證時間（`serverTimestamp()`） |

#### 3. `users/{uid}`（成員公開個人設定）
| 欄位名稱 | 型別 | 必填 | 說明 |
| :--- | :--- | :---: | :--- |
| `uid` | `string` | 是 | 與 Firebase Auth `uid` 相同 |
| `displayName` | `string` | 是 | 群組內顯示名稱（限制 `1～24` 字元，可隨時修改） |
| `avatarType` | `'preset' \| 'upload'` | 是 | `preset` 為內建預設運動頭貼；`upload` 為自訂上傳壓縮圖 |
| `avatarValue` | `string` | 是 | 預設頭貼代號（如 `'hiking-01'`）或 Canvas 壓縮後之 WebP Data URL（限制 `<= 30,000` 字元） |
| `favSports` | `string[]` | 否 | 偏好運動標籤，如 `['hiking', 'marathon', 'harco', 'weight']` |
| `createdAt` | `Timestamp` | 是 | 初次建立時間 |
| `updatedAt` | `Timestamp` | 是 | 最後修改個人檔案時間 |

#### 4. `activities/{activityId}`（運動揪團活動與即時報名狀態）
| 欄位名稱 | 型別 | 必填 | 說明 |
| :--- | :--- | :---: | :--- |
| `title` | `string` | 是 | 活動標題（`1～60` 字元，如「北大武山單攻」、「週六河濱 LSD 20K」） |
| `category` | `'hiking' \| 'marathon' \| 'harco' \| 'weight' \| 'other'` | 是 | 運動類型（爬山 / 馬拉松 / Harco / 重訓 / 其他） |
| `customSportName` | `string \| null` | 條件必填 | 當 `category === 'other'` 時必填，供發起人自行輸入運動名稱（`1～20` 字元，如「羽球」、「越野跑」） |
| `peakInfo` | `PeakInfo \| null` | 否 | 當 `category === 'hiking'` 時可選填：`{ group: 'baiyue' \| 'xiaobaiyue' \| 'custom', name: string, county?: string, elevation?: number }`（對應台灣百岳、小百岳清單或自訂山岳步道） |
| `eventDate` | `Timestamp` | 是 | 活動集合日期與時間 |
| `endDate` | `Timestamp \| null` | 否 | 預計結束時間（多日登山或賽事可填） |
| `location` | `string` | 是 | 集合或舉辦地點名稱（`1～100` 字元；選取百岳/小百岳時可自動輔助帶入縣市或山名） |
| `locationUrl` | `string \| null` | 否 | Google Maps 地標連結（選填，限制 `https://` 開頭） |
| `description` | `string` | 否 | 活動說明（配速、裝備清單、強度、交通共乘資訊，上限 `2,000` 字元） |
| `createdBy` | `string` | 是 | 發起人 `uid` |
| `status` | `'open' \| 'cancelled'` | 是 | 活動狀態（正常揪團中 / 已取消） |
| `rsvps` | `Map<uid, RsvpEntry>` | 是 | 各成員報名狀態表，鍵值為 `uid`，內容為 `{ status: 'going' \| 'maybe' \| 'not_going', updatedAt: Timestamp }` |
| `createdAt` | `Timestamp` | 是 | 建立時間 |
| `updatedAt` | `Timestamp` | 是 | 最後更新時間 |

> **設計亮點**：將 `rsvps` 設計為以 `uid` 為 Key 的巢狀 Map，前端切換狀態時使用 `updateDoc(ref, { ['rsvps.' + uid]: ... })` 點語法更新，**多人同時點擊絕對不會互相覆蓋**，且讀取活動列表時**一次查詢即可拿到所有狀態人數與頭貼 ID**，完全不需額外子集合查詢！

#### 5. `messages/{messageId}`（即時聊天訊息 — 支援大廳與活動討論串）
| 欄位名稱 | 型別 | 必填 | 說明 |
| :--- | :--- | :---: | :--- |
| `channelId` | `string` | 是 | `"lobby"` 為群組大廳；`"activity_{activityId}"` 為單一活動專屬討論串 |
| `senderId` | `string` | 是 | 發訊者 `uid`（前端透過 `UsersContext` 即時對應其最新名稱與頭貼） |
| `senderNameSnapshot` | `string` | 是 | 發訊當下顯示名稱備援快照（`1～24` 字元） |
| `text` | `string` | 是 | 訊息純文字內容（`1～500` 字元，去除前後空白後不可為空） |
| `type` | `'text' \| 'system'` | 是 | 一般聊天訊息或系統活動通知 |
| `replyToId` | `string \| null` | 否 | 預留第二版「回覆特定訊息」使用 |
| `createdAt` | `Timestamp` | 是 | 伺服器時間戳記（`serverTimestamp()`） |

- **必要複合索引（`firestore.indexes.json`）**：
  - Collection: `messages` → Fields: `channelId (Ascending)`, `createdAt (Descending)`（供即時抓取各頻道最新 50 則訊息）。

---

### 3.2 Firestore 安全規則草案（`firestore.rules`）

以下規則確保：
1. **未通過群組通關密語者**無法讀取或寫入任何成員、活動與聊天資料。
2. **密語雜湊完全不外洩**（`config/secret` 禁止任何客戶端讀取，僅由規則引擎在伺服器內部比對）。
3. **嚴格防篡改**：成員只能改自己的個人檔案、只能改自己在活動中的 `rsvps[uid]` 報名狀態、不能冒用他人名義發訊息。

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // --- 基礎輔助函式 ---
    function isSignedIn() {
      return request.auth != null;
    }

    function isVerifiedMember() {
      return isSignedIn() &&
        exists(/databases/$(database)/documents/member_passes/$(request.auth.uid));
    }

    function isValidString(val, minLen, maxLen) {
      return val is string && val.size() >= minLen && val.size() <= maxLen;
    }

    // 1. 系統密語設定：禁止任何前端讀取與寫入（僅透過 Firebase Console 設定）
    match /config/secret {
      allow read, write: if false;
    }

    // 2. 成員通行憑證：首次進入時提交密語 SHA-256 雜湊，由伺服器端核對
    match /member_passes/{uid} {
      allow read: if isSignedIn() && request.auth.uid == uid;
      allow create: if isSignedIn()
        && request.auth.uid == uid
        && exists(/databases/$(database)/documents/config/secret)
        && request.resource.data.keys().hasOnly(['passcodeHash', 'verifiedAt'])
        && request.resource.data.passcodeHash ==
           get(/databases/$(database)/documents/config/secret).data.passcodeHash
        && request.resource.data.verifiedAt == request.time;
      allow update, delete: if false;
    }

    // 3. 成員個人資料：僅已驗證成員可讀；僅本人可新增或修改自己的顯示名稱與頭貼
    match /users/{uid} {
      allow read: if isVerifiedMember();
      allow create, update: if isVerifiedMember()
        && request.auth.uid == uid
        && request.resource.data.uid == uid
        && isValidString(request.resource.data.displayName, 1, 24)
        && request.resource.data.avatarType in ['preset', 'upload']
        && isValidString(request.resource.data.avatarValue, 1, 30000);
      allow delete: if false;
    }

    // 4. 運動活動與報名狀態
    match /activities/{activityId} {
      // 檢查是否「僅修改本人自己的 RSVP 報名狀態」
      function isOnlyUpdatingOwnRsvp() {
        return request.resource.data.diff(resource.data).affectedKeys().hasOnly(['rsvps', 'updatedAt'])
          && request.resource.data.rsvps.diff(resource.data.rsvps).affectedKeys().hasOnly([request.auth.uid])
          && (
            !(request.auth.uid in request.resource.data.rsvps) ||
            (
              request.resource.data.rsvps[request.auth.uid].keys().hasOnly(['status', 'updatedAt']) &&
              request.resource.data.rsvps[request.auth.uid].status in ['going', 'maybe', 'not_going']
            )
          );
      }

      // 檢查活動基本欄位與自訂運動條件合法性
      function isValidActivityFields(data) {
        return isValidString(data.title, 1, 60)
          && data.category in ['hiking', 'marathon', 'harco', 'weight', 'other']
          && (
            data.category != 'other' ||
            ('customSportName' in data && isValidString(data.customSportName, 1, 20))
          )
          && data.eventDate is timestamp
          && isValidString(data.location, 1, 100)
          && isValidString(data.description, 0, 2000);
      }

      // 檢查發起人更新活動基本資訊時的欄位合法性（且不可竄改他人 rsvps 與發起人身分）
      function isValidCreatorEdit() {
        return resource.data.createdBy == request.auth.uid
          && request.resource.data.createdBy == resource.data.createdBy
          && request.resource.data.createdAt == resource.data.createdAt
          && request.resource.data.rsvps == resource.data.rsvps
          && isValidActivityFields(request.resource.data)
          && request.resource.data.status in ['open', 'cancelled'];
      }

      allow read: if isVerifiedMember();

      allow create: if isVerifiedMember()
        && request.resource.data.createdBy == request.auth.uid
        && isValidActivityFields(request.resource.data)
        && request.resource.data.status == 'open'
        && request.resource.data.rsvps is map;

      allow update: if isVerifiedMember() && (isOnlyUpdatingOwnRsvp() || isValidCreatorEdit());

      allow delete: if isVerifiedMember() && resource.data.createdBy == request.auth.uid;
    }

    // 5. 即時聊天訊息（禁止竄改或冒名發送）
    match /messages/{messageId} {
      allow read: if isVerifiedMember();
      allow create: if isVerifiedMember()
        && request.resource.data.senderId == request.auth.uid
        && isValidString(request.resource.data.channelId, 1, 80)
        && isValidString(request.resource.data.senderNameSnapshot, 1, 24)
        && isValidString(request.resource.data.text, 1, 500)
        && request.resource.data.type in ['text', 'system']
        && request.resource.data.createdAt == request.time;
      allow update, delete: if false;
    }
  }
}
```

---

## 四、手機版與桌機版畫面區塊配置（Wireframe 說明）

### 4.1 手機版配置（Mobile `< 768px` — 單手拇指優先）

手機版採用 **頂部精簡狀態列 + 中央主視圖 + 底部三格導覽列**，確保單手大拇指即可完成「篩選運動、一鍵切換報名、進入聊天室傳訊」：

```text
+------------------------------------------+  <-- 畫面寬度 360px ~ 430px (100dvh)
| [🏔️ Sport Crew]        [🔗分享] [👤頭貼] |  <-- 頂部列：點擊頭貼可快速改名/換頭貼
+------------------------------------------+
| (全部) (⛰️爬山) (🏃馬拉松) (🔥Harco) ... |  <-- 橫向滑動運動類型篩選膠囊
+------------------------------------------+
| ┌──────────────────────────────────────┐ |
| │ [⛰️ 爬山｜小百岳：七星山 1,120m]     │ |
| │ 12/20（日）06:30                     │ |
| │ 七星山主東峰晨爬＋冷水坑泡腳          │ |
| │ 📍 冷水坑遊客中心                     │ |
| │ ------------------------------------ │ |
| │  [✅ 參加]   [🤔 待定]   [❌ 不參加]  │ |  <-- 高度 >= 44px 三態即時報名按鈕
| │  (已選取高亮)                        │ |
| │ ------------------------------------ │ |
| │ 參加 6 人：(頭)(頭)(頭)(頭)(頭)(+1)  │ |  <-- 點擊可展開看參加/待定/不參加名單
| │ 待定 2 人：(頭)(頭)  ｜ 💬 討論串     │ |  <-- 點擊開啟活動詳情與專屬討論串
| └──────────────────────────────────────┘ |
|                                          |
| ┌──────────────────────────────────────┐ |
| │ [🔥 Harco] 12/23（三）19:30          │ |
| │ 雙人賽模擬體能團練                   │ |
| │ ...                                  │ |
| └─────────────────────────── [＋揪團] ─┘ |  <-- 右下角懸浮發起活動按鈕 (FAB)
+------------------------------------------+
|   [ 📅 活動揪團 ]  [ 💬 聊天大廳 ]  [ ⚙️ 個人 ]  |  <-- 底部導覽列 (含 safe-area-inset)
+------------------------------------------+
```

**手機版「聊天室」視圖重點：**
- 切換至「💬 聊天大廳」（或從活動卡片點開「活動專屬討論串」）時，頂部顯示頻道名稱與返回鈕，中央為可捲動訊息氣泡區，最下方固定訊息輸入框與傳送鈕。
- 採用 `100dvh` 動態高度佈局，當手機虛擬鍵盤彈出時，輸入框會自然貼齊鍵盤上方，不會被遮住，且字級固定 `>= 16px` 避免 iOS Safari 自動放大畫面。

---

### 4.2 桌機版配置（Desktop `>= 1024px` — 多欄一覽式儀表板）

桌機版善用寬螢幕空間，將手機的分頁展開為 **左、中、右三欄（或雙欄）常駐佈局**，使用者可以**一邊瀏覽/報名左中側的運動活動，一邊在右側即時聊天**，無需來回切換頁面：

```text
+--------------------+----------------------------------------+------------------------------+
| 🏔️ Sport Crew      | 📅 即將到來的運動揪團     [即將｜歷史] | 💬 即時通訊                  |
| ------------------ | -------------------------------------- | [ 群組大廳 ] [ 📌當前活動 ]  |
| [👤 個人頭貼]      | ┌────────────────────────────────────┐ | ---------------------------- |
| 王小美 (編輯設定)  | │ [⛰️ 爬山] 2026/12/20（日）06:30    │ | (頭) 阿哲  14:20             |
|                    | │ 七星山主東峰晨爬＋冷水坑泡腳        │ | 週日冷水坑我開車，還可載 3 人 |
| [＋ 發起新活動]    | │ 📍 冷水坑遊客中心                   │ |                              |
|                    | │ 裝備建議：防風外套、1.5L 水、登山杖 │ | (頭) 小傑  14:22             |
| 運動類型篩選       | │                                    │ | +1！捷運劍潭站方便上車嗎？   |
| ● 全部活動    (5)  | │ 我的報名：[✅參加] [🤔待定] [❌不去]│ |                              |
| ○ ⛰️ 爬山     (2)  | │                                    │ |                  14:25 (我)  |
| ○ 🏃 馬拉松   (1)  | │ ✅ 參加 (6)：(頭)阿哲 (頭)小美 ... │ |         我也可以劍潭集合 🙌  |
| ○ 🔥 Harco    (1)  | │ 🤔 待定 (2)：(頭)阿凱 (頭)小芸     │ |                              |
| ○ 🏋️ 重訓     (1)  | │ ❌ 不參加 (1)：(頭)大衛            │ |                              |
| ○ 🎯 其他     (0)  | └────────────────────────────────────┘ |                              |
|                    | ┌────────────────────────────────────┐ | ---------------------------- |
| ------------------ | │ [🏃 馬拉松] 2027/01/10（日）05:30  │ | [ 輸入訊息...       ] [傳送] |
| [🔗 複製群組連結]  | │ 渣打馬拉松賽前河濱團練 21K          │ | (Enter 傳送 / Shift+Enter換行)|
| [🚪 登出帳號]      | └────────────────────────────────────┘ |                              |
+--------------------+----------------------------------------+------------------------------+
   左側固定欄 (240px)            中央活動主區 (彈性寬度)              右側常駐聊天室 (360px)
```

---

## 五、分階段開發里程碑與瀏覽器驗收清單

### 5.1 分階段開發里程碑（Milestones）

#### 🚀 第一階段：MVP 核心上線版（包含完整揪團、百岳/小百岳選單、三態報名、大廳＋單一活動討論串）
1. **基礎建設與資安架構**
   - 建立 Vite + React + TypeScript + Tailwind CSS 專案骨架（適配 GitHub Pages base 路徑）。
   - 建立 `.env.example`、`.gitignore`、Firebase 初始化模組與 `firestore.rules` / `firestore.indexes.json`。
2. **Google 登入閘門與個人設定**
   - 實作 Google OAuth 一鍵登入、首次群組通關密語驗證（SHA-256 伺服器規則核對）與 LINE 內建瀏覽器外部開啟引導（含 `?openExternalBrowser=1` 分享連結複製）。
   - 實作個人設定視窗：自由修改顯示名稱、挑選運動風預設頭貼、上傳手機/電腦圖片並透過 Canvas 自動壓縮。
3. **運動活動管理（含百岳/小百岳清單、自訂運動）與即時三態報名**
   - 內建完整 **台灣百岳（100 座）與台灣小百岳（100 座）結構化資料**。
   - 實作「發起活動 / 編輯活動」表單：
     - 類型支援 `爬山`、`馬拉松`、`Harco`、`重訓`、`其他`。
     - 選「爬山」時可切換搜尋**百岳 / 小百岳 / 自訂步道**；選「其他」時可**自行輸入運動名稱**。
   - 實作運動類型篩選器與每個活動的「參加 / 待定 / 不參加」即時切換，顯示各狀態人數與成員頭貼清單。
4. **雙層即時通訊（群組大廳 ＋ 單一活動專屬討論串）**
   - 實作共用即時聊天室元件，同時支援 `channelId = "lobby"`（群組大廳）與 `channelId = "activity_{activityId}"`（單一活動專屬討論串）。
   - 完成手機底部導覽（含活動詳情討論串切換）與桌機三欄常駐聊天室響應式佈局。
5. **GitHub Pages 自動化部署設定**
   - 建立 `.github/workflows/deploy.yml` 自動建置工作流程（透過 GitHub Repository Secrets 注入 `VITE_FIREBASE_*` 環境變數），並提供上線設定清單。

#### 🌟 第二階段：進階社群體驗版（MVP 穩定後迭代擴充）
1. **百岳 / 小百岳完登紀錄與統計徽章**
   - 依據成員曾標記「參加」且已完賽的爬山活動，在個人頁面統計已累積的百岳 / 小百岳座數清單。
2. **活動進階實用功能**
   - 新增「即將到來 / 歷史活動」分頁歸檔、Google Maps 地點一鍵導航按鈕、報名人數上限提醒，以及「加入手機行事曆（匯出 `.ics` / Google Calendar 連結）」。
3. **聊天室互動強化**
   - 支援「回覆特定訊息（Quote Reply）」、訊息表情符號快速按讚（👍 / 🔥 / 💪），以及各活動討論串未讀訊息紅點提示。
4. **PWA 手機桌面捷徑支援**
   - 加入 `manifest.webmanifest` 與圖示，讓朋友可將網站「加入主畫面」，獲得近似原生 App 的全螢幕操作體驗。

---

### 5.2 瀏覽器驗收清單（Browser Acceptance Checklist）

每一階段開發完成後，須於瀏覽器（含 Chrome DevTools 手機模擬與雙視窗無痕測試）逐項通過以下驗收：

- [ ] **資安與無金鑰寫死檢查**：確認程式碼庫中無任何寫死的 Firebase API Key 或明文通關密語；`.env.local` 未被 Git 追蹤；未輸入正確通關密語前，Firestore 直接拒絕任何資料讀取（`permission-denied` 已轉為繁體中文提示）。
- [ ] **全繁體中文介面檢查**：檢查所有標題、表單提示、按鈕、日期星期、空狀態與錯誤提示皆為自然台灣繁體中文，無殘留英文 placeholder 或系統錯誤碼。
- [ ] **個人設定與頭貼即時連動**：
  - [ ] 可切換內建預設運動頭貼，也可上傳一張數 MB 的原始照片並自動壓縮成功（檢查寫入 Firestore 之 Data URL 大小 `< 30KB`）。
  - [ ] 修改顯示名稱或頭貼後，活動報名名單與聊天室訊息上的名稱與頭貼均即時同步更新。
- [ ] **運動分類與專屬欄位檢查**：
  - [ ] 發起「爬山」活動時，可搜尋並選取台灣百岳（100 座）與台灣小百岳（100 座）清單，或切換為自訂步道。
  - [ ] 發起「Harco」、「馬拉松」、「重訓」活動正常顯示對應標籤；選取「其他」時必須輸入自訂運動名稱並正確顯示於活動卡片。
- [ ] **多人即時報名同步測試（開啟兩個不同帳號視窗並排實測）**：
  - [ ] A 視窗發起「Harco 團練」活動，B 視窗不需重新整理即在 1 秒內出現該活動卡。
  - [ ] A 與 B 分別切換「參加 / 待定 / 不參加」，雙方畫面上的各狀態人數統計與成員頭貼堆疊即時增減且不會互相覆蓋。
- [ ] **雙頻道即時聊天室（群組大廳 ＋ 單一活動討論串）與防 XSS 測試**：
  - [ ] A 與 B 在「群組大廳」及某活動的「專屬討論串」分別傳訊，確認訊息嚴格隔離於各自頻道、雙方即時同步，且重新整理後歷史訊息保留。
  - [ ] 嘗試傳送 `<script>alert(1)</script>` 或 `<img src=x onerror=alert(1)>`，確認畫面僅以純文字安全顯示，不觸發任何腳本。
- [ ] **手機優先（Mobile-First）與桌機 RWD 檢查**：
  - [ ] 在 `375×667`（iPhone SE）與 `390×844`（iPhone 14）視窗尺寸下無水平捲軸，報名按鈕與底部導覽列點擊區皆 `>= 44px`，輸入框字級 `>= 16px`。
  - [ ] 在 `1280×800` 以上桌機視窗下自動轉換為左導覽、中活動、右常駐聊天室的多欄佈局。
