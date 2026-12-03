/**
 * ============================================================================
 * 🎓 ACHIEVEMENTS ENGINE (js/achievements.js)
 * ============================================================================
 * Implements:
 * - Certificate Collection (證書收藏冊): 32 tiered printable certificates
 * - Milestone Road (成長里程碑): 20 power-based reward nodes on a winding path
 * - Celebration Overlay: confetti, WebAudio fanfare, fly-in card, queue & batch
 *
 * CONTRACT (used by other modules — keep stable):
 *   Achievements.recordActivity(profile?)        -> marks today in profile.activityDays
 *   Achievements.check(profile?) -> Array<newlyEarned>  (idempotent; never double-awards)
 *   Achievements.checkAndCelebrate(source?)     -> check() on active profile, save, show celebration overlay for new items
 *   Achievements.getMilestones() / getNextMilestone(profile?) -> {id, power, reward, ...} | null
 *   Achievements.openMilestoneRoad()            -> shows milestone road sheet/modal
 *   Achievements.getActiveTitle(profile?)       -> latest unlocked title string
 * ============================================================================
 */
(function () {
  'use strict';

  const SUBJECT_ORDER = ['chinese', 'math', 'english', 'science', 'social'];
  const GRADES = [3, 4, 5, 6];
  const GRADE_LABELS = {
    3: '三年級',
    4: '四年級',
    5: '五年級',
    6: '六年級'
  };

  const THEMED_ISLANDS = {
    chinese: { name: '文字森林', icon: '📖', color: '#10b981', subjectName: '國語' },
    math:    { name: '數字火山', icon: '📐', color: '#f97316', subjectName: '數學' },
    english: { name: 'ABC 字母島', icon: '🔤', color: '#0ea5e9', subjectName: '英文' },
    science: { name: '探險叢林', icon: '🔬', color: '#8b5cf6', subjectName: '自然' },
    social:  { name: '寶島城堡', icon: '🗺️', color: '#eab308', subjectName: '社會' }
  };

  const OLD_TO_THEMED_ISLAND = {
    '書本竹林島': '文字森林',
    '算數火山島': '數字火山',
    '字母潟湖島': 'ABC 字母島',
    '蘑菇實驗島': '探險叢林',
    '歷史城堡島': '寶島城堡'
  };

  const SERIES_META = [
    {
      id: 'digital',
      icon: '🎓',
      title: '數位小探險家畢業證書',
      desc: '完成筆電操作、網路安全與 AI 數位魔法課程即可正式認證'
    },
    {
      id: 'grade',
      icon: '🏫',
      title: '年級全科結業證書',
      desc: '集齊該年級五大學科島嶼征服證書，閃耀最高榮譽金框'
    },
    {
      id: 'island',
      icon: '🏝️',
      title: '島嶼學科征服證書',
      desc: '該年級科目全部單元達到 ⭐⭐ 以上，並成功擊敗大魔王'
    },
    {
      id: 'typing',
      icon: '🎹',
      title: '打字速度證書',
      desc: '在「中英打字道館」突破 15 / 30 / 50 字/分速度關卡'
    },
    {
      id: 'grit',
      icon: '🔥',
      title: '毅力學習證書',
      desc: '累積 7 / 30 / 100 個不同日子登入學習的堅持足跡'
    },
    {
      id: 'wrong',
      icon: '📕',
      title: '錯題剋星證書',
      desc: '在「錯題特訓」中親手答對並消滅 50 道錯題'
    }
  ];

  const MILESTONES = [
    { id: 'ms-50',   power: 50,   name: '探險初啟程',     reward: { type: 'coins', amount: 30,  icon: '🪙', label: '+30 金幣' } },
    { id: 'ms-100',  power: 100,  name: '啟航小勇士',     reward: { type: 'title', title: '🌱 啟航小勇士', icon: '🏷️', label: '稱號：🌱 啟航小勇士' } },
    { id: 'ms-180',  power: 180,  name: '稀有學伴現身',   reward: { type: 'pet',   preferredRarity: 'rare', icon: '🐾', label: '保證獲得未擁有稀有寵物' } },
    { id: 'ms-250',  power: 250,  name: '初試啼聲獎章',   reward: { type: 'badge', badgeName: '初試啼聲里程碑章', icon: '🎖️', label: '紀念獎章：初試啼聲' } },
    { id: 'ms-350',  power: 350,  name: '冒險金幣補給',   reward: { type: 'coins', amount: 50,  icon: '🪙', label: '+50 金幣' } },
    { id: 'ms-500',  power: 500,  name: '浮空島探險家',   reward: { type: 'title', title: '🧭 浮空島探險家', icon: '🏷️', label: '稱號：🧭 浮空島探險家' } },
    { id: 'ms-650',  power: 650,  name: '森林夥伴加入',   reward: { type: 'pet',   preferredRarity: 'rare', icon: '🐾', label: '保證獲得未擁有稀有寵物' } },
    { id: 'ms-800',  power: 800,  name: '星光寶庫加碼',   reward: { type: 'coins', amount: 80,  icon: '🪙', label: '+80 金幣' } },
    { id: 'ms-1000', power: 1000, name: '千點戰力騎士',   reward: { type: 'badge', badgeName: '千點戰力騎士章', icon: '🛡️', label: '紀念獎章：千點戰力騎士' } },
    { id: 'ms-1250', power: 1250, name: '疾風解題手',     reward: { type: 'title', title: '⚡ 疾風解題手', icon: '🏷️', label: '稱號：⚡ 疾風解題手' } },
    { id: 'ms-1500', power: 1500, name: '史詩神獸降臨',   reward: { type: 'pet',   preferredRarity: 'epic', icon: '🦄', label: '保證獲得史詩學伴寵物' } },
    { id: 'ms-1800', power: 1800, name: '火山寶藏金幣',   reward: { type: 'coins', amount: 120, icon: '🪙', label: '+120 金幣' } },
    { id: 'ms-2100', power: 2100, name: '五島征服者',     reward: { type: 'title', title: '🔥 五島征服者', icon: '🏷️', label: '稱號：🔥 五島征服者' } },
    { id: 'ms-2500', power: 2500, name: '榮耀殿堂金章',   reward: { type: 'badge', badgeName: '榮耀殿堂金質徽章', icon: '🏆', label: '紀念獎章：榮耀殿堂' } },
    { id: 'ms-3000', power: 3000, name: '龍族學伴覺醒',   reward: { type: 'pet',   preferredRarity: 'epic', icon: '🐉', label: '保證獲得史詩學伴寵物' } },
    { id: 'ms-3500', power: 3500, name: '皇家金幣獎賞',   reward: { type: 'coins', amount: 160, icon: '🪙', label: '+160 金幣' } },
    { id: 'ms-4000', power: 4000, name: '智慧星辰領主',   reward: { type: 'title', title: '🌟 智慧星辰領主', icon: '🏷️', label: '稱號：🌟 智慧星辰領主' } },
    { id: 'ms-5000', power: 5000, name: '傳說神獸契約',   reward: { type: 'pet',   preferredRarity: 'legendary', icon: '🐋', label: '保證獲得傳說級神獸' } },
    { id: 'ms-6000', power: 6000, name: '大航海金幣箱',   reward: { type: 'coins', amount: 250, icon: '🪙', label: '+250 金幣' } },
    { id: 'ms-8000', power: 8000, name: '學院傳奇大宗師', reward: { type: 'title', title: '👑 學院傳奇大宗師', icon: '👑', label: '終極稱號：👑 學院傳奇大宗師' } }
  ];

  const FALLBACK_PETS = [
    { id: 'owl', icon: '🦉', name: '貓頭鷹博士', rarity: 'common', rarityLabel: '普通' },
    { id: 'shiba', icon: '🐕', name: '柴犬小隊長', rarity: 'common', rarityLabel: '普通' },
    { id: 'bunny', icon: '🐇', name: '算數小兔', rarity: 'common', rarityLabel: '普通' },
    { id: 'penguin', icon: '🐧', name: '英文企鵝', rarity: 'common', rarityLabel: '普通' },
    { id: 'fox', icon: '🦊', name: '智慧小狐', rarity: 'rare', rarityLabel: '稀有' },
    { id: 'panda', icon: '🐼', name: '成語熊貓', rarity: 'rare', rarityLabel: '稀有' },
    { id: 'catbot', icon: '🐱', name: '電路貓咪', rarity: 'rare', rarityLabel: '稀有' },
    { id: 'frog', icon: '🐸', name: '實驗青蛙', rarity: 'rare', rarityLabel: '稀有' },
    { id: 'unicorn', icon: '🦄', name: '彩虹獨角獸', rarity: 'epic', rarityLabel: '史詩' },
    { id: 'dragon', icon: '🐉', name: '知識小龍', rarity: 'epic', rarityLabel: '史詩' },
    { id: 'phoenix', icon: '🐦‍🔥', name: '鳳凰學神', rarity: 'legendary', rarityLabel: '傳說' },
    { id: 'whale', icon: '🐋', name: '星海藍鯨', rarity: 'legendary', rarityLabel: '傳說' }
  ];

  const _backfilledProfiles = new WeakSet();

  function esc(str) {
    if (window.AppState && typeof window.AppState.escapeHtml === 'function') {
      return window.AppState.escapeHtml(str);
    }
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function localDateKey(dateObj) {
    const d = dateObj || new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatDateDisplay(isoStr) {
    if (!isoStr) return localDateKey();
    const s = String(isoStr);
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) {
      return `${Number(m[1])}年${Number(m[2])}月${Number(m[3])}日`;
    }
    try {
      return new Date(s).toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' });
    } catch (e) {
      return s.slice(0, 10);
    }
  }

  function getActiveProfile() {
    if (window.AppState && typeof window.AppState.getProfile === 'function') {
      return window.AppState.getProfile();
    }
    return null;
  }

  function isKnownAppProfile(profile) {
    if (!profile || !window.AppState || !window.AppState.profiles) return false;
    return window.AppState.profiles['kid-8'] === profile || window.AppState.profiles['kid-10'] === profile;
  }

  function ensureProfileFields(profile) {
    if (!profile || typeof profile !== 'object') return;
    if (!profile.certificates || typeof profile.certificates !== 'object' || Array.isArray(profile.certificates)) {
      profile.certificates = {};
    }
    if (!profile.milestonesClaimed || typeof profile.milestonesClaimed !== 'object' || Array.isArray(profile.milestonesClaimed)) {
      profile.milestonesClaimed = {};
    }
    if (!Array.isArray(profile.activityDays)) {
      profile.activityDays = [];
    }
    if (!Array.isArray(profile.titles)) {
      profile.titles = [];
    }
  }

  function normalizeActivityDays(arr) {
    const set = new Set();
    if (Array.isArray(arr)) {
      arr.forEach((item) => {
        if (typeof item === 'string') {
          const ymd = item.trim().slice(0, 10);
          if (/^\d{4}-\d{2}-\d{2}$/.test(ymd)) set.add(ymd);
        }
      });
    }
    const sorted = Array.from(set).sort();
    return sorted.length > 400 ? sorted.slice(-400) : sorted;
  }

  function backfillActivityDays(profile) {
    if (!profile || _backfilledProfiles.has(profile)) return;
    _backfilledProfiles.add(profile);
    ensureProfileFields(profile);

    const collected = profile.activityDays.slice();
    const lessons = profile.completedLessons || {};
    Object.values(lessons).forEach((entry) => {
      if (entry && typeof entry === 'object') {
        const ts = entry.completedAt || entry.date;
        if (typeof ts === 'string' && /^\d{4}-\d{2}-\d{2}/.test(ts)) {
          collected.push(ts.slice(0, 10));
        }
      }
    });
    const history = Array.isArray(profile.drillHistory) ? profile.drillHistory : [];
    history.forEach((entry) => {
      if (entry && typeof entry.at === 'string' && /^\d{4}-\d{2}-\d{2}/.test(entry.at)) {
        collected.push(entry.at.slice(0, 10));
      }
    });
    if (profile.school && typeof profile.school.dailyDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(profile.school.dailyDate)) {
      collected.push(profile.school.dailyDate);
    }

    profile.activityDays = normalizeActivityDays(collected);
  }

  function getSubjectMeta(subjectId) {
    const fallback = THEMED_ISLANDS[subjectId] || THEMED_ISLANDS.chinese;
    const saSubjects = (window.SchoolAdventure && Array.isArray(window.SchoolAdventure.SUBJECTS))
      ? window.SchoolAdventure.SUBJECTS
      : [];
    const found = saSubjects.find(s => s.id === subjectId);
    let islandName = fallback.name;
    if (found && found.islandName) {
      islandName = OLD_TO_THEMED_ISLAND[found.islandName] || found.islandName;
    }
    return {
      id: subjectId,
      name: (found && found.name) || fallback.subjectName,
      icon: (found && found.icon) || fallback.icon,
      color: (found && found.color) || fallback.color,
      islandName
    };
  }

  function getUnitsForSubjectGrade(subjectId, grade) {
    if (window.SchoolAdventure && typeof window.SchoolAdventure.getUnits === 'function') {
      return window.SchoolAdventure.getUnits(subjectId, grade) || [];
    }
    return [];
  }

  function getPower(profile) {
    const p = profile || getActiveProfile();
    if (!p) return 0;
    if (window.SchoolAdventure && typeof window.SchoolAdventure.getPower === 'function') {
      return window.SchoolAdventure.getPower(p);
    }
    const school = p.school || {};
    const stars = Object.values(school.unitStars || {}).reduce((sum, v) => sum + (Number(v) || 0), 0);
    const bosses = Object.values(school.bossCleared || {}).filter(Boolean).length;
    return Math.max(0, Math.round((Number(school.schoolXp) || 0) + stars * 5 + bosses * 20));
  }

  function getBestTypingCpm(profile) {
    let best = 0;
    const drills = (profile && profile.completedDrills) || {};
    Object.values(drills).forEach((entry) => {
      if (entry && typeof entry.cpm === 'number' && Number.isFinite(entry.cpm)) {
        if (entry.cpm > best) best = Math.round(entry.cpm);
      }
    });
    const hist = (profile && Array.isArray(profile.drillHistory)) ? profile.drillHistory : [];
    hist.forEach((entry) => {
      if (entry && typeof entry.cpm === 'number' && Number.isFinite(entry.cpm)) {
        if (entry.cpm > best) best = Math.round(entry.cpm);
      }
    });
    return best;
  }

  function getIslandPraiseVerse(subjectId, gradeLabel, islandName) {
    switch (subjectId) {
      case 'chinese':
        return `在「${islandName}」的字海與書香中探索，將${gradeLabel}國語的字音字形、成語修辭與閱讀理解全部收進冒險背包，成功擊退文字大魔王！`;
      case 'math':
        return `勇闖熾熱的「${islandName}」，用冷靜的思考與精準算術破解${gradeLabel}數學關卡，連數字大魔王都對你的超強邏輯甘拜下風！`;
      case 'english':
        return `乘著海風登陸「${islandName}」，自信開口唸出${gradeLabel}英文單字與生活會話，成功打敗字母大魔王，為你開啟通往世界的大門！`;
      case 'science':
        return `拿著放大鏡走進「${islandName}」，細心觀察實驗與自然奧祕，順利通過${gradeLabel}自然全部考驗並擊敗叢林大魔王！`;
      case 'social':
        return `踏上歷史與土地交織的「${islandName}」，認識家鄉故事、地理人文與公民智慧，完成${gradeLabel}社會探索並收服城堡大魔王！`;
      default:
        return `順利完成${gradeLabel}「${islandName}」全單元考驗與大魔王決戰，展現滿滿的勇氣與智慧！`;
    }
  }

  function getGradePraiseVerse(grade) {
    switch (grade) {
      case 3:
        return '恭喜征服三年級五大知識島嶼！你像滿懷好奇的小小領航員，把國語、數學、英文、自然與社會的寶藏全數收入囊中，正式取得三年級全科結業榮譽！';
      case 4:
        return '四年級五座浮空島的星光為你同時亮起！你在每一科都展現出不輕言放棄的探險精神，實力與自信大幅躍進，榮獲四年級全科結業最高榮譽！';
      case 5:
        return '跨越五年級的高峰試煉，集齊五大學科征服印記！你的邏輯推理與跨領域整合能力越來越出色，是數位小探險家學院的閃亮之星！';
      case 6:
        return '太令人驚豔了！你征服了六年級全部五座知識聖殿與守護魔王，帶著滿滿的智慧、勇氣與學習熱忱邁向下一段旅程，榮獲畢業級全科最高榮譽！';
      default:
        return '集齊本年級五大學科島嶼征服證書，正式取得全科結業榮譽！';
    }
  }

  function buildCertDefinitions() {
    const defs = [];

    // 1. Digital Explorer (1)
    defs.push({
      id: 'digital-explorer',
      series: 'digital',
      title: '數位小探險家學院・榮譽證書',
      subtitleEn: 'DIGITAL EXPLORER ACADEMY CERTIFICATE',
      icon: '🎓',
      theme: 'digital',
      color: '#0284c7',
      verse: '成功駕馭 Windows 11 筆電操作、中英盲打、網路防詐與 AI 魔法應用，成為聰明又安全的數位小探險家！',
      requirementHint: '完成任 1 堂數位課程即可正式獲得認證'
    });

    // 2. Island Subject Certificates (20 = 5 subjects x 4 grades)
    for (const grade of GRADES) {
      const gradeLabel = GRADE_LABELS[grade];
      for (const subjectId of SUBJECT_ORDER) {
        const sub = getSubjectMeta(subjectId);
        defs.push({
          id: `island-${subjectId}-g${grade}`,
          series: 'island',
          subject: subjectId,
          grade,
          bossKey: `${subjectId}-g${grade}`,
          title: `${gradeLabel}・${sub.islandName} 征服證書`,
          subtitleEn: `GRADE ${grade} · ${subjectId.toUpperCase()} ISLAND MASTERY`,
          icon: sub.icon,
          theme: 'island',
          color: sub.color,
          verse: getIslandPraiseVerse(subjectId, gradeLabel, sub.islandName),
          requirementHint: `${gradeLabel}${sub.name}全單元 ⭐⭐ 以上並擊敗大魔王`
        });
      }
    }

    // 3. Grade Graduation Certificates (4 = Grades 3-6)
    for (const grade of GRADES) {
      const gradeLabel = GRADE_LABELS[grade];
      defs.push({
        id: `grade-g${grade}`,
        series: 'grade',
        grade,
        title: `${gradeLabel}全科結業證書`,
        subtitleEn: `GRADE ${grade} GRAND GRADUATION CERTIFICATE`,
        icon: '👑',
        theme: 'gold',
        color: '#d97706',
        verse: getGradePraiseVerse(grade),
        requirementHint: `集滿${gradeLabel}全部 5 張島嶼學科證書`
      });
    }

    // 4. Typing Speed Certificates (3)
    const typingTiers = [
      {
        id: 'typing-bronze',
        tier: 'bronze',
        targetCpm: 15,
        title: '打字速度・銅牌探險手證書',
        subtitleEn: 'TYPING SPEED · BRONZE CERTIFICATE',
        icon: '🥉',
        theme: 'bronze',
        color: '#b45309',
        verse: '雙手穩穩找到 F 與 J 的小凸點，突破每分鐘 15 字的速度關卡！十指齊飛的旅程已經熱血啟程！'
      },
      {
        id: 'typing-silver',
        tier: 'silver',
        targetCpm: 30,
        title: '打字速度・銀牌神射手證書',
        subtitleEn: 'TYPING SPEED · SILVER CERTIFICATE',
        icon: '🥈',
        theme: 'silver',
        color: '#64748b',
        verse: '指尖在鍵盤上靈巧跳躍，達成每分鐘 30 字的銀牌佳績！不用低頭看鍵盤，眼睛與雙手越來越有默契啦！'
      },
      {
        id: 'typing-gold',
        tier: 'gold',
        targetCpm: 50,
        title: '打字速度・金牌極速飛鷹證書',
        subtitleEn: 'TYPING SPEED · GOLD CERTIFICATE',
        icon: '🥇',
        theme: 'gold',
        color: '#d97706',
        verse: '如獵鷹般閃電出擊！創下每分鐘 50 字以上的金牌神速紀錄，中英盲打功夫已經練到爐火純青！'
      }
    ];
    typingTiers.forEach((t) => {
      defs.push({
        id: t.id,
        series: 'typing',
        targetCpm: t.targetCpm,
        title: t.title,
        subtitleEn: t.subtitleEn,
        icon: t.icon,
        theme: t.theme,
        color: t.color,
        verse: t.verse,
        requirementHint: `在打字道館達成 ${t.targetCpm} 字/分以上`
      });
    });

    // 5. Grit / Activity Days Certificates (3)
    const gritTiers = [
      {
        id: 'grit-7',
        targetDays: 7,
        title: '毅力小火苗・7 天學習證書',
        subtitleEn: 'GRIT & CONSISTENCY · 7 DAYS',
        icon: '🔥',
        verse: '累積 7 個不同日子走進學院學習！每天進步一點點，就像點亮第一簇探險營火，好習慣正在悄悄發芽！'
      },
      {
        id: 'grit-30',
        targetDays: 30,
        title: '恆心探險家・30 天學習證書',
        subtitleEn: 'GRIT & CONSISTENCY · 30 DAYS',
        icon: '🌋',
        verse: '整整 30 天的學習足跡！風雨無阻的熱情化作不滅火焰，證明了每天一點點的累積能創造超乎想像的成長！'
      },
      {
        id: 'grit-100',
        targetDays: 100,
        title: '百日傳奇・100 天學習證書',
        subtitleEn: 'GRIT & CONSISTENCY · 100 DAYS',
        icon: '☀️',
        verse: '100 天的堅持閃閃發光！這份超凡的毅力與自律，是任何魔法都比不上的最強超能力，向百日傳奇小探險家致敬！'
      }
    ];
    gritTiers.forEach((g) => {
      defs.push({
        id: g.id,
        series: 'grit',
        targetDays: g.targetDays,
        title: g.title,
        subtitleEn: g.subtitleEn,
        icon: g.icon,
        theme: 'flame',
        color: '#ea580c',
        verse: g.verse,
        requirementHint: `累積 ${g.targetDays} 個不同學習天數`
      });
    });

    // 6. Wrong-Answer Buster Certificate (1)
    defs.push({
      id: 'wrong-buster',
      series: 'wrong',
      targetWrong: 50,
      title: '錯題剋星・五十連破榮譽證書',
      subtitleEn: 'MISTAKE MASTER · 50 CLEARED',
      icon: '📕',
      theme: 'purple',
      color: '#7c3aed',
      verse: '面對答錯的題目不氣餒，把每一次失誤變成變強的階梯，親手消滅 50 道錯題魔王！這就是真正學霸的秘密武器！',
      requirementHint: '在錯題特訓累計答對並消滅 50 題錯題'
    });

    return defs;
  }

  function evaluateCertStatus(def, profile, pendingSet) {
    const school = (profile && profile.school) || {};
    const certs = (profile && profile.certificates) || {};

    if (def.id === 'digital-explorer') {
      const done = Object.keys((profile && profile.completedLessons) || {}).length;
      const earnedNow = done >= 1;
      return {
        earnedNow,
        current: Math.min(done, 1),
        target: 1,
        progressText: earnedNow ? '已獲得認證' : '完成第 1 堂數位課程即可認證 (0/1)'
      };
    }

    if (def.series === 'island') {
      const units = getUnitsForSubjectGrade(def.subject, def.grade);
      const totalUnits = units.length;
      const unitStars = school.unitStars || {};
      const qualifiedUnits = units.filter(u => (Number(unitStars[u.id]) || 0) >= 2).length;
      const bossOk = Boolean(school.bossCleared && school.bossCleared[def.bossKey]);
      const earnedNow = totalUnits > 0 && qualifiedUnits === totalUnits && bossOk;
      const missing = Math.max(0, totalUnits - qualifiedUnits);
      let progressText = '已征服';
      if (!earnedNow) {
        if (missing > 0 && !bossOk) {
          progressText = `還差 ${missing} 個單元（需 ⭐⭐）與 Boss`;
        } else if (missing > 0) {
          progressText = `還差 ${missing} 個單元（需 ⭐⭐ 以上）`;
        } else {
          progressText = '還差擊敗島嶼大魔王';
        }
      }
      return {
        earnedNow,
        current: qualifiedUnits + (bossOk ? 1 : 0),
        target: totalUnits + 1,
        progressText
      };
    }

    if (def.series === 'grade') {
      let doneIslands = 0;
      for (const sub of SUBJECT_ORDER) {
        const islandCertId = `island-${sub}-g${def.grade}`;
        if (certs[islandCertId] || (pendingSet && pendingSet.has(islandCertId))) {
          doneIslands += 1;
        }
      }
      const earnedNow = doneIslands === SUBJECT_ORDER.length;
      return {
        earnedNow,
        current: doneIslands,
        target: SUBJECT_ORDER.length,
        progressText: earnedNow ? '全科征服完成' : `還差 ${SUBJECT_ORDER.length - doneIslands} 張島嶼證書 (${doneIslands}/5)`
      };
    }

    if (def.series === 'typing') {
      const bestCpm = getBestTypingCpm(profile);
      const earnedNow = bestCpm >= def.targetCpm;
      const diff = Math.max(0, def.targetCpm - bestCpm);
      return {
        earnedNow,
        current: Math.min(bestCpm, def.targetCpm),
        target: def.targetCpm,
        progressText: earnedNow ? `最高 ${bestCpm} 字/分` : `目前 ${bestCpm} 字/分（還差 ${diff} 字/分）`
      };
    }

    if (def.series === 'grit') {
      const days = Array.isArray(profile && profile.activityDays) ? profile.activityDays.length : 0;
      const earnedNow = days >= def.targetDays;
      const diff = Math.max(0, def.targetDays - days);
      return {
        earnedNow,
        current: Math.min(days, def.targetDays),
        target: def.targetDays,
        progressText: earnedNow ? `已累積 ${days} 天` : `已累積 ${days} 天（再 ${diff} 天）`
      };
    }

    if (def.series === 'wrong') {
      const fixed = Number(school.wrongFixed) || 0;
      const earnedNow = fixed >= def.targetWrong;
      const diff = Math.max(0, def.targetWrong - fixed);
      return {
        earnedNow,
        current: Math.min(fixed, def.targetWrong),
        target: def.targetWrong,
        progressText: earnedNow ? `已消滅 ${fixed} 題` : `已消滅 ${fixed} / ${def.targetWrong} 題（還差 ${diff} 題）`
      };
    }

    return { earnedNow: false, current: 0, target: 1, progressText: '' };
  }

  function generateNextSerial(profile) {
    const certs = (profile && profile.certificates) || {};
    let maxSeq = 0;
    const entries = Object.values(certs);
    entries.forEach((rec) => {
      if (rec && typeof rec.serial === 'string') {
        const m = rec.serial.match(/-(\d+)$/);
        if (m) {
          const num = parseInt(m[1], 10);
          if (Number.isFinite(num) && num > maxSeq) maxSeq = num;
        }
      }
    });
    const seq = Math.max(entries.length, maxSeq) + 1;
    const year = new Date().getFullYear();
    return `DEA-${year}-${String(seq).padStart(4, '0')}`;
  }

  function getPetCatalog() {
    if (window.SchoolAdventure && Array.isArray(window.SchoolAdventure.PETS) && window.SchoolAdventure.PETS.length) {
      return window.SchoolAdventure.PETS;
    }
    return FALLBACK_PETS;
  }

  function ensureSchoolState(profile) {
    if (!profile) return null;
    if (window.SchoolAdventure && typeof window.SchoolAdventure.defaultSchoolState === 'function') {
      if (!profile.school || typeof profile.school !== 'object' || Array.isArray(profile.school)) {
        profile.school = window.SchoolAdventure.defaultSchoolState(profile.id);
      }
    } else if (!profile.school || typeof profile.school !== 'object' || Array.isArray(profile.school)) {
      profile.school = {
        grade: profile.id === 'kid-10' ? 5 : 3,
        unitStars: {},
        bossCleared: {},
        wrongBank: [],
        coins: 20,
        pets: ['owl'],
        activePet: 'owl',
        dailyDate: '',
        dailyDone: false,
        schoolXp: 0,
        totalCorrect: 0,
        wrongFixed: 0
      };
    }
    if (!Array.isArray(profile.school.pets)) profile.school.pets = ['owl'];
    if (typeof profile.school.coins !== 'number' || !Number.isFinite(profile.school.coins)) {
      profile.school.coins = 20;
    }
    return profile.school;
  }

  const Achievements = {
    _notifiedMilestones: {},
    _celebrationQueue: [],
    _activeCelebration: null,
    _activeCertModalId: null,
    _listenersBound: false,

    recordActivity(profile) {
      const p = profile || getActiveProfile();
      if (!p) return [];
      ensureProfileFields(p);
      const today = localDateKey(new Date());
      if (!p.activityDays.includes(today)) {
        p.activityDays.push(today);
      }
      p.activityDays = normalizeActivityDays(p.activityDays);
      if (isKnownAppProfile(p) && window.AppState && typeof window.AppState.save === 'function') {
        window.AppState.save();
      }
      return p.activityDays;
    },

    check(profile) {
      const p = profile || getActiveProfile();
      if (!p) return [];
      ensureProfileFields(p);
      backfillActivityDays(p);

      const defs = buildCertDefinitions();
      const pendingSet = new Set();
      const newlyEarned = [];

      for (const def of defs) {
        if (p.certificates[def.id]) continue;
        const status = evaluateCertStatus(def, p, pendingSet);
        if (status.earnedNow) {
          pendingSet.add(def.id);
          const serial = generateNextSerial(p);
          const earnedAt = new Date().toISOString();
          p.certificates[def.id] = { earnedAt, serial };
          newlyEarned.push({
            id: def.id,
            series: def.series,
            title: def.title,
            icon: def.icon,
            theme: def.theme,
            color: def.color,
            earnedAt,
            serial
          });
        }
      }

      return newlyEarned;
    },

    checkAndCelebrate(source) {
      const p = getActiveProfile();
      if (!p) return [];
      ensureProfileFields(p);
      const existingCertCount = Object.keys(p.certificates).length;
      const newlyEarned = this.check(p);

      const power = getPower(p);
      const pid = p.id || 'default';
      if (!this._notifiedMilestones[pid]) {
        this._notifiedMilestones[pid] = new Set();
        if (source === 'init') {
          MILESTONES.forEach((m) => {
            if (m.power <= power) this._notifiedMilestones[pid].add(m.id);
          });
        }
      }
      const newClaimableMilestones = MILESTONES.filter((m) =>
        m.power <= power &&
        !p.milestonesClaimed[m.id] &&
        !this._notifiedMilestones[pid].has(m.id)
      );
      newClaimableMilestones.forEach(m => this._notifiedMilestones[pid].add(m.id));

      if (newlyEarned.length > 0 && isKnownAppProfile(p) && window.AppState && typeof window.AppState.save === 'function') {
        window.AppState.save();
      }

      const shouldBatch = (source === 'init' && newlyEarned.length > 1) ||
        (existingCertCount === 0 && newlyEarned.length >= 3);

      if (shouldBatch) {
        this._enqueueCelebration({
          kind: 'batch',
          certs: newlyEarned,
          milestones: newClaimableMilestones
        });
      } else if (newlyEarned.length > 0) {
        newlyEarned.forEach((item) => {
          this._enqueueCelebration({
            kind: 'cert',
            certId: item.id,
            earnedAt: item.earnedAt,
            serial: item.serial
          });
        });
        if (newClaimableMilestones.length > 0) {
          this._enqueueCelebration({
            kind: 'milestone',
            milestones: newClaimableMilestones
          });
        }
      } else if (newClaimableMilestones.length > 0 && source !== 'init') {
        this._enqueueCelebration({
          kind: 'milestone',
          milestones: newClaimableMilestones
        });
      }

      return newlyEarned;
    },

    getMilestones() {
      return MILESTONES.map(m => ({
        id: m.id,
        power: m.power,
        name: m.name,
        reward: { ...m.reward }
      }));
    },

    getNextMilestone(profile) {
      const p = profile || getActiveProfile();
      const power = getPower(p);
      const next = MILESTONES.find(m => m.power > power);
      return next ? { id: next.id, power: next.power, name: next.name, reward: { ...next.reward } } : null;
    },

    getClaimableMilestones(profile) {
      const p = profile || getActiveProfile();
      if (!p) return [];
      ensureProfileFields(p);
      const power = getPower(p);
      return MILESTONES.filter(m => m.power <= power && !p.milestonesClaimed[m.id])
        .map(m => ({ id: m.id, power: m.power, name: m.name, reward: { ...m.reward } }));
    },

    getActiveTitle(profile) {
      const p = profile || getActiveProfile();
      if (!p || !Array.isArray(p.titles) || p.titles.length === 0) return '';
      const latest = p.titles[p.titles.length - 1];
      return typeof latest === 'string' ? latest : '';
    },

    claimMilestone(milestoneId, profile) {
      const p = profile || getActiveProfile();
      if (!p) return null;
      ensureProfileFields(p);

      const ms = MILESTONES.find(m => m.id === milestoneId);
      if (!ms) return null;
      if (p.milestonesClaimed[ms.id]) return null;

      const power = getPower(p);
      if (power < ms.power) return null;

      const school = ensureSchoolState(p);
      const rewardResult = { type: ms.reward.type, text: ms.reward.label };

      if (ms.reward.type === 'coins') {
        school.coins = (Number(school.coins) || 0) + ms.reward.amount;
        rewardResult.coinsAdded = ms.reward.amount;
      } else if (ms.reward.type === 'pet') {
        const catalog = getPetCatalog();
        const ownedSet = new Set(Array.isArray(school.pets) ? school.pets : []);
        const allUnowned = catalog.filter(pet => !ownedSet.has(pet.id));
        if (allUnowned.length > 0) {
          const preferred = allUnowned.filter(pet => pet.rarity === ms.reward.preferredRarity);
          const picked = preferred.length > 0 ? preferred[0] : allUnowned[0];
          school.pets.push(picked.id);
          rewardResult.pet = picked;
          rewardResult.text = `獲得新學伴：${picked.icon} ${picked.name}（${picked.rarityLabel || ''}）`;
        } else {
          school.coins = (Number(school.coins) || 0) + 50;
          rewardResult.coinsAdded = 50;
          rewardResult.text = '已收集全部學伴，改贈 +50 金幣！';
        }
      } else if (ms.reward.type === 'title') {
        const titleStr = ms.reward.title;
        p.titles = p.titles.filter(t => t !== titleStr);
        p.titles.push(titleStr);
        rewardResult.title = titleStr;
      } else if (ms.reward.type === 'badge') {
        rewardResult.badgeName = ms.reward.badgeName;
      }

      p.milestonesClaimed[ms.id] = new Date().toISOString();
      if (this._notifiedMilestones[p.id || 'default']) {
        this._notifiedMilestones[p.id || 'default'].add(ms.id);
      }

      if (isKnownAppProfile(p) && window.AppState && typeof window.AppState.save === 'function') {
        window.AppState.save();
        if (typeof window.AppState.renderHeader === 'function') {
          window.AppState.renderHeader();
        }
      }

      this.playFanfare();

      if (window.UIModal && typeof window.UIModal.toast === 'function') {
        window.UIModal.toast(`🎁 里程碑達成！${rewardResult.text}`);
      }

      // Refresh milestone road overlay if open
      const roadEl = document.getElementById('ach-milestone-overlay');
      if (roadEl) {
        this._renderMilestoneRoadContent(roadEl, p);
      }
      // Refresh school view if currently on map (without disrupting quiz)
      if (window.AppState && window.AppState.currentView === 'school' &&
          window.SchoolAdventure && window.SchoolAdventure.subView === 'map' &&
          typeof window.SchoolAdventure.render === 'function') {
        window.SchoolAdventure.render();
      }

      return { ok: true, milestone: ms, rewardResult };
    },

    getCertDefinitions() {
      return buildCertDefinitions();
    },

    getCertificates(profile) {
      const p = profile || getActiveProfile();
      if (!p) return [];
      ensureProfileFields(p);
      const defs = buildCertDefinitions();
      return defs.map((def) => {
        const record = p.certificates[def.id] || null;
        const evalInfo = evaluateCertStatus(def, p, null);
        return {
          ...def,
          earned: !!record,
          earnedAt: record ? record.earnedAt : null,
          serial: record ? record.serial : null,
          progressText: record ? '已獲得證書' : evalInfo.progressText,
          current: evalInfo.current,
          target: evalInfo.target
        };
      });
    },

    getCounts(profile) {
      const list = this.getCertificates(profile);
      return {
        earned: list.filter(c => c.earned).length,
        total: list.length
      };
    },

    // ------------------------------------------------------------------------
    // GALLERY RENDERING (inside 🎓 榮譽證書 tab)
    // ------------------------------------------------------------------------
    renderGallery(mainEl, profile) {
      if (!mainEl) return;
      const p = profile || getActiveProfile();
      if (!p) return;
      ensureProfileFields(p);
      this._bindGlobalListeners();

      const certs = this.getCertificates(p);
      const earnedCount = certs.filter(c => c.earned).length;
      const totalCount = certs.length;
      const power = getPower(p);
      const nextMs = this.getNextMilestone(p);
      const claimableCount = this.getClaimableMilestones(p).length;

      // Featured Digital Explorer Certificate (preserves existing .cert-frame & text)
      const doneLessons = Object.keys(p.completedLessons || {}).length;
      const doneDrills = Object.keys(p.completedDrills || {}).length;
      const totalLessons = (window.CURRICULUM_LESSONS && window.CURRICULUM_LESSONS.length) || 29;
      const totalDrills = (window.TYPING_DATA && Array.isArray(window.TYPING_DATA.categories))
        ? window.TYPING_DATA.categories.reduce((sum, c) => sum + c.drills.length, 0)
        : 36;
      const digitalRec = p.certificates['digital-explorer'];
      const digitalDate = digitalRec ? formatDateDisplay(digitalRec.earnedAt) : new Date().toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' });
      const digitalSerial = digitalRec ? digitalRec.serial : 'DEA-PREVIEW';
      const digitalTier = doneLessons >= totalLessons
        ? '👑 傳奇數位魔法師'
        : (doneLessons >= 6 ? '🌟 進階數位探險家' : '🌱 見習數位小達人');

      const sectionsHtml = SERIES_META.map((sec) => {
        const items = certs.filter(c => c.series === sec.id);
        const secEarned = items.filter(c => c.earned).length;
        return `
          <section class="ach-series-section" data-series="${sec.id}">
            <div class="ach-series-head">
              <div>
                <h2 class="ach-series-title">${sec.icon} ${esc(sec.title)} <span class="ach-series-count">${secEarned} / ${items.length}</span></h2>
                <p class="ach-series-desc">${esc(sec.desc)}</p>
              </div>
            </div>
            <div class="ach-cert-grid">
              ${items.map((item) => {
                const lockedAttr = item.earned ? '' : 'data-locked="true"';
                const themeStyle = `--cert-accent: ${item.color};`;
                return `
                  <button type="button"
                          class="ach-cert-thumb ${item.earned ? 'earned' : 'locked'} ach-theme-${item.theme}"
                          style="${themeStyle}"
                          data-cert-id="${esc(item.id)}"
                          ${lockedAttr}
                          onclick="window.Achievements.onThumbClick('${esc(item.id)}')">
                    <div class="ach-thumb-top">
                      <span class="ach-thumb-icon">${item.icon}</span>
                      <span class="ach-thumb-badge ${item.earned ? 'is-earned' : 'is-locked'}">
                        ${item.earned ? '✨ 已獲得' : '🔒 未解鎖'}
                      </span>
                    </div>
                    <div class="ach-thumb-title">${esc(item.title)}</div>
                    ${item.earned ? `
                      <div class="ach-thumb-meta">
                        <span>📅 ${esc(formatDateDisplay(item.earnedAt))}</span>
                        <span class="ach-thumb-serial">${esc(item.serial)}</span>
                      </div>
                      <div class="ach-thumb-cta">🔍 點擊放大・列印</div>
                    ` : `
                      <div class="ach-thumb-progress">${esc(item.progressText)}</div>
                    `}
                  </button>
                `;
              }).join('')}
            </div>
          </section>
        `;
      }).join('');

      mainEl.innerHTML = `
        <div class="card-panel ach-gallery-panel">
          <div class="ach-gallery-header">
            <div>
              <h1 class="view-page-title">🎓 ${p.avatar} ${esc(p.name)} 的證書收藏冊</h1>
              <p class="view-page-sub-tight">每張證書都會記錄你的頒發日期與專屬編號，點擊即可放大檢視或列印成 A4 獎狀！</p>
            </div>
            <div class="ach-gallery-stats">
              <div class="ach-count-pill" aria-label="證書收集進度">
                🏅 已收集 <strong>${earnedCount} / ${totalCount}</strong> 張證書
              </div>
              <div class="ach-power-pill">
                ⚔️ 戰力 ${power}${nextMs ? ` ・ 下一站 ${nextMs.power}` : ' ・ 滿級達成'}
              </div>
            </div>
          </div>

          <div class="cert-actions ach-top-actions">
            <button type="button" class="btn-primary ach-road-trigger-btn" onclick="window.Achievements.openMilestoneRoad()">
              🛤️ 成長里程碑${claimableCount > 0 ? ` <span class="ach-claim-dot">${claimableCount} 可領</span>` : ''}
            </button>
            <button type="button" class="btn-secondary" onclick="window.AppState.exportProgress()">
              💾 匯出學習進度代碼 (跨電腦備份)
            </button>
            <button type="button" class="btn-secondary" onclick="window.AppState.importProgress()">
              📥 匯入學習進度代碼
            </button>
          </div>

          <!-- Featured Digital Explorer Certificate (Always viewable & printable) -->
          <div class="ach-featured-cert-wrap">
            <div class="cert-frame ach-featured-clickable"
                 role="button"
                 tabindex="0"
                 onclick="window.Achievements.openCertModal('digital-explorer')"
                 onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();window.Achievements.openCertModal('digital-explorer');}">
              <div class="cert-trophy-icons">🎓🏆🚀</div>
              <div class="cert-eng-label">DIGITAL EXPLORER ACADEMY CERTIFICATE</div>
              <h2 class="cert-main-title">數位小探險家學院・榮譽證書</h2>
              <p class="cert-lead">茲證明小小數位探險家：</p>
              <div class="cert-recipient-name">${p.avatar} ${esc(p.name)}</div>
              <p class="cert-body-copy">
                已成功在 <strong>Windows 11 筆電</strong> 上完成：
                <strong>${doneLessons} / ${totalLessons} 堂數位課程</strong> 與 <strong>${doneDrills} / ${totalDrills} 關中英盲打特訓</strong>，
                累積獲得 <strong>⭐ ${p.xp || 0} XP</strong>！具備優秀的筆電操作、網路搜尋防詐與 AI 魔法應用能力！
              </p>
              <div class="cert-footer-meta">
                <span>📅 頒發日期：${esc(digitalDate)}</span>
                <span>🔖 編號：${esc(digitalSerial)}</span>
                <span>🏅 認證等級：${digitalTier}</span>
              </div>
              <div class="ach-sig-row">
                <div class="ach-sig-box"><span class="ach-sig-line"></span><span>家長簽名</span></div>
                <div class="ach-sig-box"><span class="ach-sig-line"></span><span>小探險家簽名</span></div>
              </div>
            </div>
            <div class="ach-featured-actions">
              <button type="button" class="btn-primary" onclick="window.Achievements.printCertificate('digital-explorer')">
                🖨️ 列印或另存 PDF 畢業證書
              </button>
              <button type="button" class="btn-secondary" onclick="window.Achievements.openCertModal('digital-explorer')">
                🔍 放大檢視證書
              </button>
            </div>
          </div>

          ${sectionsHtml}
        </div>
      `;
    },

    onThumbClick(certId) {
      const p = getActiveProfile();
      if (!p) return;
      const list = this.getCertificates(p);
      const item = list.find(c => c.id === certId);
      if (!item) return;
      if (item.earned || item.id === 'digital-explorer') {
        this.openCertModal(certId, p);
      } else if (window.UIModal && typeof window.UIModal.toast === 'function') {
        window.UIModal.toast(`🔒 ${item.title}：${item.progressText}`);
      }
    },

    renderFullCertSheetHtml(item, profile, extraClass) {
      const p = profile || getActiveProfile() || { name: '小探險家', avatar: '🦊', xp: 0, completedLessons: {}, completedDrills: {} };
      const dateStr = item.earnedAt
        ? formatDateDisplay(item.earnedAt)
        : new Date().toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' });
      const serialStr = item.serial || 'DEA-PREVIEW';

      let bodyHtml = `<p class="ach-full-verse">${esc(item.verse)}</p>`;
      if (item.id === 'digital-explorer') {
        const doneLessons = Object.keys(p.completedLessons || {}).length;
        const doneDrills = Object.keys(p.completedDrills || {}).length;
        const totalLessons = (window.CURRICULUM_LESSONS && window.CURRICULUM_LESSONS.length) || 29;
        const totalDrills = (window.TYPING_DATA && Array.isArray(window.TYPING_DATA.categories))
          ? window.TYPING_DATA.categories.reduce((sum, c) => sum + c.drills.length, 0)
          : 36;
        const tier = doneLessons >= totalLessons
          ? '👑 傳奇數位魔法師'
          : (doneLessons >= 6 ? '🌟 進階數位探險家' : '🌱 見習數位小達人');
        bodyHtml = `
          <p class="ach-full-verse">
            已成功在 <strong>Windows 11 筆電</strong> 上完成：
            <strong>${doneLessons} / ${totalLessons} 堂數位課程</strong> 與 <strong>${doneDrills} / ${totalDrills} 關中英盲打特訓</strong>，
            累積獲得 <strong>⭐ ${p.xp || 0} XP</strong>！認證等級：<strong>${tier}</strong>。
          </p>
        `;
      }

      return `
        <div class="ach-full-cert ach-theme-${item.theme} ${item.series === 'grade' ? 'ach-cert-grand' : ''} ${extraClass || ''}"
             style="--cert-accent: ${item.color};"
             data-cert-id="${esc(item.id)}">
          <div class="ach-cert-corner tl"></div>
          <div class="ach-cert-corner tr"></div>
          <div class="ach-cert-corner bl"></div>
          <div class="ach-cert-corner br"></div>
          <div class="ach-cert-seal" aria-hidden="true">${item.icon}</div>
          <div class="ach-cert-kicker">${esc(item.subtitleEn)}</div>
          <h2 class="ach-cert-title">${esc(item.title)}</h2>
          <div class="ach-cert-lead">茲頒發給表現優異的小小探險家</div>
          <div class="ach-cert-recipient">${p.avatar || '🦊'} ${esc(p.name)}</div>
          ${bodyHtml}
          <div class="ach-cert-meta-row">
            <span>📅 頒發日期：${esc(dateStr)}</span>
            <span>🔖 證書編號：${esc(serialStr)}</span>
          </div>
          <div class="ach-sig-row">
            <div class="ach-sig-box"><span class="ach-sig-line"></span><span>家長簽名</span></div>
            <div class="ach-sig-box"><span class="ach-sig-line"></span><span>小探險家簽名</span></div>
          </div>
        </div>
      `;
    },

    // ------------------------------------------------------------------------
    // FULL-SIZE CERTIFICATE MODAL + A4 LANDSCAPE PRINT
    // ------------------------------------------------------------------------
    openCertModal(certId, profile) {
      const p = profile || getActiveProfile();
      if (!p) return;
      this._bindGlobalListeners();
      const certs = this.getCertificates(p);
      const item = certs.find(c => c.id === certId);
      if (!item) return;
      if (!item.earned && item.id !== 'digital-explorer') return;

      this._activeCertModalId = certId;
      let modal = document.getElementById('ach-cert-modal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'ach-cert-modal';
        modal.className = 'ach-cert-modal-overlay';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.addEventListener('click', (e) => {
          if (e.target === modal) this.closeCertModal();
        });
        document.body.appendChild(modal);
      }

      modal.innerHTML = `
        <div class="ach-modal-inner">
          <div class="ach-modal-toolbar">
            <button type="button" class="btn-primary ach-modal-print-btn" onclick="window.Achievements.printCurrentModal()">
              🖨️ 列印這張證書 (A4 橫式)
            </button>
            <button type="button" class="btn-secondary ach-modal-close-btn" onclick="window.Achievements.closeCertModal()">
              ✕ 關閉
            </button>
          </div>
          <div class="ach-modal-cert-sheet">
            ${this.renderFullCertSheetHtml(item, p, '')}
          </div>
        </div>
      `;
      modal.classList.add('is-open');
      if (document.body) {
        document.body.classList.add('ach-cert-modal-open');
      }
    },

    closeCertModal() {
      this._activeCertModalId = null;
      const modal = document.getElementById('ach-cert-modal');
      if (modal && modal.parentNode) {
        modal.parentNode.removeChild(modal);
      }
      if (document.body) {
        document.body.classList.remove('ach-cert-modal-open', 'ach-printing-single');
      }
    },

    printCurrentModal() {
      if (document.body) {
        document.body.classList.add('ach-cert-modal-open', 'ach-printing-single');
      }
      try {
        if (typeof window.print === 'function') {
          window.print();
        }
      } catch (e) {
        // Ignore print failures in headless/jsdom
      }
    },

    printCertificate(certId, profile) {
      this.openCertModal(certId, profile);
      this.printCurrentModal();
    },

    // ------------------------------------------------------------------------
    // MILESTONE ROAD OVERLAY SHEET
    // ------------------------------------------------------------------------
    openMilestoneRoad(profile) {
      const p = profile || getActiveProfile();
      if (!p) return;
      ensureProfileFields(p);
      this._bindGlobalListeners();

      let overlay = document.getElementById('ach-milestone-overlay');
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'ach-milestone-overlay';
        overlay.className = 'ach-road-overlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', '成長里程碑之路');
        overlay.addEventListener('click', (e) => {
          if (e.target === overlay) this.closeMilestoneRoad();
        });
        document.body.appendChild(overlay);
      }

      this._renderMilestoneRoadContent(overlay, p);
      overlay.classList.add('is-open');
    },

    closeMilestoneRoad() {
      const overlay = document.getElementById('ach-milestone-overlay');
      if (overlay && overlay.parentNode) {
        overlay.parentNode.removeChild(overlay);
      }
    },

    _renderMilestoneRoadContent(overlay, p) {
      const power = getPower(p);
      const school = p.school || {};
      const coins = Number(school.coins) || 0;
      const petsCount = Array.isArray(school.pets) ? school.pets.length : 1;
      const totalPets = getPetCatalog().length;
      const activeTitle = this.getActiveTitle(p);
      const nextMs = this.getNextMilestone(p);
      const claimable = this.getClaimableMilestones(p);
      const claimedCount = MILESTONES.filter(m => !!p.milestonesClaimed[m.id]).length;

      const prevPower = (() => {
        if (!nextMs) return MILESTONES[MILESTONES.length - 1].power;
        const idx = MILESTONES.findIndex(m => m.id === nextMs.id);
        return idx > 0 ? MILESTONES[idx - 1].power : 0;
      })();
      const pctToNext = nextMs
        ? Math.max(0, Math.min(100, Math.round(((power - prevPower) / Math.max(1, nextMs.power - prevPower)) * 100)))
        : 100;

      // Group milestones into winding rows of 2 on mobile/desktop (zig-zag snake order)
      const nodesHtml = MILESTONES.map((ms, idx) => {
        const isClaimed = !!(p.milestonesClaimed && p.milestonesClaimed[ms.id]);
        const isClaimable = !isClaimed && power >= ms.power;
        const stateCls = isClaimed ? 'is-claimed' : (isClaimable ? 'is-claimable' : 'is-locked');
        const sideCls = idx % 2 === 0 ? 'lane-left' : 'lane-right';
        const diff = Math.max(0, ms.power - power);

        return `
          <div class="ach-road-step ${sideCls}" data-step="${idx + 1}">
            <div class="ach-milestone-node ${stateCls}" data-milestone-id="${esc(ms.id)}">
              <div class="ach-ms-head">
                <span class="ach-ms-num">#${idx + 1}</span>
                <span class="ach-ms-power">⚔️ ${ms.power}</span>
              </div>
              <div class="ach-ms-body">
                <span class="ach-ms-icon">${ms.reward.icon}</span>
                <div class="ach-ms-info">
                  <div class="ach-ms-name">${esc(ms.name)}</div>
                  <div class="ach-ms-reward">${esc(ms.reward.label)}</div>
                </div>
              </div>
              <div class="ach-ms-footer">
                ${isClaimed ? `
                  <span class="ach-ms-status claimed">✅ 已領取</span>
                ` : (isClaimable ? `
                  <button type="button"
                          class="ach-claim-btn"
                          onclick="window.Achievements.claimMilestone('${esc(ms.id)}')">
                    🎁 領取
                  </button>
                ` : `
                  <span class="ach-ms-status locked">🔒 還差 ${diff} 戰力</span>
                `)}
              </div>
            </div>
          </div>
        `;
      }).join('');

      overlay.innerHTML = `
        <div class="ach-road-sheet">
          <div class="ach-road-header">
            <div>
              <h2 class="ach-road-title">🛤️ ${p.avatar || '🦊'} ${esc(p.name)} 的成長里程碑</h2>
              <p class="ach-road-sub">在「🏫 國小全科」闖關累積 ⚔️ 戰力，沿著冒險步道領取金幣、限定學伴、稱號與獎章！</p>
            </div>
            <button type="button" class="btn-secondary ach-road-close-btn" onclick="window.Achievements.closeMilestoneRoad()">
              ✕ 關閉
            </button>
          </div>

          <div class="ach-road-stats-bar">
            <span class="ach-road-chip power">⚔️ 目前戰力：<strong>${power}</strong></span>
            <span class="ach-road-chip coins">🪙 金幣：<strong>${coins}</strong></span>
            <span class="ach-road-chip pets">🐾 學伴：<strong>${petsCount}/${totalPets}</strong></span>
            <span class="ach-road-chip progress">🏁 已領：<strong>${claimedCount}/${MILESTONES.length}</strong></span>
            ${activeTitle ? `<span class="ach-road-chip title">🏷️ ${esc(activeTitle)}</span>` : ''}
          </div>

          <div class="ach-road-next-box">
            <div class="ach-road-next-row">
              <span>${nextMs ? `🎯 下一站目標：<strong>⚔️ ${nextMs.power} ${esc(nextMs.name)}</strong>（${esc(nextMs.reward.label)}）` : '👑 太強了！所有成長里程碑戰力目標全部達成！'}</span>
              <span>${nextMs ? `還差 ${nextMs.power - power} 戰力` : '100%'}</span>
            </div>
            <div class="ach-road-progress-track">
              <div class="ach-road-progress-fill" style="width:${pctToNext}%"></div>
            </div>
          </div>

          ${claimable.length > 0 ? `
            <div class="ach-road-claimable-banner">
              <span>✨ 目前有 <strong>${claimable.length}</strong> 個里程碑獎勵等著你領取！</span>
            </div>
          ` : ''}

          <div class="ach-road-scroll">
            <div class="ach-road-path">
              <svg class="ach-road-svg" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
                <path d="M 200 0 C 330 25, 70 50, 200 75 C 280 90, 200 95, 200 100" fill="none" stroke="currentColor" stroke-width="6" stroke-dasharray="10 8" stroke-linecap="round" />
              </svg>
              ${nodesHtml}
            </div>
          </div>
        </div>
      `;
    },

    // ------------------------------------------------------------------------
    // CELEBRATION OVERLAY (Confetti, WebAudio Fanfare, Fly-In Card, Queue)
    // ------------------------------------------------------------------------
    playFanfare() {
      if (!window.AppState || !window.AppState.soundEnabled) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (typeof AudioCtx !== 'function') return;
      try {
        const ctx = new AudioCtx();
        const notes = [523.25, 659.25, 783.99, 880.0, 1046.5];
        const now = ctx.currentTime;
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.085);
          gain.gain.setValueAtTime(0.001, now + idx * 0.085);
          gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.085 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.085 + 0.28);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.085);
          osc.stop(now + idx * 0.085 + 0.3);
        });
        setTimeout(() => {
          if (ctx && typeof ctx.close === 'function') ctx.close().catch(() => {});
        }, 1200);
      } catch (e) {
        // Ignore AudioContext failures in headless/restricted environments
      }
    },

    _isReducedMotion() {
      if (window.AppState && typeof window.AppState.isReducedMotion === 'function') {
        return window.AppState.isReducedMotion();
      }
      return typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    },

    _enqueueCelebration(payload) {
      if (!payload) return;
      this._bindGlobalListeners();
      if (this._activeCelebration) {
        this._celebrationQueue.push(payload);
        return;
      }
      this._showCelebrationNow(payload);
    },

    _showCelebrationNow(payload) {
      this._activeCelebration = payload;
      const p = getActiveProfile();
      if (!p) return;

      let overlay = document.getElementById('ach-celebration-overlay');
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'ach-celebration-overlay';
        overlay.className = 'ach-celebration-overlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', '榮譽成就解鎖慶祝');
        document.body.appendChild(overlay);
      }

      this.playFanfare();

      let confettiHtml = '';
      if (!this._isReducedMotion()) {
        const colors = ['#f59e0b', '#0ea5e9', '#10b981', '#ec4899', '#8b5cf6', '#ef4444'];
        const pieces = [];
        for (let i = 0; i < 36; i++) {
          const angle = (i / 36) * Math.PI * 2;
          const dist = 110 + (i % 6) * 32;
          const tx = Math.round(Math.cos(angle) * dist);
          const ty = Math.round(Math.sin(angle) * dist - 50);
          const left = 40 + ((i * 7) % 21);
          const rot = (i * 53) % 360;
          const delay = (i % 7) * 35;
          pieces.push(
            `<span class="ach-confetti-piece" style="left:${left}%;top:42%;background:${colors[i % colors.length]};--tx:${tx}px;--ty:${ty}px;--rot:${rot}deg;animation-delay:${delay}ms;"></span>`
          );
        }
        confettiHtml = `<div class="ach-confetti-layer" aria-hidden="true">${pieces.join('')}</div>`;
      }

      let bodyHtml = '';
      if (payload.kind === 'cert') {
        const certs = this.getCertificates(p);
        const item = certs.find(c => c.id === payload.certId);
        if (!item) {
          this.dismissCelebration();
          return;
        }
        const remainingCount = this._celebrationQueue.length;
        bodyHtml = `
          <div class="ach-celebrate-card ach-fly-in">
            <div class="ach-celebrate-kicker">🎉 恭喜獲得全新榮譽證書！${remainingCount > 0 ? `（還有 ${remainingCount} 張）` : ''}</div>
            ${this.renderFullCertSheetHtml(item, p, 'ach-cert-compact')}
            <div class="ach-celebrate-actions">
              <button type="button" class="btn-primary ach-celebrate-print-btn" onclick="window.Achievements.printFromCelebration('${esc(item.id)}')">
                🖨️ 列印
              </button>
              <button type="button" class="btn-secondary ach-celebrate-collect-btn" onclick="window.Achievements.dismissCelebration()">
                📚 放進收藏冊
              </button>
              <button type="button" class="btn-secondary ach-celebrate-goto-btn" onclick="window.Achievements.goToGalleryFromCelebration()">
                🎓 查看全部證書
              </button>
            </div>
          </div>
        `;
      } else if (payload.kind === 'batch') {
        const list = payload.certs || [];
        const preview = list.slice(0, 6);
        bodyHtml = `
          <div class="ach-celebrate-card ach-fly-in ach-celebrate-batch">
            <div class="ach-celebrate-kicker">🌟 歡迎來到全新證書收藏冊！</div>
            <h2 class="ach-batch-title">🎉 太厲害了！已為你補發 ${list.length} 張證書！</h2>
            <p class="ach-batch-sub">根據你先前的學習紀錄，這些閃亮亮的榮譽證書都已經放進你的收藏冊囉：</p>
            <div class="ach-batch-list">
              ${preview.map(c => `
                <div class="ach-batch-chip" style="border-color:${c.color || '#0284c7'};">
                  <span>${c.icon}</span>
                  <span>${esc(c.title)}</span>
                </div>
              `).join('')}
              ${list.length > preview.length ? `<div class="ach-batch-more">…以及另外 ${list.length - preview.length} 張證書！</div>` : ''}
            </div>
            <div class="ach-celebrate-actions">
              <button type="button" class="btn-primary ach-celebrate-goto-btn" onclick="window.Achievements.goToGalleryFromCelebration()">
                🎓 前往證書收藏冊
              </button>
              <button type="button" class="btn-secondary ach-celebrate-collect-btn" onclick="window.Achievements.dismissCelebration()">
                📚 放進收藏冊
              </button>
            </div>
          </div>
        `;
      } else if (payload.kind === 'milestone') {
        const msList = payload.milestones || [];
        const topMs = msList[msList.length - 1];
        if (!topMs) {
          this.dismissCelebration();
          return;
        }
        bodyHtml = `
          <div class="ach-celebrate-card ach-fly-in ach-celebrate-milestone">
            <div class="ach-celebrate-kicker">⚔️ 成長里程碑達成！</div>
            <div class="ach-ms-celebrate-icon">${topMs.reward.icon}</div>
            <h2 class="ach-batch-title">
              ${msList.length > 1 ? `解鎖 ${msList.length} 個里程碑獎勵！` : `戰力突破 ${topMs.power}：${esc(topMs.name)}`}
            </h2>
            <p class="ach-batch-sub">🎁 可領取獎勵：<strong>${esc(topMs.reward.label)}</strong></p>
            <div class="ach-celebrate-actions">
              <button type="button" class="btn-primary ach-celebrate-road-btn" onclick="window.Achievements.openRoadFromCelebration()">
                🛤️ 前往領取獎勵
              </button>
              <button type="button" class="btn-secondary ach-celebrate-collect-btn" onclick="window.Achievements.dismissCelebration()">
                📚 放進收藏冊
              </button>
            </div>
          </div>
        `;
      }

      overlay.innerHTML = `${confettiHtml}${bodyHtml}`;
      overlay.classList.add('is-open');
    },

    dismissCelebration() {
      if (this._celebrationQueue.length > 0) {
        const next = this._celebrationQueue.shift();
        this._showCelebrationNow(next);
        return;
      }
      this._activeCelebration = null;
      const overlay = document.getElementById('ach-celebration-overlay');
      if (overlay && overlay.parentNode) {
        overlay.parentNode.removeChild(overlay);
      }
    },

    clearAllCelebrations() {
      this._celebrationQueue = [];
      this._activeCelebration = null;
      const overlay = document.getElementById('ach-celebration-overlay');
      if (overlay && overlay.parentNode) {
        overlay.parentNode.removeChild(overlay);
      }
    },

    printFromCelebration(certId) {
      this.clearAllCelebrations();
      this.printCertificate(certId);
    },

    goToGalleryFromCelebration() {
      this.clearAllCelebrations();
      if (window.AppState && typeof window.AppState.navigate === 'function') {
        window.AppState.navigate('certificate');
      }
    },

    openRoadFromCelebration() {
      this.clearAllCelebrations();
      this.openMilestoneRoad();
    },

    // ------------------------------------------------------------------------
    // PARENT DASHBOARD SUMMARY
    // ------------------------------------------------------------------------
    renderParentCertSummary(profile) {
      if (!profile) return '';
      ensureProfileFields(profile);
      const certs = this.getCertificates(profile);
      const earned = certs.filter(c => c.earned);

      if (earned.length === 0) {
        return `
          <div class="parent-card-certs">
            <strong>🎓 已獲得證書 (0 / ${certs.length})：</strong>
            <span class="parent-cert-empty">尚未取得證書（完成第 1 堂課或島嶼挑戰即可獲得！）</span>
          </div>
        `;
      }

      return `
        <div class="parent-card-certs">
          <div class="parent-cert-heading">🎓 已獲得證書 (${earned.length} / ${certs.length})：</div>
          <ul class="parent-cert-list">
            ${earned.map(c => `
              <li class="parent-cert-item">
                <span class="parent-cert-title">${c.icon} ${esc(c.title)}</span>
                <span class="parent-cert-date">${esc(formatDateDisplay(c.earnedAt))}</span>
              </li>
            `).join('')}
          </ul>
        </div>
      `;
    },

    _bindGlobalListeners() {
      if (this._listenersBound) return;
      this._listenersBound = true;
      document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (document.getElementById('ach-cert-modal')) {
          this.closeCertModal();
        } else if (document.getElementById('ach-celebration-overlay')) {
          this.dismissCelebration();
        } else if (document.getElementById('ach-milestone-overlay')) {
          this.closeMilestoneRoad();
        }
      });
    }
  };

  window.Achievements = Achievements;

  function runInitCatchUp() {
    setTimeout(() => {
      if (window.AppState && typeof window.AppState.getProfile === 'function') {
        Achievements.checkAndCelebrate('init');
      }
    }, 0);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runInitCatchUp);
  } else {
    runInitCatchUp();
  }
})();
