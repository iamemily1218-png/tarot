/* ============================================================
 * 傷心小棧・NPC 風格 3D 賽璐璐立體紙娃娃系統（完全自由混搭）
 * 支援：男女分性別髮型(各6)＋男女分性別服飾(各7套指定主題)＋
 *      15款帽子頭飾＋6款表情＋6種透亮眼色＋8種髮色＋4種膚色＋
 *      8款雙手捧持小物＋18種室外／星空背景
 * ============================================================ */
const HeartsAvatar = (() => {
  const STORAGE_KEY = "hearts_player_avatar_v4";
  let svgInstanceSeq = 0;

  const GENDERS = [
    { id: "girl", label: "女生角色" },
    { id: "boy",  label: "男生角色" }
  ];

  const SKINS = [
    { id: "porcelain", label: "白皙奶霜", hi: "#fff8f2", base: "#ffece1", mid: "#f5d3c2", shadow: "#d7a999", line: "#5a3d38", blush: "#ff8da8" },
    { id: "peach",     label: "柔粉蜜桃", hi: "#fff2eb", base: "#ffe0d1", mid: "#f0bfa9", shadow: "#cc937e", line: "#573934", blush: "#ff7d9c" },
    { id: "honey",     label: "暖陽蜂蜜", hi: "#fce2c8", base: "#efc099", mid: "#d99f73", shadow: "#b07650", line: "#4f3224", blush: "#eb7d73" },
    { id: "ebony",     label: "深邃黝黑", hi: "#8f6149", base: "#663f2e", mid: "#47291c", shadow: "#2b160e", line: "#1f100a", blush: "#e06c75" },
    { id: "moonmist",  label: "月霧雪肌", hi: "#fcf8ff", base: "#f3e8fa", mid: "#ded0ea", shadow: "#b8a3cc", line: "#4b3857", blush: "#e88ec9" }
  ];

  const EYE_COLORS = [
    { id: "amber",   label: "琥珀金", top: "#3a2212", mid: "#9e5c1a", glow: "#ffcf56" },
    { id: "violet",  label: "星辰紫", top: "#291a4a", mid: "#6c48a8", glow: "#e3b8ff" },
    { id: "emerald", label: "翡翠綠", top: "#15382c", mid: "#2e8565", glow: "#9ef0b8" },
    { id: "sky",     label: "晴空藍", top: "#162d54", mid: "#3574c4", glow: "#9ed8ff" },
    { id: "rose",    label: "櫻桃粉", top: "#4a1930", mid: "#b54878", glow: "#ffb8d8" },
    { id: "cocoa",   label: "深邃棕", top: "#2b1912", mid: "#6e422e", glow: "#d9a273" }
  ];

  const HAIR_COLORS = [
    { id: "honeygold", label: "蜂蜜暖金", hi: "#fff2c2", base: "#e6b462", mid: "#c78d3c", dark: "#7d5020", line: "#4d3015" },
    { id: "chestnut",  label: "栗子奶棕", hi: "#cf9c7c", base: "#8f5b42", mid: "#6b3f2b", dark: "#452518", line: "#331a10" },
    { id: "midnight",  label: "星夜深藍", hi: "#7885c4", base: "#394173", mid: "#262b52", dark: "#171a36", line: "#121329" },
    { id: "sakura",    label: "櫻花奶昔", hi: "#ffe3ee", base: "#f0a6c0", mid: "#d4799a", dark: "#9c4d6c", line: "#59283c" },
    { id: "lavender",  label: "月霧淺紫", hi: "#f6ecff", base: "#c8b5e3", mid: "#9d86bd", dark: "#685287", line: "#3e2e54" },
    { id: "silver",    label: "銀月霜白", hi: "#ffffff", base: "#d8e1f0", mid: "#aebbd1", dark: "#7a88a3", line: "#424b5e" },
    { id: "cocoa",     label: "可可黑茶", hi: "#826b62", base: "#473732", mid: "#302420", dark: "#1f1714", line: "#17110e" },
    { id: "mint",      label: "森林薄荷", hi: "#d8fff0", base: "#7bc7ae", mid: "#4ea188", dark: "#2d6b58", line: "#1d4539" }
  ];

  const HAIRSTYLES = [
    // 女生專屬髮型（9 款）
    { id: "girl_hime",           label: "公主切長直", group: "girl" },
    { id: "girl_straight_short", label: "直短髮",     group: "girl" },
    { id: "girl_long_twintails", label: "雙長馬尾",   group: "girl" },
    { id: "girl_double_braids",  label: "雙辮子",     group: "girl" },
    { id: "girl_ponytail",       label: "活力高馬尾", group: "girl" },
    { id: "girl_odango",         label: "雙丸子包頭", group: "girl" },
    { id: "girl_braid_side",     label: "森系側麻花", group: "girl" },
    { id: "girl_fluffy_curl",    label: "日系羊毛捲", group: "girl" },
    { id: "girl_asym_short",     label: "精靈俐落短", group: "girl" },
    // 男生專屬髮型（6 款）
    { id: "boy_center",      label: "韓系中分捲", group: "boy" },
    { id: "boy_slick",       label: "帥氣背梳頭", group: "boy" },
    { id: "boy_mushroom",    label: "日系蘑菇短", group: "boy" },
    { id: "boy_ponytail",    label: "少年低馬尾", group: "boy" },
    { id: "boy_messy",       label: "層次碎短髮", group: "boy" },
    { id: "boy_buzz_fade",   label: "清爽運動短", group: "boy" }
  ];

  const FACES = [
    { id: "cat_smile", label: "軟萌貓咪嘴" },
    { id: "gentle",    label: "溫柔微笑" },
    { id: "wink",      label: "甜笑眨眼" },
    { id: "starry",    label: "閃亮星星眼" },
    { id: "happy",     label: "元氣開心笑" },
    { id: "cool",      label: "自信微挑眉" }
  ];

  // 11 大主題風格 × 男女分開剪裁（按鈕顯示簡潔風格名稱，含配套帽子）
  const OUTFITS = [
    // 女生專屬套裝（11 套）
    { id: "painter_girl",      theme: "painter",      label: "畫家",     hat: "beret",        group: "girl" },
    { id: "chef_girl",         theme: "chef",         label: "主廚",     hat: "chef_hat",     group: "girl" },
    { id: "magician_girl",     theme: "magician",     label: "魔術師",   hat: "top_hat",      group: "girl" },
    { id: "academy_girl",      theme: "academy",      label: "學院",     hat: "ribbon_bow",   group: "girl" },
    { id: "astrologer_girl",   theme: "astrologer",   label: "星象法師", hat: "witch_hat",    group: "girl" },
    { id: "royal_hearts_girl", theme: "royal_hearts", label: "皇家紅心", hat: "gold_crown",   group: "girl" },
    { id: "captain_girl",      theme: "captain",      label: "船長風",   hat: "captain_hat",  group: "girl" },
    { id: "traveler_girl",     theme: "traveler",     label: "民族旅人", hat: "folk_hood",    group: "girl" },
    { id: "swimwear_girl",     theme: "swimwear",     label: "泳衣風",   hat: "straw_hat",    group: "girl" },
    { id: "street_girl",       theme: "street",       label: "街頭休閒", hat: "baseball_cap", group: "girl" },
    { id: "elf_girl",          theme: "elf",          label: "森林精靈", hat: "flower_crown", group: "girl" },
    { id: "lion_dance_girl",   theme: "lion_dance",   label: "舞龍舞獅", hat: "lion_hat",     group: "girl" },
    // 男生專屬套裝（12 套・全為長褲款，無裙子）
    { id: "painter_boy",       theme: "painter",      label: "畫家",     hat: "beret",        group: "boy" },
    { id: "chef_boy",          theme: "chef",         label: "主廚",     hat: "chef_hat",     group: "boy" },
    { id: "magician_boy",      theme: "magician",     label: "魔術師",   hat: "top_hat",      group: "boy" },
    { id: "academy_boy",       theme: "academy",      label: "學院",     hat: "beanie",       group: "boy" },
    { id: "astrologer_boy",    theme: "astrologer",   label: "星象法師", hat: "witch_hat",    group: "boy" },
    { id: "royal_hearts_boy",  theme: "royal_hearts", label: "皇家紅心", hat: "gold_crown",   group: "boy" },
    { id: "captain_boy",       theme: "captain",      label: "船長風",   hat: "captain_hat",  group: "boy" },
    { id: "traveler_boy",      theme: "traveler",     label: "民族旅人", hat: "folk_hood",    group: "boy" },
    { id: "swimwear_boy",      theme: "swimwear",     label: "泳衣風",   hat: "straw_hat",    group: "boy" },
    { id: "street_boy",        theme: "street",       label: "街頭休閒", hat: "baseball_cap", group: "boy" },
    { id: "elf_boy",           theme: "elf",          label: "森林精靈", hat: "flower_crown", group: "boy" },
    { id: "lion_dance_boy",    theme: "lion_dance",   label: "舞龍舞獅", hat: "lion_hat",     group: "boy" }
  ];

  const HATS = [
    { id: "none",         label: "無頭飾" },
    { id: "lion_hat",     label: "喜氣醒獅帽" },
    { id: "folk_hood",    label: "民族貓耳兜帽" },
    { id: "chef_hat",     label: "主廚高帽" },
    { id: "beret",        label: "法式貝雷帽" },
    { id: "top_hat",      label: "魔術高禮帽" },
    { id: "witch_hat",    label: "星月女巫帽" },
    { id: "captain_hat",  label: "船長三角帽" },
    { id: "gold_crown",   label: "皇家金皇冠" },
    { id: "straw_hat",    label: "花田草帽" },
    { id: "baseball_cap", label: "潮流棒球帽" },
    { id: "beanie",       label: "毛球針織帽" },
    { id: "cat_ears",     label: "貓耳髮箍" },
    { id: "moon_clip",    label: "彎月髮夾" },
    { id: "ribbon_bow",   label: "絲絨蝴蝶結" },
    { id: "flower_crown", label: "森系花環" }
  ];

  const PROPS = [
    { id: "gold_bell",     label: "金色貓掌鈴" },
    { id: "none",          label: "不拿道具" },
    { id: "whisk",         label: "黃金打蛋器" },
    { id: "heart_card",    label: "發光紅心A" },
    { id: "star_lantern",  label: "星光提燈" },
    { id: "palette",       label: "畫家調色盤" },
    { id: "compass",       label: "黃銅羅盤" },
    { id: "flower_basket", label: "野花小籃" }
  ];

  const ROOMS = [
    { id: "starry_attic",      label: "晴空藍",   auraBg: "#a7dcfa", ringColor: "#7dd3fc", skyTop: "#74c2f7", skyMid: "#bae4ff", skyBot: "#e8f8ff", hillBack: "#9be58b", hillFront: "#6ac970" },
    { id: "moon_conservatory", label: "薄荷綠",   auraBg: "#9ce6c7", ringColor: "#34d399", skyTop: "#7fd9b8", skyMid: "#c4f3dc", skyBot: "#ecfdf5", hillBack: "#6ee7b7", hillFront: "#34d399" },
    { id: "warm_study",        label: "夕陽橘",   auraBg: "#ffc48c", ringColor: "#fbbf24", skyTop: "#ff9982", skyMid: "#ffc88a", skyBot: "#fff0c2", hillBack: "#60b8e6", hillFront: "#f2ca8c" },
    { id: "sakura_garden",     label: "櫻花粉",   auraBg: "#f9c6df", ringColor: "#f472b6", skyTop: "#f3a6cc", skyMid: "#ffd6ea", skyBot: "#fff1f7", hillBack: "#b8e8a8", hillFront: "#89d184" },
    { id: "lavender_mist",     label: "薰衣草紫", auraBg: "#d5c4fa", ringColor: "#a78bfa", skyTop: "#b89cf8", skyMid: "#ddd0ff", skyBot: "#f5f0ff", hillBack: "#c4b5fd", hillFront: "#a78bfa" },
    { id: "lemon_sunny",       label: "奶油黃",   auraBg: "#fde99c", ringColor: "#facc15", skyTop: "#fcd868", skyMid: "#fef0a8", skyBot: "#fffbeb", hillBack: "#a9e58c", hillFront: "#7cd174" },
    { id: "peach_milk",        label: "蜜桃奶橘", auraBg: "#ffcfc0", ringColor: "#fb923c", skyTop: "#ffae9c", skyMid: "#ffd9cc", skyBot: "#fff3ee", hillBack: "#f7c29f", hillFront: "#eda882" },
    { id: "tiffany_sea",       label: "湖水藍綠", auraBg: "#9ceae8", ringColor: "#2dd4bf", skyTop: "#62d4d4", skyMid: "#b5f0ee", skyBot: "#ebfffe", hillBack: "#5eead4", hillFront: "#e9d8b4" },
    { id: "matcha_hill",       label: "抹茶春綠", auraBg: "#cbe8a2", ringColor: "#84cc16", skyTop: "#a8d878", skyMid: "#d5f0b3", skyBot: "#f4fce8", hillBack: "#9bd670", hillFront: "#74bd55" },
    { id: "wisteria_dream",    label: "紫藤丁香", auraBg: "#e6c2f9", ringColor: "#c084fc", skyTop: "#d59ef0", skyMid: "#edd0fc", skyBot: "#faf0ff", hillBack: "#d8b4fe", hillFront: "#b794f4" },
    { id: "coral_rose",        label: "珊瑚玫瑰", auraBg: "#feb9ca", ringColor: "#fb7185", skyTop: "#fb8fa8", skyMid: "#ffc4d2", skyBot: "#fff0f3", hillBack: "#f9a8c4", hillFront: "#ea83a8" },
    { id: "periwinkle_sky",    label: "星霧粉藍", auraBg: "#bfd4fa", ringColor: "#60a5fa", skyTop: "#94b4f8", skyMid: "#ccdcfb", skyBot: "#eff5ff", hillBack: "#93c5fd", hillFront: "#60a5fa" },
    { id: "apricot_cream",     label: "杏仁奶茶", auraBg: "#f0d8bd", ringColor: "#d6a46e", skyTop: "#e8c49e", skyMid: "#f5e2cb", skyBot: "#fdf7ef", hillBack: "#dfc09d", hillFront: "#c8a27a" },
    { id: "cloud_ivory",       label: "純白雲朵", auraBg: "#e7eff8", ringColor: "#cbd5e1", skyTop: "#dce7f5", skyMid: "#f1f6fc", skyBot: "#ffffff", hillBack: "#b5e6b0", hillFront: "#88d486" },
    { id: "twilight_starry",   label: "暮光星空", isStarry: true, auraBg: "#5762b8", ringColor: "#a5b4fc", skyTop: "#33428f", skyMid: "#626cc4", skyBot: "#b5b4f0", hillBack: "#48529e", hillFront: "#323a78" },
    { id: "aurora_night",      label: "極光星海", isStarry: true, auraBg: "#2c7a82", ringColor: "#5eead4", skyTop: "#1a4266", skyMid: "#2c8287", skyBot: "#85e3cd", hillBack: "#225c6b", hillFront: "#163f4d" },
    { id: "nebula_purple",     label: "星雲紫夜", isStarry: true, auraBg: "#7d4ba3", ringColor: "#e879f9", skyTop: "#462873", skyMid: "#834ca8", skyBot: "#dda1eb", hillBack: "#5d3585", hillFront: "#412361" },
    { id: "midnight_galaxy",   label: "銀河星夜", isStarry: true, auraBg: "#3551a1", ringColor: "#93c5fd", skyTop: "#1c2b66", skyMid: "#3653a3", skyBot: "#7fa0eb", hillBack: "#293e82", hillFront: "#1c2c61" }
  ];

  const DEFAULT_CONFIG = {
    gender: "girl",
    skin: "porcelain",
    eyeColor: "amber",
    hair: "girl_hime",
    hairColor: "honeygold",
    face: "cat_smile",
    outfit: "astrologer_girl",
    hat: "witch_hat",
    room: "twilight_starry"
  };

  const AI_PRESETS = [
    { gender: "girl", skin: "porcelain", eyeColor: "amber",  hair: "girl_hime",      hairColor: "honeygold", face: "cat_smile", outfit: "astrologer_girl", hat: "witch_hat",   room: "twilight_starry" },
    { gender: "girl", skin: "peach",     eyeColor: "sky",    hair: "girl_odango",    hairColor: "sakura",    face: "gentle",    outfit: "painter_girl",    hat: "beret",       room: "sakura_garden" },
    { gender: "boy",  skin: "porcelain", eyeColor: "amber",  hair: "boy_center",     hairColor: "chestnut",  face: "cat_smile", outfit: "chef_boy",        hat: "chef_hat",    room: "moon_conservatory" },
    { gender: "boy",  skin: "porcelain", eyeColor: "violet", hair: "boy_ponytail",   hairColor: "midnight",  face: "cool",      outfit: "magician_boy",    hat: "top_hat",     room: "midnight_galaxy" }
  ];

  function pickValid(list, val, fallback) {
    return list.some(x => x.id === val) ? val : fallback;
  }

  function sanitizeConfig(raw) {
    const src = (raw && typeof raw === "object") ? raw : {};
    const gender = pickValid(GENDERS, src.gender, DEFAULT_CONFIG.gender);
    let hair = pickValid(HAIRSTYLES, src.hair, gender === "boy" ? "boy_center" : DEFAULT_CONFIG.hair);
    let outfit = pickValid(OUTFITS, src.outfit, gender === "boy" ? "chef_boy" : DEFAULT_CONFIG.outfit);
    const hairObj = HAIRSTYLES.find(h => h.id === hair);
    if (hairObj && hairObj.group !== gender) {
      hair = gender === "boy" ? "boy_center" : "girl_hime";
    }
    const outfitObj = OUTFITS.find(o => o.id === outfit);
    if (outfitObj && outfitObj.group !== gender) {
      const paired = OUTFITS.find(o => o.theme === outfitObj.theme && o.group === gender);
      outfit = paired ? paired.id : (gender === "boy" ? "chef_boy" : "astrologer_girl");
    }
    const finalOutfitObj = OUTFITS.find(o => o.id === outfit) || OUTFITS[0];
    const matchedHat = finalOutfitObj.hat || DEFAULT_CONFIG.hat;
    return {
      gender,
      skin:      pickValid(SKINS, src.skin, DEFAULT_CONFIG.skin),
      eyeColor:  pickValid(EYE_COLORS, src.eyeColor, DEFAULT_CONFIG.eyeColor),
      hair,
      hairColor: pickValid(HAIR_COLORS, src.hairColor, DEFAULT_CONFIG.hairColor),
      face:      pickValid(FACES, src.face, DEFAULT_CONFIG.face),
      outfit,
      hat:       matchedHat,
      room:      pickValid(ROOMS, src.room, DEFAULT_CONFIG.room)
    };
  }

  function loadSavedConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return sanitizeConfig(JSON.parse(raw));
    } catch (e) {}
    return { ...DEFAULT_CONFIG };
  }

  function saveConfig(cfg) {
    const clean = sanitizeConfig(cfg);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch (e) {}
    return clean;
  }

  function getRoomMeta(roomId) {
    return ROOMS.find(r => r.id === roomId) || ROOMS[0];
  }

  function getAiPreset(seatIdx) {
    const idx = ((seatIdx % AI_PRESETS.length) + AI_PRESETS.length) % AI_PRESETS.length;
    return { ...AI_PRESETS[idx] };
  }

  function applyGenderSwitch(currentCfg, targetGender) {
    const g = targetGender === "boy" ? "boy" : "girl";
    const base = sanitizeConfig(currentCfg);
    const curOutfitObj = OUTFITS.find(o => o.id === base.outfit);
    const pairedOutfit = curOutfitObj
      ? OUTFITS.find(o => o.theme === curOutfitObj.theme && o.group === g)
      : null;
    const targetOutfit = pairedOutfit || OUTFITS.find(o => o.group === g) || OUTFITS[0];

    return sanitizeConfig({
      ...base,
      gender: g,
      hair: g === "boy" ? "boy_center" : "girl_hime",
      outfit: targetOutfit.id,
      hat: targetOutfit.hat
    });
  }

  function randomConfig(preferredGender = null) {
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    const gender = (preferredGender === "boy" || preferredGender === "girl")
      ? preferredGender
      : pick(GENDERS).id;
    const hairs = HAIRSTYLES.filter(h => h.group === gender);
    const outfits = OUTFITS.filter(o => o.group === gender);
    const chosenOutfit = pick(outfits);
    return {
      gender,
      skin: pick(SKINS).id,
      eyeColor: pick(EYE_COLORS).id,
      hair: pick(hairs).id,
      hairColor: pick(HAIR_COLORS).id,
      face: pick(FACES).id,
      outfit: chosenOutfit.id,
      hat: chosenOutfit.hat,
      room: pick(ROOMS).id
    };
  }

  /* ============================================================
   * 分層 3D 賽璐璐繪製（viewBox: 0 0 240 276）
   * ============================================================ */
  function renderBackdrop(room, uid, isPortrait) {
    if (!isPortrait) {
      return `
        <ellipse cx="120" cy="260" rx="52" ry="9" fill="#1b2a26" opacity="0.22"/>
      `;
    }
    const stars = room.isStarry ? `
      <circle cx="48" cy="42" r="2.2" fill="#fffbeb" opacity="0.9"/>
      <circle cx="192" cy="52" r="2.4" fill="#fde68a" opacity="0.9"/>
      <circle cx="182" cy="148" r="1.8" fill="#ffffff" opacity="0.8"/>
      <path d="M56 146 L58 151 L63 153 L58 155 L56 160 L54 155 L49 153 L54 151 Z" fill="#fef08a" opacity="0.85"/>
    ` : `
      <circle cx="52" cy="54" r="16" fill="#ffffff" opacity="0.22"/>
      <circle cx="188" cy="48" r="20" fill="#ffffff" opacity="0.18"/>
      <circle cx="182" cy="156" r="12" fill="#ffffff" opacity="0.18"/>
    `;
    return `
      <rect x="0" y="0" width="240" height="276" fill="url(#bgGrad_${uid})"/>
      <circle cx="120" cy="108" r="92" fill="url(#auraGrad_${uid})"/>
      ${stars}
    `;
  }

  function renderHatBack(hatId) {
    if (hatId === "folk_hood") {
      return `
        <!-- 民族風兜帽深棕內襯與雙側吊飾 -->
        <path d="M40 124 C40 60 72 32 120 32 C168 32 200 60 200 124 C202 152 192 174 176 184 L64 184 C48 174 38 152 40 124 Z" fill="#5e3e33" stroke="#3c231c" stroke-width="2.4"/>
        <!-- 左側貝殼吊飾 -->
        <line x1="48" y1="158" x2="46" y2="178" stroke="#d9b25f" stroke-width="2.2"/>
        <path d="M46 176 L35 190 Q46 196 57 190 Z" fill="#f7f2e8" stroke="#c89c45" stroke-width="1.8"/>
        <circle cx="46" cy="200" r="3" fill="#ebd088"/>
        <!-- 右側貝殼吊飾 -->
        <line x1="192" y1="158" x2="194" y2="178" stroke="#d9b25f" stroke-width="2.2"/>
        <path d="M194 176 L183 190 Q194 196 205 190 Z" fill="#f7f2e8" stroke="#c89c45" stroke-width="1.8"/>
        <circle cx="194" cy="200" r="3" fill="#ebd088"/>
      `;
    }
    if (hatId === "lion_hat") {
      return `
        <!-- 醒獅帽後方飄帶與蓬鬆白毛邊 -->
        <path d="M52 132 C42 158 38 178 46 196 L58 184 C54 166 58 150 66 136 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2"/>
        <path d="M188 132 C198 158 202 178 194 196 L182 184 C186 166 182 150 174 136 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2"/>
        <circle cx="46" cy="196" r="5" fill="#facc15" stroke="#92400e" stroke-width="1.4"/>
        <circle cx="194" cy="196" r="5" fill="#facc15" stroke="#92400e" stroke-width="1.4"/>
      `;
    }
    return "";
  }

  function renderBackHair(hairId, hc, uid) {
    const fill = `url(#hairGrad_${uid})`;
    const line = hc.line;
    switch (hairId) {
      /* === 全新女生 6 款後髮 === */
      case "girl_hime":
        return `
          <!-- 公主切柔順長直後髮 -->
          <path d="M58 102 L54 228 Q120 238 186 228 L182 102 C178 60 152 46 120 46 C88 46 62 60 58 102 Z" fill="${fill}" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M68 184 L68 220 M172 184 L172 220" stroke="${hc.hi}" stroke-width="3" stroke-linecap="round" opacity="0.4"/>
        `;
      case "girl_straight_short":
        return `
          <!-- 俐落齊肩直短髮 -->
          <path d="M60 104 L57 166 Q120 174 183 166 L180 104 C176 60 152 46 120 46 C88 46 64 60 60 104 Z" fill="${fill}" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M67 132 L67 160 M173 132 L173 160" stroke="${hc.hi}" stroke-width="2.6" stroke-linecap="round" opacity="0.42"/>
        `;
      case "girl_long_twintails":
        return `
          <!-- 夢幻雙長馬尾（垂過肩際的飄逸長馬尾） -->
          <path d="M66 78 C32 82 18 128 24 202 C28 226 44 236 56 226 C50 194 52 146 68 108 Z" fill="${fill}" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M36 140 C32 170 36 198 46 216" fill="none" stroke="${hc.hi}" stroke-width="3" stroke-linecap="round" opacity="0.45"/>
          <path d="M174 78 C208 82 222 128 216 202 C212 226 196 236 184 226 C190 194 188 146 172 108 Z" fill="${fill}" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M204 140 C208 170 204 198 194 216" fill="none" stroke="${hc.hi}" stroke-width="3" stroke-linecap="round" opacity="0.45"/>
          <circle cx="64" cy="84" r="8" fill="#f5c969" stroke="#8f6015" stroke-width="1.8"/>
          <circle cx="176" cy="84" r="8" fill="#f5c969" stroke="#8f6015" stroke-width="1.8"/>
          <ellipse cx="120" cy="108" rx="58" ry="54" fill="${fill}" stroke="${line}" stroke-width="2.4"/>
        `;
      case "girl_double_braids":
        return `
          <!-- 甜美對稱雙辮子 -->
          <ellipse cx="120" cy="108" rx="59" ry="55" fill="${fill}" stroke="${line}" stroke-width="2.4"/>
          <g fill="${fill}" stroke="${line}" stroke-width="2.2">
            <!-- 左辮子 -->
            <ellipse cx="70" cy="150" rx="13.5" ry="11" transform="rotate(14 70 150)"/>
            <ellipse cx="66" cy="170" rx="13" ry="10.5" transform="rotate(-14 66 170)"/>
            <ellipse cx="69" cy="190" rx="12" ry="10" transform="rotate(12 69 190)"/>
            <ellipse cx="66" cy="208" rx="10.5" ry="9" transform="rotate(-10 66 208)"/>
            <path d="M62 216 C56 226 62 236 70 232 C72 224 70 218 66 216 Z"/>
            <!-- 右辮子 -->
            <ellipse cx="170" cy="150" rx="13.5" ry="11" transform="rotate(-14 170 150)"/>
            <ellipse cx="174" cy="170" rx="13" ry="10.5" transform="rotate(14 174 170)"/>
            <ellipse cx="171" cy="190" rx="12" ry="10" transform="rotate(-12 171 190)"/>
            <ellipse cx="174" cy="208" rx="10.5" ry="9" transform="rotate(10 174 208)"/>
            <path d="M178 216 C184 226 178 236 170 232 C168 224 170 218 174 216 Z"/>
          </g>
          <rect x="59" y="212" width="14" height="5.5" rx="2.5" fill="#e11d48" stroke="#7a1428" stroke-width="1.3"/>
          <rect x="167" y="212" width="14" height="5.5" rx="2.5" fill="#e11d48" stroke="#7a1428" stroke-width="1.3"/>
        `;
      case "girl_ponytail":
        return `
          <!-- 活力高馬尾（向右後方自然飄逸） -->
          <path d="M138 56 C182 44 214 82 204 148 C200 176 184 196 170 190 C178 164 178 122 156 90 Z" fill="${fill}" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M188 100 C196 126 194 156 182 176" fill="none" stroke="${hc.hi}" stroke-width="3" stroke-linecap="round" opacity="0.45"/>
          <ellipse cx="144" cy="60" rx="10" ry="7" transform="rotate(-24 144 60)" fill="#e85872" stroke="#7a1c2e" stroke-width="1.8"/>
          <ellipse cx="120" cy="108" rx="58" ry="54" fill="${fill}" stroke="${line}" stroke-width="2.4"/>
        `;
      case "girl_odango":
        return `
          <!-- 可愛雙丸子包子頭＋金絲緞帶 -->
          <circle cx="62" cy="64" r="24" fill="${fill}" stroke="${line}" stroke-width="2.4"/>
          <circle cx="178" cy="64" r="24" fill="${fill}" stroke="${line}" stroke-width="2.4"/>
          <path d="M46 74 Q64 82 78 68" fill="none" stroke="#f5c969" stroke-width="4" stroke-linecap="round"/>
          <path d="M194 74 Q176 82 162 68" fill="none" stroke="#f5c969" stroke-width="4" stroke-linecap="round"/>
          <ellipse cx="120" cy="108" rx="58" ry="54" fill="${fill}" stroke="${line}" stroke-width="2.4"/>
        `;
      case "girl_braid_side":
        return `
          <!-- 森系單側長麻花辮 -->
          <ellipse cx="120" cy="108" rx="59" ry="55" fill="${fill}" stroke="${line}" stroke-width="2.4"/>
          <g fill="${fill}" stroke="${line}" stroke-width="2.2">
            <ellipse cx="168" cy="150" rx="14" ry="11.5" transform="rotate(-16 168 150)"/>
            <ellipse cx="172" cy="170" rx="13.5" ry="11" transform="rotate(14 172 170)"/>
            <ellipse cx="168" cy="190" rx="12.5" ry="10.5" transform="rotate(-14 168 190)"/>
            <ellipse cx="171" cy="208" rx="11" ry="9.5" transform="rotate(12 171 208)"/>
            <path d="M165 216 C170 228 180 234 172 242 C163 236 160 226 165 216 Z"/>
          </g>
          <circle cx="169" cy="215" r="4.8" fill="#f5d38c" stroke="#8f6015" stroke-width="1.4"/>
          <circle cx="170" cy="160" r="3" fill="#fde68a"/>
          <circle cx="169" cy="180" r="3" fill="#fde68a"/>
        `;
      case "girl_fluffy_curl":
        return `
          <!-- 日系蓬鬆羊毛捲雲朵輪廓 -->
          <g fill="${fill}" stroke="${line}" stroke-width="2.3">
            <circle cx="66" cy="126" r="22"/>
            <circle cx="62" cy="156" r="21"/>
            <circle cx="76" cy="178" r="18"/>
            <circle cx="174" cy="126" r="22"/>
            <circle cx="178" cy="156" r="21"/>
            <circle cx="164" cy="178" r="18"/>
            <ellipse cx="120" cy="112" rx="60" ry="56"/>
            <rect x="70" y="138" width="100" height="44" rx="16" stroke="none"/>
          </g>
        `;
      case "girl_asym_short":
        return `
          <!-- 精靈系清爽層次短髮 -->
          <path d="M62 106 C58 128 64 148 78 156 L86 148 L154 148 L162 156 C176 148 182 128 178 106 C174 62 150 46 120 46 C90 46 66 62 62 106 Z" fill="${fill}" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/>
        `;
      /* === 全新男生 6 款後髮 === */
      case "boy_center":
        return `
          <path d="M60 104 C56 62 80 46 120 46 C160 46 184 62 180 104 C178 126 164 140 120 140 C76 140 62 126 60 104 Z" fill="${fill}" stroke="${line}" stroke-width="2.4"/>
        `;
      case "boy_slick":
        return `
          <path d="M64 102 C62 58 84 40 120 38 C156 40 178 58 176 102 C172 122 156 130 120 130 C84 130 68 122 64 102 Z" fill="${fill}" stroke="${line}" stroke-width="2.4"/>
        `;
      case "boy_mushroom":
        return `
          <path d="M56 106 C54 60 80 44 120 44 C160 44 186 60 184 106 C182 126 168 136 120 136 C72 136 58 126 56 106 Z" fill="${fill}" stroke="${line}" stroke-width="2.4"/>
        `;
      case "boy_ponytail":
        return `
          <!-- 少年低馬尾（從後頸優雅垂出） -->
          <path d="M148 138 C172 148 182 176 172 206 C162 202 156 184 152 162 Z" fill="${fill}" stroke="${line}" stroke-width="2.3" stroke-linejoin="round"/>
          <circle cx="152" cy="144" r="5.5" fill="#d9aa52" stroke="#7a5414" stroke-width="1.5"/>
          <path d="M60 104 C58 62 82 46 120 46 C158 46 182 62 180 104 C176 128 160 138 120 138 C80 138 64 128 60 104 Z" fill="${fill}" stroke="${line}" stroke-width="2.4"/>
        `;
      case "boy_messy":
        return `
          <path d="M58 106 L48 92 L62 80 L56 62 L76 56 L88 40 L108 48 L124 38 L142 48 L160 44 L164 62 L184 68 L176 86 L186 104 C178 130 158 144 120 144 C82 144 62 130 58 106 Z" fill="${fill}" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/>
        `;
      case "boy_buzz_fade":
      default:
        return `
          <path d="M66 104 C66 64 88 48 120 48 C152 48 174 64 174 104 C170 118 156 124 120 124 C84 124 70 118 66 104 Z" fill="${fill}" stroke="${line}" stroke-width="2.4"/>
        `;
    }
  }

  function renderOutfit(outfitId, skin, propId, previewOnly = false) {
    const L = skin.line;
    const neck = previewOnly ? "" : `
      <rect x="109" y="152" width="22" height="22" rx="10" fill="${skin.base}" stroke="${L}" stroke-width="1.8"/>
      <path d="M109 156 Q120 166 131 156 L131 165 Q120 173 109 165 Z" fill="${skin.shadow}" opacity="0.72"/>
    `;

    const skirtLegs = previewOnly ? `
      <ellipse cx="105" cy="256" rx="13" ry="7.5" fill="#47302c" stroke="#291a18" stroke-width="1.8"/>
      <ellipse cx="135" cy="256" rx="13" ry="7.5" fill="#47302c" stroke="#291a18" stroke-width="1.8"/>
    ` : `
      <rect x="100" y="232" width="13" height="24" rx="6.5" fill="${skin.base}" stroke="${L}" stroke-width="1.6"/>
      <rect x="127" y="232" width="13" height="24" rx="6.5" fill="${skin.base}" stroke="${L}" stroke-width="1.6"/>
      <ellipse cx="105" cy="256" rx="13" ry="7.5" fill="#47302c" stroke="#291a18" stroke-width="1.8"/>
      <ellipse cx="135" cy="256" rx="13" ry="7.5" fill="#47302c" stroke="#291a18" stroke-width="1.8"/>
      <ellipse cx="105" cy="254" rx="5.5" ry="2.2" fill="#e8c374" opacity="0.7"/>
      <ellipse cx="135" cy="254" rx="5.5" ry="2.2" fill="#e8c374" opacity="0.7"/>
    `;

    const pantsLegs = (pantFill, pantLine, bootFill = "#332220") => `
      <rect x="95" y="214" width="21" height="39" rx="8" fill="${pantFill}" stroke="${pantLine}" stroke-width="2"/>
      <rect x="124" y="214" width="21" height="39" rx="8" fill="${pantFill}" stroke="${pantLine}" stroke-width="2"/>
      <ellipse cx="105" cy="256" rx="13.5" ry="7.5" fill="${bootFill}" stroke="#1c1212" stroke-width="1.8"/>
      <ellipse cx="135" cy="256" rx="13.5" ry="7.5" fill="${bootFill}" stroke="#1c1212" stroke-width="1.8"/>
    `;

    const sideHands = (!previewOnly && propId === "none") ? `
      <circle cx="77" cy="212" r="8.5" fill="${skin.base}" stroke="${L}" stroke-width="1.8"/>
      <circle cx="163" cy="212" r="8.5" fill="${skin.base}" stroke="${L}" stroke-width="1.8"/>
    ` : "";

    switch (outfitId) {
      /* === 1. 畫家 === */
      case "painter_girl":
        return neck + skirtLegs + `
          <path d="M88 172 L68 208 L85 214 L98 188 Z" fill="#f7eedc" stroke="${L}" stroke-width="2"/>
          <path d="M152 172 L172 208 L155 214 L142 188 Z" fill="#f7eedc" stroke="${L}" stroke-width="2"/>
          <!-- 針織裙身 -->
          <path d="M90 170 L150 170 L164 238 Q120 247 76 238 Z" fill="#7a4c43" stroke="#452822" stroke-width="2.2"/>
          <path d="M90 170 L150 170 L153 216 Q120 222 87 216 Z" fill="#fbf3e4" stroke="#bfa88c" stroke-width="2"/>
          <!-- 麻花針織紋 -->
          <path d="M105 178 L105 212 M120 180 L120 214 M135 178 L135 212" stroke="#e4d0b5" stroke-width="2.2" stroke-dasharray="5 4"/>
          <!-- 酒紅金邊小斗篷與蝴蝶結 -->
          <path d="M88 166 Q120 176 152 166 L170 202 Q144 212 120 198 Q96 212 70 202 Z" fill="#8f2940" stroke="#4d1421" stroke-width="2.2"/>
          <path d="M74 198 Q98 207 120 194 Q142 207 166 198" fill="none" stroke="#e8c26b" stroke-width="2.4"/>
          <path d="M120 178 L105 171 L108 186 Z M120 178 L135 171 L132 186 Z" fill="#b53351" stroke="#4d1421" stroke-width="1.6"/>
          <circle cx="120" cy="178" r="4.5" fill="#f2cd74" stroke="#7d5618" stroke-width="1.4"/>
        ` + sideHands;

      case "painter_boy":
        return neck + pantsLegs("#5e4337", "#38251d", "#3d271e") + `
          <path d="M88 170 L68 208 L85 214 L98 188 Z" fill="#fbf3e4" stroke="${L}" stroke-width="2"/>
          <path d="M152 170 L172 208 L155 214 L142 188 Z" fill="#fbf3e4" stroke="${L}" stroke-width="2"/>
          <!-- 奶油毛衣與吊帶褲胸片 -->
          <path d="M88 168 L152 168 L154 222 L86 222 Z" fill="#fbf3e4" stroke="#bfa88c" stroke-width="2"/>
          <path d="M98 190 L142 190 L148 224 L92 224 Z" fill="#5e4337" stroke="#38251d" stroke-width="2"/>
          <rect x="98" y="168" width="9" height="26" fill="#5e4337" stroke="#38251d" stroke-width="1.6"/>
          <rect x="133" y="168" width="9" height="26" fill="#5e4337" stroke="#38251d" stroke-width="1.6"/>
          <circle cx="102.5" cy="195" r="3" fill="#f2cd74"/>
          <circle cx="137.5" cy="195" r="3" fill="#f2cd74"/>
          <!-- 酒紅畫家小領巾 -->
          <path d="M100 166 Q120 178 140 166 L132 182 Q120 188 108 182 Z" fill="#9c2c45" stroke="#4d1421" stroke-width="1.8"/>
        ` + sideHands;

      /* === 2. 主廚 === */
      case "chef_girl":
        return neck + skirtLegs + `
          <ellipse cx="83" cy="184" rx="15" ry="16" fill="#ffffff" stroke="#8a7c78" stroke-width="2"/>
          <ellipse cx="157" cy="184" rx="15" ry="16" fill="#ffffff" stroke="#8a7c78" stroke-width="2"/>
          <!-- 粉紅格子裙 -->
          <path d="M90 170 L150 170 L166 240 Q120 248 74 240 Z" fill="#f28c9c" stroke="#8a3242" stroke-width="2.2"/>
          <!-- 潔白甜點主廚上衣＋荷葉圍裙 -->
          <path d="M90 168 L150 168 L152 206 L88 206 Z" fill="#ffffff" stroke="#998e8a" stroke-width="2"/>
          <path d="M96 202 L144 202 L152 239 Q120 246 88 239 Z" fill="#fffdf9" stroke="#b5aaa4" stroke-width="2"/>
          <!-- 紅領巾與金扣 -->
          <path d="M100 166 Q120 180 140 166 L133 181 Q120 187 107 181 Z" fill="#cf303e" stroke="#6e1620" stroke-width="1.8"/>
          <circle cx="110" cy="191" r="2.8" fill="#e5b855" stroke="#7d5814" stroke-width="1.2"/>
          <circle cx="130" cy="191" r="2.8" fill="#e5b855" stroke="#7d5814" stroke-width="1.2"/>
        ` + sideHands;

      case "chef_boy":
        return neck + pantsLegs("#2f2d36", "#19181f", "#1c1a21") + `
          <path d="M88 170 L68 208 L85 214 L98 188 Z" fill="#ffffff" stroke="#8a7c78" stroke-width="2"/>
          <path d="M152 170 L172 208 L155 214 L142 188 Z" fill="#ffffff" stroke="#8a7c78" stroke-width="2"/>
          <!-- 雙排扣白色主廚袍 -->
          <path d="M88 168 L152 168 L156 225 L84 225 Z" fill="#fffef9" stroke="#998e8a" stroke-width="2.2"/>
          <path d="M126 170 L126 224" stroke="#ddd5cc" stroke-width="2"/>
          <!-- 紅領巾＋金色小湯匙胸針 -->
          <path d="M98 166 Q120 181 142 166 L135 182 Q120 189 105 182 Z" fill="#c92e3b" stroke="#69151d" stroke-width="1.8"/>
          <path d="M123 181 L133 196 L119 192 Z" fill="#a8212e" stroke="#69151d" stroke-width="1.4"/>
          <circle cx="109" cy="196" r="3" fill="#e5b855" stroke="#7a5414" stroke-width="1.2"/>
          <circle cx="131" cy="196" r="3" fill="#e5b855" stroke="#7a5414" stroke-width="1.2"/>
          <circle cx="109" cy="209" r="3" fill="#e5b855" stroke="#7a5414" stroke-width="1.2"/>
          <circle cx="131" cy="209" r="3" fill="#e5b855" stroke="#7a5414" stroke-width="1.2"/>
        ` + sideHands;

      /* === 3. 魔術師 === */
      case "magician_girl":
        return neck + skirtLegs + `
          <path d="M84 168 L62 222 Q120 232 178 222 L156 168 Z" fill="#2d204a" stroke="#e5bd67" stroke-width="2"/>
          <ellipse cx="84" cy="184" rx="14" ry="15" fill="#ffffff" stroke="#8a7c78" stroke-width="1.8"/>
          <ellipse cx="156" cy="184" rx="14" ry="15" fill="#ffffff" stroke="#8a7c78" stroke-width="1.8"/>
          <!-- 魔術師紫金百褶裙 -->
          <path d="M90 170 L150 170 L166 239 Q120 248 74 239 Z" fill="#463278" stroke="#22163d" stroke-width="2.2"/>
          <path d="M80 234 Q120 243 160 234" fill="none" stroke="#f2cd74" stroke-width="2.5"/>
          <!-- 白襯衫與紅領結 -->
          <path d="M104 168 L120 198 L136 168 Z" fill="#ffffff"/>
          <path d="M120 176 L108 170 L110 182 Z M120 176 L132 170 L130 182 Z" fill="#d92647" stroke="#6e1123" stroke-width="1.4"/>
          <circle cx="120" cy="176" r="3.5" fill="#f5d38c"/>
        ` + sideHands;

      case "magician_boy":
        return neck + pantsLegs("#231c36", "#120e1f", "#1b1429") + `
          <path d="M84 168 L62 220 Q120 230 178 220 L156 168 Z" fill="#2a1e47" stroke="#e5bd67" stroke-width="2"/>
          <path d="M88 170 L68 208 L85 214 L98 188 Z" fill="#ffffff" stroke="#8a7c78" stroke-width="1.8"/>
          <path d="M152 170 L172 208 L155 214 L142 188 Z" fill="#ffffff" stroke="#8a7c78" stroke-width="1.8"/>
          <!-- 深紫馬甲＋金扣 -->
          <path d="M90 168 L150 168 L152 222 L88 222 Z" fill="#473378" stroke="#21163b" stroke-width="2.2"/>
          <path d="M103 168 L120 198 L137 168 Z" fill="#ffffff"/>
          <path d="M116 173 L124 173 L126 196 L120 203 L114 196 Z" fill="#c92442" stroke="#661020" stroke-width="1.4"/>
          <circle cx="120" cy="176" r="3.8" fill="#f5d38c" stroke="#7d5618" stroke-width="1.2"/>
          <circle cx="111" cy="208" r="2.6" fill="#f2cd74"/>
          <circle cx="129" cy="208" r="2.6" fill="#f2cd74"/>
        ` + sideHands;

      /* === 4. 學院 === */
      case "academy_girl":
        return neck + skirtLegs + `
          <path d="M88 170 L68 208 L85 214 L98 188 Z" fill="#ffffff" stroke="#8a7c78" stroke-width="1.8"/>
          <path d="M152 170 L172 208 L155 214 L142 188 Z" fill="#ffffff" stroke="#8a7c78" stroke-width="1.8"/>
          <!-- 學院格紋百褶裙 -->
          <path d="M90 206 L150 206 L166 239 Q120 247 74 239 Z" fill="#8f2d42" stroke="#4d1421" stroke-width="2.2"/>
          <path d="M82 232 Q120 240 158 232" fill="none" stroke="#f2cd74" stroke-width="2"/>
          <!-- 深藍針織背心與紅蝴蝶結 -->
          <path d="M90 168 L150 168 L151 210 L89 210 Z" fill="#233b66" stroke="#132240" stroke-width="2"/>
          <path d="M104 168 L120 194 L136 168 Z" fill="#ffffff"/>
          <path d="M104 168 L120 194 L136 168" fill="none" stroke="#f2cd74" stroke-width="2.2"/>
          <path d="M120 176 L109 171 L111 182 Z M120 176 L131 171 L129 182 Z" fill="#d92647"/>
          <circle cx="120" cy="176" r="3" fill="#fef08a"/>
        ` + sideHands;

      case "academy_boy":
        return neck + pantsLegs("#6b5244", "#3d2d24", "#3b2820") + `
          <path d="M88 170 L68 208 L85 214 L98 188 Z" fill="#ffffff" stroke="#8a7c78" stroke-width="1.8"/>
          <path d="M152 170 L172 208 L155 214 L142 188 Z" fill="#ffffff" stroke="#8a7c78" stroke-width="1.8"/>
          <path d="M88 168 L152 168 L153 220 L87 220 Z" fill="#233b66" stroke="#132240" stroke-width="2.2"/>
          <path d="M104 168 L120 194 L136 168 Z" fill="#ffffff"/>
          <path d="M104 168 L120 194 L136 168" fill="none" stroke="#f2cd74" stroke-width="2.2"/>
          <path d="M117 173 L123 173 L125 190 L120 196 L115 190 Z" fill="#c92442"/>
        ` + sideHands;

      /* === 5. 星象法師（含 NPC.png 同款民族風斗篷滾邊！） === */
      case "astrologer_girl":
        return neck + skirtLegs + `
          <ellipse cx="83" cy="192" rx="15" ry="16" fill="#f4efe6" stroke="#8c7d70" stroke-width="2"/>
          <ellipse cx="157" cy="192" rx="15" ry="16" fill="#f4efe6" stroke="#8c7d70" stroke-width="2"/>
          <!-- 內搭星空裙 -->
          <path d="M90 170 L150 170 L164 240 Q120 248 76 240 Z" fill="#2b3161" stroke="#181c3b" stroke-width="2.2"/>
          <!-- 民族風星月斗篷 -->
          <path d="M88 166 Q120 176 152 166 L176 218 Q148 228 122 214 L120 184 L118 214 Q92 228 64 218 Z" fill="#b8382c" stroke="#5e1b15" stroke-width="2.3"/>
          <!-- 民族風幾何織邊 -->
          <path d="M68 213 Q94 222 117 210 M123 210 Q146 222 172 213" fill="none" stroke="#4eb8b8" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M68 213 Q94 222 117 210 M123 210 Q146 222 172 213" fill="none" stroke="#f5c663" stroke-width="2" stroke-dasharray="4 4"/>
          <!-- 金鍊與彎月貓掌徽章 -->
          <path d="M104 167 Q120 184 136 167" fill="none" stroke="#f5d38c" stroke-width="2.6"/>
          <circle cx="136" cy="184" r="8" fill="#f5d38c" stroke="#855b18" stroke-width="1.5"/>
          <circle cx="136" cy="186" r="3" fill="#b8382c"/>
          <circle cx="133" cy="181.5" r="1.4" fill="#b8382c"/>
          <circle cx="136" cy="180.5" r="1.4" fill="#b8382c"/>
          <circle cx="139" cy="181.5" r="1.4" fill="#b8382c"/>
        ` + sideHands;

      case "astrologer_boy":
        return neck + pantsLegs("#28305e", "#161b38", "#3d2922") + `
          <path d="M88 170 L68 208 L85 214 L98 188 Z" fill="#f4efe6" stroke="#8c7d70" stroke-width="2"/>
          <path d="M152 170 L172 208 L155 214 L142 188 Z" fill="#f4efe6" stroke="#8c7d70" stroke-width="2"/>
          <path d="M88 168 L152 168 L154 222 L86 222 Z" fill="#f4efe6" stroke="#8c7d70" stroke-width="2"/>
          <!-- 男生版深藍金紋星象短斗篷 -->
          <path d="M88 166 Q120 176 152 166 L172 212 Q146 222 122 208 L120 182 L118 208 Q94 222 68 212 Z" fill="#2c3975" stroke="#161d42" stroke-width="2.3"/>
          <path d="M72 207 Q95 216 117 204 M123 204 Q145 216 168 207" fill="none" stroke="#f2cd74" stroke-width="2.8" stroke-dasharray="5 3"/>
          <rect x="86" y="214" width="68" height="8" rx="3.5" fill="#d9aa52" stroke="#7a5414" stroke-width="1.5"/>
          <circle cx="120" cy="178" r="6" fill="#f5d38c" stroke="#7a5414" stroke-width="1.5"/>
        ` + sideHands;

      /* === 6. 皇家紅心 === */
      case "royal_hearts_girl":
        return neck + skirtLegs + `
          <ellipse cx="83" cy="184" rx="15" ry="16" fill="#be1840" stroke="#6b0d24" stroke-width="2"/>
          <ellipse cx="157" cy="184" rx="15" ry="16" fill="#be1840" stroke="#6b0d24" stroke-width="2"/>
          <path d="M90 168 L150 168 L170 240 Q120 250 70 240 Z" fill="#d9204c" stroke="#6b0d24" stroke-width="2.3"/>
          <path d="M106 170 L134 170 L142 242 Q120 247 98 242 Z" fill="#fff5f7"/>
          <path d="M76 235 Q120 245 164 235" fill="none" stroke="#f5d38c" stroke-width="3"/>
          <path d="M120 188 C115 181 106 184 110 192 C112 196 120 201 120 201 C120 201 128 196 130 192 C134 184 125 181 120 188 Z" fill="#e11d48" stroke="#f5d38c" stroke-width="1.6"/>
          <path d="M94 168 Q120 179 146 168" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
        ` + sideHands;

      case "royal_hearts_boy":
        return neck + pantsLegs("#f8fafc", "#a8b3c4", "#541322") + `
          <path d="M84 168 L64 220 Q120 230 176 220 L156 168 Z" fill="#8f1734" stroke="#f5d38c" stroke-width="1.8"/>
          <path d="M88 170 L68 208 L85 214 L98 188 Z" fill="#be1840" stroke="#660d23" stroke-width="2"/>
          <path d="M152 170 L172 208 L155 214 L142 188 Z" fill="#be1840" stroke="#660d23" stroke-width="2"/>
          <path d="M88 168 L152 168 L155 222 L85 222 Z" fill="#be1840" stroke="#660d23" stroke-width="2.2"/>
          <ellipse cx="87" cy="172" rx="11" ry="5.5" fill="#f5d38c" stroke="#855b18" stroke-width="1.4"/>
          <ellipse cx="153" cy="172" rx="11" ry="5.5" fill="#f5d38c" stroke="#855b18" stroke-width="1.4"/>
          <path d="M120 182 C116 177 110 179 112.5 184.5 C114 188 120 191.5 120 191.5 C120 191.5 126 188 127.5 184.5 C130 179 124 177 120 182 Z" fill="#fffbeb" stroke="#f5d38c" stroke-width="1.4"/>
          <rect x="86" y="212" width="68" height="8" rx="3.5" fill="#f5d38c" stroke="#855b18" stroke-width="1.4"/>
        ` + sideHands;

      /* === 7. 船長風 === */
      case "captain_girl":
        return neck + skirtLegs + `
          <path d="M88 170 L68 208 L85 214 L98 188 Z" fill="#23406e" stroke="#132440" stroke-width="2"/>
          <path d="M152 170 L172 208 L155 214 L142 188 Z" fill="#23406e" stroke="#132440" stroke-width="2"/>
          <path d="M90 206 L150 206 L166 239 Q120 247 74 239 Z" fill="#1e355c" stroke="#111f38" stroke-width="2.2"/>
          <path d="M82 232 Q120 240 158 232" fill="none" stroke="#f2cd74" stroke-width="2.4"/>
          <path d="M88 168 L152 168 L153 212 L87 212 Z" fill="#27477a" stroke="#132440" stroke-width="2.2"/>
          <ellipse cx="87" cy="172" rx="10.5" ry="5" fill="#f2cd74" stroke="#855b18" stroke-width="1.4"/>
          <ellipse cx="153" cy="172" rx="10.5" ry="5" fill="#f2cd74" stroke="#855b18" stroke-width="1.4"/>
          <path d="M98 166 Q120 180 142 166 L135 180 Q120 186 105 180 Z" fill="#cf303e" stroke="#6e1620" stroke-width="1.6"/>
          <circle cx="109" cy="196" r="2.8" fill="#f2cd74"/>
          <circle cx="131" cy="196" r="2.8" fill="#f2cd74"/>
        ` + sideHands;

      /* === 8. 民族旅人（NPC.png 溫暖民族風） === */
      case "traveler_girl":
        return neck + skirtLegs + `
          <ellipse cx="83" cy="190" rx="15" ry="15" fill="#f7f1e3" stroke="#8c7a69" stroke-width="2"/>
          <ellipse cx="157" cy="190" rx="15" ry="15" fill="#f7f1e3" stroke="#8c7a69" stroke-width="2"/>
          <path d="M90 170 L150 170 L164 240 Q120 248 76 240 Z" fill="#f2e6cf" stroke="#8f7556" stroke-width="2.2"/>
          <path d="M80 233 Q120 241 160 233" fill="none" stroke="#c94d38" stroke-width="4"/>
          <path d="M88 166 Q120 176 152 166 L176 216 Q148 226 122 212 L120 184 L118 212 Q92 226 64 216 Z" fill="#c94d38" stroke="#5e2017" stroke-width="2.3"/>
          <path d="M68 210 Q94 220 117 208 M123 208 Q146 220 172 210" fill="none" stroke="#4eb8b8" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M68 210 Q94 220 117 208 M123 208 Q146 220 172 210" fill="none" stroke="#f5d38c" stroke-width="2" stroke-dasharray="4 4"/>
          <circle cx="136" cy="184" r="7.5" fill="#f5d38c" stroke="#855b18" stroke-width="1.5"/>
          <circle cx="136" cy="186" r="2.8" fill="#c94d38"/>
        ` + sideHands;

      case "traveler_boy":
        return neck + pantsLegs("#594335", "#36261d", "#3d291e") + `
          <path d="M88 170 L68 208 L85 214 L98 188 Z" fill="#f5ede0" stroke="#8c7a69" stroke-width="2"/>
          <path d="M152 170 L172 208 L155 214 L142 188 Z" fill="#f5ede0" stroke="#8c7a69" stroke-width="2"/>
          <path d="M88 168 L152 168 L154 222 L86 222 Z" fill="#f5ede0" stroke="#8c7a69" stroke-width="2"/>
          <path d="M88 166 Q120 176 152 166 L170 206 Q144 216 122 204 L120 182 L118 204 Q96 216 70 206 Z" fill="#b84a32" stroke="#591e12" stroke-width="2.3"/>
          <path d="M74 201 Q96 210 117 199 M123 199 Q144 210 166 201" fill="none" stroke="#4eb8b8" stroke-width="4" stroke-linecap="round"/>
          <rect x="86" y="213" width="68" height="8" rx="3.5" fill="#7d4f2d" stroke="#452814" stroke-width="1.5"/>
          <rect x="114" y="212" width="12" height="10" rx="2.5" fill="#f2cd74" stroke="#7d5618" stroke-width="1.4"/>
        ` + sideHands;

      /* === 9. 泳衣風（夏日海灘連身泳衣／海灘衝浪短褲） === */
      case "swimwear_girl":
        return neck + (previewOnly ? `
          <ellipse cx="105" cy="256" rx="13" ry="6.5" fill="#fb7185" stroke="#9f1239" stroke-width="1.6"/>
          <ellipse cx="135" cy="256" rx="13" ry="6.5" fill="#fb7185" stroke="#9f1239" stroke-width="1.6"/>
        ` : `
          <rect x="100" y="226" width="13" height="30" rx="6.5" fill="${skin.base}" stroke="${L}" stroke-width="1.6"/>
          <rect x="127" y="226" width="13" height="30" rx="6.5" fill="${skin.base}" stroke="${L}" stroke-width="1.6"/>
          <ellipse cx="105" cy="256" rx="13" ry="6.5" fill="#fb7185" stroke="#9f1239" stroke-width="1.6"/>
          <ellipse cx="135" cy="256" rx="13" ry="6.5" fill="#fb7185" stroke="#9f1239" stroke-width="1.6"/>
        `) + (previewOnly ? "" : `
          <!-- 雙臂（無袖海灘造型） -->
          <path d="M90 174 L73 208 L86 214 L98 188 Z" fill="${skin.base}" stroke="${L}" stroke-width="1.8"/>
          <path d="M150 174 L167 208 L154 214 L142 188 Z" fill="${skin.base}" stroke="${L}" stroke-width="1.8"/>
        `) + `
          <!-- 粉紅荷葉邊連身泳衣 -->
          <path d="M96 172 L144 172 L152 228 Q120 236 88 228 Z" fill="#fb7185" stroke="#9f1239" stroke-width="2.2"/>
          <!-- 雙肩細帶與白色荷葉領邊 -->
          <line x1="102" y1="162" x2="102" y2="174" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
          <line x1="138" y1="162" x2="138" y2="174" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
          <path d="M94 176 Q107 186 120 178 Q133 186 146 176" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
          <!-- 泳衣白條紋與小海星飾品 -->
          <path d="M93 202 Q120 208 147 202" fill="none" stroke="#fff1f2" stroke-width="3"/>
          <path d="M90 225 Q105 233 120 227 Q135 233 150 225" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M120 185 L122 190 L127 191.5 L122 193 L120 198 L118 193 L113 191.5 L118 190 Z" fill="#fde047" stroke="#ca8a04" stroke-width="1"/>
        ` + sideHands;

      case "swimwear_boy":
        return neck + (previewOnly ? `
          <ellipse cx="105" cy="256" rx="13" ry="6.5" fill="#0284c7" stroke="#0c4a6e" stroke-width="1.6"/>
          <ellipse cx="135" cy="256" rx="13" ry="6.5" fill="#0284c7" stroke="#0c4a6e" stroke-width="1.6"/>
        ` : `
          <rect x="98" y="226" width="15" height="30" rx="7" fill="${skin.base}" stroke="${L}" stroke-width="1.6"/>
          <rect x="127" y="226" width="15" height="30" rx="7" fill="${skin.base}" stroke="${L}" stroke-width="1.6"/>
          <ellipse cx="105" cy="256" rx="13" ry="6.5" fill="#0284c7" stroke="#0c4a6e" stroke-width="1.6"/>
          <ellipse cx="135" cy="256" rx="13" ry="6.5" fill="#0284c7" stroke="#0c4a6e" stroke-width="1.6"/>
        `) + (previewOnly ? "" : `
          <!-- 下半截手臂 -->
          <path d="M84 188 L72 210 L84 215 L95 196 Z" fill="${skin.base}" stroke="${L}" stroke-width="1.8"/>
          <path d="M156 188 L168 210 L156 215 L145 196 Z" fill="${skin.base}" stroke="${L}" stroke-width="1.8"/>
        `) + `
          <!-- 海灘防曬短袖上衣 -->
          <path d="M88 170 L74 192 L89 198 L98 184 Z" fill="#0ea5e9" stroke="#0369a1" stroke-width="2"/>
          <path d="M152 170 L166 192 L151 198 L142 184 Z" fill="#0ea5e9" stroke="#0369a1" stroke-width="2"/>
          <path d="M90 168 L150 168 L152 212 L88 212 Z" fill="#ffffff" stroke="#0369a1" stroke-width="2"/>
          <path d="M90 168 L150 168 L150 184 Q120 190 90 184 Z" fill="#0ea5e9"/>
          <path d="M92 198 Q106 192 120 198 Q134 204 148 198" fill="none" stroke="#38bdf8" stroke-width="3.2" stroke-linecap="round"/>
          <!-- 藍白海灘衝浪短褲 -->
          <rect x="92" y="208" width="26" height="24" rx="6" fill="#0284c7" stroke="#0c4a6e" stroke-width="2"/>
          <rect x="122" y="208" width="26" height="24" rx="6" fill="#0284c7" stroke="#0c4a6e" stroke-width="2"/>
          <line x1="94" y1="224" x2="116" y2="224" stroke="#fef08a" stroke-width="2.5"/>
          <line x1="124" y1="224" x2="146" y2="224" stroke="#fef08a" stroke-width="2.5"/>
        ` + sideHands;

      /* === 10. 街頭休閒 === */
      case "street_girl":
        return neck + skirtLegs + `
          <path d="M88 170 L68 208 L85 214 L98 188 Z" fill="#60a5fa" stroke="#2563eb" stroke-width="2"/>
          <path d="M152 170 L172 208 L155 214 L142 188 Z" fill="#60a5fa" stroke="#2563eb" stroke-width="2"/>
          <!-- 牛仔百褶短裙 -->
          <path d="M90 208 L150 208 L164 239 Q120 246 76 239 Z" fill="#3b5b8c" stroke="#1e3559" stroke-width="2.2"/>
          <!-- 撞色休閒衛衣 -->
          <path d="M88 168 L152 168 L154 212 Q120 218 86 212 Z" fill="#60a5fa" stroke="#2563eb" stroke-width="2.2"/>
          <path d="M96 167 Q120 181 144 167" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
          <path d="M120 184 L122.5 190 L129 192 L122.5 194 L120 200 L117.5 194 L111 192 L117.5 190 Z" fill="#fef08a"/>
        ` + sideHands;

      case "street_boy":
        return neck + pantsLegs("#3b5b8c", "#1e3559", "#f8fafc") + `
          <path d="M88 170 L67 208 L84 214 L98 188 Z" fill="#3b82f6" stroke="#1d4ed8" stroke-width="2"/>
          <path d="M152 170 L173 208 L156 214 L142 188 Z" fill="#3b82f6" stroke="#1d4ed8" stroke-width="2"/>
          <path d="M86 168 L154 168 L157 222 Q120 228 83 222 Z" fill="#3b82f6" stroke="#1d4ed8" stroke-width="2.2"/>
          <path d="M95 167 Q120 183 145 167" fill="none" stroke="#dbeafe" stroke-width="6.5" stroke-linecap="round"/>
          <path d="M111 178 L109 198 M129 178 L131 198" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M98 202 L142 202 L146 220 L94 220 Z" fill="#2563eb" stroke="#1d4ed8" stroke-width="1.6"/>
        ` + sideHands;

      /* === 11. 森林精靈 === */
      case "elf_girl":
        return neck + skirtLegs + `
          <ellipse cx="83" cy="184" rx="15" ry="16" fill="#ecfdf5" stroke="#52b886" stroke-width="2"/>
          <ellipse cx="157" cy="184" rx="15" ry="16" fill="#ecfdf5" stroke="#52b886" stroke-width="2"/>
          <path d="M90 168 L150 168 L168 240 Q120 250 72 240 Z" fill="#10b981" stroke="#065f46" stroke-width="2.2"/>
          <path d="M78 214 Q99 227 120 214 Q141 227 162 214 L167 238 Q120 248 73 238 Z" fill="#059669"/>
          <path d="M98 168 Q120 186 142 168 Z" fill="#ecfdf5"/>
          <rect x="88" y="200" width="64" height="8.5" rx="4" fill="#f5d38c" stroke="#99681b" stroke-width="1.4"/>
          <circle cx="120" cy="204" r="5" fill="#fffbeb" stroke="#99681b" stroke-width="1.4"/>
        ` + sideHands;

      case "elf_boy":
        return neck + pantsLegs("#1f5945", "#0f3326", "#3d2c20") + `
          <path d="M88 170 L68 208 L85 214 L98 188 Z" fill="#ecfdf5" stroke="#479972" stroke-width="1.8"/>
          <path d="M152 170 L172 208 L155 214 L142 188 Z" fill="#ecfdf5" stroke="#479972" stroke-width="1.8"/>
          <!-- 森林精靈遊俠短袍＋葉紋金腰帶 -->
          <path d="M86 168 L154 168 L158 223 L134 216 L120 226 L106 216 L82 223 Z" fill="#14966a" stroke="#084d35" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M102 168 L120 192 L138 168 Z" fill="#ecfdf5"/>
          <rect x="86" y="204" width="68" height="8" rx="3.5" fill="#e8c26b" stroke="#855b18" stroke-width="1.4"/>
          <circle cx="120" cy="208" r="4.5" fill="#a7f3d0" stroke="#084d35" stroke-width="1.4"/>
        ` + sideHands;

      /* === 12. 舞龍舞獅（喜氣紅金中式服裝＋毛絨滾邊） === */
      case "lion_dance_girl":
        return neck + skirtLegs + `
          <!-- 蓬鬆白毛邊紅袖 -->
          <ellipse cx="83" cy="184" rx="15" ry="15" fill="#dc2626" stroke="#7f1d1d" stroke-width="2"/>
          <ellipse cx="157" cy="184" rx="15" ry="15" fill="#dc2626" stroke="#7f1d1d" stroke-width="2"/>
          <ellipse cx="77" cy="197" rx="9" ry="5" fill="#ffffff" stroke="#d6cfc7" stroke-width="1.5"/>
          <ellipse cx="163" cy="197" rx="9" ry="5" fill="#ffffff" stroke="#d6cfc7" stroke-width="1.5"/>
          <!-- 喜氣紅金旗袍百褶短裙 -->
          <path d="M90 168 L150 168 L168 238 Q120 248 72 238 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.3"/>
          <!-- 裙擺蓬鬆白毛邊與金線祥雲 -->
          <path d="M74 235 Q97 244 120 237 Q143 244 166 235" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>
          <path d="M78 228 Q120 237 162 228" fill="none" stroke="#facc15" stroke-width="2.6"/>
          <!-- 中式白毛滾邊立領與金盤扣 -->
          <path d="M94 167 Q120 179 146 167" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
          <path d="M108 184 L132 184 M108 196 L132 196 M108 208 L132 208" stroke="#facc15" stroke-width="2.8" stroke-linecap="round"/>
          <circle cx="120" cy="184" r="3" fill="#fef08a"/>
          <circle cx="120" cy="196" r="3" fill="#fef08a"/>
          <circle cx="120" cy="208" r="3" fill="#fef08a"/>
        ` + sideHands;

      case "lion_dance_boy":
        return neck + pantsLegs("#991b1b", "#450a0a", "#1c1917") + `
          <!-- 紅金唐裝袖＋白毛袖口 -->
          <path d="M88 170 L67 206 L84 212 L98 188 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2"/>
          <path d="M152 170 L173 206 L156 212 L142 188 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2"/>
          <rect x="65" y="198" width="19" height="9" rx="4.5" transform="rotate(18 75 202)" fill="#ffffff" stroke="#d6cfc7" stroke-width="1.5"/>
          <rect x="156" y="198" width="19" height="9" rx="4.5" transform="rotate(-18 165 202)" fill="#ffffff" stroke="#d6cfc7" stroke-width="1.5"/>
          <!-- 舞獅唐裝武術上衣＋金龍腰帶 -->
          <path d="M86 168 L154 168 L157 222 Q120 227 83 222 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.3"/>
          <path d="M94 167 Q120 179 146 167" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
          <path d="M107 183 L133 183 M107 195 L133 195" stroke="#facc15" stroke-width="2.8" stroke-linecap="round"/>
          <circle cx="120" cy="183" r="3" fill="#fef08a"/>
          <circle cx="120" cy="195" r="3" fill="#fef08a"/>
          <!-- 金黃腰帶與垂墜紅穗 -->
          <rect x="85" y="206" width="70" height="9" rx="4" fill="#facc15" stroke="#92400e" stroke-width="1.6"/>
          <circle cx="120" cy="210.5" r="5" fill="#dc2626" stroke="#fef08a" stroke-width="1.6"/>
        ` + sideHands;

      case "captain_boy":
      default:
        return neck + pantsLegs("#f5f7fa", "#9aa8bd", "#25344d") + `
          <path d="M88 170 L68 208 L85 214 L98 188 Z" fill="#23406e" stroke="#132440" stroke-width="2"/>
          <path d="M152 170 L172 208 L155 214 L142 188 Z" fill="#23406e" stroke="#132440" stroke-width="2"/>
          <!-- 奶油色袖口 -->
          <rect x="67" y="198" width="18" height="10" rx="4" transform="rotate(20 76 203)" fill="#fbf3e4" stroke="#8a7c78" stroke-width="1.5"/>
          <rect x="155" y="198" width="18" height="10" rx="4" transform="rotate(-20 164 203)" fill="#fbf3e4" stroke="#8a7c78" stroke-width="1.5"/>
          <!-- 船長雙排金飾外套 -->
          <path d="M86 168 L154 168 L157 224 L83 224 Z" fill="#27477a" stroke="#132440" stroke-width="2.2"/>
          <ellipse cx="86" cy="172" rx="11.5" ry="5.5" fill="#f2cd74" stroke="#855b18" stroke-width="1.4"/>
          <ellipse cx="154" cy="172" rx="11.5" ry="5.5" fill="#f2cd74" stroke="#855b18" stroke-width="1.4"/>
          <!-- 紅圍巾 -->
          <path d="M96 165 Q120 180 144 165 L138 181 Q120 188 102 181 Z" fill="#c9363c" stroke="#66161b" stroke-width="1.8"/>
          <path d="M107 195 L133 195 M107 207 L133 207" stroke="#f2cd74" stroke-width="2.5" stroke-linecap="round"/>
        ` + sideHands;
    }
  }

  function renderHead(skin, gender, uid) {
    const blushOp = gender === "boy" ? "0.42" : "0.62";
    return `
      <!-- 雙耳 -->
      <ellipse cx="66" cy="116" rx="9" ry="12" fill="${skin.mid}" stroke="${skin.line}" stroke-width="2"/>
      <ellipse cx="174" cy="116" rx="9" ry="12" fill="${skin.mid}" stroke="${skin.line}" stroke-width="2"/>
      <!-- NPC.png 同款軟萌微圓胖臉頰 2.5 頭身頭型 -->
      <path d="M68 104 C68 68 90 54 120 54 C150 54 172 68 172 104 C172 140 152 158 120 158 C88 158 68 140 68 104 Z" fill="url(#skinGrad_${uid})" stroke="${skin.line}" stroke-width="2.2"/>
      <!-- 額頭下方柔美瀏海陰影（3D 立體感關鍵） -->
      <path d="M76 92 Q120 105 164 92 L162 103 Q120 113 78 103 Z" fill="${skin.shadow}" opacity="0.28"/>
      <!-- 柔暈腮紅 -->
      <ellipse cx="87" cy="129" rx="13" ry="7.5" fill="url(#blushGrad_${uid})" opacity="${blushOp}"/>
      <ellipse cx="153" cy="129" rx="13" ry="7.5" fill="url(#blushGrad_${uid})" opacity="${blushOp}"/>
      <!-- 軟萌小鼻點 -->
      <ellipse cx="120" cy="124" rx="2.4" ry="1.6" fill="${skin.blush}" opacity="0.55"/>
    `;
  }

  function renderFace(faceId, gender, eyePalette, uid) {
    const isBoy = gender === "boy";
    const browW = isBoy ? "3.2" : "2.4";
    const lashColor = "#38221e";

    const makeEye = (cx, isRight) => {
      const flip = isRight ? -1 : 1;
      const outerLash = isBoy
        ? `<path d="M${cx - 10 * flip} 108 Q${cx} 101 ${cx + 10 * flip} 107" fill="none" stroke="${lashColor}" stroke-width="3.6" stroke-linecap="round"/>`
        : `<path d="M${cx - 12 * flip} 109 Q${cx} 100 ${cx + 11 * flip} 107" fill="none" stroke="${lashColor}" stroke-width="3.8" stroke-linecap="round"/>
           <path d="M${cx - 10 * flip} 106 L${cx - 14 * flip} 102" stroke="${lashColor}" stroke-width="2.2" stroke-linecap="round"/>`;
      return `
        <ellipse cx="${cx}" cy="115" rx="10.5" ry="${isBoy ? "10.2" : "11.2"}" fill="#ffffff"/>
        <ellipse cx="${cx}" cy="115.5" rx="8.6" ry="${isBoy ? "9.2" : "10"}" fill="url(#eyeGrad_${uid})"/>
        <ellipse cx="${cx}" cy="114.5" rx="4.2" ry="4.8" fill="${eyePalette.top}"/>
        <path d="M${cx - 5.5} 120 Q${cx} 125 ${cx + 5.5} 120" fill="none" stroke="${eyePalette.glow}" stroke-width="2.6" stroke-linecap="round" opacity="0.9"/>
        <circle cx="${cx - 3.6}" cy="110.5" r="3.2" fill="#ffffff"/>
        <circle cx="${cx + 3.8}" cy="119.5" r="1.5" fill="#ffffff" opacity="0.9"/>
        ${outerLash}
      `;
    };

    const browsGentle = `
      <path d="M87 96 Q97 92 106 96" fill="none" stroke="#573a2c" stroke-width="${browW}" stroke-linecap="round"/>
      <path d="M134 96 Q143 92 153 96" fill="none" stroke="#573a2c" stroke-width="${browW}" stroke-linecap="round"/>
    `;

    switch (faceId) {
      case "cat_smile":
        return `
          ${browsGentle}
          ${makeEye(97, false)}
          ${makeEye(143, true)}
          <!-- NPC.png 經典軟萌貓咪 :3 嘴 -->
          <path d="M111 134 Q115.5 139.5 120 134 Q124.5 139.5 129 134" fill="none" stroke="#7d4742" stroke-width="2.5" stroke-linecap="round"/>
        `;
      case "wink":
        return `
          ${browsGentle}
          ${makeEye(97, false)}
          <path d="M133 116 Q143 107 153 116" fill="none" stroke="${lashColor}" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M112 134 Q120 142 128 134" fill="none" stroke="#8c4747" stroke-width="2.6" stroke-linecap="round"/>
        `;
      case "starry":
        return `
          ${browsGentle}
          ${makeEye(97, false)}
          ${makeEye(143, true)}
          <path d="M97 109 L98.8 113.8 L103.5 115.5 L98.8 117.2 L97 122 L95.2 117.2 L90.5 115.5 L95.2 113.8 Z" fill="#fff7c2"/>
          <path d="M143 109 L144.8 113.8 L149.5 115.5 L144.8 117.2 L143 122 L141.2 117.2 L136.5 115.5 L141.2 113.8 Z" fill="#fff7c2"/>
          <path d="M112 133 Q120 144 128 133 Z" fill="#e86f82" stroke="#853c48" stroke-width="1.8" stroke-linejoin="round"/>
        `;
      case "happy":
        return `
          ${browsGentle}
          <path d="M87 116 Q97 106 107 116" fill="none" stroke="${lashColor}" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M133 116 Q143 106 153 116" fill="none" stroke="${lashColor}" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M111 132 Q120 145 129 132 Z" fill="#eb7385" stroke="#853c48" stroke-width="1.8" stroke-linejoin="round"/>
        `;
      case "cool":
        return `
          <path d="M86 96 L107 100" fill="none" stroke="#472e26" stroke-width="${isBoy ? "3.4" : "2.7"}" stroke-linecap="round"/>
          <path d="M154 96 L133 100" fill="none" stroke="#472e26" stroke-width="${isBoy ? "3.4" : "2.7"}" stroke-linecap="round"/>
          ${makeEye(97, false)}
          ${makeEye(143, true)}
          <path d="M112 136 Q121 139 129 133" fill="none" stroke="#7d4444" stroke-width="2.5" stroke-linecap="round"/>
        `;
      case "gentle":
      default:
        return `
          ${browsGentle}
          ${makeEye(97, false)}
          ${makeEye(143, true)}
          <path d="M112 134 Q120 141 128 134" fill="none" stroke="#8c4747" stroke-width="2.6" stroke-linecap="round"/>
        `;
    }
  }

  function renderFrontHair(hairId, hc, uid) {
    const fill = `url(#hairGrad_${uid})`;
    const line = hc.line;
    const crownShine = `
      <path d="M88 68 Q104 61 118 65" fill="none" stroke="${hc.hi}" stroke-width="4" stroke-linecap="round" opacity="0.52"/>
      <path d="M128 65 Q142 61 154 69" fill="none" stroke="${hc.hi}" stroke-width="3.6" stroke-linecap="round" opacity="0.48"/>
    `;

    switch (hairId) {
      /* === 全新女生 6 款柔順自然瀏海 === */
      case "girl_hime":
        return `
          <!-- 柔美公主切空氣瀏海＋收臉長鬢角 -->
          <path d="M64 104 C64 58 88 46 120 46 C152 46 176 58 176 104
                   C170 96 164 88 158 84
                   Q148 93 137 92 Q132 82 128 79
                   Q122 93 112 93 Q106 83 102 80
                   Q94 93 82 86 C76 90 70 96 64 104 Z"
                fill="${fill}" stroke="${line}" stroke-width="2.1" stroke-linejoin="round"/>
          <path d="M64 86 C62 114 63 136 70 152 Q76 152 78 144 C77 126 76 104 78 86 Z" fill="${fill}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M176 86 C178 114 177 136 170 152 Q164 152 162 144 C163 126 164 104 162 86 Z" fill="${fill}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>
          ${crownShine}
        `;
      case "girl_straight_short":
        return `
          <!-- 俐落直短髮柔順微弧齊瀏海＋貼臉直髮側邊 -->
          <path d="M64 102 C64 58 88 46 120 46 C152 46 176 58 176 102
                   C168 94 158 89 148 90 Q140 93 134 91 Q130 84 127 81
                   Q122 92 110 92 Q105 84 102 81
                   Q95 92 84 89 C75 90 69 95 64 102 Z"
                fill="${fill}" stroke="${line}" stroke-width="2.1" stroke-linejoin="round"/>
          <path d="M64 88 C62 114 63 136 69 156 L77 154 C76 134 75 110 77 90 Z" fill="${fill}" stroke="${line}" stroke-width="1.9" stroke-linejoin="round"/>
          <path d="M176 88 C178 114 177 136 171 156 L163 154 C164 134 165 110 163 90 Z" fill="${fill}" stroke="${line}" stroke-width="1.9" stroke-linejoin="round"/>
          ${crownShine}
        `;
      case "girl_long_twintails":
        return `
          <!-- 雙長馬尾柔和空氣瀏海＋柔彎臉側髮 -->
          <path d="M64 102 C64 58 88 46 120 46 C152 46 176 58 176 102
                   C168 92 158 84 148 86 Q139 94 130 91 Q126 83 123 79
                   Q117 94 108 92 Q102 83 98 80
                   Q91 93 82 86 C74 88 68 94 64 102 Z"
                fill="${fill}" stroke="${line}" stroke-width="2.1" stroke-linejoin="round"/>
          <path d="M66 88 C61 114 64 138 75 152 C71 132 72 110 78 92 Z" fill="${fill}" stroke="${line}" stroke-width="1.8"/>
          <path d="M174 88 C179 114 176 138 165 152 C169 132 168 110 162 92 Z" fill="${fill}" stroke="${line}" stroke-width="1.8"/>
          ${crownShine}
        `;
      case "girl_double_braids":
        return `
          <!-- 雙辮子溫柔微偏分瀏海 -->
          <path d="M64 104 C64 58 88 46 120 46 C152 46 176 58 176 104
                   C168 88 154 76 138 74
                   C126 85 114 91 102 91 Q105 83 108 78
                   C96 88 84 94 74 92 C70 96 67 100 64 104 Z"
                fill="${fill}" stroke="${line}" stroke-width="2.1" stroke-linejoin="round"/>
          <path d="M66 90 C62 114 65 134 75 148 C72 130 73 110 78 94 Z" fill="${fill}" stroke="${line}" stroke-width="1.8"/>
          <path d="M174 90 C178 114 175 134 165 148 C168 130 167 110 162 94 Z" fill="${fill}" stroke="${line}" stroke-width="1.8"/>
          ${crownShine}
        `;
      case "girl_ponytail":
        return `
          <!-- 輕盈斜分瀏海＋小呆毛 -->
          <path d="M116 48 Q121 33 132 39 Q124 43 123 49" fill="none" stroke="${line}" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M64 104 C64 58 88 46 120 46 C152 46 176 58 176 104
                   C168 92 158 82 146 78
                   C136 89 124 94 114 93 Q116 83 120 77
                   C104 88 88 94 74 92 C70 96 67 100 64 104 Z"
                fill="${fill}" stroke="${line}" stroke-width="2.1" stroke-linejoin="round"/>
          <path d="M66 90 C62 112 65 130 74 142 C72 126 73 108 78 92 Z" fill="${fill}" stroke="${line}" stroke-width="1.8"/>
          <path d="M174 90 C178 112 175 130 166 142 C168 126 167 108 162 92 Z" fill="${fill}" stroke="${line}" stroke-width="1.8"/>
          ${crownShine}
        `;
      case "girl_odango":
        return `
          <!-- 軟萌柔弧薄瀏海＋微彎鬢角 -->
          <path d="M64 102 C64 58 88 46 120 46 C152 46 176 58 176 102
                   C168 90 158 84 148 86 Q140 94 132 92 Q128 83 125 78
                   Q120 94 110 92 Q104 83 101 79
                   Q94 93 84 86 C75 87 69 94 64 102 Z"
                fill="${fill}" stroke="${line}" stroke-width="2.1" stroke-linejoin="round"/>
          <path d="M66 88 C60 110 62 132 73 144 C70 128 71 110 78 92 Z" fill="${fill}" stroke="${line}" stroke-width="1.8"/>
          <path d="M174 88 C180 110 178 132 167 144 C170 128 169 110 162 92 Z" fill="${fill}" stroke="${line}" stroke-width="1.8"/>
          ${crownShine}
        `;
      case "girl_braid_side":
        return `
          <!-- 溫柔法式八字中分瀏海 -->
          <path d="M64 104 C64 58 88 46 120 46 C152 46 176 58 176 104
                   C168 82 148 68 120 66 C92 68 72 82 64 104 Z"
                fill="${fill}" stroke="${line}" stroke-width="2.1"/>
          <path d="M120 64 C112 80 96 92 74 106 C65 98 64 80 76 66 C90 56 106 58 120 64 Z" fill="${fill}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M120 64 C128 80 144 92 166 106 C175 98 176 80 164 66 C150 56 134 58 120 64 Z" fill="${fill}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M66 94 C62 114 64 134 74 146 C72 130 72 112 78 98 Z" fill="${fill}" stroke="${line}" stroke-width="1.8"/>
          <path d="M174 94 C178 114 176 134 166 146 C168 130 168 112 162 98 Z" fill="${fill}" stroke="${line}" stroke-width="1.8"/>
          ${crownShine}
        `;
      case "girl_fluffy_curl":
        return `
          <!-- 柔順波浪捲瀏海（流暢曲線，無泡泡圓） -->
          <path d="M64 104 C64 58 88 46 120 46 C152 46 176 58 176 104
                   C168 94 160 88 152 92 C142 97 134 86 128 80
                   C124 94 114 96 106 89 C100 84 96 80 92 84
                   C86 96 76 95 64 104 Z"
                fill="${fill}" stroke="${line}" stroke-width="2.1" stroke-linejoin="round"/>
          <path d="M66 90 C58 114 62 136 75 148 C70 132 71 112 78 94 Z" fill="${fill}" stroke="${line}" stroke-width="1.9"/>
          <path d="M174 90 C182 114 178 136 165 148 C170 132 169 112 162 94 Z" fill="${fill}" stroke="${line}" stroke-width="1.9"/>
          ${crownShine}
        `;
      case "girl_asym_short":
        return `
          <!-- 精靈系自然側分短瀏海 -->
          <path d="M64 104 C64 58 88 46 120 46 C152 46 176 58 176 104
                   C168 90 156 78 142 75
                   C126 86 108 92 92 92 Q96 84 100 79
                   C88 88 76 96 64 104 Z"
                fill="${fill}" stroke="${line}" stroke-width="2.1" stroke-linejoin="round"/>
          <path d="M66 92 C62 110 66 126 76 136 C73 122 74 108 79 94 Z" fill="${fill}" stroke="${line}" stroke-width="1.8"/>
          ${crownShine}
        `;
      /* === 全新男生 6 款柔順自然瀏海 === */
      case "boy_center":
        return `
          <!-- 韓系自然中分逗號瀏海 -->
          <path d="M64 102 C64 58 88 46 120 46 C152 46 176 58 176 102
                   C168 82 148 68 120 66 C92 68 72 82 64 102 Z"
                fill="${fill}" stroke="${line}" stroke-width="2.1"/>
          <path d="M119 64 C108 76 100 88 106 96 C90 95 76 90 66 100 C66 78 84 60 119 64 Z" fill="${fill}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M121 64 C132 76 140 88 134 96 C150 95 164 90 174 100 C174 78 156 60 121 64 Z" fill="${fill}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>
          ${crownShine}
        `;
      case "boy_slick":
        return `
          <!-- 帥氣背梳油頭＋一縷微落自然髮絲 -->
          <path d="M66 96 C64 54 86 38 120 38 C154 38 176 54 174 96
                   C166 76 148 64 120 62 C92 64 74 76 66 96 Z"
                fill="${fill}" stroke="${line}" stroke-width="2.2"/>
          <path d="M114 60 Q122 74 114 86 Q128 78 126 61 Z" fill="${fill}" stroke="${line}" stroke-width="1.7" stroke-linejoin="round"/>
          <path d="M88 52 Q120 44 152 52 M82 60 Q120 53 158 60" fill="none" stroke="${hc.hi}" stroke-width="2.6" stroke-linecap="round" opacity="0.62"/>
        `;
      case "boy_mushroom":
        return `
          <!-- 柔和圓潤韓系蘑菇瀏海 -->
          <path d="M60 102 C60 56 86 44 120 44 C154 44 180 56 180 102
                   C166 94 154 91 144 92 Q140 85 138 82
                   Q132 93 118 93 Q114 85 111 81
                   Q104 93 90 92 C78 92 68 95 60 102 Z"
                fill="${fill}" stroke="${line}" stroke-width="2.1" stroke-linejoin="round"/>
          ${crownShine}
        `;
      case "boy_ponytail":
        return `
          <!-- 優雅三七斜分少年瀏海 -->
          <path d="M64 102 C64 58 88 46 122 46 C152 46 176 58 176 102
                   C168 88 158 76 146 72
                   C134 84 116 92 96 93 Q100 84 104 78
                   C90 88 76 95 64 102 Z"
                fill="${fill}" stroke="${line}" stroke-width="2.1" stroke-linejoin="round"/>
          ${crownShine}
        `;
      case "boy_messy":
        return `
          <!-- 蓬鬆柔和層次碎瀏海（自然彎弧髮束） -->
          <path d="M64 102 C64 58 88 46 120 46 C152 46 176 58 176 102
                   C168 90 160 83 152 88 Q144 96 136 90 Q133 81 129 77
                   Q122 95 112 91 Q107 82 103 78
                   Q96 95 86 88 C78 86 70 93 64 102 Z"
                fill="${fill}" stroke="${line}" stroke-width="2.1" stroke-linejoin="round"/>
          ${crownShine}
        `;
      case "boy_buzz_fade":
      default:
        return `
          <!-- 清爽運動微弧短瀏海 -->
          <path d="M68 96 C68 58 90 46 120 46 C150 46 172 58 172 96
                   C162 82 146 74 120 74 C94 74 78 82 68 96 Z"
                fill="${fill}" stroke="${line}" stroke-width="2.1"/>
          <path d="M92 60 Q120 54 148 60" fill="none" stroke="${hc.hi}" stroke-width="3" stroke-linecap="round" opacity="0.45"/>
        `;
    }
  }

  function renderHatFront(hatId) {
    switch (hatId) {
      case "lion_hat":
        return `
          <g transform="translate(0, 2)">
            <!-- 醒獅可愛雙耳（紅金毛絨） -->
            <ellipse cx="64" cy="40" rx="16" ry="18" transform="rotate(-18 64 40)" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.2"/>
            <ellipse cx="66" cy="42" rx="9" ry="11" transform="rotate(-18 66 42)" fill="#fde047"/>
            <ellipse cx="176" cy="40" rx="16" ry="18" transform="rotate(18 176 40)" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.2"/>
            <ellipse cx="174" cy="42" rx="9" ry="11" transform="rotate(18 174 42)" fill="#fde047"/>
            <!-- 蓬鬆紅金醒獅頭冠 -->
            <path d="M56 72 C56 30 82 14 120 14 C158 14 184 30 184 72 Q120 58 56 72 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.4"/>
            <!-- 額頭金角與明鏡飾品 -->
            <path d="M112 22 L120 4 L128 22 Z" fill="#facc15" stroke="#92400e" stroke-width="1.8" stroke-linejoin="round"/>
            <circle cx="120" cy="34" r="7.5" fill="#fef08a" stroke="#b45309" stroke-width="1.8"/>
            <circle cx="120" cy="34" r="3.5" fill="#dc2626"/>
            <!-- 醒獅圓滾大眼睛＋金色眉毛 -->
            <path d="M76 34 Q88 26 100 34" fill="none" stroke="#fde047" stroke-width="4" stroke-linecap="round"/>
            <path d="M140 34 Q152 26 164 34" fill="none" stroke="#fde047" stroke-width="4" stroke-linecap="round"/>
            <circle cx="88" cy="46" r="9.5" fill="#ffffff" stroke="#7f1d1d" stroke-width="1.8"/>
            <circle cx="89" cy="46" r="5" fill="#1e1b2e"/>
            <circle cx="87" cy="44" r="2" fill="#ffffff"/>
            <circle cx="152" cy="46" r="9.5" fill="#ffffff" stroke="#7f1d1d" stroke-width="1.8"/>
            <circle cx="151" cy="46" r="5" fill="#1e1b2e"/>
            <circle cx="149" cy="44" r="2" fill="#ffffff"/>
            <!-- 蓬鬆白毛雲朵帽簷 -->
            <path d="M54 72 Q70 58 86 68 Q103 56 120 66 Q137 56 154 68 Q170 58 186 72 Q154 78 120 75 Q86 78 54 72 Z" fill="#ffffff" stroke="#d6cfc7" stroke-width="2" stroke-linejoin="round"/>
          </g>
        `;
      case "folk_hood":
        return `
          <g>
            <!-- 左貓耳＋民族鋸齒飾 -->
            <path d="M62 66 L58 26 L98 44 Z" fill="#8f5b3a" stroke="#472a1c" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M67 60 L66 36 L90 48 Z" fill="#f5ecd8"/>
            <!-- 右貓耳 -->
            <path d="M178 66 L182 26 L142 44 Z" fill="#8f5b3a" stroke="#472a1c" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M173 60 L174 36 L150 48 Z" fill="#f5ecd8"/>
            <!-- 奶油色兜帽頂 -->
            <path d="M52 84 C54 46 82 32 120 32 C158 32 186 46 188 84 Q120 64 52 84 Z" fill="#f2ead9" stroke="#5c4234" stroke-width="2.4"/>
            <!-- 民族風紅橘幾何織帶（NPC.png 同款靈魂！） -->
            <path d="M48 92 C58 58 86 46 120 46 C154 46 182 58 192 92 L184 102 C174 72 148 62 120 62 C92 62 66 72 56 102 Z" fill="#c94d38" stroke="#5e2017" stroke-width="2.2"/>
            <path d="M58 86 L72 72 L86 80 L102 64 L120 74 L138 64 L154 80 L168 72 L182 86" fill="none" stroke="#f7e8cc" stroke-width="2.6" stroke-linejoin="round"/>
            <circle cx="86" cy="70" r="2.8" fill="#52c4c4"/>
            <circle cx="120" cy="64" r="3" fill="#52c4c4"/>
            <circle cx="154" cy="70" r="2.8" fill="#52c4c4"/>
          </g>
        `;
      case "chef_hat":
        return `
          <g transform="translate(0, 2)">
            <path d="M74 56 C52 54 50 18 76 18 C84 4 108 2 120 12 C132 2 156 4 164 18 C190 18 188 54 166 56 Z" fill="#ffffff" stroke="#8c7d75" stroke-width="2.3" stroke-linejoin="round"/>
            <path d="M94 24 Q96 38 94 52 M120 16 L120 52 M146 24 Q144 38 146 52" fill="none" stroke="#e2d9d0" stroke-width="2.4" stroke-linecap="round"/>
            <!-- 紅金民族紋主廚帽帶 -->
            <path d="M74 52 Q120 62 166 52 L164 68 Q120 77 76 68 Z" fill="#f7f2ea" stroke="#7d6e66" stroke-width="2.1"/>
            <path d="M76 58 Q120 68 164 58" fill="none" stroke="#c94436" stroke-width="6"/>
            <path d="M80 59 Q120 68 160 59" fill="none" stroke="#f5d38c" stroke-width="2" stroke-dasharray="5 4"/>
          </g>
        `;
      case "beret":
        return `
          <g transform="translate(0, 4)">
            <path d="M58 64 C54 30 92 16 134 20 C168 24 182 44 168 64 Q116 52 58 64 Z" fill="#b82c54" stroke="#5e1429" stroke-width="2.4"/>
            <path d="M68 58 Q116 49 162 60" fill="none" stroke="#f7a8be" stroke-width="2.2" opacity="0.65"/>
            <path d="M118 19 Q122 9 128 11" fill="none" stroke="#5e1429" stroke-width="3.6" stroke-linecap="round"/>
            <path d="M150 38 L153 45 L160 47 L153 49 L150 56 L147 49 L140 47 L147 45 Z" fill="#fde68a" stroke="#99681b" stroke-width="1.2"/>
          </g>
        `;
      case "top_hat":
        return `
          <g transform="translate(0, 2)">
            <ellipse cx="120" cy="60" rx="64" ry="12" fill="#252138" stroke="#e5bd67" stroke-width="2.2"/>
            <path d="M84 58 L80 14 Q120 8 160 14 L156 58 Q120 65 84 58 Z" fill="#2d2845" stroke="#131021" stroke-width="2.3"/>
            <path d="M83 48 Q120 56 157 48 L156 58 Q120 65 84 58 Z" fill="#c21d3e"/>
            <path d="M83 49 Q120 57 157 49" fill="none" stroke="#f5d38c" stroke-width="2.2"/>
            <rect x="134" y="25" width="16" height="22" rx="3" transform="rotate(14 142 36)" fill="#ffffff" stroke="#a89e98" stroke-width="1.4"/>
            <text x="138" y="40" font-size="12" fill="#e11d48" transform="rotate(14 142 36)">♥</text>
          </g>
        `;
      case "witch_hat":
        return `
          <g transform="translate(0, 2)">
            <ellipse cx="120" cy="58" rx="76" ry="15" fill="#2c2459" stroke="#e5bd67" stroke-width="2.3"/>
            <path d="M76 56 C84 30 104 8 128 6 C138 6 148 14 152 24 C140 22 136 28 146 40 L164 56 Z" fill="#352b6b" stroke="#191338" stroke-width="2.3"/>
            <path d="M79 52 Q120 62 161 52 L159 44 Q120 53 81 44 Z" fill="#e5bd67" stroke="#855b18" stroke-width="1.4"/>
            <!-- 吊掛彎月小飾品 -->
            <path d="M64 62 A6 6 0 1 0 64 74 A4.2 4.2 0 1 1 64 62 Z" fill="#fde68a" stroke="#855b18" stroke-width="1"/>
            <path d="M176 62 A6 6 0 1 0 176 74 A4.2 4.2 0 1 1 176 62 Z" fill="#fde68a" stroke="#855b18" stroke-width="1"/>
          </g>
        `;
      case "captain_hat":
        return `
          <g transform="translate(0, 3)">
            <path d="M48 64 C56 30 88 16 120 14 C152 16 184 30 192 64 Q156 54 120 58 Q84 54 48 64 Z" fill="#213c6b" stroke="#f0c869" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M58 58 Q120 48 182 58" fill="none" stroke="#cf303e" stroke-width="3.5"/>
            <path d="M120 22 L123 31 L132 34 L123 37 L120 46 L117 37 L108 34 L117 31 Z" fill="#fde68a" stroke="#855b18" stroke-width="1.4"/>
          </g>
        `;
      case "gold_crown":
        return `
          <g transform="translate(0, 5)">
            <path d="M86 56 L82 28 L104 42 L120 18 L136 42 L158 28 L154 56 Q120 63 86 56 Z" fill="#f7d683" stroke="#8f6015" stroke-width="2.3" stroke-linejoin="round"/>
            <circle cx="120" cy="18" r="4.5" fill="#fffbeb" stroke="#8f6015" stroke-width="1.4"/>
            <circle cx="120" cy="44" r="5.5" fill="#e11d48" stroke="#fffbeb" stroke-width="1.5"/>
            <circle cx="101" cy="47" r="3.4" fill="#38bdf8"/>
            <circle cx="139" cy="47" r="3.4" fill="#38bdf8"/>
          </g>
        `;
      case "straw_hat":
        return `
          <g transform="translate(0, 4)">
            <ellipse cx="120" cy="58" rx="78" ry="17" fill="#f0cb78" stroke="#9e6d24" stroke-width="2.3"/>
            <path d="M78 56 C80 26 98 18 120 18 C142 18 160 26 162 56 Q120 64 78 56 Z" fill="#f7da8e" stroke="#9e6d24" stroke-width="2.3"/>
            <path d="M78 49 Q120 58 162 49 L162 57 Q120 66 78 57 Z" fill="#e0564c"/>
            <!-- 兩朵小雛菊 -->
            <g transform="translate(148, 50)">
              <circle cx="0" cy="-5" r="4" fill="#ffffff"/><circle cx="5" cy="0" r="4" fill="#ffffff"/>
              <circle cx="0" cy="5" r="4" fill="#ffffff"/><circle cx="-5" cy="0" r="4" fill="#ffffff"/>
              <circle cx="0" cy="0" r="3" fill="#f59e0b"/>
            </g>
          </g>
        `;
      case "baseball_cap":
        return `
          <g transform="translate(0, 4)">
            <path d="M68 64 C68 30 90 18 120 18 C150 18 172 30 172 64 Q120 56 68 64 Z" fill="#2c63cf" stroke="#173575" stroke-width="2.3"/>
            <path d="M90 60 C92 32 106 20 120 20 C134 20 148 32 150 60 Q120 56 90 60 Z" fill="#f8fafc"/>
            <path d="M120 30 L122.5 36.5 L129 38.5 L122.5 40.5 L120 47 L117.5 40.5 L111 38.5 L117.5 36.5 Z" fill="#f59e0b"/>
            <path d="M66 61 Q124 49 188 66 Q156 77 68 66 Z" fill="#1e4eb5" stroke="#173575" stroke-width="2.2"/>
          </g>
        `;
      case "beanie":
        return `
          <g transform="translate(0, 2)">
            <circle cx="120" cy="14" r="11" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>
            <path d="M68 64 C68 30 90 18 120 18 C150 18 172 30 172 64 Z" fill="#f29b2e" stroke="#8c4a0d" stroke-width="2.3"/>
            <rect x="64" y="53" width="112" height="18" rx="9" fill="#d97706" stroke="#78350f" stroke-width="2.2"/>
            <path d="M80 55 L80 69 M100 55 L100 69 M120 55 L120 69 M140 55 L140 69 M160 55 L160 69" stroke="#f59e0b" stroke-width="2"/>
          </g>
        `;
      case "cat_ears":
        return `
          <g>
            <path d="M72 72 Q120 40 168 72" fill="none" stroke="#362452" stroke-width="5.5" stroke-linecap="round"/>
            <path d="M74 68 L68 28 L104 52 Z" fill="#362452" stroke="#1c112e" stroke-width="2.3" stroke-linejoin="round"/>
            <path d="M78 60 L75 38 L95 52 Z" fill="#f9a8d4"/>
            <path d="M166 68 L172 28 L136 52 Z" fill="#362452" stroke="#1c112e" stroke-width="2.3" stroke-linejoin="round"/>
            <path d="M162 60 L165 38 L145 52 Z" fill="#f9a8d4"/>
            <circle cx="158" cy="64" r="5" fill="#f5d38c" stroke="#855b18" stroke-width="1.4"/>
          </g>
        `;
      case "moon_clip":
        return `
          <g transform="translate(148, 54) rotate(16)">
            <path d="M15 0 A14 14 0 1 0 15 28 A10 10 0 1 1 15 0 Z" fill="#fde68a" stroke="#99681b" stroke-width="1.8"/>
            <path d="M24 11 L25.8 15 L30 16.5 L25.8 18 L24 22 L22.2 18 L18 16.5 L22.2 15 Z" fill="#fffbeb"/>
          </g>
        `;
      case "ribbon_bow":
        return `
          <g transform="translate(120, 52)">
            <path d="M0 0 C-20 -20 -46 -15 -40 5 C-35 18 -16 15 0 3 Z" fill="#d9204c" stroke="#6e1127" stroke-width="2.2"/>
            <path d="M0 0 C20 -20 46 -15 40 5 C35 18 16 15 0 3 Z" fill="#d9204c" stroke="#6e1127" stroke-width="2.2"/>
            <circle cx="0" cy="2" r="8" fill="#fb7185" stroke="#fde68a" stroke-width="2.2"/>
          </g>
        `;
      case "flower_crown":
        return `
          <g>
            <path d="M70 66 Q120 46 170 66" fill="none" stroke="#34a86e" stroke-width="5" stroke-linecap="round"/>
            <g transform="translate(92, 56)">
              <circle cx="0" cy="-5" r="5" fill="#fbcfe8"/><circle cx="5" cy="0" r="5" fill="#fbcfe8"/>
              <circle cx="0" cy="5" r="5" fill="#fbcfe8"/><circle cx="-5" cy="0" r="5" fill="#fbcfe8"/>
              <circle cx="0" cy="0" r="3.4" fill="#fde047"/>
            </g>
            <g transform="translate(120, 50)">
              <circle cx="0" cy="-6" r="5.5" fill="#fffbeb"/><circle cx="6" cy="0" r="5.5" fill="#fffbeb"/>
              <circle cx="0" cy="6" r="5.5" fill="#fffbeb"/><circle cx="-6" cy="0" r="5.5" fill="#fffbeb"/>
              <circle cx="0" cy="0" r="3.6" fill="#f59e0b"/>
            </g>
            <g transform="translate(148, 56)">
              <circle cx="0" cy="-5" r="5" fill="#ddd6fe"/><circle cx="5" cy="0" r="5" fill="#ddd6fe"/>
              <circle cx="0" cy="5" r="5" fill="#ddd6fe"/><circle cx="-5" cy="0" r="5" fill="#ddd6fe"/>
              <circle cx="0" cy="0" r="3.4" fill="#fde047"/>
            </g>
          </g>
        `;
      case "none":
      default:
        return "";
    }
  }

  function renderHeldProp(propId, skin) {
    if (!propId || propId === "none") return "";
    const L = skin.line;
    const handsClasped = `
      <circle cx="96" cy="216" r="9.5" fill="${skin.base}" stroke="${L}" stroke-width="2"/>
      <circle cx="144" cy="216" r="9.5" fill="${skin.base}" stroke="${L}" stroke-width="2"/>
    `;

    switch (propId) {
      case "gold_bell":
        return `
          <!-- NPC.png 經典金色貓掌大鈴鐺 -->
          <circle cx="120" cy="216" r="24" fill="#d9ac4a" stroke="#6e4b14" stroke-width="2.4"/>
          <ellipse cx="112" cy="206" rx="10" ry="7" fill="#fff3bd" opacity="0.55"/>
          <path d="M96 214 Q120 221 144 214" fill="none" stroke="#8c621c" stroke-width="3.2"/>
          <circle cx="120" cy="227" r="4.5" fill="#4f330d"/>
          <circle cx="112" cy="222" r="2.3" fill="#4f330d"/>
          <circle cx="128" cy="222" r="2.3" fill="#4f330d"/>
          <circle cx="120" cy="192" r="5" fill="none" stroke="#8c621c" stroke-width="2.6"/>
          ${handsClasped}
        `;
      case "whisk":
        return `
          <g transform="translate(120, 206) rotate(-24)">
            <ellipse cx="0" cy="-22" rx="14" ry="20" fill="none" stroke="#e5b84b" stroke-width="2.2"/>
            <ellipse cx="0" cy="-22" rx="7" ry="20" fill="none" stroke="#e5b84b" stroke-width="2"/>
            <line x1="0" y1="-42" x2="0" y2="-2" stroke="#c9932b" stroke-width="2"/>
            <rect x="-5" y="-2" width="10" height="28" rx="4" fill="#d9a441" stroke="#785113" stroke-width="1.8"/>
          </g>
          ${handsClasped}
        `;
      case "heart_card":
        return `
          <g transform="translate(120, 212) rotate(-6)">
            <rect x="-18" y="-25" width="36" height="50" rx="5" fill="#fffdf5" stroke="#e5bd67" stroke-width="2.4"/>
            <path d="M0 -6 C-5 -13 -13 -9 -10 -1 C-8 4 0 10 0 10 C0 10 8 4 10 -1 C13 -9 5 -13 0 -6 Z" fill="#e11d48"/>
            <text x="-13" y="-12" font-size="10" font-weight="700" fill="#e11d48">A</text>
          </g>
          ${handsClasped}
        `;
      case "star_lantern":
        return `
          <g transform="translate(120, 214)">
            <circle cx="0" cy="0" r="24" fill="#fef08a" opacity="0.32"/>
            <path d="M0 -24 L7 -7 L24 -4 L11 8 L15 24 L0 15 L-15 24 L-11 8 L-24 -4 L-7 -7 Z" fill="#fde047" stroke="#996515" stroke-width="2.2" stroke-linejoin="round"/>
            <circle cx="0" cy="0" r="6" fill="#fffef0"/>
          </g>
          ${handsClasped}
        `;
      case "palette":
        return `
          <g transform="translate(120, 214)">
            <ellipse cx="0" cy="2" rx="26" ry="18" fill="#d9a66c" stroke="#6e4822" stroke-width="2.2"/>
            <circle cx="-11" cy="-3" r="4" fill="#ef4444"/>
            <circle cx="-2" cy="-7" r="4" fill="#facc15"/>
            <circle cx="9" cy="-5" r="4" fill="#3b82f6"/>
            <circle cx="13" cy="5" r="4" fill="#10b981"/>
            <circle cx="-10" cy="7" r="3.8" fill="#8b5cf6"/>
          </g>
          ${handsClasped}
        `;
      case "compass":
        return `
          <g transform="translate(120, 214)">
            <circle cx="0" cy="-22" r="5" fill="none" stroke="#99681b" stroke-width="2.4"/>
            <circle cx="0" cy="0" r="21" fill="#e8c26b" stroke="#785013" stroke-width="2.3"/>
            <circle cx="0" cy="0" r="16" fill="#fffbeb" stroke="#b58632" stroke-width="1.4"/>
            <path d="M0 -12 L4 0 L0 12 L-4 0 Z" fill="#e11d48"/>
            <circle cx="0" cy="0" r="2.5" fill="#785013"/>
          </g>
          ${handsClasped}
        `;
      case "flower_basket":
        return `
          <g transform="translate(120, 216)">
            <path d="M-20 -6 Q0 -30 20 -6" fill="none" stroke="#9e6d36" stroke-width="3.2"/>
            <circle cx="-11" cy="-6" r="6" fill="#fda4af"/>
            <circle cx="0" cy="-9" r="6.5" fill="#fffbeb"/>
            <circle cx="11" cy="-6" r="6" fill="#fde047"/>
            <circle cx="0" cy="-9" r="2.8" fill="#f59e0b"/>
            <path d="M-22 -4 L22 -4 L16 20 Q0 24 -16 20 Z" fill="#d49e5c" stroke="#784f22" stroke-width="2.2"/>
            <path d="M-19 4 L19 4 M-17 12 L17 12" stroke="#9e6d36" stroke-width="1.8"/>
          </g>
          ${handsClasped}
        `;
      default:
        return "";
    }
  }

  // 僅顯示雙眼＋眉毛的純眼部示意圖（不含臉型與頭髮）
  function renderEyesPreviewSvg(faceId, gender = "girl", eyeColorId = "amber") {
    const uid = ++svgInstanceSeq;
    const eye = EYE_COLORS.find(e => e.id === eyeColorId) || EYE_COLORS[0];
    const fullFaceSvg = renderFace(faceId, gender, eye, uid);
    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="78 88 84 42" class="eyes-only-svg" aria-hidden="true">
        <defs>
          <linearGradient id="eyeGrad_${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="${eye.top}"/>
            <stop offset="52%" stop-color="${eye.mid}"/>
            <stop offset="100%" stop-color="${eye.glow}"/>
          </linearGradient>
        </defs>
        ${fullFaceSvg}
      </svg>
    `;
  }

  // 僅顯示髮型輪廓的純髮型示意圖（不含五官與身體）
  function renderHairPreviewSvg(hairId, hairColorId = "honeygold") {
    const uid = ++svgInstanceSeq;
    const hc = HAIR_COLORS.find(h => h.id === hairColorId) || HAIR_COLORS[0];
    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="28 24 184 196" class="part-only-svg" aria-hidden="true">
        <defs>
          <linearGradient id="hairGrad_${uid}" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stop-color="${hc.hi}"/>
            <stop offset="28%" stop-color="${hc.base}"/>
            <stop offset="72%" stop-color="${hc.mid}"/>
            <stop offset="100%" stop-color="${hc.dark}"/>
          </linearGradient>
        </defs>
        ${renderBackHair(hairId, hc, uid)}
        <!-- 淡色虛線頭型輪廓（無五官，只用來撐出瀏海位置） -->
        <path d="M68 104 C68 68 90 54 120 54 C150 54 172 68 172 104 C172 140 152 158 120 158 C88 158 68 140 68 104 Z" fill="#fffaf5" stroke="#e5d6cc" stroke-width="1.6" stroke-dasharray="4 3"/>
        ${renderFrontHair(hairId, hc, uid)}
      </svg>
    `;
  }

  // 僅顯示服裝＋配套帽子的純穿搭示意圖（不含人臉與頭髮）
  function renderOutfitPreviewSvg(outfitId, skinId = "porcelain") {
    const skin = SKINS.find(s => s.id === skinId) || SKINS[0];
    const outfitObj = OUTFITS.find(o => o.id === outfitId) || OUTFITS[0];
    const hatId = outfitObj.hat || "none";
    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="40 90 160 178" class="part-only-svg" aria-hidden="true">
        <g transform="translate(0, 88)">
          ${renderHatBack(hatId)}
        </g>
        ${renderOutfit(outfitId, skin, "none", true)}
        <g transform="translate(0, 88)">
          ${renderHatFront(hatId)}
        </g>
      </svg>
    `;
  }

  function renderAvatarHtml(rawConfig, options = {}) {
    const cfg = sanitizeConfig(rawConfig);
    const mode = options.mode === "portrait" ? "portrait" : "full";
    const isPortrait = mode === "portrait";
    const uid = ++svgInstanceSeq;

    const skin = SKINS.find(s => s.id === cfg.skin) || SKINS[0];
    const hc = HAIR_COLORS.find(h => h.id === cfg.hairColor) || HAIR_COLORS[0];
    const eye = EYE_COLORS.find(e => e.id === cfg.eyeColor) || EYE_COLORS[0];
    const room = getRoomMeta(cfg.room);

    const viewBox = isPortrait ? "24 8 192 192" : "0 0 240 272";
    const className = options.className ? ` class="${options.className}"` : "";

    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"${className} aria-hidden="true">
        <defs>
          <linearGradient id="bgGrad_${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="${room.skyTop}"/>
            <stop offset="60%" stop-color="${room.skyMid}"/>
            <stop offset="100%" stop-color="${room.skyBot}"/>
          </linearGradient>
          <radialGradient id="auraGrad_${uid}" cx="50%" cy="46%" r="54%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.42"/>
            <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="skinGrad_${uid}" cx="50%" cy="38%" r="60%">
            <stop offset="0%" stop-color="${skin.hi}"/>
            <stop offset="56%" stop-color="${skin.base}"/>
            <stop offset="100%" stop-color="${skin.mid}"/>
          </radialGradient>
          <radialGradient id="blushGrad_${uid}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${skin.blush}" stop-opacity="0.95"/>
            <stop offset="100%" stop-color="${skin.blush}" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="hairGrad_${uid}" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stop-color="${hc.hi}"/>
            <stop offset="28%" stop-color="${hc.base}"/>
            <stop offset="72%" stop-color="${hc.mid}"/>
            <stop offset="100%" stop-color="${hc.dark}"/>
          </linearGradient>
          <linearGradient id="eyeGrad_${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="${eye.top}"/>
            <stop offset="52%" stop-color="${eye.mid}"/>
            <stop offset="100%" stop-color="${eye.glow}"/>
          </linearGradient>
        </defs>
        ${renderBackdrop(room, uid, isPortrait)}
        ${renderHatBack(cfg.hat)}
        ${renderBackHair(cfg.hair, hc, uid)}
        ${renderOutfit(cfg.outfit, skin, "none")}
        ${renderHead(skin, cfg.gender, uid)}
        ${renderFace(cfg.face, cfg.gender, eye, uid)}
        ${renderFrontHair(cfg.hair, hc, uid)}
        ${renderHatFront(cfg.hat)}
      </svg>
    `;
  }

  return {
    GENDERS,
    SKINS,
    EYE_COLORS,
    HAIR_COLORS,
    HAIRSTYLES,
    FACES,
    OUTFITS,
    HATS,
    ROOMS,
    DEFAULT_CONFIG,
    sanitizeConfig,
    loadSavedConfig,
    saveConfig,
    getRoomMeta,
    getAiPreset,
    applyGenderSwitch,
    randomConfig,
    renderEyesPreviewSvg,
    renderHairPreviewSvg,
    renderOutfitPreviewSvg,
    renderAvatarHtml,
    renderSvg: renderAvatarHtml
  };
})();
