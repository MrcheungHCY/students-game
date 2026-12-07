// Core frame clock, springs, tweens, and math utilities (non-ESM for file:// double-click compatibility).
(function () {
  const VD = (window.VD = window.VD || {});

  const tasks = new Set();
  let last = performance.now();
  let running = false;

  VD.now = () => performance.now();

  VD.onFrame = function onFrame(fn) {
    tasks.add(fn);
    return () => tasks.delete(fn);
  };

  function loop() {
    const t = performance.now();
    const dt = Math.min(0.05, Math.max(0, (t - last) / 1000));
    last = t;
    for (const fn of [...tasks]) fn(dt, t);
    requestAnimationFrame(loop);
  }

  VD.startClock = function startClock() {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(loop);
  };

  VD.wait = function wait(ms) {
    return new Promise((resolve) => {
      const end = performance.now() + ms;
      const off = VD.onFrame((dt, t) => {
        if (t >= end) {
          off();
          resolve();
        }
      });
    });
  };

  VD.clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  VD.lerp = (a, b, k) => a + (b - a) * k;
  VD.rand = (a = 0, b = 1) => a + Math.random() * (b - a);
  VD.randInt = (a, b) => Math.floor(VD.rand(a, b + 1));
  VD.pick = (list) => list[Math.floor(Math.random() * list.length)];
  VD.chance = (p) => Math.random() < p;
  VD.shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  VD.easeLinear = (k) => k;
  VD.easeOutCubic = (k) => 1 - (1 - k) ** 3;
  VD.easeInCubic = (k) => k * k * k;
  VD.easeInOutCubic = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
  VD.easeOutQuint = (k) => 1 - (1 - k) ** 5;
  VD.easeInQuad = (k) => k * k;
  VD.easeOutQuad = (k) => 1 - (1 - k) * (1 - k);
  VD.easeOutBack = (k, s = 1.9) => 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2;
  VD.easeInBack = (k, s = 1.7) => (s + 1) * k * k * k - s * k * k;

  VD.tween = function tween(duration, fn, ease = VD.easeOutCubic) {
    return new Promise((resolve) => {
      const t0 = performance.now();
      fn(ease(0), 0);
      const off = VD.onFrame((dt, t) => {
        const k = duration <= 0 ? 1 : Math.min(1, (t - t0) / duration);
        fn(ease(k), k);
        if (k >= 1) {
          off();
          resolve();
        }
      });
    });
  };

  VD.Spring = class Spring {
    constructor(value = 0, stiffness = 320, damping = 16) {
      this.value = value;
      this.target = value;
      this.velocity = 0;
      this.stiffness = stiffness;
      this.damping = damping;
    }
    kick(v) {
      this.velocity += v;
    }
    step(dt) {
      const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        const a = (this.target - this.value) * this.stiffness - this.velocity * this.damping;
        this.velocity += a * h;
        this.value += this.velocity * h;
      }
      return this.value;
    }
  };

  VD.quadPoint = function quadPoint(a, c, b, t) {
    const u = 1 - t;
    return {
      x: u * u * a.x + 2 * u * t * c.x + t * t * b.x,
      y: u * u * a.y + 2 * u * t * c.y + t * t * b.y,
    };
  };

  VD.centerOf = function centerOf(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
  };

  // Scoring & Hype ("SPARK") curves in Full English
  VD.BASIC_SCORE = 100;
  VD.extraPoints = (k) => 10 + 5 * k;
  VD.basicDopaL = (frac) => 2.4 * Math.min(1, Math.max(0, frac)) ** 1.15;
  const extraDopaL = (n) => 2.4 + 3.2 * (1 - Math.exp(-n / 10));
  VD.extraProblemGain = (k) => extraDopaL(k + 1) - extraDopaL(k);
  VD.comboMult = (combo) => 1 + Math.min(1, Math.max(0, combo) / 14);
  VD.comboMaxed = (combo) => combo >= 14;
  VD.addDopa = (L, base, combo) => Math.min(9.08, L + Math.max(0.02, base) * VD.comboMult(combo));
  VD.comboMilestone = (c) => [5, 10, 14, 20, 30, 50].includes(c);

  const EN_UNITS = [
    [9, 'B'],
    [6, 'M'],
    [3, 'K'],
  ];
  VD.fmtDopa = function fmtDopa(L) {
    if (!Number.isFinite(L) || L <= 0.01) return '0';
    if (L < 3) return Math.round(10 ** L).toLocaleString('en-US');
    const u = EN_UNITS.find(([e]) => L >= e - 1e-9);
    const m = 10 ** (L - u[0]);
    return (m < 10 ? m.toFixed(1) : Math.floor(m).toLocaleString('en-US')) + u[1];
  };

  VD.unitOf = function unitOf(L) {
    if (L >= 8) return '100M!';
    if (L >= 7) return '10M!';
    if (L >= 6) return '1M!';
    if (L >= 5) return '100K!';
    if (L >= 4) return '10K!';
    if (L >= 3) return '1,000!';
    if (L >= 2) return '100!';
    return '';
  };
})();
