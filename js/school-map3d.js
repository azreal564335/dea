/**
 * ============================================================================
 * 🏝️ 3D 5-SUBJECT FLOATING ISLAND RING (js/school-map3d.js)
 * ============================================================================
 * 數位小探險家學院 (Digital Explorer Academy)
 *
 * 100% procedural Three.js r160 diorama (zero external models or image fetches):
 *  - Pastel Lavender → Pink → Peach Sky Gradient Shader (+ Dusk Purple dark mode)
 *  - Soft Canvas-Sprite Billboard Clouds around & below the ring + subtle sparkles
 *  - 5 Procedural Floating Subject Islands arranged on a rotatable ring (R = 10.5):
 *      1. chinese (文字森林 / 國語) — dense pine & broadleaf forest, open book + giant pencils
 *      2. math    (數字火山 / 數學) — volcano with glowing lava & smoke puffs + number blocks
 *      3. english (ABC 字母島 / 英文) — ABC block tower + curved palm trees + turquoise cove
 *      4. science (探險叢林 / 自然) — spotted mushrooms + giant tropical leaves + crystal glow
 *      5. social  (寶島城堡 / 社會) — storybook castle with red-spire towers & waving flags
 *  - InstancedMesh low-poly tree clusters (cones + spheres), rocky undersides,
 *    winding grey stage-node discs driven by unitProgress/subjectStats,
 *    procedural capsule-body monster/boss figure per island, and 2-line pill labels.
 *  - Responsive full-viewport framing (16:9 laptop & 9:19.5 portrait phone),
 *    DPR capped at 1.75, paused when document.hidden, clean dispose(), and
 *    graceful WebGL / prefers-reduced-motion fallback (.school-3d-fallback).
 * ============================================================================
 */
(function (global) {
  'use strict';

  const SUBJECT_ORDER = ['chinese', 'math', 'english', 'science', 'social'];
  const RING_RADIUS = 10.5;
  const STEP_ANGLE = (Math.PI * 2) / SUBJECT_ORDER.length;

  const SUBJECT_META = {
    chinese: {
      id: 'chinese',
      emoji: '📖',
      label: '文字森林',
      subjectName: '國語',
      fullLabel: '📖 文字森林',
      color: '#f43f5e',
      hex: 0xf43f5e,
      pillBg: '#fff1f2',
      pillText: '#be123c'
    },
    math: {
      id: 'math',
      emoji: '🌋',
      label: '數字火山',
      subjectName: '數學',
      fullLabel: '🌋 數字火山',
      color: '#3b82f6',
      hex: 0x3b82f6,
      pillBg: '#eff6ff',
      pillText: '#1d4ed8'
    },
    english: {
      id: 'english',
      emoji: '🔤',
      label: 'ABC 字母島',
      subjectName: '英文',
      fullLabel: '🔤 ABC 字母島',
      color: '#8b5cf6',
      hex: 0x8b5cf6,
      pillBg: '#f5f3ff',
      pillText: '#6d28d9'
    },
    science: {
      id: 'science',
      emoji: '🍄',
      label: '探險叢林',
      subjectName: '自然',
      fullLabel: '🍄 探險叢林',
      color: '#10b981',
      hex: 0x10b981,
      pillBg: '#ecfdf5',
      pillText: '#047857'
    },
    social: {
      id: 'social',
      emoji: '🏰',
      label: '寶島城堡',
      subjectName: '社會',
      fullLabel: '🏰 寶島城堡',
      color: '#eab308',
      hex: 0xeab308,
      pillBg: '#fefce8',
      pillText: '#a16207'
    }
  };

  // =========================================================================
  // INTERNAL STATE
  // =========================================================================
  const state = {
    mounted: false,
    fallbackMode: false,
    container: null,
    containerId: null,
    stageEl: null,
    selectedSubject: 'chinese',
    hoveredSubject: null,
    grade: 3,
    subjectStats: {},
    unitProgress: null,
    darkMode: false,
    darkModeExplicit: false,
    onSelectSubject: null,

    // Three.js references
    renderer: null,
    scene: null,
    camera: null,
    lights: null,
    ringGroup: null,
    skyDome: null,
    cloudSeaGroup: null,
    cloudSeaSprites: [],
    cloudMistDisc: null,
    driftingCloudSprites: [],
    sharedCloudTextures: [],
    sharedCloudMaterials: [],
    sharedMiniStarGeo: null,
    sharedMiniStarMat: null,
    sharedNodeRimGeo: null,
    sharedNodeTopGeo: null,
    sharedPebbleGeo: null,
    stageNodeTexCache: {},
    sparkles: null,
    islands: {},
    islandHitMeshes: [],

    // Timing & visibility
    clockStart: 0,
    elapsedBeforePause: 0,
    isPaused: false,
    animFrameId: null,

    // Ring rotation & interaction
    currentAngle: 0,
    targetAngle: 0,
    isDragging: false,
    dragMoved: false,
    dragStartX: 0,
    dragStartY: 0,
    dragLastX: 0,
    dragDistance: 0,
    pointerId: null,

    // Cleanup handles
    resizeObserver: null,
    listeners: []
  };

  // =========================================================================
  // COLOR & METADATA RESOLUTION
  // =========================================================================
  function parseCssHex(colorStr, fallbackHex) {
    if (typeof colorStr !== 'string') return fallbackHex;
    const clean = colorStr.trim();
    const m6 = clean.match(/^#([0-9a-fA-F]{6})$/);
    if (m6) return parseInt(m6[1], 16);
    const m3 = clean.match(/^#([0-9a-fA-F]{3})$/);
    if (m3) {
      const s = m3[1];
      return parseInt(s[0] + s[0] + s[1] + s[1] + s[2] + s[2], 16);
    }
    return fallbackHex;
  }

  function formatHexString(hexInt, fallbackStr) {
    if (!Number.isFinite(hexInt)) return fallbackStr;
    return '#' + (hexInt >>> 0).toString(16).padStart(6, '0').slice(-6);
  }

  function resolveSubjectMeta(subjectId) {
    const base = SUBJECT_META[subjectId] || SUBJECT_META.chinese;
    let liveColor = base.color;
    let liveHex = base.hex;

    try {
      const sa = global.SchoolAdventure;
      if (sa && Array.isArray(sa.SUBJECTS)) {
        const found = sa.SUBJECTS.find((s) => s && s.id === subjectId);
        if (found && typeof found.color === 'string' && found.color.trim()) {
          const parsed = parseCssHex(found.color, -1);
          if (parsed >= 0) {
            liveHex = parsed;
            liveColor = formatHexString(parsed, found.color.trim());
          } else {
            liveColor = found.color.trim();
          }
        }
      }
    } catch (e) {
      // Fallback to defaults
    }

    return {
      id: base.id,
      emoji: base.emoji,
      label: base.label,
      subjectName: base.subjectName,
      fullLabel: base.fullLabel,
      color: liveColor,
      hex: liveHex,
      pillBg: base.pillBg,
      pillText: base.pillText
    };
  }

  function detectDarkMode(opts) {
    if (opts && typeof opts.darkMode === 'boolean') {
      return opts.darkMode;
    }
    try {
      return typeof document !== 'undefined' && document.body && document.body.classList.contains('dark-mode');
    } catch (e) {
      return false;
    }
  }

  // =========================================================================
  // STATS & STAGE NODE NORMALIZATION
  // =========================================================================
  function defaultUnitCount(subjectId, maxStars) {
    if (Number.isFinite(maxStars) && maxStars >= 3) {
      return Math.max(3, Math.min(8, Math.round(maxStars / 3)));
    }
    return subjectId === 'math' ? 6 : 4;
  }

  function normalizeStats(stats) {
    const out = {};
    for (let i = 0; i < SUBJECT_ORDER.length; i++) {
      const id = SUBJECT_ORDER[i];
      const raw = (stats && stats[id]) || {};
      const defaultMax = id === 'math' ? 18 : 12;
      const maxStars = Number.isFinite(raw.maxStars) && raw.maxStars > 0 ? raw.maxStars : defaultMax;
      const stars = Number.isFinite(raw.stars) && raw.stars >= 0 ? Math.min(raw.stars, maxStars) : 0;
      const totalUnits = Number.isFinite(raw.totalUnits) && raw.totalUnits > 0
        ? Math.min(8, Math.round(raw.totalUnits))
        : defaultUnitCount(id, maxStars);
      let completedUnits = 0;
      if (Number.isFinite(raw.completedUnits) && raw.completedUnits >= 0) {
        completedUnits = Math.min(totalUnits, Math.round(raw.completedUnits));
      } else if (stars > 0 && maxStars > 0) {
        completedUnits = Math.max(1, Math.min(totalUnits, Math.round((stars / maxStars) * totalUnits)));
      }
      out[id] = {
        stars,
        maxStars,
        completedUnits,
        totalUnits,
        bossCleared: Boolean(raw.bossCleared)
      };
    }
    return out;
  }

  function getSubjectStat(subjectId) {
    const normalized = state.subjectStats && state.subjectStats[subjectId];
    if (normalized) return normalized;
    const defaultMax = subjectId === 'math' ? 18 : 12;
    return {
      stars: 0,
      maxStars: defaultMax,
      completedUnits: 0,
      totalUnits: subjectId === 'math' ? 6 : 4,
      bossCleared: false
    };
  }

  function resolveStageNodesForSubject(subjectId) {
    const rawList = state.unitProgress && Array.isArray(state.unitProgress[subjectId])
      ? state.unitProgress[subjectId]
      : null;

    if (rawList && rawList.length > 0) {
      const sorted = rawList.slice().sort((a, b) => (Number(a.index) || 0) - (Number(b.index) || 0));
      let minIdx = Infinity;
      for (let i = 0; i < sorted.length; i++) {
        const idxVal = Number(sorted[i].index);
        if (Number.isFinite(idxVal) && idxVal < minIdx) minIdx = idxVal;
      }
      const zeroBased = minIdx === 0;
      return sorted.slice(0, 8).map((item, i) => {
        const idx = Number.isFinite(Number(item.index)) ? Number(item.index) : i;
        const stars = Math.max(0, Math.min(3, Math.round(Number(item.stars) || 0)));
        const unlocked = Boolean(item.unlocked) || stars > 0;
        const displayNum = zeroBased ? idx + 1 : (idx > 0 ? idx : i + 1);
        return { displayNum, stars, unlocked };
      });
    }

    // Derive from subjectStats.completedUnits / totalUnits
    const stat = getSubjectStat(subjectId);
    const total = Math.max(1, Math.min(8, stat.totalUnits || 4));
    const completed = Math.max(0, Math.min(total, stat.completedUnits || 0));
    const avgStars = completed > 0 && stat.stars > 0
      ? Math.max(1, Math.min(3, Math.round(stat.stars / completed)))
      : 2;

    const nodes = [];
    for (let i = 0; i < total; i++) {
      if (i < completed) {
        nodes.push({ displayNum: i + 1, stars: avgStars, unlocked: true });
      } else if (i === completed) {
        // Frontier next playable stage
        nodes.push({ displayNum: i + 1, stars: 0, unlocked: true });
      } else {
        nodes.push({ displayNum: i + 1, stars: 0, unlocked: false });
      }
    }
    return nodes;
  }

  // =========================================================================
  // GENERAL UTILITIES
  // =========================================================================
  function prefersReducedMotion() {
    try {
      return (
        typeof global.matchMedia === 'function' &&
        global.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    } catch (e) {
      return false;
    }
  }

  function detectWebGL() {
    if (typeof THREE === 'undefined' || typeof document === 'undefined') {
      return false;
    }
    try {
      const canvas = document.createElement('canvas');
      if (!canvas || typeof canvas.getContext !== 'function') return false;
      const ctx =
        canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
        canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
        canvas.getContext('experimental-webgl');
      return Boolean(ctx);
    } catch (e) {
      return false;
    }
  }

  function shortestAngleTarget(current, desiredBase) {
    const twoPi = Math.PI * 2;
    let diff = (desiredBase - current) % twoPi;
    if (diff > Math.PI) diff -= twoPi;
    if (diff < -Math.PI) diff += twoPi;
    return current + diff;
  }

  function addListener(target, event, handler, options) {
    if (!target || typeof target.addEventListener !== 'function') return;
    target.addEventListener(event, handler, options);
    state.listeners.push({ target, event, handler, options });
  }

  function removeAllListeners() {
    for (let i = 0; i < state.listeners.length; i++) {
      const item = state.listeners[i];
      try {
        item.target.removeEventListener(item.event, item.handler, item.options);
      } catch (e) {
        // Ignore teardown errors
      }
    }
    state.listeners = [];
  }

  function setTextureSRGB(tex) {
    if (!tex) return tex;
    if (typeof THREE !== 'undefined') {
      if ('colorSpace' in tex && THREE.SRGBColorSpace) {
        tex.colorSpace = THREE.SRGBColorSpace;
      } else if ('encoding' in tex && THREE.sRGBEncoding) {
        tex.encoding = THREE.sRGBEncoding;
      }
    }
    return tex;
  }

  function organicNoise(x, y, z, seed) {
    const s = seed || 1;
    return (
      Math.sin(x * 1.45 + s * 1.3) * Math.cos(z * 1.35 - s * 0.9) * 0.55 +
      Math.sin((x + z) * 2.4 + y * 1.6 + s * 2.1) * 0.3 +
      Math.cos(x * 3.1 - z * 2.7 + s * 0.7) * 0.15
    );
  }

  function radialPerturb(angle, seed) {
    return (
      1 +
      Math.sin(angle * 3 + seed) * 0.055 +
      Math.cos(angle * 5 - seed * 1.6) * 0.038 +
      Math.sin(angle * 2 + seed * 2.3) * 0.025
    );
  }

  function fillRoundedRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function gradeLabelText(grade) {
    const map = { 3: '三年級', 4: '四年級', 5: '五年級', 6: '六年級' };
    return map[grade] || `${grade || 3}年級`;
  }

  function registerDimMaterial(dimList, mat) {
    if (!mat || !dimList) return mat;
    if (mat.color) {
      dimList.push({
        mat,
        baseColor: mat.color.clone(),
        baseEmissiveIntensity: typeof mat.emissiveIntensity === 'number' ? mat.emissiveIntensity : 0
      });
    }
    return mat;
  }

  // =========================================================================
  // CANVAS TEXTURES (ZERO EXTERNAL ASSETS)
  // =========================================================================
  function drawLabelCanvas(canvas, subjectId, stat, isSelected) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const meta = resolveSubjectMeta(subjectId);
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Top rounded pill: white fill with thick border in subject color
    const padX = 24;
    const pillH = Math.min(168, h - 28);
    const padY = Math.round((h - pillH) / 2);
    const pillW = w - padX * 2;
    const pillR = pillH / 2;

    ctx.save();
    ctx.shadowColor = isSelected ? 'rgba(15, 23, 42, 0.24)' : 'rgba(15, 23, 42, 0.16)';
    ctx.shadowBlur = isSelected ? 18 : 12;
    ctx.shadowOffsetY = 6;
    fillRoundedRect(ctx, padX, padY, pillW, pillH, pillR);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();

    // Thick border in subject color
    ctx.save();
    fillRoundedRect(ctx, padX, padY, pillW, pillH, pillR);
    ctx.lineWidth = isSelected ? 10 : 8;
    ctx.strokeStyle = meta.color;
    ctx.stroke();
    ctx.restore();

    // Subtle inner highlight sheen at top of pill
    ctx.save();
    fillRoundedRect(ctx, padX + 34, padY + 8, pillW - 68, 6, 3);
    ctx.fillStyle = meta.color;
    ctx.globalAlpha = isSelected ? 0.22 : 0.14;
    ctx.fill();
    ctx.restore();

    // Line 1: Big bold island name
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 54px "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif';
    ctx.fillStyle = '#1e293b';
    const titleStr = stat && stat.bossCleared ? `${meta.label} 👑` : meta.label;
    ctx.fillText(titleStr, w / 2, padY + pillH * 0.41);
    ctx.restore();

    // Line 2: Smaller bold subject label
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 30px "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif';
    ctx.fillStyle = meta.color;
    ctx.fillText(meta.subjectName, w / 2, padY + pillH * 0.77);
    ctx.restore();
  }

  function createCloudTextures() {
    const configs = [
      // Variant 0: Plump sculpted cumulus cloud (bright crown + soft lavender-shadowed underside)
      {
        w: 512,
        h: 280,
        puffs: [
          { x: 0.5, y: 0.62, r: 0.25, top: 'rgba(244,240,252,0.92)', mid: 'rgba(224,218,242,0.72)', edge: 'rgba(224,218,242,0)' },
          { x: 0.29, y: 0.65, r: 0.21, top: 'rgba(244,240,252,0.9)', mid: 'rgba(224,218,242,0.68)', edge: 'rgba(224,218,242,0)' },
          { x: 0.71, y: 0.64, r: 0.21, top: 'rgba(244,240,252,0.9)', mid: 'rgba(224,218,242,0.68)', edge: 'rgba(224,218,242,0)' },
          { x: 0.19, y: 0.68, r: 0.15, top: 'rgba(248,245,255,0.88)', mid: 'rgba(228,224,244,0.62)', edge: 'rgba(228,224,244,0)' },
          { x: 0.82, y: 0.68, r: 0.15, top: 'rgba(248,245,255,0.88)', mid: 'rgba(228,224,244,0.62)', edge: 'rgba(228,224,244,0)' },
          { x: 0.42, y: 0.45, r: 0.21, top: 'rgba(255,255,255,0.99)', mid: 'rgba(255,253,255,0.86)', edge: 'rgba(255,253,255,0)' },
          { x: 0.59, y: 0.48, r: 0.19, top: 'rgba(255,255,255,0.98)', mid: 'rgba(255,253,255,0.84)', edge: 'rgba(255,253,255,0)' },
          { x: 0.5, y: 0.54, r: 0.22, top: 'rgba(255,255,255,0.98)', mid: 'rgba(252,250,255,0.85)', edge: 'rgba(252,250,255,0)' }
        ]
      },
      // Variant 1: Wide soft billow cloud
      {
        w: 512,
        h: 256,
        puffs: [
          { x: 0.5, y: 0.58, r: 0.28, top: 'rgba(255,255,255,0.96)', mid: 'rgba(240,234,250,0.74)', edge: 'rgba(240,234,250,0)' },
          { x: 0.26, y: 0.62, r: 0.22, top: 'rgba(255,255,255,0.93)', mid: 'rgba(236,230,248,0.68)', edge: 'rgba(236,230,248,0)' },
          { x: 0.74, y: 0.62, r: 0.22, top: 'rgba(255,255,255,0.93)', mid: 'rgba(236,230,248,0.68)', edge: 'rgba(236,230,248,0)' },
          { x: 0.39, y: 0.45, r: 0.19, top: 'rgba(255,255,255,0.98)', mid: 'rgba(255,252,255,0.82)', edge: 'rgba(255,250,254,0)' },
          { x: 0.61, y: 0.47, r: 0.18, top: 'rgba(255,255,255,0.97)', mid: 'rgba(255,252,255,0.8)', edge: 'rgba(255,250,254,0)' }
        ]
      },
      // Variant 2: Broad soft mist puff
      {
        w: 512,
        h: 256,
        puffs: [
          { x: 0.5, y: 0.54, r: 0.34, top: 'rgba(255,255,255,0.78)', mid: 'rgba(255,248,252,0.48)', edge: 'rgba(255,248,252,0)' },
          { x: 0.28, y: 0.58, r: 0.25, top: 'rgba(255,255,255,0.68)', mid: 'rgba(255,248,252,0.4)', edge: 'rgba(255,248,252,0)' },
          { x: 0.72, y: 0.58, r: 0.25, top: 'rgba(255,255,255,0.68)', mid: 'rgba(255,248,252,0.4)', edge: 'rgba(255,248,252,0)' }
        ]
      }
    ];

    return configs.map((cfg) => {
      const canvas = document.createElement('canvas');
      canvas.width = cfg.w;
      canvas.height = cfg.h;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, cfg.w, cfg.h);
        for (let i = 0; i < cfg.puffs.length; i++) {
          const pf = cfg.puffs[i];
          const cx = pf.x * cfg.w;
          const cy = pf.y * cfg.h;
          const rad = pf.r * cfg.w;
          const grad = ctx.createRadialGradient(cx, cy - rad * 0.16, rad * 0.08, cx, cy, rad);
          grad.addColorStop(0, pf.top);
          grad.addColorStop(0.58, pf.mid);
          grad.addColorStop(1, pf.edge);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.minFilter = THREE.LinearFilter;
      return setTextureSRGB(tex);
    });
  }

  function createSoftMistTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 126);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
      grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.35)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    return setTextureSRGB(tex);
  }

  function getStageNodeTexture(unlocked, displayNum, stars) {
    const key = unlocked ? `u-${displayNum}-s${stars}` : 'locked';
    if (state.stageNodeTexCache[key]) {
      return state.stageNodeTexCache[key];
    }

    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const cx = 64;
      const cy = 64;
      ctx.clearRect(0, 0, 128, 128);

      // Base circular disc fill
      ctx.beginPath();
      ctx.arc(cx, cy, 60, 0, Math.PI * 2);
      if (!unlocked) {
        const g = ctx.createRadialGradient(cx, cy - 12, 8, cx, cy, 60);
        g.addColorStop(0, '#e2e8f0');
        g.addColorStop(1, '#94a3b8');
        ctx.fillStyle = g;
      } else if (stars >= 3) {
        const g = ctx.createRadialGradient(cx, cy - 10, 6, cx, cy, 60);
        g.addColorStop(0, '#fef9c3');
        g.addColorStop(1, '#facc15');
        ctx.fillStyle = g;
      } else if (stars === 2) {
        const g = ctx.createRadialGradient(cx, cy - 10, 6, cx, cy, 60);
        g.addColorStop(0, '#fffbeb');
        g.addColorStop(1, '#fde047');
        ctx.fillStyle = g;
      } else if (stars === 1) {
        const g = ctx.createRadialGradient(cx, cy - 10, 6, cx, cy, 60);
        g.addColorStop(0, '#fff7ed');
        g.addColorStop(1, '#fdba74');
        ctx.fillStyle = g;
      } else {
        const g = ctx.createRadialGradient(cx, cy - 10, 6, cx, cy, 60);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(1, '#e2e8f0');
        ctx.fillStyle = g;
      }
      ctx.fill();

      // Inner crisp border ring
      ctx.beginPath();
      ctx.arc(cx, cy, 54, 0, Math.PI * 2);
      ctx.lineWidth = unlocked ? 7 : 5;
      ctx.strokeStyle = !unlocked
        ? '#64748b'
        : stars > 0
          ? '#d97706'
          : '#f59e0b';
      ctx.stroke();

      if (!unlocked) {
        // Vector-drawn cute padlock icon (consistent across all OS/headless)
        ctx.save();
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx, 53, 14, Math.PI, 0, false);
        ctx.stroke();

        fillRoundedRect(ctx, 43, 55, 42, 34, 8);
        const lockGrad = ctx.createLinearGradient(43, 55, 43, 89);
        lockGrad.addColorStop(0, '#fbbf24');
        lockGrad.addColorStop(1, '#d97706');
        ctx.fillStyle = lockGrad;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#92400e';
        ctx.stroke();

        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.arc(cx, 69, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(cx - 2.2, 71, 4.4, 9);
        ctx.restore();
      } else {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '900 50px "Noto Sans TC", "PingFang TC", system-ui, sans-serif';
        ctx.fillStyle = stars > 0 ? '#78350f' : '#1e293b';
        ctx.fillText(String(displayNum), cx, stars > 0 ? 54 : 64);
        ctx.restore();

        if (stars > 0) {
          const totalStars = 3;
          const spacing = 18;
          const startX = cx - ((totalStars - 1) * spacing) / 2;
          for (let s = 0; s < totalStars; s++) {
            const sx = startX + s * spacing;
            const sy = 96;
            const filled = s < stars;
            ctx.save();
            ctx.beginPath();
            for (let k = 0; k < 10; k++) {
              const r = k % 2 === 0 ? 8 : 3.6;
              const ang = (k * Math.PI) / 5 - Math.PI / 2;
              const px = sx + Math.cos(ang) * r;
              const py = sy + Math.sin(ang) * r;
              if (k === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fillStyle = filled ? '#f59e0b' : 'rgba(148, 163, 184, 0.45)';
            ctx.fill();
            if (filled) {
              ctx.lineWidth = 1.5;
              ctx.strokeStyle = '#78350f';
              ctx.stroke();
            }
            ctx.restore();
          }
        }
      }
    }

    const tex = setTextureSRGB(new THREE.CanvasTexture(canvas));
    tex.minFilter = THREE.LinearFilter;
    state.stageNodeTexCache[key] = tex;
    return tex;
  }

  function createBookPageTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 256, 256);
      grad.addColorStop(0, '#fffbeb');
      grad.addColorStop(1, '#fef3c7');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);

      ctx.strokeStyle = 'rgba(180, 83, 9, 0.35)';
      ctx.lineWidth = 4;
      ctx.strokeRect(14, 14, 228, 228);

      ctx.strokeStyle = 'rgba(51, 65, 85, 0.6)';
      ctx.lineCap = 'round';
      for (let col = 0; col < 5; col++) {
        const x = 44 + col * 42;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(x, 38);
        ctx.lineTo(x + ((col % 2) * 3 - 1.5), 118 + (col % 3) * 26);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x - 4, 160);
        ctx.lineTo(x + 4, 206 - (col % 2) * 16);
        ctx.stroke();
      }

      ctx.fillStyle = '#dc2626';
      ctx.fillRect(34, 194, 28, 28);
      ctx.strokeStyle = '#fef2f2';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(39, 199, 18, 18);
    }
    return setTextureSRGB(new THREE.CanvasTexture(canvas));
  }

  function createToyBlockTexture(charText, borderColor, bgColor, textColor) {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = borderColor;
      ctx.fillRect(0, 0, 128, 128);

      fillRoundedRect(ctx, 12, 12, 104, 104, 16);
      ctx.fillStyle = bgColor || '#ffffff';
      ctx.fill();

      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.12)';
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 72px "Noto Sans TC", "PingFang TC", system-ui, sans-serif';
      ctx.fillStyle = textColor || borderColor;
      ctx.fillText(String(charText), 64, 67);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    return setTextureSRGB(tex);
  }

  function createFlagTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(0, 0, 256, 128);

      ctx.fillStyle = '#ef4444';
      ctx.fillRect(0, 0, 256, 26);
      ctx.fillRect(0, 102, 256, 26);

      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      const cx = 124;
      const cy = 64;
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? 28 : 12;
        const ang = (i * Math.PI) / 5 - Math.PI / 2;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
    return setTextureSRGB(new THREE.CanvasTexture(canvas));
  }

  // =========================================================================
  // SKY DOME, SOFT BILLBOARD CLOUDS & SPARKLES
  // =========================================================================
  function createPastelSkyDome(isDark) {
    const geo = new THREE.SphereGeometry(95, 32, 24);
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTime: { value: 0 },
        uTopColor: { value: new THREE.Color(isDark ? 0x181038 : 0xbcb0ee) },
        uUpperMidColor: { value: new THREE.Color(isDark ? 0x351d61 : 0xe3c2e6) },
        uHorizonColor: { value: new THREE.Color(isDark ? 0x6a2e6d : 0xf9cee0) },
        uBottomColor: { value: new THREE.Color(isDark ? 0x432056 : 0xfde2cf) },
        uSunDir: { value: new THREE.Vector3(0.42, 0.32, -0.85).normalize() },
        uGlowStrength: { value: isDark ? 0.14 : 0.28 }
      },
      vertexShader: [
        'varying vec3 vWorldDir;',
        'void main() {',
        '  vec4 worldPos = modelMatrix * vec4(position, 1.0);',
        '  vWorldDir = normalize(position);',
        '  gl_Position = projectionMatrix * viewMatrix * worldPos;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform float uTime;',
        'uniform vec3 uTopColor;',
        'uniform vec3 uUpperMidColor;',
        'uniform vec3 uHorizonColor;',
        'uniform vec3 uBottomColor;',
        'uniform vec3 uSunDir;',
        'uniform float uGlowStrength;',
        'varying vec3 vWorldDir;',
        'void main() {',
        '  vec3 dir = normalize(vWorldDir);',
        '  float h = dir.y;',
        '  vec3 col = mix(uBottomColor, uHorizonColor, smoothstep(-0.22, 0.02, h));',
        '  col = mix(col, uUpperMidColor, smoothstep(0.01, 0.14, h));',
        '  col = mix(col, uTopColor, smoothstep(0.12, 0.30, h));',
        '  float wisp = sin(dir.x * 6.0 + uTime * 0.06) * cos(dir.z * 5.0 - uTime * 0.05);',
        '  float wispMask = smoothstep(-0.02, 0.20, h) * (1.0 - smoothstep(0.32, 0.65, h));',
        '  col += vec3(0.028, 0.024, 0.036) * max(wisp, 0.0) * wispMask;',
        '  float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);',
        '  float sunGlow = pow(sunDot, 5.0) * uGlowStrength;',
        '  col += vec3(1.0, 0.88, 0.80) * sunGlow;',
        '  gl_FragColor = vec4(col, 1.0);',
        '}'
      ].join('\n')
    });
    return new THREE.Mesh(geo, mat);
  }

  function createCloudField(scene, isDark) {
    const cloudTextures = createCloudTextures();
    const mistTex = createSoftMistTexture();
    cloudTextures.push(mistTex);
    state.sharedCloudTextures = cloudTextures;

    const cloudTint = isDark ? 0xbcaae0 : 0xffffff;
    const cloudMats = [
      new THREE.SpriteMaterial({
        map: cloudTextures[0],
        color: cloudTint,
        transparent: true,
        opacity: isDark ? 0.66 : 0.96,
        depthWrite: false,
        fog: false
      }),
      new THREE.SpriteMaterial({
        map: cloudTextures[1],
        color: cloudTint,
        transparent: true,
        opacity: isDark ? 0.58 : 0.9,
        depthWrite: false,
        fog: false
      }),
      new THREE.SpriteMaterial({
        map: cloudTextures[2],
        color: isDark ? 0x9b84d4 : 0xfff7f8,
        transparent: true,
        opacity: isDark ? 0.44 : 0.72,
        depthWrite: false,
        fog: false
      })
    ];
    state.sharedCloudMaterials = cloudMats;

    // 1. Soft cloud sea below the ring (radial feathered mist sheet — zero hard horizon edge!)
    const seaGroup = new THREE.Group();
    const mistDisc = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 110),
      new THREE.MeshBasicMaterial({
        map: mistTex,
        color: isDark ? 0x5b347a : 0xfde4da,
        transparent: true,
        opacity: isDark ? 0.45 : 0.55,
        depthWrite: false
      })
    );
    mistDisc.rotation.x = -Math.PI / 2;
    mistDisc.position.y = -7.8;
    seaGroup.add(mistDisc);
    state.cloudMistDisc = mistDisc;

    const seaSprites = [];
    const seaRings = [
      { count: 6, r: 6.2, y: -5.4, w: 12.0, h: 6.0, matIdx: 2 },
      { count: 12, r: 14.5, y: -5.0, w: 13.5, h: 6.8, matIdx: 1 },
      { count: 16, r: 24.5, y: -5.4, w: 16.0, h: 8.0, matIdx: 0 }
    ];
    for (let r = 0; r < seaRings.length; r++) {
      const cfg = seaRings[r];
      for (let i = 0; i < cfg.count; i++) {
        const ang = (i / cfg.count) * Math.PI * 2 + r * 0.42;
        const rad = cfg.r + Math.sin(i * 2.1 + r) * 1.8;
        const sp = new THREE.Sprite(cloudMats[cfg.matIdx]);
        const jitter = 0.85 + ((i * 19 + r * 7) % 5) * 0.08;
        sp.scale.set(cfg.w * jitter, cfg.h * jitter, 1);
        sp.position.set(
          Math.cos(ang) * rad,
          cfg.y + Math.sin(i * 1.7 + r) * 0.5,
          Math.sin(ang) * rad
        );
        sp.renderOrder = -2;
        seaGroup.add(sp);
        seaSprites.push(sp);
      }
    }
    scene.add(seaGroup);
    state.cloudSeaGroup = seaGroup;
    state.cloudSeaSprites = seaSprites;

    // 2. Crisp puffy cumulus clouds framing upper-left, sides, and perimeter around the ring
    const drifting = [];
    const skyClouds = [
      // Scenic upper-left & upper-right sky clouds (clear of center grade pills)
      { ang: 2.28, r: 21.5, y: 7.4, w: 9.8, h: 5.2, matIdx: 0, speed: 0.007 },
      { ang: 2.52, r: 24.5, y: 6.8, w: 7.8, h: 4.2, matIdx: 1, speed: 0.006 },
      { ang: 0.72, r: 22.0, y: 6.6, w: 8.6, h: 4.5, matIdx: 0, speed: 0.008 },
      // Mid-level & lower framing clouds around the ring
      { ang: 2.88, r: 19.8, y: 0.4, w: 9.2, h: 4.8, matIdx: 0, speed: 0.011 },
      { ang: 3.12, r: 18.2, y: -3.2, w: 10.4, h: 5.4, matIdx: 0, speed: 0.010 },
      { ang: 0.25, r: 18.5, y: -1.6, w: 9.4, h: 4.8, matIdx: 1, speed: 0.011 },
      { ang: 1.25, r: 19.2, y: 1.4, w: 8.4, h: 4.5, matIdx: 0, speed: 0.012 },
      { ang: 1.85, r: 19.8, y: -2.6, w: 9.8, h: 5.0, matIdx: 1, speed: 0.010 },
      { ang: 3.65, r: 20.5, y: 1.5, w: 8.6, h: 4.6, matIdx: 0, speed: 0.012 },
      { ang: 4.25, r: 21.8, y: 2.8, w: 9.2, h: 4.8, matIdx: 2, speed: 0.009 },
      { ang: 4.95, r: 20.2, y: -2.2, w: 9.6, h: 5.0, matIdx: 1, speed: 0.011 },
      { ang: 5.55, r: 18.4, y: 1.8, w: 8.2, h: 4.4, matIdx: 0, speed: 0.012 },
      { ang: 6.02, r: 22.0, y: -1.2, w: 10.4, h: 5.4, matIdx: 0, speed: 0.008 }
    ];

    for (let i = 0; i < skyClouds.length; i++) {
      const c = skyClouds[i];
      const sp = new THREE.Sprite(cloudMats[c.matIdx]);
      sp.scale.set(c.w, c.h, 1);
      sp.position.set(Math.cos(c.ang) * c.r, c.y, Math.sin(c.ang) * c.r);
      sp.renderOrder = -1;
      sp.userData = {
        angle: c.ang,
        orbitRadius: c.r,
        baseY: c.y,
        speed: c.speed,
        bobPhase: i * 1.17
      };
      scene.add(sp);
      drifting.push(sp);
    }
    state.driftingCloudSprites = drifting;
  }

  function createGoldenSparkles(isDark) {
    const count = 90;
    const positions = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const sizes = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color(0xfef08a),
      new THREE.Color(0xfde047),
      new THREE.Color(0xffffff),
      new THREE.Color(0xfbcfe8)
    ];

    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 * 6.3;
      const r = 6.5 + ((i * 29) % 16) * 1.1;
      const y = -1.8 + ((i * 17) % 19) * 0.48;
      positions[i * 3] = Math.cos(ang) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(ang) * r;
      phases[i] = i * 0.91;
      sizes[i] = 11 + (i % 5) * 4.5;

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('aPhase', new THREE.Float32BufferAttribute(phases, 1));
    geo.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes, 1));
    geo.setAttribute('aColor', new THREE.Float32BufferAttribute(colors, 3));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(global.devicePixelRatio || 1, 1.75) },
        uAlphaBoost: { value: isDark ? 0.95 : 0.65 }
      },
      vertexShader: [
        'attribute float aPhase;',
        'attribute float aSize;',
        'attribute vec3 aColor;',
        'uniform float uTime;',
        'uniform float uPixelRatio;',
        'varying float vTwinkle;',
        'varying vec3 vColor;',
        'void main() {',
        '  vec3 pos = position;',
        '  pos.y += sin(uTime * 0.7 + aPhase) * 0.2;',
        '  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);',
        '  float tw = 0.45 + 0.55 * sin(uTime * 2.2 + aPhase * 2.1);',
        '  vTwinkle = tw;',
        '  vColor = aColor;',
        '  gl_PointSize = aSize * uPixelRatio * (0.65 + 0.5 * tw) * (15.0 / max(-mvPos.z, 2.0));',
        '  gl_Position = projectionMatrix * mvPos;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform float uAlphaBoost;',
        'varying float vTwinkle;',
        'varying vec3 vColor;',
        'void main() {',
        '  vec2 uv = gl_PointCoord - vec2(0.5);',
        '  float d = length(uv);',
        '  if (d > 0.5) discard;',
        '  float core = exp(-d * 8.0);',
        '  float crossRay = max(exp(-abs(uv.x) * 26.0) * exp(-abs(uv.y) * 5.5), exp(-abs(uv.y) * 26.0) * exp(-abs(uv.x) * 5.5));',
        '  float alpha = clamp((core * 0.85 + crossRay * 0.55) * vTwinkle * uAlphaBoost, 0.0, 1.0);',
        '  gl_FragColor = vec4(vColor, alpha);',
        '}'
      ].join('\n')
    });

    return new THREE.Points(geo, mat);
  }

  function applyThemeToScene(isDark) {
    if (!state.scene) return;
    if (state.scene.fog) {
      state.scene.fog.color.setHex(isDark ? 0x351d61 : 0xf6d4e3);
      state.scene.fog.density = isDark ? 0.0068 : 0.005;
    }
    if (state.skyDome && state.skyDome.material && state.skyDome.material.uniforms) {
      const u = state.skyDome.material.uniforms;
      u.uTopColor.value.setHex(isDark ? 0x181038 : 0xbcb0ee);
      u.uUpperMidColor.value.setHex(isDark ? 0x351d61 : 0xe3c2e6);
      u.uHorizonColor.value.setHex(isDark ? 0x6a2e6d : 0xf9cee0);
      u.uBottomColor.value.setHex(isDark ? 0x432056 : 0xfde2cf);
      u.uGlowStrength.value = isDark ? 0.14 : 0.28;
    }
    if (state.sharedCloudMaterials && state.sharedCloudMaterials.length >= 3) {
      state.sharedCloudMaterials[0].color.setHex(isDark ? 0xbcaae0 : 0xffffff);
      state.sharedCloudMaterials[0].opacity = isDark ? 0.66 : 0.96;
      state.sharedCloudMaterials[1].color.setHex(isDark ? 0xbcaae0 : 0xffffff);
      state.sharedCloudMaterials[1].opacity = isDark ? 0.58 : 0.9;
      state.sharedCloudMaterials[2].color.setHex(isDark ? 0x9b84d4 : 0xfff7f8);
      state.sharedCloudMaterials[2].opacity = isDark ? 0.44 : 0.72;
    }
    if (state.cloudMistDisc && state.cloudMistDisc.material) {
      state.cloudMistDisc.material.color.setHex(isDark ? 0x5b347a : 0xfde4da);
      state.cloudMistDisc.material.opacity = isDark ? 0.45 : 0.55;
    }
    if (state.sparkles && state.sparkles.material && state.sparkles.material.uniforms) {
      state.sparkles.material.uniforms.uAlphaBoost.value = isDark ? 0.95 : 0.65;
    }
    if (state.lights) {
      const l = state.lights;
      if (l.hemi) {
        l.hemi.color.setHex(isDark ? 0xa78bfa : 0xf5e9ff);
        l.hemi.groundColor.setHex(isDark ? 0x4c1d95 : 0xfde2d2);
        l.hemi.intensity = isDark ? 0.88 : 1.08;
      }
      if (l.sun) {
        l.sun.color.setHex(isDark ? 0xfde68a : 0xfffbeb);
        l.sun.intensity = isDark ? 1.05 : 1.35;
      }
      if (l.rim) {
        l.rim.color.setHex(isDark ? 0x818cf8 : 0xd8b4fe);
        l.rim.intensity = isDark ? 0.72 : 0.52;
      }
      if (l.bounce) {
        l.bounce.color.setHex(isDark ? 0xf472b6 : 0xfbcfe8);
        l.bounce.intensity = isDark ? 0.42 : 0.36;
      }
    }
  }

  // =========================================================================
  // SHARED STAR GEM & FLOATING ISLAND BASE + INSTANCED TREES
  // =========================================================================
  function createMiniStarGeometry() {
    const shape = new THREE.Shape();
    const spikes = 5;
    const outerR = 0.085;
    const innerR = 0.04;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const ang = (i * Math.PI) / spikes + Math.PI / 2;
      const x = Math.cos(ang) * r;
      const y = Math.sin(ang) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.032,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 1
    });
    geo.center();
    return geo;
  }

  const ISLAND_PALETTES = {
    chinese: {
      grassHighlight: 0x86efac,
      grassMain: 0x4ade80,
      grassEdge: 0x22c55e,
      grassAccent: 0xa3e635,
      rockTop: 0x9c7b65,
      rockMid: 0x6f5344,
      rockTip: 0x4a372f
    },
    math: {
      grassHighlight: 0xa3e635,
      grassMain: 0x65d358,
      grassEdge: 0x4d7c0f,
      grassAccent: 0x84cc16,
      rockTop: 0x9a735c,
      rockMid: 0x6b4e40,
      rockTip: 0x44322a
    },
    english: {
      grassHighlight: 0x86efac,
      grassMain: 0x4ade80,
      grassEdge: 0xd9a05b,
      grassAccent: 0xfde68a,
      rockTop: 0xa68367,
      rockMid: 0x735645,
      rockTip: 0x4c3930
    },
    science: {
      grassHighlight: 0x86efac,
      grassMain: 0x34d399,
      grassEdge: 0x15803d,
      grassAccent: 0xa7f3d0,
      rockTop: 0x8d6e63,
      rockMid: 0x5d463e,
      rockTip: 0x3e2d28
    },
    social: {
      grassHighlight: 0xbef264,
      grassMain: 0x6ee774,
      grassEdge: 0x65a30d,
      grassAccent: 0x86efac,
      rockTop: 0xa18068,
      rockMid: 0x755947,
      rockTip: 0x4e3b2f
    }
  };

  function createFloatingIslandBase(subjectId, palette, seed, dimList) {
    const group = new THREE.Group();
    const topRadius = 2.68;
    const topHeight = 0.62;

    // 1. Broad, gently contoured grassy plateau (level front-center clearing for stage path)
    const topGeo = new THREE.CylinderGeometry(topRadius, topRadius * 0.91, topHeight, 22, 4, false);
    const pos = topGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const cHighlight = new THREE.Color(palette.grassHighlight);
    const cMain = new THREE.Color(palette.grassMain);
    const cEdge = new THREE.Color(palette.grassEdge);
    const cAccent = new THREE.Color(palette.grassAccent || palette.grassHighlight);
    const tmpCol = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      let vx = pos.getX(i);
      let vy = pos.getY(i);
      let vz = pos.getZ(i);
      const r = Math.sqrt(vx * vx + vz * vz);
      const ang = Math.atan2(vz, vx);
      const pFactor = radialPerturb(ang, seed);

      if (r > 0.001) {
        vx *= pFactor;
        vz *= pFactor;
      }

      const n = organicNoise(vx, vy, vz, seed);
      const normR = Math.min(r / topRadius, 1);

      if (vy > 0.04) {
        // Keep interior plateau smooth (~0.33-0.38) so stage discs sit cleanly flush
        const rimFactor = Math.max(0, normR - 0.55) / 0.45;
        vy += n * (0.025 + rimFactor * 0.08) + (1 - normR * normR) * 0.04;
      } else {
        vy += n * 0.05;
      }

      pos.setXYZ(i, vx, vy, vz);

      if (vy > 0.08) {
        tmpCol.copy(cMain).lerp(cHighlight, THREE.MathUtils.clamp(0.45 + n * 0.65, 0, 1));
        if (n > 0.2) {
          tmpCol.lerp(cAccent, THREE.MathUtils.clamp((n - 0.2) * 0.65, 0, 0.45));
        }
      } else {
        tmpCol.copy(cMain).lerp(cEdge, THREE.MathUtils.clamp(0.5 - vy * 1.1, 0.18, 0.85));
      }
      colors[i * 3] = tmpCol.r;
      colors[i * 3 + 1] = tmpCol.g;
      colors[i * 3 + 2] = tmpCol.b;
    }

    topGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    topGeo.computeVertexNormals();

    const topMat = registerDimMaterial(
      dimList,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.74,
        metalness: 0.02,
        flatShading: true
      })
    );
    const topMesh = new THREE.Mesh(topGeo, topMat);
    topMesh.position.y = 0.03;
    group.add(topMesh);

    // 2. Sculpted craggy inverted-cone rocky underside
    const rockHeight = 2.68;
    const rockGeo = new THREE.CylinderGeometry(topRadius * 0.9, 0.16, rockHeight, 14, 5, false);
    const rPos = rockGeo.attributes.position;
    const rColors = new Float32Array(rPos.count * 3);

    const rTop = new THREE.Color(palette.rockTop);
    const rMid = new THREE.Color(palette.rockMid);
    const rTip = new THREE.Color(palette.rockTip);

    for (let i = 0; i < rPos.count; i++) {
      let vx = rPos.getX(i);
      let vy = rPos.getY(i);
      let vz = rPos.getZ(i);
      const tH = (vy + rockHeight / 2) / rockHeight;
      const ang = Math.atan2(vz, vx);
      const pFactor = radialPerturb(ang, seed);
      const crag = 1 + organicNoise(vx * 1.15, vy * 1.35, vz * 1.15, seed + 4.1) * 0.22 * Math.sin(tH * Math.PI);

      vx *= pFactor * crag;
      vz *= pFactor * crag;
      vx += (1 - tH) * Math.sin(seed * 2.1) * 0.25;
      vz += (1 - tH) * Math.cos(seed * 1.7) * 0.25;
      rPos.setXYZ(i, vx, vy, vz);

      if (tH > 0.55) {
        tmpCol.copy(rMid).lerp(rTop, (tH - 0.55) / 0.45);
      } else {
        tmpCol.copy(rTip).lerp(rMid, tH / 0.55);
      }
      rColors[i * 3] = tmpCol.r;
      rColors[i * 3 + 1] = tmpCol.g;
      rColors[i * 3 + 2] = tmpCol.b;
    }

    rockGeo.setAttribute('color', new THREE.Float32BufferAttribute(rColors, 3));
    rockGeo.computeVertexNormals();

    const rockMat = registerDimMaterial(
      dimList,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.9,
        metalness: 0.04,
        flatShading: true
      })
    );
    const rockMesh = new THREE.Mesh(rockGeo, rockMat);
    rockMesh.position.y = -rockHeight / 2 - 0.18;
    group.add(rockMesh);

    // 3. Rim cliff rock outcrops along perimeter
    const outcropMat = registerDimMaterial(
      dimList,
      new THREE.MeshStandardMaterial({
        color: palette.rockTop,
        roughness: 0.88,
        flatShading: true
      })
    );
    const outcropGeo = new THREE.DodecahedronGeometry(0.28, 0);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + seed * 0.9;
      const oc = new THREE.Mesh(outcropGeo, outcropMat);
      oc.position.set(Math.cos(a) * 2.42, -0.22 - (i % 2) * 0.18, Math.sin(a) * 2.42);
      oc.scale.set(1.1 + (i % 2) * 0.35, 0.85, 0.95);
      oc.rotation.set(i * 0.5, a, 0.2);
      group.add(oc);
    }

    // 4. Orbiting floating pebbles beneath island
    const pebbles = [];
    const pebbleMat = registerDimMaterial(
      dimList,
      new THREE.MeshStandardMaterial({
        color: palette.rockMid,
        roughness: 0.88,
        metalness: 0.04,
        flatShading: true
      })
    );
    const pebbleCount = 5;
    for (let i = 0; i < pebbleCount; i++) {
      const ang = (i / pebbleCount) * Math.PI * 2 + seed * 0.5;
      const dist = 2.15 + (i % 3) * 0.42;
      const baseY = -0.92 - (i % 3) * 0.48;
      const pebble = new THREE.Mesh(state.sharedPebbleGeo, pebbleMat);
      const sx = 0.62 + (i % 3) * 0.3;
      const sy = 0.52 + ((i + 1) % 3) * 0.24;
      const sz = 0.6 + ((i + 2) % 3) * 0.26;
      pebble.scale.set(sx, sy, sz);
      pebble.position.set(Math.cos(ang) * dist, baseY, Math.sin(ang) * dist);
      group.add(pebble);
      pebbles.push({
        mesh: pebble,
        angle: ang,
        radius: dist,
        baseY,
        orbitSpeed: (i % 2 === 0 ? 1 : -1) * (0.24 + (i % 3) * 0.09),
        spinX: 0.35 + i * 0.11,
        spinY: 0.45 + i * 0.08,
        bobPhase: i * 1.3 + seed
      });
    }

    // 5. Tiny floating satellite mini-islands near outer rim (adds fairy-tale depth)
    if (subjectId === 'chinese' || subjectId === 'social' || subjectId === 'science') {
      const satOffsets = subjectId === 'social'
        ? [{ x: -3.25, y: 0.15, z: 0.45, s: 0.58 }, { x: -3.75, y: -0.35, z: -0.35, s: 0.38 }]
        : subjectId === 'science'
          ? [{ x: 3.1, y: 0.2, z: 0.4, s: 0.5 }]
          : [{ x: -3.15, y: 0.22, z: -0.65, s: 0.48 }];
      for (let i = 0; i < satOffsets.length; i++) {
        const sat = satOffsets[i];
        const mini = new THREE.Group();
        const miniTop = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.38, 0.16, 8), topMat);
        miniTop.material = registerDimMaterial(
          dimList,
          new THREE.MeshStandardMaterial({ color: palette.grassMain, roughness: 0.72, flatShading: true })
        );
        miniTop.position.y = 0.08;
        const miniRock = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.62, 7), outcropMat);
        miniRock.rotation.x = Math.PI;
        miniRock.position.y = -0.28;
        mini.add(miniTop, miniRock);
        mini.position.set(sat.x, sat.y, sat.z);
        mini.scale.setScalar(sat.s);
        group.add(mini);
      }
    }

    return { group, pebbles };
  }

  // =========================================================================
  // STAGE NODES & WINDING PATH (DRIVEN BY unitProgress / subjectStats)
  // =========================================================================
  function getStagePathWaypoints(subjectId, count) {
    // Carefully placed in each island's cleared meadow plaza so nodes never collide
    // with the signature landmark or boss monster
    const presets = {
      chinese: [
        [-0.35, 1.85],
        [-1.08, 1.32],
        [-0.58, 0.72],
        [-0.18, 0.18]
      ],
      math: [
        [-0.85, 1.85],
        [-1.42, 1.25],
        [-0.88, 0.72],
        [-0.22, 0.92],
        [0.42, 1.15],
        [0.95, 0.65]
      ],
      english: [
        [-0.95, 1.72],
        [-1.35, 1.05],
        [-0.78, 0.48],
        [-0.18, 0.15]
      ],
      science: [
        [-0.32, 1.88],
        [-1.02, 1.36],
        [-0.55, 0.74],
        [-0.15, 0.22]
      ],
      social: [
        [-0.28, 1.85],
        [-0.92, 1.38],
        [-1.35, 0.78],
        [-0.82, 0.28]
      ]
    };

    const baseList = presets[subjectId] || presets.chinese;
    if (count === baseList.length) {
      return baseList;
    }

    // Resample smoothly along polyline when unit count differs
    const pts = [];
    for (let i = 0; i < count; i++) {
      const t = count <= 1 ? 0 : i / (count - 1);
      const scaled = t * (baseList.length - 1);
      const idx = Math.min(baseList.length - 2, Math.floor(scaled));
      const frac = scaled - idx;
      const p0 = baseList[idx];
      const p1 = baseList[idx + 1];
      pts.push([
        p0[0] + (p1[0] - p0[0]) * frac,
        p0[1] + (p1[1] - p0[1]) * frac
      ]);
    }
    return pts;
  }

  function rebuildStageNodes(entry) {
    if (!entry || !entry.stageGroup) return;

    // Dispose per-node rim materials only (textures are cached & disposed in destroy())
    while (entry.stageGroup.children.length > 0) {
      const ch = entry.stageGroup.children[0];
      entry.stageGroup.remove(ch);
      if (ch.material && ch.material !== state.sharedMiniStarMat && !ch.userData.keepMat) {
        try { ch.material.dispose(); } catch (e) {}
      }
      ch.traverse((sub) => {
        if (sub !== ch && sub.material && sub.material !== state.sharedMiniStarMat && !sub.userData.keepMat) {
          try { sub.material.dispose(); } catch (e) {}
        }
      });
    }
    entry.miniStarMeshes = [];

    const nodes = resolveStageNodesForSubject(entry.subjectId);
    const waypoints = getStagePathWaypoints(entry.subjectId, nodes.length);

    // Stepping pebbles connecting consecutive nodes
    const pebbleMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.88,
      flatShading: true
    });
    for (let i = 0; i < waypoints.length - 1; i++) {
      const a = waypoints[i];
      const b = waypoints[i + 1];
      for (let s = 1; s <= 2; s++) {
        const f = s / 3;
        const stepStone = new THREE.Mesh(state.sharedNodeRimGeo, pebbleMat);
        stepStone.scale.set(0.24, 0.35, 0.24);
        stepStone.position.set(a[0] + (b[0] - a[0]) * f, 0.36, a[1] + (b[1] - a[1]) * f);
        entry.stageGroup.add(stepStone);
      }
    }

    // Build each stage circular disc node
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const wp = waypoints[i];

      const rimColor = !node.unlocked
        ? 0x94a3b8
        : node.stars > 0
          ? 0xf59e0b
          : 0xfbbf24;

      const rimMat = new THREE.MeshStandardMaterial({
        color: rimColor,
        emissive: node.unlocked ? 0xd97706 : 0x000000,
        emissiveIntensity: node.stars > 0 ? 0.2 : node.unlocked ? 0.12 : 0,
        roughness: 0.65,
        flatShading: true
      });

      const disc = new THREE.Mesh(state.sharedNodeRimGeo, rimMat);
      disc.position.set(wp[0], 0.4, wp[1]);

      const tex = getStageNodeTexture(node.unlocked, node.displayNum, node.stars);
      const topMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
      const topFace = new THREE.Mesh(state.sharedNodeTopGeo, topMat);
      topFace.rotation.x = -Math.PI / 2;
      topFace.position.y = 0.062;
      disc.add(topFace);

      // Tiny floating 3D star gems above completed nodes
      if (node.stars > 0 && state.sharedMiniStarGeo && state.sharedMiniStarMat) {
        for (let stIdx = 0; stIdx < node.stars; stIdx++) {
          const offset = (stIdx - (node.stars - 1) / 2) * 0.17;
          const mStar = new THREE.Mesh(state.sharedMiniStarGeo, state.sharedMiniStarMat);
          mStar.userData.keepMat = true;
          const baseY = 0.25 + (node.stars === 3 && stIdx === 1 ? 0.05 : 0);
          mStar.position.set(offset, baseY, 0);
          mStar.userData.baseY = baseY;
          mStar.userData.phase = i * 0.9 + stIdx * 0.7;
          disc.add(mStar);
          entry.miniStarMeshes.push(mStar);
        }
      }

      entry.stageGroup.add(disc);
    }
  }

  // =========================================================================
  // INSTANCED LOW-POLY TREE CLUSTERS (CONES + SPHERES)
  // =========================================================================
  function buildInstancedTrees(parentGroup, subjectId, treeSpots, dimList) {
    if (!treeSpots || treeSpots.length === 0) return;

    const pineSpots = [];
    const sphereSpots = [];
    const bushSpots = [];

    for (let i = 0; i < treeSpots.length; i++) {
      const sp = treeSpots[i];
      if (sp.kind === 'pine') pineSpots.push(sp);
      else if (sp.kind === 'bush') bushSpots.push(sp);
      else sphereSpots.push(sp);
    }

    const totalTrees = pineSpots.length + sphereSpots.length;
    const dummy = new THREE.Object3D();
    const tmpColor = new THREE.Color();

    // 1. Trunks InstancedMesh
    if (totalTrees > 0) {
      const trunkGeo = new THREE.CylinderGeometry(0.055, 0.088, 0.46, 6);
      const trunkMat = registerDimMaterial(
        dimList,
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.88,
          flatShading: true
        })
      );
      const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, totalTrees);
      const trunkTone = new THREE.Color(0x854d0e);
      const trunkDark = new THREE.Color(0x713f12);

      let idx = 0;
      const allTrees = pineSpots.concat(sphereSpots);
      for (let i = 0; i < allTrees.length; i++) {
        const t = allTrees[i];
        const s = t.s || 1;
        dummy.position.set(t.x, 0.35 + 0.22 * s, t.z);
        dummy.rotation.set(0, (i * 1.1) % (Math.PI * 2), (i % 2 === 0 ? 1 : -1) * 0.03);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        trunkInst.setMatrixAt(idx, dummy.matrix);
        trunkInst.setColorAt(idx, i % 2 === 0 ? trunkTone : trunkDark);
        idx++;
      }
      trunkInst.instanceMatrix.needsUpdate = true;
      if (trunkInst.instanceColor) trunkInst.instanceColor.needsUpdate = true;
      parentGroup.add(trunkInst);
    }

    // 2. Pine / Cypress Cones InstancedMesh (2 stacked cones per pine)
    if (pineSpots.length > 0) {
      const coneGeo = new THREE.ConeGeometry(0.32, 0.64, 6);
      const coneMat = registerDimMaterial(
        dimList,
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.68,
          flatShading: true
        })
      );
      const coneInst = new THREE.InstancedMesh(coneGeo, coneMat, pineSpots.length * 2);
      const pinePalette = subjectId === 'chinese'
        ? [0x10b981, 0x059669, 0x34d399, 0x15803d]
        : [0x22c55e, 0x16a34a, 0x4ade80, 0x059669];

      let cIdx = 0;
      for (let i = 0; i < pineSpots.length; i++) {
        const p = pineSpots[i];
        const s = p.s || 1;
        const baseCol = pinePalette[i % pinePalette.length];

        // Bottom tier cone
        dummy.position.set(p.x, 0.35 + 0.56 * s, p.z);
        dummy.rotation.set(0, i * 0.8, 0);
        dummy.scale.set(s * 1.05, s * 1.05, s * 1.05);
        dummy.updateMatrix();
        coneInst.setMatrixAt(cIdx, dummy.matrix);
        tmpColor.setHex(baseCol);
        coneInst.setColorAt(cIdx, tmpColor);
        cIdx++;

        // Top tier cone
        dummy.position.set(p.x, 0.35 + 0.92 * s, p.z);
        dummy.rotation.set(0, i * 0.8 + 0.5, 0);
        dummy.scale.set(s * 0.78, s * 0.88, s * 0.78);
        dummy.updateMatrix();
        coneInst.setMatrixAt(cIdx, dummy.matrix);
        tmpColor.setHex(baseCol).offsetHSL(0.01, 0.02, 0.07);
        coneInst.setColorAt(cIdx, tmpColor);
        cIdx++;
      }
      coneInst.instanceMatrix.needsUpdate = true;
      if (coneInst.instanceColor) coneInst.instanceColor.needsUpdate = true;
      parentGroup.add(coneInst);
    }

    // 3. Broadleaf Sphere Canopy InstancedMesh (1 main + 1 accent sphere puff per tree)
    if (sphereSpots.length > 0) {
      const sphGeo = new THREE.IcosahedronGeometry(0.32, 1);
      const sphMat = registerDimMaterial(
        dimList,
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.66,
          flatShading: true
        })
      );
      const sphInst = new THREE.InstancedMesh(sphGeo, sphMat, sphereSpots.length * 2);
      const leafPalette = subjectId === 'math'
        ? [0x4ade80, 0x84cc16, 0x22c55e, 0x6ee7b7]
        : subjectId === 'social'
          ? [0x84cc16, 0x4ade80, 0x22c55e, 0xa3e635]
          : [0x34d399, 0x4ade80, 0x22c55e, 0x6ee7b7];

      let sIdx = 0;
      for (let i = 0; i < sphereSpots.length; i++) {
        const sp = sphereSpots[i];
        const s = sp.s || 1;
        const colHex = leafPalette[i % leafPalette.length];

        // Main spherical crown
        dummy.position.set(sp.x, 0.35 + 0.64 * s, sp.z);
        dummy.rotation.set(i * 0.4, i * 0.9, 0);
        dummy.scale.set(s * 1.06, s * 0.94, s * 1.02);
        dummy.updateMatrix();
        sphInst.setMatrixAt(sIdx, dummy.matrix);
        tmpColor.setHex(colHex);
        sphInst.setColorAt(sIdx, tmpColor);
        sIdx++;

        // Secondary overlapping canopy lobe
        const offAng = i * 1.9;
        dummy.position.set(
          sp.x + Math.cos(offAng) * 0.14 * s,
          0.35 + 0.78 * s,
          sp.z + Math.sin(offAng) * 0.14 * s
        );
        dummy.rotation.set(i * 0.7, i * 1.3, 0.2);
        dummy.scale.set(s * 0.72, s * 0.68, s * 0.72);
        dummy.updateMatrix();
        sphInst.setMatrixAt(sIdx, dummy.matrix);
        tmpColor.setHex(colHex).offsetHSL(-0.01, 0.03, 0.06);
        sphInst.setColorAt(sIdx, tmpColor);
        sIdx++;
      }
      sphInst.instanceMatrix.needsUpdate = true;
      if (sphInst.instanceColor) sphInst.instanceColor.needsUpdate = true;
      parentGroup.add(sphInst);
    }

    // 4. Low bushes & rim foliage shrubs InstancedMesh
    if (bushSpots.length > 0) {
      const bushGeo = new THREE.DodecahedronGeometry(0.18, 0);
      const bushMat = registerDimMaterial(
        dimList,
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.74,
          flatShading: true
        })
      );
      const bushInst = new THREE.InstancedMesh(bushGeo, bushMat, bushSpots.length);
      const bushPalette = [0x4ade80, 0x86efac, 0x84cc16, 0x22c55e];
      for (let i = 0; i < bushSpots.length; i++) {
        const b = bushSpots[i];
        const s = b.s || 1;
        dummy.position.set(b.x, 0.39, b.z);
        dummy.rotation.set(0.2, i * 1.1, 0);
        dummy.scale.set(s * 1.15, s * 0.75, s * 1.05);
        dummy.updateMatrix();
        bushInst.setMatrixAt(i, dummy.matrix);
        tmpColor.setHex(bushPalette[i % bushPalette.length]);
        bushInst.setColorAt(i, tmpColor);
      }
      bushInst.instanceMatrix.needsUpdate = true;
      if (bushInst.instanceColor) bushInst.instanceColor.needsUpdate = true;
      parentGroup.add(bushInst);
    }
  }

  // =========================================================================
  // PROCEDURAL BOSS / MONSTER FIGURE PER ISLAND
  // =========================================================================
  function buildIslandBossMonster(parentGroup, subjectId, pos, dimList) {
    const meta = resolveSubjectMeta(subjectId);
    const bossRoot = new THREE.Group();
    bossRoot.position.set(pos[0], pos[1], pos[2]);

    const bodyGroup = new THREE.Group();
    bossRoot.add(bodyGroup);

    const bodyMat = registerDimMaterial(
      dimList,
      new THREE.MeshStandardMaterial({
        color: meta.hex,
        emissive: meta.hex,
        emissiveIntensity: 0.14,
        roughness: 0.45,
        metalness: 0.08,
        flatShading: true
      })
    );
    const bellyMat = registerDimMaterial(
      dimList,
      new THREE.MeshStandardMaterial({
        color: 0xfffbeb,
        roughness: 0.65
      })
    );
    const hornMat = registerDimMaterial(
      dimList,
      new THREE.MeshStandardMaterial({
        color: subjectId === 'social' ? 0xfbbf24 : 0xfef08a,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.18,
        roughness: 0.4,
        flatShading: true
      })
    );
    const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });
    const pupilMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15 });

    // Capsule body
    const capsule = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.24, 6, 12), bodyMat);
    capsule.position.y = 0.34;
    bodyGroup.add(capsule);

    // Cream belly patch
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), bellyMat);
    belly.scale.set(0.95, 1.05, 0.45);
    belly.position.set(0, 0.28, 0.16);
    bodyGroup.add(belly);

    // Big expressive eyes + pupils + catchlights
    const eyeGeo = new THREE.SphereGeometry(0.082, 10, 8);
    const pupilGeo = new THREE.SphereGeometry(0.044, 8, 8);
    const shineGeo = new THREE.SphereGeometry(0.016, 6, 6);
    const eyeSides = [-0.088, 0.088];
    for (let i = 0; i < eyeSides.length; i++) {
      const ex = eyeSides[i];
      const eye = new THREE.Mesh(eyeGeo, eyeWhiteMat);
      eye.position.set(ex, 0.44, 0.185);
      bodyGroup.add(eye);

      const pupil = new THREE.Mesh(pupilGeo, pupilMat);
      pupil.position.set(ex, 0.44, 0.245);
      bodyGroup.add(pupil);

      const shine = new THREE.Mesh(shineGeo, eyeWhiteMat);
      shine.position.set(ex + 0.016, 0.458, 0.278);
      bodyGroup.add(shine);
    }

    // Subject-themed horns or ears
    if (subjectId === 'english') {
      // Tall cute floppy/bunny ears
      const earGeo = new THREE.CapsuleGeometry(0.045, 0.18, 4, 8);
      const lEar = new THREE.Mesh(earGeo, bodyMat);
      lEar.position.set(-0.13, 0.67, 0);
      lEar.rotation.z = 0.22;
      const rEar = new THREE.Mesh(earGeo, bodyMat);
      rEar.position.set(0.13, 0.67, 0);
      rEar.rotation.z = -0.22;
      bodyGroup.add(lEar, rEar);
    } else if (subjectId === 'science') {
      // Glowing antenna horns
      const stalkGeo = new THREE.CylinderGeometry(0.018, 0.025, 0.18, 6);
      const bulbGeo = new THREE.SphereGeometry(0.055, 8, 8);
      const sides = [-0.11, 0.11];
      for (let i = 0; i < sides.length; i++) {
        const s = sides[i];
        const stalk = new THREE.Mesh(stalkGeo, bodyMat);
        stalk.position.set(s, 0.62, 0);
        stalk.rotation.z = s > 0 ? -0.28 : 0.28;
        const bulb = new THREE.Mesh(bulbGeo, hornMat);
        bulb.position.set(s * 1.35, 0.72, 0);
        bodyGroup.add(stalk, bulb);
      }
    } else {
      // Curved / pointed horns
      const hornGeo = new THREE.ConeGeometry(0.055, 0.2, 7);
      const lHorn = new THREE.Mesh(hornGeo, hornMat);
      lHorn.position.set(-0.14, 0.63, 0.02);
      lHorn.rotation.z = 0.38;
      const rHorn = new THREE.Mesh(hornGeo, hornMat);
      rHorn.position.set(0.14, 0.63, 0.02);
      rHorn.rotation.z = -0.38;
      bodyGroup.add(lHorn, rHorn);
    }

    // Stubby arms & little feet
    const armGeo = new THREE.CapsuleGeometry(0.042, 0.1, 4, 6);
    const leftArm = new THREE.Mesh(armGeo, bodyMat);
    leftArm.position.set(-0.24, 0.32, 0.03);
    leftArm.rotation.z = 0.55;
    const rightArm = new THREE.Mesh(armGeo, bodyMat);
    rightArm.position.set(0.24, 0.32, 0.03);
    rightArm.rotation.z = -0.55;
    bodyGroup.add(leftArm, rightArm);

    const footGeo = new THREE.SphereGeometry(0.072, 7, 6);
    const leftFoot = new THREE.Mesh(footGeo, bodyMat);
    leftFoot.scale.set(1, 0.65, 1.3);
    leftFoot.position.set(-0.1, 0.06, 0.05);
    const rightFoot = new THREE.Mesh(footGeo, bodyMat);
    rightFoot.scale.set(1, 0.65, 1.3);
    rightFoot.position.set(0.1, 0.06, 0.05);
    bodyGroup.add(leftFoot, rightFoot);

    // Victory crown (visible when bossCleared)
    const crownGroup = new THREE.Group();
    crownGroup.position.set(0, 0.72, 0);
    const crownBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.09, 0.07, 8),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.45, metalness: 0.5, roughness: 0.25 })
    );
    crownGroup.add(crownBand);
    for (let i = 0; i < 4; i++) {
      const ca = (i / 4) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.08, 4), crownBand.material);
      spike.position.set(Math.cos(ca) * 0.07, 0.065, Math.sin(ca) * 0.07);
      crownGroup.add(spike);
    }
    crownGroup.visible = false;
    bodyGroup.add(crownGroup);

    // Soft additive selection glow ring beneath boss
    const auraMat = new THREE.MeshBasicMaterial({
      color: meta.hex,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const auraRing = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.42, 24), auraMat);
    auraRing.rotation.x = -Math.PI / 2;
    auraRing.position.y = 0.02;
    bossRoot.add(auraRing);

    parentGroup.add(bossRoot);

    return {
      root: bossRoot,
      bodyGroup,
      bodyMat,
      auraMat,
      auraRing,
      crownGroup,
      leftArm,
      rightArm,
      currentScale: 1,
      currentGlow: 0.14
    };
  }

  // =========================================================================
  // 5 SUBJECT-SPECIFIC SIGNATURE LANDMARKS
  // =========================================================================

  // 1. CHINESE (文字森林 / 國語) — Open Book + Giant Pencils + Dense Tree Clusters
  function buildChineseLandmark(parentGroup, dimList) {
    const anim = {};

    // Instanced dense pine + broadleaf tree clusters ("文字森林")
    const treeSpots = [
      { x: -1.78, z: -0.62, s: 1.08, kind: 'pine' },
      { x: -1.45, z: -1.25, s: 0.92, kind: 'pine' },
      { x: -0.82, z: -1.58, s: 1.05, kind: 'pine' },
      { x: -1.92, z: 0.18, s: 0.85, kind: 'sphere' },
      { x: -1.62, z: 0.85, s: 0.8, kind: 'pine' },
      { x: 0.25, z: -1.68, s: 0.96, kind: 'sphere' },
      { x: 1.02, z: -1.52, s: 1.12, kind: 'pine' },
      { x: 1.68, z: -1.02, s: 0.95, kind: 'sphere' },
      { x: 1.92, z: -0.28, s: 0.88, kind: 'pine' },
      { x: 1.85, z: 0.68, s: 0.76, kind: 'sphere' },
      { x: -1.92, z: 1.15, s: 0.9, kind: 'bush' },
      { x: 1.48, z: 1.45, s: 0.85, kind: 'bush' },
      { x: 0.72, z: 1.82, s: 0.8, kind: 'bush' }
    ];
    buildInstancedTrees(parentGroup, 'chinese', treeSpots, dimList);

    // Open Book resting cleanly on front-right clearing
    const bookGroup = new THREE.Group();
    bookGroup.position.set(0.82, 0.5, 0.52);
    bookGroup.rotation.set(0.18, -0.35, 0);

    const coverMat = registerDimMaterial(
      dimList,
      new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.45, flatShading: true })
    );
    const goldMat = registerDimMaterial(
      dimList,
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.22, metalness: 0.5, roughness: 0.3 })
    );
    const pageTex = createBookPageTexture();
    const pageMat = registerDimMaterial(
      dimList,
      new THREE.MeshStandardMaterial({ map: pageTex, roughness: 0.65 })
    );

    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.12, 8), goldMat);
    spine.rotation.x = Math.PI / 2;
    spine.position.y = -0.05;
    bookGroup.add(spine);

    const createHalf = (side) => {
      const half = new THREE.Group();
      half.rotation.z = side * -0.22;

      const cover = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.06, 1.14), coverMat);
      cover.position.set(side * 0.46, -0.05, 0);
      half.add(cover);

      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 1.16), goldMat);
      trim.position.set(side * 0.88, -0.04, 0);
      half.add(trim);

      const pGeo = new THREE.BoxGeometry(0.78, 0.1, 1.02, 5, 1, 1);
      const pAttr = pGeo.attributes.position;
      for (let i = 0; i < pAttr.count; i++) {
        const px = pAttr.getX(i);
        const py = pAttr.getY(i);
        const norm = (px + 0.39) / 0.78;
        pAttr.setY(i, py + Math.sin(norm * Math.PI) * 0.11);
      }
      pGeo.computeVertexNormals();
      const pageMesh = new THREE.Mesh(pGeo, pageMat);
      pageMesh.position.set(side * 0.43, 0.03, 0);
      half.add(pageMesh);
      return half;
    };
    const leftHalf = createHalf(-1);
    const rightHalf = createHalf(1);
    bookGroup.add(leftHalf, rightHalf);
    parentGroup.add(bookGroup);

    // Giant Pencils planted behind/beside the open book!
    function makeGiantPencil(bodyHex, height) {
      const pGroup = new THREE.Group();
      const bodyMat = registerDimMaterial(
        dimList,
        new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.45, flatShading: true })
      );
      const woodMat = registerDimMaterial(
        dimList,
        new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.7, flatShading: true })
      );
      const leadMat = registerDimMaterial(
        dimList,
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
      );
      const ferruleMat = registerDimMaterial(
        dimList,
        new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.65, roughness: 0.25 })
      );
      const eraserMat = registerDimMaterial(
        dimList,
        new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.7 })
      );

      const shaftLen = height * 0.65;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, shaftLen, 6), bodyMat);
      shaft.position.y = shaftLen / 2 + 0.35;
      pGroup.add(shaft);

      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.32, 6), woodMat);
      cone.rotation.x = Math.PI;
      cone.position.y = 0.19;
      pGroup.add(cone);

      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.12, 6), leadMat);
      tip.rotation.x = Math.PI;
      tip.position.y = 0.05;
      pGroup.add(tip);

      const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.14, 10), ferruleMat);
      ferrule.position.y = shaftLen + 0.42;
      pGroup.add(ferrule);

      const eraser = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.16, 10), eraserMat);
      eraser.position.y = shaftLen + 0.56;
      pGroup.add(eraser);

      return pGroup;
    }

    const pencil1 = makeGiantPencil(0xfacc15, 1.85);
    pencil1.position.set(1.22, 0.36, -0.52);
    pencil1.rotation.set(0.14, 0.25, -0.22);
    parentGroup.add(pencil1);

    const pencil2 = makeGiantPencil(0x38bdf8, 1.48);
    pencil2.position.set(0.55, 0.36, -0.78);
    pencil2.rotation.set(-0.1, -0.2, 0.26);
    parentGroup.add(pencil2);

    // Subtle rising golden sparkles from book
    const motes = [];
    const moteGeo = new THREE.OctahedronGeometry(0.065, 0);
    const moteMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.75,
      transparent: true,
      opacity: 0.9
    });
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(moteGeo, moteMat.clone());
      parentGroup.add(m);
      motes.push({ mesh: m, phase: (i / 4) * Math.PI * 2, radius: 0.35 + (i % 2) * 0.18, speed: 0.5 + i * 0.1 });
    }

    anim.update = (t) => {
      bookGroup.position.y = 0.52 + Math.sin(t * 1.8) * 0.05;
      leftHalf.rotation.z = 0.22 + Math.sin(t * 2.0) * 0.03;
      rightHalf.rotation.z = -0.22 - Math.sin(t * 2.0) * 0.03;

      for (let i = 0; i < motes.length; i++) {
        const mt = motes[i];
        const cycle = (t * mt.speed + mt.phase) % 2.0;
        const frac = cycle / 2.0;
        const ang = t * 1.1 + mt.phase;
        mt.mesh.position.set(
          0.82 + Math.cos(ang) * mt.radius,
          0.85 + frac * 1.1,
          0.52 + Math.sin(ang) * mt.radius * 0.6
        );
        mt.mesh.rotation.y = t * 2.2 + i;
        mt.mesh.scale.setScalar(Math.sin(frac * Math.PI) * 1.05 + 0.05);
        mt.mesh.material.opacity = Math.sin(frac * Math.PI) * 0.88;
      }
    };

    return anim;
  }

  // 2. MATH (數字火山 / 數學) — Volcano + Smoke Puffs + Number Blocks + Tree Clusters
  function buildMathLandmark(parentGroup, dimList) {
    const anim = {};

    const treeSpots = [
      { x: -1.85, z: -0.45, s: 0.95, kind: 'sphere' },
      { x: -1.55, z: -1.15, s: 0.85, kind: 'pine' },
      { x: -1.12, z: -1.58, s: 0.92, kind: 'sphere' },
      { x: 1.48, z: -1.25, s: 0.96, kind: 'sphere' },
      { x: 1.88, z: -0.55, s: 1.02, kind: 'sphere' },
      { x: 1.92, z: 0.25, s: 0.88, kind: 'pine' },
      { x: 1.65, z: 1.18, s: 0.82, kind: 'sphere' },
      { x: -1.88, z: 0.55, s: 0.82, kind: 'pine' },
      { x: -1.62, z: 1.55, s: 0.9, kind: 'bush' },
      { x: 1.38, z: 1.68, s: 0.85, kind: 'bush' }
    ];
    buildInstancedTrees(parentGroup, 'math', treeSpots, dimList);

    // Stylized Volcano Cone (shifted slightly back-left so front plaza has 6 math stage nodes)
    const volX = -0.15;
    const volZ = -0.78;
    const volcanoH = 1.95;
    const volcanoGeo = new THREE.CylinderGeometry(0.54, 1.32, volcanoH, 12, 5, false);
    const vPos = volcanoGeo.attributes.position;
    const vCol = new Float32Array(vPos.count * 3);

    const cBase = new THREE.Color(0x9a3412);
    const cSlope = new THREE.Color(0x6b4f45);
    const cRim = new THREE.Color(0x7c2d12);
    const tmp = new THREE.Color();

    for (let i = 0; i < vPos.count; i++) {
      let vx = vPos.getX(i);
      let vy = vPos.getY(i);
      let vz = vPos.getZ(i);
      const tH = (vy + volcanoH / 2) / volcanoH;
      const ang = Math.atan2(vz, vx);
      const ridge = 1 + Math.sin(ang * 5) * 0.08 * (1 - tH * 0.45) + Math.cos(ang * 3 + 0.8) * 0.05;
      vx *= ridge;
      vz *= ridge;
      if (tH > 0.95) vy += Math.sin(ang * 5) * 0.06;
      vPos.setXYZ(i, vx, vy, vz);

      if (tH < 0.35) tmp.copy(cBase).lerp(cSlope, tH / 0.35);
      else tmp.copy(cSlope).lerp(cRim, (tH - 0.35) / 0.65);

      vCol[i * 3] = tmp.r;
      vCol[i * 3 + 1] = tmp.g;
      vCol[i * 3 + 2] = tmp.b;
    }
    volcanoGeo.setAttribute('color', new THREE.Float32BufferAttribute(vCol, 3));
    volcanoGeo.computeVertexNormals();

    const volcanoMat = registerDimMaterial(
      dimList,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, flatShading: true })
    );
    const volcano = new THREE.Mesh(volcanoGeo, volcanoMat);
    volcano.position.set(volX, 0.32 + volcanoH / 2, volZ);
    parentGroup.add(volcano);

    // Molten Lava Pool inside Crater
    const lavaMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xff5a00,
      emissiveIntensity: 1.1,
      roughness: 0.3,
      flatShading: true
    });
    const lavaPool = new THREE.Mesh(new THREE.CircleGeometry(0.48, 12), lavaMat);
    lavaPool.rotation.x = -Math.PI / 2;
    lavaPool.position.set(volX, 0.32 + volcanoH - 0.03, volZ);
    parentGroup.add(lavaPool);

    const lavaCore = new THREE.Mesh(
      new THREE.CircleGeometry(0.24, 10),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92 })
    );
    lavaCore.rotation.x = -Math.PI / 2;
    lavaCore.position.set(volX, 0.32 + volcanoH - 0.01, volZ);
    parentGroup.add(lavaCore);

    // Lava crack streaks down front slope
    const rivMat = new THREE.MeshStandardMaterial({
      color: 0xfb923c,
      emissive: 0xf97316,
      emissiveIntensity: 0.85,
      roughness: 0.35
    });
    const riv1 = new THREE.Mesh(new THREE.BoxGeometry(0.13, 1.0, 0.07), rivMat);
    riv1.position.set(volX + 0.14, 1.62, volZ + 0.65);
    riv1.rotation.set(-0.4, 0.18, -0.14);
    parentGroup.add(riv1);

    // Rising Smoke Puffs
    const smokePuffs = [];
    const puffGeo = new THREE.IcosahedronGeometry(0.3, 1);
    for (let i = 0; i < 6; i++) {
      const pMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xffe4d6,
        emissiveIntensity: 0.25,
        roughness: 0.9,
        flatShading: true,
        transparent: true,
        opacity: 0.85
      });
      const puff = new THREE.Mesh(puffGeo, pMat);
      parentGroup.add(puff);
      smokePuffs.push({
        mesh: puff,
        offset: i / 6,
        driftX: (i % 2 === 0 ? 1 : -1) * (0.16 + (i % 3) * 0.1),
        driftZ: ((i % 3) - 1) * 0.12
      });
    }

    // Number Blocks ("1", "2", "3", "+") stacked playfully at front-right!
    const blockSpecs = [
      { ch: '1', col: '#3b82f6', x: 1.0, y: 0.58, z: -0.06, ry: 0.25 },
      { ch: '2', col: '#f59e0b', x: 1.48, y: 0.58, z: 0.14, ry: -0.22 },
      { ch: '3', col: '#10b981', x: 1.24, y: 1.03, z: 0.04, ry: 0.12 },
      { ch: '+', col: '#ec4899', x: 1.4, y: 0.54, z: 0.68, ry: 0.42, s: 0.86 }
    ];
    const blockGeo = new THREE.BoxGeometry(0.44, 0.44, 0.44);
    for (let i = 0; i < blockSpecs.length; i++) {
      const b = blockSpecs[i];
      const tex = createToyBlockTexture(b.ch, b.col, '#ffffff', b.col);
      const mat = registerDimMaterial(
        dimList,
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42 })
      );
      const cube = new THREE.Mesh(blockGeo, mat);
      cube.position.set(b.x, b.y, b.z);
      cube.rotation.y = b.ry;
      if (b.s) cube.scale.setScalar(b.s);
      parentGroup.add(cube);
    }

    anim.update = (t) => {
      const pulse = 0.5 + 0.5 * Math.sin(t * 3.0);
      lavaMat.emissiveIntensity = 1.0 + pulse * 0.6;
      lavaCore.scale.setScalar(0.9 + pulse * 0.22);

      for (let i = 0; i < smokePuffs.length; i++) {
        const sp = smokePuffs[i];
        const frac = (t * 0.26 + sp.offset) % 1;
        sp.mesh.position.set(
          volX + Math.sin(t * 1.1 + i) * 0.12 + sp.driftX * frac * 1.5,
          2.38 + frac * 1.55,
          volZ + sp.driftZ * frac * 1.1
        );
        const s = 0.55 + frac * 1.35;
        sp.mesh.scale.set(s * 1.1, s * 0.88, s);
        sp.mesh.rotation.y = t * 0.55 + i;
        sp.mesh.material.opacity = Math.sin(frac * Math.PI) * 0.82;
      }
    };

    return anim;
  }

  // 3. ENGLISH (ABC 字母島 / 英文) — ABC Block Tower + Curved Palm Trees + Cove
  function buildEnglishLandmark(parentGroup, dimList) {
    const anim = {};

    // Tropical bush & tree clusters around back-left / edge
    const treeSpots = [
      { x: -1.82, z: -0.35, s: 0.9, kind: 'sphere' },
      { x: -1.45, z: -1.32, s: 0.84, kind: 'sphere' },
      { x: 1.85, z: -0.75, s: 0.85, kind: 'sphere' },
      { x: -1.85, z: 0.75, s: 0.88, kind: 'bush' },
      { x: 1.75, z: 0.45, s: 0.82, kind: 'bush' },
      { x: 0.45, z: 1.78, s: 0.85, kind: 'bush' }
    ];
    buildInstancedTrees(parentGroup, 'english', treeSpots, dimList);

    // Turquoise sandy lagoon cove on right-front
    const sandRim = new THREE.Mesh(
      new THREE.RingGeometry(0.66, 0.94, 18),
      registerDimMaterial(dimList, new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.9, side: THREE.DoubleSide }))
    );
    sandRim.rotation.x = -Math.PI / 2;
    sandRim.position.set(0.92, 0.37, 1.02);
    parentGroup.add(sandRim);

    const lagoon = new THREE.Mesh(
      new THREE.CircleGeometry(0.7, 18),
      registerDimMaterial(
        dimList,
        new THREE.MeshStandardMaterial({
          color: 0x22d3ee,
          emissive: 0x0284c7,
          emissiveIntensity: 0.25,
          roughness: 0.18,
          transparent: true,
          opacity: 0.92
        })
      )
    );
    lagoon.rotation.x = -Math.PI / 2;
    lagoon.position.set(0.92, 0.39, 1.02);
    parentGroup.add(lagoon);

    // ABC Block Tower! (A, B, C, ★)
    const towerGroup = new THREE.Group();
    towerGroup.position.set(0.72, 0.36, -0.08);

    const blockSpecs = [
      { ch: 'A', col: '#8b5cf6', x: -0.25, y: 0.24, z: 0.04, ry: 0.14 },
      { ch: 'B', col: '#3b82f6', x: 0.25, y: 0.24, z: -0.04, ry: -0.18 },
      { ch: 'C', col: '#ec4899', x: 0.0, y: 0.72, z: 0.0, ry: 0.08 },
      { ch: '★', col: '#f59e0b', x: 0.0, y: 1.16, z: 0.0, ry: -0.25, s: 0.84 }
    ];
    const blockGeo = new THREE.BoxGeometry(0.46, 0.46, 0.46);
    for (let i = 0; i < blockSpecs.length; i++) {
      const b = blockSpecs[i];
      const tex = createToyBlockTexture(b.ch, b.col, '#ffffff', b.col);
      const mat = registerDimMaterial(dimList, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42 }));
      const cube = new THREE.Mesh(blockGeo, mat);
      cube.position.set(b.x, b.y, b.z);
      cube.rotation.y = b.ry;
      if (b.s) cube.scale.setScalar(b.s);
      towerGroup.add(cube);
    }
    parentGroup.add(towerGroup);

    // Curved Palm Trees (4 lush swaying tropical palms framed behind tower & left)
    const palmTrunkMat = registerDimMaterial(dimList, new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.85, flatShading: true }));
    const frondMat = registerDimMaterial(dimList, new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.58, flatShading: true, side: THREE.DoubleSide }));
    const frondLightMat = registerDimMaterial(dimList, new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.55, flatShading: true, side: THREE.DoubleSide }));
    const cocoMat = registerDimMaterial(dimList, new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.78 }));

    const palmGroups = [];
    const palmSpecs = [
      { x: -1.32, z: -0.92, h: 1.72, lean: 0.44, rotY: 2.35, s: 1.05 },
      { x: -0.35, z: -1.52, h: 1.56, lean: 0.34, rotY: 1.55, s: 0.94 },
      { x: 1.48, z: -1.08, h: 1.66, lean: 0.4, rotY: -0.35, s: 0.98 },
      { x: 1.72, z: 0.25, h: 1.38, lean: 0.38, rotY: -0.75, s: 0.86 }
    ];
    const frondGeo = new THREE.ConeGeometry(0.24, 1.02, 4);
    frondGeo.scale(1, 1, 0.25);

    for (let i = 0; i < palmSpecs.length; i++) {
      const p = palmSpecs[i];
      const palm = new THREE.Group();
      palm.position.set(p.x, 0.36, p.z);
      palm.rotation.y = p.rotY;
      palm.scale.setScalar(p.s);

      const segs = 6;
      let curX = 0;
      let curY = 0;
      const segLen = p.h / segs;
      for (let s = 0; s < segs; s++) {
        const tilt = (s / segs) * p.lean;
        const rBot = 0.12 - s * 0.011;
        const rTop = 0.105 - s * 0.011;
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, segLen * 1.1, 6), palmTrunkMat);
        seg.position.set(curX + Math.sin(tilt) * segLen * 0.5, curY + Math.cos(tilt) * segLen * 0.5, 0);
        seg.rotation.z = -tilt;
        palm.add(seg);
        curX += Math.sin(tilt) * segLen;
        curY += Math.cos(tilt) * segLen;
      }

      const crown = new THREE.Group();
      crown.position.set(curX, curY, 0);
      for (let f = 0; f < 6; f++) {
        const fa = (f / 6) * Math.PI * 2;
        const frondHolder = new THREE.Group();
        frondHolder.rotation.y = fa;
        const frond = new THREE.Mesh(frondGeo, f % 2 === 0 ? frondMat : frondLightMat);
        frond.position.set(0.45, -0.07, 0);
        frond.rotation.z = -Math.PI * 0.62;
        frondHolder.add(frond);
        crown.add(frondHolder);
      }
      for (let c = 0; c < 3; c++) {
        const ca = (c / 3) * Math.PI * 2;
        const coco = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), cocoMat);
        coco.position.set(Math.cos(ca) * 0.11, -0.09, Math.sin(ca) * 0.11);
        crown.add(coco);
      }
      palm.add(crown);
      parentGroup.add(palm);
      palmGroups.push({ crown, phase: i * 1.4 });
    }

    anim.update = (t) => {
      for (let i = 0; i < palmGroups.length; i++) {
        const pg = palmGroups[i];
        pg.crown.rotation.z = Math.sin(t * 1.5 + pg.phase) * 0.07;
        pg.crown.rotation.x = Math.cos(t * 1.2 + pg.phase) * 0.05;
      }
    };

    return anim;
  }

  // 4. SCIENCE (探險叢林 / 自然) — Giant Spotted Mushrooms + Giant Leaves + Tree Clusters
  function buildScienceLandmark(parentGroup, dimList) {
    const anim = {};

    // Lush jungle tree clusters
    const treeSpots = [
      { x: -1.82, z: -0.58, s: 1.05, kind: 'sphere' },
      { x: -1.42, z: -1.35, s: 1.0, kind: 'pine' },
      { x: -0.58, z: -1.68, s: 1.08, kind: 'sphere' },
      { x: -1.85, z: 0.45, s: 0.85, kind: 'sphere' },
      { x: -1.55, z: 1.15, s: 0.78, kind: 'pine' },
      { x: 1.82, z: -0.52, s: 0.92, kind: 'sphere' },
      { x: 1.75, z: 0.48, s: 0.86, kind: 'sphere' },
      { x: 1.45, z: 1.38, s: 0.9, kind: 'bush' },
      { x: 0.68, z: 1.78, s: 0.85, kind: 'bush' }
    ];
    buildInstancedTrees(parentGroup, 'science', treeSpots, dimList);

    // Giant Spotted Mushrooms (hero red-coral + pastel purple/gold mushrooms)
    const stemMat = registerDimMaterial(
      dimList,
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.68, flatShading: true })
    );
    const spotMat = registerDimMaterial(
      dimList,
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef9c3, emissiveIntensity: 0.35, roughness: 0.35 })
    );
    const mushroomSpecs = [
      { x: 0.68, z: -0.52, h: 1.18, capR: 0.68, capCol: 0xef4444, emissive: 0xb91c1c, tilt: -0.06 },
      { x: 1.38, z: -0.12, h: 0.78, capR: 0.46, capCol: 0xf59e0b, emissive: 0xd97706, tilt: -0.14 },
      { x: 0.12, z: -1.08, h: 0.88, capR: 0.5, capCol: 0xec4899, emissive: 0xbe185d, tilt: 0.1 },
      { x: 1.18, z: -1.05, h: 0.62, capR: 0.36, capCol: 0x14b8a6, emissive: 0x0f766e, tilt: -0.08 }
    ];
    const spotGeo = new THREE.SphereGeometry(0.08, 6, 6);
    const mushroomCaps = [];

    for (let i = 0; i < mushroomSpecs.length; i++) {
      const m = mushroomSpecs[i];
      const shroom = new THREE.Group();
      shroom.position.set(m.x, 0.35, m.z);
      shroom.rotation.z = m.tilt;

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(m.capR * 0.24, m.capR * 0.35, m.h, 8), stemMat);
      stem.position.y = m.h / 2;
      shroom.add(stem);

      const capMat = registerDimMaterial(
        dimList,
        new THREE.MeshStandardMaterial({
          color: m.capCol,
          emissive: m.emissive,
          emissiveIntensity: 0.25,
          roughness: 0.42,
          flatShading: true
        })
      );
      const cap = new THREE.Mesh(new THREE.SphereGeometry(m.capR, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), capMat);
      cap.position.y = m.h - 0.04;
      shroom.add(cap);
      mushroomCaps.push({ mat: capMat, phase: i * 1.1 });

      for (let s = 0; s < 5; s++) {
        const sa = (s / 5) * Math.PI * 2 + i * 0.6;
        const elev = s === 0 ? 0.2 : 0.62;
        const spot = new THREE.Mesh(spotGeo, spotMat);
        spot.scale.setScalar(m.capR * 1.35);
        spot.position.set(
          Math.sin(elev) * Math.cos(sa) * m.capR * 0.94,
          m.h - 0.04 + Math.cos(elev) * m.capR * 0.94,
          Math.sin(elev) * Math.sin(sa) * m.capR * 0.94
        );
        shroom.add(spot);
      }

      parentGroup.add(shroom);
    }

    // Giant Tropical Leaves fanning out around the mushrooms!
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.bezierCurveTo(0.38, 0.32, 0.48, 0.85, 0.16, 1.3);
    leafShape.quadraticCurveTo(0, 1.48, 0, 1.52);
    leafShape.quadraticCurveTo(0, 1.48, -0.16, 1.3);
    leafShape.bezierCurveTo(-0.48, 0.85, -0.38, 0.32, 0, 0);

    const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
      depth: 0.04,
      bevelEnabled: false,
      curveSegments: 8
    });

    const leafMat1 = registerDimMaterial(
      dimList,
      new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.52, flatShading: true })
    );
    const leafMat2 = registerDimMaterial(
      dimList,
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.52, flatShading: true })
    );

    const leafSpecs = [
      { x: 0.78, z: 0.32, ry: 0.25, tilt: 1.05, s: 1.25, mat: leafMat1 },
      { x: 1.25, z: 0.58, ry: -0.65, tilt: 1.15, s: 1.15, mat: leafMat2 },
      { x: 0.25, z: 0.15, ry: 1.05, tilt: 1.0, s: 1.12, mat: leafMat2 },
      { x: 1.48, z: -0.42, ry: -1.45, tilt: 0.98, s: 1.18, mat: leafMat1 },
      { x: 0.52, z: -1.25, ry: 2.85, tilt: 0.86, s: 1.2, mat: leafMat2 }
    ];

    const giantLeaves = [];
    for (let i = 0; i < leafSpecs.length; i++) {
      const ls = leafSpecs[i];
      const holder = new THREE.Group();
      holder.position.set(ls.x, 0.36, ls.z);
      holder.rotation.y = ls.ry;
      const blade = new THREE.Mesh(leafGeo, ls.mat);
      blade.scale.setScalar(ls.s);
      blade.rotation.x = ls.tilt;
      holder.add(blade);
      parentGroup.add(holder);
      giantLeaves.push({ blade, baseTilt: ls.tilt, phase: i * 1.2 });
    }

    // Small glowing science crystal beside the leaves
    const shardMat = registerDimMaterial(
      dimList,
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.55,
        roughness: 0.2,
        flatShading: true
      })
    );
    const crystal = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.46, 5), shardMat);
    crystal.position.set(0.45, 0.56, 0.88);
    crystal.rotation.z = 0.2;
    parentGroup.add(crystal);

    anim.update = (t) => {
      for (let i = 0; i < mushroomCaps.length; i++) {
        const mc = mushroomCaps[i];
        mc.mat.emissiveIntensity = 0.22 + 0.14 * Math.sin(t * 2.0 + mc.phase);
      }
      for (let i = 0; i < giantLeaves.length; i++) {
        const gl = giantLeaves[i];
        gl.blade.rotation.x = gl.baseTilt + Math.sin(t * 1.4 + gl.phase) * 0.045;
      }
    };

    return anim;
  }

  // 5. SOCIAL (寶島城堡 / 社會) — Storybook Castle with Towers & Flags + Tree Clusters
  function buildSocialLandmark(parentGroup, dimList) {
    const anim = {};

    const treeSpots = [
      { x: -1.85, z: -0.25, s: 1.05, kind: 'sphere' },
      { x: -1.55, z: -1.12, s: 0.98, kind: 'pine' },
      { x: -0.75, z: -1.62, s: 0.92, kind: 'pine' },
      { x: 1.65, z: -1.12, s: 0.95, kind: 'pine' },
      { x: 1.92, z: -0.35, s: 1.02, kind: 'sphere' },
      { x: 1.82, z: 0.52, s: 0.86, kind: 'pine' },
      { x: -1.88, z: 0.65, s: 0.86, kind: 'sphere' },
      { x: -1.78, z: 1.38, s: 0.88, kind: 'bush' },
      { x: 1.42, z: 1.52, s: 0.9, kind: 'bush' }
    ];
    buildInstancedTrees(parentGroup, 'social', treeSpots, dimList);

    const stoneMat = registerDimMaterial(dimList, new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.82, flatShading: true }));
    const stoneTrimMat = registerDimMaterial(dimList, new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.86, flatShading: true }));
    const roofRedMat = registerDimMaterial(dimList, new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.48, flatShading: true }));
    const roofGoldMat = registerDimMaterial(dimList, new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.42, flatShading: true }));
    const woodMat = registerDimMaterial(dimList, new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.84, flatShading: true }));
    const winGlowMat = registerDimMaterial(
      dimList,
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.75, roughness: 0.3 })
    );

    const castle = new THREE.Group();
    castle.position.set(0.55, 0.35, -0.45);

    // Courtyard plinth
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.24, 0.24, 8), stoneTrimMat);
    plinth.position.y = 0.12;
    castle.add(plinth);

    // Central Fortress Keep Tower
    const keep = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.68, 1.45, 8), stoneMat);
    keep.position.y = 0.92;
    castle.add(keep);

    // Parapet & battlements
    const parapet = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.66, 0.16, 8), stoneTrimMat);
    parapet.position.y = 1.66;
    castle.add(parapet);

    const merlonGeo = new THREE.BoxGeometry(0.16, 0.18, 0.14);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const merlon = new THREE.Mesh(merlonGeo, stoneMat);
      merlon.position.set(Math.cos(a) * 0.6, 1.81, Math.sin(a) * 0.6);
      merlon.rotation.y = -a;
      castle.add(merlon);
    }

    // Central conical spire roof
    const centralCap = new THREE.Mesh(new THREE.ConeGeometry(0.54, 0.66, 8), roofRedMat);
    centralCap.position.y = 2.08;
    castle.add(centralCap);

    // Flanking Cylindrical Watchtowers with Red Conical Roofs & Pennant Flags
    const poleMat = registerDimMaterial(dimList, new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.55, roughness: 0.3 }));
    const pennantMat = registerDimMaterial(dimList, new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45, side: THREE.DoubleSide }));
    const pennants = [];

    const towerCoords = [
      { x: -0.88, z: 0.16, h: 1.06, r: 0.3, roofCol: roofRedMat },
      { x: 0.88, z: 0.16, h: 1.06, r: 0.3, roofCol: roofRedMat },
      { x: 0.0, z: -0.78, h: 1.24, r: 0.28, roofCol: roofGoldMat }
    ];
    for (let i = 0; i < towerCoords.length; i++) {
      const tc = towerCoords[i];
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(tc.r, tc.r + 0.05, tc.h, 8), stoneMat);
      tower.position.set(tc.x, 0.18 + tc.h / 2, tc.z);
      castle.add(tower);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(tc.r + 0.1, 0.56, 8), tc.roofCol);
      roof.position.set(tc.x, 0.18 + tc.h + 0.26, tc.z);
      castle.add(roof);

      const tWin = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 0.08), winGlowMat);
      tWin.position.set(tc.x, 0.18 + tc.h * 0.58, tc.z + tc.r);
      castle.add(tWin);

      // Mini spire pennant
      const miniPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.45, 5), poleMat);
      miniPole.position.set(tc.x, 0.18 + tc.h + 0.7, tc.z);
      castle.add(miniPole);

      const penGeo = new THREE.PlaneGeometry(0.36, 0.18, 4, 2);
      penGeo.translate(0.18, 0, 0);
      const pen = new THREE.Mesh(penGeo, pennantMat);
      pen.position.set(tc.x + 0.01, 0.18 + tc.h + 0.84, tc.z);
      castle.add(pen);
      pennants.push({ mesh: pen, phase: i * 1.4 });
    }

    // Front gatehouse & wooden arched door
    const gateWall = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.56, 0.32), stoneTrimMat);
    gateWall.position.set(0, 0.46, 0.64);
    castle.add(gateWall);

    const door = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.08), woodMat);
    door.position.set(0, 0.38, 0.78);
    castle.add(door);

    const kWin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.08), winGlowMat);
    kWin.position.set(0, 1.18, 0.64);
    castle.add(kWin);

    // Tall Main Flagpole + Animated Waving Banner Flag!
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, 1.02, 6), poleMat);
    pole.position.set(0, 2.7, 0);
    castle.add(pole);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), poleMat);
    finial.position.set(0, 3.22, 0);
    castle.add(finial);

    const flagTex = createFlagTexture();
    const flagGeo = new THREE.PlaneGeometry(0.88, 0.46, 10, 4);
    flagGeo.translate(0.44, 0, 0);
    const flagMat = registerDimMaterial(
      dimList,
      new THREE.MeshStandardMaterial({ map: flagTex, roughness: 0.5, side: THREE.DoubleSide })
    );
    const flagMesh = new THREE.Mesh(flagGeo, flagMat);
    flagMesh.position.set(0.02, 2.94, 0);
    castle.add(flagMesh);

    parentGroup.add(castle);

    anim.update = (t) => {
      const posAttr = flagGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const fx = posAttr.getX(i);
        const fy = posAttr.getY(i);
        const pinFactor = fx / 0.88;
        posAttr.setZ(i, Math.sin(fx * 7.8 - t * 6.0 + fy * 2.0) * 0.12 * pinFactor);
      }
      posAttr.needsUpdate = true;
      flagGeo.computeVertexNormals();

      for (let i = 0; i < pennants.length; i++) {
        pennants[i].mesh.rotation.y = Math.sin(t * 4.5 + pennants[i].phase) * 0.28;
      }
    };

    return anim;
  }

  // =========================================================================
  // ISLAND FACTORY
  // =========================================================================
  function createSubjectIsland(subjectId, index) {
    const meta = resolveSubjectMeta(subjectId);
    const palette = ISLAND_PALETTES[subjectId];
    const stat = getSubjectStat(subjectId);
    const dimList = [];

    const anchorGroup = new THREE.Group();
    const angle = index * STEP_ANGLE;
    anchorGroup.position.set(Math.sin(angle) * RING_RADIUS, 0, Math.cos(angle) * RING_RADIUS);

    const innerGroup = new THREE.Group();
    anchorGroup.add(innerGroup);

    // Base organic island + pebbles + mini-satellites
    const base = createFloatingIslandBase(subjectId, palette, index * 2.17 + 1.3, dimList);
    innerGroup.add(base.group);

    // Landmark + instanced tree clusters
    let landmarkAnim = { update: function () {} };
    if (subjectId === 'chinese') landmarkAnim = buildChineseLandmark(innerGroup, dimList);
    else if (subjectId === 'math') landmarkAnim = buildMathLandmark(innerGroup, dimList);
    else if (subjectId === 'english') landmarkAnim = buildEnglishLandmark(innerGroup, dimList);
    else if (subjectId === 'science') landmarkAnim = buildScienceLandmark(innerGroup, dimList);
    else if (subjectId === 'social') landmarkAnim = buildSocialLandmark(innerGroup, dimList);

    // Procedural boss/monster figure perched clearly beside landmark at back of path
    const bossPosMap = {
      chinese: [-0.32, 0.36, -0.78],
      math: [-1.32, 0.36, 0.08],
      english: [-0.55, 0.36, -0.45],
      science: [-0.78, 0.36, -0.35],
      social: [-0.95, 0.36, -0.45]
    };
    const bossMonster = buildIslandBossMonster(innerGroup, subjectId, bossPosMap[subjectId] || [0, 0.36, -0.7], dimList);
    bossMonster.crownGroup.visible = Boolean(stat.bossCleared);

    // Stage nodes container
    const stageGroup = new THREE.Group();
    innerGroup.add(stageGroup);

    // Floating 2-line pill label sprite (512x256 power-of-two for crisp mipmapping)
    const labelCanvas = document.createElement('canvas');
    labelCanvas.width = 512;
    labelCanvas.height = 256;
    const isSelected = state.selectedSubject === subjectId;
    drawLabelCanvas(labelCanvas, subjectId, stat, isSelected);

    const labelTex = setTextureSRGB(new THREE.CanvasTexture(labelCanvas));
    labelTex.generateMipmaps = true;
    labelTex.minFilter = THREE.LinearMipmapLinearFilter;
    const labelMat = new THREE.SpriteMaterial({
      map: labelTex,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      sizeAttenuation: true
    });
    const labelSprite = new THREE.Sprite(labelMat);
    const labelY = subjectId === 'social' ? 4.68 : 3.72;
    labelSprite.scale.set(isSelected ? 3.55 : 3.4, isSelected ? 1.775 : 1.7, 1);
    labelSprite.position.set(0, labelY, 0);
    labelSprite.renderOrder = isSelected ? 60 : 50;
    labelSprite.userData.subjectId = subjectId;
    innerGroup.add(labelSprite);

    // Invisible generous click-collider sphere for reliable raycasting
    const hitCollider = new THREE.Mesh(
      new THREE.SphereGeometry(3.05, 12, 10),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitCollider.position.set(0, 1.0, 0);
    hitCollider.userData.subjectId = subjectId;
    innerGroup.add(hitCollider);

    innerGroup.traverse((obj) => {
      if (obj.isMesh || obj.isSprite) {
        obj.userData.subjectId = subjectId;
      }
    });

    const entry = {
      subjectId,
      index,
      angle,
      anchorGroup,
      innerGroup,
      pebbles: base.pebbles,
      landmarkAnim,
      bossMonster,
      stageGroup,
      miniStarMeshes: [],
      dimList,
      dimFactor: isSelected ? 1.0 : 0.78,
      labelCanvas,
      labelTex,
      labelSprite,
      labelBaseY: labelY,
      hitCollider,
      bobPhase: index * 1.25
    };

    rebuildStageNodes(entry);
    applyIslandDimming(entry, entry.dimFactor, true);

    state.islandHitMeshes.push(hitCollider, labelSprite);
    return entry;
  }

  function applyIslandDimming(entry, factor, force) {
    if (!entry || !entry.dimList) return;
    if (!force && Math.abs(factor - entry.dimFactor) < 0.004) return;
    entry.dimFactor = factor;
    for (let i = 0; i < entry.dimList.length; i++) {
      const item = entry.dimList[i];
      if (!item || !item.mat) continue;
      if (item.mat.color && item.baseColor) {
        item.mat.color.copy(item.baseColor).multiplyScalar(factor);
      }
      if (typeof item.mat.emissiveIntensity === 'number') {
        item.mat.emissiveIntensity = item.baseEmissiveIntensity * factor;
      }
    }
  }

  // =========================================================================
  // INTERACTION (DRAG SPIN + CLICK RAYCAST + RESPONSIVE FRAMING)
  // =========================================================================
  function getPointerNDC(clientX, clientY, domEl) {
    const rect = domEl.getBoundingClientRect();
    const w = rect.width || 1;
    const h = rect.height || 1;
    return {
      x: ((clientX - rect.left) / w) * 2 - 1,
      y: -((clientY - rect.top) / h) * 2 + 1
    };
  }

  function raycastIsland(clientX, clientY) {
    if (!state.renderer || !state.camera || !state.islandHitMeshes.length) return null;
    const ndc = getPointerNDC(clientX, clientY, state.renderer.domElement);
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(ndc.x, ndc.y), state.camera);
    const hits = raycaster.intersectObjects(state.islandHitMeshes, false);
    if (hits.length > 0) {
      return hits[0].object.userData.subjectId || null;
    }
    return null;
  }

  function snapRingToNearestFront() {
    const rawIdx = Math.round(-state.currentAngle / STEP_ANGLE);
    const idx = ((rawIdx % SUBJECT_ORDER.length) + SUBJECT_ORDER.length) % SUBJECT_ORDER.length;
    const nextSubject = SUBJECT_ORDER[idx];
    state.targetAngle = -rawIdx * STEP_ANGLE;

    const changed = nextSubject !== state.selectedSubject;
    state.selectedSubject = nextSubject;
    refreshLabelHighlights();

    if (changed && typeof state.onSelectSubject === 'function') {
      state.onSelectSubject(nextSubject);
    }
  }

  function refreshLabelHighlights() {
    for (let i = 0; i < SUBJECT_ORDER.length; i++) {
      const id = SUBJECT_ORDER[i];
      const entry = state.islands[id];
      if (!entry) continue;
      const isSelected = id === state.selectedSubject;
      const stat = getSubjectStat(id);
      drawLabelCanvas(entry.labelCanvas, id, stat, isSelected);
      if (entry.labelTex) {
        entry.labelTex.needsUpdate = true;
      }
      if (entry.labelSprite) {
        entry.labelSprite.renderOrder = isSelected ? 60 : 50;
      }
      if (entry.bossMonster && entry.bossMonster.crownGroup) {
        entry.bossMonster.crownGroup.visible = Boolean(stat.bossCleared);
      }
    }
  }

  function bindCanvasInteractions(canvas) {
    canvas.style.cursor = 'grab';

    const onPointerDown = (e) => {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      state.isDragging = true;
      state.dragMoved = false;
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;
      state.dragLastX = e.clientX;
      state.dragDistance = 0;
      state.pointerId = e.pointerId !== undefined ? e.pointerId : null;
      canvas.style.cursor = 'grabbing';
      if (state.pointerId !== null && typeof canvas.setPointerCapture === 'function') {
        try {
          canvas.setPointerCapture(state.pointerId);
        } catch (err) {}
      }
    };

    const onPointerMove = (e) => {
      if (state.isDragging) {
        const dx = e.clientX - state.dragLastX;
        state.dragLastX = e.clientX;
        state.dragDistance += Math.abs(dx);
        if (state.dragDistance > 6) {
          state.dragMoved = true;
        }
        const width = canvas.clientWidth || 800;
        const sensitivity = (Math.PI * 1.55) / Math.max(width, 320);
        state.currentAngle += dx * sensitivity;
        state.targetAngle = state.currentAngle;
        return;
      }

      const hitId = raycastIsland(e.clientX, e.clientY);
      state.hoveredSubject = hitId;
      canvas.style.cursor = hitId ? 'pointer' : 'grab';
    };

    const onPointerUp = (e) => {
      if (!state.isDragging) return;
      state.isDragging = false;
      if (state.pointerId !== null && typeof canvas.releasePointerCapture === 'function') {
        try {
          canvas.releasePointerCapture(state.pointerId);
        } catch (err) {}
      }
      state.pointerId = null;

      if (!state.dragMoved) {
        const hitId = raycastIsland(e.clientX, e.clientY);
        if (hitId) {
          SchoolMap3D.rotateToSubject(hitId, false);
        }
      } else {
        snapRingToNearestFront();
      }
      canvas.style.cursor = state.hoveredSubject ? 'pointer' : 'grab';
    };

    const onPointerLeave = () => {
      state.hoveredSubject = null;
      if (!state.isDragging) {
        canvas.style.cursor = 'grab';
      }
    };

    const onContextLost = (e) => {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
    };

    if (typeof global.PointerEvent !== 'undefined') {
      addListener(canvas, 'pointerdown', onPointerDown);
      addListener(global, 'pointermove', onPointerMove);
      addListener(global, 'pointerup', onPointerUp);
      addListener(global, 'pointercancel', onPointerUp);
      addListener(canvas, 'pointerleave', onPointerLeave);
    } else {
      addListener(canvas, 'mousedown', onPointerDown);
      addListener(global, 'mousemove', onPointerMove);
      addListener(global, 'mouseup', onPointerUp);
      addListener(canvas, 'mouseleave', onPointerLeave);
      addListener(canvas, 'touchstart', (e) => {
        if (e.touches && e.touches[0]) onPointerDown(e.touches[0]);
      }, { passive: true });
      addListener(global, 'touchmove', (e) => {
        if (e.touches && e.touches[0]) onPointerMove(e.touches[0]);
      }, { passive: true });
      addListener(global, 'touchend', (e) => {
        const pt = (e.changedTouches && e.changedTouches[0]) || { clientX: state.dragLastX, clientY: state.dragStartY };
        onPointerUp(pt);
      });
    }
    addListener(canvas, 'webglcontextlost', onContextLost, false);
  }

  function updateCameraAndSize() {
    if (!state.renderer || !state.camera || !state.stageEl) return;
    const width = Math.max(state.stageEl.clientWidth || (state.container && state.container.clientWidth) || 880, 120);
    const height = Math.max(state.stageEl.clientHeight || (state.container && state.container.clientHeight) || 400, 180);
    const aspect = width / height;

    // Smoothly adapt FOV & camera rig between 16:9 widescreen (aspect ~1.78) and portrait phone (aspect ~0.46)
    // Leaves visual room at top (~110px HUD) and bottom (~230px card+dock) so islands sit in the middle band.
    const portraitT = THREE.MathUtils.clamp((1.4 - aspect) / (1.4 - 0.45), 0, 1);

    const fov = THREE.MathUtils.lerp(39, 57, portraitT);
    const camY = THREE.MathUtils.lerp(7.6, 10.2, portraitT);
    const camZ = THREE.MathUtils.lerp(27.8, 38.2, portraitT);
    const lookY = THREE.MathUtils.lerp(-1.55, -1.85, portraitT);
    const lookZ = THREE.MathUtils.lerp(1.4, 2.2, portraitT);

    state.camera.fov = fov;
    state.camera.aspect = aspect;
    state.camera.position.set(0, camY, camZ);
    state.camera.lookAt(0, lookY, lookZ);
    state.camera.updateProjectionMatrix();

    const dpr = Math.min(global.devicePixelRatio || 1, 1.75);
    state.renderer.setPixelRatio(dpr);
    state.renderer.setSize(width, height, false);
    if (state.sparkles && state.sparkles.material && state.sparkles.material.uniforms && state.sparkles.material.uniforms.uPixelRatio) {
      state.sparkles.material.uniforms.uPixelRatio.value = dpr;
    }
  }

  // =========================================================================
  // ANIMATION LOOP (WITH document.hidden PAUSE)
  // =========================================================================
  function getElapsedSeconds() {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    return state.elapsedBeforePause + (now - state.clockStart) * 0.001;
  }

  const _tmpWorldPos = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;

  function renderFrame() {
    if (!state.mounted || !state.renderer || !state.scene || !state.camera) return;
    const t = getElapsedSeconds();

    // Smooth ring rotation
    if (!state.isDragging) {
      const diff = state.targetAngle - state.currentAngle;
      if (Math.abs(diff) > 0.0005) {
        state.currentAngle += diff * 0.1;
      } else {
        state.currentAngle = state.targetAngle;
      }
    }
    if (state.ringGroup) {
      state.ringGroup.rotation.y = state.currentAngle;
    }

    // Sky & sparkles
    if (state.skyDome && state.skyDome.material && state.skyDome.material.uniforms) {
      state.skyDome.material.uniforms.uTime.value = t;
    }
    if (state.sparkles && state.sparkles.material && state.sparkles.material.uniforms) {
      state.sparkles.material.uniforms.uTime.value = t;
    }

    // Cloud sea & drifting clouds
    if (state.cloudSeaGroup) {
      state.cloudSeaGroup.rotation.y = t * 0.012;
    }
    for (let i = 0; i < state.driftingCloudSprites.length; i++) {
      const sp = state.driftingCloudSprites[i];
      const ud = sp.userData;
      const a = ud.angle + t * ud.speed;
      sp.position.x = Math.cos(a) * ud.orbitRadius;
      sp.position.z = Math.sin(a) * ud.orbitRadius;
      sp.position.y = ud.baseY + Math.sin(t * 0.5 + ud.bobPhase) * 0.22;
    }

    // Animate each floating island
    for (let i = 0; i < SUBJECT_ORDER.length; i++) {
      const id = SUBJECT_ORDER[i];
      const entry = state.islands[id];
      if (!entry) continue;

      const isSelected = id === state.selectedSubject;
      const isHovered = id === state.hoveredSubject;

      // Gentle vertical bobbing; slightly lift back islands so they frame cleanly above front island
      entry.innerGroup.position.y = Math.sin(t * 1.3 + entry.bobPhase) * 0.18 + (isSelected ? -0.1 : 0.28);

      // Selected front island scales up ~1.25x smoothly; others stay 0.94x
      const targetScale = isSelected ? 1.24 : isHovered ? 1.02 : 0.94;
      const curScale = entry.innerGroup.scale.x;
      const nextScale = curScale + (targetScale - curScale) * 0.1;
      entry.innerGroup.scale.setScalar(nextScale);

      // Keep all 5 pill labels crisp & well-proportioned across depth (sizeAttenuation tuned)
      if (entry.labelSprite && _tmpWorldPos) {
        entry.labelSprite.getWorldPosition(_tmpWorldPos);
        const dist = _tmpWorldPos.distanceTo(state.camera.position);
        const frontDist = Math.max(state.camera.position.z - RING_RADIUS, 10);
        const depthRatio = THREE.MathUtils.clamp(dist / frontDist, 0.9, 2.2);
        const baseW = isSelected ? 3.55 : 2.65 * (0.48 + 0.52 * depthRatio);
        entry.labelSprite.scale.set(baseW, baseW * 0.5, 1);
      }

      // Smooth dimming on unselected islands
      const goalDim = isSelected ? 1.0 : isHovered ? 0.88 : 0.76;
      const nextDim = entry.dimFactor + (goalDim - entry.dimFactor) * 0.1;
      applyIslandDimming(entry, nextDim, false);

      // Orbiting rock pebbles underneath
      for (let p = 0; p < entry.pebbles.length; p++) {
        const pb = entry.pebbles[p];
        const pa = pb.angle + t * pb.orbitSpeed;
        pb.mesh.position.x = Math.cos(pa) * pb.radius;
        pb.mesh.position.z = Math.sin(pa) * pb.radius;
        pb.mesh.position.y = pb.baseY + Math.sin(t * 1.7 + pb.bobPhase) * 0.11;
        pb.mesh.rotation.x = t * pb.spinX;
        pb.mesh.rotation.y = t * pb.spinY;
      }

      // Spin tiny stage-node stars
      for (let ms = 0; ms < entry.miniStarMeshes.length; ms++) {
        const sm = entry.miniStarMeshes[ms];
        sm.rotation.y = t * 1.8 + sm.userData.phase;
        sm.position.y = sm.userData.baseY + Math.sin(t * 2.5 + sm.userData.phase) * 0.035;
      }

      // Boss monster idle bobbing + bigger & glowing when selected
      if (entry.bossMonster) {
        const bm = entry.bossMonster;
        const bob = Math.abs(Math.sin(t * 2.4 + entry.bobPhase)) * 0.12;
        bm.bodyGroup.position.y = bob;
        bm.bodyGroup.rotation.z = Math.sin(t * 2.4 + entry.bobPhase) * 0.055;
        bm.leftArm.rotation.z = 0.55 + Math.sin(t * 3.0 + entry.bobPhase) * 0.18;
        bm.rightArm.rotation.z = -0.55 - Math.sin(t * 3.0 + entry.bobPhase) * 0.18;

        const targetBossScale = isSelected ? 1.26 : 0.96;
        bm.currentScale += (targetBossScale - bm.currentScale) * 0.12;
        bm.root.scale.setScalar(bm.currentScale);

        const targetGlow = isSelected ? 0.44 + Math.sin(t * 3.6) * 0.14 : 0.12;
        bm.currentGlow += (targetGlow - bm.currentGlow) * 0.12;
        bm.bodyMat.emissiveIntensity = bm.currentGlow;
        bm.auraMat.opacity = isSelected ? 0.55 + Math.sin(t * 3.6) * 0.18 : 0;
        bm.auraRing.scale.setScalar(isSelected ? 1.0 + Math.sin(t * 3.6) * 0.1 : 1.0);
      }

      // Landmark animation
      if (entry.landmarkAnim && typeof entry.landmarkAnim.update === 'function') {
        entry.landmarkAnim.update(t);
      }
    }

    state.renderer.render(state.scene, state.camera);
  }

  function startAnimationLoop() {
    if (state.animFrameId !== null) return;
    if (typeof document !== 'undefined' && document.hidden) {
      state.isPaused = true;
      return;
    }
    state.isPaused = false;
    state.clockStart = typeof performance !== 'undefined' ? performance.now() : Date.now();

    const tick = () => {
      if (!state.mounted || !state.renderer || !state.scene || !state.camera) return;
      if (typeof document !== 'undefined' && document.hidden) {
        pauseAnimationLoop();
        return;
      }
      state.animFrameId = global.requestAnimationFrame(tick);
      renderFrame();
    };

    // Draw initial frame synchronously so first screenshot/paint is immediately populated
    renderFrame();
    state.animFrameId = global.requestAnimationFrame(tick);
  }

  function pauseAnimationLoop() {
    if (!state.isPaused) {
      state.elapsedBeforePause = getElapsedSeconds();
      state.isPaused = true;
    }
    if (state.animFrameId !== null) {
      try {
        global.cancelAnimationFrame(state.animFrameId);
      } catch (e) {}
      state.animFrameId = null;
    }
  }

  // =========================================================================
  // GRACEFUL FALLBACK MODE (NO WEBGL OR REDUCED MOTION)
  // =========================================================================
  function renderFallbackBanner() {
    if (!state.container) return;

    const reasonText = prefersReducedMotion()
      ? '已啟用減少動態模式 — 點選下方浮空島開始探險！'
      : '五大學科浮空島地圖（快速切換模式）— 點選科目島嶼開始闖關！';

    const wrapper = document.createElement('div');
    wrapper.className = 'school-3d-fallback';
    wrapper.setAttribute('role', 'region');
    wrapper.setAttribute('aria-label', '五大學科浮空島選擇器');

    const header = document.createElement('div');
    header.className = 'school-3d-fallback-header';

    const title = document.createElement('span');
    title.className = 'school-3d-fallback-title';
    title.textContent = `🏝️ ${reasonText}`;

    const gradeBadge = document.createElement('span');
    gradeBadge.className = 'school-3d-fallback-grade';
    gradeBadge.textContent = `🎓 ${gradeLabelText(state.grade)}`;

    header.appendChild(title);
    header.appendChild(gradeBadge);

    const chipsRow = document.createElement('div');
    chipsRow.className = 'school-3d-fallback-chips';

    for (let i = 0; i < SUBJECT_ORDER.length; i++) {
      const id = SUBJECT_ORDER[i];
      const meta = resolveSubjectMeta(id);
      const stat = getSubjectStat(id);
      const isSelected = id === state.selectedSubject;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `school-3d-fallback-chip${isSelected ? ' is-active' : ''}`;
      btn.setAttribute('data-subject', id);
      btn.setAttribute('data-ring-slot', String(i));
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      btn.style.setProperty('--sub-color', meta.color);

      const topRow = document.createElement('span');
      topRow.className = 'school-3d-chip-top';

      const iconSpan = document.createElement('span');
      iconSpan.className = 'school-3d-chip-icon';
      iconSpan.textContent = meta.emoji;

      const nameSpan = document.createElement('span');
      nameSpan.className = 'school-3d-chip-name';
      nameSpan.textContent = stat.bossCleared ? `${meta.label} 👑` : meta.label;

      topRow.appendChild(iconSpan);
      topRow.appendChild(nameSpan);

      const subSpan = document.createElement('span');
      subSpan.className = 'school-3d-chip-subject';
      subSpan.textContent = meta.subjectName;

      const starSpan = document.createElement('span');
      starSpan.className = 'school-3d-chip-stars';
      starSpan.textContent = `⭐ ${stat.stars}/${stat.maxStars} ・ ${stat.completedUnits}/${stat.totalUnits}單元`;

      btn.appendChild(topRow);
      btn.appendChild(subSpan);
      btn.appendChild(starSpan);

      addListener(btn, 'click', () => {
        SchoolMap3D.rotateToSubject(id, false);
      });

      chipsRow.appendChild(btn);
    }

    wrapper.appendChild(header);
    wrapper.appendChild(chipsRow);

    state.container.innerHTML = '';
    state.container.appendChild(wrapper);
  }

  function updateFallbackUI() {
    if (!state.container) return;
    const gradeEl = state.container.querySelector('.school-3d-fallback-grade');
    if (gradeEl) {
      gradeEl.textContent = `🎓 ${gradeLabelText(state.grade)}`;
    }
    const chips = state.container.querySelectorAll('.school-3d-fallback-chip');
    for (let i = 0; i < chips.length; i++) {
      const btn = chips[i];
      const id = btn.getAttribute('data-subject');
      const meta = resolveSubjectMeta(id);
      const stat = getSubjectStat(id);
      const isSelected = id === state.selectedSubject;

      btn.className = `school-3d-fallback-chip${isSelected ? ' is-active' : ''}`;
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      btn.style.setProperty('--sub-color', meta.color);

      const nameSpan = btn.querySelector('.school-3d-chip-name');
      if (nameSpan) {
        nameSpan.textContent = stat.bossCleared ? `${meta.label} 👑` : meta.label;
      }
      const subSpan = btn.querySelector('.school-3d-chip-subject');
      if (subSpan) {
        subSpan.textContent = meta.subjectName;
      }
      const starSpan = btn.querySelector('.school-3d-chip-stars');
      if (starSpan) {
        starSpan.textContent = `⭐ ${stat.stars}/${stat.maxStars} ・ ${stat.completedUnits}/${stat.totalUnits}單元`;
      }
    }
  }

  // =========================================================================
  // RESOURCE DISPOSAL
  // =========================================================================
  function disposeObject3D(root) {
    if (!root) return;
    const geometries = new Set();
    const materials = new Set();
    const textures = new Set();

    root.traverse((obj) => {
      if (obj.geometry) geometries.add(obj.geometry);
      if (obj.material) {
        const list = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (let i = 0; i < list.length; i++) {
          const mat = list[i];
          if (!mat) continue;
          materials.add(mat);
          if (mat.map) textures.add(mat.map);
          if (mat.alphaMap) textures.add(mat.alphaMap);
          if (mat.emissiveMap) textures.add(mat.emissiveMap);
        }
      }
      if (obj.isInstancedMesh && typeof obj.dispose === 'function') {
        try { obj.dispose(); } catch (e) {}
      }
    });

    textures.forEach((tex) => {
      try { tex.dispose(); } catch (e) {}
    });
    materials.forEach((mat) => {
      try { mat.dispose(); } catch (e) {}
    });
    geometries.forEach((geo) => {
      try { geo.dispose(); } catch (e) {}
    });
  }

  // =========================================================================
  // PUBLIC API (window.SchoolMap3D)
  // =========================================================================
  const SchoolMap3D = {
    SUBJECT_ORDER: SUBJECT_ORDER.slice(),
    RING_RADIUS: RING_RADIUS,
    SUBJECT_META: SUBJECT_META,

    mount(containerId, options = {}) {
      this.destroy();

      const container =
        typeof containerId === 'string'
          ? (typeof document !== 'undefined' ? document.getElementById(containerId) : null)
          : containerId;

      if (!container) return false;

      const opts = options || {};
      const initialSubject =
        opts.selectedSubject && SUBJECT_ORDER.indexOf(opts.selectedSubject) !== -1
          ? opts.selectedSubject
          : 'chinese';

      state.container = container;
      state.containerId = typeof containerId === 'string' ? containerId : container.id || 'school-map3d';
      state.selectedSubject = initialSubject;
      state.hoveredSubject = null;
      state.grade = opts.grade || 3;
      state.subjectStats = normalizeStats(opts.subjectStats);
      state.unitProgress = opts.unitProgress && typeof opts.unitProgress === 'object' ? opts.unitProgress : null;
      state.darkModeExplicit = typeof opts.darkMode === 'boolean';
      state.darkMode = detectDarkMode(opts);
      state.onSelectSubject = typeof opts.onSelectSubject === 'function' ? opts.onSelectSubject : null;

      const initialIdx = SUBJECT_ORDER.indexOf(initialSubject);
      state.currentAngle = -initialIdx * STEP_ANGLE;
      state.targetAngle = state.currentAngle;
      state.elapsedBeforePause = 0;
      state.isPaused = false;
      state.mounted = true;

      // Check WebGL availability & reduced-motion preference
      const useFallback = !detectWebGL() || prefersReducedMotion();
      if (useFallback) {
        state.fallbackMode = true;
        renderFallbackBanner();
        return true;
      }

      state.fallbackMode = false;

      // Prepare responsive stage container
      container.innerHTML = '';
      const stage = document.createElement('div');
      stage.className = 'school-3d-stage';
      container.appendChild(stage);
      state.stageEl = stage;

      const width = Math.max(stage.clientWidth || container.clientWidth || 880, 120);
      const height = Math.max(stage.clientHeight || container.clientHeight || 400, 180);

      let renderer = null;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance'
        });
      } catch (e) {
        state.fallbackMode = true;
        renderFallbackBanner();
        return true;
      }

      const dpr = Math.min(global.devicePixelRatio || 1, 1.75);
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {
        renderer.outputColorSpace = THREE.SRGBColorSpace;
      } else if ('outputEncoding' in renderer && THREE.sRGBEncoding) {
        renderer.outputEncoding = THREE.sRGBEncoding;
      }
      if ('toneMapping' in renderer && THREE.ACESFilmicToneMapping !== undefined) {
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.04;
      }

      renderer.domElement.setAttribute('role', 'img');
      renderer.domElement.setAttribute('aria-label', '3D 五大學科浮空島環形冒險地圖，可左右拖曳旋轉或點擊島嶼切換科目');
      stage.appendChild(renderer.domElement);

      // Scene & Camera
      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(state.darkMode ? 0x341c5e : 0xf6d8e4, state.darkMode ? 0.0072 : 0.0058);

      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 200);
      state.renderer = renderer;
      state.scene = scene;
      state.camera = camera;
      updateCameraAndSize();

      // Lighting rig
      const hemiLight = new THREE.HemisphereLight(0xf5e9ff, 0xfde2d2, 1.08);
      scene.add(hemiLight);

      const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.35);
      sunLight.position.set(10, 18, 15);
      scene.add(sunLight);

      const rimLight = new THREE.DirectionalLight(0xd8b4fe, 0.52);
      rimLight.position.set(-14, 7, -12);
      scene.add(rimLight);

      const bounceLight = new THREE.DirectionalLight(0xfbcfe8, 0.36);
      bounceLight.position.set(0, -6, 12);
      scene.add(bounceLight);

      state.lights = { hemi: hemiLight, sun: sunLight, rim: rimLight, bounce: bounceLight };

      // Sky Dome, Soft Billboard Clouds & Sparkles
      state.skyDome = createPastelSkyDome(state.darkMode);
      scene.add(state.skyDome);

      createCloudField(scene, state.darkMode);

      state.sparkles = createGoldenSparkles(state.darkMode);
      scene.add(state.sparkles);

      applyThemeToScene(state.darkMode);

      // Shared geometries & materials for stage nodes, mini-stars, and pebbles
      state.sharedMiniStarGeo = createMiniStarGeometry();
      state.sharedMiniStarMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.55,
        metalness: 0.5,
        roughness: 0.25,
        flatShading: true
      });
      state.sharedNodeRimGeo = new THREE.CylinderGeometry(0.28, 0.32, 0.11, 16);
      state.sharedNodeTopGeo = new THREE.CircleGeometry(0.25, 20);
      state.sharedPebbleGeo = new THREE.DodecahedronGeometry(0.2, 0);

      // Build the 5-Subject Floating Island Ring
      const ringGroup = new THREE.Group();
      ringGroup.rotation.y = state.currentAngle;
      scene.add(ringGroup);
      state.ringGroup = ringGroup;
      state.islands = {};
      state.islandHitMeshes = [];

      for (let i = 0; i < SUBJECT_ORDER.length; i++) {
        const id = SUBJECT_ORDER[i];
        const entry = createSubjectIsland(id, i);
        state.islands[id] = entry;
        ringGroup.add(entry.anchorGroup);
      }

      // Bind interactions, visibility pause & resize handling
      bindCanvasInteractions(renderer.domElement);

      const onVisibilityChange = () => {
        if (!state.mounted || state.fallbackMode) return;
        if (typeof document !== 'undefined' && document.hidden) {
          pauseAnimationLoop();
        } else {
          if (!state.darkModeExplicit) {
            const liveDark = detectDarkMode(null);
            if (liveDark !== state.darkMode) {
              state.darkMode = liveDark;
              applyThemeToScene(liveDark);
            }
          }
          startAnimationLoop();
        }
      };
      if (typeof document !== 'undefined') {
        addListener(document, 'visibilitychange', onVisibilityChange);
      }

      const onResize = () => updateCameraAndSize();
      addListener(global, 'resize', onResize);

      if (typeof global.ResizeObserver === 'function') {
        try {
          state.resizeObserver = new global.ResizeObserver(() => {
            updateCameraAndSize();
          });
          state.resizeObserver.observe(stage);
          if (container !== stage) {
            state.resizeObserver.observe(container);
          }
        } catch (e) {
          state.resizeObserver = null;
        }
      }

      startAnimationLoop();
      return true;
    },

    rotateToSubject(subjectId, silent = false) {
      const idx = SUBJECT_ORDER.indexOf(subjectId);
      if (idx === -1) return;

      state.selectedSubject = subjectId;
      const desiredBase = -idx * STEP_ANGLE;
      state.targetAngle = shortestAngleTarget(state.currentAngle, desiredBase);

      if (state.fallbackMode) {
        state.currentAngle = state.targetAngle;
        updateFallbackUI();
      } else {
        refreshLabelHighlights();
      }

      if (!silent && typeof state.onSelectSubject === 'function') {
        state.onSelectSubject(subjectId);
      }
    },

    rotateStep(delta) {
      const step = Number.isFinite(delta) ? Math.trunc(delta) : 1;
      const curIdx = Math.max(0, SUBJECT_ORDER.indexOf(state.selectedSubject));
      const len = SUBJECT_ORDER.length;
      const nextIdx = (((curIdx + step) % len) + len) % len;
      this.rotateToSubject(SUBJECT_ORDER[nextIdx], false);
    },

    updateStats(subjectStats, grade, unitProgress, darkMode) {
      if (subjectStats && typeof subjectStats === 'object') {
        state.subjectStats = normalizeStats(subjectStats);
      }
      if (grade !== undefined && grade !== null) {
        state.grade = grade;
      }
      if (unitProgress && typeof unitProgress === 'object') {
        state.unitProgress = unitProgress;
      }
      if (typeof darkMode === 'boolean') {
        state.darkModeExplicit = true;
        state.darkMode = darkMode;
      } else if (!state.darkModeExplicit) {
        state.darkMode = detectDarkMode(null);
      }

      if (!state.mounted) return;

      if (state.fallbackMode) {
        updateFallbackUI();
        return;
      }

      applyThemeToScene(state.darkMode);

      for (let i = 0; i < SUBJECT_ORDER.length; i++) {
        const id = SUBJECT_ORDER[i];
        const entry = state.islands[id];
        if (!entry) continue;
        const stat = getSubjectStat(id);
        drawLabelCanvas(entry.labelCanvas, id, stat, id === state.selectedSubject);
        if (entry.labelTex) {
          entry.labelTex.needsUpdate = true;
        }
        if (entry.bossMonster && entry.bossMonster.crownGroup) {
          entry.bossMonster.crownGroup.visible = Boolean(stat.bossCleared);
        }
        rebuildStageNodes(entry);
      }
    },

    destroy() {
      pauseAnimationLoop();

      if (state.resizeObserver) {
        try {
          state.resizeObserver.disconnect();
        } catch (e) {}
        state.resizeObserver = null;
      }

      removeAllListeners();

      if (state.scene) {
        disposeObject3D(state.scene);
        state.scene = null;
      }

      Object.keys(state.stageNodeTexCache).forEach((k) => {
        try { state.stageNodeTexCache[k].dispose(); } catch (e) {}
      });
      state.stageNodeTexCache = {};

      for (let i = 0; i < state.sharedCloudTextures.length; i++) {
        try { state.sharedCloudTextures[i].dispose(); } catch (e) {}
      }
      state.sharedCloudTextures = [];
      for (let i = 0; i < state.sharedCloudMaterials.length; i++) {
        try { state.sharedCloudMaterials[i].dispose(); } catch (e) {}
      }
      state.sharedCloudMaterials = [];

      [
        'sharedMiniStarGeo',
        'sharedMiniStarMat',
        'sharedNodeRimGeo',
        'sharedNodeTopGeo',
        'sharedPebbleGeo'
      ].forEach((key) => {
        if (state[key]) {
          try { state[key].dispose(); } catch (e) {}
          state[key] = null;
        }
      });

      if (state.renderer) {
        try {
          state.renderer.dispose();
          if (state.renderer.domElement && state.renderer.domElement.parentNode) {
            state.renderer.domElement.parentNode.removeChild(state.renderer.domElement);
          }
        } catch (e) {}
        state.renderer = null;
      }

      if (state.stageEl && state.stageEl.parentNode) {
        try {
          state.stageEl.parentNode.removeChild(state.stageEl);
        } catch (e) {}
      }

      state.mounted = false;
      state.fallbackMode = false;
      state.container = null;
      state.containerId = null;
      state.stageEl = null;
      state.camera = null;
      state.lights = null;
      state.ringGroup = null;
      state.skyDome = null;
      state.cloudSeaGroup = null;
      state.cloudSeaSprites = [];
      state.cloudMistDisc = null;
      state.driftingCloudSprites = [];
      state.sparkles = null;
      state.islands = {};
      state.islandHitMeshes = [];
      state.unitProgress = null;
      state.hoveredSubject = null;
      state.isDragging = false;
      state.dragMoved = false;
      state.pointerId = null;
      state.onSelectSubject = null;
      state.elapsedBeforePause = 0;
      state.isPaused = false;
    }
  };

  global.SchoolMap3D = SchoolMap3D;
})(typeof window !== 'undefined' ? window : globalThis);
