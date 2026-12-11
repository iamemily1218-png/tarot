/* ============================================================
 * 傷心小棧（Hearts）主程式
 * 支援：Google 登入、單人對戰電腦、多人開房（真人等待頁／隊長開局）
 * ============================================================ */

const SUITS_ORDER = ["clubs", "diamonds", "spades", "hearts"];
const SUIT_META = {
  clubs:    { symbol: "♣", label: "梅花", isRed: false },
  diamonds: { symbol: "♦", label: "方塊", isRed: true },
  spades:   { symbol: "♠", label: "黑桃", isRed: false },
  hearts:   { symbol: "♥", label: "紅心", isRed: true }
};

const PASS_DIRECTIONS = [
  { offset: 1, label: "向左傳 3 張", short: "向左傳" },
  { offset: 3, label: "向右傳 3 張", short: "向右傳" },
  { offset: 2, label: "對面傳 3 張", short: "對面傳" },
  { offset: 0, label: "本局不傳牌", short: "不傳牌" }
];

const DEFAULT_AI_NAMES = ["電腦・阿星", "電腦・晨曦", "電腦・星月", "電腦・夜影"];
const TARGET_END_SCORE = 100;
const ROOM_COLLECTION = "hearts_rooms";
const IDLE_HINT_DELAY_MS = 7000;

let firebaseAuth = null;
let firebaseDb = null;
let isFirebaseReady = false;
let currentUser = null;

// 模式與房間狀態
let gameMode = "none"; // "none" | "solo" | "online"
let activeRoomCode = null;
let roomUnsubscribe = null;
let currentRoomData = null;
let mySeat = 0;
let pendingInviteRoomCode = null;
let lastRenderedTrickKey = "";
let lastToastSeq = 0;
let lastCollectKey = "";
let lastHostActionKey = "";

// 單人／共用牌局狀態
let seats = [];
let roundNumber = 1;
let totalScores = [0, 0, 0, 0];
let roundScores = [0, 0, 0, 0];
let roundHistory = [];
let hands = [[], [], [], []];
let phase = "idle"; // "passing" | "playing" | "resolving" | "round_end" | "match_end"
let selectedPassIds = new Set();
let hasSubmittedPass = false;
let receivedCardIds = new Set();
let heartsBroken = false;
let queenSpadesPlayed = false;
let trickNumber = 1;
let currentTurn = 0;
let currentTrick = []; // [{ player, card }]
let activeTimers = [];
let idleHintTimer = null;
let idleHintKey = "";
let isIdleHintActive = false;

// 玩家角色造型狀態
let myAvatarConfig = typeof HeartsAvatar !== "undefined" ? HeartsAvatar.loadSavedConfig() : null;
let draftAvatarConfig = myAvatarConfig ? { ...myAvatarConfig } : null;
let activeWardrobeTab = "hair";

// DOM 元素
const loginPanel = document.getElementById("loginPanel");
const googleLoginBtn = document.getElementById("googleLoginBtn");
const authStatusMsg = document.getElementById("authStatusMsg");
const authBar = document.getElementById("authBar");
const authUserPillBtn = document.getElementById("authUserPillBtn");
const authDollAvatar = document.getElementById("authDollAvatar");
const authAvatar = document.getElementById("authAvatar");
const authUserName = document.getElementById("authUserName");
const logoutBtn = document.getElementById("logoutBtn");
const openDressingBtn = document.getElementById("openDressingBtn");

const lobbyPanel = document.getElementById("lobbyPanel");
const lobbyAvatarPreview = document.getElementById("lobbyAvatarPreview");
const lobbyAvatarSummary = document.getElementById("lobbyAvatarSummary");
const lobbyDressingBtn = document.getElementById("lobbyDressingBtn");
const createRoomBtn = document.getElementById("createRoomBtn");
const joinRoomInput = document.getElementById("joinRoomInput");
const joinRoomBtn = document.getElementById("joinRoomBtn");
const startSoloBtn = document.getElementById("startSoloBtn");
const lobbyMsg = document.getElementById("lobbyMsg");

const waitingPanel = document.getElementById("waitingPanel");
const waitRoomCode = document.getElementById("waitRoomCode");
const copyRoomCodeBtn = document.getElementById("copyRoomCodeBtn");
const copyInviteLinkBtn = document.getElementById("copyInviteLinkBtn");
const waitingRoleDesc = document.getElementById("waitingRoleDesc");
const waitingSeatsGrid = document.getElementById("waitingSeatsGrid");
const waitingStatusNote = document.getElementById("waitingStatusNote");
const captainStartBtn = document.getElementById("captainStartBtn");
const leaveRoomBtn = document.getElementById("leaveRoomBtn");

const gameStage = document.getElementById("gameStage");
const backLobbyBtn = document.getElementById("backLobbyBtn");
const scoreHistoryBtn = document.getElementById("scoreHistoryBtn");
const newMatchBtn = document.getElementById("newMatchBtn");
const rulesBtn = document.getElementById("rulesBtn");

const roomBadgeChip = document.getElementById("roomBadgeChip");
const roundChip = document.getElementById("roundChip");
const passChip = document.getElementById("passChip");
const heartsChip = document.getElementById("heartsChip");
const tableStatusMsg = document.getElementById("tableStatusMsg");
const passActionBar = document.getElementById("passActionBar");
const passActionText = document.getElementById("passActionText");
const confirmPassBtn = document.getElementById("confirmPassBtn");
const arenaToast = document.getElementById("arenaToast");
const playerTurnHint = document.getElementById("playerTurnHint");

const roundModal = document.getElementById("roundModal");
const roundModalTitle = document.getElementById("roundModalTitle");
const roundModalSub = document.getElementById("roundModalSub");
const roundScoreBody = document.getElementById("roundScoreBody");
const nextRoundBtn = document.getElementById("nextRoundBtn");
const roundBackLobbyBtn = document.getElementById("roundBackLobbyBtn");

const historyModal = document.getElementById("historyModal");
const closeHistoryBtn = document.getElementById("closeHistoryBtn");
const historyScoreBody = document.getElementById("historyScoreBody");

const rulesModal = document.getElementById("rulesModal");
const closeRulesBtn = document.getElementById("closeRulesBtn");

const dressingModal = document.getElementById("dressingModal");
const closeDressingBtn = document.getElementById("closeDressingBtn");
const roomStage = document.getElementById("roomStage");
const dressingPreviewDoll = document.getElementById("dressingPreviewDoll");
const roomThemeTag = document.getElementById("roomThemeTag");
const randomAvatarBtn = document.getElementById("randomAvatarBtn");
const genderSwitchRow = document.getElementById("genderSwitchRow");
const wardrobeTabs = document.getElementById("wardrobeTabs");
const wardrobeContent = document.getElementById("wardrobeContent");
const cancelDressingBtn = document.getElementById("cancelDressingBtn");
const saveDressingBtn = document.getElementById("saveDressingBtn");

function scheduleTimer(fn, delay) {
  const id = setTimeout(() => {
    activeTimers = activeTimers.filter(t => t !== id);
    fn();
  }, delay);
  activeTimers.push(id);
  return id;
}

function clearAllTimers() {
  activeTimers.forEach(t => clearTimeout(t));
  activeTimers = [];
  clearIdleHint();
}

function clearIdleHint() {
  if (idleHintTimer) {
    clearTimeout(idleHintTimer);
    idleHintTimer = null;
  }
  idleHintKey = "";
  isIdleHintActive = false;
  if (confirmPassBtn) confirmPassBtn.classList.remove("is-hint-pulse");
  const handContainer = document.getElementById("viewHand0");
  if (handContainer) {
    handContainer.querySelectorAll(".is-hint-jump").forEach(el => {
      el.classList.remove("is-hint-jump");
      el.style.removeProperty("--hint-delay");
    });
  }
}

function getCurrentIdleHintKey() {
  if (gameMode === "none") return "";
  if (phase === "passing" && !hasSubmittedPass) {
    return `passing_${roundNumber}_${selectedPassIds.size}`;
  }
  if (phase === "playing" && currentTurn === mySeat) {
    return `playing_${roundNumber}_${trickNumber}_${currentTrick.length}_${mySeat}`;
  }
  return "";
}

function applyIdleHintVisuals() {
  if (!isIdleHintActive) return;
  const handContainer = document.getElementById("viewHand0");
  if (!handContainer) return;

  if (phase === "passing" && !hasSubmittedPass) {
    if (selectedPassIds.size < 3) {
      const candidates = handContainer.querySelectorAll(".playing-card.is-playable:not(.is-selected)");
      candidates.forEach((el, idx) => {
        el.style.setProperty("--hint-delay", `${Math.min(idx, 10) * 65}ms`);
        el.classList.add("is-hint-jump");
      });
    } else if (confirmPassBtn && !confirmPassBtn.disabled) {
      confirmPassBtn.classList.add("is-hint-pulse");
    }
  } else if (phase === "playing" && currentTurn === mySeat) {
    const candidates = handContainer.querySelectorAll(".playing-card.is-playable");
    candidates.forEach((el, idx) => {
      el.style.setProperty("--hint-delay", `${Math.min(idx, 10) * 65}ms`);
      el.classList.add("is-hint-jump");
    });
  }
}

function syncIdleHintTimer() {
  const nextKey = getCurrentIdleHintKey();
  if (!nextKey) {
    clearIdleHint();
    return;
  }

  if (nextKey === idleHintKey) {
    if (isIdleHintActive) {
      applyIdleHintVisuals();
    }
    return;
  }

  clearIdleHint();
  idleHintKey = nextKey;
  idleHintTimer = setTimeout(() => {
    idleHintTimer = null;
    if (getCurrentIdleHintKey() !== nextKey) return;
    isIdleHintActive = true;
    applyIdleHintVisuals();
  }, IDLE_HINT_DELAY_MS);
}

function playSound(type) {
  if (typeof TarotAudio === "undefined") return;
  try {
    if (type === "flip") TarotAudio.playFlip();
    else if (type === "select") TarotAudio.playSelect();
    else if (type === "cardHover") TarotAudio.playCardHover();
    else if (type === "hover") TarotAudio.playHover();
    else if (type === "complete") TarotAudio.playComplete();
    else if (type === "shuffle") TarotAudio.playShuffle();
  } catch (e) {}
}

let toastTimer = null;
function showArenaToast(text) {
  if (!arenaToast || !text) return;
  clearTimeout(toastTimer);
  arenaToast.textContent = text;
  arenaToast.classList.add("is-show");
  toastTimer = setTimeout(() => {
    arenaToast.classList.remove("is-show");
  }, 1500);
}

function getSeatName(seatIdx) {
  return (seats[seatIdx] && seats[seatIdx].name) ? seats[seatIdx].name : DEFAULT_AI_NAMES[seatIdx];
}

function isRoomHost() {
  return gameMode === "online" && currentRoomData && currentUser && currentRoomData.hostUid === currentUser.uid;
}

function seatToView(seatIdx) {
  return (seatIdx - mySeat + 4) % 4;
}

function viewToSeat(viewIdx) {
  return (mySeat + viewIdx) % 4;
}

function handsArrayToMap(handsArr) {
  return {
    "0": handsArr[0] || [],
    "1": handsArr[1] || [],
    "2": handsArr[2] || [],
    "3": handsArr[3] || []
  };
}

function handsMapToArray(handsMap) {
  if (!handsMap) return [[], [], [], []];
  return [
    Array.isArray(handsMap["0"]) ? handsMap["0"] : [],
    Array.isArray(handsMap["1"]) ? handsMap["1"] : [],
    Array.isArray(handsMap["2"]) ? handsMap["2"] : [],
    Array.isArray(handsMap["3"]) ? handsMap["3"] : []
  ];
}

function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function getUserDisplayName(user) {
  if (!user) return "你（本機測試）";
  return user.displayName || (user.email ? user.email.split("@")[0] : "玩家");
}

function updateRoomUrlParam(code) {
  if (window.location.protocol === "file:") return;
  try {
    const url = new URL(window.location.href);
    if (code) url.searchParams.set("room", code);
    else url.searchParams.delete("room");
    window.history.replaceState(null, "", url.pathname + url.search);
  } catch (e) {}
}

function showScreen(screenName) {
  loginPanel.style.display = screenName === "login" ? "flex" : "none";
  lobbyPanel.style.display = screenName === "lobby" ? "flex" : "none";
  waitingPanel.style.display = screenName === "waiting" ? "flex" : "none";
  gameStage.style.display = screenName === "game" ? "flex" : "none";

  const inGame = screenName === "game";
  if (openDressingBtn) openDressingBtn.style.display = screenName !== "login" ? "inline-block" : "none";
  backLobbyBtn.style.display = inGame ? "inline-block" : "none";
  scoreHistoryBtn.style.display = inGame ? "inline-block" : "none";
  newMatchBtn.style.display = (inGame && (gameMode === "solo" || isRoomHost())) ? "inline-block" : "none";
}

/* ============================================================
 * 星空造型小房間（紙娃娃換裝＋記憶＋即時同步）
 * ============================================================ */
function getSeatAvatarConfig(seatIdx) {
  if (typeof HeartsAvatar === "undefined") return null;
  const seatObj = seats[seatIdx];
  if (seatObj && seatObj.avatar) {
    return HeartsAvatar.sanitizeConfig(seatObj.avatar);
  }
  if (seatIdx === mySeat && (!seatObj || seatObj.type === "human") && myAvatarConfig) {
    return myAvatarConfig;
  }
  return HeartsAvatar.getAiPreset(seatIdx);
}

function formatAvatarSummary(cfg) {
  if (typeof HeartsAvatar === "undefined" || !cfg) return "";
  const outfit = HeartsAvatar.OUTFITS.find(x => x.id === cfg.outfit);
  const hat = HeartsAvatar.HATS.find(x => x.id === cfg.hat);
  const room = HeartsAvatar.getRoomMeta(cfg.room);
  const parts = [outfit ? outfit.label : ""];
  if (hat && hat.id !== "none") parts.push(hat.label);
  if (room) parts.push(room.label);
  return parts.filter(Boolean).join("・");
}

function refreshMyAvatarDisplays() {
  if (typeof HeartsAvatar === "undefined" || !myAvatarConfig) return;
  const avatarHtml = HeartsAvatar.renderAvatarHtml(myAvatarConfig, { mode: "portrait" });
  const roomMeta = HeartsAvatar.getRoomMeta(myAvatarConfig.room);

  if (authDollAvatar) {
    authDollAvatar.innerHTML = avatarHtml;
    authDollAvatar.style.borderColor = roomMeta.ringColor || "";
    authDollAvatar.style.display = "inline-flex";
  }
  if (authAvatar) {
    authAvatar.style.display = "none";
  }
  if (lobbyAvatarPreview) {
    lobbyAvatarPreview.innerHTML = avatarHtml;
    lobbyAvatarPreview.style.borderColor = roomMeta.ringColor || "";
  }
  if (lobbyAvatarSummary) {
    lobbyAvatarSummary.textContent = formatAvatarSummary(myAvatarConfig);
  }

  if (gameMode === "solo" && seats[0]) {
    seats[0].avatar = { ...myAvatarConfig };
    updateScoreDisplays();
  }
}

async function syncMyAvatarToOnlineRoom() {
  if (gameMode !== "online" || !activeRoomCode || !firebaseDb || !currentUser || !myAvatarConfig) return;
  try {
    const roomRef = firebaseDb.collection(ROOM_COLLECTION).doc(activeRoomCode);
    await firebaseDb.runTransaction(async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists) return;
      const data = snap.data();
      const curSeats = Array.isArray(data.seats) ? data.seats.map(s => ({ ...s })) : [];
      const idx = curSeats.findIndex(s => s.uid === currentUser.uid);
      if (idx === -1) return;
      curSeats[idx] = { ...curSeats[idx], avatar: { ...myAvatarConfig } };
      tx.update(roomRef, {
        seats: curSeats,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    });
  } catch (err) {
    console.error("同步人偶造型失敗：", err);
  }
}

function renderDressingPreview() {
  if (typeof HeartsAvatar === "undefined" || !draftAvatarConfig) return;
  const roomMeta = HeartsAvatar.getRoomMeta(draftAvatarConfig.room);
  if (roomStage) {
    roomStage.className = `room-stage theme-${roomMeta.id}${roomMeta.isStarry ? " is-starry-scene" : ""}`;
    roomStage.style.setProperty("--sky-top", roomMeta.skyTop || "#74c2f7");
    roomStage.style.setProperty("--sky-mid", roomMeta.skyMid || "#bae4ff");
    roomStage.style.setProperty("--sky-bot", roomMeta.skyBot || "#e8f8ff");
    roomStage.style.setProperty("--hill-back", roomMeta.hillBack || "#9be58b");
    roomStage.style.setProperty("--hill-front", roomMeta.hillFront || "#6ac970");
    roomStage.style.setProperty("--stage-border", roomMeta.ringColor || "rgba(255, 255, 255, 0.7)");
  }
  if (roomThemeTag) {
    roomThemeTag.textContent = roomMeta.label;
  }
  if (dressingPreviewDoll) {
    dressingPreviewDoll.innerHTML = HeartsAvatar.renderAvatarHtml(draftAvatarConfig, { mode: "full" });
  }
}

function renderWardrobeTab() {
  if (typeof HeartsAvatar === "undefined" || !wardrobeContent || !draftAvatarConfig) return;

  if (genderSwitchRow) {
    genderSwitchRow.querySelectorAll(".gender-btn").forEach(btn => {
      btn.classList.toggle("is-active", btn.dataset.gender === draftAvatarConfig.gender);
    });
  }

  if (wardrobeTabs) {
    wardrobeTabs.querySelectorAll(".wardrobe-tab").forEach(btn => {
      btn.classList.toggle("is-active", btn.dataset.tab === activeWardrobeTab);
    });
  }

  const makeHairOptionGrid = (list) => `
    <div class="wardrobe-grid">
      ${list.map(item => {
        const selected = draftAvatarConfig.hair === item.id;
        const hairSvg = HeartsAvatar.renderHairPreviewSvg(item.id, draftAvatarConfig.hairColor);
        return `
          <button type="button" class="wardrobe-item${selected ? " is-selected" : ""}" data-field="hair" data-val="${item.id}">
            <span class="part-preview-box">${hairSvg}</span>
            <span>${item.label}</span>
          </button>
        `;
      }).join("")}
    </div>
  `;

  const makeOutfitOptionGrid = (list) => `
    <div class="wardrobe-grid">
      ${list.map(item => {
        const selected = draftAvatarConfig.outfit === item.id;
        const outfitSvg = HeartsAvatar.renderOutfitPreviewSvg(item.id, draftAvatarConfig.skin);
        return `
          <button type="button" class="wardrobe-item${selected ? " is-selected" : ""}" data-field="outfit" data-val="${item.id}">
            <span class="part-preview-box">${outfitSvg}</span>
            <span>${item.label}</span>
          </button>
        `;
      }).join("")}
    </div>
  `;

  const makeEyesOptionGrid = (list) => `
    <div class="wardrobe-grid">
      ${list.map(item => {
        const selected = draftAvatarConfig.face === item.id;
        const eyesSvg = HeartsAvatar.renderEyesPreviewSvg(item.id, draftAvatarConfig.gender, draftAvatarConfig.eyeColor);
        return `
          <button type="button" class="wardrobe-item${selected ? " is-selected" : ""}" data-field="face" data-val="${item.id}">
            <span class="eyes-preview-box">${eyesSvg}</span>
            <span>${item.label}</span>
          </button>
        `;
      }).join("")}
    </div>
  `;

  const makeSwatches = (field, list, colorProp = "base", showLabel = true) => `
    <div class="swatch-row">
      ${list.map(item => {
        const selected = draftAvatarConfig[field] === item.id;
        return `
          <button type="button" class="swatch-btn${showLabel ? "" : " is-dot-only"}${selected ? " is-selected" : ""}" data-field="${field}" data-val="${item.id}" title="${item.label}" aria-label="${item.label}">
            <span class="swatch-dot" style="background: ${item[colorProp]};"></span>
            ${showLabel ? `<span>${item.label}</span>` : ""}
          </button>
        `;
      }).join("")}
    </div>
  `;

  const isBoy = draftAvatarConfig.gender === "boy";
  let html = "";

  if (activeWardrobeTab === "hair") {
    const genderHairs = HeartsAvatar.HAIRSTYLES.filter(h => h.group === draftAvatarConfig.gender);
    html = `
      <div>
        <div class="wardrobe-group-title">髮色（8 色立體漸層）</div>
        ${makeSwatches("hairColor", HeartsAvatar.HAIR_COLORS, "base")}
      </div>
      <div>
        <div class="wardrobe-group-title">${isBoy ? "男生專屬髮型（6 款）" : "女生專屬髮型（9 款）"}</div>
        ${makeHairOptionGrid(genderHairs)}
      </div>
    `;
  } else if (activeWardrobeTab === "face") {
    html = `
      <div>
        <div class="wardrobe-group-title">膚色</div>
        ${makeSwatches("skin", HeartsAvatar.SKINS, "base", false)}
      </div>
      <div>
        <div class="wardrobe-group-title">瞳色</div>
        ${makeSwatches("eyeColor", HeartsAvatar.EYE_COLORS, "glow", false)}
      </div>
      <div>
        <div class="wardrobe-group-title">眼睛與表情（6 款）</div>
        ${makeEyesOptionGrid(HeartsAvatar.FACES)}
      </div>
    `;
  } else if (activeWardrobeTab === "outfit") {
    const genderOutfits = HeartsAvatar.OUTFITS.filter(o => o.group === draftAvatarConfig.gender);
    html = `
      <div>
        <div class="wardrobe-group-title">${isBoy ? "男生服裝風格（12 款・自動搭配對應帽子）" : "女生服裝風格（12 款・自動搭配對應帽子）"}</div>
        ${makeOutfitOptionGrid(genderOutfits)}
      </div>
    `;
  } else if (activeWardrobeTab === "room") {
    html = `
      <div>
        <div class="wardrobe-group-title">室外與星空背景色（共 18 色）</div>
        ${makeSwatches("room", HeartsAvatar.ROOMS, "auraBg", false)}
      </div>
    `;
  }

  wardrobeContent.innerHTML = html;
  wardrobeContent.querySelectorAll("[data-field]").forEach(btn => {
    btn.addEventListener("click", () => {
      const field = btn.dataset.field;
      const val = btn.dataset.val;
      if (!field || !val) return;
      draftAvatarConfig[field] = val;
      if (field === "outfit") {
        const picked = HeartsAvatar.OUTFITS.find(o => o.id === val);
        if (picked && picked.hat) {
          draftAvatarConfig.hat = picked.hat;
        }
      }
      playSound("select");
      renderDressingPreview();
      renderWardrobeTab();
    });
  });
}

function openDressingRoom() {
  if (typeof HeartsAvatar === "undefined") return;
  draftAvatarConfig = { ...(myAvatarConfig || HeartsAvatar.loadSavedConfig()) };
  renderDressingPreview();
  renderWardrobeTab();
  openModal(dressingModal);
}

function saveDressingRoom() {
  if (typeof HeartsAvatar === "undefined" || !draftAvatarConfig) return;
  myAvatarConfig = HeartsAvatar.saveConfig(draftAvatarConfig);
  playSound("complete");
  refreshMyAvatarDisplays();
  syncMyAvatarToOnlineRoom();
  closeModal(dressingModal);
  if (gameMode === "solo" || gameMode === "online") {
    showArenaToast("✨ 已換上新造型！");
  }
}

/* ============================================================
 * 卡牌與規則工具函式
 * ============================================================ */
function rankLabel(rank) {
  if (rank === 11) return "J";
  if (rank === 12) return "Q";
  if (rank === 13) return "K";
  if (rank === 14) return "A";
  return String(rank);
}

function isQueenOfSpades(card) {
  return card.suit === "spades" && card.rank === 12;
}

function cardPoints(card) {
  if (card.suit === "hearts") return 1;
  if (isQueenOfSpades(card)) return 13;
  return 0;
}

function createShuffledDeck() {
  const deck = [];
  for (const suit of SUITS_ORDER) {
    for (let rank = 2; rank <= 14; rank++) {
      deck.push({ id: `${suit}_${rank}`, suit, rank });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function sortHand(hand) {
  hand.sort((a, b) => {
    const suitDiff = SUITS_ORDER.indexOf(a.suit) - SUITS_ORDER.indexOf(b.suit);
    if (suitDiff !== 0) return suitDiff;
    return a.rank - b.rank;
  });
}

function getPassInfo(roundNum) {
  return PASS_DIRECTIONS[(roundNum - 1) % 4];
}

function getLegalCardsFromState(playerHand, trickNum, trickList, isHeartsBroken) {
  if (!playerHand || !playerHand.length) return [];

  if (trickNum === 1 && trickList.length === 0) {
    const twoClubs = playerHand.find(c => c.suit === "clubs" && c.rank === 2);
    return twoClubs ? [twoClubs] : [...playerHand];
  }

  if (trickList.length === 0) {
    if (isHeartsBroken) return [...playerHand];
    const nonHearts = playerHand.filter(c => c.suit !== "hearts");
    return nonHearts.length ? nonHearts : [...playerHand];
  }

  const leadSuit = trickList[0].card.suit;
  const sameSuit = playerHand.filter(c => c.suit === leadSuit);
  if (sameSuit.length) return sameSuit;

  if (trickNum === 1) {
    const nonPointCards = playerHand.filter(c => cardPoints(c) === 0);
    return nonPointCards.length ? nonPointCards : [...playerHand];
  }

  return [...playerHand];
}

function getLegalCards(playerIdx) {
  return getLegalCardsFromState(hands[playerIdx], trickNumber, currentTrick, heartsBroken);
}

/* ============================================================
 * 電腦 AI 策略（傳牌 + 出牌）
 * ============================================================ */
function aiChoosePassCardsFromHand(handInput) {
  const hand = [...handInput];
  const suitCounts = { clubs: 0, diamonds: 0, spades: 0, hearts: 0 };
  hand.forEach(c => { suitCounts[c.suit]++; });

  const scored = hand.map(card => {
    let danger = card.rank;
    if (isQueenOfSpades(card)) danger += 60;
    else if (card.suit === "spades" && card.rank >= 13) danger += 45;
    else if (card.suit === "hearts" && card.rank >= 11) danger += 24;
    else if (card.suit === "hearts") danger += 8;
    if ((card.suit === "clubs" || card.suit === "diamonds") && suitCounts[card.suit] <= 3 && card.rank >= 10) {
      danger += 18;
    }
    if (card.suit === "clubs" && card.rank === 2) danger -= 6;
    return { card, danger };
  });

  scored.sort((a, b) => b.danger - a.danger);
  return scored.slice(0, 3).map(x => x.card);
}

function aiChooseCardFromState(playerHand, trickNum, trickList, isHeartsBroken, isQSPlayed) {
  const legal = getLegalCardsFromState(playerHand, trickNum, trickList, isHeartsBroken);
  if (legal.length === 1) return legal[0];

  if (trickList.length === 0) {
    const safeLeads = legal.filter(c => {
      if (c.suit === "hearts") return false;
      if (c.suit === "spades" && c.rank >= 12) return false;
      return true;
    });
    if (safeLeads.length) {
      const lowSpades = safeLeads.filter(c => c.suit === "spades" && c.rank <= 11);
      const hasQS = playerHand.some(isQueenOfSpades);
      if (!isQSPlayed && !hasQS && lowSpades.length && Math.random() < 0.45) {
        lowSpades.sort((a, b) => a.rank - b.rank);
        return lowSpades[0];
      }
      safeLeads.sort((a, b) => a.rank - b.rank);
      return safeLeads[0];
    }
    const sorted = [...legal].sort((a, b) => a.rank - b.rank);
    return sorted[0];
  }

  const leadSuit = trickList[0].card.suit;
  const isFollowing = legal[0].suit === leadSuit;

  if (isFollowing) {
    const highestOnTable = Math.max(
      ...trickList.filter(x => x.card.suit === leadSuit).map(x => x.card.rank)
    );
    const trickPts = trickList.reduce((sum, x) => sum + cardPoints(x.card), 0);
    const isLastPlayer = trickList.length === 3;

    if (leadSuit === "spades" && highestOnTable >= 13) {
      const qs = legal.find(isQueenOfSpades);
      if (qs) return qs;
    }

    if (isLastPlayer && trickPts === 0) {
      const safeHigh = legal.filter(c => !isQueenOfSpades(c));
      if (safeHigh.length) {
        safeHigh.sort((a, b) => b.rank - a.rank);
        return safeHigh[0];
      }
    }

    const underCards = legal.filter(c => c.rank < highestOnTable);
    if (underCards.length) {
      underCards.sort((a, b) => b.rank - a.rank);
      return underCards[0];
    }

    const nonQS = legal.filter(c => !isQueenOfSpades(c));
    const pool = nonQS.length ? nonQS : legal;
    if (isLastPlayer) {
      pool.sort((a, b) => b.rank - a.rank);
      return pool[0];
    }
    pool.sort((a, b) => a.rank - b.rank);
    return pool[0];
  }

  const qs = legal.find(isQueenOfSpades);
  if (qs) return qs;

  if (!isQSPlayed) {
    const highSpades = legal.filter(c => c.suit === "spades" && c.rank >= 13);
    if (highSpades.length) {
      highSpades.sort((a, b) => b.rank - a.rank);
      return highSpades[0];
    }
  }

  const hearts = legal.filter(c => c.suit === "hearts");
  if (hearts.length) {
    hearts.sort((a, b) => b.rank - a.rank);
    return hearts[0];
  }

  const byRankDesc = [...legal].sort((a, b) => b.rank - a.rank);
  return byRankDesc[0];
}

/* ============================================================
 * 牌桌 UI 渲染（視角自動旋轉：自己永遠坐在 viewSeat0）
 * ============================================================ */
function createCardElement(card) {
  const meta = SUIT_META[card.suit];
  const rText = rankLabel(card.rank);
  const el = document.createElement("div");
  el.className = `playing-card${meta.isRed ? " is-red" : ""}${isQueenOfSpades(card) ? " is-qs" : ""}`;
  el.dataset.cardId = card.id;
  el.innerHTML = `
    <div class="card-corner">
      <span class="card-rank">${rText}</span>
      <span class="card-suit-sm">${meta.symbol}</span>
    </div>
    <div class="card-suit-center">${meta.symbol}</div>
    <div class="card-corner card-corner-bottom">
      <span class="card-rank">${rText}</span>
      <span class="card-suit-sm">${meta.symbol}</span>
    </div>
  `;
  return el;
}

function updateScoreDisplays() {
  for (let v = 0; v < 4; v++) {
    const seatIdx = viewToSeat(v);
    const avatarEl = document.getElementById(`viewAvatar${v}`);
    const nameEl = document.getElementById(`viewName${v}`);
    const rsEl = document.getElementById(`viewRoundScore${v}`);
    const tsEl = document.getElementById(`viewTotalScore${v}`);
    const seatEl = document.getElementById(`viewSeat${v}`);

    const seatObj = seats[seatIdx];
    const crown = (gameMode === "online" && currentRoomData && seatObj && seatObj.uid === currentRoomData.hostUid) ? " 👑" : "";
    if (avatarEl && typeof HeartsAvatar !== "undefined") {
      const cfg = getSeatAvatarConfig(seatIdx);
      const roomMeta = HeartsAvatar.getRoomMeta(cfg.room);
      avatarEl.style.setProperty("--avatar-ring", roomMeta.ringColor || "rgba(245, 226, 176, 0.7)");
      avatarEl.innerHTML = HeartsAvatar.renderAvatarHtml(cfg, { mode: "portrait" });
    }
    if (nameEl) nameEl.textContent = `${getSeatName(seatIdx)}${crown}`;
    if (rsEl) rsEl.textContent = String(roundScores[seatIdx] || 0);
    if (tsEl) tsEl.textContent = String(totalScores[seatIdx] || 0);
    if (seatEl) {
      seatEl.classList.toggle("is-active-turn", phase === "playing" && currentTurn === seatIdx);
    }
  }
}

function updateStatusChips(statusText) {
  const passInfo = getPassInfo(roundNumber);
  if (gameMode === "online" && activeRoomCode) {
    roomBadgeChip.textContent = `房號 ${activeRoomCode}`;
    roomBadgeChip.style.display = "inline-flex";
  } else {
    roomBadgeChip.style.display = "none";
  }
  roundChip.textContent = `第 ${roundNumber} 局`;
  passChip.textContent = `傳牌：${passInfo.short}`;
  heartsChip.textContent = heartsBroken ? "紅心：已破冰 ♥" : "紅心：未破冰";
  heartsChip.classList.toggle("is-broken", heartsBroken);
  if (typeof statusText === "string") {
    tableStatusMsg.textContent = statusText;
  }
}

function renderOpponentHands() {
  for (let v = 1; v <= 3; v++) {
    const seatIdx = viewToSeat(v);
    const container = document.getElementById(`viewHand${v}`);
    if (!container) continue;
    const count = (hands[seatIdx] || []).length;
    container.innerHTML = "";
    for (let i = 0; i < count; i++) {
      const back = document.createElement("div");
      back.className = "ai-card-back";
      container.appendChild(back);
    }
  }
}

function renderPlayerHand() {
  const container = document.getElementById("viewHand0");
  if (!container) return;
  container.innerHTML = "";

  const myHand = hands[mySeat] || [];
  const legalIds = (phase === "playing" && currentTurn === mySeat)
    ? new Set(getLegalCards(mySeat).map(c => c.id))
    : new Set();

  myHand.forEach(card => {
    const el = createCardElement(card);
    if (receivedCardIds.has(card.id)) {
      el.classList.add("is-received");
    }

    if (phase === "passing") {
      if (!hasSubmittedPass) {
        el.classList.add("is-playable");
        if (selectedPassIds.has(card.id)) {
          el.classList.add("is-selected");
        }
        el.addEventListener("mouseenter", () => playSound("cardHover"));
        el.addEventListener("click", () => handlePassCardToggle(card.id));
      } else {
        if (selectedPassIds.has(card.id)) {
          el.classList.add("is-selected");
        } else {
          el.classList.add("is-disabled");
        }
      }
    } else if (phase === "playing" && currentTurn === mySeat) {
      if (legalIds.has(card.id)) {
        el.classList.add("is-playable");
        el.addEventListener("mouseenter", () => playSound("cardHover"));
        el.addEventListener("click", () => handlePlayerPlayCard(card));
      } else {
        el.classList.add("is-disabled");
      }
    }

    container.appendChild(el);
  });

  if (phase === "passing") {
    const passInfo = getPassInfo(roundNumber);
    playerTurnHint.textContent = hasSubmittedPass
      ? "已選定 3 張牌，等待其他真人完成傳牌…"
      : `請點選 3 張要${passInfo.short}的牌`;
  } else if (phase === "playing" && currentTurn === mySeat) {
    playerTurnHint.textContent = (trickNumber === 1 && currentTrick.length === 0)
      ? "輪到你先手：請出梅花 2 (2♣)"
      : "輪到你出牌！";
  } else if (phase === "playing") {
    playerTurnHint.textContent = `等待 ${getSeatName(currentTurn)} 出牌…`;
  } else {
    playerTurnHint.textContent = "";
  }

  syncIdleHintTimer();
}

function renderTrickArena(animateNewest = true) {
  const newTrickKey = currentTrick.map(t => `${t.player}:${t.card.id}`).join("|");
  const isChanged = newTrickKey !== lastRenderedTrickKey;
  lastRenderedTrickKey = newTrickKey;

  const slotClasses = ["slot-bottom", "slot-left", "slot-top", "slot-right"];
  for (let v = 0; v < 4; v++) {
    const slot = document.getElementById(`viewTrickSlot${v}`);
    if (!slot) continue;
    slot.className = `trick-slot ${slotClasses[v]}`;
    slot.innerHTML = "";
  }

  currentTrick.forEach(({ player, card }, idx) => {
    const v = seatToView(player);
    const slot = document.getElementById(`viewTrickSlot${v}`);
    if (slot) {
      const cardEl = createCardElement(card);
      if (animateNewest && isChanged && idx === currentTrick.length - 1) {
        cardEl.classList.add("is-fresh");
      }
      slot.appendChild(cardEl);
    }
  });
}

function renderAll(statusText) {
  updateScoreDisplays();
  updateStatusChips(statusText);
  renderOpponentHands();
  renderPlayerHand();
  renderTrickArena(true);
}

/* ============================================================
 * 建立新局共用資料產生器
 * ============================================================ */
function buildNewRoundState(nextRoundNum, prevTotals, prevHistory) {
  const deck = createShuffledDeck();
  const dealt = [[], [], [], []];
  for (let i = 0; i < 52; i++) {
    dealt[i % 4].push(deck[i]);
  }
  dealt.forEach(sortHand);

  const passInfo = getPassInfo(nextRoundNum);
  let starter = 0;
  for (let p = 0; p < 4; p++) {
    if (dealt[p].some(c => c.suit === "clubs" && c.rank === 2)) {
      starter = p;
      break;
    }
  }

  return {
    roundNumber: nextRoundNum,
    totalScores: [...prevTotals],
    roundScores: [0, 0, 0, 0],
    roundHistory: [...prevHistory],
    hands: dealt,
    status: passInfo.offset === 0 ? "playing" : "passing",
    heartsBroken: false,
    queenSpadesPlayed: false,
    trickNumber: 1,
    currentTurn: starter,
    currentTrick: [],
    passPicks: { "0": null, "1": null, "2": null, "3": null },
    receivedMap: { "0": [], "1": [], "2": [], "3": [] },
    lastTrickWinner: null,
    statusText: passInfo.offset === 0
      ? "本局不傳牌，由持有梅花 2 的玩家先出"
      : `請從手牌選擇 3 張牌${passInfo.short}`
  };
}

/* ============================================================
 * 單人對戰模式（Solo）
 * ============================================================ */
function startSoloMatch() {
  cleanupOnlineRoom(false);
  clearAllTimers();
  closeModal(roundModal);
  closeModal(historyModal);

  gameMode = "solo";
  mySeat = 0;
  seats = [
    { type: "human", uid: currentUser ? currentUser.uid : "local", name: getUserDisplayName(currentUser), photoURL: "", avatar: myAvatarConfig ? { ...myAvatarConfig } : null },
    { type: "ai", uid: null, name: DEFAULT_AI_NAMES[1], photoURL: "", avatar: typeof HeartsAvatar !== "undefined" ? HeartsAvatar.getAiPreset(1) : null },
    { type: "ai", uid: null, name: DEFAULT_AI_NAMES[2], photoURL: "", avatar: typeof HeartsAvatar !== "undefined" ? HeartsAvatar.getAiPreset(2) : null },
    { type: "ai", uid: null, name: DEFAULT_AI_NAMES[3], photoURL: "", avatar: typeof HeartsAvatar !== "undefined" ? HeartsAvatar.getAiPreset(3) : null }
  ];
  roundNumber = 1;
  totalScores = [0, 0, 0, 0];
  roundHistory = [];

  showScreen("game");
  startSoloRound(1);
}

function startSoloRound(num) {
  clearAllTimers();
  closeModal(roundModal);

  const st = buildNewRoundState(num, totalScores, roundHistory);
  roundNumber = st.roundNumber;
  roundScores = st.roundScores;
  hands = st.hands;
  phase = st.status;
  heartsBroken = false;
  queenSpadesPlayed = false;
  trickNumber = 1;
  currentTurn = st.currentTurn;
  currentTrick = [];
  selectedPassIds.clear();
  hasSubmittedPass = false;
  receivedCardIds.clear();
  lastRenderedTrickKey = "";
  playSound("shuffle");

  if (phase === "passing") {
    const passInfo = getPassInfo(roundNumber);
    passActionBar.style.display = "flex";
    passActionText.textContent = `${passInfo.label}（已選 0 / 3 張）`;
    confirmPassBtn.disabled = true;
    confirmPassBtn.style.display = "inline-block";
    renderAll(st.statusText);
  } else {
    passActionBar.style.display = "none";
    renderAll(st.statusText);
    if (currentTurn !== mySeat) {
      scheduleSoloAITurn();
    }
  }
}

function executeSoloPass() {
  const passInfo = getPassInfo(roundNumber);
  const offset = passInfo.offset;

  const outgoing = [[], [], [], []];
  outgoing[0] = hands[0].filter(c => selectedPassIds.has(c.id));
  for (let p = 1; p <= 3; p++) {
    outgoing[p] = aiChoosePassCardsFromHand(hands[p]);
  }

  for (let p = 0; p < 4; p++) {
    const outIds = new Set(outgoing[p].map(c => c.id));
    hands[p] = hands[p].filter(c => !outIds.has(c.id));
  }

  receivedCardIds.clear();
  for (let p = 0; p < 4; p++) {
    const target = (p + offset) % 4;
    hands[target].push(...outgoing[p]);
    if (target === 0) outgoing[p].forEach(c => receivedCardIds.add(c.id));
  }
  hands.forEach(sortHand);

  selectedPassIds.clear();
  hasSubmittedPass = false;
  passActionBar.style.display = "none";
  playSound("select");
  showArenaToast(`已完成${passInfo.short}！`);

  let starter = 0;
  for (let p = 0; p < 4; p++) {
    if (hands[p].some(c => c.suit === "clubs" && c.rank === 2)) {
      starter = p;
      break;
    }
  }
  phase = "playing";
  currentTurn = starter;
  renderAll("已收到新牌（藍光閃爍），由持有梅花 2 的玩家先出");

  scheduleTimer(() => {
    receivedCardIds.clear();
    renderPlayerHand();
  }, 1100);

  if (currentTurn !== mySeat) {
    scheduleSoloAITurn();
  }
}

function soloPlayCard(playerIdx, card) {
  hands[playerIdx] = hands[playerIdx].filter(c => c.id !== card.id);
  currentTrick.push({ player: playerIdx, card });
  playSound("flip");

  if (card.suit === "hearts" && !heartsBroken) {
    heartsBroken = true;
    showArenaToast("♥ 紅心破冰！");
  }
  if (isQueenOfSpades(card)) {
    queenSpadesPlayed = true;
    showArenaToast("♠ 黑桃 Q 出現！（+13 分）");
  }

  if (currentTrick.length < 4) {
    currentTurn = (playerIdx + 1) % 4;
    const msg = currentTurn === mySeat
      ? "輪到你出牌"
      : `${getSeatName(playerIdx)} 出了 ${SUIT_META[card.suit].symbol}${rankLabel(card.rank)}`;
    renderAll(msg);
    if (currentTurn !== mySeat) {
      scheduleSoloAITurn();
    }
  } else {
    phase = "resolving";
    renderAll(`${getSeatName(playerIdx)} 出了 ${SUIT_META[card.suit].symbol}${rankLabel(card.rank)}`);
    resolveSoloTrick();
  }
}

function scheduleSoloAITurn() {
  scheduleTimer(() => {
    if (gameMode !== "solo" || phase !== "playing" || currentTurn === mySeat) return;
    const chosen = aiChooseCardFromState(hands[currentTurn], trickNumber, currentTrick, heartsBroken, queenSpadesPlayed);
    if (chosen) soloPlayCard(currentTurn, chosen);
  }, 560);
}

function resolveSoloTrick() {
  const leadSuit = currentTrick[0].card.suit;
  let winnerEntry = currentTrick[0];
  for (const entry of currentTrick) {
    if (entry.card.suit === leadSuit && entry.card.rank > winnerEntry.card.rank) {
      winnerEntry = entry;
    }
  }

  const winner = winnerEntry.player;
  const pts = currentTrick.reduce((sum, x) => sum + cardPoints(x.card), 0);
  roundScores[winner] += pts;

  const statusText = pts > 0
    ? `${getSeatName(winner)} 吃下這墩（+${pts} 分）`
    : `${getSeatName(winner)} 收下這墩`;
  updateScoreDisplays();
  updateStatusChips(statusText);

  scheduleTimer(() => {
    const winView = seatToView(winner);
    for (let v = 0; v < 4; v++) {
      const slot = document.getElementById(`viewTrickSlot${v}`);
      if (slot) slot.classList.add(`is-collecting-${winView}`);
    }

    scheduleTimer(() => {
      currentTrick = [];
      lastRenderedTrickKey = "";
      renderTrickArena(false);

      if (hands[0].length === 0) {
        finishSoloRound();
      } else {
        trickNumber++;
        currentTurn = winner;
        phase = "playing";
        renderAll(currentTurn === mySeat ? "你贏得上一墩，輪到你先出" : `由 ${getSeatName(currentTurn)} 引牌`);
        if (currentTurn !== mySeat) {
          scheduleSoloAITurn();
        }
      }
    }, 380);
  }, 900);
}

function finishSoloRound() {
  const moonShooter = roundScores.findIndex(s => s === 26);
  const applied = [...roundScores];
  if (moonShooter !== -1) {
    for (let p = 0; p < 4; p++) applied[p] = p === moonShooter ? 0 : 26;
  }
  for (let p = 0; p < 4; p++) totalScores[p] += applied[p];
  roundHistory.push({ round: roundNumber, scores: [...applied], moonShooter });

  const isMatchOver = Math.max(...totalScores) >= TARGET_END_SCORE;
  phase = isMatchOver ? "match_end" : "round_end";
  updateScoreDisplays();
  playSound("complete");
  openRoundResultModal(applied, moonShooter, isMatchOver);
}

/* ============================================================
 * 多人連線模式（Firebase Firestore 真人等待頁 ＋ 即時牌桌）
 * ============================================================ */
function setLobbyMsg(text, isError = true) {
  if (!lobbyMsg) return;
  lobbyMsg.textContent = text || "";
  lobbyMsg.style.color = isError ? "#fda4af" : "#6ee7b7";
}

function handleFirestoreError(err, fallbackMsg) {
  console.error(fallbackMsg, err);
  if (err && err.code === "permission-denied") {
    setLobbyMsg("Firestore 尚未開放 hearts_rooms 讀寫權限，請先依 FIREBASE_SETUP.md 更新規則。");
  } else {
    setLobbyMsg(`${fallbackMsg}：${err && err.message ? err.message : "請稍後再試"}`);
  }
}

async function createOnlineRoom() {
  if (!firebaseDb || !currentUser) {
    setLobbyMsg("多人連線需透過正式網址並登入 Google 帳號使用。");
    return;
  }

  createRoomBtn.disabled = true;
  setLobbyMsg("正在建立房間…", false);

  try {
    let roomCode = generateRoomCode();
    let roomRef = firebaseDb.collection(ROOM_COLLECTION).doc(roomCode);
    const existing = await roomRef.get();
    if (existing.exists) {
      roomCode = generateRoomCode();
      roomRef = firebaseDb.collection(ROOM_COLLECTION).doc(roomCode);
    }

    const initialSeats = [
      {
        type: "human",
        uid: currentUser.uid,
        name: getUserDisplayName(currentUser),
        photoURL: currentUser.photoURL || "",
        avatar: myAvatarConfig ? { ...myAvatarConfig } : null
      },
      { type: "empty", uid: null, name: "等待真人加入", photoURL: "", avatar: null },
      { type: "empty", uid: null, name: "等待真人加入", photoURL: "", avatar: null },
      { type: "empty", uid: null, name: "等待真人加入", photoURL: "", avatar: null }
    ];

    await roomRef.set({
      roomCode,
      hostUid: currentUser.uid,
      status: "waiting",
      seats: initialSeats,
      roundNumber: 1,
      totalScores: [0, 0, 0, 0],
      roundScores: [0, 0, 0, 0],
      roundHistory: [],
      hands: handsArrayToMap([[], [], [], []]),
      passPicks: { "0": null, "1": null, "2": null, "3": null },
      receivedMap: { "0": [], "1": [], "2": [], "3": [] },
      heartsBroken: false,
      queenSpadesPlayed: false,
      trickNumber: 1,
      currentTurn: 0,
      currentTrick: [],
      lastTrickWinner: null,
      lastTrickSeq: 0,
      statusText: "等待真人玩家加入中…",
      toastText: "",
      toastSeq: 0,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    setLobbyMsg("");
    attachToOnlineRoom(roomCode);
  } catch (err) {
    handleFirestoreError(err, "建立房間失敗");
  } finally {
    createRoomBtn.disabled = false;
  }
}

async function joinOnlineRoom(rawCode) {
  if (!firebaseDb || !currentUser) {
    setLobbyMsg("多人連線需透過正式網址並登入 Google 帳號使用。");
    return;
  }

  const code = String(rawCode || "").trim().toUpperCase();
  if (code.length !== 6) {
    setLobbyMsg("請輸入 6 碼房間代碼。");
    return;
  }

  joinRoomBtn.disabled = true;
  setLobbyMsg("正在加入房間…", false);

  try {
    const roomRef = firebaseDb.collection(ROOM_COLLECTION).doc(code);
    await firebaseDb.runTransaction(async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists) {
        throw new Error("找不到此房號，請確認是否輸入正確。");
      }
      const data = snap.data();
      if (data.status === "closed") {
        throw new Error("此房間已由隊長解散。");
      }

      const curSeats = Array.isArray(data.seats) ? data.seats.map(s => ({ ...s })) : [];
      const alreadyIdx = curSeats.findIndex(s => s.uid === currentUser.uid);
      if (alreadyIdx !== -1) {
        return; // 已在房內（例如重新整理），直接重連
      }

      if (data.status !== "waiting") {
        throw new Error("此房間已開始遊戲，無法中途加入。");
      }

      const emptyIdx = curSeats.findIndex(s => s.type === "empty");
      if (emptyIdx === -1) {
        throw new Error("此房間已滿（4 / 4 人）。");
      }

      curSeats[emptyIdx] = {
        type: "human",
        uid: currentUser.uid,
        name: getUserDisplayName(currentUser),
        photoURL: currentUser.photoURL || "",
        avatar: myAvatarConfig ? { ...myAvatarConfig } : null
      };

      tx.update(roomRef, {
        seats: curSeats,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    });

    setLobbyMsg("");
    attachToOnlineRoom(code);
  } catch (err) {
    handleFirestoreError(err, "加入房間失敗");
  } finally {
    joinRoomBtn.disabled = false;
  }
}

function attachToOnlineRoom(roomCode) {
  cleanupOnlineRoom(false);
  gameMode = "online";
  activeRoomCode = roomCode;
  lastRenderedTrickKey = "";
  lastToastSeq = 0;
  lastCollectKey = "";
  lastHostActionKey = "";
  selectedPassIds.clear();
  hasSubmittedPass = false;
  receivedCardIds.clear();
  updateRoomUrlParam(roomCode);

  const roomRef = firebaseDb.collection(ROOM_COLLECTION).doc(roomCode);
  roomUnsubscribe = roomRef.onSnapshot((snap) => {
    if (!snap.exists) {
      alert("房間已關閉，將返回對戰大廳。");
      returnToLobby();
      return;
    }
    const data = snap.data();
    onRoomSnapshot(data);
  }, (err) => {
    handleFirestoreError(err, "房間連線中斷");
    returnToLobby();
  });
}

function cleanupOnlineRoom(clearUrl = true) {
  if (roomUnsubscribe) {
    roomUnsubscribe();
    roomUnsubscribe = null;
  }
  activeRoomCode = null;
  currentRoomData = null;
  lastHostActionKey = "";
  if (clearUrl) updateRoomUrlParam(null);
}

async function leaveOnlineRoom() {
  if (!activeRoomCode || !firebaseDb || !currentUser) {
    returnToLobby();
    return;
  }

  const code = activeRoomCode;
  const amHost = isRoomHost();
  const inWaiting = currentRoomData && currentRoomData.status === "waiting";
  const roomRef = firebaseDb.collection(ROOM_COLLECTION).doc(code);

  cleanupOnlineRoom(true);
  clearAllTimers();

  try {
    if (amHost && inWaiting) {
      await roomRef.update({
        status: "closed",
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    } else if (!amHost && inWaiting) {
      await firebaseDb.runTransaction(async (tx) => {
        const snap = await tx.get(roomRef);
        if (!snap.exists) return;
        const data = snap.data();
        if (data.status !== "waiting") return;
        const curSeats = data.seats.map(s => ({ ...s }));
        const idx = curSeats.findIndex(s => s.uid === currentUser.uid);
        if (idx !== -1) {
          curSeats[idx] = { type: "empty", uid: null, name: "等待真人加入", photoURL: "" };
          tx.update(roomRef, {
            seats: curSeats,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
          });
        }
      });
    }
  } catch (err) {
    console.error("離開房間更新失敗：", err);
  }

  returnToLobby();
}

function renderWaitingRoom(data) {
  showScreen("waiting");
  closeModal(roundModal);
  closeModal(historyModal);

  waitRoomCode.textContent = data.roomCode || activeRoomCode || "------";
  const amHost = currentUser && data.hostUid === currentUser.uid;
  const humanCount = (data.seats || []).filter(s => s.type === "human").length;
  const aiFillCount = 4 - humanCount;

  waitingRoleDesc.textContent = amHost
    ? "你是本房隊長！可等待朋友加入，或隨時按下「隊長開局」立即開打（空位將自動由電腦補齊）。"
    : "已加入房間！請等待隊長按下開局按鈕，開局時空位將自動由電腦補齊。";

  waitingSeatsGrid.innerHTML = (data.seats || []).map((seat, idx) => {
    const isFilled = seat.type === "human";
    const isCap = isFilled && seat.uid === data.hostUid;
    const isMe = isFilled && currentUser && seat.uid === currentUser.uid;
    let avatarHtml = "＋";
    if (isFilled) {
      if (typeof HeartsAvatar !== "undefined" && (seat.avatar || isMe)) {
        const cfg = seat.avatar ? HeartsAvatar.sanitizeConfig(seat.avatar) : myAvatarConfig;
        avatarHtml = HeartsAvatar.renderSvg(cfg, { mode: "portrait" });
      } else if (seat.photoURL) {
        avatarHtml = `<img src="${seat.photoURL}" alt="" />`;
      } else {
        avatarHtml = "♠";
      }
    }

    return `
      <div class="wait-seat-card${isFilled ? " is-filled" : ""}${isCap ? " is-captain" : ""}">
        <div class="wait-seat-avatar">${avatarHtml}</div>
        <div class="wait-seat-info">
          <div class="wait-seat-label">
            <span>座位 ${idx + 1}</span>
            ${isCap ? `<span class="captain-pill">👑 隊長</span>` : ""}
            ${isMe && !isCap ? `<span class="captain-pill">你</span>` : ""}
          </div>
          <div class="wait-seat-name">${isFilled ? seat.name : "等待真人加入（空位由電腦補齊）"}</div>
        </div>
      </div>
    `;
  }).join("");

  if (amHost) {
    captainStartBtn.style.display = "inline-block";
    captainStartBtn.disabled = false;
    captainStartBtn.textContent = aiFillCount > 0
      ? `隊長開局（${humanCount} 真人 ＋ ${aiFillCount} 電腦）`
      : "隊長開局（4 位真人滿桌開打！）";
    waitingStatusNote.textContent = `目前已有 ${humanCount} / 4 位真人入座`;
    leaveRoomBtn.textContent = "解散房間";
  } else {
    captainStartBtn.style.display = "none";
    waitingStatusNote.textContent = `目前已有 ${humanCount} / 4 位真人入座・等待隊長決定開局中…`;
    leaveRoomBtn.textContent = "離開房間";
  }
}

async function captainStartOnlineGame() {
  if (!isRoomHost() || !currentRoomData || currentRoomData.status !== "waiting") return;
  captainStartBtn.disabled = true;

  try {
    const finalSeats = currentRoomData.seats.map((s, idx) => {
      if (s.type === "human") return { ...s };
      return {
        type: "ai",
        uid: null,
        name: DEFAULT_AI_NAMES[idx],
        photoURL: "",
        avatar: typeof HeartsAvatar !== "undefined" ? HeartsAvatar.getAiPreset(idx) : null
      };
    });

    const st = buildNewRoundState(1, [0, 0, 0, 0], []);
    const roomRef = firebaseDb.collection(ROOM_COLLECTION).doc(activeRoomCode);
    await roomRef.update({
      seats: finalSeats,
      status: st.status,
      roundNumber: st.roundNumber,
      totalScores: st.totalScores,
      roundScores: st.roundScores,
      roundHistory: st.roundHistory,
      hands: handsArrayToMap(st.hands),
      passPicks: st.passPicks,
      receivedMap: st.receivedMap,
      heartsBroken: st.heartsBroken,
      queenSpadesPlayed: st.queenSpadesPlayed,
      trickNumber: st.trickNumber,
      currentTurn: st.currentTurn,
      currentTrick: st.currentTrick,
      lastTrickWinner: null,
      lastTrickSeq: 0,
      statusText: st.statusText,
      toastText: "隊長已開局，祝好運！",
      toastSeq: (currentRoomData.toastSeq || 0) + 1,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  } catch (err) {
    captainStartBtn.disabled = false;
    handleFirestoreError(err, "開局失敗");
  }
}

function onRoomSnapshot(data) {
  currentRoomData = data;

  if (data.status === "closed") {
    alert("隊長已解散此房間，將返回對戰大廳。");
    cleanupOnlineRoom(true);
    returnToLobby();
    return;
  }

  // 找出自己在房內的座位
  const idx = (data.seats || []).findIndex(s => s.uid === (currentUser ? currentUser.uid : null));
  if (idx !== -1) {
    mySeat = idx;
  } else if (data.status === "waiting") {
    returnToLobby();
    return;
  }

  if (data.status === "waiting") {
    renderWaitingRoom(data);
    return;
  }

  // 同步牌桌狀態到本地變數
  const prevPhase = phase;
  const prevRound = roundNumber;
  seats = data.seats || [];
  roundNumber = data.roundNumber || 1;
  totalScores = data.totalScores || [0, 0, 0, 0];
  roundScores = data.roundScores || [0, 0, 0, 0];
  roundHistory = data.roundHistory || [];
  hands = handsMapToArray(data.hands);
  phase = data.status;
  heartsBroken = !!data.heartsBroken;
  queenSpadesPlayed = !!data.queenSpadesPlayed;
  trickNumber = data.trickNumber || 1;
  currentTurn = data.currentTurn || 0;
  currentTrick = Array.isArray(data.currentTrick) ? data.currentTrick : [];

  // 若剛切換到新的一局，重置選牌與收牌亮光狀態
  if (prevRound !== roundNumber || (prevPhase !== "passing" && phase === "passing")) {
    selectedPassIds.clear();
    hasSubmittedPass = false;
    receivedCardIds.clear();
    lastRenderedTrickKey = "";
  }

  // 若剛從 passing 進入 playing，閃爍標記收到的 3 張新牌
  if (prevPhase === "passing" && phase === "playing") {
    selectedPassIds.clear();
    hasSubmittedPass = false;
    const myReceived = (data.receivedMap && Array.isArray(data.receivedMap[String(mySeat)]))
      ? data.receivedMap[String(mySeat)]
      : [];
    receivedCardIds = new Set(myReceived);
    playSound("select");
    scheduleTimer(() => {
      receivedCardIds.clear();
      renderPlayerHand();
    }, 1150);
  }

  // 同步 Toast 提示
  if (data.toastSeq && data.toastSeq !== lastToastSeq) {
    lastToastSeq = data.toastSeq;
    showArenaToast(data.toastText);
  }

  showScreen("game");

  // 傳牌浮層狀態
  if (phase === "passing") {
    const passInfo = getPassInfo(roundNumber);
    const myPick = data.passPicks ? data.passPicks[String(mySeat)] : null;
    hasSubmittedPass = Array.isArray(myPick) && myPick.length === 3;
    if (hasSubmittedPass) {
      selectedPassIds = new Set(myPick.map(c => c.id));
    }

    const humanSeats = seats.map((s, i) => ({ s, i })).filter(x => x.s.type === "human");
    const submittedCount = humanSeats.filter(x => data.passPicks && Array.isArray(data.passPicks[String(x.i)])).length;

    passActionBar.style.display = "flex";
    if (hasSubmittedPass) {
      passActionText.textContent = `已確認傳牌，等待其他真人（${submittedCount} / ${humanSeats.length}）`;
      confirmPassBtn.style.display = "none";
    } else {
      passActionText.textContent = `${passInfo.label}（已選 ${selectedPassIds.size} / 3 張）`;
      confirmPassBtn.style.display = "inline-block";
      confirmPassBtn.disabled = selectedPassIds.size !== 3;
    }
  } else {
    passActionBar.style.display = "none";
  }

  renderAll(data.statusText || "");

  // 若剛進入結算畫面，開啟結算彈窗
  if (phase === "round_end" || phase === "match_end") {
    if (prevPhase !== "round_end" && prevPhase !== "match_end") {
      playSound("complete");
    }
    const lastHist = roundHistory[roundHistory.length - 1];
    if (lastHist) {
      openRoundResultModal(lastHist.scores, lastHist.moonShooter, phase === "match_end");
    }
  } else {
    closeModal(roundModal);
  }

  // 若 4 張出齊正在收墩，幫所有玩家播收牌方向動畫
  if (phase === "resolving" && currentTrick.length === 4 && typeof data.lastTrickWinner === "number") {
    const collectKey = `${roundNumber}_${trickNumber}_${data.lastTrickSeq || 0}`;
    if (collectKey !== lastCollectKey) {
      lastCollectKey = collectKey;
      const winView = seatToView(data.lastTrickWinner);
      scheduleTimer(() => {
        for (let v = 0; v < 4; v++) {
          const slot = document.getElementById(`viewTrickSlot${v}`);
          if (slot) slot.classList.add(`is-collecting-${winView}`);
        }
      }, 650);
    }
  }

  // 隊長端負責推進自動事件（全體傳牌完成、電腦出牌、收墩結算）
  if (isRoomHost()) {
    hostAdvanceOnlineGame(data);
  }
}

function hostAdvanceOnlineGame(data) {
  if (!activeRoomCode || !firebaseDb) return;
  const roomRef = firebaseDb.collection(ROOM_COLLECTION).doc(activeRoomCode);

  // 1. 傳牌階段：檢查所有真人是否都已送出 3 張牌
  if (data.status === "passing") {
    const humanIndices = data.seats
      .map((s, i) => (s.type === "human" ? i : -1))
      .filter(i => i !== -1);
    const allHumansReady = humanIndices.every(i => data.passPicks && Array.isArray(data.passPicks[String(i)]) && data.passPicks[String(i)].length === 3);

    if (allHumansReady) {
      const actionKey = `pass_${data.roundNumber}`;
      if (lastHostActionKey === actionKey) return;
      lastHostActionKey = actionKey;

      const passInfo = getPassInfo(data.roundNumber);
      const offset = passInfo.offset;
      const curHands = handsMapToArray(data.hands);
      const outgoing = [[], [], [], []];

      for (let p = 0; p < 4; p++) {
        if (data.seats[p].type === "human") {
          outgoing[p] = data.passPicks[String(p)];
        } else {
          outgoing[p] = aiChoosePassCardsFromHand(curHands[p]);
        }
      }

      for (let p = 0; p < 4; p++) {
        const outIds = new Set(outgoing[p].map(c => c.id));
        curHands[p] = curHands[p].filter(c => !outIds.has(c.id));
      }

      const receivedMap = { "0": [], "1": [], "2": [], "3": [] };
      for (let p = 0; p < 4; p++) {
        const target = (p + offset) % 4;
        curHands[target].push(...outgoing[p]);
        receivedMap[String(target)] = outgoing[p].map(c => c.id);
      }
      curHands.forEach(sortHand);

      let starter = 0;
      for (let p = 0; p < 4; p++) {
        if (curHands[p].some(c => c.suit === "clubs" && c.rank === 2)) {
          starter = p;
          break;
        }
      }

      roomRef.update({
        status: "playing",
        hands: handsArrayToMap(curHands),
        receivedMap,
        currentTurn: starter,
        statusText: `已完成${passInfo.short}，由 ${data.seats[starter].name} 先出梅花 2`,
        toastText: `已完成${passInfo.short}！`,
        toastSeq: (data.toastSeq || 0) + 1,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      }).catch(err => console.error("同步交換傳牌失敗：", err));
    }
    return;
  }

  // 2. 出牌階段：輪到電腦時由隊長端代出
  if (data.status === "playing") {
    const turnSeat = data.currentTurn;
    const seatObj = data.seats[turnSeat];
    if (seatObj && seatObj.type === "ai") {
      const actionKey = `ai_${data.roundNumber}_${data.trickNumber}_${(data.currentTrick || []).length}_${turnSeat}`;
      if (lastHostActionKey === actionKey) return;
      lastHostActionKey = actionKey;

      scheduleTimer(() => {
        if (!currentRoomData || currentRoomData.status !== "playing" || currentRoomData.currentTurn !== turnSeat) return;
        const curHands = handsMapToArray(currentRoomData.hands);
        const card = aiChooseCardFromState(
          curHands[turnSeat],
          currentRoomData.trickNumber,
          currentRoomData.currentTrick || [],
          !!currentRoomData.heartsBroken,
          !!currentRoomData.queenSpadesPlayed
        );
        if (card) {
          submitOnlinePlayCard(turnSeat, card);
        }
      }, 600);
    }
    return;
  }

  // 3. 收墩結算階段（4 張已出齊）
  if (data.status === "resolving" && (data.currentTrick || []).length === 4) {
    const actionKey = `resolve_${data.roundNumber}_${data.trickNumber}_${data.lastTrickSeq || 0}`;
    if (lastHostActionKey === actionKey) return;
    lastHostActionKey = actionKey;

    scheduleTimer(async () => {
      if (!currentRoomData || currentRoomData.status !== "resolving") return;
      try {
        const curHands = handsMapToArray(currentRoomData.hands);
        const winner = currentRoomData.lastTrickWinner;
        const isRoundDone = curHands[0].length === 0;

        if (!isRoundDone) {
          await roomRef.update({
            status: "playing",
            trickNumber: currentRoomData.trickNumber + 1,
            currentTurn: winner,
            currentTrick: [],
            statusText: `由 ${currentRoomData.seats[winner].name} 引牌`,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
          });
        } else {
          const rs = [...currentRoomData.roundScores];
          const moonShooter = rs.findIndex(s => s === 26);
          const applied = [...rs];
          if (moonShooter !== -1) {
            for (let p = 0; p < 4; p++) applied[p] = p === moonShooter ? 0 : 26;
          }
          const nextTotals = currentRoomData.totalScores.map((t, p) => t + applied[p]);
          const nextHistory = [
            ...(currentRoomData.roundHistory || []),
            { round: currentRoomData.roundNumber, scores: applied, moonShooter }
          ];
          const isMatchOver = Math.max(...nextTotals) >= TARGET_END_SCORE;

          await roomRef.update({
            status: isMatchOver ? "match_end" : "round_end",
            totalScores: nextTotals,
            roundHistory: nextHistory,
            currentTrick: [],
            statusText: isMatchOver ? "整場比賽結束！" : `第 ${currentRoomData.roundNumber} 局結束`,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
          });
        }
      } catch (err) {
        console.error("同步收墩結算失敗：", err);
      }
    }, 1150);
  }
}

async function submitOnlinePass() {
  if (!activeRoomCode || !firebaseDb || hasSubmittedPass || selectedPassIds.size !== 3) return;
  const picked = hands[mySeat].filter(c => selectedPassIds.has(c.id));
  if (picked.length !== 3) return;

  confirmPassBtn.disabled = true;
  hasSubmittedPass = true;
  playSound("select");

  try {
    const roomRef = firebaseDb.collection(ROOM_COLLECTION).doc(activeRoomCode);
    await roomRef.update({
      [`passPicks.${mySeat}`]: picked,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  } catch (err) {
    hasSubmittedPass = false;
    confirmPassBtn.disabled = false;
    console.error("送出傳牌失敗：", err);
  }
}

async function submitOnlinePlayCard(playerSeat, card) {
  if (!activeRoomCode || !firebaseDb) return;
  const roomRef = firebaseDb.collection(ROOM_COLLECTION).doc(activeRoomCode);

  try {
    await firebaseDb.runTransaction(async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists) return;
      const data = snap.data();
      if (data.status !== "playing" || data.currentTurn !== playerSeat) return;

      const curHands = handsMapToArray(data.hands);
      const hand = curHands[playerSeat];
      if (!hand.some(c => c.id === card.id)) return;

      const legal = getLegalCardsFromState(hand, data.trickNumber, data.currentTrick || [], !!data.heartsBroken);
      if (!legal.some(c => c.id === card.id)) return;

      curHands[playerSeat] = hand.filter(c => c.id !== card.id);
      const nextTrick = [...(data.currentTrick || []), { player: playerSeat, card }];

      let nextHeartsBroken = !!data.heartsBroken;
      let nextQSPlayed = !!data.queenSpadesPlayed;
      let nextToast = data.toastText || "";
      let nextToastSeq = data.toastSeq || 0;

      if (card.suit === "hearts" && !nextHeartsBroken) {
        nextHeartsBroken = true;
        nextToast = "♥ 紅心破冰！";
        nextToastSeq++;
      }
      if (isQueenOfSpades(card)) {
        nextQSPlayed = true;
        nextToast = "♠ 黑桃 Q 出現！（+13 分）";
        nextToastSeq++;
      }

      if (nextTrick.length < 4) {
        const nextTurn = (playerSeat + 1) % 4;
        tx.update(roomRef, {
          hands: handsArrayToMap(curHands),
          currentTrick: nextTrick,
          currentTurn: nextTurn,
          heartsBroken: nextHeartsBroken,
          queenSpadesPlayed: nextQSPlayed,
          statusText: `${data.seats[playerSeat].name} 出了 ${SUIT_META[card.suit].symbol}${rankLabel(card.rank)}`,
          toastText: nextToast,
          toastSeq: nextToastSeq,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
      } else {
        // 第 4 張牌出完，計算贏家並進入 resolving 動畫期
        const leadSuit = nextTrick[0].card.suit;
        let winnerEntry = nextTrick[0];
        for (const entry of nextTrick) {
          if (entry.card.suit === leadSuit && entry.card.rank > winnerEntry.card.rank) {
            winnerEntry = entry;
          }
        }
        const winner = winnerEntry.player;
        const pts = nextTrick.reduce((sum, x) => sum + cardPoints(x.card), 0);
        const nextRoundScores = [...(data.roundScores || [0, 0, 0, 0])];
        nextRoundScores[winner] += pts;

        const resMsg = pts > 0
          ? `${data.seats[winner].name} 吃下這墩（+${pts} 分）`
          : `${data.seats[winner].name} 收下這墩`;

        tx.update(roomRef, {
          status: "resolving",
          hands: handsArrayToMap(curHands),
          currentTrick: nextTrick,
          roundScores: nextRoundScores,
          heartsBroken: nextHeartsBroken,
          queenSpadesPlayed: nextQSPlayed,
          lastTrickWinner: winner,
          lastTrickSeq: (data.lastTrickSeq || 0) + 1,
          statusText: resMsg,
          toastText: nextToast,
          toastSeq: nextToastSeq,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
      }
    });
    if (playerSeat !== mySeat) {
      playSound("flip");
    }
  } catch (err) {
    console.error("同步出牌失敗：", err);
  }
}

async function hostStartNextOnlineRound(resetMatch = false) {
  if (!isRoomHost() || !currentRoomData || !activeRoomCode) return;
  nextRoundBtn.disabled = true;
  lastHostActionKey = "";
  lastCollectKey = "";

  try {
    const nextNum = resetMatch ? 1 : currentRoomData.roundNumber + 1;
    const prevTotals = resetMatch ? [0, 0, 0, 0] : currentRoomData.totalScores;
    const prevHistory = resetMatch ? [] : currentRoomData.roundHistory;
    const st = buildNewRoundState(nextNum, prevTotals, prevHistory);

    const roomRef = firebaseDb.collection(ROOM_COLLECTION).doc(activeRoomCode);
    await roomRef.update({
      status: st.status,
      roundNumber: st.roundNumber,
      totalScores: st.totalScores,
      roundScores: st.roundScores,
      roundHistory: st.roundHistory,
      hands: handsArrayToMap(st.hands),
      passPicks: st.passPicks,
      receivedMap: st.receivedMap,
      heartsBroken: st.heartsBroken,
      queenSpadesPlayed: st.queenSpadesPlayed,
      trickNumber: st.trickNumber,
      currentTurn: st.currentTurn,
      currentTrick: st.currentTrick,
      lastTrickWinner: null,
      statusText: st.statusText,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  } catch (err) {
    console.error("開啟下一局失敗：", err);
  } finally {
    nextRoundBtn.disabled = false;
  }
}

/* ============================================================
 * 共用互動操作（點選傳牌／點選出牌／結算與歷史彈窗）
 * ============================================================ */
function handlePassCardToggle(cardId) {
  if (phase !== "passing" || hasSubmittedPass) return;
  if (selectedPassIds.has(cardId)) {
    selectedPassIds.delete(cardId);
    playSound("flip");
  } else {
    if (selectedPassIds.size >= 3) return;
    selectedPassIds.add(cardId);
    playSound("select");
  }

  const passInfo = getPassInfo(roundNumber);
  passActionText.textContent = `${passInfo.label}（已選 ${selectedPassIds.size} / 3 張）`;
  confirmPassBtn.disabled = selectedPassIds.size !== 3;
  renderPlayerHand();
}

function handleConfirmPassClick() {
  if (phase !== "passing" || selectedPassIds.size !== 3) return;
  clearIdleHint();
  if (gameMode === "online") {
    submitOnlinePass();
  } else {
    executeSoloPass();
  }
}

function handlePlayerPlayCard(card) {
  if (phase !== "playing" || currentTurn !== mySeat) return;
  const legal = getLegalCards(mySeat);
  if (!legal.some(c => c.id === card.id)) return;

  clearIdleHint();
  if (gameMode === "online") {
    playSound("flip");
    submitOnlinePlayCard(mySeat, card);
  } else {
    soloPlayCard(mySeat, card);
  }
}

function openRoundResultModal(appliedScores, moonShooter, isMatchOver) {
  const minTotal = Math.min(...totalScores);
  const winners = [];
  for (let p = 0; p < 4; p++) {
    if (totalScores[p] === minTotal) winners.push(getSeatName(p));
  }

  if (isMatchOver) {
    roundModalTitle.textContent = "🏆 整場比賽結束 🏆";
    roundModalSub.textContent = moonShooter !== -1
      ? `🌕 ${getSeatName(moonShooter)} 達成「豬羊變色」！最終由 ${winners.join("、")} 以最低分 ${minTotal} 分獲勝！`
      : `已有玩家累計達 ${TARGET_END_SCORE} 分！恭喜 ${winners.join("、")} 以最低分 ${minTotal} 分獲勝！`;
  } else {
    roundModalTitle.textContent = `第 ${roundNumber} 局結算`;
    roundModalSub.textContent = moonShooter !== -1
      ? `🌕 驚人逆轉！${getSeatName(moonShooter)} 達成「豬羊變色」，獨拿 26 分反讓其餘三家各 +26 分！`
      : `累計達 ${TARGET_END_SCORE} 分即結束整場，目前最低分為 ${winners.join("、")}（${minTotal} 分）`;
  }

  if (gameMode === "online" && !isRoomHost()) {
    nextRoundBtn.disabled = true;
    nextRoundBtn.textContent = isMatchOver ? "等待隊長決定是否再來一場…" : "等待隊長開啟下一局…";
    roundBackLobbyBtn.style.display = "inline-block";
  } else {
    nextRoundBtn.disabled = false;
    nextRoundBtn.textContent = isMatchOver ? "再來一場" : "開始下一局";
    roundBackLobbyBtn.style.display = gameMode === "online" ? "inline-block" : "none";
  }

  roundScoreBody.innerHTML = [0, 1, 2, 3].map(p => {
    const isWin = isMatchOver && totalScores[p] === minTotal;
    const isMoon = moonShooter === p;
    const cls = isWin ? "is-winner" : (isMoon ? "is-moon" : "");
    const extra = isMoon ? " 🌕" : (isWin ? " 👑" : "");
    return `
      <tr class="${cls}">
        <td>${getSeatName(p)}${extra}</td>
        <td>+${appliedScores[p]}</td>
        <td>${totalScores[p]}</td>
      </tr>
    `;
  }).join("");

  openModal(roundModal);
}

function openModal(modalEl) {
  if (!modalEl) return;
  modalEl.classList.add("is-open");
  modalEl.setAttribute("aria-hidden", "false");
}

function closeModal(modalEl) {
  if (!modalEl) return;
  modalEl.classList.remove("is-open");
  modalEl.setAttribute("aria-hidden", "true");
}

function renderHistoryModal() {
  for (let p = 0; p < 4; p++) {
    const th = document.getElementById(`histHead${p}`);
    if (th) th.textContent = getSeatName(p).slice(0, 6);
  }

  if (!roundHistory.length) {
    historyScoreBody.innerHTML = `<tr><td colspan="5" style="color: var(--text-muted);">目前尚未完成任何一局</td></tr>`;
  } else {
    const rows = roundHistory.map(r => `
      <tr>
        <td>第 ${r.round} 局</td>
        ${r.scores.map((s, idx) => `<td>+${s}${r.moonShooter === idx ? " 🌕" : ""}</td>`).join("")}
      </tr>
    `).join("");
    const totalRow = `
      <tr style="font-weight: 700; color: var(--gold-soft);">
        <td>總分</td>
        ${totalScores.map(s => `<td>${s}</td>`).join("")}
      </tr>
    `;
    historyScoreBody.innerHTML = rows + totalRow;
  }
  openModal(historyModal);
}

function returnToLobby() {
  clearAllTimers();
  cleanupOnlineRoom(true);
  closeModal(roundModal);
  closeModal(historyModal);
  gameMode = "none";
  phase = "idle";
  setLobbyMsg("");
  showScreen("lobby");
}

/* ============================================================
 * Firebase Google 登入驗證（與主站共用設定）
 * ============================================================ */
function isInAppBrowser() {
  const ua = navigator.userAgent || "";
  return /Line\/|FBAN|FBAV|Instagram|MicroMessenger/i.test(ua);
}

function enterLobbyAsUser(user) {
  currentUser = user;
  if (user) {
    const shortName = getUserDisplayName(user);
    authBar.classList.add("is-visible");
    authUserName.textContent = shortName;
    if (user.photoURL) {
      authAvatar.src = user.photoURL;
      authAvatar.style.display = "block";
    } else {
      authAvatar.style.display = "none";
    }
  } else {
    authBar.classList.remove("is-visible");
  }

  refreshMyAvatarDisplays();
  showScreen("lobby");

  // 若網址帶有 ?room=XXXXXX 邀請房號，登入後自動加入該等待室
  if (pendingInviteRoomCode && user && firebaseDb) {
    const code = pendingInviteRoomCode;
    pendingInviteRoomCode = null;
    joinRoomInput.value = code;
    joinOnlineRoom(code);
  }
}

function resetToLoginGate() {
  clearAllTimers();
  cleanupOnlineRoom(false);
  currentUser = null;
  gameMode = "none";
  authBar.classList.remove("is-visible");
  closeModal(roundModal);
  closeModal(historyModal);
  closeModal(dressingModal);
  showScreen("login");
}

function initHeartsAuth() {
  const params = new URLSearchParams(window.location.search);
  const urlRoom = params.get("room");
  if (urlRoom) {
    pendingInviteRoomCode = urlRoom.trim().toUpperCase().slice(0, 6);
    if (joinRoomInput) joinRoomInput.value = pendingInviteRoomCode;
  }

  if (isInAppBrowser()) {
    authStatusMsg.innerHTML = "⚠️ 偵測到您正使用 LINE／社群內建瀏覽器，Google 會封鎖登入。<br />請點選單改用 <strong>Safari / Chrome 預設瀏覽器開啟</strong> 即可登入遊玩。";
    googleLoginBtn.disabled = true;
    return;
  }

  if (window.location.protocol === "file:") {
    // 本機檔案預覽直接進入大廳（單人模式可立即測試）
    createRoomBtn.disabled = true;
    joinRoomBtn.disabled = true;
    setLobbyMsg("本機 file:// 模式僅支援單人打電腦；上傳正式網址或使用 localhost 即可開啟多人連線房間。", false);
    enterLobbyAsUser(null);
    return;
  }

  if (typeof FIREBASE_CONFIG === "undefined" || isPlaceholderFirebaseConfig()) {
    authStatusMsg.textContent = "⚠️ 尚未設定 Firebase 金鑰，無法進行登入驗證。";
    googleLoginBtn.disabled = true;
    return;
  }

  try {
    if (!firebase.apps.length) {
      firebase.initializeApp(FIREBASE_CONFIG);
    }
    firebaseAuth = firebase.auth();
    firebaseDb = firebase.firestore();
    isFirebaseReady = true;

    authStatusMsg.textContent = "正在確認登入狀態…";
    googleLoginBtn.disabled = true;

    firebaseAuth.onAuthStateChanged(user => {
      googleLoginBtn.disabled = false;
      if (user) {
        authStatusMsg.textContent = "";
        enterLobbyAsUser(user);
      } else {
        authStatusMsg.textContent = "";
        resetToLoginGate();
      }
    });
  } catch (err) {
    console.error("Firebase 初始化失敗：", err);
    authStatusMsg.textContent = "系統初始化失敗，請稍後再試。";
  }
}

/* ============================================================
 * 事件綁定
 * ============================================================ */
googleLoginBtn.addEventListener("click", async () => {
  if (!isFirebaseReady) return;
  googleLoginBtn.disabled = true;
  authStatusMsg.textContent = "正在開啟 Google 登入視窗…";
  try {
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    await firebaseAuth.signInWithPopup(provider);
  } catch (err) {
    console.error("Google 登入失敗：", err);
    googleLoginBtn.disabled = false;
    if (err.code === "auth/popup-closed-by-user") {
      authStatusMsg.textContent = "已取消登入，請重新點擊按鈕登入。";
    } else if (err.code === "auth/unauthorized-domain") {
      authStatusMsg.textContent = "此網域尚未加入 Firebase 授權清單。";
    } else {
      authStatusMsg.textContent = `登入失敗：${err.message || "請稍後再試"}`;
    }
  }
});

logoutBtn.addEventListener("click", async () => {
  if (!isFirebaseReady) return;
  try {
    if (activeRoomCode) await leaveOnlineRoom();
    await firebaseAuth.signOut();
  } catch (err) {
    console.error("登出失敗：", err);
  }
});

startSoloBtn.addEventListener("click", startSoloMatch);
createRoomBtn.addEventListener("click", createOnlineRoom);
joinRoomBtn.addEventListener("click", () => joinOnlineRoom(joinRoomInput.value));
joinRoomInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    joinOnlineRoom(joinRoomInput.value);
  }
});

captainStartBtn.addEventListener("click", captainStartOnlineGame);
leaveRoomBtn.addEventListener("click", leaveOnlineRoom);

copyRoomCodeBtn.addEventListener("click", async () => {
  if (!activeRoomCode) return;
  try {
    await navigator.clipboard.writeText(activeRoomCode);
    copyRoomCodeBtn.textContent = "已複製房號！";
    setTimeout(() => { copyRoomCodeBtn.textContent = "複製房號"; }, 2000);
  } catch (e) {}
});

copyInviteLinkBtn.addEventListener("click", async () => {
  if (!activeRoomCode) return;
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  const inviteUrl = `${baseUrl}?room=${activeRoomCode}&openExternalBrowser=1`;
  try {
    await navigator.clipboard.writeText(inviteUrl);
    copyInviteLinkBtn.textContent = "已複製邀請連結！";
    setTimeout(() => { copyInviteLinkBtn.textContent = "複製邀請連結"; }, 2200);
  } catch (e) {}
});

backLobbyBtn.addEventListener("click", () => {
  if (confirm("確定要回到對戰大廳嗎？")) {
    returnToLobby();
  }
});

confirmPassBtn.addEventListener("click", handleConfirmPassClick);

nextRoundBtn.addEventListener("click", () => {
  if (gameMode === "online") {
    hostStartNextOnlineRound(phase === "match_end");
  } else {
    if (phase === "match_end") startSoloMatch();
    else startSoloRound(roundNumber + 1);
  }
});

roundBackLobbyBtn.addEventListener("click", returnToLobby);

newMatchBtn.addEventListener("click", () => {
  if (!confirm("確定要重新開啟一場新的傷心小棧嗎？（目前分數將歸零）")) return;
  if (gameMode === "online") {
    hostStartNextOnlineRound(true);
  } else {
    startSoloMatch();
  }
});

scoreHistoryBtn.addEventListener("click", renderHistoryModal);
closeHistoryBtn.addEventListener("click", () => closeModal(historyModal));
historyModal.addEventListener("click", (e) => {
  if (e.target === historyModal) closeModal(historyModal);
});

rulesBtn.addEventListener("click", () => openModal(rulesModal));
closeRulesBtn.addEventListener("click", () => closeModal(rulesModal));
rulesModal.addEventListener("click", (e) => {
  if (e.target === rulesModal) closeModal(rulesModal);
});

if (openDressingBtn) openDressingBtn.addEventListener("click", openDressingRoom);
if (lobbyDressingBtn) lobbyDressingBtn.addEventListener("click", openDressingRoom);
if (authUserPillBtn) authUserPillBtn.addEventListener("click", openDressingRoom);
if (closeDressingBtn) closeDressingBtn.addEventListener("click", () => closeModal(dressingModal));
if (cancelDressingBtn) cancelDressingBtn.addEventListener("click", () => closeModal(dressingModal));
if (saveDressingBtn) saveDressingBtn.addEventListener("click", saveDressingRoom);
if (dressingModal) {
  dressingModal.addEventListener("click", (e) => {
    if (e.target === dressingModal) closeModal(dressingModal);
  });
}
if (genderSwitchRow) {
  genderSwitchRow.querySelectorAll(".gender-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      if (typeof HeartsAvatar === "undefined" || !draftAvatarConfig) return;
      const target = btn.dataset.gender === "boy" ? "boy" : "girl";
      if (draftAvatarConfig.gender === target) return;
      draftAvatarConfig = HeartsAvatar.applyGenderSwitch(draftAvatarConfig, target);
      playSound("select");
      renderDressingPreview();
      renderWardrobeTab();
    });
  });
}
if (wardrobeTabs) {
  wardrobeTabs.querySelectorAll(".wardrobe-tab").forEach(btn => {
    btn.addEventListener("click", () => {
      activeWardrobeTab = btn.dataset.tab || "hair";
      playSound("cardHover");
      renderWardrobeTab();
    });
  });
}
if (randomAvatarBtn) {
  randomAvatarBtn.addEventListener("click", () => {
    if (typeof HeartsAvatar === "undefined") return;
    draftAvatarConfig = HeartsAvatar.randomConfig(draftAvatarConfig ? draftAvatarConfig.gender : null);
    playSound("shuffle");
    renderDressingPreview();
    renderWardrobeTab();
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (rulesModal.classList.contains("is-open")) closeModal(rulesModal);
    if (historyModal.classList.contains("is-open")) closeModal(historyModal);
    if (dressingModal && dressingModal.classList.contains("is-open")) closeModal(dressingModal);
  }
});

window.addEventListener("DOMContentLoaded", initHeartsAuth);
