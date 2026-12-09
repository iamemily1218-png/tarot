/* ============================================================
 * 簡易能量總評與三組牌陣評語引擎
 * 調整元素解說、第一／二／三組評語句型與小提醒文案請編輯此檔
 * ============================================================ */

function buildReadingInsight(subject, cards) {
  const counts = { major: 0, wands: 0, cups: 0, swords: 0, pentacles: 0 };
  let revCount = 0;

  const detailed = cards.map(item => {
    const card = FULL_DECK.find(c => c.id === item.id) || FULL_DECK[0];
    counts[card.suitKey] = (counts[card.suitKey] || 0) + 1;
    if (item.rev) revCount++;
    return {
      card,
      rev: !!item.rev,
      keywords: getCardKeywords(card.id, !!item.rev)
    };
  });

  const uprightCount = cards.length - revCount;
  const elementMeta = [
    { key: "major", label: "大阿爾克那", hint: "命定與關鍵轉折" },
    { key: "cups", label: "水・聖杯", hint: "情感與羈絆" },
    { key: "wands", label: "火・權杖", hint: "熱情與行動力" },
    { key: "swords", label: "風・寶劍", hint: "思緒與拉扯" },
    { key: "pentacles", label: "土・錢幣", hint: "現實與穩定度" }
  ];

  const sortedEls = [...elementMeta].sort((a, b) => counts[b.key] - counts[a.key]);
  const topEl = sortedEls[0];
  const secondEl = sortedEls[1];

  let badge = "能量流動平衡";
  if (counts.major >= 4) badge = "命運轉折強烈";
  else if (revCount >= 6) badge = "內耗拉扯偏重";
  else if (uprightCount >= 7) badge = "正向推進順暢";
  else if (topEl.key === "cups") badge = "情感羈絆濃厚";
  else if (topEl.key === "swords") badge = "思緒防備較重";
  else if (topEl.key === "wands") badge = "行動火花湧動";
  else if (topEl.key === "pentacles") badge = "現實考量主導";

  const elementDescriptions = {
    major: "大阿爾克那占比高，代表這段關係對雙方都具有深刻課題與關鍵轉折點，並非短暫情緒。",
    cups: "水元素（聖杯）能量突出，顯示彼此之間仍有明顯的情感牽動、思念或未說出口的在意。",
    wands: "火元素（權杖）能量活躍，代表內在仍有衝動、火花或想主動試探的念頭，關係尚未完全冷卻。",
    swords: "風元素（寶劍）能量偏強，代表雙方容易想太多、嘴硬或因溝通誤會產生防備與拉扯。",
    pentacles: "土元素（錢幣）能量明顯，代表對方會偏向務實衡量生活節奏、現實條件與長期穩定度。"
  };

  let flowDesc = "";
  if (revCount >= 6) {
    flowDesc = `整體逆位偏多（正位 ${uprightCount} 張／逆位 ${revCount} 張），能量偏向內收、壓抑或卡頓，許多想法藏在心底沒有直接表態。`;
  } else if (uprightCount >= 6) {
    flowDesc = `整體正位居多（正位 ${uprightCount} 張／逆位 ${revCount} 張），能量流動相對明朗，外在態度與內心方向較一致，較容易看見明確訊號。`;
  } else {
    flowDesc = `正逆位比例接近（正位 ${uprightCount} 張／逆位 ${revCount} 張），呈現「想靠近又有所顧慮」的拉鋸狀態，進度會隨雙方互動氣氛而浮動。`;
  }

  const secondNote = counts[secondEl.key] >= 2
    ? `同時伴隨「${secondEl.label}」（${secondEl.hint}）的影響。`
    : "";

  const leadText = `${elementDescriptions[topEl.key]}${secondNote}${flowDesc}`;

  const groupLabels = getSubjectGroupLabels(subject);

  function getGroupSuit(slice) {
    const sc = { major: 0, cups: 0, wands: 0, swords: 0, pentacles: 0 };
    slice.forEach(x => { sc[x.card.suitKey] = (sc[x.card.suitKey] || 0) + 1; });
    const ordered = Object.entries(sc).sort((a, b) => b[1] - a[1]);
    if (ordered[0][1] >= 2) return ordered[0][0];
    if (sc.major >= 1) return "major";
    return slice[2].card.suitKey;
  }

  // 第一組：聚焦「當下心態與表層狀態」
  const g1 = detailed.slice(0, 3);
  const g1Rev = g1.filter(x => x.rev).length;
  const g1Suit = getGroupSuit(g1);
  const g1Core = g1.find(x => x.card.suitKey === "major") || g1[0];
  const g1Kws = g1.map(x => x.keywords[0]).join("、");
  const g1SuitNote = {
    major: `以「${g1Core.card.name}」為核心，這件事在他心裡份量很重，不是隨意帶過的情緒`,
    cups: "當下偏向感性牽動，內心仍有明顯的在意與情緒波動",
    wands: "目前還保有一定熱度與衝動，對這段互動並未完全冷掉",
    swords: "此刻呈現較理性、防備甚至刻意冷處理的表層姿態",
    pentacles: "態度偏向務實慢熱，傾向用觀察與日常節奏來衡量彼此"
  }[g1Suit];
  const g1Flow = g1Rev >= 2
    ? "，只是逆位居多，真實感受大多壓在心底沒有表現出來。"
    : (g1Rev === 1
      ? "，外在看似平靜，心底仍藏著一絲保留。"
      : "，呈現出來的態度與內心想法相對直接一致。");
  const group1Summary = {
    title: groupLabels[0],
    text: `現況浮現「${g1Kws}」；${g1SuitNote}${g1Flow}`
  };

  // 第二組：聚焦「拉扯癥結、隱藏顧慮與阻礙來源」
  const g2 = detailed.slice(3, 6);
  const g2Rev = g2.filter(x => x.rev).length;
  const g2Suit = getGroupSuit(g2);
  const g2Kws = g2.map(x => x.keywords[1] || x.keywords[0]).join("、");
  const g2BlockNote = {
    major: "這段關係的阻力屬於深層相處課題，需要雙方真正面對核心問題而非表面敷衍",
    cups: "卡點多半源自內在不安、舊傷未完全消化，或對彼此心意缺乏足夠把握",
    wands: "拉扯集中在自尊心、主動權較勁，或忽冷忽熱造成的節奏落差",
    swords: "主要障礙來自想太多、話沒說開、嘴硬防備或溝通頻率錯位",
    pentacles: "阻力偏向現實層面考量，例如生活忙碌、時間距離或對長期穩定度的顧慮"
  }[g2Suit];
  const g2Depth = g2Rev >= 2
    ? "目前屬於悶著不說的隱性卡頓，容易越猜越僵。"
    : (g2Rev === 1
      ? "有一處心結尚未完全解開，但並非無法溝通的死局。"
      : "癥結其實已逐漸浮上檯面，只要願意坦誠反而有機會鬆動。");
  const group2Summary = {
    title: groupLabels[1],
    text: `${g2BlockNote}（關鍵徵兆：${g2Kws}）；${g2Depth}`
  };

  // 第三組（倒三角）：聚焦「後續走勢、互動訊號與第 9 張底牌定調」
  const g3 = detailed.slice(6, 9);
  const g3Rev = g3.filter(x => x.rev).length;
  const g3Suit = getGroupSuit(g3);
  const anchor = g3[2]; // 倒三角底部第 9 張主收尾牌
  const anchorOrient = anchor.rev ? "逆位" : "正位";
  const g3Chain = `${g3[0].keywords[0]} → ${g3[1].keywords[0]} → ${anchor.keywords[0]}`;
  let g3Trend = "";
  if (!anchor.rev && g3Rev <= 1) {
    g3Trend = g3Suit === "wands" || g3Suit === "cups"
      ? "近期較容易出現回溫、試探或主動互動的訊號，整體朝正向靠攏。"
      : "趨勢偏向逐步明朗與踏實推進，只要維持穩定步調就能看見具體進展。";
  } else if (anchor.rev && g3Rev >= 2) {
    g3Trend = "短期進度偏向停滯或反覆拉鋸，較容易先各自沉澱觀望，不宜急著逼對方表態。";
  } else if (anchor.rev) {
    g3Trend = "過程中雖有波動或機會點，但最終落點仍有猶豫與未完之處，需要新的契機打破僵局。";
  } else {
    g3Trend = "前段雖仍有磨合與顧慮，但收尾落點偏向轉圜，慢慢釋出善意有助於迎來轉機。";
  }
  const group3Summary = {
    title: groupLabels[2],
    text: `走勢呈現「${g3Chain}」，並由底牌「${anchor.card.name}（${anchorOrient}）」定調；${g3Trend}`
  };

  const groupSummaries = [group1Summary, group2Summary, group3Summary];

  let tipText = "";
  if (revCount >= 6) {
    tipText = "💫 給你的小提醒：目前牌面壓抑與觀望感較強，先穩住自己的情緒節奏、減少過度猜測，反而更容易讓對方鬆動防備。";
  } else if (counts.swords >= 3) {
    tipText = "💫 給你的小提醒：這組牌很吃溝通方式，避免用試探或反話刺激對方，適度留白與溫和表達會比硬碰硬更有效。";
  } else if (counts.cups >= 3) {
    tipText = "💫 給你的小提醒：彼此情感連結仍在，先照顧好自己的感受與生活重心，保持溫柔且有界線的魅力最能牽動對方。";
  } else if (counts.wands >= 3) {
    tipText = "💫 給你的小提醒：近期容易出現突如其來的情緒或互動契機，順著直覺回應即可，不需要急著一次把所有結果逼出來。";
  } else {
    tipText = "💫 給你的小提醒：關係正處於需要時間沉澱與觀察的階段，把焦點放回自身狀態，接下來的訊號會越來越清晰。";
  }

  return {
    badge,
    counts,
    uprightCount,
    revCount,
    elementMeta,
    leadText,
    groupSummaries,
    tipText
  };
}

let lastReadingInsight = null;

function renderReadingInsight(subject, cards, autoReveal = true) {
  const insightBoxEl = document.getElementById("insightBox");
  const insightBadgeEl = document.getElementById("insightBadge");
  const energyGridEl = document.getElementById("energyGrid");
  const insightBodyEl = document.getElementById("insightBody");
  if (!insightBoxEl || !insightBadgeEl || !energyGridEl || !insightBodyEl) return;
  const insight = buildReadingInsight(subject, cards);
  lastReadingInsight = insight;

  insightBadgeEl.textContent = `${insight.badge}・正位 ${insight.uprightCount} / 逆位 ${insight.revCount}`;
  energyGridEl.innerHTML = insight.elementMeta.map((el, idx) => {
    const count = insight.counts[el.key] || 0;
    const pct = Math.round((count / Math.max(cards.length, 1)) * 100);
    return `
      <div class="energy-bar-card" style="--bubble-delay: ${80 + idx * 70}ms;">
        <div class="energy-bar-top">
          <span>${el.label}</span>
          <strong>${count} 張</strong>
        </div>
        <div class="energy-bar-track">
          <div class="energy-bar-fill el-${el.key}" style="width: ${pct}%;"></div>
        </div>
      </div>
    `;
  }).join("");

  const groupBubblesHtml = insight.groupSummaries.map((g, idx) => `
    <div class="dialogue-bubble" style="--bubble-delay: ${1050 + idx * 750}ms;">
      <div class="dialogue-bubble-tag">${g.title}</div>
      <div class="dialogue-bubble-text">${g.text}</div>
    </div>
  `).join("");

  insightBodyEl.innerHTML = `
    <div class="dialogue-bubble is-lead" style="--bubble-delay: 320ms;">
      <div class="dialogue-bubble-text">${insight.leadText}</div>
    </div>
    ${groupBubblesHtml}
    <div class="dialogue-bubble is-tip" style="--bubble-delay: 3300ms;">
      <div class="dialogue-bubble-text">${insight.tipText}</div>
    </div>
    <div class="insight-cta" style="--bubble-delay: 3950ms;">以上為牌面初步能量解讀；若想結合你們的實際相處細節深入分析，點下方傳送給占卜師即可。</div>
  `;

  if (autoReveal) {
    requestAnimationFrame(() => {
      insightBoxEl.classList.add("is-visible");
    });
  }
}

/* ============================================================
 * 今日占卜：單張牌結論評語引擎
 * ============================================================ */
function buildDailyFortuneInsight(cardItem) {
  const card = FULL_DECK.find(c => c.id === cardItem.id) || FULL_DECK[0];
  const isRev = !!cardItem.rev;
  const pad = String(card.id).padStart(2, "0");
  const orientText = isRev ? "逆位" : "正位";
  const kws = getCardKeywords(card.id, isRev);

  const suitVibe = {
    major: isRev
      ? "今天容易遇到讓你停下來重新思考的小轉折，別急著做最後定論，慢下來反而能避開盲點。"
      : "今天的能量很有主題感與推進力，容易出現值得把握的好訊號或關鍵靈感，順著直覺行動就對了。",
    cups: isRev
      ? "今天的情緒感受比較細膩敏感，容易把小事放大或在心裡默默消耗，記得多給自己一點空間與溫柔。"
      : "今天的情感與人際氛圍特別柔和順暢，適合與在意的人聊聊、傳遞善意，容易收穫暖心回應。",
    wands: isRev
      ? "今天可能會有想衝卻提不起勁、或節奏稍微卡頓的感覺，先把力氣留在最重要的一件事上就好。"
      : "今天的行動力與熱情在線，原本猶豫的事很適合跨出第一步，主動一點會帶來不錯的進展。",
    swords: isRev
      ? "今天思緒容易打結或不小心過度腦補，遇到事情別用猜的，先暫緩回應、讓情緒降溫再開口會更穩。"
      : "今天的頭腦特別清晰果斷，非常適合釐清問題、整理計畫或把一直沒說開的想法好好表達出來。",
    pentacles: isRev
      ? "今天在日常事務或現實安排上容易感到有些疲憊或步調失衡，別給自己排太滿，先把基本盤顧好。"
      : "今天的狀態踏實穩定，適合按部就班完成手邊任務、照顧生活細節，一步一腳印就能累積看得見的成果。"
  }[card.suitKey];

  const conclusionText = `今日屬於你的主牌是「${pad} ${card.name}（${orientText}）」，核心能量落在「${kws.join("、")}」。${suitVibe}`;

  const adviceBySuit = {
    major: isRev
      ? "今日提醒：不必急著把所有答案一次逼出來，給自己一點留白，轉機往往出現在放輕鬆之後。"
      : "今日提醒：相信你今天第一個浮現的念頭，把重心放在真正讓你心動的方向上。",
    cups: isRev
      ? "今日提醒：先照顧好自己的心情，不必勉強迎合別人，做一件讓自己舒服的小事就能回血。"
      : "今日提醒：今天很適合表達感謝或主動寒暄，你的溫柔與真誠會為你帶來好人緣。",
    wands: isRev
      ? "今日提醒：遇到進度變慢不用自責，把目標拆小一點，完成一件小事就值得肯定自己。"
      : "今日提醒：趁著今天的衝勁把拖延已久的小事解決掉，會讓你整天心情特別輕盈。",
    swords: isRev
      ? "今日提醒：話到嘴邊先停三秒，避開意氣用事或反話，溫和直接的溝通最能省去誤會。"
      : "今日提醒：把腦中的想法寫下來或果斷做決定，今天非常適合斷捨離掉不必要的煩惱。",
    pentacles: isRev
      ? "今日提醒：別過度透支體力或過度計較得失，把步調放慢，適度休息也是前進的一部分。"
      : "今日提醒：專注在當下可控的細節上，今天踏實付出的每一分努力，都會在接下來開花結果。"
  }[card.suitKey];

  return {
    badge: `${pad} ${card.name}・${orientText}`,
    keywords: kws,
    conclusionText,
    adviceText: adviceBySuit
  };
}

function renderDailyFortuneInsight(cardItem) {
  const boxEl = document.getElementById("dailyInsightBox");
  const badgeEl = document.getElementById("dailyInsightBadge");
  const bodyEl = document.getElementById("dailyInsightBody");
  if (!boxEl || !badgeEl || !bodyEl) return;

  const res = buildDailyFortuneInsight(cardItem);
  badgeEl.textContent = res.badge;
  bodyEl.innerHTML = `
    <div class="dialogue-bubble is-lead" style="--bubble-delay: 240ms;">
      <div class="dialogue-bubble-tag">今日占卜結論</div>
      <div class="dialogue-bubble-text">${res.conclusionText}</div>
    </div>
    <div class="dialogue-bubble is-tip" style="--bubble-delay: 1100ms;">
      <div class="dialogue-bubble-text">${res.adviceText}</div>
    </div>
  `;

  requestAnimationFrame(() => {
    boxEl.classList.add("is-visible");
  });
}
