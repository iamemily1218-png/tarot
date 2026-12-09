# Google 登入與每日限抽一次設定教學（Firebase）

本專案使用免費的 **Firebase Authentication（Google 登入）** 與 **Cloud Firestore（雲端紀錄每日抽牌）**，無需自行架設後端伺服器。請依以下 5 個步驟完成設定。

---

## 步驟 1：建立 Firebase 專案
1. 前往 [Firebase Console](https://console.firebase.google.com/) 並使用您的 Google 帳號登入。
2. 點選 **「新增專案（Add project）」**，輸入專案名稱（例如 `star-tarot`）。
3. Google Analytics 可自行決定是否開啟，按建立專案並等待完成。

---

## 步驟 2：開啟 Google 帳號登入
1. 在左側選單點選 **「建置（Build）」→「Authentication」**，按 **「開始使用（Get started）」**。
2. 切換到 **「登入方式（Sign-in method）」** 分頁，點選 **「Google」**。
3. 將右上角開關切為 **啟用**，選擇您的專案支援電子郵件（自己的 Gmail），按 **「儲存」**。

---

## 步驟 3：建立 Firestore 資料庫與防重抽安全規則
1. 在左側選單點選 **「建置（Build）」→「Firestore Database」**，按 **「建立資料庫（Create database）」**。
2. 地區選擇離台灣最近的 **asia-east1（台灣）**，安全規則先選 **「以正式版模式啟動」** 並建立。
3. 建立完成後，點上方 **「規則（Rules）」** 分頁，將全部內容替換成以下規則並按 **「發布（Publish）」**：

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /daily_draws/{docId} {
      // 僅允許登入者讀取自己今日的紀錄
      allow read: if request.auth != null
                  && docId.matches('^' + request.auth.uid + '_.*');

      // 僅允許登入者新增一次自己的紀錄，禁止修改或刪除（防止透過工具重抽）
      allow create: if request.auth != null
                    && docId.matches('^' + request.auth.uid + '_.*')
                    && request.resource.data.uid == request.auth.uid;

      allow update, delete: if false;
    }
  }
}
```

---

## 步驟 4：取得金鑰並貼進 `index.html`
1. 點選左上角齒輪 **「專案設定（Project settings）」** → 往下捲到 **「您的應用程式」**，點選網頁圖示 **`</>`**。
2. 輸入應用程式暱稱（例如 `tarot-web`），按 **「註冊應用程式」**。
3. 畫面上會出現一段 `firebaseConfig` 物件，複製裡面的 6 個欄位：
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `storageBucket`
   - `messagingSenderId`
   - `appId`
4. 打開 `D:\tarot\index.html`，搜尋 `FIREBASE_CONFIG`，把對應的值貼上取代原本的 `"YOUR_..."`。
5. （選用）若您自己測試時不想被「每天限抽 1 次」擋住，可以把自己的 Gmail 填進 `CONFIG.ADMIN_EMAILS`，例如：
   ```js
   ADMIN_EMAILS: ["yourname@gmail.com"]
   ```

---

## 步驟 5：測試與上線網域設定

> **重要提醒**：Google 登入基於安全性限制，**無法直接雙擊本機檔案（`file://...`）登入**，必須透過本機伺服器或正式網址開啟。

### 本機測試（Windows PowerShell）
在 `D:\tarot` 目錄打開終端機，執行以下任一指令啟動本機測試站：

```powershell
# 方法 A：使用 Python（多數電腦已內建）
cd D:\tarot
python -m http.server 8000
```

接著在瀏覽器打開 **`http://localhost:8000`** 即可測試 Google 登入與每日鎖定（`localhost` 已在 Firebase 預設授權清單中）。

### 正式上線（您的 GitHub Pages）
1. 網頁推送到 `https://github.com/iamemily1218-png/tarot` 並開啟 GitHub Pages 後，正式網址為：
   - **`https://iamemily1218-png.github.io/tarot/`**
2. 回到 Firebase Console → **Authentication → Settings → 授權網域（Authorized domains）**，點選 **「新增網域」** 並填入：
   - **`iamemily1218-png.github.io`**（不要加 `https://` 也不要加 `/tarot`）
3. **分享給 LINE 客人的小技巧**：
   - 在 LINE 傳送網址時，請傳 **`https://iamemily1218-png.github.io/tarot/?openExternalBrowser=1`**，LINE 會自動改用手機的 Safari／Chrome 開啟，避免內建瀏覽器擋住 Google 登入。
