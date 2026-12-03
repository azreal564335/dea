/**
 * ============================================================================
 * 🏝️ 3D 5-SUBJECT FLOATING ISLAND RING (js/school-map3d.js)
 * ============================================================================
 * 數位小探險家學院 (Digital Explorer Academy)
 *
 * 100% procedural Three.js diorama (zero external models or image fetches):
 *  - Pastel Sky Gradient Dome (ShaderMaterial + radiant sun disc)
 *  - Sea of Soft Clouds + drifting volumetric clouds + twinkling golden sparkles
 *  - 5 Procedural Floating Subject Islands arranged on a rotatable ring (R = 10.5):
 *      1. chinese (📖 國語島) — emerald grass, bamboo/pine trees, floating open Book
 *      2. math    (📐 數學島) — vibrant green/terracotta, volcano + glowing lava + smoke
 *      3. english (🔤 英文島) — turquoise lagoon, palm trees + animated waterfall
 *      4. science (🔬 自然島) — enchanted forest, glowing spotted mushrooms + atom rings
 *      5. social  (🗺️ 社會島) — warm meadow, castle fortress tower + waving flag
 *  - Interactive drag-to-spin, click raycasting, ResizeObserver, smooth easing,
 *    and graceful WebGL / prefers-reduced-motion fallback (.school-3d-fallback).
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
      label: '國語島',
      fullLabel: '📖 國語島',
      color: '#10b981',
      hex: 0x10b981,
      pillBg: '#ecfdf5',
      pillText: '#065f46'
    },
    math: {
      id: 'math',
      emoji: '📐',
      label: '數學島',
      fullLabel: '📐 數學島',
      color: '#f97316',
      hex: 0xf97316,
      pillBg: '#fff7ed',
      pillText: '#9a3412'
    },
    english: {
      id: 'english',
      emoji: '🔤',
      label: '英文島',
      fullLabel: '🔤 英文島',
      color: '#0ea5e9',
      hex: 0x0ea5e9,
      pillBg: '#f0f9ff',
      pillText: '#075985'
    },
    science: {
      id: 'science',
      emoji: '🔬',
      label: '自然島',
      fullLabel: '🔬 自然島',
      color: '#8b5cf6',
      hex: 0x8b5cf6,
      pillBg: '#f5f3ff',
      pillText: '#5b21b6'
    },
    social: {
      id: 'social',
      emoji: '🗺️',
      label: '社會島',
      fullLabel: '🗺️ 社會島',
      color: '#eab308',
      hex: 0xeab308,
      pillBg: '#fefce8',
      pillText: '#854d0e'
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
    selectedSubject: 'math',
    hoveredSubject: null,
    grade: 4,
    subjectStats: {},
    onSelectSubject: null,

    // Three.js references
    renderer: null,
    scene: null,
    camera: null,
    ringGroup: null,
    cloudSeaGroup: null,
    skyDome: null,
    sparkles: null,
    islands: {},         // subjectId -> { group, innerGroup, haloGroup, labelSprite, labelCanvas, labelTex, starGroup, pebbles, anim, ... }
    islandHitMeshes: [], // clickable meshes / colliders
    driftingClouds: [],
    sharedStarGeo: null,
    sharedStarMats: null,
    clockStart: 0,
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
  // UTILITIES
  // =========================================================================
  function getSubjectStat(subjectId) {
    const raw = (state.subjectStats && state.subjectStats[subjectId]) || {};
    const maxStars = Number.isFinite(raw.maxStars) && raw.maxStars > 0 ? raw.maxStars : 12;
    const stars = Number.isFinite(raw.stars) && raw.stars >= 0 ? Math.min(raw.stars, maxStars) : 0;
    return {
      stars,
      maxStars,
      bossCleared: Boolean(raw.bossCleared)
    };
  }

  function normalizeStats(stats) {
    const out = {};
    for (let i = 0; i < SUBJECT_ORDER.length; i++) {
      const id = SUBJECT_ORDER[i];
      const raw = (stats && stats[id]) || {};
      const maxStars = Number.isFinite(raw.maxStars) && raw.maxStars > 0 ? raw.maxStars : 12;
      const stars = Number.isFinite(raw.stars) && raw.stars >= 0 ? Math.min(raw.stars, maxStars) : 0;
      out[id] = {
        stars,
        maxStars,
        bossCleared: Boolean(raw.bossCleared)
      };
    }
    return out;
  }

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
      Math.sin(angle * 3 + seed) * 0.065 +
      Math.cos(angle * 5 - seed * 1.6) * 0.042 +
      Math.sin(angle * 2 + seed * 2.3) * 0.03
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
    return map[grade] || `${grade || 4}年級`;
  }

  // =========================================================================
  // CANVAS TEXTURES (ZERO EXTERNAL ASSETS)
  // =========================================================================
  function drawLabelCanvas(canvas, subjectId, stat, grade, isSelected) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const meta = SUBJECT_META[subjectId];
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const padX = 18;
    const padY = 14;
    const cardW = w - padX * 2;
    const cardH = h - padY * 2;

    // Soft outer glow when selected
    ctx.save();
    ctx.shadowColor = isSelected ? meta.color : 'rgba(15, 23, 42, 0.22)';
    ctx.shadowBlur = isSelected ? 22 : 14;
    ctx.shadowOffsetY = 5;

    // Main pill body
    fillRoundedRect(ctx, padX, padY, cardW, cardH, 34);
    const bgGrad = ctx.createLinearGradient(padX, padY, padX, padY + cardH);
    bgGrad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
    bgGrad.addColorStop(1, 'rgba(248, 250, 252, 0.94)');
    ctx.fillStyle = bgGrad;
    ctx.fill();
    ctx.restore();

    // Accent border
    ctx.save();
    fillRoundedRect(ctx, padX, padY, cardW, cardH, 34);
    ctx.lineWidth = isSelected ? 7 : 4.5;
    ctx.strokeStyle = meta.color;
    ctx.stroke();
    ctx.restore();

    // Top accent highlight bar
    ctx.save();
    fillRoundedRect(ctx, padX + 28, padY + 6, cardW - 56, 5, 3);
    ctx.fillStyle = meta.color;
    ctx.globalAlpha = isSelected ? 0.55 : 0.28;
    ctx.fill();
    ctx.restore();

    // Title row: emoji + island name + optional boss crown
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 44px "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif';
    ctx.fillStyle = '#0f172a';
    const titleStr = stat.bossCleared ? `${meta.fullLabel} 👑` : meta.fullLabel;
    ctx.fillText(titleStr, w / 2, padY + 52);
    ctx.restore();

    // Bottom progress pill: ⭐ stars/maxStars • grade
    const badgeText = `⭐ ${stat.stars}/${stat.maxStars}  •  ${gradeLabelText(grade)}`;
    ctx.save();
    ctx.font = '700 28px "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif';
    const textW = ctx.measureText(badgeText).width;
    const pillW = Math.min(cardW - 44, textW + 46);
    const pillH = 44;
    const pillX = (w - pillW) / 2;
    const pillY = padY + cardH - pillH - 16;

    fillRoundedRect(ctx, pillX, pillY, pillW, pillH, 22);
    ctx.fillStyle = stat.bossCleared ? '#fef3c7' : meta.pillBg;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = stat.bossCleared ? '#f59e0b' : meta.color;
    ctx.globalAlpha = 0.65;
    ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = stat.bossCleared ? '#92400e' : meta.pillText;
    ctx.fillText(badgeText, w / 2, pillY + pillH / 2 + 1);
    ctx.restore();
  }

  function createBookPageTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Warm cream parchment
      const grad = ctx.createLinearGradient(0, 0, 256, 256);
      grad.addColorStop(0, '#fffbeb');
      grad.addColorStop(1, '#fef3c7');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);

      // Subtle border frame
      ctx.strokeStyle = 'rgba(180, 83, 9, 0.35)';
      ctx.lineWidth = 4;
      ctx.strokeRect(14, 14, 228, 228);

      // Stylized vertical calligraphy brush lines
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.55)';
      ctx.lineCap = 'round';
      for (let col = 0; col < 5; col++) {
        const x = 44 + col * 42;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(x, 38);
        ctx.lineTo(x + ((col % 2) * 3 - 1.5), 118 + (col % 3) * 28);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x - 4, 162);
        ctx.lineTo(x + 4, 206 - (col % 2) * 18);
        ctx.stroke();
      }

      // Red seal stamp in lower-left corner
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(34, 194, 28, 28);
      ctx.strokeStyle = '#fef2f2';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(39, 199, 18, 18);
    }
    const tex = new THREE.CanvasTexture(canvas);
    return setTextureSRGB(tex);
  }

  function createWaterfallTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 128, 0);
      grad.addColorStop(0, 'rgba(56, 189, 248, 0.85)');
      grad.addColorStop(0.5, 'rgba(14, 165, 233, 0.92)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0.85)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 256);

      // Vertical shimmering foam streaks (tileable vertically)
      for (let i = 0; i < 18; i++) {
        const x = (i * 19 + 7) % 120;
        const y = (i * 47) % 256;
        const len = 36 + (i % 4) * 18;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 255, 255, 0.85)' : 'rgba(224, 242, 254, 0.6)';
        ctx.fillRect(x, y, 4 + (i % 3) * 2, len);
        if (y + len > 256) {
          ctx.fillRect(x, y - 256, 4 + (i % 3) * 2, len);
        }
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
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

      // Royal crimson diagonal banner stripe
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(0, 0, 256, 26);
      ctx.fillRect(0, 102, 256, 26);

      // Golden compass star emblem in center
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
    const tex = new THREE.CanvasTexture(canvas);
    return setTextureSRGB(tex);
  }

  // =========================================================================
  // SKY DOME, CLOUD SEA, DRIFTING CLOUDS & SPARKLES
  // =========================================================================
  function createPastelSkyDome() {
    const geo = new THREE.SphereGeometry(85, 32, 24);
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTime: { value: 0 },
        uTopColor: { value: new THREE.Color(0x4aa3f5) },
        uMidColor: { value: new THREE.Color(0xa5defb) },
        uHorizonColor: { value: new THREE.Color(0xffe1ce) },
        uPinkBand: { value: new THREE.Color(0xfbcfe8) },
        uBottomColor: { value: new THREE.Color(0xfde8ef) },
        uSunDir: { value: new THREE.Vector3(0.42, 0.34, -0.84).normalize() }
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
        'uniform vec3 uMidColor;',
        'uniform vec3 uHorizonColor;',
        'uniform vec3 uPinkBand;',
        'uniform vec3 uBottomColor;',
        'uniform vec3 uSunDir;',
        'varying vec3 vWorldDir;',
        'void main() {',
        '  vec3 dir = normalize(vWorldDir);',
        '  float h = dir.y;',
        '  vec3 col = mix(uBottomColor, uPinkBand, smoothstep(-0.35, -0.02, h));',
        '  col = mix(col, uHorizonColor, smoothstep(-0.04, 0.14, h));',
        '  col = mix(col, uMidColor, smoothstep(0.10, 0.42, h));',
        '  col = mix(col, uTopColor, smoothstep(0.38, 0.88, h));',
        '  float wisp = sin(dir.x * 7.0 + uTime * 0.08) * cos(dir.z * 6.0 - uTime * 0.06);',
        '  float wispMask = smoothstep(0.08, 0.32, h) * (1.0 - smoothstep(0.45, 0.78, h));',
        '  col += vec3(0.05, 0.04, 0.03) * max(wisp, 0.0) * wispMask;',
        '  float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);',
        '  float sunDisc = smoothstep(0.9945, 0.9975, sunDot);',
        '  float sunHalo = pow(sunDot, 36.0) * 0.65;',
        '  float sunGlow = pow(sunDot, 6.0) * 0.28;',
        '  col += vec3(1.0, 0.92, 0.76) * sunGlow;',
        '  col += vec3(1.0, 0.96, 0.84) * sunHalo;',
        '  col = mix(col, vec3(1.0, 0.99, 0.94), sunDisc);',
        '  gl_FragColor = vec4(col, 1.0);',
        '}'
      ].join('\n')
    });
    return new THREE.Mesh(geo, mat);
  }

  function createCloudSea() {
    const group = new THREE.Group();
    const puffGeo = new THREE.IcosahedronGeometry(1, 1);

    // Subtle glowing pastel mist sheet below cloud banks
    const mistDisc = new THREE.Mesh(
      new THREE.CircleGeometry(68, 36),
      new THREE.MeshBasicMaterial({
        color: 0xffe8e5,
        transparent: true,
        opacity: 0.72,
        depthWrite: false
      })
    );
    mistDisc.rotation.x = -Math.PI / 2;
    mistDisc.position.y = -7.6;
    group.add(mistDisc);

    const cloudColors = [0xffffff, 0xfff7f5, 0xfef2f2, 0xf0f9ff];
    const mats = cloudColors.map(
      (c) =>
        new THREE.MeshStandardMaterial({
          color: c,
          emissive: 0xffe4e6,
          emissiveIntensity: 0.22,
          roughness: 0.95,
          metalness: 0.0,
          flatShading: true
        })
    );

    // Two concentric rings + center cluster of broad soft cloud cushions
    const rings = [
      { count: 7, radius: 5.2, y: -6.1, scaleMin: 3.1, scaleMax: 4.5 },
      { count: 14, radius: 13.5, y: -5.9, scaleMin: 3.8, scaleMax: 5.8 },
      { count: 18, radius: 24.5, y: -6.2, scaleMin: 5.2, scaleMax: 7.8 }
    ];

    for (let r = 0; r < rings.length; r++) {
      const cfg = rings[r];
      for (let i = 0; i < cfg.count; i++) {
        const ang = (i / cfg.count) * Math.PI * 2 + r * 0.45;
        const radJitter = cfg.radius + Math.sin(i * 2.7 + r) * 2.1;
        const sx = cfg.scaleMin + ((i * 37 + r * 19) % 10) * 0.1 * (cfg.scaleMax - cfg.scaleMin);
        const sy = sx * 0.36;
        const sz = sx * (0.78 + ((i * 13) % 5) * 0.08);
        const puff = new THREE.Mesh(puffGeo, mats[(i + r) % mats.length]);
        puff.scale.set(sx, sy, sz);
        puff.position.set(
          Math.cos(ang) * radJitter,
          cfg.y + Math.sin(i * 1.9 + r) * 0.55,
          Math.sin(ang) * radJitter
        );
        puff.rotation.y = ang * 0.7;
        group.add(puff);
      }
    }
    return group;
  }

  function createVolumetricCloud(scale, tintHex) {
    const cloud = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: tintHex || 0xffffff,
      emissive: 0xfff1f2,
      emissiveIntensity: 0.2,
      roughness: 0.92,
      metalness: 0,
      flatShading: true
    });
    const parts = [
      [0, 0.18, 0, 0.92],
      [-0.75, 0.0, 0.12, 0.68],
      [0.78, 0.04, -0.08, 0.72],
      [-0.32, 0.34, -0.22, 0.58],
      [0.35, 0.28, 0.26, 0.54]
    ];
    const geo = new THREE.IcosahedronGeometry(1, 1);
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(p[0], p[1], p[2]);
      mesh.scale.set(p[3] * 1.15, p[3] * 0.78, p[3] * 0.95);
      cloud.add(mesh);
    }
    cloud.scale.setScalar(scale || 1);
    return cloud;
  }

  function createDriftingClouds(scene) {
    const list = [];
    const count = 13;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + 0.3;
      const orbitRadius = 15.5 + (i % 4) * 3.8;
      const baseY = -1.6 + ((i * 5) % 7) * 1.25;
      const scale = 0.75 + (i % 4) * 0.26;
      const tint = i % 3 === 0 ? 0xfff8f6 : 0xffffff;
      const cloud = createVolumetricCloud(scale, tint);
      cloud.position.set(Math.cos(ang) * orbitRadius, baseY, Math.sin(ang) * orbitRadius);
      cloud.userData = {
        angle: ang,
        orbitRadius,
        baseY,
        speed: 0.014 + (i % 5) * 0.0045,
        bobPhase: i * 1.13
      };
      scene.add(cloud);
      list.push(cloud);
    }
    return list;
  }

  function createGoldenSparkles() {
    const count = 135;
    const positions = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const sizes = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color(0xfde047), // bright gold
      new THREE.Color(0xfef08a), // pale champagne gold
      new THREE.Color(0xfdba74), // warm sunset peach-gold
      new THREE.Color(0xffffff)  // starlight white
    ];

    for (let i = 0; i < count; i++) {
      const t = i / count;
      const ang = t * Math.PI * 2 * 7.3;
      const r = 6.2 + ((i * 29) % 18) * 1.05;
      const y = -2.2 + ((i * 17) % 21) * 0.52;
      positions[i * 3] = Math.cos(ang) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(ang) * r;
      phases[i] = i * 0.91;
      sizes[i] = 14 + (i % 6) * 5.5;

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
        uPixelRatio: { value: Math.min(global.devicePixelRatio || 1, 2) }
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
        '  pos.y += sin(uTime * 0.7 + aPhase) * 0.22;',
        '  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);',
        '  float tw = 0.45 + 0.55 * sin(uTime * 2.4 + aPhase * 2.1);',
        '  vTwinkle = tw;',
        '  vColor = aColor;',
        '  gl_PointSize = aSize * uPixelRatio * (0.65 + 0.55 * tw) * (16.0 / max(-mvPos.z, 2.0));',
        '  gl_Position = projectionMatrix * mvPos;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying float vTwinkle;',
        'varying vec3 vColor;',
        'void main() {',
        '  vec2 uv = gl_PointCoord - vec2(0.5);',
        '  float d = length(uv);',
        '  if (d > 0.5) discard;',
        '  float core = exp(-d * 7.5);',
        '  float crossRay = max(exp(-abs(uv.x) * 24.0) * exp(-abs(uv.y) * 5.0), exp(-abs(uv.y) * 24.0) * exp(-abs(uv.x) * 5.0));',
        '  float alpha = clamp((core * 0.9 + crossRay * 0.65) * vTwinkle, 0.0, 1.0);',
        '  gl_FragColor = vec4(vColor, alpha);',
        '}'
      ].join('\n')
    });

    return new THREE.Points(geo, mat);
  }

  // =========================================================================
  // SHARED 3D STAR GEM GEOMETRY & FLOATING ISLAND BASE
  // =========================================================================
  function createStarGemGeometry() {
    const shape = new THREE.Shape();
    const spikes = 5;
    const outerR = 0.21;
    const innerR = 0.095;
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
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.022,
      bevelSegments: 2
    });
    geo.center();
    return geo;
  }

  function createFloatingIslandBase(palette, seed) {
    const group = new THREE.Group();

    // 1. Organic bumpy vertex-colored grass top
    const topRadius = 2.38;
    const topHeight = 0.68;
    const topGeo = new THREE.CylinderGeometry(topRadius, topRadius * 0.9, topHeight, 20, 4, false);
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

      if (vy > 0.05) {
        // Gentle hilly rim with flatter center plateau for landmarks
        const hillScale = 0.06 + 0.16 * Math.sin(normR * Math.PI);
        vy += n * hillScale + (1 - normR * normR) * 0.12;
      } else {
        // Subtle rocky lip undercut
        vy += n * 0.05;
      }

      pos.setXYZ(i, vx, vy, vz);

      // Rich vertex color blend
      if (vy > 0.1) {
        tmpCol.copy(cMain).lerp(cHighlight, THREE.MathUtils.clamp(0.5 + n * 0.85, 0, 1));
        if (n > 0.25) {
          tmpCol.lerp(cAccent, THREE.MathUtils.clamp((n - 0.25) * 0.8, 0, 0.55));
        }
      } else {
        tmpCol.copy(cMain).lerp(cEdge, THREE.MathUtils.clamp(0.55 - vy * 1.1, 0.2, 0.92));
      }
      colors[i * 3] = tmpCol.r;
      colors[i * 3 + 1] = tmpCol.g;
      colors[i * 3 + 2] = tmpCol.b;
    }

    topGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    topGeo.computeVertexNormals();

    const topMesh = new THREE.Mesh(
      topGeo,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.72,
        metalness: 0.02,
        flatShading: true
      })
    );
    topMesh.position.y = 0.02;
    group.add(topMesh);

    // 2. Tapered rocky inverted-cone underside
    const rockHeight = 2.55;
    const rockGeo = new THREE.CylinderGeometry(topRadius * 0.89, 0.16, rockHeight, 16, 6, false);
    const rPos = rockGeo.attributes.position;
    const rColors = new Float32Array(rPos.count * 3);

    const rTop = new THREE.Color(palette.rockTop);
    const rMid = new THREE.Color(palette.rockMid);
    const rTip = new THREE.Color(palette.rockTip);

    for (let i = 0; i < rPos.count; i++) {
      let vx = rPos.getX(i);
      let vy = rPos.getY(i);
      let vz = rPos.getZ(i);
      const tH = (vy + rockHeight / 2) / rockHeight; // 0 at tip, 1 at top
      const ang = Math.atan2(vz, vx);
      const pFactor = radialPerturb(ang, seed);
      const crag = 1 + organicNoise(vx * 1.1, vy * 1.3, vz * 1.1, seed + 4.1) * 0.22 * Math.sin(tH * Math.PI);

      vx *= pFactor * crag;
      vz *= pFactor * crag;
      // Slightly organic off-center rocky spire tip
      vx += (1 - tH) * Math.sin(seed * 2.1) * 0.22;
      vz += (1 - tH) * Math.cos(seed * 1.7) * 0.22;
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

    const rockMesh = new THREE.Mesh(
      rockGeo,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.9,
        metalness: 0.04,
        flatShading: true
      })
    );
    rockMesh.position.y = -rockHeight / 2 - 0.22;
    group.add(rockMesh);

    // 3. Orbiting floating rock pebbles beneath the island
    const pebbles = [];
    const pebbleGeo = new THREE.DodecahedronGeometry(0.22, 0);
    const pebbleMat = new THREE.MeshStandardMaterial({
      color: palette.rockMid,
      roughness: 0.88,
      metalness: 0.05,
      flatShading: true
    });
    const pebbleCount = 6;
    for (let i = 0; i < pebbleCount; i++) {
      const ang = (i / pebbleCount) * Math.PI * 2 + seed * 0.5;
      const dist = 2.05 + (i % 3) * 0.44;
      const baseY = -0.85 - (i % 3) * 0.52;
      const pebble = new THREE.Mesh(pebbleGeo, pebbleMat);
      const sx = 0.65 + (i % 3) * 0.32;
      const sy = 0.55 + ((i + 1) % 3) * 0.25;
      const sz = 0.62 + ((i + 2) % 3) * 0.28;
      pebble.scale.set(sx, sy, sz);
      pebble.position.set(Math.cos(ang) * dist, baseY, Math.sin(ang) * dist);
      group.add(pebble);
      pebbles.push({
        mesh: pebble,
        angle: ang,
        radius: dist,
        baseY,
        orbitSpeed: (i % 2 === 0 ? 1 : -1) * (0.28 + (i % 3) * 0.11),
        spinX: 0.4 + i * 0.12,
        spinY: 0.5 + i * 0.09,
        bobPhase: i * 1.4 + seed
      });
    }

    return { group, pebbles };
  }

  function createSelectionHalo(hexColor) {
    const haloGroup = new THREE.Group();
    haloGroup.position.y = -0.18;

    const innerMat = new THREE.MeshBasicMaterial({
      color: hexColor,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const innerRing = new THREE.Mesh(new THREE.RingGeometry(2.62, 2.86, 48), innerMat);
    innerRing.rotation.x = -Math.PI / 2;

    const outerMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const outerRing = new THREE.Mesh(new THREE.RingGeometry(2.94, 3.24, 48), outerMat);
    outerRing.rotation.x = -Math.PI / 2;

    haloGroup.add(innerRing, outerRing);
    haloGroup.userData = { innerMat, outerMat, currentOpacity: 0 };
    return haloGroup;
  }

  // =========================================================================
  // 5 SUBJECT-SPECIFIC PROCEDURAL LANDMARKS
  // =========================================================================

  // 1. CHINESE ISLAND (📖 國語島) — Bamboo + Stylized Pines + Floating Open Book
  function buildChineseLandmark(parentGroup) {
    const anim = {};

    // Stylized Bamboo Grove (back-left)
    const bambooMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.55, flatShading: true });
    const nodeMat = new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.5, flatShading: true });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65, flatShading: true, side: THREE.DoubleSide });

    const bambooSpecs = [
      { x: -1.35, z: -0.75, h: 1.65, leanX: -0.08, leanZ: -0.05 },
      { x: -1.62, z: -0.35, h: 1.35, leanX: -0.14, leanZ: 0.04 },
      { x: -1.12, z: -1.08, h: 1.82, leanX: -0.04, leanZ: -0.1 },
      { x: -1.48, z: 0.12, h: 1.15, leanX: -0.12, leanZ: 0.09 },
      { x: -0.82, z: -1.28, h: 1.48, leanX: 0.02, leanZ: -0.08 }
    ];

    const segGeo = new THREE.CylinderGeometry(0.065, 0.075, 0.34, 6);
    const nodeGeo = new THREE.CylinderGeometry(0.082, 0.082, 0.04, 6);
    const leafGeo = new THREE.ConeGeometry(0.11, 0.42, 4);

    for (let i = 0; i < bambooSpecs.length; i++) {
      const b = bambooSpecs[i];
      const stalk = new THREE.Group();
      stalk.position.set(b.x, 0.34, b.z);
      stalk.rotation.set(b.leanZ, i * 0.7, b.leanX);

      const segCount = Math.max(3, Math.round(b.h / 0.34));
      for (let s = 0; s < segCount; s++) {
        const seg = new THREE.Mesh(segGeo, bambooMat);
        seg.position.y = s * 0.34 + 0.17;
        stalk.add(seg);
        if (s < segCount - 1) {
          const ring = new THREE.Mesh(nodeGeo, nodeMat);
          ring.position.y = (s + 1) * 0.34;
          stalk.add(ring);
        }
      }
      // Leaf tuft near top
      for (let l = 0; l < 4; l++) {
        const leaf = new THREE.Mesh(leafGeo, leafMat);
        const la = (l / 4) * Math.PI * 2 + i;
        leaf.position.set(Math.cos(la) * 0.16, segCount * 0.34 - 0.12, Math.sin(la) * 0.16);
        leaf.rotation.set(Math.sin(la) * 0.9, la, -Math.cos(la) * 0.9);
        stalk.add(leaf);
      }
      parentGroup.add(stalk);
    }

    // Stylized Pine Trees (right & back-right)
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9, flatShading: true });
    const pineMat1 = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.65, flatShading: true });
    const pineMat2 = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.62, flatShading: true });
    const pineSpecs = [
      { x: 1.38, z: -0.62, s: 1.05 },
      { x: 1.05, z: -1.18, s: 0.85 },
      { x: 1.56, z: 0.25, s: 0.72 }
    ];
    for (let i = 0; i < pineSpecs.length; i++) {
      const p = pineSpecs[i];
      const pine = new THREE.Group();
      pine.position.set(p.x, 0.36, p.z);
      pine.scale.setScalar(p.s);

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.48, 6), trunkMat);
      trunk.position.y = 0.24;
      pine.add(trunk);

      const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.65, 7), pineMat1);
      c1.position.y = 0.68;
      const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.43, 0.56, 7), pineMat2);
      c2.position.y = 1.08;
      const c3 = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.45, 7), pineMat1);
      c3.position.y = 1.44;
      pine.add(c1, c2, c3);
      parentGroup.add(pine);
    }

    // Stone pedestal + tiny vermilion lantern in foreground
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.82, 0.24, 8),
      new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.85, flatShading: true })
    );
    pedestal.position.set(0, 0.44, 0.12);
    parentGroup.add(pedestal);

    const lanternGroup = new THREE.Group();
    lanternGroup.position.set(0.95, 0.42, 0.98);
    const lPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.44, 6), trunkMat);
    lPost.position.y = 0.22;
    const lBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xf97316, emissiveIntensity: 0.45, flatShading: true })
    );
    lBody.position.y = 0.52;
    const lCap = new THREE.Mesh(
      new THREE.ConeGeometry(0.22, 0.14, 6),
      new THREE.MeshStandardMaterial({ color: 0x7c2d12, flatShading: true })
    );
    lCap.position.y = 0.68;
    lanternGroup.add(lPost, lBody, lCap);
    parentGroup.add(lanternGroup);

    // Giant Floating Open Book Landmark!
    const bookGroup = new THREE.Group();
    bookGroup.position.set(0, 1.55, 0.12);
    bookGroup.rotation.x = 0.26;

    const coverMat = new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      roughness: 0.48,
      metalness: 0.15,
      flatShading: true
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.25,
      metalness: 0.65,
      roughness: 0.28
    });
    const pageTex = createBookPageTexture();
    const pageMat = new THREE.MeshStandardMaterial({
      map: pageTex,
      roughness: 0.65,
      metalness: 0.02
    });

    // Spine
    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.24, 8), goldMat);
    spine.rotation.x = Math.PI / 2;
    spine.position.y = -0.06;
    bookGroup.add(spine);

    // Left & Right covers + arched open pages
    const createHalfBook = (side) => {
      const half = new THREE.Group();
      half.rotation.z = side * -0.26;

      const cover = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.07, 1.26), coverMat);
      cover.position.set(side * 0.52, -0.06, 0);
      half.add(cover);

      // Gold rim trim along outer edge
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 1.28), goldMat);
      trim.position.set(side * 1.0, -0.05, 0);
      half.add(trim);

      // Curved page block
      const pageGeo = new THREE.BoxGeometry(0.9, 0.11, 1.14, 6, 1, 1);
      const pAttr = pageGeo.attributes.position;
      for (let i = 0; i < pAttr.count; i++) {
        const px = pAttr.getX(i);
        const py = pAttr.getY(i);
        // Arch gently upward in the middle of the page
        const norm = (px + 0.45) / 0.9; // 0..1
        const arch = Math.sin(norm * Math.PI) * 0.13;
        pAttr.setY(i, py + arch);
      }
      pageGeo.computeVertexNormals();
      const pageMesh = new THREE.Mesh(pageGeo, pageMat);
      pageMesh.position.set(side * 0.49, 0.03, 0);
      half.add(pageMesh);

      return half;
    };

    const leftHalf = createHalfBook(-1);
    const rightHalf = createHalfBook(1);
    bookGroup.add(leftHalf, rightHalf);
    parentGroup.add(bookGroup);

    // Golden glowing calligraphy motes rising from the book
    const motes = [];
    const moteGeo = new THREE.OctahedronGeometry(0.08, 0);
    const moteMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.7,
      transparent: true,
      opacity: 0.9
    });
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(moteGeo, moteMat.clone());
      parentGroup.add(m);
      motes.push({
        mesh: m,
        phase: (i / 6) * Math.PI * 2,
        radius: 0.35 + (i % 3) * 0.25,
        speed: 0.55 + (i % 3) * 0.18
      });
    }

    anim.update = (t) => {
      bookGroup.position.y = 1.56 + Math.sin(t * 1.9) * 0.15;
      bookGroup.rotation.y = Math.sin(t * 0.85) * 0.28;
      bookGroup.rotation.z = Math.cos(t * 1.1) * 0.06;
      leftHalf.rotation.z = 0.26 + Math.sin(t * 2.1) * 0.04;
      rightHalf.rotation.z = -0.26 - Math.sin(t * 2.1) * 0.04;

      for (let i = 0; i < motes.length; i++) {
        const mt = motes[i];
        const cycle = (t * mt.speed + mt.phase) % 2.2;
        const frac = cycle / 2.2;
        const ang = t * 1.2 + mt.phase;
        mt.mesh.position.set(
          Math.cos(ang) * mt.radius * (0.6 + frac * 0.6),
          1.55 + frac * 1.15,
          0.12 + Math.sin(ang) * mt.radius * 0.55
        );
        mt.mesh.rotation.y = t * 2.4 + i;
        mt.mesh.scale.setScalar(Math.sin(frac * Math.PI) * 1.15 + 0.05);
        mt.mesh.material.opacity = Math.sin(frac * Math.PI) * 0.92;
      }
    };

    return anim;
  }

  // 2. MATH ISLAND (📐 數學島) — Stylized Volcano + Glowing Lava Crater + Smoke Puffs
  function buildMathLandmark(parentGroup) {
    const anim = {};

    // Stylized Volcano Cone
    const volcanoH = 2.05;
    const volcanoGeo = new THREE.CylinderGeometry(0.54, 1.48, volcanoH, 14, 5, false);
    const vPos = volcanoGeo.attributes.position;
    const vCol = new Float32Array(vPos.count * 3);

    const cBase = new THREE.Color(0x9a3412); // warm terracotta base
    const cSlope = new THREE.Color(0x57534e); // volcanic basalt
    const cRim = new THREE.Color(0x7c2d12); // scorched rim
    const tmp = new THREE.Color();

    for (let i = 0; i < vPos.count; i++) {
      let vx = vPos.getX(i);
      let vy = vPos.getY(i);
      let vz = vPos.getZ(i);
      const tH = (vy + volcanoH / 2) / volcanoH;
      const ang = Math.atan2(vz, vx);
      const ridge = 1 + Math.sin(ang * 6) * 0.08 * (1 - tH * 0.5) + Math.cos(ang * 3 + 0.8) * 0.05;
      vx *= ridge;
      vz *= ridge;
      if (tH > 0.96) {
        // Jagged crater rim
        vy += Math.sin(ang * 5) * 0.07;
      }
      vPos.setXYZ(i, vx, vy, vz);

      if (tH < 0.35) {
        tmp.copy(cBase).lerp(cSlope, tH / 0.35);
      } else {
        tmp.copy(cSlope).lerp(cRim, (tH - 0.35) / 0.65);
      }
      vCol[i * 3] = tmp.r;
      vCol[i * 3 + 1] = tmp.g;
      vCol[i * 3 + 2] = tmp.b;
    }
    volcanoGeo.setAttribute('color', new THREE.Float32BufferAttribute(vCol, 3));
    volcanoGeo.computeVertexNormals();

    const volcano = new THREE.Mesh(
      volcanoGeo,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.88,
        flatShading: true
      })
    );
    volcano.position.set(0, 0.32 + volcanoH / 2, -0.18);
    parentGroup.add(volcano);

    // Glowing Molten Lava Crater Pool
    const lavaMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xff5a00,
      emissiveIntensity: 1.15,
      roughness: 0.32,
      flatShading: true
    });
    const lavaPool = new THREE.Mesh(new THREE.CircleGeometry(0.49, 12), lavaMat);
    lavaPool.rotation.x = -Math.PI / 2;
    lavaPool.position.set(0, 0.32 + volcanoH - 0.03, -0.18);
    parentGroup.add(lavaPool);

    // Inner bright lava core
    const lavaCoreMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.9
    });
    const lavaCore = new THREE.Mesh(new THREE.CircleGeometry(0.26, 10), lavaCoreMat);
    lavaCore.rotation.x = -Math.PI / 2;
    lavaCore.position.set(0, 0.32 + volcanoH - 0.01, -0.18);
    parentGroup.add(lavaCore);

    // Lava rivulets streaming down the front slope
    const rivuletMat = new THREE.MeshStandardMaterial({
      color: 0xfb923c,
      emissive: 0xf97316,
      emissiveIntensity: 0.9,
      roughness: 0.35
    });
    const riv1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.12, 0.08), rivuletMat);
    riv1.position.set(0.16, 1.72, 0.56);
    riv1.rotation.set(-0.42, 0.2, -0.15);
    const riv2 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.85, 0.08), rivuletMat);
    riv2.position.set(-0.28, 1.84, 0.45);
    riv2.rotation.set(-0.44, -0.45, 0.22);
    parentGroup.add(riv1, riv2);

    // Rising Animated Smoke Puffs
    const smokePuffs = [];
    const puffGeo = new THREE.IcosahedronGeometry(0.26, 1);
    for (let i = 0; i < 7; i++) {
      const pMat = new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0xf5f5f4 : 0xffe4d6,
        emissive: 0xfdba74,
        emissiveIntensity: 0.16,
        roughness: 0.95,
        flatShading: true,
        transparent: true,
        opacity: 0.72
      });
      const puff = new THREE.Mesh(puffGeo, pMat);
      parentGroup.add(puff);
      smokePuffs.push({
        mesh: puff,
        offset: i / 7,
        driftX: (i % 2 === 0 ? 1 : -1) * (0.18 + (i % 3) * 0.12),
        driftZ: ((i % 3) - 1) * 0.15
      });
    }

    // Playful orbiting golden geometric solids (math motifs!) + warm shrubs
    const mathGoldMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.35,
      metalness: 0.55,
      roughness: 0.25,
      flatShading: true
    });
    const geomOct = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), mathGoldMat);
    const geomTetra = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.34, 3), mathGoldMat);
    parentGroup.add(geomOct, geomTetra);

    // Little sunlit terracotta rocks & vibrant bushes around volcano base
    const bushMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.72, flatShading: true });
    const shrubCoords = [
      [-1.42, 0.48, 0.75, 0.34],
      [-1.12, 0.46, 1.12, 0.26],
      [1.35, 0.48, 0.82, 0.32],
      [1.52, 0.45, -0.45, 0.28]
    ];
    const shrubGeo = new THREE.DodecahedronGeometry(1, 0);
    for (let i = 0; i < shrubCoords.length; i++) {
      const sc = shrubCoords[i];
      const sh = new THREE.Mesh(shrubGeo, bushMat);
      sh.position.set(sc[0], sc[1], sc[2]);
      sh.scale.set(sc[3], sc[3] * 0.78, sc[3]);
      parentGroup.add(sh);
    }

    anim.update = (t) => {
      // Pulsing lava glow
      const pulse = 0.5 + 0.5 * Math.sin(t * 3.1);
      lavaMat.emissiveIntensity = 0.95 + pulse * 0.55;
      lavaCore.scale.setScalar(0.88 + pulse * 0.22);

      // Rising smoke puffs
      for (let i = 0; i < smokePuffs.length; i++) {
        const sp = smokePuffs[i];
        const frac = (t * 0.28 + sp.offset) % 1;
        sp.mesh.position.set(
          Math.sin(t * 1.1 + i) * 0.12 + sp.driftX * frac * 1.5,
          2.42 + frac * 1.45,
          -0.18 + sp.driftZ * frac * 1.2
        );
        const s = 0.45 + frac * 1.25;
        sp.mesh.scale.set(s * 1.08, s * 0.85, s);
        sp.mesh.rotation.y = t * 0.6 + i;
        sp.mesh.material.opacity = Math.sin(frac * Math.PI) * 0.72;
      }

      // Orbiting geometric solids
      geomOct.position.set(Math.cos(t * 1.1) * 1.38, 1.52 + Math.sin(t * 2.2) * 0.14, Math.sin(t * 1.1) * 1.25);
      geomOct.rotation.set(t * 1.2, t * 1.6, 0);
      geomTetra.position.set(Math.cos(t * 1.1 + Math.PI) * 1.32, 1.38 + Math.cos(t * 2.0) * 0.14, Math.sin(t * 1.1 + Math.PI) * 1.2);
      geomTetra.rotation.set(t * 0.9, -t * 1.4, t * 0.5);
    };

    return anim;
  }

  // 3. ENGLISH ISLAND (🔤 英文島) — Turquoise Lagoon + Palm Trees + Shimmering Waterfall
  function buildEnglishLandmark(parentGroup) {
    const anim = {};

    // Sandy beach cove rim + Turquoise Lagoon Pool
    const sandRim = new THREE.Mesh(
      new THREE.RingGeometry(1.06, 1.46, 20),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.9, side: THREE.DoubleSide })
    );
    sandRim.rotation.x = -Math.PI / 2;
    sandRim.position.set(0.12, 0.43, 0.36);
    parentGroup.add(sandRim);

    const lagoonMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0284c7,
      emissiveIntensity: 0.28,
      roughness: 0.18,
      metalness: 0.15,
      transparent: true,
      opacity: 0.92
    });
    const lagoon = new THREE.Mesh(new THREE.CircleGeometry(1.12, 20), lagoonMat);
    lagoon.rotation.x = -Math.PI / 2;
    lagoon.position.set(0.12, 0.45, 0.36);
    parentGroup.add(lagoon);

    // Subtle shimmer ripple ring on the lagoon
    const rippleMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide
    });
    const ripple = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.53, 24), rippleMat);
    ripple.rotation.x = -Math.PI / 2;
    ripple.position.set(0.12, 0.465, 0.36);
    parentGroup.add(ripple);

    // Stylized Palm Trees (3 gracefully curved trunks + tropical fronds + coconuts)
    const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.85, flatShading: true });
    const frondMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.58, flatShading: true, side: THREE.DoubleSide });
    const frondLightMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.55, flatShading: true, side: THREE.DoubleSide });
    const cocoMat = new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.78 });

    const palmGroups = [];
    const palmSpecs = [
      { x: -1.18, z: -0.58, h: 1.75, leanAngle: 0.42, rotY: 0.55, scale: 1.05 },
      { x: -0.55, z: -1.12, h: 1.48, leanAngle: 0.34, rotY: 1.15, scale: 0.9 },
      { x: 1.28, z: -0.42, h: 1.56, leanAngle: 0.38, rotY: -2.15, scale: 0.95 }
    ];

    const frondGeo = new THREE.ConeGeometry(0.24, 1.05, 4);
    frondGeo.scale(1, 1, 0.25);

    for (let i = 0; i < palmSpecs.length; i++) {
      const p = palmSpecs[i];
      const palm = new THREE.Group();
      palm.position.set(p.x, 0.38, p.z);
      palm.rotation.y = p.rotY;
      palm.scale.setScalar(p.scale);

      // Curved segmented trunk
      const segs = 6;
      let curX = 0;
      let curY = 0;
      const segLen = p.h / segs;
      for (let s = 0; s < segs; s++) {
        const tilt = (s / segs) * p.leanAngle;
        const rBot = 0.13 - s * 0.012;
        const rTop = 0.115 - s * 0.012;
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, segLen * 1.1, 6), palmTrunkMat);
        seg.position.set(curX + Math.sin(tilt) * segLen * 0.5, curY + Math.cos(tilt) * segLen * 0.5, 0);
        seg.rotation.z = -tilt;
        palm.add(seg);
        curX += Math.sin(tilt) * segLen;
        curY += Math.cos(tilt) * segLen;
      }

      // Crown group at top of curved trunk
      const crown = new THREE.Group();
      crown.position.set(curX, curY, 0);
      for (let f = 0; f < 6; f++) {
        const fa = (f / 6) * Math.PI * 2;
        const frondHolder = new THREE.Group();
        frondHolder.rotation.y = fa;
        const frond = new THREE.Mesh(frondGeo, f % 2 === 0 ? frondMat : frondLightMat);
        frond.position.set(0.46, -0.08, 0);
        frond.rotation.z = -Math.PI * 0.62;
        frondHolder.add(frond);
        crown.add(frondHolder);
      }
      // Cute coconuts
      for (let c = 0; c < 3; c++) {
        const ca = (c / 3) * Math.PI * 2;
        const coco = new THREE.Mesh(new THREE.SphereGeometry(0.085, 6, 6), cocoMat);
        coco.position.set(Math.cos(ca) * 0.12, -0.1, Math.sin(ca) * 0.12);
        crown.add(coco);
      }
      palm.add(crown);
      parentGroup.add(palm);
      palmGroups.push({ crown, phase: i * 1.5 });
    }

    // Animated Shimmering Waterfall pouring off front cliff!
    const wfTex = createWaterfallTexture();
    const wfGeo = new THREE.PlaneGeometry(0.76, 2.55, 6, 16);
    const wfPos = wfGeo.attributes.position;
    const wfBaseZ = [];
    for (let i = 0; i < wfPos.count; i++) {
      const py = wfPos.getY(i);
      // Arch forward smoothly at top crest, then drop vertically
      const topFrac = THREE.MathUtils.clamp((py + 1.275) / 2.55, 0, 1);
      const curveZ = -Math.pow(topFrac, 3.0) * 0.42;
      wfPos.setZ(i, curveZ);
      wfBaseZ.push(curveZ);
    }
    wfGeo.computeVertexNormals();

    const wfMat = new THREE.MeshStandardMaterial({
      map: wfTex,
      color: 0x7dd3fc,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.88,
      roughness: 0.2,
      side: THREE.DoubleSide
    });
    const waterfall = new THREE.Mesh(wfGeo, wfMat);
    waterfall.position.set(0.32, -0.82, 2.26);
    parentGroup.add(waterfall);

    // Waterfall foam mist puffs at top crest & bottom spray
    const mistPuffs = [];
    const mistGeo = new THREE.IcosahedronGeometry(0.22, 1);
    for (let i = 0; i < 6; i++) {
      const mMat = new THREE.MeshBasicMaterial({
        color: 0xf0f9ff,
        transparent: true,
        opacity: 0.7
      });
      const mist = new THREE.Mesh(mistGeo, mMat);
      parentGroup.add(mist);
      mistPuffs.push({
        mesh: mist,
        isBottom: i >= 2,
        offset: i * 0.23
      });
    }

    // Little coastal rock next to lagoon
    const coastRock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.38, 0),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.88, flatShading: true })
    );
    coastRock.position.set(-0.98, 0.52, 0.85);
    coastRock.scale.set(1.2, 0.72, 0.9);
    parentGroup.add(coastRock);

    anim.update = (t) => {
      // Scroll waterfall texture smoothly downward
      wfTex.offset.y = (t * 0.95) % 1;

      // Gentle vertex wave ripple on waterfall
      const posAttr = wfGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const py = posAttr.getY(i);
        posAttr.setZ(i, wfBaseZ[i] + Math.sin(py * 4.5 + t * 6.5) * 0.032);
      }
      posAttr.needsUpdate = true;

      // Lagoon ripple pulse
      const rCycle = (t * 0.55) % 1;
      ripple.scale.setScalar(0.55 + rCycle * 1.15);
      rippleMat.opacity = (1 - rCycle) * 0.55;

      // Gentle breeze swaying palm crowns
      for (let i = 0; i < palmGroups.length; i++) {
        const pg = palmGroups[i];
        pg.crown.rotation.z = Math.sin(t * 1.5 + pg.phase) * 0.07;
        pg.crown.rotation.x = Math.cos(t * 1.2 + pg.phase) * 0.05;
      }

      // Waterfall mist & spray animation
      for (let i = 0; i < mistPuffs.length; i++) {
        const mp = mistPuffs[i];
        const frac = (t * 0.7 + mp.offset) % 1;
        if (mp.isBottom) {
          mp.mesh.position.set(
            0.32 + Math.sin(i * 2.1 + t * 2) * 0.34,
            -1.95 - frac * 0.45,
            2.32 + frac * 0.25
          );
          mp.mesh.scale.setScalar(0.6 + frac * 0.9);
          mp.mesh.material.opacity = Math.sin(frac * Math.PI) * 0.72;
        } else {
          mp.mesh.position.set(0.14 + i * 0.32, 0.42 + Math.sin(t * 4 + i) * 0.04, 1.92);
          mp.mesh.scale.setScalar(0.65 + Math.sin(t * 3 + i) * 0.14);
          mp.mesh.material.opacity = 0.65;
        }
      }
    };

    return anim;
  }

  // 4. SCIENCE ISLAND (🔬 自然島) — Glowing Spotted Mushrooms + Orbiting Crystal Atom Rings
  function buildScienceLandmark(parentGroup) {
    const anim = {};

    // Glowing Spotted Mushrooms
    const stemMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfde68a,
      emissiveIntensity: 0.15,
      roughness: 0.7,
      flatShading: true
    });
    const spotMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfef9c3,
      emissiveIntensity: 0.65,
      roughness: 0.35
    });

    const mushroomSpecs = [
      { x: -1.18, z: -0.48, h: 0.92, capR: 0.56, capCol: 0xa855f7, emissive: 0x7e22ce, tilt: 0.12 },
      { x: -1.48, z: 0.32, h: 0.62, capR: 0.38, capCol: 0xec4899, emissive: 0xbe185d, tilt: -0.16 },
      { x: 1.22, z: -0.52, h: 0.82, capR: 0.48, capCol: 0x2dd4bf, emissive: 0x0d9488, tilt: -0.1 },
      { x: 1.38, z: 0.38, h: 0.54, capR: 0.34, capCol: 0x8b5cf6, emissive: 0x6d28d9, tilt: 0.14 },
      { x: -0.45, z: -1.24, h: 0.72, capR: 0.44, capCol: 0xc084fc, emissive: 0x9333ea, tilt: 0.08 }
    ];

    const spotGeo = new THREE.SphereGeometry(0.075, 6, 6);
    const mushroomCaps = [];

    for (let i = 0; i < mushroomSpecs.length; i++) {
      const m = mushroomSpecs[i];
      const shroom = new THREE.Group();
      shroom.position.set(m.x, 0.36, m.z);
      shroom.rotation.z = m.tilt;

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(m.capR * 0.24, m.capR * 0.36, m.h, 7), stemMat);
      stem.position.y = m.h / 2;
      shroom.add(stem);

      const capMat = new THREE.MeshStandardMaterial({
        color: m.capCol,
        emissive: m.emissive,
        emissiveIntensity: 0.45,
        roughness: 0.42,
        flatShading: true
      });
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(m.capR, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.56),
        capMat
      );
      cap.position.y = m.h - 0.04;
      shroom.add(cap);
      mushroomCaps.push({ mat: capMat, phase: i * 1.1 });

      // Glowing spots on the mushroom cap
      for (let s = 0; s < 5; s++) {
        const sa = (s / 5) * Math.PI * 2 + i * 0.6;
        const elev = s === 0 ? 0.18 : 0.62;
        const spot = new THREE.Mesh(spotGeo, spotMat);
        spot.scale.setScalar(m.capR * 1.45);
        spot.position.set(
          Math.sin(elev) * Math.cos(sa) * m.capR * 0.94,
          m.h - 0.04 + Math.cos(elev) * m.capR * 0.94,
          Math.sin(elev) * Math.sin(sa) * m.capR * 0.94
        );
        shroom.add(spot);
      }

      parentGroup.add(shroom);
    }

    // Glowing Crystal Shards at base
    const shardMat = new THREE.MeshStandardMaterial({
      color: 0xc4b5fd,
      emissive: 0x8b5cf6,
      emissiveIntensity: 0.5,
      roughness: 0.22,
      metalness: 0.25,
      flatShading: true
    });
    const shardSpecs = [
      [0.45, 0.56, 0.98, 0.16, 0.52, 0.22],
      [0.68, 0.48, 0.86, 0.12, 0.36, -0.28],
      [-0.58, 0.52, 1.05, 0.14, 0.44, -0.18]
    ];
    for (let i = 0; i < shardSpecs.length; i++) {
      const sh = shardSpecs[i];
      const crystal = new THREE.Mesh(new THREE.ConeGeometry(sh[3], sh[4], 5), shardMat);
      crystal.position.set(sh[0], sh[1], sh[2]);
      crystal.rotation.z = sh[5];
      parentGroup.add(crystal);
    }

    // Orbiting Crystal Atom Rings (hero centerpiece!)
    const atomGroup = new THREE.Group();
    atomGroup.position.set(0, 1.92, 0);

    const nucleusMat = new THREE.MeshStandardMaterial({
      color: 0xe879f9,
      emissive: 0x9333ea,
      emissiveIntensity: 0.72,
      roughness: 0.18,
      metalness: 0.35,
      flatShading: true
    });
    const nucleus = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36, 0), nucleusMat);
    atomGroup.add(nucleus);

    const orbitConfigs = [
      { rx: 1.08, ry: 0.25, rz: 0.0, color: 0x38bdf8, speed: 2.1, phase: 0 },
      { rx: 1.08, ry: -0.25, rz: Math.PI / 3, color: 0xc084fc, speed: -2.4, phase: 2.1 },
      { rx: 1.08, ry: 0.15, rz: -Math.PI / 3, color: 0x34d399, speed: 2.6, phase: 4.2 }
    ];

    const electrons = [];
    const ringGeo = new THREE.TorusGeometry(0.98, 0.032, 8, 44);
    const elecGeo = new THREE.OctahedronGeometry(0.125, 0);

    for (let i = 0; i < orbitConfigs.length; i++) {
      const cfg = orbitConfigs[i];
      const orbitHolder = new THREE.Group();
      orbitHolder.rotation.set(cfg.rx, cfg.ry, cfg.rz);

      const ringMat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.color,
        emissiveIntensity: 0.65,
        roughness: 0.25,
        transparent: true,
        opacity: 0.85
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      orbitHolder.add(ring);

      const elecMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: cfg.color,
        emissiveIntensity: 1.0,
        roughness: 0.15
      });
      const electron = new THREE.Mesh(elecGeo, elecMat);
      orbitHolder.add(electron);

      atomGroup.add(orbitHolder);
      electrons.push({ mesh: electron, speed: cfg.speed, phase: cfg.phase });
    }

    parentGroup.add(atomGroup);

    anim.update = (t) => {
      atomGroup.position.y = 1.92 + Math.sin(t * 1.8) * 0.14;
      atomGroup.rotation.y = t * 0.42;
      nucleus.rotation.x = t * 1.1;
      nucleus.rotation.y = t * 1.4;
      nucleusMat.emissiveIntensity = 0.6 + 0.25 * Math.sin(t * 3.0);

      for (let i = 0; i < electrons.length; i++) {
        const el = electrons[i];
        const a = t * el.speed + el.phase;
        el.mesh.position.set(Math.cos(a) * 0.98, Math.sin(a) * 0.98, 0);
        el.mesh.rotation.y = t * 3.0;
      }

      for (let i = 0; i < mushroomCaps.length; i++) {
        const mc = mushroomCaps[i];
        mc.mat.emissiveIntensity = 0.36 + 0.22 * Math.sin(t * 2.2 + mc.phase);
      }
    };

    return anim;
  }

  // 5. SOCIAL ISLAND (🗺️ 社會島) — Warm Meadow + Miniature Castle Fortress Tower + Waving Flag
  function buildSocialLandmark(parentGroup) {
    const anim = {};

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f4, roughness: 0.85, flatShading: true });
    const stoneTrimMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.88, flatShading: true });
    const roofBlueMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.5, flatShading: true });
    const roofGoldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.45, flatShading: true });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85, flatShading: true });
    const winGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.85,
      roughness: 0.3
    });

    const castle = new THREE.Group();
    castle.position.set(0, 0.36, -0.05);

    // Courtyard stone base
    const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.32, 0.28, 8), stoneTrimMat);
    basePlinth.position.y = 0.14;
    castle.add(basePlinth);

    // Central Fortress Keep Tower
    const keep = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, 1.48, 8), stoneMat);
    keep.position.y = 0.96;
    castle.add(keep);

    // Parapet crown + crenellated battlements (8 merlons)
    const parapet = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.74, 0.18, 8), stoneTrimMat);
    parapet.position.y = 1.72;
    castle.add(parapet);

    const merlonGeo = new THREE.BoxGeometry(0.18, 0.2, 0.16);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const merlon = new THREE.Mesh(merlonGeo, stoneMat);
      merlon.position.set(Math.cos(a) * 0.68, 1.88, Math.sin(a) * 0.68);
      merlon.rotation.y = -a;
      castle.add(merlon);
    }

    // Main turret cone cap (offset back slightly to leave room for grand flagpole)
    const centralCap = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.62, 8), roofGoldMat);
    centralCap.position.y = 2.12;
    castle.add(centralCap);

    // Twin Flanking Watchtowers
    const sideOffsets = [-0.95, 0.95];
    for (let i = 0; i < sideOffsets.length; i++) {
      const sx = sideOffsets[i];
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 1.08, 8), stoneMat);
      tower.position.set(sx, 0.72, 0.12);
      castle.add(tower);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.56, 8), roofBlueMat);
      roof.position.set(sx, 1.52, 0.12);
      castle.add(roof);

      const tWin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.08), winGlowMat);
      tWin.position.set(sx, 0.92, 0.46);
      castle.add(tWin);
    }

    // Fortress Front Gatehouse & Arched Wooden Door
    const gateWall = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.64, 0.34), stoneTrimMat);
    gateWall.position.set(0, 0.52, 0.72);
    castle.add(gateWall);

    const door = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, 0.1), woodMat);
    door.position.set(0, 0.44, 0.88);
    castle.add(door);

    // Warm glowing upper keep windows
    const kWin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.08), winGlowMat);
    kWin.position.set(0, 1.24, 0.72);
    castle.add(kWin);

    // Cobblestone path stepping stones out front
    for (let i = 0; i < 3; i++) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.2 - i * 0.02, 0.22 - i * 0.02, 0.06, 6), stoneTrimMat);
      st.position.set(0, 0.04, 1.15 + i * 0.36);
      castle.add(st);
    }

    // Tall Flagpole + Animated Waving Flag!
    const poleMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.65, roughness: 0.3 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 1.25, 6), poleMat);
    pole.position.set(0, 2.75, 0);
    castle.add(pole);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), poleMat);
    finial.position.set(0, 3.38, 0);
    castle.add(finial);

    const flagTex = createFlagTexture();
    const flagGeo = new THREE.PlaneGeometry(0.95, 0.5, 12, 4);
    // Shift geometry so left edge is pinned to x = 0 (the flagpole)
    flagGeo.translate(0.475, 0, 0);
    const flagMat = new THREE.MeshStandardMaterial({
      map: flagTex,
      roughness: 0.55,
      side: THREE.DoubleSide
    });
    const flagMesh = new THREE.Mesh(flagGeo, flagMat);
    flagMesh.position.set(0.02, 3.06, 0);
    castle.add(flagMesh);

    parentGroup.add(castle);

    // Warm meadow trees around the castle
    const mTrunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.88, flatShading: true });
    const mFoliage1 = new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.68, flatShading: true });
    const mFoliage2 = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.68, flatShading: true });
    const treeSpecs = [
      { x: -1.48, z: 0.62, s: 0.92, mat: mFoliage1 },
      { x: 1.46, z: 0.68, s: 0.85, mat: mFoliage2 },
      { x: -1.25, z: -0.95, s: 0.78, mat: mFoliage2 },
      { x: 1.22, z: -0.98, s: 0.88, mat: mFoliage1 }
    ];
    for (let i = 0; i < treeSpecs.length; i++) {
      const tr = treeSpecs[i];
      const tree = new THREE.Group();
      tree.position.set(tr.x, 0.38, tr.z);
      tree.scale.setScalar(tr.s);
      const tMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.45, 6), mTrunkMat);
      tMesh.position.y = 0.22;
      const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), tr.mat);
      canopy.position.y = 0.62;
      tree.add(tMesh, canopy);
      parentGroup.add(tree);
    }

    anim.update = (t) => {
      // Smooth traveling wind wave across the flag vertices
      const posAttr = flagGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const fx = posAttr.getX(i); // 0..0.95
        const fy = posAttr.getY(i);
        const pinFactor = fx / 0.95; // 0 at flagpole, 1 at trailing edge
        const waveZ = Math.sin(fx * 7.5 - t * 6.2 + fy * 2.0) * 0.13 * pinFactor;
        posAttr.setZ(i, waveZ);
      }
      posAttr.needsUpdate = true;
      flagGeo.computeVertexNormals();
    };

    return anim;
  }

  // =========================================================================
  // ISLAND FACTORY & STAR GEMS UPDATER
  // =========================================================================
  const ISLAND_PALETTES = {
    chinese: {
      grassHighlight: 0x34d399,
      grassMain: 0x10b981,
      grassEdge: 0x047857,
      grassAccent: 0x6ee7b7,
      rockTop: 0x78716c,
      rockMid: 0x57534e,
      rockTip: 0x44403c
    },
    math: {
      grassHighlight: 0x84cc16,
      grassMain: 0x4ade80,
      grassEdge: 0xc2410c,
      grassAccent: 0xf97316,
      rockTop: 0x9a3412,
      rockMid: 0x57534e,
      rockTip: 0x292524
    },
    english: {
      grassHighlight: 0x4ade80,
      grassMain: 0x22c55e,
      grassEdge: 0xd97706,
      grassAccent: 0xfde68a,
      rockTop: 0xb45309,
      rockMid: 0x78716c,
      rockTip: 0x475569
    },
    science: {
      grassHighlight: 0xa78bfa,
      grassMain: 0x2dd4bf,
      grassEdge: 0x6d28d9,
      grassAccent: 0xc084fc,
      rockTop: 0x6d28d9,
      rockMid: 0x4c1d95,
      rockTip: 0x2e1065
    },
    social: {
      grassHighlight: 0xfacc15,
      grassMain: 0xa3e635,
      grassEdge: 0x65a30d,
      grassAccent: 0xfde047,
      rockTop: 0xd6b588,
      rockMid: 0xa88459,
      rockTip: 0x785a38
    }
  };

  function rebuildIslandStars(entry, stat) {
    if (!entry || !entry.starGroup || !state.sharedStarGeo || !state.sharedStarMats) return;

    // Remove existing star meshes (reuses shared geometry & materials — zero leaks!)
    while (entry.starGroup.children.length > 0) {
      entry.starGroup.remove(entry.starGroup.children[0]);
    }
    entry.starMeshes = [];

    const displayCount = stat.maxStars > 0 && stat.maxStars <= 5 ? stat.maxStars : 5;
    let earnedCount = 0;
    if (stat.stars >= stat.maxStars && stat.maxStars > 0) {
      earnedCount = displayCount;
    } else if (stat.stars > 0) {
      earnedCount = Math.max(1, Math.min(displayCount - 1, Math.round((stat.stars / stat.maxStars) * displayCount)));
    }

    const arcSpan = displayCount > 1 ? 1.75 : 0;
    const earnedMat = stat.bossCleared ? state.sharedStarMats.bossGold : state.sharedStarMats.gold;
    const lockedMat = state.sharedStarMats.locked;

    for (let i = 0; i < displayCount; i++) {
      const isEarned = i < earnedCount;
      const frac = displayCount > 1 ? i / (displayCount - 1) - 0.5 : 0;
      const starMesh = new THREE.Mesh(state.sharedStarGeo, isEarned ? earnedMat : lockedMat);
      const baseX = frac * arcSpan;
      const baseY = Math.cos(frac * Math.PI) * 0.24;
      const baseZ = Math.abs(frac) * -0.18;
      starMesh.position.set(baseX, baseY, baseZ);
      starMesh.scale.setScalar(isEarned ? 1.05 : 0.76);
      starMesh.userData = {
        subjectId: entry.subjectId,
        isEarned,
        baseY,
        phase: i * 0.85
      };
      entry.starGroup.add(starMesh);
      entry.starMeshes.push(starMesh);
    }
  }

  function createSubjectIsland(subjectId, index) {
    const meta = SUBJECT_META[subjectId];
    const palette = ISLAND_PALETTES[subjectId];
    const stat = getSubjectStat(subjectId);

    const anchorGroup = new THREE.Group();
    const angle = index * STEP_ANGLE;
    anchorGroup.position.set(Math.sin(angle) * RING_RADIUS, 0, Math.cos(angle) * RING_RADIUS);

    // Inner group handles gentle bobbing & selection scale boost
    const innerGroup = new THREE.Group();
    anchorGroup.add(innerGroup);

    // Base organic island + pebbles
    const base = createFloatingIslandBase(palette, index * 2.17 + 1.3);
    innerGroup.add(base.group);

    // Landmark
    let landmarkAnim = { update: function () {} };
    if (subjectId === 'chinese') landmarkAnim = buildChineseLandmark(innerGroup);
    else if (subjectId === 'math') landmarkAnim = buildMathLandmark(innerGroup);
    else if (subjectId === 'english') landmarkAnim = buildEnglishLandmark(innerGroup);
    else if (subjectId === 'science') landmarkAnim = buildScienceLandmark(innerGroup);
    else if (subjectId === 'social') landmarkAnim = buildSocialLandmark(innerGroup);

    // Selection highlight halo ring
    const haloGroup = createSelectionHalo(meta.hex);
    innerGroup.add(haloGroup);

    // 3D Star gems hovering above the island
    const starGroup = new THREE.Group();
    const starHeight = subjectId === 'social' ? 4.05 : 3.55;
    starGroup.position.set(0, starHeight, 0);
    innerGroup.add(starGroup);

    // Crisp CanvasTexture floating title sprite
    const labelCanvas = document.createElement('canvas');
    labelCanvas.width = 512;
    labelCanvas.height = 164;
    drawLabelCanvas(labelCanvas, subjectId, stat, state.grade, state.selectedSubject === subjectId);

    const labelTex = setTextureSRGB(new THREE.CanvasTexture(labelCanvas));
    labelTex.minFilter = THREE.LinearFilter;
    const labelMat = new THREE.SpriteMaterial({
      map: labelTex,
      transparent: true,
      depthTest: false
    });
    const labelSprite = new THREE.Sprite(labelMat);
    labelSprite.scale.set(4.15, 1.33, 1);
    labelSprite.position.set(0, starHeight + 0.92, 0);
    labelSprite.renderOrder = 20;
    labelSprite.userData.subjectId = subjectId;
    innerGroup.add(labelSprite);

    // Invisible generous click-collider sphere so raycasting is super responsive
    const hitCollider = new THREE.Mesh(
      new THREE.SphereGeometry(2.75, 12, 10),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitCollider.position.set(0, 0.95, 0);
    hitCollider.userData.subjectId = subjectId;
    innerGroup.add(hitCollider);

    // Tag all child meshes with subjectId for click/hover raycasting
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
      haloGroup,
      pebbles: base.pebbles,
      landmarkAnim,
      starGroup,
      starMeshes: [],
      labelCanvas,
      labelTex,
      labelSprite,
      hitCollider,
      bobPhase: index * 1.25
    };

    rebuildIslandStars(entry, stat);

    state.islandHitMeshes.push(hitCollider, labelSprite);
    return entry;
  }

  // =========================================================================
  // INTERACTION (DRAG SPIN + CLICK RAYCAST + RESIZE)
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
      drawLabelCanvas(
        entry.labelCanvas,
        id,
        getSubjectStat(id),
        state.grade,
        id === state.selectedSubject
      );
      if (entry.labelTex) {
        entry.labelTex.needsUpdate = true;
      }
    }
  }

  function bindCanvasInteractions(canvas) {
    canvas.style.touchAction = 'pan-y';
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
        } catch (err) {
          // Ignore capture errors
        }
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
        const sensitivity = (Math.PI * 1.45) / Math.max(width, 320);
        state.currentAngle += dx * sensitivity;
        state.targetAngle = state.currentAngle;
        return;
      }

      // Hover detection when not dragging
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
        } catch (err) {
          // Ignore
        }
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
    const width = Math.max(state.stageEl.clientWidth || 880, 120);
    const height = Math.max(state.stageEl.clientHeight || 400, 180);
    const aspect = width / height;

    state.camera.aspect = aspect;
    // Gently pull camera back on narrow mobile viewports so flanking islands remain scenic
    const zPull = aspect < 1.35 ? (1.35 - aspect) * 6.5 : 0;
    state.camera.position.set(0, 4.9 + zPull * 0.16, 22.8 + zPull);
    state.camera.lookAt(0, 0.72, 4.2);
    state.camera.updateProjectionMatrix();

    state.renderer.setSize(width, height, false);
  }

  // =========================================================================
  // ANIMATION LOOP
  // =========================================================================
  function startAnimationLoop() {
    state.clockStart = typeof performance !== 'undefined' ? performance.now() : Date.now();

    const tick = () => {
      if (!state.mounted || !state.renderer || !state.scene || !state.camera) return;
      state.animFrameId = global.requestAnimationFrame(tick);

      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const t = (now - state.clockStart) * 0.001;

      // Smoothly ease ring rotation toward targetAngle when not dragging
      if (!state.isDragging) {
        const diff = state.targetAngle - state.currentAngle;
        if (Math.abs(diff) > 0.0005) {
          state.currentAngle += diff * 0.095;
        } else {
          state.currentAngle = state.targetAngle;
        }
      }
      if (state.ringGroup) {
        state.ringGroup.rotation.y = state.currentAngle;
      }

      // Sky dome shimmer & sparkle twinkle uniforms
      if (state.skyDome && state.skyDome.material && state.skyDome.material.uniforms) {
        state.skyDome.material.uniforms.uTime.value = t;
      }
      if (state.sparkles && state.sparkles.material && state.sparkles.material.uniforms) {
        state.sparkles.material.uniforms.uTime.value = t;
      }

      // Slow cloud sea drift
      if (state.cloudSeaGroup) {
        state.cloudSeaGroup.rotation.y = t * 0.015;
      }

      // Drifting volumetric clouds
      for (let i = 0; i < state.driftingClouds.length; i++) {
        const cl = state.driftingClouds[i];
        const ud = cl.userData;
        const a = ud.angle + t * ud.speed;
        cl.position.x = Math.cos(a) * ud.orbitRadius;
        cl.position.z = Math.sin(a) * ud.orbitRadius;
        cl.position.y = ud.baseY + Math.sin(t * 0.55 + ud.bobPhase) * 0.25;
        cl.lookAt(0, cl.position.y, 0);
      }

      // Animate each of the 5 floating subject islands
      for (let i = 0; i < SUBJECT_ORDER.length; i++) {
        const id = SUBJECT_ORDER[i];
        const entry = state.islands[id];
        if (!entry) continue;

        const isSelected = id === state.selectedSubject;
        const isHovered = id === state.hoveredSubject;

        // Gentle vertical bobbing
        entry.innerGroup.position.y = Math.sin(t * 1.35 + entry.bobPhase) * 0.22 + (isSelected ? 0.14 : 0);

        // Smooth scale boost for active / hovered island
        const targetScale = isSelected ? 1.08 : isHovered ? 1.04 : 0.96;
        const curScale = entry.innerGroup.scale.x;
        const nextScale = curScale + (targetScale - curScale) * 0.1;
        entry.innerGroup.scale.setScalar(nextScale);

        // Counter-rotate inner island slightly? Keep landmark facing outward/front naturally!
        // Orbiting rock pebbles underneath
        for (let p = 0; p < entry.pebbles.length; p++) {
          const pb = entry.pebbles[p];
          const pa = pb.angle + t * pb.orbitSpeed;
          pb.mesh.position.x = Math.cos(pa) * pb.radius;
          pb.mesh.position.z = Math.sin(pa) * pb.radius;
          pb.mesh.position.y = pb.baseY + Math.sin(t * 1.8 + pb.bobPhase) * 0.12;
          pb.mesh.rotation.x = t * pb.spinX;
          pb.mesh.rotation.y = t * pb.spinY;
        }

        // Highlight halo ring on selected (and softly on hovered) island
        if (entry.haloGroup && entry.haloGroup.userData) {
          const hu = entry.haloGroup.userData;
          const goalOp = isSelected ? 0.72 + Math.sin(t * 3.2) * 0.18 : isHovered ? 0.28 : 0;
          hu.currentOpacity += (goalOp - hu.currentOpacity) * 0.12;
          hu.innerMat.opacity = hu.currentOpacity;
          hu.outerMat.opacity = hu.currentOpacity * 0.52;
          entry.haloGroup.scale.setScalar(1 + (isSelected ? Math.sin(t * 2.6) * 0.035 : 0));
        }

        // Spin & bob 3D star gems above the island
        for (let s = 0; s < entry.starMeshes.length; s++) {
          const sm = entry.starMeshes[s];
          const su = sm.userData;
          sm.rotation.y = t * (su.isEarned ? 1.65 : 0.55) + su.phase;
          sm.position.y = su.baseY + Math.sin(t * 2.4 + su.phase) * (su.isEarned ? 0.08 : 0.03);
        }

        // Subject-specific procedural landmark animations
        if (entry.landmarkAnim && typeof entry.landmarkAnim.update === 'function') {
          entry.landmarkAnim.update(t);
        }
      }

      state.renderer.render(state.scene, state.camera);
    };

    tick();
  }

  // =========================================================================
  // GRACEFUL FALLBACK MODE (NO WEBGL OR REDUCED MOTION)
  // =========================================================================
  function renderFallbackBanner() {
    if (!state.container) return;

    const reasonText = prefersReducedMotion()
      ? '已啟用減少動態模式 — 點選下方科目浮空島開始探險！'
      : '五大學科浮空島地圖（快速切換模式）— 點選科目島嶼開始闖關！';

    const wrapper = document.createElement('div');
    wrapper.className = 'school-3d-fallback';
    wrapper.setAttribute('role', 'region');
    wrapper.setAttribute('aria-label', '五大學科浮空島選擇器');
    wrapper.style.cssText = [
      'background: linear-gradient(135deg, #e0f2fe 0%, #fef3c7 52%, #fce7f3 100%)',
      'border: 2px solid rgba(14, 165, 233, 0.25)',
      'border-radius: 20px',
      'padding: 18px 20px',
      'box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08)',
      'display: flex',
      'flex-direction: column',
      'gap: 14px'
    ].join(';');

    const header = document.createElement('div');
    header.className = 'school-3d-fallback-header';
    header.style.cssText = 'display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;';

    const title = document.createElement('span');
    title.className = 'school-3d-fallback-title';
    title.style.cssText = 'font-weight:700;font-size:15px;color:#0f172a;';
    title.textContent = `🏝️ ${reasonText}`;

    const gradeBadge = document.createElement('span');
    gradeBadge.className = 'school-3d-fallback-grade';
    gradeBadge.style.cssText = 'font-size:13px;font-weight:700;padding:4px 12px;border-radius:999px;background:rgba(255,255,255,0.85);color:#334155;';
    gradeBadge.textContent = `🎓 ${gradeLabelText(state.grade)}`;

    header.appendChild(title);
    header.appendChild(gradeBadge);

    const chipsRow = document.createElement('div');
    chipsRow.className = 'school-3d-fallback-chips';
    chipsRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;';

    for (let i = 0; i < SUBJECT_ORDER.length; i++) {
      const id = SUBJECT_ORDER[i];
      const meta = SUBJECT_META[id];
      const stat = getSubjectStat(id);
      const isSelected = id === state.selectedSubject;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `school-3d-fallback-chip${isSelected ? ' is-active' : ''}`;
      btn.setAttribute('data-subject', id);
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      btn.style.cssText = [
        'cursor: pointer',
        'border-radius: 14px',
        'padding: 10px 14px',
        'font-size: 14px',
        'font-weight: 700',
        'display: inline-flex',
        'align-items: center',
        'gap: 8px',
        'transition: transform 0.15s ease, box-shadow 0.15s ease',
        `border: 2px solid ${isSelected ? meta.color : 'rgba(148, 163, 184, 0.35)'}`,
        `background: ${isSelected ? meta.pillBg : 'rgba(255, 255, 255, 0.92)'}`,
        `color: ${isSelected ? meta.pillText : '#1e293b'}`,
        isSelected ? `box-shadow: 0 4px 12px ${meta.color}40` : 'box-shadow: 0 2px 6px rgba(15,23,42,0.06)'
      ].join(';');

      const nameSpan = document.createElement('span');
      nameSpan.className = 'school-3d-chip-name';
      nameSpan.textContent = stat.bossCleared ? `${meta.fullLabel} 👑` : meta.fullLabel;

      const starSpan = document.createElement('span');
      starSpan.className = 'school-3d-chip-stars';
      starSpan.style.cssText = 'font-size:12px;padding:2px 8px;border-radius:999px;background:rgba(254,243,199,0.9);color:#92400e;';
      starSpan.textContent = `⭐ ${stat.stars}/${stat.maxStars}`;

      btn.appendChild(nameSpan);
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
      const meta = SUBJECT_META[id];
      if (!meta) continue;
      const stat = getSubjectStat(id);
      const isSelected = id === state.selectedSubject;

      btn.className = `school-3d-fallback-chip${isSelected ? ' is-active' : ''}`;
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      btn.style.borderColor = isSelected ? meta.color : 'rgba(148, 163, 184, 0.35)';
      btn.style.background = isSelected ? meta.pillBg : 'rgba(255, 255, 255, 0.92)';
      btn.style.color = isSelected ? meta.pillText : '#1e293b';
      btn.style.boxShadow = isSelected
        ? `0 4px 12px ${meta.color}40`
        : '0 2px 6px rgba(15,23,42,0.06)';

      const nameSpan = btn.querySelector('.school-3d-chip-name');
      if (nameSpan) {
        nameSpan.textContent = stat.bossCleared ? `${meta.fullLabel} 👑` : meta.fullLabel;
      }
      const starSpan = btn.querySelector('.school-3d-chip-stars');
      if (starSpan) {
        starSpan.textContent = `⭐ ${stat.stars}/${stat.maxStars}`;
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
    });

    textures.forEach((tex) => {
      try {
        tex.dispose();
      } catch (e) {}
    });
    materials.forEach((mat) => {
      try {
        mat.dispose();
      } catch (e) {}
    });
    geometries.forEach((geo) => {
      try {
        geo.dispose();
      } catch (e) {}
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
          : 'math';

      state.container = container;
      state.containerId = typeof containerId === 'string' ? containerId : container.id || 'school-map3d';
      state.selectedSubject = initialSubject;
      state.hoveredSubject = null;
      state.grade = opts.grade || 4;
      state.subjectStats = normalizeStats(opts.subjectStats);
      state.onSelectSubject = typeof opts.onSelectSubject === 'function' ? opts.onSelectSubject : null;

      const initialIdx = SUBJECT_ORDER.indexOf(initialSubject);
      state.currentAngle = -initialIdx * STEP_ANGLE;
      state.targetAngle = state.currentAngle;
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
      stage.style.cssText = [
        'position: relative',
        'width: 100%',
        'height: 100%',
        'min-height: 360px',
        'overflow: hidden',
        'border-radius: inherit',
        'user-select: none',
        '-webkit-user-select: none'
      ].join(';');
      container.appendChild(stage);
      state.stageEl = stage;

      const width = Math.max(stage.clientWidth || container.clientWidth || 880, 120);
      const height = Math.max(stage.clientHeight || container.clientHeight || 400, 180);

      // Initialize WebGLRenderer defensively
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

      renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {
        renderer.outputColorSpace = THREE.SRGBColorSpace;
      } else if ('outputEncoding' in renderer && THREE.sRGBEncoding) {
        renderer.outputEncoding = THREE.sRGBEncoding;
      }
      if ('toneMapping' in renderer && THREE.ACESFilmicToneMapping !== undefined) {
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.06;
      }

      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.setAttribute('role', 'img');
      renderer.domElement.setAttribute('aria-label', '3D 五大學科浮空島環形冒險地圖，可左右拖曳旋轉或點擊島嶼切換科目');
      stage.appendChild(renderer.domElement);

      // Scene & Camera
      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0xffe8de, 0.008);

      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 180);
      state.renderer = renderer;
      state.scene = scene;
      state.camera = camera;
      updateCameraAndSize();

      // Lighting rig
      const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0xfde6d8, 0.95);
      scene.add(hemiLight);

      const sunLight = new THREE.DirectionalLight(0xfff7ed, 1.32);
      sunLight.position.set(12, 18, 14);
      scene.add(sunLight);

      const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.48);
      rimLight.position.set(-14, 6, -10);
      scene.add(rimLight);

      const bounceLight = new THREE.DirectionalLight(0xfbcfe8, 0.34);
      bounceLight.position.set(0, -8, 12);
      scene.add(bounceLight);

      // Sky Dome, Cloud Sea, Drifting Clouds & Golden Sparkles
      state.skyDome = createPastelSkyDome();
      scene.add(state.skyDome);

      state.cloudSeaGroup = createCloudSea();
      scene.add(state.cloudSeaGroup);

      state.driftingClouds = createDriftingClouds(scene);

      state.sparkles = createGoldenSparkles();
      scene.add(state.sparkles);

      // Shared 3D Star Geometry & Materials
      state.sharedStarGeo = createStarGemGeometry();
      state.sharedStarMats = {
        gold: new THREE.MeshStandardMaterial({
          color: 0xfacc15,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.48,
          metalness: 0.58,
          roughness: 0.22,
          flatShading: true
        }),
        bossGold: new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.8,
          metalness: 0.65,
          roughness: 0.16,
          flatShading: true
        }),
        locked: new THREE.MeshStandardMaterial({
          color: 0xe2e8f0,
          emissive: 0x94a3b8,
          emissiveIntensity: 0.12,
          metalness: 0.15,
          roughness: 0.38,
          transparent: true,
          opacity: 0.4,
          flatShading: true
        })
      };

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

      // Bind interactions & resize handling
      bindCanvasInteractions(renderer.domElement);

      const onResize = () => updateCameraAndSize();
      addListener(global, 'resize', onResize);

      if (typeof global.ResizeObserver === 'function') {
        try {
          state.resizeObserver = new global.ResizeObserver(() => {
            updateCameraAndSize();
          });
          state.resizeObserver.observe(stage);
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

    updateStats(subjectStats, grade) {
      if (subjectStats && typeof subjectStats === 'object') {
        state.subjectStats = normalizeStats(subjectStats);
      }
      if (grade !== undefined && grade !== null) {
        state.grade = grade;
      }
      if (!state.mounted) return;

      if (state.fallbackMode) {
        updateFallbackUI();
        return;
      }

      for (let i = 0; i < SUBJECT_ORDER.length; i++) {
        const id = SUBJECT_ORDER[i];
        const entry = state.islands[id];
        if (!entry) continue;
        const stat = getSubjectStat(id);
        drawLabelCanvas(entry.labelCanvas, id, stat, state.grade, id === state.selectedSubject);
        if (entry.labelTex) {
          entry.labelTex.needsUpdate = true;
        }
        rebuildIslandStars(entry, stat);
      }
    },

    destroy() {
      if (state.animFrameId !== null) {
        try {
          global.cancelAnimationFrame(state.animFrameId);
        } catch (e) {}
        state.animFrameId = null;
      }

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

      if (state.sharedStarGeo) {
        try {
          state.sharedStarGeo.dispose();
        } catch (e) {}
        state.sharedStarGeo = null;
      }

      if (state.sharedStarMats) {
        Object.keys(state.sharedStarMats).forEach((k) => {
          try {
            state.sharedStarMats[k].dispose();
          } catch (e) {}
        });
        state.sharedStarMats = null;
      }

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
      state.ringGroup = null;
      state.cloudSeaGroup = null;
      state.skyDome = null;
      state.sparkles = null;
      state.islands = {};
      state.islandHitMeshes = [];
      state.driftingClouds = [];
      state.hoveredSubject = null;
      state.isDragging = false;
      state.dragMoved = false;
      state.pointerId = null;
      state.onSelectSubject = null;
    }
  };

  global.SchoolMap3D = SchoolMap3D;
})(typeof window !== 'undefined' ? window : globalThis);
