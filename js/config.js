/* ============================================================
 * 網站設定、Firebase 金鑰與主題清單（SUBJECTS）
 * 新增／修改占卜主題、調整每日限抽次數或測試白名單請編輯此檔
 * ============================================================ */

const CONFIG = {
  IMAGE_DIR: "cards",
  ORACLE_DIR: "oracle",
  IMAGE_EXT: "jpeg",
  FALLBACK_EXT: "jpg",
  COVER_IMG: "cards/conver.jpeg",
  COVER_FALLBACK_IMG: "cards/cover.jpeg",
  SITE_URL: "https://iamemily1218-png.github.io/tarot/",
  // 每個帳號每日最多可抽幾個不同主題
  DAILY_MAX_SUBJECTS: 2,
  // 占卜師測試白名單：填在這裡的 Gmail 不受每日次數限制（例如 ["you@gmail.com"]）
  ADMIN_EMAILS: []
};

/* ============================================================
 * Firebase 設定區（請依照 FIREBASE_SETUP.md 教學貼上您的專案設定）
 * ============================================================ */
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCM43sue3RG81Wcl0fB2at71ZFDoXfPiB8",
  authDomain: "star-tarot-d1371.firebaseapp.com",
  projectId: "star-tarot-d1371",
  storageBucket: "star-tarot-d1371.firebasestorage.app",
  messagingSenderId: "475335010409",
  appId: "1:475335010409:web:f33ec283f0d1bfeaf19af8",
  measurementId: "G-F7QR4LRLSD"
};


function isPlaceholderFirebaseConfig() {
  return !FIREBASE_CONFIG.apiKey || FIREBASE_CONFIG.apiKey === "YOUR_API_KEY" || FIREBASE_CONFIG.projectId === "YOUR_PROJECT_ID";
}

function getTodayDateKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isAdminUser(user) {
  if (!user || !user.email) return false;
  return CONFIG.ADMIN_EMAILS.some(e => e.toLowerCase() === user.email.toLowerCase());
}

/* ============================================================
 * 主題清單設定（新增或修改主題只要改這裡即可，越後面的主題會自動排在最前面）
 * - id: 主題代號（不可重複，供每日各主題限抽一次使用）
 * - shortTitle: 顯示在縮圖上方的大標題
 * - fullTitle: 縮圖下方完整問題標題
 * - tags: 狀態標籤文字
 * - theme: 配色風格（cool / plum / crimson / amber / teal / warm）
 * - oracleFolder: 該主題對應的封面／感應牌資料夾（對應 oracle/XX/01.jpeg ~ 03.jpeg）
 * ============================================================ */
const DEFAULT_GROUP_LABELS = [
  "第一組・目前狀態與想法",
  "第二組・關係卡點與拉扯",
  "第三組・近期走向與指引"
];

const SUBJECTS = [
  {
    id: "subject01",
    shortTitle: "他真的能放下你嗎",
    fullTitle: "他真的能放下你嗎？他的真實想法是什麼？",
    tags: "斷聯｜拉扯｜卡頓｜冷戰",
    theme: "cool",
    oracleFolder: "02",
    groupLabels: ["第一組・他內心的真實想法", "第二組・放不下與拉扯點", "第三組・關係後續走向"]
  },
  {
    id: "subject02",
    shortTitle: "意難平！徹底結束了嗎",
    fullTitle: "意難平！你和他徹底結束了嗎？能否和好如初？他有喜歡別人嗎？接下來他有什麼打算？",
    tags: "塔羅測試｜愛情｜戀愛",
    theme: "plum",
    oracleFolder: "01",
    groupLabels: ["第一組・目前感情能量", "第二組・阻礙與外在變數", "第三組・能否和好與打算"]
  },
  {
    id: "subject03",
    shortTitle: "知道你戀愛了會怎樣",
    fullTitle: "如果他知道你戀愛了會怎樣？是什麼反應？回頭猛追？放任感情結束？假裝無所謂？",
    tags: "斷聯｜拉扯｜卡頓｜冷戰｜塔羅占卜",
    theme: "crimson",
    oracleFolder: "03",
    groupLabels: ["第一組・得知當下的反應", "第二組・內心隱藏的情緒", "第三組・後續行動與選擇"]
  },
  {
    id: "subject04",
    shortTitle: "48小時內會聯繫你嗎",
    fullTitle: "此刻他想聯繫你嗎？想不想見面？48小時內，他會忍不住聯繫你嗎？害不害怕你有新人？",
    tags: "塔羅測試｜愛情｜戀愛",
    theme: "amber",
    oracleFolder: "04",
    groupLabels: ["第一組・此刻想聯繫的衝動", "第二組・內心顧慮與在意點", "第三組・48小時互動訊號"]
  },
  {
    id: "subject05",
    shortTitle: "斷聯後誰更想對方",
    fullTitle: "斷聯後，你和他誰更想對方？他是在嘴硬死撐，還是真的放下了？他被什麼卡住了？",
    tags: "塔羅測試｜愛情｜戀愛",
    theme: "teal",
    oracleFolder: "05",
    groupLabels: ["第一組・雙方的想念程度", "第二組・卡住彼此的癥結", "第三組・破冰與轉機方向"]
  },
  {
    id: "subject06",
    shortTitle: "他心裡到底還有你嗎",
    fullTitle: "他心裡到底還有你嗎？還愛嗎？對你和關係的想法",
    tags: "曖昧｜愛情｜戀愛｜桃花｜塔羅占卜",
    theme: "warm",
    oracleFolder: "06",
    groupLabels: ["第一組・對你殘留的感情", "第二組・對這段關係的想法", "第三組・未來的發展指引"]
  },
  {
    id: "subject07",
    shortTitle: "他會主動打破僵局嗎",
    fullTitle: "他最近會主動打破僵局嗎？會主動服軟/認錯嗎？",
    tags: "斷聯｜拉扯｜卡頓｜冷戰｜塔羅占卜",
    theme: "cool",
    oracleFolder: "07",
    groupLabels: ["第一組・他對僵局的真實心態", "第二組・拉不下臉的顧慮卡點", "第三組・主動服軟與破冰走向"]
  }
];

function getOracleCardsForSubject(subj) {
  const folder = (subj && subj.oracleFolder) ? subj.oracleFolder : "01";
  return [1, 2, 3].map(order => {
    const pad = String(order).padStart(2, "0");
    return {
      type: "oracle",
      folder,
      order,
      pad,
      src: `${CONFIG.ORACLE_DIR}/${folder}/${pad}.${CONFIG.IMAGE_EXT}`,
      fallbackSrc: `${CONFIG.ORACLE_DIR}/${folder}/${pad}.${CONFIG.FALLBACK_EXT}`,
      name: `第 ${order} 張`
    };
  });
}


function getSubjectGroupLabels(subj) {
  return (subj && Array.isArray(subj.groupLabels) && subj.groupLabels.length === 3)
    ? subj.groupLabels
    : DEFAULT_GROUP_LABELS;
}
