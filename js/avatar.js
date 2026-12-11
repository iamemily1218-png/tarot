/* ============================================================
 * 傷心小棧・紙娃娃造型引擎（SVG 分層繪製＋男女造型＋多款帽子）
 * 支援男女角色、10 髮型、6 髮色、5 表情、10 服裝、14 頭飾帽子、4 室外場景
 * ============================================================ */
const HeartsAvatar = (() => {
  const STORAGE_KEY = "hearts_player_avatar_v1";
  let svgInstanceSeq = 0;

  const GENDERS = [
    { id: "girl", label: "女生" },
    { id: "boy",  label: "男生" }
  ];

  const SKINS = [
    { id: "porcelain", label: "白皙", base: "#fff0e6", shadow: "#f0cfc0", blush: "#ff9eb2" },
    { id: "peach",     label: "柔粉", base: "#ffe2d4", shadow: "#e8beac", blush: "#ff8fa8" },
    { id: "honey",     label: "暖蜜", base: "#f3c7a2", shadow: "#d69f76", blush: "#f08a7e" },
    { id: "moonmist",  label: "星霧", base: "#f5ecfa", shadow: "#d9c8e8", blush: "#e89cd2" }
  ];

  const HAIR_COLORS = [
    { id: "midnight",  label: "夜空紫", base: "#312457", dark: "#1d1438", hi: "#6b54a8" },
    { id: "champagne", label: "香檳金", base: "#e2bf7a", dark: "#b68c44", hi: "#fff0c4" },
    { id: "sakura",    label: "櫻花粉", base: "#eb9eb6", dark: "#c16c8a", hi: "#ffd8e6" },
    { id: "silver",    label: "銀月白", base: "#d6dff0", dark: "#9ba9c6", hi: "#ffffff" },
    { id: "chestnut",  label: "栗子棕", base: "#7a4e3b", dark: "#4f2f21", hi: "#b37c62" },
    { id: "starblue",  label: "星海藍", base: "#3f6ea6", dark: "#23436e", hi: "#82b4ec" }
  ];

  const HAIRSTYLES = [
    { id: "star_waves",  label: "星光長捲", group: "girl" },
    { id: "twin_tails",  label: "俏皮雙馬尾", group: "girl" },
    { id: "short_bob",   label: "俐落短鮑伯", group: "girl" },
    { id: "half_up",     label: "優雅半盤髮", group: "girl" },
    { id: "wavy_part",   label: "微捲中分", group: "all" },
    { id: "elf_braid",   label: "精靈側辮", group: "girl" },
    { id: "short_spiky", label: "陽光短碎髮", group: "boy" },
    { id: "side_part",   label: "紳士旁分", group: "boy" },
    { id: "boy_curly",   label: "蓬鬆微捲短", group: "boy" },
    { id: "wolf_cut",    label: "率性狼尾", group: "boy" }
  ];

  const FACES = [
    { id: "wink",   label: "甜笑眨眼" },
    { id: "gentle", label: "溫柔微笑" },
    { id: "starry", label: "閃亮星星眼" },
    { id: "cool",   label: "酷酷自信" },
    { id: "pout",   label: "呆萌嘟嘴" }
  ];

  const OUTFITS = [
    { id: "star_cloak",    label: "星空占卜斗篷", group: "all" },
    { id: "royal_hearts",  label: "皇家紅心禮服", group: "girl" },
    { id: "moon_sailor",   label: "月光水手服", group: "girl" },
    { id: "forest_elf",    label: "森林精靈洋裝", group: "girl" },
    { id: "cream_knit",    label: "奶油針織毛衣", group: "girl" },
    { id: "chef_uniform",  label: "主廚雙排制服", group: "all" },
    { id: "casual_hoodie", label: "晴空連帽衛衣", group: "boy" },
    { id: "preppy_vest",   label: "學院針織背心", group: "boy" },
    { id: "prince_coat",   label: "星辰王子披風", group: "boy" },
    { id: "spade_suit",    label: "暗夜黑桃西裝", group: "boy" }
  ];

  const HATS = [
    { id: "none",         label: "無頭飾" },
    { id: "chef_hat",     label: "主廚高帽" },
    { id: "baseball_cap", label: "潮流棒球帽" },
    { id: "beret",        label: "法式貝雷帽" },
    { id: "straw_hat",    label: "夏日草帽" },
    { id: "beanie",       label: "毛球針織帽" },
    { id: "top_hat",      label: "魔術高禮帽" },
    { id: "pirate_hat",   label: "海盜船長帽" },
    { id: "witch_hat",    label: "女巫星帽" },
    { id: "gold_crown",   label: "金色皇冠" },
    { id: "moon_clip",    label: "月亮髮夾" },
    { id: "cat_ears",     label: "貓耳髮箍" },
    { id: "ribbon_bow",   label: "蝴蝶結絲帶" },
    { id: "flower_crown", label: "精靈花環" }
  ];

  const ROOMS = [
    {
      id: "starry_attic",
      label: "晴空花田",
      auraColor: "#fff4b8",
      auraBg: "#a7dcfa",
      ringColor: "#7dd3fc",
      accent: "#ffffff"
    },
    {
      id: "moon_conservatory",
      label: "森林草地",
      auraColor: "#fef9c3",
      auraBg: "#9ce6c7",
      ringColor: "#34d399",
      accent: "#ffffff"
    },
    {
      id: "warm_study",
      label: "夕陽海邊",
      auraColor: "#fef08a",
      auraBg: "#ffc48c",
      ringColor: "#fbbf24",
      accent: "#fffbeb"
    },
    {
      id: "sakura_garden",
      label: "櫻花公園",
      auraColor: "#ffffff",
      auraBg: "#f9c6df",
      ringColor: "#f472b6",
      accent: "#fff1f2"
    }
  ];

  const DEFAULT_CONFIG = {
    gender: "girl",
    skin: "porcelain",
    hair: "star_waves",
    hairColor: "midnight",
    face: "wink",
    outfit: "star_cloak",
    hat: "beret",
    room: "starry_attic"
  };

  // 四個電腦預設造型（男女皆有、多款帽子）
  const AI_PRESETS = [
    { gender: "girl", skin: "porcelain", hair: "star_waves",  hairColor: "champagne", face: "starry", outfit: "star_cloak",    hat: "straw_hat",    room: "starry_attic" },
    { gender: "girl", skin: "peach",     hair: "short_bob",   hairColor: "sakura",    face: "gentle", outfit: "cream_knit",    hat: "flower_crown", room: "sakura_garden" },
    { gender: "boy",  skin: "porcelain", hair: "boy_curly",   hairColor: "chestnut",  face: "gentle", outfit: "chef_uniform",  hat: "chef_hat",     room: "moon_conservatory" },
    { gender: "boy",  skin: "porcelain", hair: "side_part",   hairColor: "midnight",  face: "cool",   outfit: "spade_suit",    hat: "top_hat",      room: "warm_study" }
  ];

  function pickValid(list, val, fallback) {
    return list.some(x => x.id === val) ? val : fallback;
  }

  function sanitizeConfig(raw) {
    const src = (raw && typeof raw === "object") ? raw : {};
    return {
      gender:    pickValid(GENDERS, src.gender, DEFAULT_CONFIG.gender),
      skin:      pickValid(SKINS, src.skin, DEFAULT_CONFIG.skin),
      hair:      pickValid(HAIRSTYLES, src.hair, DEFAULT_CONFIG.hair),
      hairColor: pickValid(HAIR_COLORS, src.hairColor, DEFAULT_CONFIG.hairColor),
      face:      pickValid(FACES, src.face, DEFAULT_CONFIG.face),
      outfit:    pickValid(OUTFITS, src.outfit, DEFAULT_CONFIG.outfit),
      hat:       pickValid(HATS, src.hat, DEFAULT_CONFIG.hat),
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

  function getAiPreset(seatIdx) {
    const idx = ((seatIdx % AI_PRESETS.length) + AI_PRESETS.length) % AI_PRESETS.length;
    return { ...AI_PRESETS[idx] };
  }

  function applyGenderSwitch(currentCfg, targetGender) {
    const next = { ...sanitizeConfig(currentCfg), gender: targetGender === "boy" ? "boy" : "girl" };
    const curHair = HAIRSTYLES.find(h => h.id === next.hair);
    const curOutfit = OUTFITS.find(o => o.id === next.outfit);

    if (next.gender === "boy") {
      if (curHair && curHair.group === "girl") next.hair = "short_spiky";
      if (curOutfit && curOutfit.group === "girl") next.outfit = "casual_hoodie";
      if (next.hat === "ribbon_bow" || next.hat === "flower_crown" || next.hat === "moon_clip") {
        next.hat = "baseball_cap";
      }
    } else {
      if (curHair && curHair.group === "boy") next.hair = "star_waves";
      if (curOutfit && curOutfit.group === "boy") next.outfit = "star_cloak";
    }
    return next;
  }

  function randomConfig(preferredGender = null) {
    const pick = arr => arr[Math.floor(Math.random() * arr.length)].id;
    const gender = preferredGender === "boy" || preferredGender === "girl"
      ? preferredGender
      : pick(GENDERS);
    const hairPool = HAIRSTYLES.filter(h => h.group === "all" || h.group === gender);
    const outfitPool = OUTFITS.filter(o => o.group === "all" || o.group === gender);
    return {
      gender,
      skin: pick(SKINS),
      hair: pick(hairPool),
      hairColor: pick(HAIR_COLORS),
      face: pick(FACES),
      outfit: pick(outfitPool),
      hat: pick(HATS),
      room: pick(ROOMS)
    };
  }

  function renderAura(room, uid, isPortrait) {
    const c = room.auraColor;
    const bg = room.auraBg;
    if (isPortrait) {
      return `
        <rect x="0" y="0" width="220" height="260" fill="${bg}"/>
        <circle cx="110" cy="96" r="84" fill="url(#auraGrad_${uid})"/>
        <circle cx="48" cy="48" r="2.2" fill="${room.accent}" opacity="0.85"/>
        <circle cx="174" cy="44" r="2.6" fill="${room.accent}" opacity="0.9"/>
        <circle cx="168" cy="144" r="2" fill="${c}" opacity="0.75"/>
        <path d="M52 132 L54 137 L59 139 L54 141 L52 146 L50 141 L45 139 L50 137 Z" fill="${room.accent}" opacity="0.8"/>
      `;
    }
    return `
      <ellipse cx="110" cy="134" rx="88" ry="96" fill="url(#auraGrad_${uid})"/>
      <ellipse cx="110" cy="242" rx="48" ry="9" fill="#183024" opacity="0.22"/>
      <path d="M36 74 L38.5 80.5 L45 83 L38.5 85.5 L36 92 L33.5 85.5 L27 83 L33.5 80.5 Z" fill="${room.accent}" opacity="0.85"/>
      <path d="M184 58 L186 63 L191 65 L186 67 L184 72 L182 67 L177 65 L182 63 Z" fill="${c}" opacity="0.85"/>
      <circle cx="46" cy="156" r="2.4" fill="${room.accent}" opacity="0.75"/>
      <circle cx="176" cy="148" r="2.2" fill="${c}" opacity="0.75"/>
    `;
  }

  function renderBackHair(hairId, hc, uid) {
    const fill = `url(#hairGrad_${uid})`;
    switch (hairId) {
      case "star_waves":
        return `
          <path d="M58 92 C44 128 42 178 54 206 C64 214 78 206 86 196 L134 196 C142 206 156 214 166 206 C178 178 176 128 162 92 C158 54 136 42 110 42 C84 42 62 54 58 92 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="2"/>
          <path d="M56 154 C48 166 50 184 60 194" fill="none" stroke="${hc.hi}" stroke-width="2.5" stroke-linecap="round" opacity="0.45"/>
          <path d="M164 154 C172 166 170 184 160 194" fill="none" stroke="${hc.hi}" stroke-width="2.5" stroke-linecap="round" opacity="0.45"/>
        `;
      case "twin_tails":
        return `
          <path d="M64 74 C36 74 22 108 28 156 C32 174 44 184 54 176 C50 156 54 124 68 96 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="2"/>
          <circle cx="62" cy="78" r="7" fill="#f5c969" stroke="#b98324" stroke-width="1.6"/>
          <path d="M156 74 C184 74 198 108 192 156 C188 174 176 184 166 176 C170 156 166 124 152 96 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="2"/>
          <circle cx="158" cy="78" r="7" fill="#f5c969" stroke="#b98324" stroke-width="1.6"/>
          <ellipse cx="110" cy="94" rx="52" ry="50" fill="${fill}" stroke="${hc.dark}" stroke-width="2"/>
        `;
      case "short_bob":
        return `
          <path d="M56 96 C52 126 60 150 76 154 L144 154 C160 150 168 126 164 96 C160 56 138 42 110 42 C82 42 60 56 56 96 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="2"/>
        `;
      case "half_up":
        return `
          <circle cx="110" cy="36" r="20" fill="${fill}" stroke="${hc.dark}" stroke-width="2"/>
          <path d="M96 44 Q110 52 124 44" fill="none" stroke="#f5c969" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M60 94 C52 132 52 174 64 198 L156 198 C168 174 168 132 160 94 C156 56 136 44 110 44 C84 44 64 56 60 94 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="2"/>
        `;
      case "wavy_part":
        return `
          <path d="M56 94 C48 124 52 158 64 174 C76 180 86 172 90 166 L130 166 C134 172 144 180 156 174 C168 158 172 124 164 94 C160 54 138 42 110 42 C82 42 60 54 56 94 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="2"/>
        `;
      case "elf_braid":
        return `
          <ellipse cx="110" cy="96" rx="53" ry="51" fill="${fill}" stroke="${hc.dark}" stroke-width="2"/>
          <g fill="${fill}" stroke="${hc.dark}" stroke-width="1.8">
            <ellipse cx="152" cy="140" rx="12" ry="10" transform="rotate(-14 152 140)"/>
            <ellipse cx="155" cy="157" rx="11.5" ry="9.5" transform="rotate(14 155 157)"/>
            <ellipse cx="153" cy="174" rx="10.5" ry="9" transform="rotate(-12 153 174)"/>
            <ellipse cx="155" cy="190" rx="9" ry="8" transform="rotate(10 155 190)"/>
            <path d="M150 198 C154 206 162 212 156 220 C148 214 146 206 150 198 Z"/>
          </g>
          <circle cx="153" cy="196" r="4" fill="#f5d38c"/>
        `;
      case "short_spiky":
        return `
          <path d="M56 92 L50 74 L62 66 L58 50 L76 48 L86 34 L104 42 L116 32 L130 42 L148 38 L150 54 L166 60 L160 76 L166 92 C160 116 144 128 110 128 C76 128 60 116 56 92 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="2" stroke-linejoin="round"/>
        `;
      case "side_part":
        return `
          <path d="M58 92 C56 58 78 40 110 40 C142 40 164 58 162 92 C160 114 146 124 110 124 C74 124 60 114 58 92 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="2"/>
        `;
      case "boy_curly":
        return `
          <g fill="${fill}" stroke="${hc.dark}" stroke-width="2">
            <circle cx="72" cy="64" r="20"/>
            <circle cx="96" cy="50" r="22"/>
            <circle cx="126" cy="52" r="22"/>
            <circle cx="148" cy="66" r="20"/>
            <circle cx="62" cy="88" r="16"/>
            <circle cx="158" cy="88" r="16"/>
            <ellipse cx="110" cy="90" rx="50" ry="42" stroke="none"/>
          </g>
        `;
      case "wolf_cut":
        return `
          <path d="M56 92 C52 118 50 144 62 158 L74 146 L82 160 L138 160 L146 146 L158 158 C170 144 168 118 164 92 C160 54 138 40 110 40 C82 40 60 54 56 92 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="2" stroke-linejoin="round"/>
        `;
      default:
        return `<ellipse cx="110" cy="96" rx="53" ry="50" fill="${fill}"/>`;
    }
  }

  function renderOutfit(outfitId, skin) {
    const neck = `
      <rect x="100" y="133" width="20" height="22" rx="9" fill="${skin.base}"/>
      <path d="M100 139 Q110 146 120 139 L120 146 Q110 152 100 146 Z" fill="${skin.shadow}" opacity="0.65"/>
    `;
    const skirtLegs = `
      <rect x="92" y="214" width="12" height="22" rx="6" fill="${skin.base}"/>
      <rect x="116" y="214" width="12" height="22" rx="6" fill="${skin.base}"/>
      <ellipse cx="97" cy="237" rx="11" ry="6.5" fill="#2b1e3f"/>
      <ellipse cx="123" cy="237" rx="11" ry="6.5" fill="#2b1e3f"/>
      <ellipse cx="97" cy="235.5" rx="5" ry="2.2" fill="#d8b467" opacity="0.6"/>
      <ellipse cx="123" cy="235.5" rx="5" ry="2.2" fill="#d8b467" opacity="0.6"/>
    `;
    const pantsLegs = (pantColor, pantStroke, shoeColor = "#251c33") => `
      <rect x="86" y="198" width="20" height="36" rx="7" fill="${pantColor}" stroke="${pantStroke}" stroke-width="1.6"/>
      <rect x="114" y="198" width="20" height="36" rx="7" fill="${pantColor}" stroke="${pantStroke}" stroke-width="1.6"/>
      <ellipse cx="96" cy="237" rx="12" ry="6.5" fill="${shoeColor}"/>
      <ellipse cx="124" cy="237" rx="12" ry="6.5" fill="${shoeColor}"/>
    `;
    const hands = `
      <circle cx="71" cy="194" r="7.5" fill="${skin.base}" stroke="${skin.shadow}" stroke-width="1"/>
      <circle cx="149" cy="194" r="7.5" fill="${skin.base}" stroke="${skin.shadow}" stroke-width="1"/>
    `;

    switch (outfitId) {
      case "star_cloak":
        return neck + skirtLegs + `
          <path d="M84 150 L136 150 L146 222 Q110 229 74 222 Z" fill="#f7f1e3" stroke="#d9ccb4" stroke-width="1.5"/>
          <path d="M82 148 Q110 158 138 148 L158 214 Q134 224 114 212 L110 168 L106 212 Q86 224 62 214 Z" fill="#241a4a" stroke="#d8b467" stroke-width="2"/>
          <circle cx="80" cy="198" r="2.2" fill="#f5e2b0"/>
          <circle cx="140" cy="196" r="2.2" fill="#f5e2b0"/>
          <path d="M138 176 L139.5 180 L143.5 181.5 L139.5 183 L138 187 L136.5 183 L132.5 181.5 L136.5 180 Z" fill="#fde68a"/>
          <path d="M96 151 Q110 162 124 151" fill="none" stroke="#f5d38c" stroke-width="2.5"/>
          <circle cx="110" cy="158" r="6" fill="#ecc56d" stroke="#8f6318" stroke-width="1.4"/>
          <circle cx="110" cy="158" r="2.2" fill="#fffbeb"/>
        ` + hands;

      case "royal_hearts":
        return neck + skirtLegs + `
          <ellipse cx="77" cy="164" rx="14" ry="15" fill="#be123c" stroke="#881337" stroke-width="1.6"/>
          <ellipse cx="143" cy="164" rx="14" ry="15" fill="#be123c" stroke="#881337" stroke-width="1.6"/>
          <path d="M84 150 L136 150 L156 222 Q110 232 64 222 Z" fill="#e11d48" stroke="#881337" stroke-width="2"/>
          <path d="M98 152 L122 152 L130 224 Q110 228 90 224 Z" fill="#fff5f7"/>
          <path d="M70 218 Q110 227 150 218" fill="none" stroke="#f5d38c" stroke-width="2.6"/>
          <path d="M110 170 C106 164 98 166 101 173 C103 177 110 181 110 181 C110 181 117 177 119 173 C122 166 114 164 110 170 Z" fill="#e11d48" stroke="#f5d38c" stroke-width="1.3"/>
          <path d="M88 150 Q110 160 132 150" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/>
        ` + hands;

      case "moon_sailor":
        return neck + skirtLegs + `
          <path d="M82 152 L65 190 L79 194 L90 168 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
          <path d="M138 152 L155 190 L141 194 L130 168 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
          <path d="M84 150 L136 150 L138 192 L82 192 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
          <path d="M82 190 L138 190 L152 222 Q110 229 68 222 Z" fill="#2e3b7e" stroke="#1e2758" stroke-width="1.8"/>
          <path d="M74 217 Q110 224 146 217" fill="none" stroke="#f5d38c" stroke-width="2"/>
          <path d="M82 149 L110 174 L138 149 L144 166 L110 182 L76 166 Z" fill="#2e3b7e" stroke="#1e2758" stroke-width="1.5"/>
          <path d="M82 162 L110 177 L138 162" fill="none" stroke="#f5e2b0" stroke-width="1.8"/>
          <path d="M110 174 L98 169 L101 180 Z M110 174 L122 169 L119 180 Z" fill="#f43f5e"/>
          <circle cx="110" cy="174" r="4" fill="#fde68a"/>
        ` + hands;

      case "forest_elf":
        return neck + skirtLegs + `
          <ellipse cx="78" cy="166" rx="13" ry="15" fill="#ecfdf5" stroke="#a7f3d0" stroke-width="1.5"/>
          <ellipse cx="142" cy="166" rx="13" ry="15" fill="#ecfdf5" stroke="#a7f3d0" stroke-width="1.5"/>
          <path d="M84 150 L136 150 L154 222 Q110 232 66 222 Z" fill="#10b981" stroke="#065f46" stroke-width="1.8"/>
          <path d="M74 198 Q92 210 110 198 Q128 210 146 198 L152 220 Q110 230 68 220 Z" fill="#059669"/>
          <path d="M92 150 Q110 166 128 150 Z" fill="#ecfdf5"/>
          <rect x="82" y="182" width="56" height="8" rx="4" fill="#f5d38c" stroke="#b48126" stroke-width="1.2"/>
          <circle cx="110" cy="186" r="4.5" fill="#fffbeb" stroke="#b48126" stroke-width="1.2"/>
        ` + hands;

      case "chef_uniform":
        return neck + pantsLegs("#27272a", "#18181b", "#18181b") + `
          <!-- 主廚白袖 -->
          <path d="M82 150 L64 190 L79 195 L91 168 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.6"/>
          <path d="M138 150 L156 190 L141 195 L129 168 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.6"/>
          <!-- 主廚雙排扣白袍 -->
          <path d="M82 149 L138 149 L142 208 L78 208 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.8"/>
          <path d="M116 150 L116 207" stroke="#e2e8f0" stroke-width="2"/>
          <!-- 紅色主廚領巾 -->
          <path d="M92 148 Q110 162 128 148 L122 162 Q110 168 98 162 Z" fill="#e11d48" stroke="#9f1239" stroke-width="1.4"/>
          <path d="M112 161 L122 174 L110 171 Z" fill="#be123c"/>
          <!-- 雙排扣 -->
          <circle cx="101" cy="174" r="2.6" fill="#334155"/>
          <circle cx="119" cy="174" r="2.6" fill="#334155"/>
          <circle cx="101" cy="186" r="2.6" fill="#334155"/>
          <circle cx="119" cy="186" r="2.6" fill="#334155"/>
          <circle cx="101" cy="198" r="2.6" fill="#334155"/>
          <circle cx="119" cy="198" r="2.6" fill="#334155"/>
        ` + hands;

      case "casual_hoodie":
        return neck + pantsLegs("#3b5b8c", "#243b5e", "#f8fafc") + `
          <!-- 連帽袖 -->
          <path d="M82 150 L63 190 L78 195 L91 168 Z" fill="#60a5fa" stroke="#2563eb" stroke-width="1.6"/>
          <path d="M138 150 L157 190 L142 195 L129 168 Z" fill="#60a5fa" stroke="#2563eb" stroke-width="1.6"/>
          <!-- 帽T本體 -->
          <path d="M81 149 L139 149 L143 206 Q110 212 77 206 Z" fill="#60a5fa" stroke="#2563eb" stroke-width="1.8"/>
          <!-- 帽子領口與抽繩 -->
          <path d="M89 148 Q110 164 131 148" fill="none" stroke="#dbeafe" stroke-width="6" stroke-linecap="round"/>
          <path d="M103 158 L101 178 M117 158 L119 178" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>
          <!-- 口袋與星星印記 -->
          <path d="M92 186 L128 186 L132 204 L88 204 Z" fill="#3b82f6" stroke="#2563eb" stroke-width="1.4"/>
          <path d="M110 165 L111.8 169.5 L116.5 171 L111.8 172.5 L110 177 L108.2 172.5 L103.5 171 L108.2 169.5 Z" fill="#fef08a"/>
        ` + hands;

      case "preppy_vest":
        return neck + pantsLegs("#5c4438", "#3d2b22", "#3d2b22") + `
          <!-- 白襯衫袖 -->
          <path d="M82 150 L64 190 L79 195 L91 168 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
          <path d="M138 150 L156 190 L141 195 L129 168 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
          <!-- 襯衫底層 -->
          <path d="M82 149 L138 149 L140 206 L80 206 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
          <!-- 學院針織背心 -->
          <path d="M85 150 L96 150 L110 174 L124 150 L135 150 L138 202 L82 202 Z" fill="#1e3a5f" stroke="#132742" stroke-width="1.6"/>
          <path d="M96 150 L110 174 L124 150" fill="none" stroke="#f5d38c" stroke-width="2.2"/>
          <!-- 紅格領結 -->
          <path d="M110 156 L101 151 L103 161 Z M110 156 L119 151 L117 161 Z" fill="#dc2626"/>
          <circle cx="110" cy="156" r="2.8" fill="#fef08a"/>
        ` + hands;

      case "prince_coat":
        return neck + pantsLegs("#f8fafc", "#cbd5e1", "#2c1d52") + `
          <!-- 王子披風 -->
          <path d="M78 150 L58 214 Q110 222 162 214 L142 150 Z" fill="#7c2d4a" stroke="#f5d38c" stroke-width="1.6"/>
          <!-- 騎士袖 -->
          <path d="M82 150 L65 190 L79 195 L90 168 Z" fill="#253573" stroke="#17224d" stroke-width="1.6"/>
          <path d="M138 150 L155 190 L141 195 L130 168 Z" fill="#253573" stroke="#17224d" stroke-width="1.6"/>
          <!-- 皇家禮服上衣 -->
          <path d="M84 149 L136 149 L140 205 L80 205 Z" fill="#253573" stroke="#17224d" stroke-width="1.8"/>
          <!-- 金肩章與金飾排扣 -->
          <ellipse cx="83" cy="153" rx="10" ry="5" fill="#f5d38c" stroke="#b48126" stroke-width="1.2"/>
          <ellipse cx="137" cy="153" rx="10" ry="5" fill="#f5d38c" stroke="#b48126" stroke-width="1.2"/>
          <path d="M98 166 L122 166 M98 178 L122 178 M98 190 L122 190" stroke="#f5d38c" stroke-width="2.4" stroke-linecap="round"/>
          <rect x="81" y="196" width="58" height="7" rx="3" fill="#e5bd67"/>
        ` + hands;

      case "spade_suit":
        return neck + pantsLegs("#1e2236", "#0f1220", "#0f1220") + `
          <path d="M82 150 L64 190 L78 195 L90 168 Z" fill="#1e2236" stroke="#0f1220" stroke-width="1.6"/>
          <path d="M138 150 L156 190 L142 195 L130 168 Z" fill="#1e2236" stroke="#0f1220" stroke-width="1.6"/>
          <path d="M82 149 L138 149 L142 206 L78 206 Z" fill="#1e2236" stroke="#0f1220" stroke-width="1.8"/>
          <path d="M96 149 L110 182 L124 149 Z" fill="#ffffff"/>
          <path d="M107 154 L113 154 L115 182 L110 189 L105 182 Z" fill="#7c3aed"/>
          <circle cx="110" cy="156" r="3.5" fill="#f5d38c"/>
          <path d="M92 149 L106 180 L94 172 Z" fill="#313856"/>
          <path d="M128 149 L114 180 L126 172 Z" fill="#313856"/>
          <circle cx="101" cy="194" r="2.5" fill="#e5bd67"/>
          <circle cx="119" cy="194" r="2.5" fill="#e5bd67"/>
        ` + hands;

      case "cream_knit":
      default:
        return neck + skirtLegs + `
          <path d="M82 152 L64 190 L79 196 L92 168 Z" fill="#f6e7d2" stroke="#d9c2a3" stroke-width="1.6"/>
          <path d="M138 152 L156 190 L141 196 L128 168 Z" fill="#f6e7d2" stroke="#d9c2a3" stroke-width="1.6"/>
          <path d="M82 194 L138 194 L150 222 Q110 229 70 222 Z" fill="#7c4d3a" stroke="#573224" stroke-width="1.6"/>
          <path d="M82 149 L138 149 L142 198 Q110 203 78 198 Z" fill="#fdf3e3" stroke="#d9c2a3" stroke-width="1.8"/>
          <path d="M94 156 L94 194 M110 160 L110 196 M126 156 L126 194" stroke="#e8d3b5" stroke-width="1.8" stroke-dasharray="4 4"/>
          <path d="M96 148 Q110 158 124 148" fill="none" stroke="#e5c8a3" stroke-width="5" stroke-linecap="round"/>
          <path d="M124 166 C122 163 118 164 119.5 167.5 C120.5 169.5 124 171.5 124 171.5 C124 171.5 127.5 169.5 128.5 167.5 C130 164 126 163 124 166 Z" fill="#fb7185"/>
        ` + hands;
    }
  }

  function renderHead(skin, gender) {
    const blushOpacity = gender === "boy" ? "0.24" : "0.4";
    return `
      <ellipse cx="64" cy="100" rx="8" ry="10.5" fill="${skin.base}" stroke="${skin.shadow}" stroke-width="1.5"/>
      <ellipse cx="156" cy="100" rx="8" ry="10.5" fill="${skin.base}" stroke="${skin.shadow}" stroke-width="1.5"/>
      <path d="M64 90 C64 58 84 46 110 46 C136 46 156 58 156 90 C156 122 136 141 110 141 C84 141 64 122 64 90 Z" fill="${skin.base}" stroke="${skin.shadow}" stroke-width="1.6"/>
      <ellipse cx="82" cy="112" rx="10" ry="5.5" fill="${skin.blush}" opacity="${blushOpacity}"/>
      <ellipse cx="138" cy="112" rx="10" ry="5.5" fill="${skin.blush}" opacity="${blushOpacity}"/>
    `;
  }

  function renderFace(faceId, gender) {
    const isBoy = gender === "boy";
    const browW = isBoy ? "2.9" : "2.1";
    const lashesL = isBoy ? "" : `<path d="M82 93 L78.5 90.5 M84 91 L81.5 88" stroke="#23193b" stroke-width="1.7" stroke-linecap="round"/>`;
    const lashesR = isBoy ? "" : `<path d="M138 93 L141.5 90.5 M136 91 L138.5 88" stroke="#23193b" stroke-width="1.7" stroke-linecap="round"/>`;

    const eyeRy = isBoy ? "8.2" : "9.2";
    const leftEyeFull = `
      ${lashesL}
      <ellipse cx="90" cy="99" rx="7.4" ry="${eyeRy}" fill="#23193b"/>
      <ellipse cx="90" cy="101.8" rx="5.0" ry="5.0" fill="${isBoy ? "#38568a" : "#4c3880"}" opacity="0.72"/>
      <circle cx="87.5" cy="95.4" r="2.8" fill="#ffffff"/>
      <circle cx="93" cy="102.6" r="1.3" fill="#ffffff" opacity="0.85"/>
    `;
    const rightEyeFull = `
      ${lashesR}
      <ellipse cx="130" cy="99" rx="7.4" ry="${eyeRy}" fill="#23193b"/>
      <ellipse cx="130" cy="101.8" rx="5.0" ry="5.0" fill="${isBoy ? "#38568a" : "#4c3880"}" opacity="0.72"/>
      <circle cx="127.5" cy="95.4" r="2.8" fill="#ffffff"/>
      <circle cx="133" cy="102.6" r="1.3" fill="#ffffff" opacity="0.85"/>
    `;

    switch (faceId) {
      case "wink":
        return `
          <path d="M81 84 Q90 80 98 84" fill="none" stroke="#3d2d50" stroke-width="${browW}" stroke-linecap="round"/>
          <path d="M122 85 Q130 81 139 85" fill="none" stroke="#3d2d50" stroke-width="${browW}" stroke-linecap="round"/>
          ${leftEyeFull}
          <path d="M122 100 Q130 92 138 100" fill="none" stroke="#23193b" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M102 117 Q110 125 118 117" fill="none" stroke="#9f485e" stroke-width="2.6" stroke-linecap="round"/>
        `;
      case "starry":
        return `
          <path d="M81 83 Q90 79 98 83" fill="none" stroke="#3d2d50" stroke-width="${browW}" stroke-linecap="round"/>
          <path d="M122 83 Q130 79 139 83" fill="none" stroke="#3d2d50" stroke-width="${browW}" stroke-linecap="round"/>
          ${lashesL}${lashesR}
          <ellipse cx="90" cy="99" rx="8.0" ry="9.4" fill="#23193b"/>
          <ellipse cx="130" cy="99" rx="8.0" ry="9.4" fill="#23193b"/>
          <path d="M90 92 L91.8 97.2 L97 99 L91.8 100.8 L90 106 L88.2 100.8 L83 99 L88.2 97.2 Z" fill="#fde68a"/>
          <path d="M130 92 L131.8 97.2 L137 99 L131.8 100.8 L130 106 L128.2 100.8 L123 99 L128.2 97.2 Z" fill="#fde68a"/>
          <circle cx="86.5" cy="94.5" r="1.8" fill="#ffffff"/>
          <circle cx="126.5" cy="94.5" r="1.8" fill="#ffffff"/>
          <path d="M102 116 Q110 127 118 116 Z" fill="#e86f88" stroke="#9f485e" stroke-width="1.6" stroke-linejoin="round"/>
        `;
      case "cool":
        return `
          <path d="M80 85 L99 88" fill="none" stroke="#362549" stroke-width="${isBoy ? "3.2" : "2.5"}" stroke-linecap="round"/>
          <path d="M140 85 L121 88" fill="none" stroke="#362549" stroke-width="${isBoy ? "3.2" : "2.5"}" stroke-linecap="round"/>
          <ellipse cx="90" cy="100" rx="7.5" ry="7.2" fill="#23193b"/>
          <ellipse cx="130" cy="100" rx="7.5" ry="7.2" fill="#23193b"/>
          <path d="M81 94 L99 95.5" stroke="#23193b" stroke-width="3" stroke-linecap="round"/>
          <path d="M121 95.5 L139 94" stroke="#23193b" stroke-width="3" stroke-linecap="round"/>
          <circle cx="87.5" cy="97.5" r="2.2" fill="#ffffff"/>
          <circle cx="127.5" cy="97.5" r="2.2" fill="#ffffff"/>
          <path d="M103 119 Q111 121 118 116" fill="none" stroke="#7c3e4f" stroke-width="2.4" stroke-linecap="round"/>
        `;
      case "pout":
        return `
          <path d="M82 86 Q90 82 98 85" fill="none" stroke="#3d2d50" stroke-width="${browW}" stroke-linecap="round"/>
          <path d="M122 85 Q130 82 138 86" fill="none" stroke="#3d2d50" stroke-width="${browW}" stroke-linecap="round"/>
          ${leftEyeFull}
          ${rightEyeFull}
          <path d="M102 118 Q106 123 110 118 Q114 123 118 118" fill="none" stroke="#9f485e" stroke-width="2.4" stroke-linecap="round"/>
        `;
      case "gentle":
      default:
        return `
          <path d="M81 84 Q90 80 98 84" fill="none" stroke="#3d2d50" stroke-width="${browW}" stroke-linecap="round"/>
          <path d="M122 84 Q130 80 139 84" fill="none" stroke="#3d2d50" stroke-width="${browW}" stroke-linecap="round"/>
          ${leftEyeFull}
          ${rightEyeFull}
          <path d="M103 117 Q110 123.5 117 117" fill="none" stroke="#9f485e" stroke-width="2.5" stroke-linecap="round"/>
        `;
    }
  }

  function renderFrontHair(hairId, hc, uid) {
    const fill = `url(#hairGrad_${uid})`;
    const gloss = `<path d="M84 58 Q110 49 136 58" fill="none" stroke="${hc.hi}" stroke-width="3.5" stroke-linecap="round" opacity="0.55"/>`;

    switch (hairId) {
      case "short_spiky":
        return `
          <path d="M60 88 C60 52 84 40 110 40 C136 40 160 52 160 88 L152 74 L142 84 L132 68 L118 84 L106 66 L94 84 L80 70 L68 84 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="1.6" stroke-linejoin="round"/>
          ${gloss}
        `;
      case "side_part":
        return `
          <path d="M60 90 C60 50 84 40 112 40 C138 40 160 52 160 90 C152 76 144 68 134 66 C116 74 96 80 68 86 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M130 48 C134 62 142 74 156 88" fill="none" stroke="${hc.dark}" stroke-width="1.5"/>
          ${gloss}
        `;
      case "boy_curly":
        return `
          <g fill="${fill}" stroke="${hc.dark}" stroke-width="1.6">
            <circle cx="76" cy="70" r="15"/>
            <circle cx="96" cy="64" r="16"/>
            <circle cx="118" cy="63" r="16"/>
            <circle cx="140" cy="70" r="15"/>
          </g>
          ${gloss}
        `;
      case "wolf_cut":
        return `
          <path d="M60 92 C60 52 84 40 110 40 C136 40 160 52 160 92 L148 74 L138 86 L124 68 L110 86 L96 68 L82 86 L72 74 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M62 78 C57 100 59 118 68 132 C66 114 67 96 72 80 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="1.4"/>
          <path d="M158 78 C163 100 161 118 152 132 C154 114 153 96 148 80 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="1.4"/>
          ${gloss}
        `;
      case "wavy_part":
        return `
          <path d="M62 88 C62 52 84 40 110 40 C136 40 158 52 158 88 C154 72 138 60 110 60 C82 60 66 72 62 88 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="1.6"/>
          <path d="M110 56 C100 72 86 84 68 106 C60 94 60 76 70 62 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="1.5"/>
          <path d="M110 56 C120 72 134 84 152 106 C160 94 160 76 150 62 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="1.5"/>
          ${gloss}
        `;
      case "elf_braid":
        return `
          <path d="M60 92 C60 52 84 40 110 40 C136 40 160 52 160 92 C154 76 140 66 122 66 C102 74 84 82 60 92 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="1.6"/>
          <path d="M63 78 C58 100 60 124 70 138 C68 118 68 98 74 82 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="1.4"/>
          <path d="M157 78 C162 100 160 124 150 138 C152 118 152 98 146 82 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="1.4"/>
          ${gloss}
        `;
      case "short_bob":
        return `
          <path d="M60 92 C60 52 84 40 110 40 C136 40 160 52 160 92 L152 82 L144 68 L136 82 L124 68 L112 83 L100 68 L88 83 L76 68 L68 82 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M61 76 C56 104 60 132 76 144 C70 124 70 100 73 80 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="1.5"/>
          <path d="M159 76 C164 104 160 132 144 144 C150 124 150 100 147 80 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="1.5"/>
          ${gloss}
        `;
      default:
        return `
          <path d="M60 90 C60 52 84 40 110 40 C136 40 160 52 160 90 C150 76 142 70 134 83 C128 70 118 68 110 84 C102 68 92 70 86 83 C78 70 70 76 60 90 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M62 78 C56 106 58 134 70 150 C66 128 67 102 74 82 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="1.4"/>
          <path d="M158 78 C164 106 162 134 150 150 C154 128 153 102 146 82 Z" fill="${fill}" stroke="${hc.dark}" stroke-width="1.4"/>
          ${gloss}
        `;
    }
  }

  function renderHat(hatId) {
    switch (hatId) {
      case "chef_hat":
        return `
          <g transform="translate(0, 2)">
            <!-- 蓬鬆雲朵主廚高帽 -->
            <path d="M74 44 C56 42 54 16 74 16 C80 4 100 2 110 10 C120 2 140 4 146 16 C166 16 164 42 146 44 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="2" stroke-linejoin="round"/>
            <!-- 立體褶皺線 -->
            <path d="M90 20 Q92 32 90 42 M110 14 L110 42 M130 20 Q128 32 130 42" fill="none" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round"/>
            <!-- 帽箍底帶 -->
            <path d="M74 42 Q110 50 146 42 L144 54 Q110 61 76 54 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.8"/>
            <path d="M76 50 Q110 57 144 50" fill="none" stroke="#e11d48" stroke-width="2.2"/>
          </g>
        `;
      case "baseball_cap":
        return `
          <g transform="translate(0, 3)">
            <!-- 帽冠 -->
            <path d="M64 54 C64 24 84 14 110 14 C136 14 156 24 156 54 Q110 48 64 54 Z" fill="#2563eb" stroke="#1e3a8a" stroke-width="2"/>
            <!-- 白色前片與帽鈕 -->
            <path d="M84 51 C86 26 98 16 110 16 C122 16 134 26 136 51 Q110 48 84 51 Z" fill="#f8fafc"/>
            <circle cx="110" cy="14" r="4" fill="#fde047" stroke="#1e3a8a" stroke-width="1.4"/>
            <!-- 金星標誌 -->
            <path d="M110 24 L112 29.5 L117.5 31 L112 32.5 L110 38 L108 32.5 L102.5 31 L108 29.5 Z" fill="#f59e0b"/>
            <!-- 微斜鴨舌帽簷 -->
            <path d="M62 52 Q114 42 170 56 Q142 66 64 56 Z" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="1.8"/>
          </g>
        `;
      case "beret":
        return `
          <g transform="translate(0, 3)">
            <path d="M56 52 C52 24 86 12 122 16 C152 20 166 36 154 54 Q108 44 56 52 Z" fill="#be185d" stroke="#831843" stroke-width="2"/>
            <path d="M62 50 Q108 42 150 53" fill="none" stroke="#f9a8d4" stroke-width="2" opacity="0.65"/>
            <path d="M108 15 Q111 7 116 9" fill="none" stroke="#831843" stroke-width="3.2" stroke-linecap="round"/>
            <circle cx="136" cy="36" r="3" fill="#fde68a"/>
          </g>
        `;
      case "straw_hat":
        return `
          <g transform="translate(0, 4)">
            <!-- 寬大草帽簷 -->
            <ellipse cx="110" cy="48" rx="68" ry="15" fill="#f3d285" stroke="#c28e3a" stroke-width="2"/>
            <ellipse cx="110" cy="48" rx="56" ry="10" fill="none" stroke="#ddb45a" stroke-width="1.3" stroke-dasharray="5 4"/>
            <!-- 草帽頂 -->
            <path d="M74 46 C76 20 92 14 110 14 C128 14 144 20 146 46 Q110 53 74 46 Z" fill="#f7dc94" stroke="#c28e3a" stroke-width="2"/>
            <!-- 紅緞帶 -->
            <path d="M74 40 Q110 48 146 40 L146 47 Q110 55 74 47 Z" fill="#e11d48"/>
            <path d="M142 45 L154 55 L144 56 Z" fill="#be123c"/>
          </g>
        `;
      case "beanie":
        return `
          <g transform="translate(0, 2)">
            <!-- 毛球 -->
            <circle cx="110" cy="12" r="10" fill="#fef3c7" stroke="#d97706" stroke-width="1.6"/>
            <!-- 毛帽本體 -->
            <path d="M64 54 C64 24 84 15 110 15 C136 15 156 24 156 54 Z" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
            <path d="M84 20 L80 48 M100 17 L98 48 M120 17 L122 48 M136 20 L140 48" stroke="#fcd34d" stroke-width="1.6" opacity="0.65"/>
            <!-- 折邊 -->
            <rect x="60" y="44" width="100" height="16" rx="8" fill="#d97706" stroke="#92400e" stroke-width="1.8"/>
            <path d="M74 46 L74 58 M92 46 L92 58 M110 46 L110 58 M128 46 L128 58 M146 46 L146 58" stroke="#f59e0b" stroke-width="1.8"/>
          </g>
        `;
      case "top_hat":
        return `
          <g transform="translate(0, 2)">
            <!-- 禮帽簷 -->
            <ellipse cx="110" cy="50" rx="58" ry="11" fill="#1e1b2e" stroke="#d8b467" stroke-width="1.8"/>
            <!-- 高筒身 -->
            <path d="M78 49 L74 10 Q110 5 146 10 L142 49 Q110 55 78 49 Z" fill="#231f38" stroke="#0f0d1c" stroke-width="2"/>
            <!-- 紅金帽帶 -->
            <path d="M77 40 Q110 47 143 40 L142 49 Q110 55 78 49 Z" fill="#be123c"/>
            <path d="M77 41 Q110 48 143 41" fill="none" stroke="#f5d38c" stroke-width="1.8"/>
            <!-- 迷你撲克牌插飾 -->
            <rect x="122" y="21" width="14" height="19" rx="2.5" transform="rotate(12 129 30)" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>
            <text x="126" y="34" font-size="11" fill="#e11d48" transform="rotate(12 129 30)">♥</text>
          </g>
        `;
      case "pirate_hat":
        return `
          <g transform="translate(0, 3)">
            <path d="M46 52 C52 24 80 12 110 10 C140 12 168 24 174 52 Q142 44 110 48 Q78 44 46 52 Z" fill="#1e1b2e" stroke="#e5bd67" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M54 48 Q110 38 166 48" fill="none" stroke="#dc2626" stroke-width="3"/>
            <!-- 金色船長星徽 -->
            <circle cx="110" cy="29" r="9" fill="#e5bd67" stroke="#854d0e" stroke-width="1.5"/>
            <path d="M110 22 L111.8 27.2 L117 29 L111.8 30.8 L110 36 L108.2 30.8 L103 29 L108.2 27.2 Z" fill="#fffbeb"/>
          </g>
        `;
      case "witch_hat":
        return `
          <g transform="translate(0, 2)">
            <ellipse cx="110" cy="48" rx="64" ry="13" fill="#25194d" stroke="#d8b467" stroke-width="2"/>
            <path d="M72 47 C78 24 96 6 116 4 C124 4 134 10 138 18 C128 16 124 22 132 32 L148 47 Z" fill="#2c1d5c" stroke="#181036" stroke-width="1.8"/>
            <path d="M74 44 Q110 53 146 44 L144 37 Q110 45 76 37 Z" fill="#e5bd67"/>
            <path d="M110 34 L112.2 39.5 L118 41.2 L112.2 43 L110 48.5 L107.8 43 L102 41.2 L107.8 39.5 Z" fill="#fffbeb"/>
          </g>
        `;
      case "gold_crown":
        return `
          <g transform="translate(0, 4)">
            <path d="M80 46 L76 22 L95 34 L110 14 L125 34 L144 22 L140 46 Q110 52 80 46 Z" fill="#f5d38c" stroke="#a6721a" stroke-width="2" stroke-linejoin="round"/>
            <circle cx="110" cy="14" r="4" fill="#fffbeb" stroke="#a6721a" stroke-width="1.2"/>
            <circle cx="76" cy="22" r="3" fill="#fffbeb"/>
            <circle cx="144" cy="22" r="3" fill="#fffbeb"/>
            <circle cx="110" cy="36" r="4.5" fill="#e11d48" stroke="#fffbeb" stroke-width="1.2"/>
            <circle cx="93" cy="39" r="2.8" fill="#38bdf8"/>
            <circle cx="127" cy="39" r="2.8" fill="#38bdf8"/>
          </g>
        `;
      case "moon_clip":
        return `
          <g transform="translate(136, 46) rotate(16)">
            <path d="M14 0 A13 13 0 1 0 14 26 A9.5 9.5 0 1 1 14 0 Z" fill="#fde68a" stroke="#b98324" stroke-width="1.5"/>
            <path d="M22 10 L23.5 13.5 L27 15 L23.5 16.5 L22 20 L20.5 16.5 L17 15 L20.5 13.5 Z" fill="#fffbeb"/>
          </g>
        `;
      case "cat_ears":
        return `
          <g>
            <path d="M68 62 Q110 34 152 62" fill="none" stroke="#2c1d52" stroke-width="5" stroke-linecap="round"/>
            <path d="M68 58 L64 24 L94 44 Z" fill="#2c1d52" stroke="#160d2e" stroke-width="2" stroke-linejoin="round"/>
            <path d="M72 52 L70 32 L87 44 Z" fill="#f9a8d4"/>
            <path d="M152 58 L156 24 L126 44 Z" fill="#2c1d52" stroke="#160d2e" stroke-width="2" stroke-linejoin="round"/>
            <path d="M148 52 L150 32 L133 44 Z" fill="#f9a8d4"/>
            <circle cx="144" cy="54" r="4.5" fill="#f5d38c" stroke="#a6721a" stroke-width="1.2"/>
          </g>
        `;
      case "ribbon_bow":
        return `
          <g transform="translate(110, 44)">
            <path d="M0 0 C-18 -18 -40 -14 -36 4 C-32 16 -14 14 0 3 Z" fill="#e11d48" stroke="#881337" stroke-width="1.8"/>
            <path d="M0 0 C18 -18 40 -14 36 4 C32 16 14 14 0 3 Z" fill="#e11d48" stroke="#881337" stroke-width="1.8"/>
            <path d="M-6 4 L-20 22 L-10 18 L-2 8 Z" fill="#be123c"/>
            <path d="M6 4 L20 22 L10 18 L2 8 Z" fill="#be123c"/>
            <circle cx="0" cy="2" r="7" fill="#fb7185" stroke="#fde68a" stroke-width="2"/>
          </g>
        `;
      case "flower_crown":
        return `
          <g>
            <path d="M66 56 Q110 38 154 56" fill="none" stroke="#34d399" stroke-width="4.5" stroke-linecap="round"/>
            <ellipse cx="78" cy="51" rx="8" ry="4" transform="rotate(-24 78 51)" fill="#10b981"/>
            <ellipse cx="142" cy="51" rx="8" ry="4" transform="rotate(24 142 51)" fill="#10b981"/>
            <ellipse cx="110" cy="44" rx="9" ry="4.5" fill="#10b981"/>
            <g transform="translate(86, 48)">
              <circle cx="0" cy="-5" r="4.5" fill="#fbcfe8"/><circle cx="5" cy="0" r="4.5" fill="#fbcfe8"/>
              <circle cx="0" cy="5" r="4.5" fill="#fbcfe8"/><circle cx="-5" cy="0" r="4.5" fill="#fbcfe8"/>
              <circle cx="0" cy="0" r="3" fill="#fde68a"/>
            </g>
            <g transform="translate(110, 42)">
              <circle cx="0" cy="-5.5" r="5" fill="#fffbeb"/><circle cx="5.5" cy="0" r="5" fill="#fffbeb"/>
              <circle cx="0" cy="5.5" r="5" fill="#fffbeb"/><circle cx="-5.5" cy="0" r="5" fill="#fffbeb"/>
              <circle cx="0" cy="0" r="3.2" fill="#f59e0b"/>
            </g>
            <g transform="translate(134, 48)">
              <circle cx="0" cy="-5" r="4.5" fill="#ddd6fe"/><circle cx="5" cy="0" r="4.5" fill="#ddd6fe"/>
              <circle cx="0" cy="5" r="4.5" fill="#ddd6fe"/><circle cx="-5" cy="0" r="4.5" fill="#ddd6fe"/>
              <circle cx="0" cy="0" r="3" fill="#fde68a"/>
            </g>
          </g>
        `;
      case "none":
      default:
        return "";
    }
  }

  function renderSvg(rawConfig, options = {}) {
    const cfg = sanitizeConfig(rawConfig);
    const mode = options.mode === "portrait" ? "portrait" : "full";
    const isPortrait = mode === "portrait";
    const uid = ++svgInstanceSeq;

    const skin = SKINS.find(s => s.id === cfg.skin) || SKINS[0];
    const hc = HAIR_COLORS.find(h => h.id === cfg.hairColor) || HAIR_COLORS[0];
    const room = ROOMS.find(r => r.id === cfg.room) || ROOMS[0];

    const viewBox = isPortrait ? "26 0 168 168" : "0 0 220 256";
    const className = options.className ? ` class="${options.className}"` : "";

    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"${className} aria-hidden="true">
        <defs>
          <radialGradient id="auraGrad_${uid}" cx="50%" cy="46%" r="54%">
            <stop offset="0%" stop-color="${room.auraColor}" stop-opacity="${isPortrait ? "0.42" : "0.34"}"/>
            <stop offset="68%" stop-color="${room.auraColor}" stop-opacity="0.08"/>
            <stop offset="100%" stop-color="${room.auraColor}" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="hairGrad_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${hc.hi}"/>
            <stop offset="32%" stop-color="${hc.base}"/>
            <stop offset="100%" stop-color="${hc.dark}"/>
          </linearGradient>
        </defs>
        ${renderAura(room, uid, isPortrait)}
        ${renderBackHair(cfg.hair, hc, uid)}
        ${renderOutfit(cfg.outfit, skin)}
        ${renderHead(skin, cfg.gender)}
        ${renderFace(cfg.face, cfg.gender)}
        ${renderFrontHair(cfg.hair, hc, uid)}
        ${renderHat(cfg.hat)}
      </svg>
    `;
  }

  function getRoomMeta(roomId) {
    return ROOMS.find(r => r.id === roomId) || ROOMS[0];
  }

  return {
    GENDERS,
    SKINS,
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
    getAiPreset,
    applyGenderSwitch,
    randomConfig,
    getRoomMeta,
    renderSvg
  };
})();
