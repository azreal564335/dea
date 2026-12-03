/**
 * ============================================================================
 * 🏫 SCHOOL ADVENTURE ENGINE (js/school-adventure.js)
 * ============================================================================
 * Taiwan 108 課綱 Grades 3–6 (三年級～六年級) All-Subjects Adventure Mode:
 * - 5 Subjects: 國語 (chinese), 數學 (math - infinite procedural), 英文 (english + TTS),
 *   自然 (science), 社會 (social)
 * - Interactive 3D Floating Island Ring (window.SchoolMap3D)
 * - Unit Quizzes, Subject Boss Battles, Daily 2x EXP Arena, Wrong-Answer Notebook,
 *   Targeted Unit Training, Coins & Study Pet Gacha!
 * ============================================================================
 */

window.SchoolAdventure = {
  SUBJECTS: [
    {
      id: 'chinese',
      name: '國語',
      nameEn: 'Chinese',
      icon: '📖',
      color: '#10b981',
      islandName: '書本竹林島',
      bossName: '文字大魔王',
      bossIcon: '👹',
      blurb: '字音字形、成語修辭與閱讀理解'
    },
    {
      id: 'math',
      name: '數學',
      nameEn: 'Math',
      icon: '📐',
      color: '#f97316',
      islandName: '算數火山島',
      bossName: '數字大魔王',
      bossIcon: '🌋',
      blurb: '四則、分數、幾何與速率（無限出題！）'
    },
    {
      id: 'english',
      name: '英文',
      nameEn: 'English',
      icon: '🔤',
      color: '#0ea5e9',
      islandName: '字母潟湖島',
      bossName: '字母大魔王',
      bossIcon: '🐙',
      blurb: '單字、句型、英文發音聽力與對話'
    },
    {
      id: 'science',
      name: '自然',
      nameEn: 'Science',
      icon: '🔬',
      color: '#8b5cf6',
      islandName: '蘑菇實驗島',
      bossName: '叢林大魔王',
      bossIcon: '🧪',
      blurb: '生物、電路、月相星空、熱與機械'
    },
    {
      id: 'social',
      name: '社會',
      nameEn: 'Social Studies',
      icon: '🗺️',
      color: '#eab308',
      islandName: '歷史城堡島',
      bossName: '城堡大魔王',
      bossIcon: '🏰',
      blurb: '家鄉、臺灣歷史地理、公民與永續'
    }
  ],

  GRADES: [
    { grade: 3, label: '三年級', labelEn: 'Grade 3' },
    { grade: 4, label: '四年級', labelEn: 'Grade 4' },
    { grade: 5, label: '五年級', labelEn: 'Grade 5' },
    { grade: 6, label: '六年級', labelEn: 'Grade 6' }
  ],

  PETS: [
    { id: 'owl', icon: '🦉', name: '貓頭鷹博士', rarity: 'common', rarityLabel: '普通', desc: '熱愛閱讀的小書蟲學伴' },
    { id: 'shiba', icon: '🐕', name: '柴犬小隊長', rarity: 'common', rarityLabel: '普通', desc: '元氣滿滿陪你每天刷題' },
    { id: 'bunny', icon: '🐇', name: '算數小兔', rarity: 'common', rarityLabel: '普通', desc: '心算速度像兔子一樣快' },
    { id: 'penguin', icon: '🐧', name: '英文企鵝', rarity: 'common', rarityLabel: '普通', desc: '最愛聽英文發音跟讀' },
    { id: 'fox', icon: '🦊', name: '智慧小狐', rarity: 'rare', rarityLabel: '稀有', desc: '解題眼光超敏銳的小狐狸' },
    { id: 'panda', icon: '🐼', name: '成語熊貓', rarity: 'rare', rarityLabel: '稀有', desc: '竹林裡的國語成語大師' },
    { id: 'catbot', icon: '🐱', name: '電路貓咪', rarity: 'rare', rarityLabel: '稀有', desc: '最懂串聯並聯的自然助手' },
    { id: 'frog', icon: '🐸', name: '實驗青蛙', rarity: 'rare', rarityLabel: '稀有', desc: '觀察昆蟲與生態的小專家' },
    { id: 'unicorn', icon: '🦄', name: '彩虹獨角獸', rarity: 'epic', rarityLabel: '史詩', desc: '帶來雙倍靈感的夢幻夥伴' },
    { id: 'dragon', icon: '🐉', name: '知識小龍', rarity: 'epic', rarityLabel: '史詩', desc: '守護五座浮空島的小龍' },
    { id: 'phoenix', icon: '🐦‍🔥', name: '鳳凰學神', rarity: 'legendary', rarityLabel: '傳說', desc: '答錯也能浴火重生的最強神獸' },
    { id: 'whale', icon: '🐋', name: '星海藍鯨', rarity: 'legendary', rarityLabel: '傳說', desc: '悠游在雲海之上的傳奇守護者' }
  ],

  GACHA_COST: 30,

  subView: 'map', // 'map' | 'quiz' | 'wrong' | 'gacha' | 'train'
  selectedSubject: 'math',
  wrongFilter: 'all',
  expandedKeyPointsUnit: null,
  lastGachaResult: null,
  session: null,

  // --------------------------------------------------------------------------
  // HELPERS & PERSISTENCE
  // --------------------------------------------------------------------------
  esc(str) {
    if (window.AppState && typeof window.AppState.escapeHtml === 'function') {
      return window.AppState.escapeHtml(str);
    }
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  todayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  },

  defaultSchoolState(profileId) {
    return {
      grade: profileId === 'kid-10' ? 5 : 3,
      unitStars: {},
      bossCleared: {},
      wrongBank: [],
      coins: 20,
      pets: ['owl'],
      activePet: 'owl',
      dailyDate: '',
      dailyDone: false,
      schoolXp: 0,
      totalCorrect: 0
    };
  },

  sanitizeSchoolState(raw, profileId) {
    const def = this.defaultSchoolState(profileId);
    if (!raw || typeof raw !== 'object') return def;
    const validGrade = [3, 4, 5, 6].includes(Number(raw.grade)) ? Number(raw.grade) : def.grade;
    const unitStars = {};
    if (raw.unitStars && typeof raw.unitStars === 'object' && !Array.isArray(raw.unitStars)) {
      Object.keys(raw.unitStars).forEach((k) => {
        const v = Number(raw.unitStars[k]);
        if (v >= 1 && v <= 3) unitStars[k] = Math.floor(v);
      });
    }
    const bossCleared = {};
    if (raw.bossCleared && typeof raw.bossCleared === 'object' && !Array.isArray(raw.bossCleared)) {
      Object.keys(raw.bossCleared).forEach((k) => {
        if (raw.bossCleared[k]) bossCleared[k] = raw.bossCleared[k];
      });
    }
    const wrongBank = Array.isArray(raw.wrongBank)
      ? raw.wrongBank.filter(item => item && typeof item.q === 'string' && Array.isArray(item.options) && item.options.length === 4).slice(-60)
      : [];
    const validPetIds = new Set(this.PETS.map(p => p.id));
    const pets = Array.isArray(raw.pets)
      ? Array.from(new Set(['owl', ...raw.pets.filter(id => validPetIds.has(id))]))
      : ['owl'];
    const activePet = validPetIds.has(raw.activePet) && pets.includes(raw.activePet) ? raw.activePet : 'owl';
    return {
      grade: validGrade,
      unitStars,
      bossCleared,
      wrongBank,
      coins: (typeof raw.coins === 'number' && Number.isFinite(raw.coins) && raw.coins >= 0) ? Math.min(Math.floor(raw.coins), 999999) : def.coins,
      pets,
      activePet,
      dailyDate: typeof raw.dailyDate === 'string' ? raw.dailyDate.slice(0, 16) : '',
      dailyDone: !!raw.dailyDone,
      schoolXp: (typeof raw.schoolXp === 'number' && Number.isFinite(raw.schoolXp) && raw.schoolXp >= 0) ? Math.min(Math.floor(raw.schoolXp), 999999) : 0,
      totalCorrect: (typeof raw.totalCorrect === 'number' && Number.isFinite(raw.totalCorrect) && raw.totalCorrect >= 0) ? Math.floor(raw.totalCorrect) : 0
    };
  },

  getState() {
    const p = window.AppState ? window.AppState.getProfile() : null;
    if (!p) return this.defaultSchoolState('kid-8');
    if (!p.school || typeof p.school !== 'object') {
      p.school = this.defaultSchoolState(p.id);
    } else {
      p.school = this.sanitizeSchoolState(p.school, p.id);
    }
    if (p.school.dailyDate && p.school.dailyDate !== this.todayKey()) {
      p.school.dailyDone = false;
    }
    return p.school;
  },

  saveState() {
    if (window.AppState && typeof window.AppState.save === 'function') {
      window.AppState.save();
    }
  },

  getSubjectMeta(subjectId) {
    return this.SUBJECTS.find(s => s.id === subjectId) || this.SUBJECTS[0];
  },

  getPetMeta(petId) {
    return this.PETS.find(p => p.id === petId) || this.PETS[0];
  },

  getRank(schoolXp) {
    const levels = [
      { min: 0, lv: 1, title: '🎒 書包新手' },
      { min: 120, lv: 2, title: '✏️ 鉛筆見習生' },
      { min: 300, lv: 3, title: '📚 圖書小達人' },
      { min: 550, lv: 4, title: '🔬 實驗探險員' },
      { min: 900, lv: 5, title: '🧭 全科領航員' },
      { min: 1350, lv: 6, title: '⚔️ 島嶼勇者' },
      { min: 1900, lv: 7, title: '🏆 黃金學霸' },
      { min: 2600, lv: 8, title: '🌟 浮空島傳奇' }
    ];
    let current = levels[0];
    for (const item of levels) {
      if (schoolXp >= item.min) current = item;
    }
    return current;
  },

  // --------------------------------------------------------------------------
  // CURRICULUM DATA ACCESSORS
  // --------------------------------------------------------------------------
  getUnits(subjectId, grade) {
    const g = Number(grade) || 3;
    if (subjectId === 'math') {
      return (window.SCHOOL_MATH_GEN && typeof window.SCHOOL_MATH_GEN.getUnits === 'function')
        ? window.SCHOOL_MATH_GEN.getUnits(g)
        : [];
    }
    if (subjectId === 'chinese' || subjectId === 'english') {
      return (window.SCHOOL_ZH_EN_DATA && window.SCHOOL_ZH_EN_DATA[subjectId] && window.SCHOOL_ZH_EN_DATA[subjectId][g])
        ? window.SCHOOL_ZH_EN_DATA[subjectId][g]
        : [];
    }
    if (subjectId === 'science' || subjectId === 'social') {
      return (window.SCHOOL_SCI_SOC_DATA && window.SCHOOL_SCI_SOC_DATA[subjectId] && window.SCHOOL_SCI_SOC_DATA[subjectId][g])
        ? window.SCHOOL_SCI_SOC_DATA[subjectId][g]
        : [];
    }
    return [];
  },

  getAllUnitsCount() {
    let count = 0;
    for (const s of this.SUBJECTS) {
      for (const g of [3, 4, 5, 6]) {
        count += this.getUnits(s.id, g).length;
      }
    }
    return count;
  },

  getUnitById(unitId) {
    for (const s of this.SUBJECTS) {
      for (const g of [3, 4, 5, 6]) {
        const found = this.getUnits(s.id, g).find(u => u.id === unitId);
        if (found) return found;
      }
    }
    return null;
  },

  getSubjectStatsForGrade(grade) {
    const st = this.getState();
    const result = {};
    for (const s of this.SUBJECTS) {
      const units = this.getUnits(s.id, grade);
      const stars = units.reduce((sum, u) => sum + (st.unitStars[u.id] || 0), 0);
      const maxStars = units.length * 3;
      const bossKey = `${s.id}-g${grade}`;
      result[s.id] = {
        stars,
        maxStars,
        completedUnits: units.filter(u => (st.unitStars[u.id] || 0) > 0).length,
        totalUnits: units.length,
        bossCleared: !!st.bossCleared[bossKey]
      };
    }
    return result;
  },

  getTotalStars() {
    const st = this.getState();
    return Object.values(st.unitStars).reduce((sum, v) => sum + (Number(v) || 0), 0);
  },

  shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  },

  prepareQuestion(rawQ, meta = {}) {
    const opts = Array.isArray(rawQ.options) ? rawQ.options.slice() : ['A', 'B', 'C', 'D'];
    const indexed = opts.map((text, origIdx) => ({ text, isCorrect: origIdx === rawQ.correct }));
    const shuffled = this.shuffleArray(indexed);
    const newCorrect = shuffled.findIndex(item => item.isCorrect);
    return {
      key: rawQ.id || `${meta.unitId || 'q'}-${String(rawQ.q || '').slice(0, 32)}`,
      subject: rawQ.subject || meta.subject || 'math',
      grade: rawQ.grade || meta.grade || 3,
      unitId: rawQ.unitId || meta.unitId || '',
      unitName: rawQ.unitName || meta.unitName || '',
      q: rawQ.q,
      options: shuffled.map(item => item.text),
      correct: newCorrect >= 0 ? newCorrect : 0,
      explain: rawQ.explain || '',
      hint: rawQ.hint || '',
      listenText: rawQ.listenText || ''
    };
  },

  // --------------------------------------------------------------------------
  // ACTIONS: NAVIGATION, GRADE, SUBJECT
  // --------------------------------------------------------------------------
  setGrade(grade) {
    const g = Number(grade);
    if (![3, 4, 5, 6].includes(g)) return;
    const st = this.getState();
    st.grade = g;
    this.expandedKeyPointsUnit = null;
    this.saveState();
    this.render();
  },

  selectSubject(subjectId, from3D = false) {
    if (!this.SUBJECTS.some(s => s.id === subjectId)) return;
    this.selectedSubject = subjectId;
    this.expandedKeyPointsUnit = null;
    if (!from3D && window.SchoolMap3D && typeof window.SchoolMap3D.rotateToSubject === 'function') {
      window.SchoolMap3D.rotateToSubject(subjectId, true);
    }
    if (this.subView === 'map') {
      this.updateMapPanelOnly();
    } else {
      this.subView = 'map';
      this.render();
    }
  },

  rotate3D(delta) {
    const idx = this.SUBJECTS.findIndex(s => s.id === this.selectedSubject);
    const nextIdx = (idx + delta + this.SUBJECTS.length) % this.SUBJECTS.length;
    this.selectSubject(this.SUBJECTS[nextIdx].id, false);
  },

  setSubView(view) {
    this.stopSpeech();
    if (view !== 'map' && window.SchoolMap3D && typeof window.SchoolMap3D.destroy === 'function') {
      window.SchoolMap3D.destroy();
    }
    this.subView = view;
    if (view === 'map') {
      this.session = null;
    }
    this.render();
  },

  toggleKeyPoints(unitId) {
    this.expandedKeyPointsUnit = this.expandedKeyPointsUnit === unitId ? null : unitId;
    this.updateMapPanelOnly();
  },

  // --------------------------------------------------------------------------
  // SPEECH / AUDIO (TTS FOR ZH-TW & EN-US)
  // --------------------------------------------------------------------------
  stopSpeech() {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  },

  speakText(text, lang = 'zh-TW') {
    if (!text) return;
    if (typeof window === 'undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(String(text));
      utter.lang = lang;
      utter.rate = lang.startsWith('en') ? 0.88 : 0.96;
      window.speechSynthesis.speak(utter);
    } catch (e) {}
  },

  // --------------------------------------------------------------------------
  // QUIZ SESSIONS: UNIT / BOSS / DAILY / WRONG-BANK
  // --------------------------------------------------------------------------
  startUnitQuiz(subjectId, unitId) {
    const st = this.getState();
    const grade = st.grade;
    const unit = this.getUnitById(unitId);
    if (!unit) return;

    let rawQuestions = [];
    if (subjectId === 'math' && window.SCHOOL_MATH_GEN) {
      rawQuestions = window.SCHOOL_MATH_GEN.generateBatch(unit.id, 5);
    } else if (Array.isArray(unit.questions)) {
      rawQuestions = this.shuffleArray(unit.questions).slice(0, 5);
    }
    if (!rawQuestions.length) return;

    const questions = rawQuestions.map(q => this.prepareQuestion(q, {
      subject: subjectId,
      grade: unit.grade || grade,
      unitId: unit.id,
      unitName: unit.name
    }));

    this.launchSession({
      mode: 'unit',
      subject: subjectId,
      grade: unit.grade || grade,
      unitId: unit.id,
      title: `${unit.icon || this.getSubjectMeta(subjectId).icon} ${unit.name}`,
      subtitle: `${unit.grade || grade}年級・單元挑戰 (${questions.length} 題)`,
      questions,
      bossMaxHp: 0,
      bossHp: 0,
      playerMaxHp: 0,
      playerHp: 0
    });
  },

  startBossBattle(subjectId) {
    const st = this.getState();
    const grade = st.grade;
    const meta = this.getSubjectMeta(subjectId);
    let rawQuestions = [];

    if (subjectId === 'math' && window.SCHOOL_MATH_GEN) {
      rawQuestions = window.SCHOOL_MATH_GEN.generateGradeBossBatch(grade, 8);
    } else {
      const units = this.getUnits(subjectId, grade);
      const pool = [];
      units.forEach((u) => {
        if (Array.isArray(u.questions)) {
          u.questions.forEach(q => pool.push({ ...q, unitId: u.id, unitName: u.name, subject: subjectId, grade }));
        }
      });
      rawQuestions = this.shuffleArray(pool).slice(0, 8);
    }
    if (!rawQuestions.length) return;

    const questions = rawQuestions.map(q => this.prepareQuestion(q, {
      subject: subjectId,
      grade,
      unitId: q.unitId || `${subjectId}-g${grade}`,
      unitName: q.unitName || meta.name
    }));

    this.launchSession({
      mode: 'boss',
      subject: subjectId,
      grade,
      bossKey: `${subjectId}-g${grade}`,
      title: `${meta.bossIcon} ${meta.bossName} 決戰！`,
      subtitle: `${grade}年級 ${meta.name}島 Boss 戰（答對造成傷害，小心 3 顆愛心！）`,
      questions,
      bossMaxHp: questions.length,
      bossHp: questions.length,
      playerMaxHp: 3,
      playerHp: 3
    });
  },

  startDailyArena() {
    const st = this.getState();
    const grade = st.grade;
    const picked = [];

    for (const s of this.SUBJECTS) {
      if (s.id === 'math' && window.SCHOOL_MATH_GEN) {
        const units = window.SCHOOL_MATH_GEN.getUnits(grade);
        if (units.length) {
          const u = units[Math.floor(Math.random() * units.length)];
          const mq = window.SCHOOL_MATH_GEN.generateQuestion(u.id);
          if (mq) picked.push(this.prepareQuestion(mq, { subject: 'math', grade, unitId: u.id, unitName: u.name }));
        }
      } else {
        const units = this.getUnits(s.id, grade);
        const pool = [];
        units.forEach(u => (u.questions || []).forEach(q => pool.push({ ...q, unitId: u.id, unitName: u.name })));
        if (pool.length) {
          const rq = pool[Math.floor(Math.random() * pool.length)];
          picked.push(this.prepareQuestion(rq, { subject: s.id, grade, unitId: rq.unitId, unitName: rq.unitName }));
        }
      }
    }
    // Add 1 extra Math question for a 6-question daily run
    if (window.SCHOOL_MATH_GEN) {
      const mUnits = window.SCHOOL_MATH_GEN.getUnits(grade);
      if (mUnits.length) {
        const u = mUnits[Math.floor(Math.random() * mUnits.length)];
        const mq = window.SCHOOL_MATH_GEN.generateQuestion(u.id);
        if (mq) picked.push(this.prepareQuestion(mq, { subject: 'math', grade, unitId: u.id, unitName: u.name }));
      }
    }
    if (!picked.length) return;

    const alreadyDone = st.dailyDate === this.todayKey() && st.dailyDone;
    this.launchSession({
      mode: 'daily',
      subject: 'mixed',
      grade,
      title: '🔥 每日全科修練場',
      subtitle: alreadyDone
        ? `${grade}年級五科綜合練習（今日雙倍獎勵已領，可繼續練功！）`
        : `${grade}年級五科綜合挑戰 — 過關領取 2× 經驗值與金幣！`,
      questions: this.shuffleArray(picked),
      bossMaxHp: 0,
      bossHp: 0,
      playerMaxHp: 0,
      playerHp: 0
    });
  },

  startWrongReview(filterSubject = 'all') {
    const st = this.getState();
    const list = filterSubject === 'all'
      ? st.wrongBank
      : st.wrongBank.filter(w => w.subject === filterSubject);
    if (!list.length) {
      if (window.UIModal && window.UIModal.toast) {
        window.UIModal.toast('🎉 錯題本目前空空的，太厲害了！', 'success');
      }
      return;
    }
    const questions = this.shuffleArray(list).slice(0, 8).map(item => this.prepareQuestion({
      id: item.key,
      subject: item.subject,
      grade: item.grade,
      unitId: item.unitId,
      unitName: item.unitName,
      q: item.q,
      options: item.options,
      correct: item.correct,
      explain: item.explain,
      hint: item.hint,
      listenText: item.listenText
    }, item));

    this.launchSession({
      mode: 'wrong',
      subject: filterSubject,
      grade: st.grade,
      title: '📕 錯題特訓消除戰',
      subtitle: `答對就能把題目從錯題本裡消滅！（本次 ${questions.length} 題）`,
      questions,
      bossMaxHp: 0,
      bossHp: 0,
      playerMaxHp: 0,
      playerHp: 0
    });
  },

  launchSession(cfg) {
    this.stopSpeech();
    if (window.SchoolMap3D && typeof window.SchoolMap3D.destroy === 'function') {
      window.SchoolMap3D.destroy();
    }
    this.session = {
      ...cfg,
      index: 0,
      selectedIdx: null,
      answered: false,
      showHint: false,
      correctCount: 0,
      wrongCount: 0,
      combo: 0,
      maxCombo: 0,
      clearedWrongs: 0,
      finished: false,
      defeated: false,
      rewards: null
    };
    this.subView = 'quiz';
    this.render();
  },

  recordWrongQuestion(qObj) {
    const st = this.getState();
    const existsIdx = st.wrongBank.findIndex(w => w.key === qObj.key || w.q === qObj.q);
    const entry = {
      key: qObj.key,
      subject: qObj.subject,
      grade: qObj.grade,
      unitId: qObj.unitId,
      unitName: qObj.unitName,
      q: qObj.q,
      options: qObj.options.slice(),
      correct: qObj.correct,
      explain: qObj.explain,
      hint: qObj.hint || '',
      listenText: qObj.listenText || '',
      addedAt: new Date().toISOString()
    };
    if (existsIdx >= 0) {
      st.wrongBank[existsIdx] = entry;
    } else {
      st.wrongBank.push(entry);
      if (st.wrongBank.length > 60) st.wrongBank = st.wrongBank.slice(-60);
    }
  },

  removeWrongQuestion(qObj) {
    const st = this.getState();
    const before = st.wrongBank.length;
    st.wrongBank = st.wrongBank.filter(w => w.key !== qObj.key && w.q !== qObj.q);
    return st.wrongBank.length < before;
  },

  toggleHint() {
    if (!this.session || this.session.finished) return;
    this.session.showHint = !this.session.showHint;
    this.render();
  },

  answerQuestion(optIdx) {
    const s = this.session;
    if (!s || s.answered || s.finished) return;
    const qObj = s.questions[s.index];
    if (!qObj) return;

    s.selectedIdx = optIdx;
    s.answered = true;
    const isCorrect = optIdx === qObj.correct;

    if (isCorrect) {
      s.correctCount += 1;
      s.combo += 1;
      if (s.combo > s.maxCombo) s.maxCombo = s.combo;
      if (s.mode === 'boss' && s.bossHp > 0) {
        s.bossHp = Math.max(0, s.bossHp - 1);
      }
      if (s.mode === 'wrong') {
        if (this.removeWrongQuestion(qObj)) s.clearedWrongs += 1;
      }
      if (window.AppState && typeof window.AppState.playSuccessSound === 'function') {
        window.AppState.playSuccessSound();
      }
    } else {
      s.wrongCount += 1;
      s.combo = 0;
      if (s.mode === 'boss' && s.playerHp > 0) {
        s.playerHp = Math.max(0, s.playerHp - 1);
      }
      this.recordWrongQuestion(qObj);
    }

    this.saveState();
    this.render();
  },

  nextQuestion() {
    const s = this.session;
    if (!s || !s.answered) return;
    this.stopSpeech();

    // Check Boss defeat (player lost all hearts)
    if (s.mode === 'boss' && s.playerHp <= 0) {
      s.defeated = true;
      this.finishSession();
      return;
    }

    if (s.index + 1 >= s.questions.length) {
      this.finishSession();
    } else {
      s.index += 1;
      s.selectedIdx = null;
      s.answered = false;
      s.showHint = false;
      this.render();
    }
  },

  finishSession() {
    const s = this.session;
    if (!s || s.finished) return;
    s.finished = true;

    const st = this.getState();
    const profile = window.AppState ? window.AppState.getProfile() : null;
    const total = s.questions.length || 1;
    const ratio = s.correctCount / total;
    const stars = s.defeated ? 0 : (ratio >= 0.9 ? 3 : ratio >= 0.65 ? 2 : (s.correctCount > 0 ? 1 : 0));

    let xpEarned = s.correctCount * 15;
    let coinsEarned = s.correctCount * 4;
    let bonusNote = '';

    if (s.mode === 'unit' && stars > 0) {
      const prev = st.unitStars[s.unitId] || 0;
      if (stars > prev) st.unitStars[s.unitId] = stars;
      xpEarned += stars * 15;
      coinsEarned += 10 + stars * 5;
    } else if (s.mode === 'boss') {
      if (!s.defeated && stars >= 1) {
        st.bossCleared[s.bossKey] = { stars, date: this.todayKey() };
        xpEarned += 100;
        coinsEarned += 45;
        bonusNote = '👑 成功擊敗大魔王！';
      } else {
        xpEarned = Math.max(15, s.correctCount * 10);
        coinsEarned = Math.max(5, s.correctCount * 3);
        bonusNote = '💪 差一點點！去錯題本複習再來復仇吧！';
      }
    } else if (s.mode === 'daily') {
      const isFirstToday = !(st.dailyDate === this.todayKey() && st.dailyDone);
      if (isFirstToday && s.correctCount > 0) {
        st.dailyDate = this.todayKey();
        st.dailyDone = true;
        xpEarned = xpEarned * 2 + 40;
        coinsEarned = coinsEarned * 2 + 15;
        bonusNote = '🔥 今日 2× 雙倍修練獎勵已發放！';
      }
    } else if (s.mode === 'wrong') {
      xpEarned += s.clearedWrongs * 10;
      coinsEarned += s.clearedWrongs * 5;
      bonusNote = s.clearedWrongs > 0 ? `🧹 成功消滅 ${s.clearedWrongs} 題錯題！` : '繼續加油，把錯題通通消滅！';
    }

    st.coins += coinsEarned;
    st.schoolXp += xpEarned;
    st.totalCorrect += s.correctCount;
    if (profile) {
      profile.xp = (profile.xp || 0) + xpEarned;
    }

    s.rewards = { stars, xpEarned, coinsEarned, bonusNote };
    this.saveState();
    if (window.AppState && typeof window.AppState.renderHeader === 'function') {
      window.AppState.renderHeader();
    }
    if (!s.defeated && stars >= 2 && window.AppState && typeof window.AppState.triggerLessonCelebration === 'function') {
      window.AppState.triggerLessonCelebration(xpEarned);
    }
    this.render();
  },

  replaySession() {
    const s = this.session;
    if (!s) return;
    if (s.mode === 'unit') this.startUnitQuiz(s.subject, s.unitId);
    else if (s.mode === 'boss') this.startBossBattle(s.subject);
    else if (s.mode === 'daily') this.startDailyArena();
    else if (s.mode === 'wrong') this.startWrongReview(s.subject);
  },

  // --------------------------------------------------------------------------
  // PET GACHA
  // --------------------------------------------------------------------------
  rollGacha() {
    const st = this.getState();
    if (st.coins < this.GACHA_COST) {
      if (window.UIModal && window.UIModal.toast) {
        window.UIModal.toast(`🪙 需要 ${this.GACHA_COST} 金幣才能扭蛋喔！（目前 ${st.coins} 金幣）`, 'info');
      }
      return;
    }
    st.coins -= this.GACHA_COST;

    // Weighted rarity roll: 50% common, 30% rare, 14% epic, 6% legendary
    const r = Math.random();
    const bucket = r < 0.50 ? 'common' : r < 0.80 ? 'rare' : r < 0.94 ? 'epic' : 'legendary';
    const pool = this.PETS.filter(p => p.rarity === bucket);
    const chosen = pool[Math.floor(Math.random() * pool.length)] || this.PETS[0];

    const isNew = !st.pets.includes(chosen.id);
    let refund = 0;
    if (isNew) {
      st.pets.push(chosen.id);
      st.activePet = chosen.id;
    } else {
      refund = 15;
      st.coins += refund;
    }

    this.lastGachaResult = { pet: chosen, isNew, refund };
    this.saveState();
    if (window.AppState && typeof window.AppState.playSuccessSound === 'function') {
      window.AppState.playSuccessSound();
    }
    this.render();
  },

  equipPet(petId) {
    const st = this.getState();
    if (!st.pets.includes(petId)) return;
    st.activePet = petId;
    this.saveState();
    this.render();
  },

  clearWrongFilter(subject) {
    this.wrongFilter = subject;
    this.render();
  },

  removeSingleWrong(key) {
    const st = this.getState();
    st.wrongBank = st.wrongBank.filter(w => w.key !== key);
    this.saveState();
    this.render();
  },

  // --------------------------------------------------------------------------
  // RENDERING
  // --------------------------------------------------------------------------
  render(targetEl) {
    const mainEl = targetEl || document.getElementById('app-main');
    if (!mainEl) return;

    if (this.subView === 'quiz' && this.session) {
      mainEl.innerHTML = this.renderQuizView();
      return;
    }
    if (this.subView === 'wrong') {
      mainEl.innerHTML = this.renderWrongBankView();
      return;
    }
    if (this.subView === 'gacha') {
      mainEl.innerHTML = this.renderGachaView();
      return;
    }
    if (this.subView === 'train') {
      mainEl.innerHTML = this.renderTrainView();
      return;
    }

    mainEl.innerHTML = this.renderMapView();
    this.mount3DScene();
  },

  mount3DScene() {
    const mountEl = document.getElementById('school-3d-canvas');
    if (!mountEl || !window.SchoolMap3D) return;
    const st = this.getState();
    const stats = this.getSubjectStatsForGrade(st.grade);
    window.SchoolMap3D.mount('school-3d-canvas', {
      selectedSubject: this.selectedSubject,
      subjectStats: stats,
      grade: st.grade,
      onSelectSubject: (subId) => {
        this.selectSubject(subId, true);
      }
    });
  },

  updateMapPanelOnly() {
    const panelEl = document.getElementById('school-subject-panel');
    const chipsEl = document.getElementById('school-subject-chips');
    if (!panelEl) {
      this.render();
      return;
    }
    const st = this.getState();
    const stats = this.getSubjectStatsForGrade(st.grade);
    if (chipsEl) {
      chipsEl.innerHTML = this.renderSubjectChipsHtml(stats);
    }
    panelEl.innerHTML = this.renderSelectedSubjectPanelHtml(st, stats);
    if (window.SchoolMap3D && typeof window.SchoolMap3D.updateStats === 'function') {
      window.SchoolMap3D.updateStats(stats, st.grade);
    }
  },

  renderHudBar(st) {
    const profile = window.AppState ? window.AppState.getProfile() : { avatar: '🦊', name: '探險家' };
    const rank = this.getRank(st.schoolXp);
    const pet = this.getPetMeta(st.activePet);
    const totalStars = this.getTotalStars();
    const dailyDoneToday = st.dailyDate === this.todayKey() && st.dailyDone;

    return `
      <div class="school-hud-bar">
        <div class="school-hud-left">
          <div class="school-hud-avatar">${profile.avatar}</div>
          <div>
            <div class="school-hud-name">
              ${this.esc(profile.name)}
              <span class="school-rank-pill">Lv.${rank.lv} ${rank.title}</span>
            </div>
            <div class="school-hud-sub">
              學伴：${pet.icon} ${pet.name} ・ 108 課綱國小三～六年級全科浮空島
            </div>
          </div>
        </div>

        <div class="school-hud-stats">
          <span class="school-stat-chip">⭐ ${totalStars} 顆星</span>
          <span class="school-stat-chip school-coin-chip">🪙 ${st.coins} 金幣</span>
          <span class="school-stat-chip">✅ 答對 ${st.totalCorrect} 題</span>
        </div>
      </div>

      <div class="school-toolbar">
        <div class="school-grade-pills" role="tablist" aria-label="年級切換">
          ${this.GRADES.map(g => `
            <button type="button"
                    class="school-grade-btn ${st.grade === g.grade ? 'active' : ''}"
                    data-grade="${g.grade}"
                    onclick="window.SchoolAdventure.setGrade(${g.grade})">
              ${g.label} <span class="en-sub">${g.labelEn}</span>
            </button>
          `).join('')}
        </div>

        <div class="school-action-pills">
          <button type="button" class="school-action-btn school-daily-btn ${dailyDoneToday ? 'done' : ''}"
                  onclick="window.SchoolAdventure.startDailyArena()">
            🔥 每日修練場 <span class="school-badge-tag">${dailyDoneToday ? '已領' : 'EXP ×2'}</span>
          </button>
          <button type="button" class="school-action-btn"
                  onclick="window.SchoolAdventure.setSubView('train')">
            🎯 專項修練
          </button>
          <button type="button" class="school-action-btn"
                  onclick="window.SchoolAdventure.setSubView('wrong')">
            📕 錯題本 <span class="school-badge-tag">${st.wrongBank.length}</span>
          </button>
          <button type="button" class="school-action-btn"
                  onclick="window.SchoolAdventure.setSubView('gacha')">
            🥚 寵物扭蛋 <span class="school-badge-tag">${st.pets.length}/${this.PETS.length}</span>
          </button>
        </div>
      </div>
    `;
  },

  renderSubjectChipsHtml(stats) {
    return this.SUBJECTS.map((s) => {
      const stInfo = stats[s.id] || { stars: 0, maxStars: 12, bossCleared: false };
      return `
        <button type="button"
                class="school-subject-chip ${this.selectedSubject === s.id ? 'active' : ''}"
                style="--sub-color: ${s.color};"
                data-subject="${s.id}"
                onclick="window.SchoolAdventure.selectSubject('${s.id}')">
          <span>${s.icon} ${s.name}</span>
          <span class="school-chip-stars">⭐${stInfo.stars}/${stInfo.maxStars}${stInfo.bossCleared ? ' 👑' : ''}</span>
        </button>
      `;
    }).join('');
  },

  renderSelectedSubjectPanelHtml(st, stats) {
    const meta = this.getSubjectMeta(this.selectedSubject);
    const units = this.getUnits(meta.id, st.grade);
    const sStat = stats[meta.id] || { stars: 0, maxStars: units.length * 3, bossCleared: false };
    const bossKey = `${meta.id}-g${st.grade}`;
    const bossRecord = st.bossCleared[bossKey];

    return `
      <div class="school-subject-card" style="--sub-color: ${meta.color};">
        <div class="school-subject-head">
          <div>
            <div class="school-subject-kicker">${st.grade}年級・${meta.islandName} <span class="en-sub">${meta.nameEn}</span></div>
            <h2 class="school-subject-title">${meta.icon} ${meta.name}冒險島</h2>
            <p class="school-subject-blurb">${meta.blurb}</p>
          </div>
          <div class="school-subject-progress">
            <div class="school-progress-stars">⭐ ${sStat.stars} / ${sStat.maxStars}</div>
            <div class="school-progress-sub">已過關 ${sStat.completedUnits} / ${sStat.totalUnits} 單元</div>
          </div>
        </div>

        <div class="school-units-grid">
          ${units.map((u, idx) => {
            const earned = st.unitStars[u.id] || 0;
            const starsHtml = [1, 2, 3].map(n => `<span class="${n <= earned ? 'star-on' : 'star-off'}">★</span>`).join('');
            const isOpen = this.expandedKeyPointsUnit === u.id;
            return `
              <div class="school-unit-card ${earned > 0 ? 'completed' : ''}">
                <div class="school-unit-top">
                  <span class="school-unit-num">單元 ${u.unitNum || idx + 1}</span>
                  <div class="school-unit-stars" aria-label="${earned}顆星">${starsHtml}</div>
                </div>
                <div class="school-unit-name">${u.icon || meta.icon} ${this.esc(u.name)}</div>
                <div class="school-unit-en en-sub">${this.esc(u.nameEn || '')}</div>
                <p class="school-unit-summary">${this.esc(u.summary || '')}</p>
                ${isOpen && Array.isArray(u.keyPoints) && u.keyPoints.length ? `
                  <div class="school-keypoints-box">
                    <div class="school-keypoints-title">📝 單元重點小抄：</div>
                    <ul>
                      ${u.keyPoints.map(kp => `<li>${this.esc(kp)}</li>`).join('')}
                    </ul>
                  </div>
                ` : ''}
                <div class="school-unit-actions">
                  ${Array.isArray(u.keyPoints) && u.keyPoints.length ? `
                    <button type="button" class="btn-secondary school-mini-btn"
                            onclick="window.SchoolAdventure.toggleKeyPoints('${u.id}')">
                      ${isOpen ? '🙈 收起重點' : '📝 看重點'}
                    </button>
                  ` : ''}
                  <button type="button" class="btn-primary school-mini-btn"
                          onclick="window.SchoolAdventure.startUnitQuiz('${meta.id}', '${u.id}')">
                    ${meta.id === 'math' ? '♾️ 無限刷題' : (earned > 0 ? '🔁 再挑戰' : '▶️ 開始闖關')}
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="school-boss-banner ${bossRecord ? 'cleared' : ''}">
          <div class="school-boss-info">
            <div class="school-boss-icon">${meta.bossIcon}</div>
            <div>
              <div class="school-boss-title">
                👑 ${st.grade}年級 Boss：${meta.bossName}
                ${bossRecord ? `<span class="school-boss-cleared-tag">✅ 已擊敗 (⭐${bossRecord.stars})</span>` : ''}
              </div>
              <div class="school-boss-desc">
                8 題全單元綜合決戰！你有 3 顆愛心 ❤️❤️❤️，擊敗魔王獲得 <strong>+100 XP & +45 🪙 金幣</strong>！
              </div>
            </div>
          </div>
          <button type="button" class="btn-primary school-boss-btn"
                  onclick="window.SchoolAdventure.startBossBattle('${meta.id}')">
            ⚔️ 挑戰大魔王
          </button>
        </div>
      </div>
    `;
  },

  renderMapView() {
    const st = this.getState();
    const stats = this.getSubjectStatsForGrade(st.grade);

    return `
      <section class="school-adventure-wrap">
        ${this.renderHudBar(st)}

        <div class="school-3d-stage-card">
          <div class="school-3d-header">
            <div>
              <strong>🏝️ ${st.grade}年級五科浮空島地圖</strong>
              <span class="school-3d-hint">（左右拖曳旋轉島嶼，點擊島嶼切換科目！）</span>
            </div>
            <div class="school-3d-controls">
              <button type="button" class="btn-secondary school-spin-btn"
                      onclick="window.SchoolAdventure.rotate3D(-1)" aria-label="上一座島">◀ 上一座</button>
              <button type="button" class="btn-secondary school-spin-btn"
                      onclick="window.SchoolAdventure.rotate3D(1)" aria-label="下一座島">下一座 ▶</button>
            </div>
          </div>
          <div id="school-3d-canvas" class="school-3d-canvas" aria-label="3D 國小五科浮空島地圖">
            <div class="skeleton skeleton-island"></div>
          </div>
          <div id="school-subject-chips" class="school-subject-chips">
            ${this.renderSubjectChipsHtml(stats)}
          </div>
        </div>

        <div id="school-subject-panel">
          ${this.renderSelectedSubjectPanelHtml(st, stats)}
        </div>
      </section>
    `;
  },

  renderQuizView() {
    const s = this.session;
    if (!s) return '';

    if (s.finished) {
      const r = s.rewards || { stars: 0, xpEarned: 0, coinsEarned: 0, bonusNote: '' };
      const starsHtml = [1, 2, 3].map(n => `<span class="${n <= r.stars ? 'star-on' : 'star-off'}">★</span>`).join('');
      return `
        <section class="school-adventure-wrap">
          <div class="school-result-card ${s.defeated ? 'defeated' : 'victory'}">
            <div class="school-result-emoji">${s.defeated ? '💥' : (r.stars === 3 ? '🏆' : '🎉')}</div>
            <h2 class="school-result-title">
              ${s.defeated ? '愛心歸零！差一點就贏了！' : `${this.esc(s.title)} — 挑戰完成！`}
            </h2>
            <div class="school-result-stars">${starsHtml}</div>
            ${r.bonusNote ? `<div class="school-result-bonus">${this.esc(r.bonusNote)}</div>` : ''}
            <div class="school-result-stats">
              <div class="school-result-stat"><span>答對題數</span><strong>${s.correctCount} / ${s.questions.length}</strong></div>
              <div class="school-result-stat"><span>最高連擊</span><strong>🔥 ${s.maxCombo}</strong></div>
              <div class="school-result-stat"><span>獲得經驗</span><strong>+${r.xpEarned} XP</strong></div>
              <div class="school-result-stat"><span>獲得金幣</span><strong>+${r.coinsEarned} 🪙</strong></div>
            </div>
            <div class="school-result-actions">
              <button type="button" class="btn-secondary" onclick="window.SchoolAdventure.setSubView('map')">
                🏝️ 回到浮空島
              </button>
              ${this.getState().wrongBank.length > 0 ? `
                <button type="button" class="btn-secondary" onclick="window.SchoolAdventure.setSubView('wrong')">
                  📕 看錯題本 (${this.getState().wrongBank.length})
                </button>
              ` : ''}
              <button type="button" class="btn-primary" onclick="window.SchoolAdventure.replaySession()">
                ${s.subject === 'math' ? '♾️ 再刷全新題目' : '🔁 再挑戰一次'}
              </button>
            </div>
          </div>
        </section>
      `;
    }

    const qObj = s.questions[s.index];
    const subMeta = this.getSubjectMeta(qObj.subject);
    const pct = Math.round(((s.index + (s.answered ? 1 : 0)) / s.questions.length) * 100);
    const isCorrect = s.answered && s.selectedIdx === qObj.correct;

    return `
      <section class="school-adventure-wrap">
        <div class="school-quiz-card" style="--sub-color: ${subMeta.color};">
          <div class="school-quiz-top">
            <button type="button" class="btn-secondary school-mini-btn" onclick="window.SchoolAdventure.setSubView('map')">
              ← 返回浮空島
            </button>
            <div class="school-quiz-title-wrap">
              <div class="school-quiz-title">${this.esc(s.title)}</div>
              <div class="school-quiz-sub">${this.esc(s.subtitle)}</div>
            </div>
            <div class="school-quiz-counter">
              第 <strong>${s.index + 1}</strong> / ${s.questions.length} 題
              ${s.combo >= 2 ? `<span class="school-combo-pill">🔥 連對 x${s.combo}</span>` : ''}
            </div>
          </div>

          <div class="school-progress-track">
            <div class="school-progress-fill" style="width:${pct}%"></div>
          </div>

          ${s.mode === 'boss' ? `
            <div class="school-boss-hud">
              <div class="school-boss-hp-wrap">
                <span>${subMeta.bossIcon} ${subMeta.bossName} HP：${s.bossHp} / ${s.bossMaxHp}</span>
                <div class="school-boss-hp-bar">
                  <div class="school-boss-hp-fill" style="width:${Math.round((s.bossHp / s.bossMaxHp) * 100)}%"></div>
                </div>
              </div>
              <div class="school-player-hearts" aria-label="剩餘愛心">
                ${Array.from({ length: s.playerMaxHp }, (_, i) => i < s.playerHp ? '❤️' : '🖤').join('')}
              </div>
            </div>
          ` : ''}

          <div class="school-q-meta">
            <span class="school-q-tag" style="background:${subMeta.color};">${subMeta.icon} ${qObj.grade}年級・${subMeta.name}</span>
            ${qObj.unitName ? `<span class="school-q-unit">${this.esc(qObj.unitName)}</span>` : ''}
          </div>

          <div class="school-q-text">${this.esc(qObj.q)}</div>

          <div class="school-q-tools">
            <button type="button" class="btn-secondary school-mini-btn"
                    onclick="window.SchoolAdventure.speakText(window.SchoolAdventure.session.questions[window.SchoolAdventure.session.index].q, 'zh-TW')">
              🔊 朗讀題目
            </button>
            ${qObj.listenText ? `
              <button type="button" class="btn-primary school-mini-btn school-listen-btn"
                      onclick="window.SchoolAdventure.speakText(window.SchoolAdventure.session.questions[window.SchoolAdventure.session.index].listenText, 'en-US')">
                🎧 聽英文發音
              </button>
            ` : ''}
            ${qObj.hint && !s.answered ? `
              <button type="button" class="btn-secondary school-mini-btn"
                      onclick="window.SchoolAdventure.toggleHint()">
                💡 ${s.showHint ? '隱藏提示' : '看小提示'}
              </button>
            ` : ''}
          </div>

          ${s.showHint && qObj.hint && !s.answered ? `
            <div class="school-hint-box">💡 提示：${this.esc(qObj.hint)}</div>
          ` : ''}

          <div class="school-options-grid">
            ${qObj.options.map((opt, idx) => {
              let cls = 'school-option-btn';
              if (s.answered) {
                if (idx === qObj.correct) cls += ' is-correct';
                else if (idx === s.selectedIdx) cls += ' is-wrong';
              }
              const letter = ['A', 'B', 'C', 'D'][idx] || String(idx + 1);
              return `
                <button type="button"
                        class="${cls}"
                        ${s.answered ? 'disabled' : ''}
                        onclick="window.SchoolAdventure.answerQuestion(${idx})">
                  <span class="school-opt-letter">${letter}</span>
                  <span class="school-opt-text">${this.esc(opt)}</span>
                </button>
              `;
            }).join('')}
          </div>

          ${s.answered ? `
            <div class="school-feedback-box ${isCorrect ? 'ok' : 'err'}">
              <div class="school-feedback-head">
                ${isCorrect ? '🎉 答對了！太棒了！' : '📝 沒關係，已自動收進「錯題本」幫你記住！'}
              </div>
              <div class="school-feedback-explain">${this.esc(qObj.explain)}</div>
              <button type="button" class="btn-primary school-next-btn"
                      onclick="window.SchoolAdventure.nextQuestion()">
                ${s.index + 1 >= s.questions.length || (s.mode === 'boss' && s.playerHp <= 0) ? '🏁 看結算成績' : '下一題 →'}
              </button>
            </div>
          ` : ''}
        </div>
      </section>
    `;
  },

  renderWrongBankView() {
    const st = this.getState();
    const list = this.wrongFilter === 'all'
      ? st.wrongBank
      : st.wrongBank.filter(w => w.subject === this.wrongFilter);

    return `
      <section class="school-adventure-wrap">
        <div class="school-subview-card">
          <div class="school-subview-head">
            <div>
              <button type="button" class="btn-secondary school-mini-btn" onclick="window.SchoolAdventure.setSubView('map')">
                ← 返回浮空島
              </button>
              <h2 class="school-subview-title">📕 錯題本 (${st.wrongBank.length} 題)</h2>
              <p class="school-subview-desc">答錯的題目會自動收集在這裡，挑戰「錯題特訓」答對一次就能消滅它！</p>
            </div>
            ${list.length > 0 ? `
              <button type="button" class="btn-primary"
                      onclick="window.SchoolAdventure.startWrongReview('${this.wrongFilter}')">
                🔁 開始錯題特訓 (${Math.min(list.length, 8)} 題)
              </button>
            ` : ''}
          </div>

          <div class="school-filter-pills">
            <button type="button" class="school-filter-btn ${this.wrongFilter === 'all' ? 'active' : ''}"
                    onclick="window.SchoolAdventure.clearWrongFilter('all')">全部 (${st.wrongBank.length})</button>
            ${this.SUBJECTS.map(s => {
              const cnt = st.wrongBank.filter(w => w.subject === s.id).length;
              return `
                <button type="button" class="school-filter-btn ${this.wrongFilter === s.id ? 'active' : ''}"
                        onclick="window.SchoolAdventure.clearWrongFilter('${s.id}')">${s.icon} ${s.name} (${cnt})</button>
              `;
            }).join('')}
          </div>

          ${list.length === 0 ? `
            <div class="school-empty-state">
              <div class="school-empty-emoji">🌟</div>
              <div>目前沒有任何錯題，太優秀啦！</div>
            </div>
          ` : `
            <div class="school-wrong-list">
              ${list.slice().reverse().map(item => {
                const sm = this.getSubjectMeta(item.subject);
                const ansText = item.options && item.options[item.correct] ? item.options[item.correct] : '';
                return `
                  <div class="school-wrong-item">
                    <div class="school-wrong-item-top">
                      <span class="school-q-tag" style="background:${sm.color};">${sm.icon} ${item.grade}年級・${sm.name}</span>
                      <span class="school-q-unit">${this.esc(item.unitName || '')}</span>
                      <button type="button" class="school-remove-wrong-btn"
                              onclick="window.SchoolAdventure.removeSingleWrong('${this.esc(item.key)}')"
                              title="我已經學會了，移除這題">✓ 已學會</button>
                    </div>
                    <div class="school-wrong-q">${this.esc(item.q)}</div>
                    <div class="school-wrong-ans">✅ 正確答案：<strong>${this.esc(ansText)}</strong></div>
                    <div class="school-wrong-exp">💡 ${this.esc(item.explain || '')}</div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      </section>
    `;
  },

  renderGachaView() {
    const st = this.getState();
    const res = this.lastGachaResult;
    const activePet = this.getPetMeta(st.activePet);

    return `
      <section class="school-adventure-wrap">
        <div class="school-subview-card">
          <div class="school-subview-head">
            <div>
              <button type="button" class="btn-secondary school-mini-btn" onclick="window.SchoolAdventure.setSubView('map')">
                ← 返回浮空島
              </button>
              <h2 class="school-subview-title">🥚 學伴寵物扭蛋機</h2>
              <p class="school-subview-desc">闖關存金幣，收集 12 隻可愛的學習小精靈陪你一起冒險！（重複會退還 15 🪙）</p>
            </div>
            <div class="school-gacha-wallet">
              <div>目前金幣：<strong>🪙 ${st.coins}</strong></div>
              <div>目前出戰：${activePet.icon} ${activePet.name}</div>
            </div>
          </div>

          <div class="school-gacha-stage">
            <div class="school-gacha-egg">${res ? res.pet.icon : '🥚'}</div>
            ${res ? `
              <div class="school-gacha-banner rarity-${res.pet.rarity}">
                <strong>${res.isNew ? '✨ 獲得新學伴！' : '🔁 已有學伴（退還 +15 🪙）'}</strong>
                <div>${res.pet.icon} ${res.pet.name}（${res.pet.rarityLabel}）— ${res.pet.desc}</div>
              </div>
            ` : `
              <div class="school-gacha-prompt">每次扭蛋花費 <strong>${this.GACHA_COST} 🪙</strong>，有機會孵出傳說級神獸！</div>
            `}
            <button type="button" class="btn-primary school-gacha-btn"
                    ${st.coins < this.GACHA_COST ? 'disabled' : ''}
                    onclick="window.SchoolAdventure.rollGacha()">
              🎲 扭一次蛋（${this.GACHA_COST} 🪙）
            </button>
          </div>

          <div class="school-pets-grid">
            ${this.PETS.map(pet => {
              const owned = st.pets.includes(pet.id);
              const equipped = st.activePet === pet.id;
              return `
                <div class="school-pet-card ${owned ? 'owned' : 'locked'} ${equipped ? 'equipped' : ''} rarity-${pet.rarity}">
                  <div class="school-pet-rarity">${pet.rarityLabel}</div>
                  <div class="school-pet-icon">${owned ? pet.icon : '❓'}</div>
                  <div class="school-pet-name">${owned ? pet.name : '未解鎖'}</div>
                  <div class="school-pet-desc">${owned ? pet.desc : '透過扭蛋機率獲得'}</div>
                  ${owned ? `
                    <button type="button" class="btn-secondary school-mini-btn"
                            ${equipped ? 'disabled' : ''}
                            onclick="window.SchoolAdventure.equipPet('${pet.id}')">
                      ${equipped ? '✅ 陪伴中' : '選為學伴'}
                    </button>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </section>
    `;
  },

  renderTrainView() {
    const st = this.getState();
    return `
      <section class="school-adventure-wrap">
        <div class="school-subview-card">
          <div class="school-subview-head">
            <div>
              <button type="button" class="btn-secondary school-mini-btn" onclick="window.SchoolAdventure.setSubView('map')">
                ← 返回浮空島
              </button>
              <h2 class="school-subview-title">🎯 專項修練室（${st.grade}年級全單元）</h2>
              <p class="school-subview-desc">考試前想特別加強某一個單元？直接在這裡點選開練！</p>
            </div>
            <div class="school-grade-pills">
              ${this.GRADES.map(g => `
                <button type="button" class="school-grade-btn ${st.grade === g.grade ? 'active' : ''}"
                        onclick="window.SchoolAdventure.setGrade(${g.grade})">${g.label}</button>
              `).join('')}
            </div>
          </div>

          <div class="school-train-sections">
            ${this.SUBJECTS.map(s => {
              const units = this.getUnits(s.id, st.grade);
              return `
                <div class="school-train-group" style="--sub-color: ${s.color};">
                  <h3>${s.icon} ${st.grade}年級 ${s.name}</h3>
                  <div class="school-train-chips">
                    ${units.map(u => {
                      const stars = st.unitStars[u.id] || 0;
                      return `
                        <button type="button" class="school-train-unit-btn"
                                onclick="window.SchoolAdventure.startUnitQuiz('${s.id}', '${u.id}')">
                          <span>${u.icon || s.icon} ${this.esc(u.name)}</span>
                          <span class="school-train-stars">${stars > 0 ? '⭐'.repeat(stars) : '未挑戰'}</span>
                        </button>
                      `;
                    }).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </section>
    `;
  }
};
