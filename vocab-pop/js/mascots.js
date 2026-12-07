// Real Official Chiikawa Character Cast + Spring Physics, Comic Pop-Up Bubbles & Flying Star-Pill Launcher!
// Characters:
// - 'bunny'   : Usagi (うさぎ)
// - 'chii'    : Chiikawa (ちいかわ)
// - 'hachi'   : Hachiware (ハチワレ)
// - 'momonga' : Momonga (モモンガ)
// - 'kuri'    : Kurimanju (くりまんじゅう)
// - 'rakko'   : Rakko (ラッコ)
// - 'shisa'   : Shisa (シーサー)
(function () {
  const VD = (window.VD = window.VD || {});
  const {
    Spring,
    tween,
    wait,
    lerp,
    clamp,
    rand,
    pick,
    quadPoint,
    easeOutQuad,
    easeInQuad,
    easeOutBack,
    easeInOutCubic,
    easeOutCubic,
    onFrame,
  } = VD;

  const NS = 'http://www.w3.org/2000/svg';
  const INK = '#1b1d4d';
  const SPR = VD.CHIIKAWA_SPRITES || {};

  // Natural unit geometry (feet anchored at y = 0, character stands ~230-265 units tall at scale 1.0)
  VD.SPECIES = {
    bunny: {
      key: 'bunny',
      spriteKey: 'usagi',
      name: 'Usagi',
      w: 186,
      h: 268,
      aura: '#fff0a8',
      cheers: ['YAHA!!', 'UNA!!', 'HA-HA!', 'POP!!'],
    },
    chii: {
      key: 'chii',
      spriteKey: 'chii',
      name: 'Chiikawa',
      w: 196,
      h: 222,
      aura: '#ffd6e8',
      cheers: ['WAA~!', 'YAY!!', 'NICE!', 'CUTE!'],
    },
    hachi: {
      key: 'hachi',
      spriteKey: 'hachi',
      name: 'Hachiware',
      w: 196,
      h: 232,
      aura: '#cfe4ff',
      cheers: ['AWESOME!', 'WE DID IT!', 'SPOT ON!', 'NICE!!'],
    },
    momonga: {
      key: 'momonga',
      spriteKey: 'momonga',
      name: 'Momonga',
      w: 218,
      h: 222,
      aura: '#e6d8ff',
      cheers: ['PRAISE ME!', 'TA-DA!!', 'SO GOOD!', 'HEHE!'],
    },
    kuri: {
      key: 'kuri',
      spriteKey: 'kuri',
      name: 'Kurimanju',
      w: 190,
      h: 220,
      aura: '#ffe7ba',
      cheers: ['HAA~!', 'GREAT!', 'NICE!', 'SOLID!'],
    },
    rakko: {
      key: 'rakko',
      spriteKey: 'rakko',
      name: 'Rakko',
      w: 204,
      h: 226,
      aura: '#fff0c4',
      cheers: ['BRAVO!', 'HEROIC!', 'SHARP!', 'STRONG!'],
    },
    shisa: {
      key: 'shisa',
      spriteKey: 'shisa',
      name: 'Shisa',
      w: 216,
      h: 214,
      aura: '#ffe0b8',
      cheers: ['SUPER!!', 'SHINE!', 'YES!!', 'GREAT!'],
    },
  };

  // Backwards-compatible aliases
  VD.SPECIES.mint = VD.SPECIES.shisa;
  VD.SPECIES.lavender = VD.SPECIES.momonga;

  const el = (name, attrs = {}, parent) => {
    const e = document.createElementNS(NS, name);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (parent) parent.appendChild(e);
    return e;
  };

  function getSpriteURI(speciesKey, pose = 'idle') {
    const meta = VD.SPECIES[speciesKey] || VD.SPECIES.bunny;
    const bank = SPR[meta.spriteKey] || SPR.usagi || {};
    return bank[pose] || bank.idle || `assets/characters/${meta.spriteKey}_${pose}.png`;
  }

  let uid = 0;

  VD.Mascot = class Mascot {
    constructor(layer, { scale = 1.0, species = 'bunny', front } = {}) {
      this.layer = layer;
      this.front = front || layer;
      this.S = scale;
      this.speciesKey = VD.SPECIES[species] ? species : 'bunny';
      this.pal = VD.SPECIES[this.speciesKey];
      this.id = uid++;
      this.x = 0;
      this.y = 0;
      this.home = { x: 0, y: 0 };
      this.ground = null;
      this.rot = 0;
      this.lift = 0;
      this.sq = new Spring(1, 250, 11.5);
      this.lean = new Spring(0, 140, 12);
      this.tilt = new Spring(0, 170, 10.5);
      this.earL = new Spring(0, 180, 7);
      this.earR = new Spring(0, 180, 7);
      this.browLift = new Spring(0, 200, 14);
      this.browTilt = new Spring(0, 200, 14);
      this.stretchX = 1;
      this.stretchY = 1;
      this.look = { x: 0, y: 0 };
      this.lookTarget = { x: 0, y: 0 };
      this.pose = 'idle';
      this.eyes = 'open';
      this.mouth = 'smile';
      this.baseEyes = 'open';
      this.baseMouth = 'smile';
      this.cheekPuff = 0;
      this.visible = true;
      this.opacity = 1;
      this.bob = 0.4;
      this.shake = 0;
      this.hands = [{ side: -1, raise: 0 }, { side: 1, raise: 0 }];
      this.token = 0;
      this.lastHurt = '';
      this.carryState = null;
      this.bubbleTimer = 0;
      this.build();
    }

    build() {
      const p = this.pal;
      this.root = el('g', { class: 'dk-real' }, this.layer);

      // Soft ground shadow + glowing pastel stage halo behind character!
      this.shadow = el('ellipse', { rx: p.w * 0.38, ry: 13, fill: INK, opacity: 0.16 }, this.root);
      this.bodyG = el('g', {}, this.root);
      this.aura = el(
        'circle',
        { cx: 0, cy: -p.h * 0.46, r: Math.max(p.w, p.h) * 0.46, fill: p.aura, opacity: 0.42 },
        this.bodyG
      );

      this.imgEl = el(
        'image',
        {
          x: -p.w / 2,
          y: -p.h,
          width: p.w,
          height: p.h,
          preserveAspectRatio: 'xMidYMax meet',
          href: getSpriteURI(this.speciesKey, 'idle'),
        },
        this.bodyG
      );

      // Expressive anime emotion decals above head (sparkles, sweat drop, dizzy stars, exclamation)
      this.fxG = el('g', { transform: `translate(0 ${-p.h + 8})` }, this.bodyG);
      this.sparkleG = el('g', { opacity: 0 }, this.fxG);
      this.sparkleG.innerHTML =
        `<path d="M-${p.w * 0.44} 18 L-${p.w * 0.39} 6 L-${p.w * 0.34} 18 L-${p.w * 0.22} 23 L-${p.w * 0.34} 28 L-${p.w * 0.39} 40 L-${p.w * 0.44} 28 L-${p.w * 0.56} 23 Z" fill="#ffd23f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
        `<path d="M${p.w * 0.42} 8 L${p.w * 0.46} -2 L${p.w * 0.50} 8 L${p.w * 0.60} 12 L${p.w * 0.50} 16 L${p.w * 0.46} 26 L${p.w * 0.42} 16 L${p.w * 0.32} 12 Z" fill="#ff7ab6" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;

      this.sweat = el(
        'path',
        {
          d: `M${p.w * 0.38} 20 Q${p.w * 0.46} 36 ${p.w * 0.38} 44 Q${p.w * 0.30} 36 ${p.w * 0.38} 20 Z`,
          fill: '#7fd8ff',
          stroke: INK,
          'stroke-width': 3,
          opacity: 0,
        },
        this.fxG
      );

      // Front overlay for Comic Speech Bubble & Flying Star-Pop Word Pill!
      this.frontG = el('g', { class: 'dk-front' }, this.front);

      // Speech pop-up bubble
      this.bubbleG = el('g', { style: 'display:none' }, this.frontG);
      this.bubbleRect = el(
        'rect',
        { rx: 18, ry: 18, fill: '#ffffff', stroke: INK, 'stroke-width': 3.5 },
        this.bubbleG
      );
      this.bubbleTail = el(
        'path',
        { d: 'M-8 0 L0 12 L8 0 Z', fill: '#ffffff', stroke: INK, 'stroke-width': 3.5, 'stroke-linejoin': 'round' },
        this.bubbleG
      );
      this.bubbleTxt = el(
        'text',
        {
          'text-anchor': 'middle',
          'dominant-baseline': 'central',
          fill: INK,
          style: 'font-family:"Titan One","Fredoka","Nunito",sans-serif;font-weight:900;letter-spacing:0.03em;',
        },
        this.bubbleG
      );

      // Flying Star-Pop Word Pill (launches from clicked answer button into slot!)
      this.pillG = el('g', { style: 'display:none' }, this.frontG);
      this.pillGlow = el('rect', { rx: 20, ry: 20, fill: '#ff7ab6', opacity: 0.45 }, this.pillG);
      this.pillRect = el('rect', { rx: 16, ry: 16, fill: '#ffd23f', stroke: INK, 'stroke-width': 3.5 }, this.pillG);
      this.pillTxt = el(
        'text',
        { 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'dk-word-pill' },
        this.pillG
      );
    }

    setPose(pose) {
      const next = pose === 'happy' ? 'happy' : 'idle';
      if (next !== this.pose) {
        this.pose = next;
        this.imgEl.setAttribute('href', getSpriteURI(this.speciesKey, next));
      }
      this.sparkleG.setAttribute('opacity', next === 'happy' ? '1' : '0');
    }

    setSpecies(key) {
      const resolved = VD.SPECIES[key] ? key : 'bunny';
      if (resolved === this.speciesKey) return;
      this.speciesKey = resolved;
      this.pal = VD.SPECIES[resolved];
      const vis = this.visible;
      this.root.remove();
      this.frontG.remove();
      this.pose = 'idle';
      this.build();
      this.visible = vis;
    }

    setFace(eyes, mouth, base = false) {
      this.eyes = eyes || this.eyes;
      this.mouth = mouth || this.mouth;
      const isHappy = ['happy', 'star', 'wink'].includes(this.eyes) || ['grin', 'big'].includes(this.mouth);
      const isHurt = ['teary', 'x', 'swirl'].includes(this.eyes);
      this.setPose(isHappy ? 'happy' : 'idle');
      this.sweat.setAttribute('opacity', isHurt ? '1' : '0');
      if (base) {
        this.baseEyes = this.eyes;
        this.baseMouth = this.mouth;
      }
    }

    resetFace() {
      this.sweat.setAttribute('opacity', '0');
      const baseHappy = ['happy', 'star', 'wink'].includes(this.baseEyes);
      this.setPose(baseHappy ? 'happy' : 'idle');
    }

    sayBubble(text, { bg = '#fff4b8', dur = 920 } = {}) {
      if (!text) return;
      const label = String(text);
      const fs = clamp(18 * this.S, 15, 23);
      const pw = Math.max(88, label.length * (fs * 0.64) + 28);
      const ph = fs + 18;
      this.bubbleRect.setAttribute('x', -pw / 2);
      this.bubbleRect.setAttribute('y', -ph);
      this.bubbleRect.setAttribute('width', pw);
      this.bubbleRect.setAttribute('height', ph);
      this.bubbleRect.setAttribute('fill', bg);
      this.bubbleTail.setAttribute('fill', bg);
      this.bubbleTail.setAttribute('d', `M-8 ${-3} L0 10 L8 ${-3}`);
      this.bubbleTxt.setAttribute('y', -ph / 2);
      this.bubbleTxt.setAttribute('font-size', fs);
      this.bubbleTxt.textContent = label;
      this.bubbleG.style.display = '';
      this.bubbleScale = 0.2;
      this.bubbleEnd = performance.now() + dur;
      tween(200, (k) => {
        this.bubbleScale = lerp(0.25, 1, k);
      }, easeOutBack);
    }

    toScreen(lx, ly) {
      const S = this.S;
      const sy = this.sq.value * this.stretchY;
      const sx = this.stretchX / Math.sqrt(Math.max(0.25, this.sq.value));
      const px = lx * S * sx;
      const py = ly * S * sy;
      const a = ((this.rot + this.lean.value + this.tilt.value * 0.35) * Math.PI) / 180;
      const c = Math.cos(a);
      const s = Math.sin(a);
      return { x: this.x + px * c - py * s, y: this.y - this.lift + px * s + py * c };
    }

    get headCenter() {
      return this.toScreen(0, -this.pal.h * 0.62);
    }

    place(x, y) {
      this.x = x;
      this.y = y;
      this.home = { x, y };
      this.ground = y;
    }

    lookAt(pt) {
      if (!pt) {
        this.lookTarget = { x: 0, y: 0 };
        return;
      }
      const hc = this.headCenter;
      const dx = pt.x - hc.x;
      const dy = pt.y - hc.y;
      const d = Math.hypot(dx, dy) || 1;
      this.lookTarget = { x: dx / d, y: dy / d };
    }

    update(dt, t, ctx = {}) {
      this.sq.step(dt);
      this.lean.step(dt);
      this.tilt.step(dt);
      this.earL.step(dt);
      this.earR.step(dt);
      this.look.x = lerp(this.look.x, this.lookTarget.x, Math.min(1, dt * 8));

      const breath = Math.sin(t / 460 + this.id * 1.4) * 0.026;
      const beat = ctx.beat || 0;
      const sy = (this.sq.value + breath + this.bob * beat * 0.075) * this.stretchY;
      const sx = this.stretchX / Math.sqrt(Math.max(0.25, this.sq.value + breath));
      const S = this.S;
      const shakeX = this.shake ? Math.sin(t / 20) * this.shake * 3.5 : 0;
      const bx = this.x + shakeX + this.look.x * 3.5;
      const by = this.y - this.lift;
      const rot = this.rot + this.lean.value + this.tilt.value * 0.35 + Math.sin(t / 700 + this.id) * 1.4;

      this.root.style.display = this.visible ? '' : 'none';
      this.frontG.style.display = this.visible ? '' : 'none';
      this.root.setAttribute('opacity', this.opacity);
      this.frontG.setAttribute('opacity', this.opacity);

      this.bodyG.setAttribute('transform', `translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${(S * sx).toFixed(3)} ${(S * sy).toFixed(3)})`);

      const gy = this.ground ?? this.y;
      const hk = clamp(1 - (gy - by) / 360, 0.25, 1);
      this.shadow.setAttribute('transform', `translate(${bx.toFixed(1)} ${(gy - 4).toFixed(1)}) scale(${(S * hk * sx).toFixed(3)} ${(S * hk).toFixed(3)})`);

      // Update speech bubble position above head
      if (this.bubbleEnd && t < this.bubbleEnd) {
        const topPt = this.toScreen(0, -this.pal.h - 10);
        const bs = this.bubbleScale || 1;
        // Clamp horizontally inside viewport so bubble is never clipped off-screen
        const clampedX = clamp(topPt.x, 90, innerWidth - 90);
        const clampedY = Math.max(66, topPt.y);
        this.bubbleG.setAttribute('transform', `translate(${clampedX.toFixed(1)} ${clampedY.toFixed(1)}) scale(${bs.toFixed(3)})`);
      } else if (this.bubbleEnd) {
        this.bubbleEnd = 0;
        this.bubbleG.style.display = 'none';
      }

      // Update flying word pill
      if (this.carryState) {
        const cs = this.carryState;
        this.pillG.style.display = '';
        this.pillG.setAttribute(
          'transform',
          `translate(${cs.x.toFixed(1)} ${cs.y.toFixed(1)}) rotate(${cs.rot.toFixed(1)}) scale(${cs.scale.toFixed(3)})`
        );
      } else {
        this.pillG.style.display = 'none';
      }
    }

    async carry(from, to, text, { E = 0, bad = false, onGrab, onPlace } = {}) {
      const label = String(text);
      const fs = 21;
      const pw = Math.max(96, label.length * 13 + 34);
      const ph = 44;

      this.pillGlow.setAttribute('x', -pw / 2 - 5);
      this.pillGlow.setAttribute('y', -ph / 2 - 5);
      this.pillGlow.setAttribute('width', pw + 10);
      this.pillGlow.setAttribute('height', ph + 10);
      this.pillGlow.setAttribute('fill', bad ? '#a77bff' : '#ff7ab6');

      this.pillRect.setAttribute('x', -pw / 2);
      this.pillRect.setAttribute('y', -ph / 2);
      this.pillRect.setAttribute('width', pw);
      this.pillRect.setAttribute('height', ph);
      this.pillRect.setAttribute('fill', bad ? '#efe8ff' : '#ffd23f');
      this.pillTxt.setAttribute('font-size', fs);
      this.pillTxt.textContent = label;

      this.setPose(bad ? 'idle' : 'happy');
      this.sq.kick(bad ? -1.4 : 2.2);
      this.lean.target = clamp((from.x - this.x) / 36, -10, 10);
      onGrab && onGrab();

      const ctrl = {
        x: (from.x + to.x) * 0.5,
        y: Math.min(from.y, to.y) - 85 - 40 * Math.min(1, E),
      };
      this.carryState = { x: from.x, y: from.y, scale: 0.85, rot: -6 };

      await tween(
        185,
        (k) => {
          const q = quadPoint(from, ctrl, to, k);
          if (this.carryState) {
            this.carryState.x = q.x;
            this.carryState.y = q.y;
            this.carryState.scale = 1 + Math.sin(k * Math.PI) * 0.28;
            this.carryState.rot = lerp(-8, 0, k);
          }
        },
        easeInOutCubic
      );

      this.carryState = null;
      this.lean.target = 0;
      onPlace && onPlace();
    }

    begin() {
      this.token += 1;
      const tk = this.token;
      return () => tk === this.token;
    }

    async hop(height = 34, dur = 360, { spin = 0, flip = 0, to = null, audio } = {}) {
      const ok = this.begin();
      this.sq.value = 0.82;
      this.sq.velocity = 0;
      await wait(42);
      if (!ok()) return false;
      audio && audio.jump(height / 120);
      this.sq.value = 1.22;
      const x0 = this.x;
      const y0 = this.y;
      const tx = to ? to.x : x0;
      const ty = to ? to.y : y0;
      const r0 = this.rot;
      await tween(
        dur,
        (k) => {
          if (!ok()) return;
          this.x = lerp(x0, tx, k);
          this.y = lerp(y0, ty, k);
          this.lift = Math.sin(k * Math.PI) * height;
          this.rot = r0 + spin * easeInOutCubic(k) + flip * k;
        },
        (k) => k
      );
      if (!ok()) return false;
      this.lift = 0;
      this.rot = 0;
      this.sq.value = 0.76;
      this.sq.velocity = 2.4;
      audio && audio.land();
      return true;
    }

    async celebrate(E, { big = false, audio, variant, bubble = true } = {}) {
      this.setPose('happy');
      if (bubble && (big || Math.random() < 0.85)) {
        this.sayBubble(pick(this.pal.cheers), { bg: big ? '#ffd23f' : '#fff8c9', dur: 950 });
      }
      const moves = big ? ['spinjump', 'starjump', 'doublehop', 'twirl'] : ['hop', 'wiggle', 'doublehop', 'twirl'];
      const move = variant || pick(moves);
      const hMul = 0.75 + E * 1.35;

      if (move === 'hop') {
        await this.hop(30 * hMul, 320, { audio });
      } else if (move === 'wiggle') {
        for (let i = 0; i < 4; i++) {
          this.tilt.kick(i % 2 ? 320 : -320);
          this.sq.kick(1.4);
          await wait(90);
        }
      } else if (move === 'doublehop') {
        await this.hop(26 * hMul, 250, { audio });
        await this.hop(38 * hMul, 300, { audio });
      } else if (move === 'twirl') {
        await this.hop(36 * hMul, 440, { spin: 360, audio });
      } else if (move === 'spinjump') {
        await this.hop(62 * hMul, 540, { spin: 360, audio });
      } else if (move === 'starjump') {
        this.stretchX = 1.14;
        await this.hop(56 * hMul, 480, { audio });
        this.stretchX = 1;
      }
      await wait(260);
      this.resetFace();
    }

    async hurt(E, from, { audio } = {}) {
      const ok = this.begin();
      this.setFace('teary', 'wobble');
      this.sayBubble(pick(['ALMOST!', 'OOPS!', 'TRY AGAIN!']), { bg: '#efe8ff', dur: 850 });
      const dir = from && from.x > this.x ? -1 : 1;
      const move = pick(['boing', 'wobble', 'squash']);
      if (move === 'squash') {
        this.sq.value = 0.66;
        this.tilt.kick(dir * 420);
        await wait(380);
      } else if (move === 'boing') {
        for (let i = 0; i < 2 && ok(); i++) {
          await tween(90, (k) => { if (ok()) this.stretchY = lerp(1, 0.72, k); }, easeOutQuad);
          audio && audio.jump(0.35);
          await tween(140, (k) => {
            if (ok()) {
              this.stretchY = lerp(0.72, 1.18, k);
              this.lift = Math.sin(k * Math.PI) * 22;
            }
          }, easeOutQuad);
        }
        this.lift = 0;
        this.stretchY = 1;
      } else {
        this.shake = 1.6;
        await wait(420);
        this.shake = 0;
      }
      if (ok()) this.resetFace();
    }

    async point(pt) {
      this.setPose('happy');
      this.sayBubble('CHECK CLUE!', { bg: '#fff3a8', dur: 1100 });
      this.lean.target = clamp((pt.x - this.x) / 40, -10, 10);
      await this.hop(22, 260);
      await wait(450);
      this.lean.target = 0;
      this.resetFace();
    }

    reachPose(on) {
      if (on) {
        this.setPose('happy');
        this.shake = 0.7;
        this.sayBubble('LAST ONE!!', { bg: '#ffd23f', dur: 1300 });
      } else {
        this.shake = 0;
        this.resetFace();
      }
    }

    destroy() {
      this.root.remove();
      this.frontG.remove();
    }
  };

  // Thumbnail HTML using real transparent Chiikawa PNG!
  VD.mascotSVG = function mascotSVG(species = 'bunny', { cheering = false } = {}) {
    const src = getSpriteURI(species, cheering ? 'happy' : 'idle');
    const meta = VD.SPECIES[species] || VD.SPECIES.bunny;
    return `<img src="${src}" alt="${meta.name}" style="width:100%;height:100%;object-fit:contain;display:block;pointer-events:none;">`;
  };

  VD.mascotURI = getSpriteURI;

  VD.mascotSprite = function mascotSprite(species = 'bunny', size = 112) {
    const img = new Image();
    img.width = size;
    img.height = size;
    img.src = getSpriteURI(species, 'happy');
    return img;
  };

  VD.startActors = function startActors(list, getCtx) {
    return onFrame((dt, t) => {
      const ctx = getCtx();
      for (const a of list) a.update(dt, t, ctx);
    });
  };
})();
