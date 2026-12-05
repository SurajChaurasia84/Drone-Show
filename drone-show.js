(() => {
  'use strict';

  // --- Utility math helpers ---
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (x) => {
    const t = clamp(x, 0, 1);
    return t * t * (3 - 2 * t);
  };
  const smootherstep = (x) => {
    const t = clamp(x, 0, 1);
    return t * t * t * (t * (t * 6 - 15) + 10);
  };

  function percentile(arr, p) {
    if (!arr.length) return 0;
    const sorted = Float32Array.from(arr).sort();
    const idx = clamp((sorted.length - 1) * p, 0, sorted.length - 1);
    const lo = Math.floor(idx);
    const hi = Math.ceil(idx);
    return lerp(sorted[lo], sorted[hi], idx - lo);
  }

  // Deterministic PRNG for skyline so resize/rebuild stays clean
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // --- Single-stroke drone font (4x6 units, y down) ---
  const O_GLYPH = [[1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0]];
  const P_GLYPH = [[0, 6], [0, 0], [3, 0], [4, 1], [4, 2], [3, 3], [0, 3]];
  const FONT = {
    A: [[[0, 6], [2, 0], [4, 6]], [[0.7, 4], [3.3, 4]]],
    B: [P_GLYPH, [[3, 3], [4, 4], [4, 5], [3, 6], [0, 6]]],
    C: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5]]],
    D: [[[0, 0], [0, 6], [2.5, 6], [4, 4.5], [4, 1.5], [2.5, 0], [0, 0]]],
    E: [[[4, 0], [0, 0], [0, 6], [4, 6]], [[0, 3], [3, 3]]],
    F: [[[4, 0], [0, 0], [0, 6]], [[0, 3], [3, 3]]],
    G: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 3.5], [2.5, 3.5]]],
    H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]],
    I: [[[1, 0], [3, 0]], [[2, 0], [2, 6]], [[1, 6], [3, 6]]],
    J: [[[4, 0], [4, 5], [3, 6], [1, 6], [0, 5]]],
    K: [[[0, 0], [0, 6]], [[4, 0], [0, 3.5]], [[1.3, 2.6], [4, 6]]],
    L: [[[0, 0], [0, 6], [4, 6]]],
    M: [[[0, 6], [0, 0], [2, 3], [4, 0], [4, 6]]],
    N: [[[0, 6], [0, 0], [4, 6], [4, 0]]],
    O: [O_GLYPH],
    P: [P_GLYPH],
    Q: [O_GLYPH, [[2.5, 4.5], [4, 6]]],
    R: [P_GLYPH, [[2, 3], [4, 6]]],
    S: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 2], [1, 3], [3, 3], [4, 4], [4, 5], [3, 6], [1, 6], [0, 5]]],
    T: [[[0, 0], [4, 0]], [[2, 0], [2, 6]]],
    U: [[[0, 0], [0, 5], [1, 6], [3, 6], [4, 5], [4, 0]]],
    V: [[[0, 0], [2, 6], [4, 0]]],
    W: [[[0, 0], [1, 6], [2, 3], [3, 6], [4, 0]]],
    X: [[[0, 0], [4, 6]], [[4, 0], [0, 6]]],
    Y: [[[0, 0], [2, 3], [4, 0]], [[2, 3], [2, 6]]],
    Z: [[[0, 0], [4, 0], [0, 6], [4, 6]]],
    0: [O_GLYPH],
    1: [[[1, 1], [2, 0], [2, 6]], [[1, 6], [3, 6]]],
    2: [[[0, 1], [1, 0], [3, 0], [4, 1], [4, 2], [0, 6], [4, 6]]],
    3: [[[0, 1], [1, 0], [3, 0], [4, 1], [4, 2], [3, 3], [1.5, 3]], [[3, 3], [4, 4], [4, 5], [3, 6], [1, 6], [0, 5]]],
    4: [[[3, 6], [3, 0], [0, 4], [4, 4]]],
    5: [[[4, 0], [0, 0], [0, 3], [3, 3], [4, 4], [4, 5], [3, 6], [0, 6]]],
    6: [[[4, 0.5], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 4], [3, 3], [0, 3]]],
    7: [[[0, 0], [4, 0], [1.5, 6]]],
    8: [[[1, 3], [0, 2], [0, 1], [1, 0], [3, 0], [4, 1], [4, 2], [3, 3], [1, 3], [0, 4], [0, 5], [1, 6], [3, 6], [4, 5], [4, 4], [3, 3]]],
    9: [[[4, 3], [1, 3], [0, 2], [0, 1], [1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6]]],
    '-': [[[1, 3], [3, 3]]],
    '!': [[[2, 0], [2, 4.2]], [[2, 6], [2, 6]]],
    '.': [[[2, 6], [2, 6]]],
    '♥': [[[2, 6], [0, 3], [0, 1], [1, 0], [2, 1], [3, 0], [4, 1], [4, 3], [2, 6]]],
    ' ': []
  };

  // --- DOM elements ---
  const canvas = document.getElementById('show');
  const ctx = canvas.getContext('2d', { alpha: false });
  const controlsEl = document.getElementById('controls');
  const welcomeEl = document.getElementById('welcome');
  const welcomeNameInput = document.getElementById('welcome-name');
  const welcomeChooseBtn = document.getElementById('welcome-choose');
  const fileInput = document.getElementById('file-input');
  const btnPhoto = document.getElementById('btn-photo');
  const btnName = document.getElementById('btn-name');
  const btnReplay = document.getElementById('btn-replay');
  const btnSave = document.getElementById('btn-save');
  const btnSound = document.getElementById('btn-sound');
  const iconSoundOn = document.getElementById('icon-sound-on');
  const iconSoundOff = document.getElementById('icon-sound-off');

  // --- App state ---
  let W = 0;
  let H = 0;
  let dpr = 1;
  let horizon = 0;
  let skylineCanvas = null;

  let currentImg = null;
  let currentName = '';
  let drones = [];
  let portraitBox = null; // { left, top, width, height, faceCx, faceBottomY }
  let globeGeom = { cx: 0, cy: 0, radius: 100 };

  let showTime = 0; // 0..27 loop
  let totalElapsed = 0; // monotonic time for blinking
  let lastFrameMs = 0;
  let controlsHideTimer = null;

  const LOOP_DURATION = 27.0;
  const BLINK_PERIOD = 15.5;
  const BLINK_TIMES = [1.2, 5.1, 5.45, 9.6, 13.4];
  const BLINK_DUR = 0.26;

  // --- Fireworks state ---
  const FIREWORK_PALETTES = [
    [0, 30], [45, 55], [120, 160], [190, 210], [280, 320], [330, 350]
  ];
  let rockets = [];
  let sparks = [];
  let flashes = [];
  let clickSparkles = [];
  let clickFlares = [];
  let nextFireworkIn = 0.9;

  // --- Web Audio API firecracker sound ---
  const sound = {
    enabled: false,
    wantEnabled: localStorage.getItem('droneShowSound') === '1',
    ctx: null,
    master: null,
    noiseBuf: null,

    ensureContext() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ac = new AC();
      const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.ratio.value = 6;
      const master = ac.createGain();
      master.gain.value = 0.7;
      comp.connect(master);
      master.connect(ac.destination);

      // 2 s white-noise buffer
      const len = ac.sampleRate * 2;
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

      this.ctx = ac;
      this.master = comp;
      this.noiseBuf = buf;
    },

    setEnabled(on) {
      this.wantEnabled = !!on;
      localStorage.setItem('droneShowSound', on ? '1' : '0');
      if (on) {
        this.ensureContext();
        this.enabled = !!this.ctx;
      } else {
        this.enabled = false;
      }
      iconSoundOn.classList.toggle('hidden', !this.enabled);
      iconSoundOff.classList.toggle('hidden', this.enabled);
    },

    resumeIfWanted() {
      if (this.wantEnabled && !this.enabled) {
        this.setEnabled(true);
      } else if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    },

    pannerForX(x) {
      if (!this.ctx || !this.ctx.createStereoPanner) return this.master;
      const p = this.ctx.createStereoPanner();
      p.pan.value = clamp((x / Math.max(1, W)) * 2 - 1, -0.95, 0.95);
      p.connect(this.master);
      return p;
    },

    playLaunch(x, flightDur) {
      if (!this.enabled || !this.ctx) return;
      const ac = this.ctx;
      const now = ac.currentTime;
      const dest = this.pannerForX(x);

      // 55% get a sine whistle sliding from 700-1000 Hz to 1800-2700 Hz
      if (Math.random() < 0.55) {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = 'sine';
        const f0 = 700 + Math.random() * 300;
        const f1 = 1800 + Math.random() * 900;
        osc.frequency.setValueAtTime(f0, now);
        osc.frequency.exponentialRampToValueAtTime(f1, now + flightDur);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.035, now + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + flightDur);
        osc.connect(g);
        g.connect(dest);
        osc.start(now);
        osc.stop(now + flightDur + 0.02);
      }

      // Band-pass noise hiss 2.5 -> 5 kHz (gain 0.05)
      const src = ac.createBufferSource();
      src.buffer = this.noiseBuf;
      src.loop = true;
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2500, now);
      bp.frequency.exponentialRampToValueAtTime(5000, now + flightDur);
      bp.Q.value = 1.6;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.05, now);
      g.gain.exponentialRampToValueAtTime(0.002, now + flightDur);
      src.connect(bp);
      bp.connect(g);
      g.connect(dest);
      src.start(now);
      src.stop(now + flightDur + 0.02);
    },

    playBurst(x, y, isWillow) {
      if (!this.enabled || !this.ctx) return;
      const ac = this.ctx;
      // Farther = later and quieter
      const distNorm = clamp(1 - y / Math.max(1, horizon), 0, 1);
      const delay = lerp(0.04, 0.22, distNorm);
      const atten = lerp(1.0, 0.55, distNorm);
      const t0 = ac.currentTime + delay;
      const dest = this.pannerForX(x);

      // Sine thump 95 -> 38 Hz over 0.45 s
      const thump = ac.createOscillator();
      const tg = ac.createGain();
      thump.type = 'sine';
      thump.frequency.setValueAtTime(95, t0);
      thump.frequency.exponentialRampToValueAtTime(38, t0 + 0.45);
      tg.gain.setValueAtTime(0.45 * atten, t0);
      tg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.45);
      thump.connect(tg);
      tg.connect(dest);
      thump.start(t0);
      thump.stop(t0 + 0.48);

      // Low-pass noise rumble 1200 -> 160 Hz over 1.2-2 s
      const rumbleDur = 1.2 + Math.random() * 0.8;
      const rSrc = ac.createBufferSource();
      rSrc.buffer = this.noiseBuf;
      rSrc.loop = true;
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1200, t0);
      lp.frequency.exponentialRampToValueAtTime(160, t0 + rumbleDur);
      const rg = ac.createGain();
      rg.gain.setValueAtTime(0.32 * atten, t0);
      rg.gain.exponentialRampToValueAtTime(0.001, t0 + rumbleDur);
      rSrc.connect(lp);
      lp.connect(rg);
      rg.connect(dest);
      rSrc.start(t0);
      rSrc.stop(t0 + rumbleDur + 0.02);

      // 0.12 s high-pass noise crack
      const cSrc = ac.createBufferSource();
      cSrc.buffer = this.noiseBuf;
      const hp = ac.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 1800;
      const cg = ac.createGain();
      cg.gain.setValueAtTime(0.35 * atten, t0);
      cg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);
      cSrc.connect(hp);
      hp.connect(cg);
      cg.connect(dest);
      cSrc.start(t0);
      cSrc.stop(t0 + 0.14);

      // Willows (and 35% of others) crackle
      if (isWillow || Math.random() < 0.35) {
        const count = 26 + Math.floor(Math.random() * 31);
        const startOffset = isWillow ? 1.4 : 0.8;
        for (let i = 0; i < count; i++) {
          const popT = t0 + startOffset + Math.random() * 1.1;
          const popDur = 0.012 + Math.random() * 0.02;
          const pSrc = ac.createBufferSource();
          pSrc.buffer = this.noiseBuf;
          const pHp = ac.createBiquadFilter();
          pHp.type = 'highpass';
          pHp.frequency.value = 2600 + Math.random() * 2200;
          const pg = ac.createGain();
          pg.gain.setValueAtTime((0.12 + Math.random() * 0.1) * atten, popT);
          pg.gain.exponentialRampToValueAtTime(0.001, popT + popDur);
          pSrc.connect(pHp);
          pHp.connect(pg);
          pg.connect(dest);
          pSrc.start(popT, Math.random() * 1.5, popDur + 0.01);
        }
      }
    }
  };

  // --- 1. THE SCENE: Skyline pre-rendering ---
  function buildSkyline() {
    horizon = H * 0.965;
    skylineCanvas = document.createElement('canvas');
    skylineCanvas.width = Math.max(1, Math.round(W * dpr));
    skylineCanvas.height = Math.max(1, Math.round(H * dpr));
    const sctx = skylineCanvas.getContext('2d');
    sctx.scale(dpr, dpr);

    // Faint city glow behind buildings from 80% H to horizon
    const glow = sctx.createLinearGradient(0, H * 0.8, 0, horizon);
    glow.addColorStop(0, 'rgba(70,35,90,0)');
    glow.addColorStop(1, 'rgba(90,45,80,0.45)');
    sctx.fillStyle = glow;
    sctx.fillRect(0, H * 0.8, W, horizon - H * 0.8);

    const rand = mulberry32(4217);
    const widthScale = clamp(W / 1100, 0.45, 1);
    const heightScale = W > H ? 0.1 : 0.07;

    let x = 0;
    while (x < W) {
      const bw = (18 + rand() * 55) * widthScale;
      const r = rand();
      const bh = H * (0.03 + r * r * heightScale);
      const bx = x;
      const by = horizon - bh;

      sctx.fillStyle = '#030306';
      sctx.fillRect(bx, by, bw + 0.6, bh + 1);

      // 12% get a 2px antenna of height 2.5% H
      if (rand() < 0.12) {
        const antH = H * 0.025;
        sctx.fillRect(bx + bw * 0.5 - 1, by - antH, 2, antH + 1);
      }

      // Windows on a 6x7 px grid, 6% lit as 2x2 px dots
      for (let wy = by + 5; wy < horizon - 4; wy += 7) {
        for (let wx = bx + 4; wx < bx + bw - 4; wx += 6) {
          if (rand() < 0.06) {
            const gCol = Math.round(190 + rand() * 50);
            const alpha = (0.25 + rand() * 0.35).toFixed(2);
            sctx.fillStyle = `rgba(255,${gCol},120,${alpha})`;
            sctx.fillRect(wx, wy, 2, 2);
          }
        }
      }
      x += bw;
    }

    // Solid black below the base
    sctx.fillStyle = '#000';
    sctx.fillRect(0, horizon, W, H - horizon + 2);
  }

  // --- 2. PHOTO PROCESSING ---
  function sampleImageData(img, srcRect, targetWidth) {
    const sw = srcRect ? srcRect.w : img.naturalWidth || img.width;
    const sh = srcRect ? srcRect.h : img.naturalHeight || img.height;
    const sx = srcRect ? srcRect.x : 0;
    const sy = srcRect ? srcRect.y : 0;

    const aw = targetWidth;
    const ah = Math.max(1, Math.round((targetWidth * sh) / Math.max(1, sw)));
    const off = document.createElement('canvas');
    off.width = aw;
    off.height = ah;
    const octx = off.getContext('2d');
    octx.drawImage(img, sx, sy, sw, sh, 0, 0, aw, ah);
    const data = octx.getImageData(0, 0, aw, ah).data;
    return { aw, ah, data };
  }

  function kmeansClusters(samples, k = 4, iters = 10) {
    const n = samples.length / 3;
    if (n === 0) return [];
    const centers = [];
    for (let i = 0; i < k; i++) {
      const idx = Math.min(n - 1, Math.floor(((i + 0.5) / k) * n)) * 3;
      centers.push([samples[idx], samples[idx + 1], samples[idx + 2]]);
    }
    const counts = new Int32Array(k);
    const sums = new Float64Array(k * 3);

    for (let it = 0; it < iters; it++) {
      counts.fill(0);
      sums.fill(0);
      for (let i = 0; i < n; i++) {
        const r = samples[i * 3];
        const g = samples[i * 3 + 1];
        const b = samples[i * 3 + 2];
        let best = 0;
        let bestD = Infinity;
        for (let c = 0; c < k; c++) {
          const dr = r - centers[c][0];
          const dg = g - centers[c][1];
          const db = b - centers[c][2];
          const d = dr * dr + dg * dg + db * db;
          if (d < bestD) {
            bestD = d;
            best = c;
          }
        }
        counts[best]++;
        sums[best * 3] += r;
        sums[best * 3 + 1] += g;
        sums[best * 3 + 2] += b;
      }
      for (let c = 0; c < k; c++) {
        if (counts[c] > 0) {
          centers[c][0] = sums[c * 3] / counts[c];
          centers[c][1] = sums[c * 3 + 1] / counts[c];
          centers[c][2] = sums[c * 3 + 2] / counts[c];
        }
      }
    }

    const minCount = n * 0.1;
    const kept = [];
    let fallbackIdx = 0;
    for (let c = 0; c < k; c++) {
      if (counts[c] > counts[fallbackIdx]) fallbackIdx = c;
      if (counts[c] >= minCount) kept.push(centers[c]);
    }
    return kept.length ? kept : [centers[fallbackIdx]];
  }

  function removeBackground(data, aw, ah, oval) {
    const N = aw * ah;
    // Collect border samples: top 3 rows and outer 3 columns of upper 62%
    const maxColY = Math.floor(ah * 0.62);
    const sampleArr = [];
    for (let y = 0; y < ah; y++) {
      for (let x = 0; x < aw; x++) {
        const inTop = y < 3;
        const inSide = y < maxColY && (x < 3 || x >= aw - 3);
        if (!inTop && !inSide) continue;
        const p = (y * aw + x) * 4;
        if (data[p + 3] < 128) continue;
        sampleArr.push(data[p], data[p + 1], data[p + 2]);
      }
    }

    const clusters = kmeansClusters(sampleArr, 4, 10);
    const bgDist = new Float32Array(N);
    let tol = 24;

    if (clusters.length > 0) {
      for (let i = 0; i < N; i++) {
        const p = i * 4;
        if (data[p + 3] < 128) {
          bgDist[i] = 0;
          continue;
        }
        const r = data[p], g = data[p + 1], b = data[p + 2];
        let best = Infinity;
        for (let c = 0; c < clusters.length; c++) {
          const dr = r - clusters[c][0];
          const dg = g - clusters[c][1];
          const db = b - clusters[c][2];
          const d = Math.sqrt(dr * dr + dg * dg + db * db);
          if (d < best) best = d;
        }
        bgDist[i] = best;
      }

      const sampleDists = [];
      for (let y = 0; y < ah; y++) {
        for (let x = 0; x < aw; x++) {
          const inTop = y < 3;
          const inSide = y < maxColY && (x < 3 || x >= aw - 3);
          if (!inTop && !inSide) continue;
          const idx = y * aw + x;
          if (data[idx * 4 + 3] >= 128) sampleDists.push(bgDist[idx]);
        }
      }
      const spread = percentile(sampleDists, 0.85);
      tol = clamp(spread * 1.6 + 16, 24, 72);
    } else {
      bgDist.fill(999);
    }

    // Flood-fill from all 4 borders, never entering protected oval
    const isBg = new Uint8Array(N);
    const queue = new Int32Array(N);
    let qh = 0, qt = 0;

    const inProtected = (x, y) => {
      const dx = (x - oval.cx) / oval.rx;
      const dy = (y - oval.cy) / oval.ry;
      return dx * dx + dy * dy <= 1;
    };

    const trySeed = (x, y) => {
      const idx = y * aw + x;
      if (isBg[idx] || inProtected(x, y)) return;
      if (data[idx * 4 + 3] < 128 || bgDist[idx] < tol) {
        isBg[idx] = 1;
        queue[qt++] = idx;
      }
    };

    for (let x = 0; x < aw; x++) {
      trySeed(x, 0);
      trySeed(x, ah - 1);
    }
    for (let y = 0; y < ah; y++) {
      trySeed(0, y);
      trySeed(aw - 1, y);
    }

    while (qh < qt) {
      const idx = queue[qh++];
      const x = idx % aw;
      const y = (idx - x) / aw;
      if (x > 0) trySeed(x - 1, y);
      if (x < aw - 1) trySeed(x + 1, y);
      if (y > 0) trySeed(x, y - 1);
      if (y < ah - 1) trySeed(x, y + 1);
    }

    // Keep only largest connected piece of subject
    const compId = new Int32Array(N);
    let bestComp = 0;
    let bestSize = 0;
    let nextComp = 1;

    for (let i = 0; i < N; i++) {
      if (isBg[i] || compId[i] !== 0) continue;
      const cid = nextComp++;
      let size = 0;
      qh = 0;
      qt = 0;
      compId[i] = cid;
      queue[qt++] = i;
      while (qh < qt) {
        const cur = queue[qh++];
        size++;
        const x = cur % aw;
        const y = (cur - x) / aw;
        if (x > 0 && !isBg[cur - 1] && compId[cur - 1] === 0) {
          compId[cur - 1] = cid;
          queue[qt++] = cur - 1;
        }
        if (x < aw - 1 && !isBg[cur + 1] && compId[cur + 1] === 0) {
          compId[cur + 1] = cid;
          queue[qt++] = cur + 1;
        }
        if (y > 0 && !isBg[cur - aw] && compId[cur - aw] === 0) {
          compId[cur - aw] = cid;
          queue[qt++] = cur - aw;
        }
        if (y < ah - 1 && !isBg[cur + aw] && compId[cur + aw] === 0) {
          compId[cur + aw] = cid;
          queue[qt++] = cur + aw;
        }
      }
      if (size > bestSize) {
        bestSize = size;
        bestComp = cid;
      }
    }

    const subject = new Uint8Array(N);
    for (let i = 0; i < N; i++) {
      if (compId[i] === bestComp && bestComp !== 0) subject[i] = 1;
    }

    return { subject, ratio: bestSize / N };
  }

  function findFace(data, aw, ah, subject) {
    const N = aw * ah;
    let subjCount = 0;
    let chromaSum = 0;
    let subjMinY = ah;
    let subjMaxY = 0;

    for (let y = 0; y < ah; y++) {
      for (let x = 0; x < aw; x++) {
        const i = y * aw + x;
        if (!subject[i]) continue;
        subjCount++;
        if (y < subjMinY) subjMinY = y;
        if (y > subjMaxY) subjMaxY = y;
        const p = i * 4;
        const r = data[p], g = data[p + 1], b = data[p + 2];
        chromaSum += Math.max(r, g, b) - Math.min(r, g, b);
      }
    }

    const isBW = subjCount === 0 || chromaSum / subjCount < 16;
    const candidate = new Uint8Array(N);
    let usedColorSkin = false;

    if (!isBW) {
      const skinLums = [];
      const skinFlags = new Uint8Array(N);
      for (let i = 0; i < N; i++) {
        if (!subject[i]) continue;
        const p = i * 4;
        const r = data[p], g = data[p + 1], b = data[p + 2];
        const Y = 0.299 * r + 0.587 * g + 0.114 * b;
        const Cb = 128 - 0.1687 * r - 0.3313 * g + 0.5 * b;
        const Cr = 128 + 0.5 * r - 0.4187 * g - 0.0813 * b;
        if (Y > 30 && Cr > 136 && Cr < 178 && Cb > 80 && Cb < 132 && r > b) {
          skinFlags[i] = 1;
          skinLums.push(Y);
        }
      }
      if (skinLums.length >= 30) {
        usedColorSkin = true;
        const cut = 0.55 * percentile(skinLums, 0.9);
        for (let i = 0; i < N; i++) {
          if (!skinFlags[i]) continue;
          const p = i * 4;
          const Y = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
          if (Y > cut) candidate[i] = 1;
        }
      }
    }

    if (!usedColorSkin) {
      // Black-and-white (or no skin detected): pixels brighter than 62nd percentile in upper 70% of subject
      const upperLimitY = subjMinY + 0.7 * (subjMaxY - subjMinY + 1);
      const lums = [];
      for (let y = 0; y < upperLimitY; y++) {
        for (let x = 0; x < aw; x++) {
          const i = y * aw + x;
          if (!subject[i]) continue;
          const p = i * 4;
          lums.push(0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]);
        }
      }
      const cut = percentile(lums, 0.62);
      for (let y = 0; y < upperLimitY; y++) {
        for (let x = 0; x < aw; x++) {
          const i = y * aw + x;
          if (!subject[i]) continue;
          const p = i * 4;
          const Y = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
          if (Y > cut) candidate[i] = 1;
        }
      }
    }

    // Connected blobs
    const minBlobSize = Math.max(30, 0.0004 * N);
    const visited = new Uint8Array(N);
    const queue = new Int32Array(N);
    let bestScore = -1;
    let bestBlob = null;

    for (let i = 0; i < N; i++) {
      if (!candidate[i] || visited[i]) continue;
      let qh = 0, qt = 0;
      visited[i] = 1;
      queue[qt++] = i;
      let minX = aw, maxX = 0, minY = ah, maxY = 0;
      let sumX = 0, sumY = 0;

      while (qh < qt) {
        const cur = queue[qh++];
        const x = cur % aw;
        const y = (cur - x) / aw;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        sumX += x;
        sumY += y;

        if (x > 0 && candidate[cur - 1] && !visited[cur - 1]) {
          visited[cur - 1] = 1;
          queue[qt++] = cur - 1;
        }
        if (x < aw - 1 && candidate[cur + 1] && !visited[cur + 1]) {
          visited[cur + 1] = 1;
          queue[qt++] = cur + 1;
        }
        if (y > 0 && candidate[cur - aw] && !visited[cur - aw]) {
          visited[cur - aw] = 1;
          queue[qt++] = cur - aw;
        }
        if (y < ah - 1 && candidate[cur + aw] && !visited[cur + aw]) {
          visited[cur + aw] = 1;
          queue[qt++] = cur + aw;
        }
      }

      const area = qt;
      if (area < minBlobSize) continue;

      const bw = maxX - minX + 1;
      const bh = maxY - minY + 1;
      const aspect = bh / bw;
      const fill = area / (bw * bh);
      const aspectScore = aspect >= 0.7 && aspect <= 3 ? 1 : 0.35;
      const fillScore = fill > 0.4 ? 1 : fill > 0.25 ? 0.6 : 0.3;
      const touchesEdge = minX === 0 || maxX === aw - 1 || minY === 0 || maxY === ah - 1;
      const edgeFactor = touchesEdge ? 0.12 : 1;
      const sizeFactor = area > 0.25 * N ? 0.1 : 1;
      const cx = sumX / area;
      const cy = sumY / area;
      const centrality = clamp(1 - Math.abs(cx - aw * 0.5) / (aw * 0.5) * 0.65, 0.25, 1);
      const topCloseness = clamp(1 - ((cy - subjMinY) / Math.max(1, subjMaxY - subjMinY)) * 0.6, 0.3, 1);

      const score = Math.sqrt(area) * aspectScore * fillScore * edgeFactor * sizeFactor * centrality * topCloseness;
      if (score > bestScore) {
        bestScore = score;
        bestBlob = {
          pixels: queue.slice(0, qt),
          minY,
          maxY
        };
      }
    }

    if (!bestBlob) {
      const fw = aw * 0.3;
      const fh = fw * 1.32;
      const fx = (aw - fw) * 0.5;
      const fy = ah * 0.16;
      return {
        x: fx,
        y: fy,
        w: fw,
        h: fh,
        oval: {
          cx: fx + fw * 0.5,
          cy: fy + fh * 0.5,
          rx: fw * 0.5 * 1.06,
          ry: fh * 0.5 * 1.06
        }
      };
    }

    // Size the face from its TOP 45% of rows
    const topCutoff = bestBlob.minY + Math.max(1, (bestBlob.maxY - bestBlob.minY + 1) * 0.45);
    const rowMinX = new Map();
    const rowMaxX = new Map();
    let topSumX = 0;
    let topCount = 0;

    for (let k = 0; k < bestBlob.pixels.length; k++) {
      const idx = bestBlob.pixels[k];
      const x = idx % aw;
      const y = (idx - x) / aw;
      if (y > topCutoff) continue;
      topSumX += x;
      topCount++;
      rowMinX.set(y, Math.min(rowMinX.get(y) ?? aw, x));
      rowMaxX.set(y, Math.max(rowMaxX.get(y) ?? 0, x));
    }

    const widths = [];
    rowMinX.forEach((mn, y) => {
      widths.push(rowMaxX.get(y) - mn + 1);
    });
    const faceW = Math.max(12, percentile(widths, 0.7));
    const faceH = 1.32 * faceW;
    const faceCx = topCount > 0 ? topSumX / topCount : aw * 0.5;
    const faceY = Math.max(0, bestBlob.minY - 0.08 * faceW);
    const faceX = faceCx - faceW * 0.5;

    return {
      x: faceX,
      y: faceY,
      w: faceW,
      h: faceH,
      oval: {
        cx: faceCx,
        cy: faceY + faceH * 0.5,
        rx: faceW * 0.5 * 1.06,
        ry: faceH * 0.5 * 1.06
      }
    };
  }

  function processPhoto(img) {
    const origW = img.naturalWidth || img.width;
    const origH = img.naturalHeight || img.height;

    const runPass = (srcRect) => {
      const { aw, ah, data } = sampleImageData(img, srcRect, 360);
      const firstOval = { cx: aw * 0.5, cy: ah * 0.42, rx: aw * 0.13, ry: ah * 0.18 };
      let bgRes = removeBackground(data, aw, ah, firstOval);
      if (bgRes.ratio < 0.05) {
        // If first pass stripped almost everything, find face on full opaque region
        const fullSubj = new Uint8Array(aw * ah);
        for (let i = 0; i < aw * ah; i++) {
          if (data[i * 4 + 3] >= 128) fullSubj[i] = 1;
        }
        bgRes = { subject: fullSubj, ratio: 1 };
      }
      const face = findFace(data, aw, ah, bgRes.subject);
      const finalOval = {
        cx: face.oval.cx,
        cy: face.oval.cy,
        rx: face.oval.rx * 1.2,
        ry: face.oval.ry * 1.2
      };
      bgRes = removeBackground(data, aw, ah, finalOval);
      return { aw, ah, data, face, bgRes, srcRect };
    };

    let pass = runPass(null);

    // (c) Small person: crop original photo to 3.6 face-widths x 3.3 face-heights
    if (pass.face.h < 0.24 * pass.ah && pass.face.w < 0.26 * pass.aw) {
      const sx = origW / pass.aw;
      const sy = origH / pass.ah;
      const cropW = Math.min(origW, pass.face.w * 3.6 * sx);
      const cropH = Math.min(origH, pass.face.h * 3.3 * sy);
      const cropX = clamp(pass.face.oval.cx * sx - cropW * 0.5, 0, origW - cropW);
      const cropY = clamp((pass.face.y - 0.75 * pass.face.h) * sy, 0, origH - cropH);
      pass = runPass({ x: cropX, y: cropY, w: cropW, h: cropH });
    }

    const { aw, ah, data, face, bgRes } = pass;
    const N = aw * ah;
    let subject = bgRes.subject;

    // If < 5% or > 92% remains, use a soft head-and-shoulders oval around the face
    if (bgRes.ratio < 0.05 || bgRes.ratio > 0.92) {
      subject = new Uint8Array(N);
      const hsCx = face.oval.cx;
      const hsCy = face.oval.cy + face.h * 0.55;
      const hsRx = Math.max(aw * 0.26, face.w * 1.55);
      const hsRy = Math.max(ah * 0.34, face.h * 1.65);
      for (let y = 0; y < ah; y++) {
        for (let x = 0; x < aw; x++) {
          const i = y * aw + x;
          if (data[i * 4 + 3] < 128) continue;
          const dx = (x - hsCx) / hsRx;
          const dy = (y - hsCy) / hsRy;
          if (dx * dx + dy * dy <= 1) subject[i] = 1;
        }
      }
    }

    // (d) Exposure: inside subject, 2nd percentile -> 0, 98.5th -> 1, gamma so face 60th -> 0.66
    const subjLums = [];
    const lum = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const p = i * 4;
      const L = (0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]) / 255;
      lum[i] = L;
      if (subject[i]) subjLums.push(L);
    }
    const p2 = percentile(subjLums, 0.02);
    const p985 = percentile(subjLums, 0.985);
    const span = Math.max(0.01, p985 - p2);

    const faceStretched = [];
    for (let y = 0; y < ah; y++) {
      for (let x = 0; x < aw; x++) {
        const i = y * aw + x;
        if (!subject[i]) continue;
        const dx = (x - face.oval.cx) / face.oval.rx;
        const dy = (y - face.oval.cy) / face.oval.ry;
        if (dx * dx + dy * dy <= 1) {
          faceStretched.push(clamp((lum[i] - p2) / span, 0, 1));
        }
      }
    }
    const faceP60 = clamp(percentile(faceStretched, 0.6), 0.05, 0.95);
    const gamma = clamp(Math.log(0.66) / Math.log(faceP60), 0.35, 2.5);

    const expRGB = new Float32Array(N * 3);
    const expL = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const oldL = lum[i];
      const stretched = clamp((oldL - p2) / span, 0, 1);
      const newL = Math.pow(stretched, gamma);
      expL[i] = newL;
      const p = i * 4;
      const q = i * 3;
      if (oldL < 0.002) {
        const v = newL * 255;
        expRGB[q] = v;
        expRGB[q + 1] = v;
        expRGB[q + 2] = v;
      } else {
        const s = newL / oldL;
        expRGB[q] = Math.min(255, data[p] * s);
        expRGB[q + 1] = Math.min(255, data[p + 1] * s);
        expRGB[q + 2] = Math.min(255, data[p + 2] * s);
      }
    }

    // (e) Skin map: average colour in centre half of face oval
    let fR = 0, fG = 0, fB = 0, fL = 0, fCnt = 0;
    for (let y = 0; y < ah; y++) {
      for (let x = 0; x < aw; x++) {
        const i = y * aw + x;
        if (!subject[i]) continue;
        const dx = (x - face.oval.cx) / (face.oval.rx * 0.5);
        const dy = (y - face.oval.cy) / (face.oval.ry * 0.5);
        if (dx * dx + dy * dy <= 1) {
          fR += expRGB[i * 3];
          fG += expRGB[i * 3 + 1];
          fB += expRGB[i * 3 + 2];
          fL += expL[i];
          fCnt++;
        }
      }
    }
    if (fCnt > 0) {
      fR /= fCnt;
      fG /= fCnt;
      fB /= fCnt;
      fL /= fCnt;
    } else {
      fR = 180; fG = 140; fB = 120; fL = 0.6;
    }
    const FACE_L = Math.max(0.3, fL);

    const isSkin = new Uint8Array(N);
    const inFaceOval = new Uint8Array(N);
    const bust = new Uint8Array(N);
    let skinArea = 0;

    // (f) Bust shape & skin map
    for (let y = 0; y < ah; y++) {
      for (let x = 0; x < aw; x++) {
        const i = y * aw + x;
        if (!subject[i]) continue;
        const bdx = (x - face.oval.cx) / (aw * 0.5);
        if (y >= ah * 0.985 - ah * 0.06 * bdx * bdx) continue;
        bust[i] = 1;

        const fdx = (x - face.oval.cx) / face.oval.rx;
        const fdy = (y - face.oval.cy) / face.oval.ry;
        const inOval = fdx * fdx + fdy * fdy <= 1;
        if (inOval) inFaceOval[i] = 1;

        const dr = expRGB[i * 3] - fR;
        const dg = expRGB[i * 3 + 1] - fG;
        const db = expRGB[i * 3 + 2] - fB;
        const dist = Math.sqrt(dr * dr + dg * dg + db * db);
        if (dist < 62 && expL[i] > 0.6 * fL) isSkin[i] = 1;

        if (inOval || isSkin[i]) skinArea++;
      }
    }

    // Integral image of expL for 17x17 local average
    const iw = aw + 1;
    const integral = new Float64Array(iw * (ah + 1));
    for (let y = 0; y < ah; y++) {
      let rowSum = 0;
      for (let x = 0; x < aw; x++) {
        rowSum += expL[y * aw + x];
        integral[(y + 1) * iw + (x + 1)] = integral[y * iw + (x + 1)] + rowSum;
      }
    }
    const localAvg17 = (cx, cy) => {
      const x0 = Math.max(0, cx - 8);
      const y0 = Math.max(0, cy - 8);
      const x1 = Math.min(aw - 1, cx + 8);
      const y1 = Math.min(ah - 1, cy + 8);
      const area = (x1 - x0 + 1) * (y1 - y0 + 1);
      const sum =
        integral[(y1 + 1) * iw + (x1 + 1)] -
        integral[y0 * iw + (x1 + 1)] -
        integral[(y1 + 1) * iw + x0] +
        integral[y0 * iw + x0];
      return sum / area;
    };

    return {
      aw, ah, face, subject, bust, inFaceOval, isSkin,
      expRGB, expL, FACE_L, faceAvgColor: [fR, fG, fB], skinArea, localAvg17
    };
  }

  // --- 3 & 4. LAYOUT & DRONE PLACEMENT ---
  function colorFromPatch(r, g, b, L, isLine) {
    let cr = r * 1.35 + 30;
    let cg = g * 1.35 + 20;
    let cb = b * 1.35 + 25;
    const mean = (cr + cg + cb) / 3;
    cr = Math.max(0, mean + (cr - mean) * 1.45);
    cg = Math.max(0, mean + (cg - mean) * 1.45);
    cb = Math.max(0, mean + (cb - mean) * 1.45);
    const mx = Math.max(1, cr, cg, cb);
    cr = (cr / mx) * 255;
    cg = (cg / mx) * 255;
    cb = (cb / mx) * 255;

    if (isLine) {
      return [
        Math.min(255, Math.round(cr * 0.62 + 255 * 0.3)),
        Math.min(255, Math.round(cg * 0.62 + 255 * 0.3)),
        Math.min(255, Math.round(cb * 0.62 + 255 * 0.3))
      ];
    }
    const v = Math.min(1, 0.5 + 0.7 * Math.pow(L, 0.9));
    return [
      Math.min(255, Math.round(cr * v)),
      Math.min(255, Math.round(cg * v)),
      Math.min(255, Math.round(cb * v))
    ];
  }

  function rgbToHueSat(r, g, b) {
    const rn = r / 255, gn = g / 255, bn = b / 255;
    const mx = Math.max(rn, gn, bn);
    const mn = Math.min(rn, gn, bn);
    const d = mx - mn;
    const sat = mx === 0 ? 0 : d / mx;
    let hue = 0;
    if (d > 0) {
      if (mx === rn) hue = ((gn - bn) / d) % 6;
      else if (mx === gn) hue = (bn - rn) / d + 2;
      else hue = (rn - gn) / d + 4;
      hue *= 60;
      if (hue < 0) hue += 360;
    }
    return { hue, sat };
  }

  function buildNameDrones(nameStr, centerX, topY, textH) {
    const clean = nameStr.trim().toUpperCase().slice(0, 24);
    if (!clean || textH <= 0) return [];

    let unit = textH / 6;
    const stepX = 5.6; // 4 width + 1.6 gap
    const totalUnits = clean.length * 4 + Math.max(0, clean.length - 1) * 1.6;
    const maxW = W * 0.82;
    if (totalUnits * unit > maxW) {
      unit = maxW / totalUnits;
    }

    const startX = centerX - (totalUnits * unit) * 0.5;
    const stepUnits = 0.78;
    const minDist = 0.7 * stepUnits * unit;
    const minDistSq = minDist * minDist;
    const pts = [];

    const addPt = (px, py) => {
      for (let i = 0; i < pts.length; i++) {
        const dx = pts[i].tx - px;
        const dy = pts[i].ty - py;
        if (dx * dx + dy * dy < minDistSq) return;
      }
      pts.push({
        tx: px,
        ty: py,
        color: [255, 196, 140],
        alpha: 1,
        isPortrait: false,
        isHair: false,
        isEye: false,
        hiddenEye: false
      });
    };

    for (let ci = 0; ci < clean.length; ci++) {
      const ch = clean[ci];
      const strokes = FONT[ch];
      if (!strokes) continue;
      const ox = startX + ci * stepX * unit;
      for (let s = 0; s < strokes.length; s++) {
        const poly = strokes[s];
        if (poly.length === 1) {
          addPt(ox + poly[0][0] * unit, topY + poly[0][1] * unit);
          continue;
        }
        for (let k = 0; k < poly.length - 1; k++) {
          const [x0, y0] = poly[k];
          const [x1, y1] = poly[k + 1];
          const segLen = Math.hypot(x1 - x0, y1 - y0);
          const steps = Math.max(1, Math.round(segLen / stepUnits));
          for (let st = 0; st <= steps; st++) {
            const t = st / steps;
            addPt(ox + lerp(x0, x1, t) * unit, topY + lerp(y0, y1, t) * unit);
          }
        }
      }
    }
    return pts;
  }

  function buildShow(processed, nameStr) {
    if (!processed) {
      drones = [];
      portraitBox = null;
      return;
    }

    const { aw, ah, face, subject, bust, inFaceOval, isSkin, expRGB, expL, FACE_L, faceAvgColor, skinArea, localAvg17 } = processed;
    const cleanName = (nameStr || '').trim().toUpperCase().slice(0, 24);
    const textH = cleanName ? Math.min(H * 0.06, W * 0.1) : 0;
    const gap = cleanName ? H * 0.02 : 0;
    const room = horizon - H * (W > H ? 0.14 : 0.11);
    const scale = Math.min((W * 0.9) / aw, (room - textH - gap) / ah);
    const portraitW = aw * scale;
    const portraitH = ah * scale;
    const spare = room - portraitH - gap - textH;
    const top = Math.max(H * 0.025, W > H ? spare - H * 0.04 : spare * 0.45);
    const left = (W - portraitW) * 0.5;

    portraitBox = {
      left,
      top,
      width: portraitW,
      height: portraitH,
      faceCx: left + face.oval.cx * scale,
      faceBottomY: top + (face.y + face.h) * scale,
      faceTopY: top + face.y * scale
    };

    const sp = Math.max(5, Math.sqrt((skinArea * scale * scale) / (2400 * 0.62 * clamp(portraitW / 900, 0.6, 1))));
    const rad = Math.max(1, Math.round((sp / scale) * 0.4));
    const dotR = Math.max(1.4, sp * 0.2);

    // Spatial hash for fast min-distance checks
    const cellSize = sp;
    const grid = new Map();
    const placed = [];

    const hashKey = (gx, gy) => (gx << 16) ^ gy;
    const canPlace = (sx, sy, minDist) => {
      const gx = Math.floor(sx / cellSize);
      const gy = Math.floor(sy / cellSize);
      const md2 = minDist * minDist;
      const range = Math.ceil(minDist / cellSize);
      for (let dy = -range; dy <= range; dy++) {
        for (let dx = -range; dx <= range; dx++) {
          const bucket = grid.get(hashKey(gx + dx, gy + dy));
          if (!bucket) continue;
          for (let k = 0; k < bucket.length; k++) {
            const p = placed[bucket[k]];
            const ex = p.tx - sx;
            const ey = p.ty - sy;
            if (ex * ex + ey * ey < md2) return false;
          }
        }
      }
      return true;
    };

    const addDrone = (drone) => {
      const idx = placed.length;
      placed.push(drone);
      if (!drone.hiddenEye) {
        const gx = Math.floor(drone.tx / cellSize);
        const gy = Math.floor(drone.ty / cellSize);
        const key = hashKey(gx, gy);
        let bucket = grid.get(key);
        if (!bucket) {
          bucket = [];
          grid.set(key, bucket);
        }
        bucket.push(idx);
      }
    };

    const samplePatch = (px, py) => {
      let sr = 0, sg = 0, sb = 0, sL = 0, cnt = 0;
      let darkCnt = 0, whiteCnt = 0, skinCnt = 0;
      const x0 = Math.max(0, px - rad), x1 = Math.min(aw - 1, px + rad);
      const y0 = Math.max(0, py - rad), y1 = Math.min(ah - 1, py + rad);
      const r2 = rad * rad;
      for (let yy = y0; yy <= y1; yy++) {
        for (let xx = x0; xx <= x1; xx++) {
          if ((xx - px) * (xx - px) + (yy - py) * (yy - py) > r2) continue;
          const idx = yy * aw + xx;
          if (!bust[idx]) continue;
          sr += expRGB[idx * 3];
          sg += expRGB[idx * 3 + 1];
          sb += expRGB[idx * 3 + 2];
          const L = expL[idx];
          sL += L;
          if (L < FACE_L * 0.38) darkCnt++;
          if (L > FACE_L * 0.78) whiteCnt++;
          if (isSkin[idx]) skinCnt++;
          cnt++;
        }
      }
      if (cnt === 0) return null;
      return {
        r: sr / cnt,
        g: sg / cnt,
        b: sb / cnt,
        L: sL / cnt,
        darkFrac: darkCnt / cnt,
        hasDarkAndWhite: darkCnt > 0 && whiteCnt > 0,
        skinFrac: skinCnt / cnt
      };
    };

    const portraitAlphaAtY = (py) => 0.12 + 0.88 * smoothstep((ah * 0.985 - py) / (ah * 0.2));
    const skinDroneColor = colorFromPatch(faceAvgColor[0], faceAvgColor[1], faceAvgColor[2], FACE_L, false);

    // 1) Silhouette: real edge of subject against background (not bottom bust curve)
    for (let y = 1; y < ah - 1; y++) {
      for (let x = 1; x < aw - 1; x++) {
        const idx = y * aw + x;
        if (!bust[idx]) continue;
        const bdx = (x - face.oval.cx) / (aw * 0.5);
        const bustBottom = ah * 0.985 - ah * 0.06 * bdx * bdx;
        if (y >= bustBottom - 2) continue;

        const isEdge = !subject[idx - 1] || !subject[idx + 1] || !subject[idx - aw] || !subject[idx + aw];
        if (!isEdge) continue;

        const sx = left + x * scale;
        const sy = top + y * scale;
        if (!canPlace(sx, sy, 0.92 * sp)) continue;

        // Sample 2.2*rad inside the edge
        let nx = 0, ny = 0;
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            const xx = clamp(x + ox, 0, aw - 1);
            const yy = clamp(y + oy, 0, ah - 1);
            if (subject[yy * aw + xx]) {
              nx += ox;
              ny += oy;
            }
          }
        }
        const nLen = Math.hypot(nx, ny) || 1;
        const inX = clamp(Math.round(x + (nx / nLen) * 2.2 * rad), 0, aw - 1);
        const inY = clamp(Math.round(y + (ny / nLen) * 2.2 * rad), 0, ah - 1);
        const patch = samplePatch(inX, inY) || samplePatch(x, y);
        if (!patch) continue;

        const inFace = inFaceOval[idx] === 1;
        const col = colorFromPatch(patch.r, patch.g, patch.b, patch.L, !inFace && !isSkin[idx]);
        addDrone({
          tx: sx,
          ty: sy,
          color: col,
          alpha: portraitAlphaAtY(y),
          isPortrait: true,
          isHair: !inFace && !isSkin[idx] && patch.L < FACE_L * 0.65,
          hairWeight: 0,
          hairSide: x < face.oval.cx ? -1 : 1,
          isEye: false,
          hiddenEye: false,
          skinColor: skinDroneColor
        });
      }
    }

    // 2) Skin FILL: hex grid
    const rowStep = sp * 0.866;
    let rowIdx = 0;
    for (let sy = top; sy <= top + portraitH; sy += rowStep, rowIdx++) {
      const py = Math.round((sy - top) / scale);
      if (py < 0 || py >= ah) continue;
      const xShift = (rowIdx & 1) ? sp * 0.5 : 0;

      for (let sx = left + xShift; sx <= left + portraitW; sx += sp) {
        const px = Math.round((sx - left) / scale);
        if (px < 0 || px >= aw) continue;
        const idx = py * aw + px;
        if (!bust[idx]) continue;

        const patch = samplePatch(px, py);
        if (!patch) continue;

        const inFace = inFaceOval[idx] === 1;
        if (!inFace && patch.skinFrac <= 0.5) continue;

        const inEyeBand = inFace && py >= face.y + face.h * 0.12 && py <= face.y + face.h * 0.5;

        if (inFace) {
          const { hue, sat } = rgbToHueSat(patch.r, patch.g, patch.b);
          const isLips = (hue < 15 || hue > 335) && sat > 0.3;
          const localAvg = localAvg17(px, py);
          const isGap =
            patch.darkFrac > 0.3 ||
            (patch.L < 0.8 * localAvg && !isLips) ||
            patch.L < FACE_L * 0.6;

          if (isGap) {
            if (inEyeBand && patch.hasDarkAndWhite) {
              addDrone({
                tx: sx,
                ty: sy,
                color: skinDroneColor,
                alpha: portraitAlphaAtY(py),
                isPortrait: true,
                isHair: false,
                isEye: true,
                hiddenEye: true,
                skinColor: skinDroneColor
              });
            }
            continue;
          }
        }

        if (!canPlace(sx, sy, 0.62 * sp)) continue;

        addDrone({
          tx: sx,
          ty: sy,
          color: colorFromPatch(patch.r, patch.g, patch.b, patch.L, false),
          alpha: portraitAlphaAtY(py),
          isPortrait: true,
          isHair: false,
          isEye: inEyeBand && patch.hasDarkAndWhite,
          hiddenEye: false,
          skinColor: skinDroneColor
        });
      }
    }

    // 3) Hair and clothes as LINES (never filled): gradient of 3x3 blurred copy
    const N = aw * ah;
    const blur = new Float32Array(N);
    for (let y = 1; y < ah - 1; y++) {
      for (let x = 1; x < aw - 1; x++) {
        let s = 0;
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            s += expL[(y + oy) * aw + (x + ox)];
          }
        }
        blur[y * aw + x] = s / 9;
      }
    }

    const gradCandidates = [];
    const gradValues = [];
    for (let y = 2; y < ah - 2; y++) {
      for (let x = 2; x < aw - 2; x++) {
        const idx = y * aw + x;
        if (!bust[idx] || inFaceOval[idx] || isSkin[idx]) continue;
        const gx = blur[idx + 1] - blur[idx - 1];
        const gy = blur[idx + aw] - blur[idx - aw];
        const mag = Math.hypot(gx, gy);
        gradValues.push(mag);
        gradCandidates.push({ x, y, mag });
      }
    }

    if (gradValues.length > 0) {
      const cut62 = percentile(gradValues, 0.62);
      const strong = gradCandidates.filter((c) => c.mag >= cut62);
      strong.sort((a, b) => b.mag - a.mag);

      for (let i = 0; i < strong.length; i++) {
        const { x, y } = strong[i];
        const sx = left + x * scale;
        const sy = top + y * scale;
        if (!canPlace(sx, sy, 0.98 * sp)) continue;
        const patch = samplePatch(x, y);
        if (!patch) continue;
        const idx = y * aw + x;
        const col = colorFromPatch(patch.r, patch.g, patch.b, patch.L, true);
        addDrone({
          tx: sx,
          ty: sy,
          color: col,
          alpha: portraitAlphaAtY(y),
          isPortrait: true,
          isHair: patch.L < FACE_L * 0.65,
          hairWeight: 0,
          hairSide: x < face.oval.cx ? -1 : 1,
          isEye: false,
          hiddenEye: false,
          skinColor: skinDroneColor
        });
      }
    }

    // Compute hair sway weight for hair drones
    let minHairY = portraitBox.top;
    for (let i = 0; i < placed.length; i++) {
      if (placed[i].isHair && placed[i].ty < minHairY) minHairY = placed[i].ty;
    }
    const headSpan = Math.max(1, portraitBox.faceBottomY - minHairY);
    const ovalScreenRx = face.oval.rx * scale;
    const ovalScreenRy = face.oval.ry * scale;
    const ovalScreenCx = left + face.oval.cx * scale;
    const ovalScreenCy = top + face.oval.cy * scale;

    for (let i = 0; i < placed.length; i++) {
      const d = placed[i];
      if (!d.isHair) continue;
      const down = clamp((d.ty - minHairY) / headSpan, 0, 1);
      const odx = (d.tx - ovalScreenCx) / ovalScreenRx;
      const ody = (d.ty - ovalScreenCy) / ovalScreenRy;
      const ovalDist = Math.hypot(odx, ody);
      d.hairWeight = down * smoothstep((ovalDist - 0.95) / 0.45);
    }

    // Append name drones
    const nameY = top + portraitH + gap;
    const nameDrones = buildNameDrones(cleanName, W * 0.5, nameY, textH);
    for (let i = 0; i < nameDrones.length; i++) placed.push(nameDrones[i]);

    // --- 5. Assign launch spots & Fibonacci globe points ---
    const total = placed.length;
    if (total === 0) {
      drones = [];
      return;
    }

    // Launch spots: sorted left-to-right by target x, 10 rows
    const byX = placed.map((d, i) => ({ d, i })).sort((a, b) => a.d.tx - b.d.tx);
    const cols = Math.max(1, Math.ceil(total / 10));
    for (let rank = 0; rank < total; rank++) {
      const col = rank % cols;
      const row = Math.floor(rank / cols);
      const d = byX[rank].d;
      d.lx = 0.06 * W + (col / Math.max(1, cols - 1)) * 0.88 * W;
      d.ly = 0.975 * H + row * 0.0016 * H;
      d.stagger = Math.random() * 0.22;
      d.dotR = dotR;
    }

    // Globe geometry & Fibonacci sphere pairing
    const blockHeight = portraitH + (cleanName ? gap + textH : 0);
    globeGeom = {
      cx: W * 0.5,
      cy: top + blockHeight * 0.47,
      radius: 0.4 * Math.min(portraitW, blockHeight)
    };

    const spherePts = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < total; i++) {
      const sy = total === 1 ? 0 : 1 - (i / (total - 1)) * 2; // +1 top to -1 bottom -> flip to y down
      const r = Math.sqrt(Math.max(0, 1 - sy * sy));
      const theta = goldenAngle * i;
      spherePts.push({
        x: Math.cos(theta) * r,
        y: -sy,
        z: Math.sin(theta) * r
      });
    }

    const bands = Math.max(1, Math.round(Math.sqrt(total) / 1.4));
    const dronesByY = placed.slice().sort((a, b) => a.ty - b.ty);
    const sphereByY = spherePts.slice().sort((a, b) => a.y - b.y);

    for (let b = 0; b < bands; b++) {
      const i0 = Math.floor((b / bands) * total);
      const i1 = Math.floor(((b + 1) / bands) * total);
      const dSlice = dronesByY.slice(i0, i1).sort((a, b2) => a.tx - b2.tx);
      const sSlice = sphereByY.slice(i0, i1).sort((a, b2) => a.x - b2.x);
      for (let k = 0; k < dSlice.length; k++) {
        dSlice[k].gx = sSlice[k].x;
        dSlice[k].gy = sSlice[k].y;
        dSlice[k].gz = sSlice[k].z;
      }
    }

    drones = placed;
  }

  // --- 6. FIREWORKS ---
  function spawnRocket(silent = false) {
    const startX = lerp(0.1 * W, 0.9 * W, Math.random());
    const startY = horizon;
    let tx = startX, ty = horizon * 0.4;

    const pad = 0.1 * Math.min(W, H);
    for (let attempt = 0; attempt < 30; attempt++) {
      const cx = lerp(0.04 * W, 0.96 * W, Math.random());
      const cy = lerp(0.08 * horizon, 0.8 * horizon, Math.random());
      if (!portraitBox) {
        tx = cx;
        ty = cy;
        break;
      }
      const inBox =
        cx >= portraitBox.left - pad &&
        cx <= portraitBox.left + portraitBox.width + pad &&
        cy >= portraitBox.top - pad &&
        cy <= portraitBox.top + portraitBox.height + pad;
      if (!inBox) {
        tx = cx;
        ty = cy;
        break;
      }
      tx = cx;
      ty = cy;
    }

    const dur = 0.9 + Math.random() * 0.6;
    rockets.push({
      sx: startX,
      sy: startY,
      tx,
      ty,
      x: startX,
      y: startY,
      px: startX,
      py: startY,
      age: 0,
      dur,
      silent
    });
    if (!silent) sound.playLaunch(startX, dur);
  }

  function createBurst(bx, by, silent = false) {
    const count = 110 + Math.floor(Math.random() * 81);
    const shortSide = Math.min(W, H);
    const isRing = Math.random() < 0.3;
    const isWillow = !isRing && Math.random() < 0.18;
    const ringSpeed = shortSide * (0.2 + Math.random() * 0.12);

    const pal = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
    const hue = lerp(pal[0], pal[1], Math.random());
    const color = isWillow ? 'rgb(255,200,120)' : `hsl(${Math.round(hue)},100%,64%)`;

    for (let i = 0; i < count; i++) {
      const angle = isRing ? (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.05 : Math.random() * Math.PI * 2;
      const spd = isRing ? ringSpeed : shortSide * (0.2 + Math.random() * 0.12) * (0.35 + 0.65 * Math.random());
      const maxLife = isWillow ? 2.6 + Math.random() : 1.3 + Math.random() * 0.9;
      sparks.push({
        x: bx,
        y: by,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: 0,
        maxLife,
        drag: isWillow ? 1.6 : 1.1,
        color
      });
    }

    flashes.push({
      x: bx,
      y: by,
      age: 0,
      dur: 0.6,
      radius: 0.32 * shortSide
    });

    if (!silent) sound.playBurst(bx, by, isWillow);
  }

  function stepFireworks(dt) {
    const inShowPeak = drones.length > 0 && showTime >= 6 && showTime <= 20;
    nextFireworkIn -= dt;
    if (nextFireworkIn <= 0) {
      spawnRocket(false);
      if (inShowPeak && Math.random() < 0.28) spawnRocket(false);
      nextFireworkIn = inShowPeak ? 0.3 + Math.random() * 0.5 : 0.9 + Math.random() * 1.3;
    }

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.px = r.x;
      r.py = r.y;
      r.age += dt;
      const u = clamp(r.age / r.dur, 0, 1);
      const easeOut = 1 - Math.pow(1 - u, 2.2);
      r.x = lerp(r.sx, r.tx, easeOut);
      r.y = lerp(r.sy, r.ty, easeOut);
      if (r.age >= r.dur) {
        createBurst(r.tx, r.ty, r.silent);
        rockets.splice(i, 1);
      }
    }

    const grav = H * 0.09;
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        sparks.splice(i, 1);
        continue;
      }
      const damp = Math.exp(-s.drag * dt);
      s.vx *= damp;
      s.vy = s.vy * damp + grav * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }

    for (let i = flashes.length - 1; i >= 0; i--) {
      flashes[i].age += dt;
      if (flashes[i].age >= flashes[i].dur) flashes.splice(i, 1);
    }

    const clickGrav = H * 0.05;
    for (let i = clickSparkles.length - 1; i >= 0; i--) {
      const s = clickSparkles[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        clickSparkles.splice(i, 1);
        continue;
      }
      const damp = Math.exp(-2.2 * dt);
      s.vx *= damp;
      s.vy = s.vy * damp + clickGrav * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }

    for (let i = clickFlares.length - 1; i >= 0; i--) {
      clickFlares[i].age += dt;
      if (clickFlares[i].age >= clickFlares[i].dur) clickFlares.splice(i, 1);
    }
  }

  function spawnClickSparkle(x, y) {
    const colors = ['#ffffff', '#ffe6a3', '#a6e4ff', '#ffd0f5'];
    const count = 26;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const spd = 45 + Math.random() * 145;
      clickSparkles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.45,
        size: 1.3 + Math.random() * 1.7,
        phase: Math.random() * Math.PI * 2,
        color: colors[i % colors.length]
      });
    }
    clickFlares.push({ x, y, age: 0, dur: 0.35, radius: 34 });
  }

  function drawClickSparkles(targetCtx) {
    if (!clickSparkles.length && !clickFlares.length) return;
    targetCtx.save();
    targetCtx.globalCompositeOperation = 'lighter';

    for (let i = 0; i < clickFlares.length; i++) {
      const f = clickFlares[i];
      const u = f.age / f.dur;
      const a = Math.pow(1 - u, 1.8);
      if (a <= 0.01) continue;

      const g = targetCtx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
      g.addColorStop(0, `rgba(255,250,225,${(0.55 * a).toFixed(3)})`);
      g.addColorStop(1, 'rgba(255,220,160,0)');
      targetCtx.fillStyle = g;
      targetCtx.beginPath();
      targetCtx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      targetCtx.fill();
    }

    for (let i = 0; i < clickSparkles.length; i++) {
      const s = clickSparkles[i];
      const frac = s.life / s.maxLife;
      const twinkle = 0.55 + 0.45 * Math.sin(36 * s.life + s.phase);
      const a = Math.pow(1 - frac, 1.4) * twinkle;
      if (a <= 0.02) continue;

      targetCtx.globalAlpha = a;
      targetCtx.fillStyle = s.color;
      targetCtx.beginPath();
      targetCtx.arc(s.x, s.y, s.size * (1 - frac * 0.45), 0, Math.PI * 2);
      targetCtx.fill();
    }

    targetCtx.restore();
  }

  function drawFireworks(targetCtx) {
    targetCtx.save();
    targetCtx.globalCompositeOperation = 'lighter';

    for (let i = 0; i < flashes.length; i++) {
      const f = flashes[i];
      const a = 0.22 * (1 - f.age / f.dur);
      if (a <= 0.002) continue;
      const g = targetCtx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
      g.addColorStop(0, `rgba(255,235,200,${a.toFixed(3)})`);
      g.addColorStop(1, 'rgba(255,200,150,0)');
      targetCtx.fillStyle = g;
      targetCtx.beginPath();
      targetCtx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      targetCtx.fill();
    }

    targetCtx.lineCap = 'round';
    targetCtx.lineWidth = 2;
    targetCtx.strokeStyle = 'rgba(255,220,180,0.8)';
    for (let i = 0; i < rockets.length; i++) {
      const r = rockets[i];
      targetCtx.beginPath();
      targetCtx.moveTo(r.px, r.py);
      targetCtx.lineTo(r.x, r.y);
      targetCtx.stroke();
    }

    targetCtx.lineWidth = 1.8;
    for (let i = 0; i < sparks.length; i++) {
      const s = sparks[i];
      const frac = s.life / s.maxLife;
      let a = Math.pow(1 - frac, 1.5);
      if (frac > 0.6) a *= 0.6 + 0.4 * Math.sin(40 * s.life);
      if (a <= 0.01) continue;
      targetCtx.globalAlpha = a;
      targetCtx.strokeStyle = s.color;
      targetCtx.beginPath();
      targetCtx.moveTo(s.x - s.vx * 0.07, s.y - s.vy * 0.07);
      targetCtx.lineTo(s.x, s.y);
      targetCtx.stroke();
    }

    targetCtx.restore();
  }

  // --- 5. RENDERING THE SHOW ---
  function getBlinkFactor(elapsed) {
    const m = elapsed % BLINK_PERIOD;
    for (let i = 0; i < BLINK_TIMES.length; i++) {
      const dt = m - BLINK_TIMES[i];
      if (dt >= 0 && dt <= BLINK_DUR) {
        return Math.pow(Math.sin(Math.PI * (dt / BLINK_DUR)), 0.7);
      }
    }
    return 0;
  }

  function drawDroneDot(targetCtx, x, y, r, cr, cg, cb, alpha) {
    if (alpha <= 0.01) return;
    targetCtx.globalAlpha = alpha;
    targetCtx.fillStyle = `rgb(${cr},${cg},${cb})`;
    targetCtx.beginPath();
    targetCtx.arc(x, y, r, 0, Math.PI * 2);
    targetCtx.fill();

    const mr = Math.round(cr * 0.3 + 255 * 0.7);
    const mg = Math.round(cg * 0.3 + 255 * 0.7);
    const mb = Math.round(cb * 0.3 + 255 * 0.7);
    targetCtx.fillStyle = `rgb(${mr},${mg},${mb})`;
    targetCtx.beginPath();
    targetCtx.arc(x, y, r * 0.58, 0, Math.PI * 2);
    targetCtx.fill();
  }

  function drawDrones(targetCtx, t, elapsedForBlink) {
    if (!drones.length) return;

    const rot = 2 * Math.PI * (smootherstep((t - 1.5) / 6.5) + smootherstep((t - 19.6) / 6.5));
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);

    // Alive weight fades smoothly in/out around hold phase [8.3, 19.3]
    const aliveW =
      t >= 8.3 && t <= 19.3
        ? smoothstep((t - 8.3) / 0.6) * smoothstep((19.3 - t) / 0.6)
        : 0;

    const breathSin = Math.sin((2 * Math.PI * t) / 4.8);
    const breathScale = 1 + 0.007 * breathSin * aliveW;
    const breathLift = -0.003 * (portraitBox ? portraitBox.height : 0) * breathSin * aliveW;
    const blink = aliveW > 0.2 ? getBlinkFactor(elapsedForBlink) : 0;

    targetCtx.save();

    for (let i = 0; i < drones.length; i++) {
      const d = drones[i];

      // Globe screen position
      const rx = d.gx * cosR + d.gz * sinR;
      const rz = -d.gx * sinR + d.gz * cosR;
      const persp = 1 / (1.6 - rz * 0.5);
      const gx = globeGeom.cx + rx * globeGeom.radius * 1.25 * persp;
      const gy = globeGeom.cy + d.gy * globeGeom.radius * 1.25 * persp;
      const gAlpha = 0.35 + 0.65 * ((rz + 1) * 0.5);

      // Portrait target with alive motion
      let px = d.tx;
      let py = d.ty;
      if (d.isPortrait && aliveW > 0 && portraitBox) {
        px = portraitBox.faceCx + (px - portraitBox.faceCx) * breathScale;
        py = portraitBox.faceBottomY + (py - portraitBox.faceBottomY) * breathScale + breathLift;
        if (d.isHair && d.hairWeight > 0) {
          const w = d.hairWeight * aliveW;
          px +=
            w * (3.4 * Math.sin(1.1 * t - d.ty * 0.011) + Math.sin(2.3 * t + d.ty * 0.03)) +
            w * d.hairSide * 1.1 * Math.sin(0.55 * t - d.ty * 0.0055);
          py += w * 0.6 * Math.sin(1.1 * t - d.ty * 0.011 + 1.3);
        }
      }

      let x = d.lx;
      let y = d.ly;
      let alpha = 0;

      if (t < 1.2) {
        alpha = 0.5 * smootherstep(clamp((t - d.stagger * 2.5) / 0.5, 0, 1));
      } else if (t < 4.0) {
        const q = smootherstep(clamp(((t - 1.2) / 2.8 - d.stagger) / (1 - d.stagger), 0, 1));
        x = lerp(d.lx, gx, q);
        y = lerp(d.ly, gy, q);
        alpha = lerp(0.5, gAlpha, q);
      } else if (t < 4.8) {
        x = gx;
        y = gy;
        alpha = gAlpha;
      } else if (t < 8.3) {
        const q = smootherstep(clamp(((t - 4.8) / 3.5 - d.stagger) / (1 - d.stagger), 0, 1));
        x = lerp(gx, px, q);
        y = lerp(gy, py, q);
        alpha = lerp(gAlpha, d.hiddenEye ? 0 : d.alpha, q);
      } else if (t < 19.3) {
        x = px;
        y = py;
        alpha = d.hiddenEye ? d.alpha * blink : d.alpha;
      } else if (t < 22.8) {
        const q = smootherstep(clamp(((t - 19.3) / 3.5 - d.stagger) / (1 - d.stagger), 0, 1));
        x = lerp(px, gx, q);
        y = lerp(py, gy, q);
        alpha = lerp(d.hiddenEye ? 0 : d.alpha, gAlpha, q);
      } else {
        const q = smootherstep(clamp(((t - 22.8) / 3.4 - d.stagger) / (1 - d.stagger), 0, 1));
        x = lerp(gx, d.lx, q);
        y = lerp(gy, d.ly, q);
        const baseA = lerp(gAlpha, 0.5, q);
        const fadeOut = t >= 26.0 ? 1 - smoothstep((t - 26.0) / 1.0) : 1;
        alpha = baseA * fadeOut;
      }

      if (d.hiddenEye && t >= 8.3 && t < 19.3 && blink <= 0.01) continue;
      if (d.hiddenEye && (t < 8.3 || t >= 19.3)) continue;

      let [cr, cg, cb] = d.color;
      if (d.isEye && !d.hiddenEye && blink > 0 && d.skinColor) {
        cr = Math.round(lerp(cr, d.skinColor[0], blink));
        cg = Math.round(lerp(cg, d.skinColor[1], blink));
        cb = Math.round(lerp(cb, d.skinColor[2], blink));
      }

      drawDroneDot(targetCtx, x, y, d.dotR, cr, cg, cb, alpha);
    }

    targetCtx.restore();
  }

  function renderFrame(targetCtx, t, elapsedForBlink) {
    // Sky gradient (#010207 top to #0a0b1a at skyline)
    const sky = targetCtx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, '#010207');
    sky.addColorStop(1, '#0a0b1a');
    targetCtx.fillStyle = sky;
    targetCtx.fillRect(0, 0, W, H);

    // Fireworks behind the drones
    drawFireworks(targetCtx);

    // Drones
    drawDrones(targetCtx, t, elapsedForBlink);

    // Click sparkles on top of drones, behind skyline
    drawClickSparkles(targetCtx);

    // Skyline on top of everything
    if (skylineCanvas) {
      targetCtx.drawImage(skylineCanvas, 0, 0, W, H);
    }
  }

  // --- Main loop ---
  function tick(nowMs) {
    const dt = lastFrameMs ? Math.min(0.05, (nowMs - lastFrameMs) / 1000) : 0.016;
    lastFrameMs = nowMs;

    showTime = (showTime + dt) % LOOP_DURATION;
    totalElapsed += dt;

    stepFireworks(dt);
    renderFrame(ctx, showTime, totalElapsed);

    requestAnimationFrame(tick);
  }

  // --- Save snapshot (always full portrait at t=14s with ring of 6 bursts) ---
  function saveSnapshot() {
    const savedRockets = rockets;
    const savedSparks = sparks;
    const savedFlashes = flashes;

    rockets = [];
    sparks = [];
    flashes = [];

    // Ring of 6 silent bursts around the portrait, advanced ~0.55 s
    const cx = portraitBox ? portraitBox.left + portraitBox.width * 0.5 : W * 0.5;
    const cy = portraitBox ? portraitBox.top + portraitBox.height * 0.48 : H * 0.42;
    const rx = portraitBox ? portraitBox.width * 0.62 : W * 0.34;
    const ry = portraitBox ? portraitBox.height * 0.52 : H * 0.28;

    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.25;
      const bx = clamp(cx + Math.cos(ang) * rx, 0.06 * W, 0.94 * W);
      const by = clamp(cy + Math.sin(ang) * ry, 0.08 * horizon, 0.78 * horizon);
      createBurst(bx, by, true);
    }

    // Advance sparks & flashes by ~0.55 s in small steps
    const steps = 11;
    const stepDt = 0.05;
    const grav = H * 0.09;
    for (let st = 0; st < steps; st++) {
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += stepDt;
        const damp = Math.exp(-s.drag * stepDt);
        s.vx *= damp;
        s.vy = s.vy * damp + grav * stepDt;
        s.x += s.vx * stepDt;
        s.y += s.vy * stepDt;
      }
      for (let i = flashes.length - 1; i >= 0; i--) {
        flashes[i].age += stepDt;
      }
    }

    const snap = document.createElement('canvas');
    snap.width = canvas.width;
    snap.height = canvas.height;
    const sctx = snap.getContext('2d', { alpha: false });
    sctx.scale(dpr, dpr);
    // t = 14 s, elapsedForBlink = 0 so eyes are open
    renderFrame(sctx, 14.0, 0);

    // Restore live fireworks state
    rockets = savedRockets;
    sparks = savedSparks;
    flashes = savedFlashes;

    const cleanSlug = (currentName || 'portrait')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'portrait';

    const link = document.createElement('a');
    link.download = `${cleanSlug}-drone-show.png`;
    link.href = snap.toDataURL('image/png');
    link.click();
  }

  // --- Image loading & rebuild ---
  let cachedProcessed = null;

  function rebuildAll(reprocessPhoto = false) {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    buildSkyline();

    if (currentImg) {
      if (reprocessPhoto || !cachedProcessed) {
        cachedProcessed = processPhoto(currentImg);
      }
      buildShow(cachedProcessed, currentName);
      welcomeEl.classList.add('hidden');
    } else {
      cachedProcessed = null;
      drones = [];
      portraitBox = null;
      welcomeEl.classList.remove('hidden');
    }
  }

  function loadPhotoSrc(src) {
    if (!src) {
      currentImg = null;
      rebuildAll(true);
      return;
    }
    const img = new Image();
    img.onload = () => {
      currentImg = img;
      showTime = 0;
      rebuildAll(true);
    };
    img.onerror = () => {
      currentImg = null;
      rebuildAll(true);
    };
    img.src = src;
  }

  function loadFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      if (welcomeNameInput && !welcomeEl.classList.contains('hidden')) {
        currentName = welcomeNameInput.value.trim().slice(0, 24);
        localStorage.setItem('droneShowName', currentName);
      }
      loadPhotoSrc(e.target.result);
    };
    reader.readAsDataURL(file);
  }

  // --- UI & controls ---
  function showControls() {
    controlsEl.classList.remove('faded');
    clearTimeout(controlsHideTimer);
    controlsHideTimer = setTimeout(() => {
      controlsEl.classList.add('faded');
    }, 2800);
  }

  function promptName() {
    const next = window.prompt('Name to write in drones (empty for none):', currentName);
    if (next === null) return;
    currentName = next.trim().slice(0, 24);
    localStorage.setItem('droneShowName', currentName);
    rebuildAll(false);
  }

  function replayShow() {
    showTime = 0;
  }

  function toggleSound() {
    sound.setEnabled(!sound.enabled);
  }

  btnPhoto.addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput.click();
  });
  welcomeChooseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput.click();
  });
  fileInput.addEventListener('change', () => {
    if (fileInput.files && fileInput.files[0]) loadFile(fileInput.files[0]);
    fileInput.value = '';
  });

  btnName.addEventListener('click', (e) => {
    e.stopPropagation();
    promptName();
  });
  btnReplay.addEventListener('click', (e) => {
    e.stopPropagation();
    replayShow();
  });
  btnSave.addEventListener('click', (e) => {
    e.stopPropagation();
    saveSnapshot();
  });
  btnSound.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleSound();
  });

  // Click sky to jump to reveal (t = 4.8), spawn sparkle, & resume sound if previously enabled
  canvas.addEventListener('click', (e) => {
    sound.resumeIfWanted();
    showControls();
    const rect = canvas.getBoundingClientRect();
    spawnClickSparkle(e.clientX - rect.left, e.clientY - rect.top);
    if (currentImg && showTime < 4.8) {
      showTime = 4.8;
    }
  });

  window.addEventListener('pointerdown', () => {
    sound.resumeIfWanted();
    showControls();
  }, { passive: true });

  window.addEventListener('mousemove', showControls, { passive: true });
  window.addEventListener('touchstart', showControls, { passive: true });

  // Drag and drop anywhere
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => {
    e.preventDefault();
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
      loadFile(e.dataTransfer.files[0]);
    }
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    const k = e.key.toLowerCase();
    if (k === 'u') fileInput.click();
    else if (k === 'n') promptName();
    else if (k === 'r') replayShow();
    else if (k === 's') saveSnapshot();
    else if (k === 'm') toggleSound();
  });

  window.addEventListener('resize', () => rebuildAll(false));

  // --- Init from URL params, localStorage, and window.PHOTO_SRC ---
  const params = new URLSearchParams(window.location.search);
  if (params.has('name')) {
    currentName = (params.get('name') || '').trim().slice(0, 24);
  } else {
    const storedName = localStorage.getItem('droneShowName');
    if (storedName !== null) currentName = storedName;
  }
  if (welcomeNameInput && currentName) {
    welcomeNameInput.value = currentName;
  }

  let initialPhoto = '';
  if (params.has('photo')) {
    initialPhoto = params.get('photo') || '';
  } else if (typeof window.PHOTO_SRC === 'string' && window.PHOTO_SRC.length > 0) {
    initialPhoto = window.PHOTO_SRC;
  }

  // Sound always starts OFF until first user interaction
  sound.enabled = false;
  iconSoundOn.classList.add('hidden');
  iconSoundOff.classList.remove('hidden');

  showControls();
  rebuildAll(false);
  if (initialPhoto) loadPhotoSrc(initialPhoto);
  requestAnimationFrame(tick);
})();
