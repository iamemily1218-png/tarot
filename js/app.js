/* ============================================================
 * 主流程控制（登入驗證、選主題、三選一感應牌、洗牌發牌與分享）
 * ============================================================ */

let firebaseAuth = null;
let firebaseDb = null;
let currentUser = null;
let isFirebaseReady = false;
let todayDrawsBySubject = {};


function findSubjectByCategory(categoryText) {
  if (selectedSubject) return selectedSubject;
  if (!categoryText) return null;
  return SUBJECTS.find(s => categoryText.includes(s.shortTitle)) || null;
}


let clientName = "";
let selectedSubject = null;
let selectedCategory = "";
let coverPool = [];
let chosenCoverCard = null;
let chosenCoverOrder = null;
let coverRevealReady = false;
let coverRevealTimers = [];
let shuffleIntroTimers = [];
let ritualStep = 1;
let drawnCards = [];
let shuffledDeckForPick = [];
let pickedCardsBuffer = [];
let pickTargetCount = 0;
let isPickingFromArc = false;
let flippedCount = 0;
let isViewerMode = false;
let pendingQuotaReachedBadge = false;
let isDailyMode = false;
let dailyPool = [];
let dailyChosenCard = null;
let dailyDrawToday = null;
let dailyTimers = [];

function clearDailyTimers() {
  dailyTimers.forEach(t => clearTimeout(t));
  dailyTimers = [];
}

const authBar = document.getElementById("authBar");
const authAvatar = document.getElementById("authAvatar");
const authUserName = document.getElementById("authUserName");
const logoutBtn = document.getElementById("logoutBtn");
const loginPanel = document.getElementById("loginPanel");
const googleLoginBtn = document.getElementById("googleLoginBtn");
const authStatusMsg = document.getElementById("authStatusMsg");
const viewerBadge = document.getElementById("viewerBadge");
const dailyViewerBadge = document.getElementById("dailyViewerBadge");
const siteHeader = document.getElementById("siteHeader");
const step1Panel = document.getElementById("step1Panel");
const dailyEntryCard = document.getElementById("dailyEntryCard");
const dailyStatusBadge = document.getElementById("dailyStatusBadge");
const dailyEntryTag = document.getElementById("dailyEntryTag");
const dailyStageArea = document.getElementById("dailyStageArea");
const dailyBackTopBtn = document.getElementById("dailyBackTopBtn");
const dailyPrompt = document.getElementById("dailyPrompt");
const dailyCardsGrid = document.getElementById("dailyCardsGrid");
const dailyInsightBox = document.getElementById("dailyInsightBox");
const dailyFooterActions = document.getElementById("dailyFooterActions");
const dailyHomeBtn = document.getElementById("dailyHomeBtn");
const quotaBanner = document.getElementById("quotaBanner");
const subjectSectionLabel = document.getElementById("subjectSectionLabel");
const backToSubjectsBtn = document.getElementById("backToSubjectsBtn");
const resultHomeBtn = document.getElementById("resultHomeBtn");
const step2Panel = document.getElementById("step2Panel");
const step2Info = document.getElementById("step2Info");
const backToStep1Btn = document.getElementById("backToStep1Btn");
const coverSection = document.getElementById("coverSection");
const coverPromptCalm = document.getElementById("coverPromptCalm");
const coverPromptPick = document.getElementById("coverPromptPick");
const coverGrid = document.getElementById("coverGrid");
const ritualControl = document.getElementById("ritualControl");
const shuffleStage = document.getElementById("shuffleStage");
const ribbonSpread = document.getElementById("ribbonSpread");
const shuffleStatus = document.getElementById("shuffleStatus");
const pickProgressBar = document.getElementById("pickProgressBar");
const ritualBtn = document.getElementById("ritualBtn");
const stageArea = document.getElementById("stageArea");
const tarotBoardWrap = document.getElementById("tarotBoardWrap");
const stageClickHint = document.getElementById("stageClickHint");
const revealInsightWrap = document.getElementById("revealInsightWrap");
const revealInsightBtn = document.getElementById("revealInsightBtn");
const triangleGroupLabel = document.getElementById("triangleGroupLabel");
const insightBox = document.getElementById("insightBox");
const insightBadge = document.getElementById("insightBadge");
const energyGrid = document.getElementById("energyGrid");
const insightBody = document.getElementById("insightBody");
const resultBox = document.getElementById("resultBox");
const resultSummary = document.getElementById("resultSummary");
const saveImgBtn = document.getElementById("saveImgBtn");
const copyBtn = document.getElementById("copyBtn");
const lineShareBtn = document.getElementById("lineShareBtn");
const cardLightbox = document.getElementById("cardLightbox");
const lightboxCloseBtn = document.getElementById("lightboxCloseBtn");
const lightboxGroup = document.getElementById("lightboxGroup");
const lightboxImgWrap = document.getElementById("lightboxImgWrap");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxName = document.getElementById("lightboxName");
const lightboxOrient = document.getElementById("lightboxOrient");
const lightboxEn = document.getElementById("lightboxEn");
const lightboxKeywords = document.getElementById("lightboxKeywords");


/* ============================================================
 * 單張牌放大燈箱與圖片預載
 * ============================================================ */
function openCardLightbox({ groupLabel, imgSrc, name, en, isReversed, isOracle, keywords, showOnlyName = false }) {
  lightboxGroup.textContent = groupLabel || "";
  lightboxImgWrap.className = `lightbox-img-wrap ${isOracle ? "ratio-oracle" : "ratio-tarot"}${isReversed ? " is-reversed" : ""}`;
  lightboxImg.src = imgSrc;
  lightboxImg.alt = name || "";
  lightboxName.textContent = name || "";

  if (showOnlyName) {
    lightboxOrient.style.display = "none";
    lightboxEn.textContent = "";
    lightboxEn.style.display = "none";
    lightboxKeywords.innerHTML = "";
    lightboxKeywords.style.display = "none";
  } else {
    lightboxEn.textContent = en || "";
    lightboxEn.style.display = en ? "block" : "none";
    lightboxOrient.style.display = "inline-block";

    if (isOracle) {
      lightboxOrient.textContent = "感應牌";
      lightboxOrient.className = "card-orientation upright-tag";
    } else {
      lightboxOrient.textContent = isReversed ? "逆位" : "正位";
      lightboxOrient.className = `card-orientation ${isReversed ? "reversed-tag" : "upright-tag"}`;
    }

    const kwList = Array.isArray(keywords) ? keywords : [];
    lightboxKeywords.innerHTML = kwList.map(k => `<span class="lightbox-kw-tag">${k}</span>`).join("");
    lightboxKeywords.style.display = kwList.length ? "flex" : "none";
  }

  cardLightbox.classList.add("is-open");
  cardLightbox.setAttribute("aria-hidden", "false");
}

function closeCardLightbox() {
  cardLightbox.classList.remove("is-open");
  cardLightbox.setAttribute("aria-hidden", "true");
}

lightboxCloseBtn.addEventListener("click", closeCardLightbox);
cardLightbox.addEventListener("click", (e) => {
  if (e.target === cardLightbox) closeCardLightbox();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && cardLightbox.classList.contains("is-open")) {
    closeCardLightbox();
  }
});

function preloadDrawnCardImages(cards) {
  if (!Array.isArray(cards)) return;
  cards.forEach(item => {
    const padId = String(item.id).padStart(2, "0");
    const img = new Image();
    img.src = `${CONFIG.IMAGE_DIR}/${padId}.${CONFIG.IMAGE_EXT}`;
  });
}

function clearCoverRevealTimers() {
  coverRevealTimers.forEach(t => clearTimeout(t));
  coverRevealTimers = [];
}

function clearShuffleIntroTimers() {
  shuffleIntroTimers.forEach(t => clearTimeout(t));
  shuffleIntroTimers = [];
}

let ribbonCardEls = [];

function renderPickProgress(filledCount, totalCount) {
  pickProgressBar.innerHTML = "";
  for (let i = 0; i < totalCount; i++) {
    const dot = document.createElement("span");
    dot.className = "pick-slot-dot" + (i < filledCount ? " is-filled" : "");
    pickProgressBar.appendChild(dot);
  }
  pickProgressBar.classList.add("is-visible");
}

function hidePickProgress() {
  pickProgressBar.classList.remove("is-visible");
  pickProgressBar.innerHTML = "";
}

function build78ArcElements() {
  ribbonSpread.innerHTML = "";
  ribbonCardEls = [];

  const totalCards = 78;
  const isCompact = window.innerWidth <= 520;
  const cardW = isCompact ? 112 : 160;
  const viewportW = window.innerWidth || shuffleStage.clientWidth || 300;
  const sideMargin = isCompact ? 24 : 44;
  const maxSpread = Math.min(Math.max(viewportW - cardW - sideMargin, 220), 1560);
  const halfSpread = maxSpread / 2;
  const maxArcDeg = isCompact ? 20 : 22;
  const maxRad = (maxArcDeg * Math.PI) / 180;
  const radius = halfSpread / Math.sin(maxRad);
  const arcDropMax = radius * (1 - Math.cos(maxRad));

  const frag = document.createDocumentFragment();
  const arcCoords = [];

  for (let i = 0; i < totalCards; i++) {
    const t = (i / (totalCards - 1)) * 2 - 1;
    const deg = t * maxArcDeg;
    const rad = (deg * Math.PI) / 180;
    const x = Math.sin(rad) * radius;
    const y = radius * (1 - Math.cos(rad)) - arcDropMax * 0.48;
    arcCoords.push({ x, y, deg });

    const el = document.createElement("div");
    el.className = "ribbon-card";
    el.style.zIndex = String(i + 1);
    el.style.setProperty("--arc-x", `${x.toFixed(1)}px`);
    el.style.setProperty("--arc-y", `${y.toFixed(1)}px`);
    el.style.setProperty("--arc-rot", `${deg.toFixed(1)}deg`);
    const startX = -halfSpread - 20;
    const startY = arcDropMax * 0.55;
    el.style.transform = `translate3d(${startX.toFixed(1)}px, ${startY.toFixed(1)}px, 0) rotate(${(-maxArcDeg).toFixed(1)}deg)`;
    frag.appendChild(el);
    ribbonCardEls.push(el);
  }
  ribbonSpread.appendChild(frag);
  return arcCoords;
}

function spread78CardsOnly() {
  clearShuffleIntroTimers();
  isPickingFromArc = false;
  hidePickProgress();
  ritualControl.style.display = "block";
  ritualBtn.classList.add("is-hidden-btn");
  shuffleStage.className = "shuffle-stage is-visible is-spreading";
  shuffleStatus.textContent = "✨ 展開 78 張塔羅牌陣…";

  build78ArcElements();

  // 78 張蓋牌由左至右展開成優雅圓弧扇形牌陣（搭配連續滑牌音效）
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      TarotAudio.playSpread();
      ribbonCardEls.forEach((el, i) => {
        el.style.transitionDelay = `${i * 8}ms`;
        el.style.transform = "";
        el.classList.add("is-on-arc");
      });
    });
  });

  // 鋪完 78 張後，才柔和顯示「開始洗牌」按鈕
  const showBtnTimer = setTimeout(() => {
    shuffleStatus.textContent = "✦ 78 張塔羅牌已就位，點擊下方開始洗牌 ✦";
    ritualBtn.classList.remove("is-hidden-btn");
  }, 1240);
  shuffleIntroTimers.push(showBtnTimer);
}

function spread78CardsForPicking(targetCount) {
  clearShuffleIntroTimers();
  isPickingFromArc = false;
  pickTargetCount = targetCount;
  pickedCardsBuffer = [];

  ritualControl.style.display = "block";
  ritualBtn.style.display = "none";
  ritualBtn.classList.add("is-hidden-btn");
  shuffleStage.className = "shuffle-stage is-visible is-spreading";
  shuffleStatus.textContent = "✨ 正在鋪開 78 張圓弧牌陣…";
  renderPickProgress(0, targetCount);

  build78ArcElements();

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      TarotAudio.playSpread();
      ribbonCardEls.forEach((el, i) => {
        el.style.transitionDelay = `${i * 8}ms`;
        el.style.transform = "";
        el.classList.add("is-on-arc");
      });
    });
  });

  // 鋪完 78 張後開放點擊抽起指定張數（今日占卜 3 張／愛情主題 9 張）
  const enablePickTimer = setTimeout(() => {
    isPickingFromArc = true;
    shuffleStage.className = "shuffle-stage is-visible is-picking";
    shuffleStatus.textContent = `✦ 請從 78 張牌中憑直覺點選 ${targetCount} 張（已選 0 / ${targetCount}）✦`;

    ribbonCardEls.forEach((el, i) => {
      el.style.transitionDelay = "0ms";
      el.classList.add("is-pickable");
      el.addEventListener("click", () => {
        if (!isPickingFromArc) return;
        if (el.classList.contains("is-picked")) return;
        if (pickedCardsBuffer.length >= pickTargetCount) return;

        const chosenItem = shuffledDeckForPick[i];
        if (!chosenItem) return;

        el.classList.remove("is-pickable");
        el.classList.add("is-picked");
        pickedCardsBuffer.push(chosenItem);
        preloadDrawnCardImages([chosenItem]);
        TarotAudio.playFlip();
        TarotAudio.playSelect();

        const currentCount = pickedCardsBuffer.length;
        renderPickProgress(currentCount, pickTargetCount);

        if (currentCount < pickTargetCount) {
          shuffleStatus.textContent = `✦ 已抽出 ${currentCount} / ${pickTargetCount} 張，請繼續憑直覺點選 ✦`;
        } else {
          isPickingFromArc = false;
          ribbonCardEls.forEach(c => {
            c.classList.remove("is-pickable");
            if (!c.classList.contains("is-picked")) {
              c.classList.add("is-fading-rest");
            }
          });
          shuffleStatus.textContent = isDailyMode
            ? "✦ 已抽滿 3 張今日之牌，正在為你展開…"
            : "✦ 已抽滿 9 張塔羅牌，正在為你鋪開三組牌陣…";

          const proceedTimer = setTimeout(() => {
            hidePickProgress();
            ribbonSpread.innerHTML = "";
            ribbonCardEls = [];
            step2Panel.style.display = "none";
            if (isDailyMode) {
              dailyPool = [...pickedCardsBuffer];
              renderDailyStage(dailyPool, null);
            } else {
              drawnCards = [...pickedCardsBuffer];
              renderStage(clientName, selectedCategory, chosenCoverCard, false);
            }
          }, 560);
          shuffleIntroTimers.push(proceedTimer);
        }
      });
    });
  }, 1220);
  shuffleIntroTimers.push(enablePickTimer);
}

function gather78CardsAndShuffle() {
  clearShuffleIntroTimers();
  const totalCards = ribbonCardEls.length;

  if (!totalCards) {
    shuffleStage.className = "shuffle-stage is-visible is-shuffling";
    shuffleStatus.textContent = "✨ 正在洗牌中，請在心中默念你的問題…";
    return;
  }

  // 78 張牌從兩側平滑收合為一疊
  shuffleStatus.textContent = "✦ 正在收合 78 張牌疊…";
  ribbonCardEls.forEach((el, i) => {
    const distFromCenter = Math.abs(i - (totalCards - 1) / 2);
    const stackOffset = ((i / (totalCards - 1)) - 0.5) * 4;
    el.classList.add("is-gathering");
    el.style.transitionDelay = `${Math.round(distFromCenter * 4)}ms`;
    el.style.transform = `translate3d(${stackOffset.toFixed(1)}px, ${(-stackOffset * 0.5).toFixed(1)}px, 0) rotate(0deg)`;
  });

  // 收合成一疊後，銜接自然舒緩洗牌動畫
  const shuffleTimer = setTimeout(() => {
    shuffleStage.className = "shuffle-stage is-visible is-shuffling";
    ribbonSpread.innerHTML = "";
    ribbonCardEls = [];
    shuffleStatus.textContent = "✨ 正在洗牌中，請在心中默念你的問題…";
    TarotAudio.playShuffle();
  }, 1050);
  shuffleIntroTimers.push(shuffleTimer);
}

function autoShuffleAndSpreadForPicking(targetCount) {
  clearShuffleIntroTimers();
  isPickingFromArc = false;
  hidePickProgress();
  ritualStep = 2;
  backToStep1Btn.style.display = "none";

  ritualControl.style.display = "block";
  ritualBtn.style.display = "none";
  ritualBtn.classList.add("is-hidden-btn");
  ribbonSpread.innerHTML = "";
  ribbonCardEls = [];

  // 自動開始洗牌動畫與音效（不需點擊洗牌／停止洗牌）
  shuffleStage.className = "shuffle-stage is-visible is-shuffling";
  shuffleStatus.textContent = "✨ 正在洗牌中，請在心中默念你的問題…";
  TarotAudio.playShuffle();

  const midShuffleSoundTimer = setTimeout(() => {
    TarotAudio.playShuffle();
  }, 1150);
  shuffleIntroTimers.push(midShuffleSoundTimer);

  const deckCopy = (!isDailyMode && chosenCoverCard && chosenCoverCard.type !== "oracle")
    ? FULL_DECK.filter(c => c.id !== chosenCoverCard.id)
    : [...FULL_DECK];
  for (let i = deckCopy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deckCopy[i], deckCopy[j]] = [deckCopy[j], deckCopy[i]];
  }
  shuffledDeckForPick = deckCopy.map(card => ({
    id: card.id,
    rev: Math.random() < 0.5
  }));

  const settleTimer = setTimeout(() => {
    shuffleStage.className = "shuffle-stage is-visible is-settled";
    shuffleStatus.textContent = "✦ 洗牌完成，正在展開 78 張塔羅牌陣…";
    TarotAudio.playSelect();
  }, 2400);
  shuffleIntroTimers.push(settleTimer);

  const spreadTimer = setTimeout(() => {
    ritualStep = 0;
    spread78CardsForPicking(targetCount);
  }, 2950);
  shuffleIntroTimers.push(spreadTimer);
}

function initCoverChoices(subject) {
  clearCoverRevealTimers();
  clearShuffleIntroTimers();
  coverRevealReady = false;
  ribbonSpread.innerHTML = "";
  ribbonCardEls = [];

  coverPool = getOracleCardsForSubject(subject);
  chosenCoverCard = null;
  chosenCoverOrder = null;
  coverSection.classList.remove("is-hidden");
  ritualControl.style.display = "none";
  shuffleStage.className = "shuffle-stage";
  shuffleStatus.textContent = "";
  ritualStep = 1;
  ritualBtn.disabled = false;
  ritualBtn.style.display = "none";
  ritualBtn.textContent = "✦ 開始洗牌 ✦";
  ritualBtn.className = "btn-ritual btn-step1 is-hidden-btn";
  backToStep1Btn.style.display = "inline-block";
  coverGrid.style.minHeight = "";
  coverGrid.innerHTML = "";

  // 重置 3 選 1 引導文字動畫：先「閉上雙眼靜心三秒…」淡入淡出，再淡入「選擇你最有感應的那張」
  coverPromptCalm.classList.remove("is-visible", "is-fading-out");
  coverPromptPick.classList.remove("is-visible", "is-fading-out");

  const calmInTimer = setTimeout(() => {
    coverPromptCalm.classList.add("is-visible");
  }, 100);
  coverRevealTimers.push(calmInTimer);

  const calmOutTimer = setTimeout(() => {
    coverPromptCalm.classList.remove("is-visible");
    coverPromptCalm.classList.add("is-fading-out");
  }, 3000);
  coverRevealTimers.push(calmOutTimer);

  // 靜心提示淡到一半時，無縫浮現「選擇你最有感應的那張」與三張牌
  const pickInTimer = setTimeout(() => {
    coverPromptPick.classList.add("is-visible");
  }, 3450);
  coverRevealTimers.push(pickInTimer);

  const createdSlots = [];

  coverPool.forEach((cardData, idx) => {
    const slot = document.createElement("div");
    slot.className = "cover-card-slot";
    slot.style.setProperty("--rest-rot", "0deg");
    slot.style.setProperty("--rest-ty", "0px");
    slot.innerHTML = `
      <div class="cover-card-inner">
        <div class="cover-face cover-back">
          <img src="${CONFIG.COVER_IMG}" alt="感應牌 ${idx + 1}" onerror="handleCoverImgError(this)" />
        </div>
        <div class="cover-face cover-front">
          <div class="card-art-box">
            <img class="real-card-img" src="${cardData.src}" alt="感應牌 ${cardData.order}"
                 onerror="handleOracleImgError(this, '${cardData.fallbackSrc}')" />
            <div class="blank-card-fallback">
              <div class="blank-num">NO. ${cardData.pad}</div>
            </div>
          </div>
        </div>
      </div>
    `;

    slot.addEventListener("click", () => {
      if (!coverRevealReady || chosenCoverCard || isViewerMode) return;
      chosenCoverCard = cardData;
      chosenCoverOrder = idx + 1;
      TarotAudio.playSelect();

      const allSlots = Array.from(document.querySelectorAll(".cover-card-slot"));
      const gridCenterX = coverGrid.clientWidth / 2;

      allSlots.forEach((el, i) => {
        const elCenterX = el.offsetLeft + el.offsetWidth / 2;
        const dx = gridCenterX - elCenterX;

        if (i === idx) {
          el.classList.add("selected");
          el.style.transform = `translate3d(${dx.toFixed(1)}px, 0px, 0) scale(1.12)`;
        } else {
          const dir = i < idx ? -1 : 1;
          const tilt = dir * 4.5;
          el.classList.add("tucking-away");
          el.style.transform = `translate3d(${dx.toFixed(1)}px, 0px, 0) rotate(${tilt}deg) scale(0.94)`;
        }
      });

      // 選中感應牌置中展示片刻後，收起感應牌並自動洗牌，洗完後直接展開 78 張牌陣抽牌
      const startSpreadTimer = setTimeout(() => {
        coverSection.classList.add("is-hidden");
        const openShuffleTimer = setTimeout(() => {
          autoShuffleAndSpreadForPicking(isDailyMode ? 3 : 9);
        }, 320);
        coverRevealTimers.push(openShuffleTimer);
      }, 1150);
      coverRevealTimers.push(startSpreadTimer);
    });

    coverGrid.appendChild(slot);
    createdSlots.push(slot);

    // 靜心提示轉淡同時，三張牌依序直立淡進出現（蓋牌狀態）
    const enterTimer = setTimeout(() => {
      slot.classList.add("is-entered");
    }, 3500 + idx * 360);
    coverRevealTimers.push(enterTimer);

    // 三張淡進完成後，再依序一張一張翻開牌面
    const flipTimer = setTimeout(() => {
      slot.classList.add("revealed");
      TarotAudio.playFlip();
    }, 4950 + idx * 550);
    coverRevealTimers.push(flipTimer);
  });

  // 三張全部翻開完成後才允許滑動放大與點選
  const readyTimer = setTimeout(() => {
    coverRevealReady = true;
    createdSlots.forEach(s => s.classList.add("can-pick"));
  }, 4950 + 2 * 550 + 800);
  coverRevealTimers.push(readyTimer);
}

// 依 SUBJECTS 清單動態產生主題縮圖卡片（每日最多抽 DAILY_MAX_SUBJECTS 個不同主題，每個主題限 1 次）
const subjectGrid = document.getElementById("subjectGrid");
function getTodayDrawnCount() {
  return Object.keys(todayDrawsBySubject).length;
}

function getRemainingTodayQuota() {
  if (isAdminUser(currentUser)) return SUBJECTS.length;
  return Math.max(0, CONFIG.DAILY_MAX_SUBJECTS - getTodayDrawnCount());
}

function isDailyQuotaReached() {
  if (isAdminUser(currentUser)) return false;
  return getTodayDrawnCount() >= CONFIG.DAILY_MAX_SUBJECTS;
}

function updateDailyEntryUI() {
  if (!dailyStatusBadge || !dailyEntryTag) return;
  const hasSavedDaily = window.location.protocol !== "file:" && !isAdminUser(currentUser) && !!dailyDrawToday;
  dailyStatusBadge.style.display = hasSavedDaily ? "inline-block" : "none";
  if (window.location.protocol === "file:") {
    dailyEntryTag.textContent = "本機測試模式｜點此立即開始今日占卜";
  } else if (hasSavedDaily) {
    dailyEntryTag.textContent = "今日已完成占卜｜點擊回顧今天的結論";
  } else if (isAdminUser(currentUser)) {
    dailyEntryTag.textContent = "測試模式不限次數｜立即感應今日指引";
  } else {
    dailyEntryTag.textContent = "每日免費一次｜不扣除愛情主題次數";
  }
}

function updateQuotaUI() {
  updateDailyEntryUI();
  const quotaReached = isDailyQuotaReached();
  const remaining = getRemainingTodayQuota();
  const hasAnyDrawn = getTodayDrawnCount() > 0;

  if (quotaReached) {
    quotaBanner.classList.add("is-visible");
    subjectSectionLabel.textContent = "今日已占卜主題（點擊可回顧紀錄）";
    subjectSectionLabel.style.display = "block";
    categoryGroup.classList.add("is-visible");
  } else {
    quotaBanner.classList.remove("is-visible");
    subjectSectionLabel.textContent = "";
    subjectSectionLabel.style.display = "none";
    categoryGroup.classList.add("is-visible");
  }
}

function renderSubjects() {
  subjectGrid.innerHTML = "";
  const quotaReached = isDailyQuotaReached();

  // 越後面的主題排在最前面（新主題優先顯示）
  [...SUBJECTS].reverse().forEach(subj => {
    const savedToday = !isAdminUser(currentUser) ? todayDrawsBySubject[subj.id] : null;
    const isLockedByQuota = !savedToday && quotaReached;
    const card = document.createElement("div");
    card.className = `subject-card theme-${subj.theme || "cool"}${savedToday ? " is-drawn" : ""}${isLockedByQuota ? " is-locked" : ""}`;

    const miniCardsHtml = getOracleCardsForSubject(subj).map(cardObj => {
      return `
        <div class="subject-mini-card">
          <img src="${cardObj.src}" alt="${subj.shortTitle}" onerror="handleOracleImgError(this, '${cardObj.fallbackSrc}')" />
        </div>
      `;
    }).join("");

    let badgeHtml = "";
    if (savedToday) {
      badgeHtml = `<span class="subject-status-badge">今日已抽過・檢視結果</span>`;
    } else if (isLockedByQuota) {
      badgeHtml = `<span class="subject-status-badge is-lock-badge">今日已無次數</span>`;
    }

    card.innerHTML = `
      <div class="subject-thumb">
        ${badgeHtml}
        <div class="subject-thumb-title">${subj.shortTitle}</div>
        <div class="subject-thumb-cards">${miniCardsHtml}</div>
      </div>
      <div class="subject-meta">
        <div class="subject-full-title">${subj.fullTitle}</div>
        <div class="subject-tags">${subj.tags}</div>
      </div>
    `;

    card.addEventListener("click", () => {
      if (isViewerMode || isLockedByQuota) return;

      // 此主題今日已抽過：直接還原檢視今日結果，不可重抽
      if (savedToday) {
        selectedSubject = subj;
        const restoredCover = resolveCoverCard(savedToday, subj);
        chosenCoverOrder = savedToday.coverOrder || null;
        drawnCards = savedToday.cards || [];
        flippedCount = 9;
        viewerBadge.textContent = isDailyQuotaReached()
          ? "今日已無次數占卜（檢視今日抽牌紀錄）"
          : `此主題今日已抽過（${savedToday.date || getTodayDateKey()}），可返回占卜其他主題`;
        viewerBadge.style.display = "block";
        step1Panel.style.display = "none";
        step2Panel.style.display = "none";
        renderStage(savedToday.gender || clientName || "", savedToday.category || `${subj.shortTitle}｜${subj.tags}`, restoredCover, true);
        finalizeReading(savedToday.gender || clientName || "", savedToday.category || `${subj.shortTitle}｜${subj.tags}`, restoredCover, true);
        return;
      }

      if (isDailyQuotaReached()) {
        alert("今日已無次數占卜，請明天再來");
        return;
      }

      selectedSubject = subj;
      selectedCategory = `${subj.shortTitle}｜${subj.tags}`;
      step2Info.innerHTML = `主題：<strong>${subj.shortTitle}</strong>`;

      step1Panel.classList.add("panel-hidden-opacity");
      setTimeout(() => {
        step1Panel.style.display = "none";
        step1Panel.classList.remove("panel-hidden-opacity");

        siteHeader.style.display = "none";
        document.body.classList.add("tarot-immersive");

        step2Panel.classList.add("panel-hidden-opacity");
        step2Panel.style.display = "block";
        initCoverChoices(subj);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            step2Panel.classList.remove("panel-hidden-opacity");
          });
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
      }, 380);
    });

    subjectGrid.appendChild(card);
  });
}
renderSubjects();

// 返回首頁／主題列表（同時支援本機測試、已登入會員與檢視連結返回）
function returnToHomeScreen() {
  clearCoverRevealTimers();
  clearShuffleIntroTimers();
  clearStageRevealTimers();
  clearDailyTimers();
  isViewerMode = false;
  pendingQuotaReachedBadge = false;
  isDailyMode = false;
  isPickingFromArc = false;
  hidePickProgress();

  if (window.location.protocol !== "file:") {
    try {
      window.history.replaceState(null, "", window.location.pathname);
    } catch (e) {}
  }

  document.body.classList.remove("tarot-immersive");
  siteHeader.style.display = "";
  viewerBadge.style.display = "none";
  if (dailyViewerBadge) dailyViewerBadge.style.display = "none";
  step2Panel.style.display = "none";
  stageArea.style.display = "none";
  dailyStageArea.style.display = "none";
  dailyInsightBox.classList.remove("is-visible");
  dailyFooterActions.classList.remove("is-visible");
  tarotBoardWrap.classList.remove("is-compact");
  stageClickHint.classList.remove("is-visible");
  revealInsightWrap.classList.remove("is-visible");
  insightBox.classList.remove("is-visible");
  resultBox.classList.remove("is-visible");
  closeCardLightbox();

  if (window.location.protocol === "file:" || currentUser) {
    updateQuotaUI();
    renderSubjects();
    step1Panel.style.display = "block";
  } else {
    initFirebaseAuth();
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

backToSubjectsBtn.addEventListener("click", returnToHomeScreen);
resultHomeBtn.addEventListener("click", returnToHomeScreen);
dailyBackTopBtn.addEventListener("click", returnToHomeScreen);
dailyHomeBtn.addEventListener("click", returnToHomeScreen);

function drawRandomDailyPool(count = 3) {
  const deckCopy = [...FULL_DECK];
  for (let i = deckCopy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deckCopy[i], deckCopy[j]] = [deckCopy[j], deckCopy[i]];
  }
  return deckCopy.slice(0, count).map(card => ({
    id: card.id,
    rev: Math.random() < 0.5
  }));
}

function startDailyFortuneFlow() {
  if (isViewerMode || step1Panel.classList.contains("panel-hidden-opacity")) return;
  TarotAudio.playSelect();

  const savedDaily = window.location.protocol !== "file:" && !isAdminUser(currentUser) ? dailyDrawToday : null;
  if (savedDaily && savedDaily.card) {
    isDailyMode = true;
    step1Panel.style.display = "none";
    step2Panel.style.display = "none";
    if (dailyViewerBadge) {
      dailyViewerBadge.textContent = `今日占卜已完成（${savedDaily.date || getTodayDateKey()}）`;
      dailyViewerBadge.style.display = "inline-flex";
    }
    renderDailyStage([savedDaily.card], savedDaily.card);
    return;
  }

  if (dailyViewerBadge) dailyViewerBadge.style.display = "none";

  isDailyMode = true;
  selectedSubject = null;
  chosenCoverCard = null;
  chosenCoverOrder = null;
  dailyPool = drawRandomDailyPool(3);
  dailyChosenCard = null;
  preloadDrawnCardImages(dailyPool);

  step1Panel.classList.add("panel-hidden-opacity");
  setTimeout(() => {
    step1Panel.style.display = "none";
    step1Panel.classList.remove("panel-hidden-opacity");
    step2Panel.style.display = "none";

    // 今日占卜跳過洗牌，直接進入三選一塔羅蓋牌舞台
    clearCoverRevealTimers();
    clearShuffleIntroTimers();
    renderDailyStage(dailyPool, null);
  }, 340);
}

dailyEntryCard.addEventListener("click", startDailyFortuneFlow);
dailyEntryCard.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    startDailyFortuneFlow();
  }
});

// 主題縮圖區（首頁直接顯示）
const categoryGroup = document.getElementById("categoryGroup");

// 返回重新選擇（同樣淡出淡入並恢復標題與首頁背景）
backToStep1Btn.addEventListener("click", () => {
  if (ritualStep !== 1) return;
  clearCoverRevealTimers();
  clearShuffleIntroTimers();
  clearDailyTimers();
  isDailyMode = false;
  step2Panel.classList.add("panel-hidden-opacity");
  setTimeout(() => {
    step2Panel.style.display = "none";
    step2Panel.classList.remove("panel-hidden-opacity");

    document.body.classList.remove("tarot-immersive");
    siteHeader.style.display = "";

    step1Panel.classList.add("panel-hidden-opacity");
    step1Panel.style.display = "block";
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        step1Panel.classList.remove("panel-hidden-opacity");
      });
    });
  }, 340);
});

// 三階段按鈕：開始洗牌 > 停止洗牌 > 開始抽牌
ritualBtn.addEventListener("click", () => {
  if (!isDailyMode && !chosenCoverCard) {
    alert("請先從上方三張牌中選擇你最有感應的那張");
    return;
  }

  if (ritualStep === 1) {
    ritualBtn.textContent = "✦ 停止洗牌 ✦";
    ritualBtn.className = "btn-ritual btn-step2";
    backToStep1Btn.style.display = "none";
    ritualStep = 2;
    gather78CardsAndShuffle();
  } else if (ritualStep === 2) {
    clearShuffleIntroTimers();
    ribbonSpread.innerHTML = "";
    ribbonCardEls = [];
    ritualBtn.textContent = "✦ 開始抽牌 ✦";
    ritualBtn.className = "btn-ritual btn-step3";
    shuffleStage.className = "shuffle-stage is-visible is-settled";
    shuffleStatus.textContent = isDailyMode
      ? "✦ 今日能量已凝聚，點擊下方重鋪 78 張牌並點選 3 張 ✦"
      : "✦ 牌陣能量已凝聚，點擊下方重鋪 78 張牌並點選 9 張 ✦";
    ritualStep = 3;

    const deckCopy = (!isDailyMode && chosenCoverCard && chosenCoverCard.type !== "oracle")
      ? FULL_DECK.filter(c => c.id !== chosenCoverCard.id)
      : [...FULL_DECK];
    for (let i = deckCopy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deckCopy[i], deckCopy[j]] = [deckCopy[j], deckCopy[i]];
    }
    shuffledDeckForPick = deckCopy.map(card => ({
      id: card.id,
      rev: Math.random() < 0.5
    }));
    TarotAudio.playSelect();
  } else if (ritualStep === 3) {
    ritualStep = 0;
    ritualBtn.disabled = true;
    const targetPickCount = isDailyMode ? 3 : 9;
    spread78CardsForPicking(targetPickCount);
  }
});

/* ============================================================
 * 今日占卜專屬舞台：三張蓋牌 → 點選翻牌 → 翻開其餘兩張 → 收合 → 今日結論
 * ============================================================ */
function createDailyCardSlot(item, isInitiallyFlipped) {
  const cardData = FULL_DECK.find(c => c.id === item.id) || FULL_DECK[0];
  const padId = String(cardData.id).padStart(2, "0");
  const imgSrc = `${CONFIG.IMAGE_DIR}/${padId}.${CONFIG.IMAGE_EXT}`;
  const frontClass = item.rev ? "tarot-front reversed" : "tarot-front";

  const slot = document.createElement("div");
  slot.className = "daily-card-slot";
  slot.innerHTML = `
    <div class="tarot-card ${isInitiallyFlipped ? "flipped" : ""}">
      <div class="tarot-inner">
        <div class="tarot-face tarot-back"></div>
        <div class="tarot-face ${frontClass}">
          <div class="card-art-box">
            <img class="real-card-img" src="${imgSrc}" alt="${cardData.name}"
                 onerror="handleCardImgError(this, '${padId}')" />
            <div class="blank-card-fallback">
              <div class="blank-num">NO. ${padId}</div>
              <div class="blank-divider"></div>
              <div class="blank-name">${cardData.name}</div>
              <div class="blank-en">${cardData.en}</div>
            </div>
          </div>
          <div class="card-caption">
            <div class="card-name">${padId} ${cardData.en}</div>
          </div>
        </div>
      </div>
    </div>
  `;
  return { slot, cardData, padId, imgSrc };
}

function renderDailyStage(pool, restoredChosenCard) {
  clearDailyTimers();
  siteHeader.style.display = "none";
  document.body.classList.add("tarot-immersive");
  stageArea.style.display = "none";
  dailyStageArea.style.display = "block";
  dailyCardsGrid.innerHTML = "";
  dailyInsightBox.classList.remove("is-visible");
  dailyFooterActions.classList.remove("is-visible");

  const homeLabel = window.location.protocol === "file:" ? "回首頁重新測試" : "回首頁";
  dailyBackTopBtn.textContent = homeLabel;
  dailyHomeBtn.textContent = homeLabel;

  // 若為回顧今天已抽過的結果，直接置中展示該張牌與結論
  if (restoredChosenCard) {
    dailyChosenCard = restoredChosenCard;
    dailyPrompt.textContent = "✦ 今日專屬塔羅指引 ✦";
    const { slot, cardData, padId, imgSrc } = createDailyCardSlot(restoredChosenCard, true);
    slot.classList.add("is-entered", "is-chosen", "is-settled-solo");
    const cardEl = slot.querySelector(".tarot-card");
    cardEl.addEventListener("click", () => {
      openCardLightbox({
        groupLabel: "今日占卜主牌",
        imgSrc,
        name: `${padId} ${cardData.name}`,
        en: cardData.en,
        isReversed: !!restoredChosenCard.rev,
        isOracle: false,
        keywords: getCardKeywords(cardData.id, !!restoredChosenCard.rev)
      });
    });
    dailyCardsGrid.appendChild(slot);
    renderDailyFortuneInsight(restoredChosenCard);
    dailyFooterActions.classList.add("is-visible");
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  dailyChosenCard = null;
  dailyPrompt.textContent = "憑直覺點選一張屬於今天的塔羅牌";
  const slotMetaList = [];

  pool.forEach((item, idx) => {
    const meta = createDailyCardSlot(item, false);
    const { slot, cardData, padId, imgSrc } = meta;
    const cardEl = slot.querySelector(".tarot-card");
    slotMetaList.push({ ...meta, item, cardEl });

    slot.addEventListener("click", () => {
      // 已完成收合後，點擊選中主牌可打開燈箱檢視關鍵詞
      if (dailyChosenCard) {
        if (slot.classList.contains("is-settled-solo")) {
          openCardLightbox({
            groupLabel: "今日占卜主牌",
            imgSrc,
            name: `${padId} ${cardData.name}`,
            en: cardData.en,
            isReversed: !!item.rev,
            isOracle: false,
            keywords: getCardKeywords(cardData.id, !!item.rev)
          });
        }
        return;
      }

      if (!slot.classList.contains("can-pick")) return;
      dailyChosenCard = item;

      // 1. 立刻翻開使用者點選的那張牌
      slotMetaList.forEach(m => m.slot.classList.remove("can-pick"));
      slot.classList.add("is-chosen");
      cardEl.classList.add("flipped");
      TarotAudio.playFlip();
      TarotAudio.playSelect();
      dailyPrompt.textContent = "正在揭曉另外兩張牌面…";

      // 2. 接著依序翻開另外兩張牌供查看
      const others = slotMetaList.filter((_, i) => i !== idx);
      others.forEach((other, oIdx) => {
        const flipOtherTimer = setTimeout(() => {
          other.cardEl.classList.add("flipped");
          TarotAudio.playFlip();
        }, 700 + oIdx * 360);
        dailyTimers.push(flipOtherTimer);
      });

      // 3. 停留片刻後，把未選中的兩張收合淡出，只留下選中牌置中
      const tuckTimer = setTimeout(() => {
        const gridCenterX = dailyCardsGrid.clientWidth / 2;
        slotMetaList.forEach((m, i) => {
          const elCenterX = m.slot.offsetLeft + m.slot.offsetWidth / 2;
          const dx = gridCenterX - elCenterX;
          if (i === idx) {
            m.slot.style.transform = `translate3d(${dx.toFixed(1)}px, 0px, 0) scale(1.08)`;
          } else {
            const dir = i < idx ? -1 : 1;
            m.slot.classList.add("is-tucking-away");
            m.slot.style.transform = `translate3d(${dx.toFixed(1)}px, 0px, 0) rotate(${dir * 4}deg) scale(0.92)`;
          }
        });
        dailyPrompt.textContent = "✦ 今日專屬塔羅指引 ✦";
      }, 2400);
      dailyTimers.push(tuckTimer);

      // 4. 收合完成後移除另兩張佔位並保持主牌正中，接著緩緩浮現今日結論評語
      const settleTimer = setTimeout(() => {
        slotMetaList.forEach((m, i) => {
          if (i !== idx) {
            m.slot.style.display = "none";
          } else {
            m.slot.style.transition = "none";
            m.slot.style.transform = "scale(1.06)";
            m.slot.classList.add("is-settled-solo");
            void m.slot.offsetWidth;
            m.slot.style.transition = "";
          }
        });

        TarotAudio.playComplete();
        renderDailyFortuneInsight(item);

        // 雲端寫入今日占卜獨立紀錄（每日限 1 次，不扣除愛情主題額度）
        if (isFirebaseReady && currentUser && !isAdminUser(currentUser)) {
          const todayKey = getTodayDateKey();
          const docId = `${currentUser.uid}_${todayKey}_daily_fortune`;
          const record = {
            uid: currentUser.uid,
            email: currentUser.email || "",
            displayName: currentUser.displayName || "",
            date: todayKey,
            subjectId: "daily_fortune",
            card: item,
            timestamp: new Date().toLocaleString("zh-TW", { hour12: false })
          };
          dailyDrawToday = record;
          firebaseDb.collection("daily_draws").doc(docId).set({
            ...record,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
          }).catch(err => {
            console.error("寫入今日占卜紀錄失敗：", err);
          });
        }

        const footerTimer = setTimeout(() => {
          dailyFooterActions.classList.add("is-visible");
        }, 1650);
        dailyTimers.push(footerTimer);
      }, 3180);
      dailyTimers.push(settleTimer);
    });

    dailyCardsGrid.appendChild(slot);

    const enterTimer = setTimeout(() => {
      slot.classList.add("is-entered");
    }, 140 + idx * 180);
    dailyTimers.push(enterTimer);
  });

  const readyTimer = setTimeout(() => {
    slotMetaList.forEach(m => m.slot.classList.add("can-pick"));
  }, 140 + 2 * 180 + 420);
  dailyTimers.push(readyTimer);

  window.scrollTo({ top: 0, behavior: "smooth" });
}

let stageRevealTimers = [];

function clearStageRevealTimers() {
  stageRevealTimers.forEach(t => clearTimeout(t));
  stageRevealTimers = [];
}

// 自然手工擺放姿態（不重疊，每組各有柔和微傾與高低錯落）
const NATURAL_LAYOUT_PRESETS = [
  [
    { rot: -4.2, tx: -2, ty: 8 },
    { rot: 1.4, tx: 1, ty: -6 },
    { rot: 3.8, tx: 2, ty: 6 }
  ],
  [
    { rot: -2.8, tx: 2, ty: -5 },
    { rot: -1.6, tx: -1, ty: 9 },
    { rot: 4.5, tx: -2, ty: -3 }
  ],
  [
    { rot: -3.8, tx: -1, ty: 3 },
    { rot: 3.6, tx: 1, ty: 2 },
    { rot: -1.2, tx: 0, ty: 4 }
  ]
];

function getNaturalCardPose(index, cardId, isDeterministic) {
  const groupIdx = Math.floor(index / 3);
  const posIdx = index % 3;
  const base = NATURAL_LAYOUT_PRESETS[groupIdx][posIdx];

  const randSeed = (n) => {
    const x = Math.sin((cardId + 1) * 17.23 + (index + 1) * 9.41 + n * 4.7) * 10000;
    return x - Math.floor(x);
  };

  const jitterRot = ((isDeterministic ? randSeed(1) : Math.random()) - 0.5) * 2.4;
  const jitterTx = ((isDeterministic ? randSeed(2) : Math.random()) - 0.5) * 5;
  const jitterTy = ((isDeterministic ? randSeed(3) : Math.random()) - 0.5) * 6;

  return {
    rot: (base.rot + jitterRot).toFixed(1),
    tx: (base.tx + jitterTx).toFixed(1),
    ty: (base.ty + jitterTy).toFixed(1)
  };
}

function syncHomeButtonsText(projectedUsedDelta = 0) {
  backToSubjectsBtn.style.display = "inline-block";
  if (window.location.protocol === "file:") {
    backToSubjectsBtn.textContent = "回首頁重新測試";
    resultHomeBtn.textContent = "回首頁重新測試";
  } else if (!isViewerMode) {
    const remaining = isAdminUser(currentUser)
      ? SUBJECTS.length
      : Math.max(0, getRemainingTodayQuota() - projectedUsedDelta);
    const quotaReached = !isAdminUser(currentUser) && remaining <= 0;
    backToSubjectsBtn.textContent = quotaReached
      ? "回首頁查看主題"
      : `占卜其他主題（今日剩餘 ${remaining} 次）`;
    resultHomeBtn.textContent = quotaReached
      ? "回首頁查看主題"
      : "占卜其他主題";
  } else {
    backToSubjectsBtn.textContent = "回首頁";
    resultHomeBtn.textContent = "回首頁";
  }
}

function renderStage(name, category, coverCard, autoFlip) {
  clearStageRevealTimers();
  pendingQuotaReachedBadge = false;
  if (!autoFlip) {
    viewerBadge.style.display = "none";
  }
  siteHeader.style.display = "none";
  document.body.classList.add("tarot-immersive");
  stageArea.style.display = "block";
  const stageCoverSlot = document.getElementById("stageCoverSlot");
  const tarotBoardMain = document.getElementById("tarotBoardMain");
  const triangleTop = document.getElementById("triangleTop");
  const triangleBottom = document.getElementById("triangleBottom");
  stageCoverSlot.innerHTML = "";
  tarotBoardMain.innerHTML = "";
  triangleTop.innerHTML = "";
  triangleBottom.innerHTML = "";
  tarotBoardWrap.classList.remove("is-compact");
  stageClickHint.classList.remove("is-visible");
  revealInsightWrap.classList.remove("is-visible");
  insightBox.classList.remove("is-visible");
  resultBox.classList.remove("is-visible");

  // 進入舞台當下即固定好回首頁按鈕文字，避免發牌完畢時文字突然變動
  const willConsumeQuota = !autoFlip && !isViewerMode && window.location.protocol !== "file:" && !isAdminUser(currentUser);
  syncHomeButtonsText(willConsumeQuota ? 1 : 0);

  const activeSubj = findSubjectByCategory(category);
  const groupLabels = getSubjectGroupLabels(activeSubj);
  triangleGroupLabel.textContent = groupLabels[2];

  const subjectShortTitle = activeSubj ? activeSubj.shortTitle : (category ? category.split("｜")[0] : "");
  const subjectFullTitle = activeSubj ? activeSubj.fullTitle : "";
  const coverSubjectHtml = subjectShortTitle
    ? `
      <div class="stage-cover-subject">
        <div class="stage-cover-subject-title">${subjectShortTitle}</div>
        ${subjectFullTitle ? `<div class="stage-cover-subject-sub">${subjectFullTitle}</div>` : ""}
      </div>
    `
    : "";

  const group1LabelEl = document.createElement("div");
  group1LabelEl.className = "stage-group-label";
  group1LabelEl.textContent = groupLabels[0];
  tarotBoardMain.appendChild(group1LabelEl);

  const isOracleCover = coverCard && coverCard.type === "oracle";
  const coverPadId = isOracleCover
    ? coverCard.pad
    : String(coverCard.id).padStart(2, "0");
  const coverImgSrc = isOracleCover
    ? coverCard.src
    : `${CONFIG.IMAGE_DIR}/${coverPadId}.${CONFIG.IMAGE_EXT}`;
  const coverOnError = isOracleCover
    ? `handleOracleImgError(this, '${coverCard.fallbackSrc}')`
    : `handleCardImgError(this, '${coverPadId}')`;
  const orderBgHtml = chosenCoverOrder
    ? `<div class="cover-order-bg" aria-hidden="true">${chosenCoverOrder}</div>`
    : "";
  const coverCaptionHtml = isOracleCover
    ? ""
    : `
      <div class="card-caption">
        <div class="card-name">${coverPadId} ${coverCard.name}</div>
        <div class="card-orientation upright-tag">感應牌</div>
      </div>
    `;
  stageCoverSlot.innerHTML = `
    ${orderBgHtml}
    <div class="stage-cover-card" title="點擊放大檢視感應牌">
      <div class="card-art-box">
        <img class="real-card-img" src="${coverImgSrc}" alt="${coverCard.name}"
             onerror="${coverOnError}" />
        <div class="blank-card-fallback">
          <div class="blank-num">NO. ${coverPadId}</div>
          ${isOracleCover ? "" : `<div class="blank-divider"></div><div class="blank-name">${coverCard.name}</div><div class="blank-en">${coverCard.en}</div>`}
        </div>
      </div>
      ${coverCaptionHtml}
    </div>
    ${coverSubjectHtml}
  `;

  const stageCoverEl = stageCoverSlot.querySelector(".stage-cover-card");
  if (stageCoverEl) {
    stageCoverEl.addEventListener("click", () => {
      openCardLightbox({
        groupLabel: "專屬神諭感應牌",
        imgSrc: coverImgSrc,
        name: isOracleCover ? `感應牌・第 ${chosenCoverOrder || coverCard.order} 張` : `${coverPadId} ${coverCard.name}`,
        en: isOracleCover ? "" : coverCard.en,
        isReversed: false,
        isOracle: isOracleCover,
        keywords: [],
        showOnlyName: true
      });
    });
  }

  if (!autoFlip) {
    flippedCount = 0;
  } else {
    stageClickHint.classList.add("is-visible");
  }

  drawnCards.forEach((item, index) => {
    if (index === 3) {
      const group2LabelEl = document.createElement("div");
      group2LabelEl.className = "stage-group-label";
      group2LabelEl.textContent = groupLabels[1];
      tarotBoardMain.appendChild(group2LabelEl);
    }

    const cardData = FULL_DECK.find(c => c.id === item.id);
    const padId = String(cardData.id).padStart(2, "0");
    const imgSrc = `${CONFIG.IMAGE_DIR}/${padId}.${CONFIG.IMAGE_EXT}`;
    const pose = getNaturalCardPose(index, cardData.id, autoFlip);
    const groupIdx = Math.floor(index / 3);

    const slot = document.createElement("div");
    slot.className = "tarot-slot" + (autoFlip ? " is-shown" : "");
    slot.style.setProperty("--rot", `${pose.rot}deg`);
    slot.style.setProperty("--tx", `${pose.tx}px`);
    slot.style.setProperty("--ty", `${pose.ty}px`);

    const frontClass = item.rev ? "tarot-front reversed" : "tarot-front";

    slot.innerHTML = `
      <div class="tarot-card ${autoFlip ? "flipped" : ""}" data-index="${index}">
        <div class="tarot-inner">
          <div class="tarot-face tarot-back"></div>
          <div class="tarot-face ${frontClass}">
            <div class="card-art-box">
              <img class="real-card-img" src="${imgSrc}" alt="${cardData.name}"
                   onerror="handleCardImgError(this, '${padId}')" />
              <div class="blank-card-fallback">
                <div class="blank-num">NO. ${padId}</div>
                <div class="blank-divider"></div>
                <div class="blank-name">${cardData.name}</div>
                <div class="blank-en">${cardData.en}</div>
              </div>
            </div>
            <div class="card-caption">
              <div class="card-name">${padId} ${cardData.en}</div>
            </div>
          </div>
        </div>
      </div>
    `;

    const cardEl = slot.querySelector(".tarot-card");
    cardEl.addEventListener("click", () => {
      if (!cardEl.classList.contains("flipped")) return;
      openCardLightbox({
        groupLabel: `${groupLabels[groupIdx]}（第 ${(index % 3) + 1} 張）`,
        imgSrc,
        name: `${padId} ${cardData.name}`,
        en: cardData.en,
        isReversed: !!item.rev,
        isOracle: false,
        keywords: [],
        showOnlyName: true
      });
    });

    if (index < 6) {
      tarotBoardMain.appendChild(slot);
    } else if (index < 8) {
      // 第三組倒三角上排：左1 (index 6)、右2 (index 7)
      triangleTop.appendChild(slot);
    } else {
      // 第三組倒三角下排置中：下3 (index 8)
      triangleBottom.appendChild(slot);
    }

    if (!autoFlip) {
      // 逐張發牌：一張一張柔和滑落定位（蓋牌）後，緊接著平滑翻開
      const dealTime = 220 + index * 420;
      const showTimer = setTimeout(() => {
        slot.classList.add("is-shown");
      }, dealTime);
      stageRevealTimers.push(showTimer);

      const flipTimer = setTimeout(() => {
        cardEl.classList.add("flipped");
        TarotAudio.playFlip();
        flippedCount++;
        if (flippedCount === 9) {
          stageClickHint.classList.add("is-visible");
          const finishTimer = setTimeout(() => {
            TarotAudio.playComplete();
            finalizeReading(name, category, coverCard, false, true);
          }, 1100);
          stageRevealTimers.push(finishTimer);
        }
      }, dealTime + 360);
      stageRevealTimers.push(flipTimer);
    }
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

let lastReadingSnapshot = null;

function finalizeReading(name, category, coverCard, skipCloudSave = false, waitForRevealClick = false) {
  const timestamp = new Date().toLocaleString("zh-TW", { hour12: false });
  const activeSubj = findSubjectByCategory(category);
  const groupLabels = getSubjectGroupLabels(activeSubj);
  const isOracleCover = coverCard && coverCard.type === "oracle";
  const coverPadId = isOracleCover
    ? coverCard.pad
    : String(coverCard.id).padStart(2, "0");
  const coverOrderNum = chosenCoverOrder || (isOracleCover ? coverCard.order : null);
  const coverDisplayText = isOracleCover
    ? `第 ${coverOrderNum} 張`
    : `${coverPadId} ${coverCard.name}`;

  renderReadingInsight(activeSubj, drawnCards, !waitForRevealClick);

  const payload = isOracleCover
    ? { n: name, cat: category, covDir: coverCard.folder, covOrd: coverOrderNum, c: drawnCards, t: timestamp }
    : { n: name, cat: category, covId: coverCard.id, covOrd: chosenCoverOrder, c: drawnCards, t: timestamp };
  const encoded = btoa(encodeURIComponent(JSON.stringify(payload)));

  if (window.location.protocol !== "file:") {
    try {
      window.history.replaceState(null, "", `?r=${encoded}`);
    } catch (e) {}
  }

  lastReadingSnapshot = {
    name,
    category,
    subject: activeSubj,
    groupLabels,
    coverCard,
    coverOrder: coverOrderNum,
    cards: drawnCards.map(c => ({ ...c })),
    timestamp,
    insight: lastReadingInsight
  };

  const names = drawnCards.map(item => {
    const card = FULL_DECK.find(c => c.id === item.id);
    const padId = String(card.id).padStart(2, "0");
    return `${padId} ${card.name}（${item.rev ? "逆位" : "正位"}）`;
  });

  const summaryText = [
    `主題：${category}`,
    `封面牌：${coverDisplayText}`,
    `時間：${timestamp}`,
    `【${groupLabels[0]}】`,
    ` 1. ${names[0]}`,
    ` 2. ${names[1]}`,
    ` 3. ${names[2]}`,
    `【${groupLabels[1]}】`,
    ` 1. ${names[3]}`,
    ` 2. ${names[4]}`,
    ` 3. ${names[5]}`,
    `【${groupLabels[2]}】`,
    ` 1. ${names[6]}`,
    ` 2. ${names[7]}`,
    ` 3. ${names[8]}`
  ].join("\n");

  resultSummary.value = summaryText;

  if (waitForRevealClick) {
    // 1+9 發完牌後先柔和縮小一點，並浮現「查看解說」按鈕
    tarotBoardWrap.classList.add("is-compact");
    const showBtnTimer = setTimeout(() => {
      revealInsightWrap.classList.add("is-visible");
    }, 450);
    stageRevealTimers.push(showBtnTimer);
  } else {
    tarotBoardWrap.classList.add("is-compact");
    revealInsightWrap.classList.remove("is-visible");
    requestAnimationFrame(() => {
      insightBox.classList.add("is-visible");
      resultBox.classList.add("is-visible");
    });
  }

  // 將本次抽牌紀錄寫入雲端 Firestore（依「帳號＋今日日期＋主題」鎖定，每個主題每日限抽 1 次）
  if (!skipCloudSave && isFirebaseReady && currentUser && !isViewerMode && !isAdminUser(currentUser)) {
    const todayKey = getTodayDateKey();
    const subjId = selectedSubject ? selectedSubject.id : "default";
    const docId = `${currentUser.uid}_${todayKey}_${subjId}`;
    const drawRecord = {
      uid: currentUser.uid,
      email: currentUser.email || "",
      displayName: currentUser.displayName || "",
      date: todayKey,
      subjectId: subjId,
      gender: name,
      category: category,
      coverId: isOracleCover ? null : coverCard.id,
      coverFolder: isOracleCover ? coverCard.folder : null,
      coverOrder: coverOrderNum,
      cards: drawnCards,
      timestamp: timestamp
    };
    todayDrawsBySubject[subjId] = drawRecord;

    firebaseDb.collection("daily_draws").doc(docId).set({
      ...drawRecord,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    }).catch(err => {
      console.error("寫入今日抽牌紀錄失敗：", err);
    });
  }

  // 同步回首頁／占卜其他主題按鈕狀態（文字於進場時已預先一致設定）
  syncHomeButtonsText(0);
  if (!isViewerMode && window.location.protocol !== "file:" && isDailyQuotaReached() && !skipCloudSave) {
    if (waitForRevealClick) {
      pendingQuotaReachedBadge = true;
    } else {
      viewerBadge.textContent = "今日已無次數占卜";
      viewerBadge.style.display = "inline-flex";
    }
  }

  if (typeof gtag === "function" && !isViewerMode && !skipCloudSave) {
    gtag('event', 'tarot_draw_complete', {
      client_name: name,
      category: category,
      cover_card: isOracleCover ? `oracle/${coverCard.folder}/${coverCard.pad}` : `${coverPadId} ${coverCard.name}`
    });
  }

  const encodedMsg = encodeURIComponent(summaryText);
  lineShareBtn.href = `https://line.me/R/msg/text/?${encodedMsg}`;
}

async function handleSignedInUser(user) {
  currentUser = user;
  authBar.classList.add("is-visible");
  authUserName.textContent = user.displayName || user.email || "已登入";
  if (user.photoURL) {
    authAvatar.src = user.photoURL;
    authAvatar.style.display = "block";
  } else {
    authAvatar.style.display = "none";
  }

  loginPanel.style.display = "none";
  authStatusMsg.textContent = "";

  // 查詢雲端確認該帳號今日各主題與「今日占卜」是否已抽過
  todayDrawsBySubject = {};
  dailyDrawToday = null;
  if (!isAdminUser(user)) {
    const todayKey = getTodayDateKey();
    try {
      const [snaps, dailySnap] = await Promise.all([
        Promise.all(
          SUBJECTS.map(subj =>
            firebaseDb.collection("daily_draws").doc(`${user.uid}_${todayKey}_${subj.id}`).get()
          )
        ),
        firebaseDb.collection("daily_draws").doc(`${user.uid}_${todayKey}_daily_fortune`).get()
      ]);
      snaps.forEach((snap, idx) => {
        if (snap.exists) {
          todayDrawsBySubject[SUBJECTS[idx].id] = snap.data();
        }
      });
      if (dailySnap && dailySnap.exists) {
        dailyDrawToday = dailySnap.data();
      }
    } catch (err) {
      console.error("讀取今日抽牌紀錄失敗：", err);
    }
  }

  updateQuotaUI();
  renderSubjects();
  step1Panel.style.display = "block";
}

function resetToLoginScreen() {
  currentUser = null;
  todayDrawsBySubject = {};
  dailyDrawToday = null;
  isDailyMode = false;
  pendingQuotaReachedBadge = false;
  isPickingFromArc = false;
  hidePickProgress();
  clearCoverRevealTimers();
  clearShuffleIntroTimers();
  clearStageRevealTimers();
  clearDailyTimers();
  authBar.classList.remove("is-visible");
  document.body.classList.remove("tarot-immersive");
  siteHeader.style.display = "";
  viewerBadge.style.display = "none";
  if (dailyViewerBadge) dailyViewerBadge.style.display = "none";
  backToSubjectsBtn.style.display = "none";
  quotaBanner.classList.remove("is-visible");
  step1Panel.style.display = "none";
  step2Panel.style.display = "none";
  stageArea.style.display = "none";
  dailyStageArea.style.display = "none";
  dailyInsightBox.classList.remove("is-visible");
  dailyFooterActions.classList.remove("is-visible");
  tarotBoardWrap.classList.remove("is-compact");
  stageClickHint.classList.remove("is-visible");
  revealInsightWrap.classList.remove("is-visible");
  insightBox.classList.remove("is-visible");
  resultBox.classList.remove("is-visible");
  closeCardLightbox();
  loginPanel.style.display = "block";
}

function isInAppBrowser() {
  const ua = navigator.userAgent || "";
  return /Line\/|FBAN|FBAV|Instagram|MicroMessenger/i.test(ua);
}

function initFirebaseAuth() {
  if (isInAppBrowser()) {
    authStatusMsg.innerHTML = "⚠️ 偵測到您正使用 LINE／社群內建瀏覽器，Google 會封鎖登入。<br />請點右上角或右下角選單，選擇<strong>「以預設瀏覽器開啟（Safari / Chrome）」</strong>即可順利登入。";
    googleLoginBtn.disabled = true;
    return;
  }

  if (window.location.protocol === "file:") {
    // 本機雙擊檔案預覽時直接略過登入，方便隨時測試畫面與動畫
    loginPanel.style.display = "none";
    subjectSectionLabel.textContent = "";
    subjectSectionLabel.style.display = "none";
    updateDailyEntryUI();
    renderSubjects();
    step1Panel.style.display = "block";
    return;
  }

  if (isPlaceholderFirebaseConfig()) {
    authStatusMsg.innerHTML = "⚠️ 尚未填入您的 Firebase 設定金鑰（<code>FIREBASE_CONFIG</code>），請先依照 <strong>FIREBASE_SETUP.md</strong> 完成設定。";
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
        handleSignedInUser(user);
      } else {
        authStatusMsg.textContent = "";
        resetToLoginScreen();
      }
    });
  } catch (err) {
    console.error("Firebase 初始化失敗：", err);
    authStatusMsg.textContent = "系統初始化失敗，請檢查 Firebase 設定是否正確。";
  }
}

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
      authStatusMsg.textContent = "此網域尚未加入 Firebase 授權清單，請於 Firebase 後台加入授權網域。";
    } else {
      authStatusMsg.textContent = `登入失敗：${err.message || "請稍後再試"}`;
    }
  }
});

logoutBtn.addEventListener("click", async () => {
  if (!isFirebaseReady) return;
  try {
    // 登出時清掉網址上的 ?r=...，避免登出後停在還原參數
    try {
      window.history.replaceState(null, "", window.location.pathname);
    } catch (e) {}
    await firebaseAuth.signOut();
  } catch (err) {
    console.error("登出失敗：", err);
  }
});

window.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const encoded = params.get("r");
  if (encoded) {
    try {
      const decoded = JSON.parse(decodeURIComponent(atob(encoded)));
      isViewerMode = true;
      loginPanel.style.display = "none";
      viewerBadge.textContent = "占卜師檢視模式：此為已鎖定的客製抽牌結果";
      viewerBadge.style.display = "block";
      step1Panel.style.display = "none";
      step2Panel.style.display = "none";

      const restoredCover = resolveCoverCard(decoded, SUBJECTS[0]);
      chosenCoverOrder = decoded.covOrd || null;
      drawnCards = decoded.c;
      flippedCount = 9;
      renderStage(decoded.n, decoded.cat, restoredCover, true);
      finalizeReading(decoded.n, decoded.cat, restoredCover, true);
      return;
    } catch (e) {
      console.error("無效的牌陣分享連結", e);
    }
  }

  initFirebaseAuth();
});

// 防止右鍵另存圖片、拖曳圖片與 Ctrl+S 另存網頁（保留抽牌紀錄框可複製文字與牌陣匯出預覽圖可長按儲存）
document.addEventListener("contextmenu", (e) => {
  if (!e.target.closest("#resultSummary, .export-preview-img")) {
    e.preventDefault();
  }
});

document.addEventListener("dragstart", (e) => {
  e.preventDefault();
});

document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
    e.preventDefault();
  }
});


function smoothScrollToElement(targetEl, durationMs = 1450, offsetTop = 24) {
  if (!targetEl) return;
  const startY = window.scrollY || window.pageYOffset || 0;
  const rect = targetEl.getBoundingClientRect();
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const targetY = Math.min(maxScroll, Math.max(0, startY + rect.top - offsetTop));
  const diff = targetY - startY;
  if (Math.abs(diff) < 2) return;

  let cancelled = false;
  const cancelScroll = () => { cancelled = true; };
  window.addEventListener("wheel", cancelScroll, { passive: true, once: true });
  window.addEventListener("touchstart", cancelScroll, { passive: true, once: true });

  const startTime = performance.now();
  function step(now) {
    if (cancelled) return;
    const t = Math.min(1, (now - startTime) / durationMs);
    const eased = t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
    window.scrollTo(0, startY + diff * eased);
    if (t < 1) {
      requestAnimationFrame(step);
    }
  }
  requestAnimationFrame(step);
}

revealInsightBtn.addEventListener("click", () => {
  TarotAudio.playSelect();
  revealInsightWrap.classList.remove("is-visible");
  if (pendingQuotaReachedBadge) {
    pendingQuotaReachedBadge = false;
    viewerBadge.textContent = "今日已無次數占卜";
    viewerBadge.style.display = "inline-flex";
  }
  requestAnimationFrame(() => {
    insightBox.classList.add("is-visible");
    const scrollTimer = setTimeout(() => {
      smoothScrollToElement(insightBox, 1450, 24);
    }, 260);
    stageRevealTimers.push(scrollTimer);

    // 待五則占卜師對話氣泡依序緩緩浮現後，再柔和展開下方抽牌紀錄框
    const resultTimer = setTimeout(() => {
      resultBox.classList.add("is-visible");
    }, 3800);
    stageRevealTimers.push(resultTimer);
  });
});

// 滑鼠滑過按鈕、主題卡片或 1+9 牌卡時播放對應音效
let lastHoveredInteractive = null;
let lastHoveredStageCard = null;
document.addEventListener("mouseover", (e) => {
  const stageCard = e.target.closest(".stage-cover-card, .tarot-card.flipped, .daily-card-slot.can-pick .tarot-card, .ribbon-card.is-pickable");
  if (stageCard && stageCard !== lastHoveredStageCard) {
    lastHoveredStageCard = stageCard;
    TarotAudio.playCardHover();
  }

  const target = e.target.closest("button, a.btn-line, .subject-card, .daily-entry-card");
  if (!target || target === lastHoveredInteractive) return;
  if (target.disabled || target.classList.contains("is-locked")) return;
  lastHoveredInteractive = target;
  TarotAudio.playHover();
});
document.addEventListener("mouseout", (e) => {
  if (lastHoveredStageCard && (!e.relatedTarget || !lastHoveredStageCard.contains(e.relatedTarget))) {
    lastHoveredStageCard = null;
  }
  if (lastHoveredInteractive && (!e.relatedTarget || !lastHoveredInteractive.contains(e.relatedTarget))) {
    lastHoveredInteractive = null;
  }
});

saveImgBtn.addEventListener("click", () => saveReadingImage(lastReadingSnapshot, saveImgBtn));

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(resultSummary.value);
    copyBtn.textContent = "已複製到剪貼簿！";
    setTimeout(() => { copyBtn.textContent = "複製抽牌紀錄"; }, 2500);
  } catch (err) {
    resultSummary.select();
    document.execCommand("copy");
    copyBtn.textContent = "已複製！";
  }
});
