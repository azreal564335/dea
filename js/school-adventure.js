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
      color: '#f43f5e',
      islandName: '文字森林',
      bossName: '文字大魔王',
      bossIcon: '👹',
      blurb: '字音字形、成語修辭與閱讀理解'
    },
    {
      id: 'math',
      name: '數學',
      nameEn: 'Math',
      icon: '📐',
      color: '#3b82f6',
      islandName: '數字火山',
      bossName: '數字大魔王',
      bossIcon: '🌋',
      blurb: '四則、分數、幾何與速率（無限出題！）'
    },
    {
      id: 'english',
      name: '英文',
      nameEn: 'English',
      icon: '🔤',
      color: '#8b5cf6',
      islandName: 'ABC 字母島',
      bossName: '字母大魔王',
      bossIcon: '🐙',
      blurb: '單字、句型、英文發音聽力與對話'
    },
    {
      id: 'science',
      name: '自然',
      nameEn: 'Science',
      icon: '🔬',
      color: '#10b981',
      islandName: '探險叢林',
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
      islandName: '寶島城堡',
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
  selectedSubject: 'chinese',
  wrongFilter: 'all',
  expandedKeyPointsUnit: null,
  activeSheet: null, // null | 'units' | 'tasks' | 'leaderboard' | 'more'
  _eventsBound: false,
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
      totalCorrect: 0,
      seenTrain: false,
      wrongFixed: 0,
      todayCorrectDate: '',
      todayCorrect: 0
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
      totalCorrect: (typeof raw.totalCorrect === 'number' && Number.isFinite(raw.totalCorrect) && raw.totalCorrect >= 0) ? Math.floor(raw.totalCorrect) : 0,
      seenTrain: !!raw.seenTrain,
      wrongFixed: (typeof raw.wrongFixed === 'number' && Number.isFinite(raw.wrongFixed) && raw.wrongFixed >= 0) ? Math.floor(raw.wrongFixed) : 0,
      todayCorrectDate: typeof raw.todayCorrectDate === 'string' ? raw.todayCorrectDate.slice(0, 16) : '',
      todayCorrect: (typeof raw.todayCorrect === 'number' && Number.isFinite(raw.todayCorrect) && raw.todayCorrect >= 0) ? Math.floor(raw.todayCorrect) : 0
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
    const tk = this.todayKey();
    if (p.school.dailyDate && p.school.dailyDate !== tk) {
      p.school.dailyDone = false;
    }
    if (p.school.todayCorrectDate && p.school.todayCorrectDate !== tk) {
      p.school.todayCorrect = 0;
    }
    return p.school;
  },

  getTodayCorrect(st) {
    const s = st || this.getState();
    return s.todayCorrectDate === this.todayKey() ? (s.todayCorrect || 0) : 0;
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

  RANKS: [
    { min: 0, lv: 1, title: '🎒 書包新手' },
    { min: 120, lv: 2, title: '✏️ 鉛筆見習生' },
    { min: 300, lv: 3, title: '📚 圖書小達人' },
    { min: 550, lv: 4, title: '🔬 實驗探險員' },
    { min: 900, lv: 5, title: '🧭 全科領航員' },
    { min: 1350, lv: 6, title: '⚔️ 島嶼勇者' },
    { min: 1900, lv: 7, title: '🏆 黃金學霸' },
    { min: 2600, lv: 8, title: '🌟 浮空島傳奇' }
  ],

  getRank(schoolXp) {
    const levels = this.RANKS;
    let current = levels[0];
    for (const item of levels) {
      if (schoolXp >= item.min) current = item;
    }
    return current;
  },

  getRankProgress(schoolXp) {
    const levels = this.RANKS;
    let idx = 0;
    for (let i = 0; i < levels.length; i++) {
      if (schoolXp >= levels[i].min) idx = i;
    }
    const current = levels[idx];
    const next = levels[idx + 1] || null;
    const pct = next
      ? Math.min(100, Math.max(0, Math.round(((schoolXp - current.min) / Math.max(1, next.min - current.min)) * 100)))
      : 100;
    return { current, next, pct };
  },

  getHudMilestoneProgress(st, profile) {
    const rankProg = this.getRankProgress(st.schoolXp);
    const power = this.getPower(profile);
    const nextMs = (window.Achievements && typeof window.Achievements.getNextMilestone === 'function')
      ? window.Achievements.getNextMilestone(profile)
      : null;

    if (nextMs && typeof nextMs.power === 'number' && Number.isFinite(nextMs.power) && nextMs.power > 0) {
      const milestones = (window.Achievements && typeof window.Achievements.getMilestones === 'function')
        ? window.Achievements.getMilestones()
        : [];
      let prevPower = 0;
      if (Array.isArray(milestones)) {
        for (const m of milestones) {
          if (m && typeof m.power === 'number' && m.power <= power && m.power < nextMs.power && m.power > prevPower) {
            prevPower = m.power;
          }
        }
      }
      const span = Math.max(1, nextMs.power - prevPower);
      const pct = Math.min(100, Math.max(0, Math.round(((power - prevPower) / span) * 100)));
      return {
        pct,
        label: `下一里程碑 ⚔️ ${nextMs.power} (${power}/${nextMs.power})`,
        targetPower: nextMs.power
      };
    }

    return {
      pct: rankProg.pct,
      label: rankProg.next
        ? `下一等級 Lv.${rankProg.next.lv} ${rankProg.next.title} (${st.schoolXp}/${rankProg.next.min} XP)`
        : '已達最高探險等級！',
      targetRank: rankProg.next
    };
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

  getUnitProgressForGrade(grade) {
    const st = this.getState();
    const progress = {};
    for (const s of this.SUBJECTS) {
      const units = this.getUnits(s.id, grade);
      progress[s.id] = units.map((u, idx) => {
        const stars = st.unitStars[u.id] || 0;
        const prevStars = idx > 0 ? (st.unitStars[units[idx - 1].id] || 0) : 0;
        return {
          index: idx,
          stars,
          unlocked: idx === 0 || prevStars >= 1
        };
      });
    }
    return progress;
  },

  getTotalStars() {
    const st = this.getState();
    return Object.values(st.unitStars).reduce((sum, v) => sum + (Number(v) || 0), 0);
  },

  /**
   * ⚔️ Power (戰力) — shared formula used by HUD, leaderboard & milestone road.
   * power = schoolXp + 5 × total unit stars + 20 × bosses cleared.
   * Accepts any profile (defaults to active profile) so kid-8 vs kid-10 can be compared.
   */
  getPower(profile) {
    const p = profile || (window.AppState ? window.AppState.getProfile() : null);
    const school = (p && p.school) || {};
    const stars = Object.values(school.unitStars || {}).reduce((sum, v) => sum + (Number(v) || 0), 0);
    const bosses = Object.values(school.bossCleared || {}).filter(Boolean).length;
    return Math.max(0, Math.round((Number(school.schoolXp) || 0) + stars * 5 + bosses * 20));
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
  // ACTIONS: NAVIGATION, GRADE, SUBJECT, SHEETS
  // --------------------------------------------------------------------------
  setGrade(grade) {
    const g = Number(grade);
    if (![3, 4, 5, 6].includes(g)) return;
    const st = this.getState();
    st.grade = g;
    this.expandedKeyPointsUnit = null;
    this.saveState();
    if (this.subView === 'map' && document.getElementById('school-bottom-island-card')) {
      document.querySelectorAll('.school-grade-pill').forEach((btn) => {
        const active = Number(btn.getAttribute('data-grade')) === g;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      this.updateMapPanelOnly();
    } else {
      this.render();
    }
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
    this.activeSheet = null;
    if (view === 'train') {
      const st = this.getState();
      if (!st.seenTrain) {
        st.seenTrain = true;
        this.saveState();
      }
    }
    if (view !== 'map' && window.SchoolMap3D && typeof window.SchoolMap3D.destroy === 'function') {
      window.SchoolMap3D.destroy();
    }
    this.subView = view;
    if (view === 'map') {
      this.session = null;
    }
    this.render();
  },

  openUnitSheet() {
    this.openSheet('units');
  },

  openSheet(sheetName) {
    if (sheetName !== 'units' && this.activeSheet === sheetName) {
      this.closeSheet();
      return;
    }
    this.activeSheet = sheetName;
    this.renderSheetHost();
    this.syncDockActiveState();
  },

  closeSheet() {
    if (!this.activeSheet) return;
    this.activeSheet = null;
    this.renderSheetHost();
    this.syncDockActiveState();
  },

  handleBackdropClick(event) {
    if (event && event.target === event.currentTarget) {
      this.closeSheet();
    }
  },

  syncDockActiveState() {
    document.querySelectorAll('.school-dock-item[data-dock]').forEach((btn) => {
      const key = btn.getAttribute('data-dock');
      btn.classList.toggle('active', !!this.activeSheet && key === this.activeSheet);
    });
  },

  openSubjectWrong(subjectId) {
    const st = this.getState();
    const hasForSub = st.wrongBank.some(w => w.subject === subjectId);
    this.closeSheet();
    if (hasForSub) {
      this.startWrongReview(subjectId);
    } else {
      this.wrongFilter = subjectId || 'all';
      this.setSubView('wrong');
    }
  },

  toggleDarkModeFromSheet() {
    if (window.AppState && typeof window.AppState.toggleDarkMode === 'function') {
      window.AppState.toggleDarkMode();
    }
    this.updateMapPanelOnly();
    this.renderSheetHost();
  },

  toggleSoundFromSheet() {
    if (window.AppState && typeof window.AppState.toggleSound === 'function') {
      window.AppState.toggleSound();
    }
    this.renderSheetHost();
  },

  toggleZhuyinFromSheet() {
    if (window.AppState && typeof window.AppState.toggleZhuyinFont === 'function') {
      window.AppState.toggleZhuyinFont();
    }
  },

  bindGlobalEvents() {
    if (this._eventsBound || typeof document === 'undefined') return;
    this._eventsBound = true;
    document.addEventListener('keydown', (e) => {
      if (!window.AppState || window.AppState.currentView !== 'school' || this.subView !== 'map') {
        return;
      }
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const modalOverlay = document.getElementById('ui-modal-overlay');
      if (modalOverlay && modalOverlay.style.display && modalOverlay.style.display !== 'none') return;

      if (e.key === 'Escape') {
        if (this.activeSheet) {
          e.preventDefault();
          this.closeSheet();
        }
        return;
      }
      if (this.activeSheet) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const delta = e.key === 'ArrowLeft' ? -1 : 1;
        if (window.SchoolMap3D && typeof window.SchoolMap3D.rotateStep === 'function') {
          window.SchoolMap3D.rotateStep(delta);
        } else {
          this.rotate3D(delta);
        }
      }
    });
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
    this.activeSheet = null;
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
      const st = this.getState();
      const tk = this.todayKey();
      if (st.todayCorrectDate !== tk) {
        st.todayCorrectDate = tk;
        st.todayCorrect = 0;
      }
      st.todayCorrect += 1;
      if (s.mode === 'wrong') {
        if (this.removeWrongQuestion(qObj)) {
          s.clearedWrongs += 1;
          const stAfter = this.getState();
          stAfter.wrongFixed = (stAfter.wrongFixed || 0) + 1;
        }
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
    if (window.Achievements && typeof window.Achievements.recordActivity === 'function') {
      window.Achievements.recordActivity();
    }
    if (window.Achievements && typeof window.Achievements.checkAndCelebrate === 'function') {
      window.Achievements.checkAndCelebrate('school');
    }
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
    if (window.Achievements && typeof window.Achievements.recordActivity === 'function') {
      window.Achievements.recordActivity();
    }
    if (window.Achievements && typeof window.Achievements.checkAndCelebrate === 'function') {
      window.Achievements.checkAndCelebrate('school');
    }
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

    const isImmersive = (!window.AppState || window.AppState.currentView === 'school') && this.subView === 'map';
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.toggle('school-immersive', !!isImmersive);
    }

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
    this.bindGlobalEvents();
  },

  mount3DScene() {
    const mountEl = document.getElementById('school-3d-canvas');
    if (!mountEl || !window.SchoolMap3D) return;
    const st = this.getState();
    const stats = this.getSubjectStatsForGrade(st.grade);
    const unitProgress = this.getUnitProgressForGrade(st.grade);
    const darkMode = !!(window.AppState && window.AppState.darkMode);
    window.SchoolMap3D.mount('school-3d-canvas', {
      selectedSubject: this.selectedSubject,
      subjectStats: stats,
      grade: st.grade,
      unitProgress,
      darkMode,
      onSelectSubject: (subId) => {
        this.selectSubject(subId, true);
      }
    });
  },

  updateMapPanelOnly() {
    const cardEl = document.getElementById('school-bottom-island-card');
    const dotsEl = document.getElementById('school-carousel-dots');
    if (!cardEl) {
      this.render();
      return;
    }
    const st = this.getState();
    const stats = this.getSubjectStatsForGrade(st.grade);
    const unitProgress = this.getUnitProgressForGrade(st.grade);
    const darkMode = !!(window.AppState && window.AppState.darkMode);

    cardEl.innerHTML = this.renderBottomIslandCardHtml(st, stats);
    if (dotsEl) {
      dotsEl.innerHTML = this.renderCarouselDotsHtml();
    }
    if (this.activeSheet === 'units' || this.activeSheet === 'tasks') {
      this.renderSheetHost(st, stats);
    }
    if (window.SchoolMap3D && typeof window.SchoolMap3D.updateStats === 'function') {
      window.SchoolMap3D.updateStats(stats, st.grade, unitProgress, darkMode);
    }
  },

  renderSheetHost(stArg, statsArg) {
    const hostEl = document.getElementById('school-sheet-host');
    if (!hostEl) return;
    const st = stArg || this.getState();
    const stats = statsArg || this.getSubjectStatsForGrade(st.grade);
    hostEl.innerHTML = this.renderActiveSheetHtml(st, stats);
  },

  renderHudBar(st) {
    const profile = window.AppState ? window.AppState.getProfile() : { id: 'kid-8', avatar: '🦊', name: '探險家' };
    const rank = this.getRank(st.schoolXp);
    const pet = this.getPetMeta(st.activePet);
    const power = this.getPower(profile);
    const msProg = this.getHudMilestoneProgress(st, profile);

    return `
      <div class="school-hud-bar">
        <div class="school-hud-left" title="${this.esc(msProg.label)}">
          <div class="school-hud-avatar">${profile.avatar}</div>
          <div class="school-hud-identity">
            <div class="school-hud-name">
              <span>${this.esc(profile.name)}</span>
              <span class="school-rank-pill">Lv.${rank.lv} ${rank.title}</span>
            </div>
            <div class="school-hud-sub" aria-label="${this.esc(msProg.label)}">
              <div class="school-hud-progress-track">
                <div class="school-hud-progress-fill" style="width:${msProg.pct}%"></div>
              </div>
              <span class="school-hud-pet-mini">${pet.icon} ${pet.name}</span>
            </div>
          </div>
        </div>

        <div class="school-hud-center">
          <div class="school-grade-pills" role="tablist" aria-label="年級切換">
            ${this.GRADES.map(g => `
              <button type="button"
                      class="school-grade-pill ${st.grade === g.grade ? 'active' : ''}"
                      data-grade="${g.grade}"
                      aria-selected="${st.grade === g.grade ? 'true' : 'false'}"
                      onclick="window.SchoolAdventure.setGrade(${g.grade})">
                ${g.label}
              </button>
            `).join('')}
          </div>
          <div class="school-hud-hint">左右滑動轉動島嶼</div>
        </div>

        <div class="school-hud-right school-hud-stats">
          <button type="button"
                  class="school-hud-power"
                  onclick="window.SchoolAdventure.openSheet('tasks')"
                  aria-label="目前戰力 ${power}">
            ⚔️ ${power}
          </button>
          <button type="button"
                  class="school-hud-coins"
                  onclick="window.SchoolAdventure.setSubView('gacha')"
                  aria-label="目前金幣 ${st.coins}">
            🪙 ${st.coins}
          </button>
        </div>
      </div>
    `;
  },

  renderBottomIslandCardHtml(st, stats) {
    const meta = this.getSubjectMeta(this.selectedSubject);
    const units = this.getUnits(meta.id, st.grade);
    const sStat = stats[meta.id] || { stars: 0, maxStars: units.length * 3, bossCleared: false };
    const firstUnfinishedIdx = units.findIndex(u => !(st.unitStars[u.id] > 0));
    const layerNum = units.length === 0 ? 1 : (firstUnfinishedIdx === -1 ? units.length : firstUnfinishedIdx + 1);
    const pct = sStat.maxStars > 0 ? Math.min(100, Math.round((sStat.stars / sStat.maxStars) * 100)) : 0;

    return `
      <div class="school-island-card" style="--sub-color: ${meta.color};">
        <div class="school-island-icon" aria-hidden="true">${meta.icon}</div>
        <div class="school-island-info">
          <div class="school-island-title-row">
            <h2 class="school-island-name">${this.esc(meta.islandName)}</h2>
            ${sStat.bossCleared ? '<span class="school-island-crown">👑 已通關</span>' : ''}
          </div>
          <div class="school-island-meta">${st.grade} 年級${meta.name}・第 ${layerNum} 層｜${this.esc(meta.blurb)}</div>
          <div class="school-island-progress-row">
            <div class="school-island-progress-track" aria-label="星星進度 ${sStat.stars} / ${sStat.maxStars}">
              <div class="school-island-progress-fill" style="width:${pct}%"></div>
            </div>
            <span class="school-island-stars">⭐ ${sStat.stars}/${sStat.maxStars}</span>
          </div>
        </div>
        <button type="button"
                class="school-enter-btn"
                onclick="window.SchoolAdventure.openUnitSheet()">
          進入
        </button>
      </div>
    `;
  },

  renderCarouselDotsHtml() {
    return this.SUBJECTS.map((s) => `
      <button type="button"
              class="school-carousel-dot ${this.selectedSubject === s.id ? 'active' : ''}"
              data-subject="${s.id}"
              aria-label="${s.name} ${s.islandName}"
              aria-selected="${this.selectedSubject === s.id ? 'true' : 'false'}"
              onclick="window.SchoolAdventure.selectSubject('${s.id}')"></button>
    `).join('');
  },

  renderDockHtml(st) {
    const wrongCount = st.wrongBank.length;
    const canGacha = st.coins >= this.GACHA_COST;
    return `
      <nav class="school-dock" aria-label="冒險功能列">
        <button type="button"
                class="school-dock-item ${this.activeSheet === 'tasks' ? 'active' : ''}"
                data-dock="tasks"
                onclick="window.SchoolAdventure.openSheet('tasks')">
          <span class="school-dock-icon">📋</span>
          <span class="school-dock-label">任務</span>
        </button>
        <button type="button"
                class="school-dock-item"
                data-dock="wrong"
                onclick="window.SchoolAdventure.setSubView('wrong')">
          <span class="school-dock-icon">❌</span>
          <span class="school-dock-label">錯題</span>
          ${wrongCount > 0 ? `<span class="school-dock-badge">${wrongCount}</span>` : ''}
        </button>
        <button type="button"
                class="school-dock-item"
                data-dock="dojo"
                onclick="window.AppState && window.AppState.navigate('dojo')">
          <span class="school-dock-icon">✍️</span>
          <span class="school-dock-label">寫字</span>
        </button>
        <button type="button"
                class="school-dock-item"
                data-dock="gacha"
                onclick="window.SchoolAdventure.setSubView('gacha')">
          <span class="school-dock-icon">🎰</span>
          <span class="school-dock-label">扭蛋</span>
          ${canGacha ? '<span class="school-dock-dot" aria-label="金幣足夠可扭蛋"></span>' : ''}
        </button>
        <button type="button"
                class="school-dock-item ${this.activeSheet === 'leaderboard' ? 'active' : ''}"
                data-dock="leaderboard"
                onclick="window.SchoolAdventure.openSheet('leaderboard')">
          <span class="school-dock-icon">🏆</span>
          <span class="school-dock-label">排行</span>
        </button>
        <button type="button"
                class="school-dock-item ${this.activeSheet === 'more' ? 'active' : ''}"
                data-dock="more"
                onclick="window.SchoolAdventure.openSheet('more')">
          <span class="school-dock-icon">☰</span>
          <span class="school-dock-label">更多</span>
        </button>
      </nav>
    `;
  },

  renderActiveSheetHtml(st, stats) {
    if (!this.activeSheet) return '';
    if (this.activeSheet === 'units') return this.renderUnitSheetHtml(st, stats);
    if (this.activeSheet === 'tasks') return this.renderTasksSheetHtml(st);
    if (this.activeSheet === 'leaderboard') return this.renderLeaderboardSheetHtml();
    if (this.activeSheet === 'more') return this.renderMoreSheetHtml();
    return '';
  },

  renderUnitSheetHtml(st, stats) {
    const meta = this.getSubjectMeta(this.selectedSubject);
    const units = this.getUnits(meta.id, st.grade);
    const sStat = stats[meta.id] || { stars: 0, maxStars: units.length * 3, bossCleared: false };
    const bossKey = `${meta.id}-g${st.grade}`;
    const bossRecord = st.bossCleared[bossKey];
    const subjectWrongCount = st.wrongBank.filter(w => w.subject === meta.id).length;

    return `
      <div class="school-sheet-backdrop is-open" onclick="window.SchoolAdventure.handleBackdropClick(event)">
        <div class="school-sheet school-unit-sheet is-open"
             role="dialog"
             aria-modal="true"
             aria-label="${this.esc(meta.islandName)}單元關卡"
             style="--sub-color: ${meta.color};">
          <div class="school-sheet-handle" aria-hidden="true"></div>
          <div class="school-sheet-header">
            <div class="school-sheet-title-wrap">
              <div class="school-subject-kicker">${st.grade}年級・${meta.name} <span class="en-sub">${meta.nameEn}</span></div>
              <h2 class="school-sheet-title">${meta.icon} ${this.esc(meta.islandName)}</h2>
              <p class="school-sheet-sub">${this.esc(meta.blurb)} ・ ⭐ ${sStat.stars}/${sStat.maxStars}</p>
            </div>
            <button type="button" class="school-sheet-close" aria-label="關閉" onclick="window.SchoolAdventure.closeSheet()">✕</button>
          </div>

          <div class="school-sheet-body">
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

            <div class="school-sheet-wrong-row">
              <button type="button" class="btn-secondary school-sheet-wrong-btn"
                      onclick="window.SchoolAdventure.openSubjectWrong('${meta.id}')">
                ${subjectWrongCount > 0
                  ? `📕 複習${meta.name}錯題 (${subjectWrongCount} 題)`
                  : `📕 查看錯題本 (${st.wrongBank.length} 題)`}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderTasksSheetHtml(st) {
    const dailyDoneToday = st.dailyDate === this.todayKey() && st.dailyDone;
    const todayCorrect = this.getTodayCorrect(st);
    const rankProg = this.getRankProgress(st.schoolXp);
    const profile = window.AppState ? window.AppState.getProfile() : null;
    const nextMs = (window.Achievements && typeof window.Achievements.getNextMilestone === 'function')
      ? window.Achievements.getNextMilestone(profile)
      : null;

    return `
      <div class="school-sheet-backdrop is-open" onclick="window.SchoolAdventure.handleBackdropClick(event)">
        <div class="school-sheet school-tasks-sheet is-open" role="dialog" aria-modal="true" aria-label="今日學習任務">
          <div class="school-sheet-handle" aria-hidden="true"></div>
          <div class="school-sheet-header">
            <div class="school-sheet-title-wrap">
              <h2 class="school-sheet-title">📋 今日探險任務</h2>
              <p class="school-sheet-sub">每天動動腦，累積戰力解鎖成長里程碑！</p>
            </div>
            <button type="button" class="school-sheet-close" aria-label="關閉" onclick="window.SchoolAdventure.closeSheet()">✕</button>
          </div>

          <div class="school-sheet-body">
            <div class="school-task-card ${dailyDoneToday ? 'is-done' : ''}">
              <div class="school-task-info">
                <div class="school-task-title">🔥 每日修練場（經驗 ×2）</div>
                <div class="school-task-desc">
                  ${dailyDoneToday ? '✅ 今日雙倍獎勵已達成！還可以繼續練功。' : '完成今日五科綜合挑戰，領取雙倍經驗值與金幣！'}
                </div>
              </div>
              <button type="button" class="btn-primary"
                      onclick="window.SchoolAdventure.closeSheet(); window.SchoolAdventure.startDailyArena();">
                ${dailyDoneToday ? '🔁 再練一次' : '🔥 馬上出發'}
              </button>
            </div>

            <div class="school-task-metrics">
              <div class="school-task-stat">
                <span>✅ 今日答對</span>
                <strong>${todayCorrect} 題</strong>
              </div>
              <div class="school-task-stat">
                <span>🎯 累計答對</span>
                <strong>${st.totalCorrect} 題</strong>
              </div>
              <div class="school-task-stat">
                <span>🧹 消滅錯題</span>
                <strong>${st.wrongFixed || 0} 題</strong>
              </div>
            </div>

            <div class="school-task-rank-box">
              <div class="school-task-rank-head">
                <span>目前等級：<strong>Lv.${rankProg.current.lv} ${rankProg.current.title}</strong></span>
                <span>${st.schoolXp} XP</span>
              </div>
              <div class="school-island-progress-track">
                <div class="school-island-progress-fill" style="width:${rankProg.pct}%; background: linear-gradient(90deg, #6366f1, #ec4899);"></div>
              </div>
              <div class="school-task-rank-target">
                ${rankProg.next
                  ? `下一個等級目標：Lv.${rankProg.next.lv} ${rankProg.next.title}（還差 ${Math.max(0, rankProg.next.min - st.schoolXp)} XP）`
                  : '🌟 已達成最高冒險稱號！'}
              </div>
            </div>

            <div class="school-task-milestone-cta">
              <div class="school-task-milestone-note">
                ${nextMs && typeof nextMs.power === 'number'
                  ? `🛤️ 下一個成長里程碑：⚔️ ${nextMs.power} 戰力`
                  : '🛤️ 探索成長里程碑之路，領取更多證書與稱號！'}
              </div>
              <button type="button"
                      class="btn-primary school-milestone-road-btn"
                      onclick="window.SchoolAdventure.closeSheet(); window.Achievements && window.Achievements.openMilestoneRoad && window.Achievements.openMilestoneRoad();">
                🛤️ 打開成長里程碑
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderLeaderboardSheetHtml() {
    const app = window.AppState;
    const profilesObj = (app && app.profiles) ? app.profiles : {};
    const ids = Array.from(new Set(['kid-8', 'kid-10', ...Object.keys(profilesObj)]));
    const rows = ids
      .filter(id => profilesObj[id])
      .map((id) => {
        const prof = profilesObj[id];
        const sch = this.sanitizeSchoolState(prof.school, id);
        const stars = Object.values(sch.unitStars || {}).reduce((sum, v) => sum + (Number(v) || 0), 0);
        const bosses = Object.values(sch.bossCleared || {}).filter(Boolean).length;
        const power = this.getPower(prof);
        const rank = this.getRank(sch.schoolXp || 0);
        return {
          id,
          name: prof.name || id,
          avatar: prof.avatar || '🦊',
          power,
          stars,
          bosses,
          rank,
          isActive: app && app.activeProfileId === id
        };
      })
      .sort((a, b) => (b.power - a.power) || (b.stars - a.stars) || (b.bosses - a.bosses));

    return `
      <div class="school-sheet-backdrop is-open" onclick="window.SchoolAdventure.handleBackdropClick(event)">
        <div class="school-sheet school-leaderboard-sheet is-open" role="dialog" aria-modal="true" aria-label="小小探險家戰力排行榜">
          <div class="school-sheet-handle" aria-hidden="true"></div>
          <div class="school-sheet-header">
            <div class="school-sheet-title-wrap">
              <h2 class="school-sheet-title">🏆 家庭探險家排行榜</h2>
              <p class="school-sheet-sub">本機排名依 ⚔️ 戰力、⭐ 總星星數、👑 擊敗魔王數計算</p>
            </div>
            <button type="button" class="school-sheet-close" aria-label="關閉" onclick="window.SchoolAdventure.closeSheet()">✕</button>
          </div>

          <div class="school-sheet-body">
            <div class="school-lb-list">
              ${rows.map((r, idx) => `
                <div class="school-lb-row ${r.isActive ? 'is-me' : ''}" data-profile-id="${this.esc(r.id)}">
                  <div class="school-lb-medal">${idx === 0 ? '🥇' : idx === 1 ? '🥈' : `#${idx + 1}`}</div>
                  <div class="school-lb-avatar">${r.avatar}</div>
                  <div class="school-lb-info">
                    <div class="school-lb-name">
                      ${this.esc(r.name)}
                      ${r.isActive ? '<span class="school-lb-me-tag">目前帳號</span>' : ''}
                    </div>
                    <div class="school-lb-rank">Lv.${r.rank.lv} ${r.rank.title}</div>
                  </div>
                  <div class="school-lb-metrics">
                    <span class="school-lb-pill is-power">⚔️ ${r.power}</span>
                    <span class="school-lb-pill">⭐ ${r.stars}</span>
                    <span class="school-lb-pill">👑 ${r.bosses}</span>
                  </div>
                </div>
              `).join('')}
            </div>

            <div class="school-lb-actions">
              <button type="button" class="btn-secondary"
                      onclick="window.SchoolAdventure.closeSheet(); window.AppState && window.AppState.switchProfile();">
                🔄 切換探險家帳號挑戰
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderMoreSheetHtml() {
    const app = window.AppState;
    const p = app ? app.getProfile() : { avatar: '🦊', name: '探險家' };
    const isDark = !!(app && app.darkMode);
    const soundOn = !!(app && app.soundEnabled);
    const zhuyinOn = !!(app && app.zhuyinFont);

    const navItems = [
      { view: 'map', icon: '🗺️', label: '探險地圖', desc: '課程與數位世界' },
      { view: 'dojo', icon: '🎹', label: '中英打字道館', desc: '十指盲打與流星雨' },
      { view: 'vocab', icon: '🔤', label: '電腦英文單字卡', desc: 'AI 與科技英文發音' },
      { view: 'badges', icon: '🏆', label: '徽章櫃', desc: '收集學習榮譽徽章' },
      { view: 'certificate', icon: '🎓', label: '榮譽證書', desc: '證書收藏冊與列印' },
      { view: 'parent', icon: '👨‍👩‍👧', label: '家長儀表板', desc: '進度總覽與雲端同步' }
    ];

    return `
      <div class="school-sheet-backdrop is-open" onclick="window.SchoolAdventure.handleBackdropClick(event)">
        <div class="school-sheet school-more-sheet is-open" role="dialog" aria-modal="true" aria-label="更多功能與設定">
          <div class="school-sheet-handle" aria-hidden="true"></div>
          <div class="school-sheet-header">
            <div class="school-sheet-title-wrap">
              <h2 class="school-sheet-title">☰ 更多功能與導覽</h2>
              <p class="school-sheet-sub">切換學院其他學習分頁、探險家帳號或顯示設定</p>
            </div>
            <button type="button" class="school-sheet-close" aria-label="關閉" onclick="window.SchoolAdventure.closeSheet()">✕</button>
          </div>

          <div class="school-sheet-body">
            <div class="school-more-nav-grid" role="navigation" aria-label="學院所有分頁">
              ${navItems.map(item => `
                <button type="button"
                        class="school-more-nav-btn"
                        data-nav="${item.view}"
                        onclick="window.SchoolAdventure.closeSheet(); window.AppState && window.AppState.navigate('${item.view}');">
                  <span class="school-more-nav-icon">${item.icon}</span>
                  <span class="school-more-nav-text">
                    <strong>${item.label}</strong>
                    <small>${item.desc}</small>
                  </span>
                </button>
              `).join('')}
            </div>

            <div class="school-more-controls">
              <button type="button"
                      class="school-more-ctrl-btn"
                      data-action="switch-profile"
                      onclick="window.SchoolAdventure.closeSheet(); window.AppState && window.AppState.switchProfile();">
                <span>🔄 切換探險家（目前：${p.avatar} ${this.esc(p.name)}）</span>
                <span class="school-more-badge">切換</span>
              </button>
              <button type="button"
                      class="school-more-ctrl-btn ${isDark ? 'is-on' : ''}"
                      data-action="dark-mode"
                      onclick="window.SchoolAdventure.toggleDarkModeFromSheet()">
                <span>🌙 深色模式 Dark</span>
                <span class="school-more-badge">${isDark ? 'ON' : 'OFF'}</span>
              </button>
              <button type="button"
                      class="school-more-ctrl-btn ${soundOn ? 'is-on' : ''}"
                      data-action="sound"
                      onclick="window.SchoolAdventure.toggleSoundFromSheet()">
                <span>🔈 音效 Sound</span>
                <span class="school-more-badge">${soundOn ? 'ON' : 'OFF'}</span>
              </button>
              <button type="button"
                      class="school-more-ctrl-btn ${zhuyinOn ? 'is-on' : ''}"
                      data-action="zhuyin"
                      onclick="window.SchoolAdventure.toggleZhuyinFromSheet()">
                <span>📖 注音字體 Zhuyin</span>
                <span class="school-more-badge">${zhuyinOn ? 'ON' : 'OFF'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderMapView() {
    const st = this.getState();
    const stats = this.getSubjectStatsForGrade(st.grade);
    const dailyDoneToday = st.dailyDate === this.todayKey() && st.dailyDone;

    return `
      <section class="school-adventure-wrap school-immersive-wrap">
        <div id="school-3d-canvas" class="school-3d-canvas" aria-label="3D 國小五科浮空島地圖">
          <div class="skeleton skeleton-island"></div>
        </div>

        ${this.renderHudBar(st)}

        <div class="school-float-badges" aria-label="特別修練入口">
          <button type="button"
                  class="school-float-badge is-daily ${dailyDoneToday ? 'done' : ''}"
                  onclick="window.SchoolAdventure.startDailyArena()"
                  aria-label="每日修練場">
            <span class="school-float-icon">🔥</span>
            <span class="school-float-text">
              <strong>每日修練場</strong>
              <small>${dailyDoneToday ? '✅ 今日完成' : '經驗×2'}</small>
            </span>
          </button>

          <button type="button"
                  class="school-float-badge is-train"
                  onclick="window.SchoolAdventure.setSubView('train')"
                  aria-label="專項修練">
            <span class="school-float-icon">🎯</span>
            <span class="school-float-text">
              <strong>專項修練</strong>
              <small>自選單元加強</small>
            </span>
            ${!st.seenTrain ? '<span class="school-float-new" aria-label="新功能">新</span>' : ''}
          </button>
        </div>

        <div class="school-bottom-stack">
          <div id="school-bottom-island-card">
            ${this.renderBottomIslandCardHtml(st, stats)}
          </div>
          <div id="school-carousel-dots" class="school-carousel-dots" role="tablist" aria-label="切換科目島嶼">
            ${this.renderCarouselDotsHtml()}
          </div>
          ${this.renderDockHtml(st)}
        </div>

        <div id="school-sheet-host">
          ${this.renderActiveSheetHtml(st, stats)}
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
              <button type="button" class="btn-secondary school-back-btn" onclick="window.SchoolAdventure.setSubView('map')">
                ← 回地圖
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
            <button type="button" class="btn-secondary school-mini-btn school-back-btn" onclick="window.SchoolAdventure.setSubView('map')">
              ← 回地圖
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
              <button type="button" class="btn-secondary school-mini-btn school-back-btn" onclick="window.SchoolAdventure.setSubView('map')">
                ← 回地圖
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
              <button type="button" class="btn-secondary school-mini-btn school-back-btn" onclick="window.SchoolAdventure.setSubView('map')">
                ← 回地圖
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
              <button type="button" class="btn-secondary school-mini-btn school-back-btn" onclick="window.SchoolAdventure.setSubView('map')">
                ← 回地圖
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
