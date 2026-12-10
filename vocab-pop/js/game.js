
/* === HCY P.6 LEGENDARY QUEST STAGE-CLEAR STAMP START === */
window.hcyMarkGameCleared = function(gameId, gameTitle) {
  try {
    var KEY = 'hcy_p6_quest_v1';
    var ALL_IDS = [
      'objection_court','star_card','u5_cctv','u5_guess_who','u5_s_quiz',
      'u4_vocab_pop','u4_eco_chronicle','u3_weather_vocab','u3_conditionals',
      'u1_told_to','u1_tug_of_war'
    ];
    var raw = localStorage.getItem(KEY);
    var st = raw ? JSON.parse(raw) : {};
    if (!st || typeof st !== 'object') st = {};
    if (!st.clearedGames || typeof st.clearedGames !== 'object') st.clearedGames = {};
    if (!Array.isArray(st.solvedQuestions)) st.solvedQuestions = [];
    // Also auto-sync existing Vocab Pop save if present on same origin
    try {
      var vp = JSON.parse(localStorage.getItem('hcy_p6_u4_vocab_pop_v1') || 'null');
      if (vp && vp.bestScore > 0) st.clearedGames['u4_vocab_pop'] = true;
    } catch (_) {}

    var wasNew = !st.clearedGames[gameId];
    st.clearedGames[gameId] = true;
    localStorage.setItem(KEY, JSON.stringify(st));

    var clearedCount = ALL_IDS.filter(function(k){ return !!st.clearedGames[k]; }).length;
    var allDone = clearedCount >= ALL_IDS.length;

    // Show celebratory Golden / Rainbow Stage-Clear Toast!
    var old = document.getElementById('hcy-quest-toast');
    if (old) old.remove();
    var toast = document.createElement('div');
    toast.id = 'hcy-quest-toast';
    toast.style.cssText = [
      'position:fixed', 'left:50%', 'top:16px', 'transform:translateX(-50%)',
      'z-index:99999', 'max-width:92vw', 'padding:10px 18px', 'border-radius:16px',
      'border:3px solid #1b1d4d', 'box-shadow:0 6px 0 #1b1d4d, 0 12px 28px rgba(0,0,0,0.25)',
      'font-family:"Trebuchet MS","Segoe UI",system-ui,sans-serif', 'font-weight:900',
      'font-size:14px', 'color:#1b1d4d', 'text-align:center',
      allDone
        ? 'background:linear-gradient(90deg,#ffd23f,#ff9cee,#99e9f2,#b2f2bb,#ffd23f)'
        : 'background:linear-gradient(135deg,#fff3bf,#ffd23f)'
    ].join(';');
    toast.innerHTML = allDone
      ? '🌈🏆 ALL 11 / 11 GAMES PASSED! Ultimate Mythic Costume <u>Super Magical Rainbow Halo</u> UNLOCKED on Hub!'
      : ('🏅 STAGE CLEAR STAMP EARNED: ' + (gameTitle || gameId) + ' (' + clearedCount + ' / 11 Games Passed toward 🌈 Super Magical Outfit!)');
    if (allDone && !st.mythicAutoEquipped) {
      st.pendingMythicCelebration = true;
      st.equippedCostume = 'super_magical';
      localStorage.setItem(KEY, JSON.stringify(st));
    }
    document.body.appendChild(toast);
    setTimeout(function(){ if (toast && toast.parentNode) toast.remove(); }, 6200);
  } catch (err) {}
};
/* === HCY P.6 LEGENDARY QUEST STAGE-CLEAR STAMP END === */





// Main Game Director: Full-English P.6 Unit 4 Vocabulary Dopa-Drill ("VOCAB POP!")
// Upgraded for 16:9 Landscape iPad Scale, Big Real Official Chiikawa Cast, & Multi-Layer Pop-Up Effects!
(function () {
  const VD = (window.VD = window.VD || {});
  const {
    startClock,
    onFrame,
    wait,
    tween,
    clamp,
    lerp,
    rand,
    pick,
    chance,
    shuffle,
    centerOf,
    easeOutBack,
    easeOutCubic,
    easeInCubic,
    easeInOutCubic,
    easeOutQuint,
    BASIC_SCORE,
    extraPoints,
    basicDopaL,
    extraProblemGain,
    addDopa,
    comboMult,
    comboMaxed,
    comboMilestone,
    fmtDopa,
    unitOf,
  } = VD;

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  const STORAGE_KEY = 'hcy_p6_u4_vocab_pop_v1';
  const EXTRA_MS = 90 * 1000;
  const COMBO_WINDOW_MS = 14000;
  const ALL_CAST = ['bunny', 'chii', 'hachi', 'momonga', 'kuri', 'rakko', 'shisa'];

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return {
      species: 'bunny',
      count: 15,
      volume: 85,
      motion: 100,
      voice: true,
      bestScore: 0,
      bestDopaL: 0,
      missedIds: [],
    };
  }
  const storeData = loadStore();
  if (!VD.SPECIES[storeData.species]) storeData.species = 'bunny';
  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(storeData));
    } catch (_) {}
  }

  const audio = new VD.AudioEngine();
  const fx = new VD.FX($('#fx'), 380);
  const fxBack = new VD.FX($('#fx-back'), 560);
  const bg = new VD.Backdrop($('#bg'), $('#rays-fallback'));
  const backLayer = $('#actors-back');
  const frontLayer = $('#actors-front');
  const popupsLayer = $('#popups');

  const hero = new VD.Mascot(backLayer, {
    scale: 1.08,
    species: storeData.species || 'bunny',
    front: frontLayer,
  });

  // Title & Result companion pals so a big real Chiikawa trio celebrates together!
  const titlePals = [
    new VD.Mascot(backLayer, { scale: 0.82, species: 'chii', front: frontLayer }),
    new VD.Mascot(backLayer, { scale: 0.82, species: 'hachi', front: frontLayer }),
  ];
  const actors = [titlePals[0], titlePals[1], hero];
  const crowd = [];

  const body = document.body;
  const card = $('#card');
  const stage = $('#stage');
  const answerSlot = $('#answer-slot');
  const defText = $('#def-text');
  const stepLabel = $('#step-label');
  const optButtons = $$('#pad .opt-btn');

  const S = {
    screen: 'title',
    pack: 'key',
    N: storeData.count || 15,
    qi: 0,
    questions: [],
    q: null,
    E: 0.08,
    visualE: 0.04,
    level: 0,
    ready: false,
    reach: false,
    wrongInQ: false,
    qMisses: 0,
    firstTry: 0,
    solved: 0,
    misses: 0,
    combo: 0,
    comboPeak: 0,
    comboEnd: 0,
    comboLimit: COMBO_WINDOW_MS,
    startT: 0,
    endT: 0,
    targetMs: 0,
    mode: 'basic',
    extra: { score: 0, solved: 0, misses: 0, end: 0, over: false, deck: [] },
    dopa: { L: 0, shown: 0, unit: '' },
    reduced: false,
    motion: (storeData.motion ?? 100) / 100,
    settingsOpen: false,
    demo: false,
    run: 0,
    muted: false,
    kick: 0,
    flash: 0,
    shake: 0,
    busyUntil: 0,
    sessionMissedIds: [],
  };
  window.__vocabPop = { S, audio, hero, VD };

  function starPolygonPath(pts, rOuter, rInner) {
    let d = '';
    for (let i = 0; i < pts * 2; i++) {
      const r = i % 2 === 0 ? rOuter : rInner;
      const a = (i / (pts * 2)) * Math.PI * 2 - Math.PI / 2;
      d += `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
    }
    return d + 'Z';
  }

  function initDecor() {
    const bp = $('#logo-burst-path');
    const bi = $('#logo-burst-inner');
    if (bp && bi) {
      bp.setAttribute('d', starPolygonPath(16, 94, 70));
      bi.setAttribute('d', starPolygonPath(12, 62, 44));
    }
    const flags = $('#flags');
    if (flags) {
      const cols = ['#ff7ab6', '#ffd23f', '#3fdcb0', '#3b6bff', '#a77bff'];
      let html = '';
      for (let i = 0; i < 11; i++) {
        const x = 14 + i * 34;
        const t = (x - 200) / 200;
        const y = 6 + (1 - t * t) * 16;
        html += `<path d="M${x} ${y.toFixed(1)} L${x + 22} ${(y + 1).toFixed(1)} L${x + 11} ${(y + 23).toFixed(1)}Z" fill="${cols[i % cols.length]}" stroke="#1b1d4d" stroke-width="2.3" stroke-linejoin="round"/>`;
      }
      flags.innerHTML = html;
    }

    // Populate real Chiikawa thumbnails in Buddy Picker
    $$('.buddy-btn').forEach((btn) => {
      const sp = btn.dataset.species;
      const th = btn.querySelector('.thumb');
      if (th) th.innerHTML = VD.mascotSVG(sp);
    });
  }

  function syncTitlePals() {
    const coreFour = ['bunny', 'chii', 'hachi', 'momonga'];
    const others = coreFour.filter((k) => k !== hero.speciesKey);
    titlePals[0].setSpecies(others[0]);
    titlePals[1].setSpecies(others[1]);
  }

  const fmtTime = (ms) => {
    const s = Math.max(0, Math.floor(ms / 1000));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };

  function setLevelClasses(L) {
    for (let i = 0; i <= 10; i++) body.classList.toggle(`lv${i}`, i <= L);
  }

  function refreshTitleBadges() {
    $('#best-score').textContent = storeData.bestScore ? `${storeData.bestScore} PTS` : '—';
    $('#best-hype').textContent = storeData.bestDopaL > 0.05 ? fmtDopa(storeData.bestDopaL) : '—';
    const revBtn = $('#start-review');
    const n = (storeData.missedIds || []).filter((id) => VD.BY_ID[id]).length;
    revBtn.hidden = n === 0;
    $('#review-count').textContent = String(n);

    $$('.buddy-btn').forEach((b) => {
      b.setAttribute('aria-checked', String(b.dataset.species === hero.speciesKey));
    });
  }

  function showScreen(name) {
    S.screen = name;
    $$('.screen').forEach((s) => s.classList.toggle('is-active', s.id === `screen-${name}`));
    const el = $(`#screen-${name}`);
    if (!S.reduced) {
      tween(240, (k) => {
        el.style.opacity = k;
        el.style.transform = `translateY(${(1 - k) * 14}px)`;
      }).then(() => {
        el.style.transform = '';
      });
    }
    if (name === 'title') {
      setLevelClasses(0);
      S.E = 0.08;
      S.reach = false;
      body.classList.remove('reach');
      refreshTitleBadges();
    }
    requestAnimationFrame(layoutActors);
  }

  // Position BIG Real Chiikawa Characters cleanly inside dedicated 16:9 Stage Areas!
  function layoutActors() {
    hero.begin();
    if (S.settingsOpen) {
      hero.visible = false;
      titlePals.forEach((p) => (p.visible = false));
      crowd.forEach((m) => (m.visible = false));
      return;
    }
    hero.visible = true;

    if (S.screen === 'title') {
      const r = $('#title-stage').getBoundingClientRect();
      const tallBunny = hero.speciesKey === 'bunny';
      const mainScale = clamp(r.height / (tallBunny ? 255 : 225), 0.78, tallBunny ? 1.06 : 1.16);
      hero.S = mainScale;
      hero.place(r.left + r.width / 2, r.bottom - 20);
      hero.lift = 0;
      hero.rot = 0;
      syncTitlePals();
      titlePals.forEach((p, i) => {
        p.visible = true;
        p.S = mainScale * (p.speciesKey === 'bunny' ? 0.72 : 0.80);
        const side = i === 0 ? -1 : 1;
        p.place(r.left + r.width / 2 + side * Math.min(185, r.width * 0.31), r.bottom - 24);
        p.bob = 0.65;
      });
      crowd.forEach((m) => (m.visible = false));
      return;
    }

    if (S.screen === 'play') {
      titlePals.forEach((p) => (p.visible = false));
      const r = stage.getBoundingClientRect();
      const tallBunny = hero.speciesKey === 'bunny';
      // Extra-big centerpiece Chiikawa hero filling the left 16:9 stage!
      hero.S = clamp(r.height / (tallBunny ? 320 : 282), 1.05, tallBunny ? 1.42 : 1.54);
      hero.place(r.left + r.width / 2, r.bottom - 52);
      hero.lift = 0;
      hero.rot = 0;
      crowd.forEach((c, i) => placeCrowd(c, i));
      return;
    }

    // Result / Final Screen: Big celebrating Chiikawa trio on the left stage!
    const stageId = S.screen === 'final' ? '#final-stage' : '#result-stage';
    const rs = $(stageId)?.getBoundingClientRect();
    if (rs && rs.width > 40) {
      const tallBunny = hero.speciesKey === 'bunny';
      const mainScale = clamp(rs.height / (tallBunny ? 340 : 300), 0.82, 1.18);
      hero.S = mainScale;
      hero.place(rs.left + rs.width / 2, rs.bottom - 22);
      hero.setPose('happy');
      syncTitlePals();
      titlePals.forEach((p, i) => {
        p.visible = true;
        p.setPose('happy');
        p.S = mainScale * 0.74;
        const side = i === 0 ? -1 : 1;
        p.place(rs.left + rs.width / 2 + side * Math.min(155, rs.width * 0.30), rs.bottom - 26);
      });
    }
    crowd.forEach((m) => (m.visible = false));
  }

  // ------------------------------------------------------------ NEW JUICY POP-UP EFFECTS!

  // 1) Spiky Manga Starburst Praise Sticker
  function spawnPopSticker(text, x, y, E = 0.5) {
    if (S.reduced || !popupsLayer) return;
    const el = document.createElement('div');
    el.className = 'pop-sticker';
    const palettes = [
      ['#ff7ab6', '#ffd23f'],
      ['#3b6bff', '#3fdcb0'],
      ['#ff4f6d', '#ffd23f'],
      ['#a77bff', '#ff7ab6'],
    ];
    const [c1, c2] = pick(palettes);
    const rot = rand(-14, 14);
    el.style.left = `${clamp(x - 84, 18, innerWidth - 188)}px`;
    el.style.top = `${clamp(y - 66, 118, innerHeight - 168)}px`;
    el.innerHTML = `
      <svg viewBox="-100 -80 200 160" aria-hidden="true">
        <path d="${starPolygonPath(14, 92, 68)}" fill="${c2}" stroke="#1b1d4d" stroke-width="6" stroke-linejoin="round"/>
        <path d="${starPolygonPath(14, 74, 54)}" fill="${c1}" stroke="#1b1d4d" stroke-width="4" stroke-linejoin="round"/>
      </svg>
      <span>${text}</span>
    `;
    popupsLayer.appendChild(el);

    (async () => {
      await tween(
        240,
        (k) => {
          el.style.transform = `scale(${lerp(0.15, 1.08 + E * 0.14, k)}) rotate(${rot}deg)`;
          el.style.opacity = String(Math.min(1, k * 2.5));
        },
        easeOutBack
      );
      await wait(460);
      await tween(
        210,
        (k) => {
          el.style.transform = `translateY(${-26 * k}px) scale(${1.08 * (1 - 0.55 * k)}) rotate(${rot + 6 * k}deg)`;
          el.style.opacity = String(1 - k);
        },
        easeInCubic
      );
      el.remove();
    })();
  }

  // 2) Giant Edge Peek-a-Boo Real Chiikawa Cameo Pop-Ups!
  function spawnPeekCameo(E = 0.4, big = false) {
    if (S.reduced || S.motion < 0.25 || !popupsLayer) return;
    const count = big ? 3 : E > 0.55 ? 2 : 1;
    const candidates = shuffle(ALL_CAST.filter((k) => k !== hero.speciesKey));
    const slots = shuffle(['bottom-left', 'bottom-right', 'left-mid', 'top-right']);

    for (let i = 0; i < count; i++) {
      const sp = candidates[i % candidates.length];
      const meta = VD.SPECIES[sp] || VD.SPECIES.chii;
      const slot = slots[i % slots.length];
      const div = document.createElement('div');
      div.className = 'peek-buddy';
      const cheer = pick(meta.cheers);
      div.innerHTML = `<span class="peek-tag">${cheer}</span><img src="${VD.mascotURI(sp, 'happy')}" alt="">`;
      popupsLayer.appendChild(div);

      let x0 = 0, y0 = 0, x1 = 0, y1 = 0, rot = 0;
      const W = innerWidth;
      const H = innerHeight;
      if (slot === 'bottom-left') {
        x0 = 20; y0 = H + 40; x1 = 26; y1 = H - 178; rot = 12;
      } else if (slot === 'bottom-right') {
        x0 = W - 210; y0 = H + 40; x1 = W - 212; y1 = H - 178; rot = -12;
      } else if (slot === 'left-mid') {
        x0 = -190; y0 = H * 0.36; x1 = 8; y1 = H * 0.36; rot = 18;
      } else {
        x0 = W + 30; y0 = 114; x1 = W - 196; y1 = 124; rot = -15;
      }

      (async () => {
        await wait(i * 95);
        fx.burst(x1 + 90, y1 + 80, { count: 12, kinds: ['star', 'heart', 'spark'], speed: 300, up: 60 });
        await tween(
          250,
          (k) => {
            div.style.left = `${lerp(x0, x1, k)}px`;
            div.style.top = `${lerp(y0, y1, k)}px`;
            div.style.transform = `rotate(${rot * k}deg) scale(${0.7 + 0.3 * k})`;
          },
          easeOutBack
        );
        // Happy wiggle at peak!
        await tween(380, (k) => {
          const wig = Math.sin(k * Math.PI * 3) * 6;
          div.style.transform = `rotate(${rot + wig}deg) translateY(${-Math.abs(Math.sin(k * Math.PI * 2)) * 10}px)`;
        });
        await tween(
          210,
          (k) => {
            div.style.left = `${lerp(x1, x0, k)}px`;
            div.style.top = `${lerp(y1, y0, k)}px`;
            div.style.opacity = String(1 - k * 0.85);
          },
          easeInCubic
        );
        div.remove();
      })();
    }
  }

  // 3) Floating Word-Mastery Pop Pill from Answer Slot
  function spawnWordPop(word, slotEl) {
    if (S.reduced || !popupsLayer || !slotEl) return;
    const c = centerOf(slotEl);
    const pill = document.createElement('div');
    pill.className = 'word-pop-pill';
    pill.textContent = `★ ${word} ★`;
    popupsLayer.appendChild(pill);
    const w = pill.offsetWidth;
    const h = pill.offsetHeight;

    (async () => {
      await tween(
        230,
        (k) => {
          pill.style.left = `${c.x - w / 2}px`;
          pill.style.top = `${c.y - h / 2 - 42 * k}px`;
          pill.style.transform = `scale(${lerp(0.4, 1.12, k)}) rotate(${lerp(6, -2, k)}deg)`;
          pill.style.opacity = String(Math.min(1, k * 3));
        },
        easeOutBack
      );
      await wait(360);
      await tween(
        240,
        (k) => {
          pill.style.top = `${c.y - h / 2 - 42 - 36 * k}px`;
          pill.style.transform = `scale(${1.12 - 0.35 * k})`;
          pill.style.opacity = String(1 - k);
        },
        easeOutCubic
      );
      pill.remove();
    })();
  }

  // 4) Combo Cameo Pop-Up Banner with Real Chiikawa Portrait!
  function spawnComboCameo(combo) {
    if (S.reduced || !popupsLayer || combo < 2) return;
    const st = stage.getBoundingClientRect();
    const palKey = ALL_CAST[(combo + 1) % ALL_CAST.length];
    const banner = document.createElement('div');
    banner.className = 'combo-cameo';
    banner.innerHTML = `<img src="${VD.mascotURI(palKey, 'happy')}" alt=""><b>${combo}x COMBO!</b>`;
    popupsLayer.appendChild(banner);
    const bw = banner.offsetWidth;
    const x = st.left + st.width / 2 - bw / 2;
    const y = st.top + 54;

    (async () => {
      await tween(
        240,
        (k) => {
          banner.style.left = `${x}px`;
          banner.style.top = `${y + (1 - k) * 24}px`;
          banner.style.transform = `scale(${lerp(0.3, 1.06, k)}) rotate(-3deg)`;
        },
        easeOutBack
      );
      await wait(480);
      await tween(200, (k) => {
        banner.style.top = `${y - 24 * k}px`;
        banner.style.opacity = String(1 - k);
      });
      banner.remove();
    })();
  }

  // Build question deck for the chosen mode
  function buildDeck(pack) {
    if (pack === 'review') {
      const items = (storeData.missedIds || []).map((id) => VD.BY_ID[id]).filter(Boolean);
      return shuffle(items).map((it) => VD.makeQuestion(it));
    }
    let pool = VD.KEY_WORDS;
    if (pack === 'reading') pool = VD.READING_WORDS;
    else if (pack === 'mix') pool = VD.ALL_WORDS;

    const pickedCount = Number(($('.pick [aria-checked="true"]') || {}).dataset?.count || 15);
    const shuffled = shuffle(pool);
    const limit = pack === 'key' ? Math.min(pickedCount, pool.length) : Math.min(pickedCount, shuffled.length);
    return shuffled.slice(0, limit).map((it) => VD.makeQuestion(it));
  }

  function basicE(i) {
    return S.N <= 1 ? 1 : 0.14 + 0.86 * (i / (S.N - 1)) ** 1.15;
  }

  function applyLevel(E, { key, bpm } = {}) {
    S.E = E;
    const L = Math.min(10, Math.round(E * 10));
    S.level = L;
    setLevelClasses(L);
    if (key !== undefined) audio.key = key;
    audio.setLevel(L, bpm || 114 + 16 * Math.min(1, E));
    hero.bob = clamp(0.35 + E * 1.1);
    ensureCrowd(E);
  }

  function startGame(pack = 'key', { demo = false } = {}) {
    if (pack === 'review') {
      const valid = (storeData.missedIds || []).filter((id) => VD.BY_ID[id]);
      if (!valid.length) return;
    }
    audio.unlock();
    S.run += 1;
    S.demo = demo;
    S.pack = pack;
    S.questions = buildDeck(pack);
    S.N = S.questions.length;
    S.sessionMissedIds = [];

    while (crowd.length) {
      const m = crowd.pop();
      m.destroy();
      actors.splice(actors.indexOf(m), 1);
    }

    Object.assign(S, {
      endT: 0,
      qi: 0,
      firstTry: 0,
      solved: 0,
      misses: 0,
      combo: 0,
      comboPeak: 0,
      mode: 'basic',
      reach: false,
    });
    body.classList.remove('reach');
    $('#reach-tag').style.transform = 'translateX(-50%) scale(0)';
    showCombo();
    S.dopa = { L: 0, shown: 0, unit: '' };
    $('#dopa').textContent = '0';
    S.extra = { score: 0, solved: 0, misses: 0, end: 0, over: false, deck: [] };

    S.targetMs = Math.ceil((S.N * 10) / 10) * 10 * 1000;
    $('#clock-label').textContent = demo ? 'DEMO' : `GOAL ${fmtTime(S.targetMs)}`;
    $('.clock').classList.remove('over', 'extra', 'hurry');
    $('#ok-total').textContent = `/${S.N}`;

    const pips = $('#pips');
    pips.innerHTML = '';
    pips.classList.toggle('many', S.N > 14);
    for (let i = 0; i < S.N; i++) {
      const sp = document.createElement('span');
      sp.className = 'pip';
      pips.appendChild(sp);
    }
    updateTally();
    audio.key = 0;
    audio.setReach(false);
    audio.play('musicGain', audio.now(), { v: 0.8, ramp: 0.15 });
    audio.startMusic();
    audio.jingle();
    showScreen('play');
    S.startT = performance.now();
    setupQuestion();
  }

  function updateTally() {
    $('#ok').textContent = S.mode === 'extra' ? S.extra.solved : S.solved;
    $('#ng').textContent = S.mode === 'extra' ? S.extra.misses : S.misses;
  }

  function nextExtraQuestion() {
    if (!S.extra.deck.length) {
      S.extra.deck = shuffle(VD.ALL_WORDS).map((it) => VD.makeQuestion(it, { alt: chance(0.65) }));
    }
    return S.extra.deck.pop();
  }

  function renderQuestionDOM(q) {
    const packLabel =
      S.mode === 'extra'
        ? 'EXTRA STAGE'
        : S.pack === 'review'
        ? 'REVIEW'
        : q.set === 'key'
        ? 'KEY WORDS'
        : 'READING VOCAB';
    $('#qtitle').textContent = packLabel;
    $('#qpos').textContent = q.pos;
    $('#qno').textContent = S.mode === 'extra' ? `EX ${S.extra.solved + 1}` : `Q${S.qi + 1}`;

    defText.textContent = q.def;
    answerSlot.textContent = '';
    answerSlot.className = 'answer-slot empty';
    stepLabel.innerHTML = '&nbsp;';
    $('#stamp').style.opacity = 0;

    optButtons.forEach((btn, i) => {
      const choice = q.choices[i];
      btn.disabled = false;
      btn.className = 'opt-btn';
      btn.dataset.word = choice;
      btn.querySelector('.opt-word').textContent = choice;
      btn.querySelector('.opt-key').textContent = String(i + 1);
    });
  }

  async function setupQuestion() {
    S.ready = false;
    const extra = S.mode === 'extra';
    let E;
    if (extra) {
      const tier = Math.floor(S.extra.solved / 3);
      E = 1 + Math.min(0.5, tier * 0.1);
      applyLevel(E, { key: 2 + Math.min(tier, 5), bpm: 134 + tier * 5 });
      S.q = nextExtraQuestion();
    } else {
      E = basicE(S.qi);
      const isLast = S.qi === S.N - 1 && S.N >= 4;
      applyLevel(E, { key: isLast ? 2 : 0 });
      S.q = S.questions[S.qi];
    }

    S.wrongInQ = false;
    S.qMisses = 0;
    $$('.pip').forEach((pp, i) => pp.classList.toggle('now', !extra && i === S.qi));
    renderQuestionDOM(S.q);

    const isLastBasic = !extra && S.qi === S.N - 1 && S.N >= 4;
    const isHalfway = !extra && S.N >= 8 && S.qi === Math.floor(S.N / 2);
    const run = S.run;

    if (extra) {
      if (S.extra.solved > 0 && S.extra.solved % 3 === 0) cutin(`SPEED UP! EX ${S.extra.solved + 1}`, E);
    } else if (isLastBasic) {
      cutin('FINAL QUESTION!', E);
    } else if (isHalfway) {
      cutin('HALFWAY THERE!', E);
    } else if (S.qi === 0) {
      cutin('READY · POP!', 0.35);
    }

    await cardEnter(E);
    if (S.screen !== 'play' || run !== S.run) return;

    if (isLastBasic && !S.reach) startReach();

    S.ready = true;
    armCombo();

    if (S.demo) {
      const delay = extra ? 620 : 850;
      setTimeout(() => {
        if (!S.demo || !S.ready || S.run !== run) return;
        const rightIdx = S.q.choices.indexOf(S.q.word);
        if (rightIdx >= 0) pickOption(rightIdx);
      }, delay);
    }
  }

  async function cardEnter(E) {
    if (S.reduced) {
      card.style.transform = '';
      card.style.opacity = 1;
      return;
    }
    await tween(
      250,
      (k) => {
        card.style.transform = `translateY(${(1 - k) * -32}px) scale(${0.92 + 0.08 * k})`;
        card.style.opacity = Math.min(1, k * 2.5);
      },
      easeOutBack
    );
    card.style.transform = '';
    card.style.opacity = 1;
  }

  function pressVisual(btn) {
    if (!btn) return;
    btn.classList.add('press');
    setTimeout(() => btn.classList.remove('press'), 115);
  }

  function pickOption(idx) {
    if (S.screen !== 'play' || !S.ready) return;
    const btn = optButtons[idx];
    if (!btn || btn.disabled) return;
    pressVisual(btn);

    const q = S.q;
    const chosen = q.choices[idx];
    const isCorrect = chosen === q.word;
    audio.keyTap(S.combo);
    const from = centerOf(btn);
    const to = centerOf(answerSlot);

    // Immediate tap pop burst right under the player's finger!
    if (!S.reduced) {
      fx.ring(from.x, from.y, { color: isCorrect ? '#3fdcb0' : '#a77bff', radius: 72, width: 6, life: 0.32 });
      fx.burst(from.x, from.y, {
        count: isCorrect ? 18 : 8,
        kinds: isCorrect ? ['star', 'spark', 'confetti'] : ['puff'],
        speed: 320,
        up: 70,
        life: 0.55,
      });
    }

    if (isCorrect) {
      S.ready = false;
      optButtons.forEach((b) => (b.disabled = true));
      btn.classList.add('correct-picked');
      addCombo();
      answerSlot.className = 'answer-slot ok pending';
      answerSlot.textContent = chosen;
      bumpDopa(answerSlot);

      if (S.reduced) {
        answerSlot.classList.remove('pending');
        onCorrect();
      } else {
        hero.carry(from, to, chosen, {
          E: S.E,
          bad: false,
          onGrab: () => audio.grab(),
          onPlace: () => {
            audio.place();
            answerSlot.classList.remove('pending');
            onCorrect();
          },
        });
      }
    } else {
      btn.disabled = true;
      btn.classList.add('wrong-picked');
      btn.querySelector('.opt-key').textContent = '×';
      breakCombo();
      S.wrongInQ = true;
      S.qMisses += 1;
      if (S.mode === 'extra') S.extra.misses += 1;
      else S.misses += 1;
      updateTally();

      answerSlot.className = 'answer-slot bad pending';
      answerSlot.textContent = chosen;

      if (S.reduced) {
        answerSlot.classList.remove('pending');
        onWrong(chosen);
      } else {
        hero.carry(from, to, chosen, {
          E: S.E,
          bad: true,
          onGrab: () => audio.grab(),
          onPlace: () => {
            audio.place();
            answerSlot.classList.remove('pending');
            onWrong(chosen);
          },
        });
      }
    }
  }

  function popEl(el, amount = 0.5, dur = 300) {
    if (S.reduced || !el) return;
    tween(
      dur,
      (k) => {
        el.style.transform = `scale(${1 + amount * (1 - k) ** 2})`;
      },
      easeOutCubic
    ).then(() => {
      el.style.transform = '';
    });
  }

  function burstKinds(E) {
    const k = ['confetti', 'star', 'heart'];
    if (E > 0.12) k.push('mini');
    if (E > 0.3) k.push('spark', 'spark', 'leaf');
    if (E > 0.5) k.push('coin', 'mini');
    return k;
  }

  function onWrong() {
    const E = S.E;
    audio.wrong(E);
    armCombo();
    giveHelp();

    if (S.reduced) {
      setTimeout(() => {
        if (S.ready) {
          answerSlot.textContent = '';
          answerSlot.className = 'answer-slot empty';
        }
      }, 650);
      return;
    }

    const c = centerOf(answerSlot);
    tween(340, (k) => {
      answerSlot.style.transform = `translateX(${Math.sin(k * 28) * 7 * (1 - k)}px)`;
    }).then(() => {
      answerSlot.style.transform = '';
      if (S.ready) {
        answerSlot.textContent = '';
        answerSlot.className = 'answer-slot empty';
      }
    });

    const h = hero.headCenter;
    fx.ring(h.x, h.y, { color: '#a77bff', radius: 64, width: 6 });
    hero.hurt(E, c, { audio });
    crowd.forEach((m) => {
      m.setFace('teary', 'o');
      m.sq.kick(-2.2);
      setTimeout(() => m.resetFace(), 600);
    });
  }

  function giveHelp() {
    const q = S.q;
    if (!q) return;
    if (S.qMisses === 1) {
      stepLabel.innerHTML = '<b>Almost!</b> Read the definition carefully and pick another word.';
      return;
    }
    if (q.clueSpan && q.def.includes(q.clueSpan)) {
      const idx = q.def.indexOf(q.clueSpan);
      const before = q.def.slice(0, idx);
      const after = q.def.slice(idx + q.clueSpan.length);
      defText.innerHTML = '';
      defText.appendChild(document.createTextNode(before));
      const hl = document.createElement('span');
      hl.className = 'clue-hl';
      hl.textContent = q.clueSpan;
      defText.appendChild(hl);
      defText.appendChild(document.createTextNode(after));
      if (!S.reduced) {
        setTimeout(() => {
          if (S.ready && hl.isConnected) hero.point(centerOf(hl));
        }, 420);
      }
    }
    stepLabel.innerHTML = `<span class="help-pill">Clue: ${q.hint}</span>`;
    audio.play('blip', audio.now(), { m: 81, v: 0.09 });
  }

  function startReach() {
    S.reach = true;
    body.classList.add('reach');
    const tag = $('#reach-tag');
    tween(
      S.reduced ? 1 : 400,
      (k) => {
        if (S.reach) tag.style.transform = `translateX(-50%) scale(${k})`;
      },
      easeOutBack
    );
    audio.setReach(true);
    if (!S.reduced) hero.reachPose(true);
    crowd.forEach((m) => m.setPose('happy'));
  }

  function endReach() {
    S.reach = false;
    body.classList.remove('reach');
    $('#reach-tag').style.transform = 'translateX(-50%) scale(0)';
    audio.setReach(false);
    hero.reachPose(false);
    crowd.forEach((m) => m.resetFace());
  }

  const PRAISE = [
    ['YAHA!', 'SPOT ON!', 'NICE POP!', 'GREAT!'],
    ['AWESOME!', 'BRILLIANT!', 'SUPER!', 'FANTASTIC!'],
    ['GENIUS!', 'UNSTOPPABLE!', 'PERFECT!', 'LEGENDARY!'],
  ];
  let lastPraise = '';
  function praiseWord(E) {
    const list = PRAISE[E >= 0.72 ? 2 : E >= 0.36 ? 1 : 0].filter((w) => w !== lastPraise);
    lastPraise = pick(list);
    return lastPraise;
  }

  async function onCorrect() {
    const E = S.E;
    const wasReach = S.reach;
    if (wasReach) endReach();
    const extra = S.mode === 'extra';
    const q = S.q;

    if (!S.demo) {
      if (S.wrongInQ) {
        if (!S.sessionMissedIds.includes(q.id)) S.sessionMissedIds.push(q.id);
        if (!storeData.missedIds.includes(q.id)) storeData.missedIds.push(q.id);
      } else if (S.pack === 'review') {
        storeData.missedIds = (storeData.missedIds || []).filter((id) => id !== q.id);
      }
      saveStore();
    }

    let gained = 0;
    if (extra) {
      gained = extraPoints(S.extra.solved);
      S.extra.solved += 1;
      S.extra.score += gained;
    } else {
      S.solved += 1;
      if (!S.wrongInQ) S.firstTry += 1;
    }
    updateTally();

    if (!extra) {
      const pip = $$('.pip')[S.qi];
      if (pip) {
        pip.classList.remove('now');
        pip.classList.add('done');
        const cols = ['#3b6bff', '#3fdcb0', '#ff5a4f', '#ffd23f'];
        if (E > 0.85) pip.classList.add('rainbow');
        else pip.style.setProperty('--c', cols[Math.min(3, Math.floor(E * 4.5))]);
        popEl(pip, 1.2);
      }
    }

    popEl(answerSlot, 0.38 + E * 0.25);
    stepLabel.innerHTML = `<b>✓</b> ${q.example}`;
    audio.speakWord(q.word);

    if (gained) pointsPop(gained);
    if (wasReach) audio.reachHit();
    else audio.clear(E);

    hanamaru(E);
    const lastBasic = !extra && S.qi === S.N - 1;
    celebrate(E, wasReach || lastBasic, q.word);

    if (wasReach || (S.combo >= 3 && S.combo % 3 === 0)) {
      cutin(`${S.combo}x STREAK! ${praiseWord(E)}`, E);
    }

    if (lastBasic) {
      await wait(1000);
      await finale();
      return;
    }

    const run = S.run;
    await wait(extra ? 640 : lerp(820, 1180, clamp(E)));
    if (S.screen !== 'play' || run !== S.run || (extra && S.extra.over)) return;
    if (!extra) S.qi += 1;
    setupQuestion();
  }

  function celebrate(E, big, word) {
    const r = card.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height * 0.52;
    const W = innerWidth;
    const H = innerHeight;
    S.busyUntil = performance.now() + 900;
    if (S.reduced) {
      hero.setPose('happy');
      setTimeout(() => hero.resetFace(), 700);
      return;
    }

    // Hero + Stage Pals celebrate!
    hero.celebrate(Math.min(1, E), { big: E > 0.45 || big, audio });
    crowd.forEach((m, i) => setTimeout(() => m.celebrate(Math.min(1, E), { big: E > 0.75, bubble: i === 0 }), 55 * (i + 1)));

    // Multi-Layer Pop-Up Effects! (Docked cleanly below top HUD & clear of definition text)
    const stRect = stage.getBoundingClientRect();
    spawnWordPop(word, answerSlot);
    spawnPopSticker(praiseWord(E), stRect.right - 98, stRect.top + 110, E);
    spawnPeekCameo(E, big);

    // Double Shockwave Rings + Real Mini Chiikawa Sticker Fountain!
    const n = Math.round(28 + 82 * Math.min(1.2, E) + (big ? 50 : 0));
    fx.burst(cx, cy, { count: n, speed: 520 + 480 * E, kinds: burstKinds(E), up: 260, life: 0.72 });
    fx.ring(cx, cy, { color: '#ffd23f', radius: 135 + 190 * E, width: 11, life: 0.45 });
    fx.ring(cx, cy, { color: '#ff7ab6', radius: 95 + 140 * E, width: 8, life: 0.36 });

    if (E > 0.2) {
      fxBack.burst(cx, cy, { count: Math.round(85 * Math.min(1.2, E)), speed: 880 + 380 * E, kinds: burstKinds(E), up: 360 });
      fx.streamers(W, H, Math.round(3 + 6 * E));
    }
    if (E > 0.42 || S.combo >= 3) {
      fxBack.fireworks(W, H, Math.round(2 + 5 * E) + (big ? 4 : 0), 0.06, 0.36);
      S.flash = Math.max(S.flash, 0.2 * E);
    }
    if (E > 0.55) {
      fxBack.rain(W, Math.round(22 + 32 * E), { kinds: ['confetti', 'star', 'mini', 'heart', 'coin'] });
    }
    if (E > 0.7 || big) parade(E, big);
    if (big) {
      S.flash = 0.85;
      fx.burst(cx, cy, { count: 52, speed: 920, kinds: ['spark', 'star', 'coin', 'mini'], up: 140, life: 0.65 });
    }
    S.shake = Math.max(S.shake, 3 + 7 * E + (big ? 5 : 0));
    tween(240, (k) => {
      card.style.transform = `scale(${1 + Math.sin(k * Math.PI) * 0.036 * E})`;
    }).then(() => {
      card.style.transform = '';
    });
  }

  function hanamaru(E, el = $('#stamp')) {
    const flower = E >= 0.38;
    const size = flower ? 146 : 114;
    const N = 11;
    const R = 58;
    let spiral = '';
    const turns = flower ? 2.3 : 1.12;
    for (let i = 0; i <= 90; i++) {
      const t = i / 90;
      const a = -1.9 + t * turns * Math.PI * 2;
      const r = flower ? 9 + t * 29 : 44 + t * 7 + Math.sin(t * 9) * 1.2;
      spiral += `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
    }
    let petals = '';
    for (let i = 0; i < N; i++) {
      const a0 = (i / N) * Math.PI * 2;
      const a1 = ((i + 1) / N) * Math.PI * 2;
      const p0 = [Math.cos(a0) * R * 0.78, Math.sin(a0) * R * 0.78];
      const p1 = [Math.cos(a1) * R * 0.78, Math.sin(a1) * R * 0.78];
      const m = [Math.cos((a0 + a1) / 2) * R * 1.12, Math.sin((a0 + a1) / 2) * R * 1.12];
      petals += `${i ? '' : `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)}`}Q${m[0].toFixed(1)} ${m[1].toFixed(1)} ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`;
    }
    const stroke = E > 0.75 ? 'url(#rb)' : '#ff4f6d';
    el.style.cssText = `width:${size}px;height:${size}px;opacity:1;right:${flower ? 10 : 16}px;top:${flower ? 30 : 42}px`;
    el.innerHTML = `<svg viewBox="-70 -70 140 140" width="100%" height="100%">
      <defs><linearGradient id="rb" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stop-color="#ff4f6d"/><stop offset=".35" stop-color="#ffb000"/>
        <stop offset=".65" stop-color="#3fdcb0"/><stop offset="1" stop-color="#3b6bff"/>
      </linearGradient></defs>
      <path class="sp" d="${spiral}" fill="none" stroke="${stroke}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
      ${flower ? `<path class="pt" d="${petals}" fill="none" stroke="${stroke}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
    </svg>`;
    const paths = [...el.querySelectorAll('path')];
    paths.forEach((p) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = S.reduced ? 0 : len;
      p.dataset.len = len;
    });
    if (S.reduced) {
      setTimeout(() => (el.style.opacity = 0), 850);
      return;
    }
    const drawDur = 240 + (flower ? 100 : 0);
    const token = String(Number(el.dataset.token || 0) + 1);
    el.dataset.token = token;
    const mine = () => el.dataset.token === token;
    tween(
      drawDur,
      (k) => {
        if (!mine()) return;
        const a = Math.min(1, k * (flower ? 1.6 : 1));
        paths[0].style.strokeDashoffset = paths[0].dataset.len * (1 - a);
        if (paths[1]) paths[1].style.strokeDashoffset = paths[1].dataset.len * (1 - clamp((k - 0.4) / 0.6));
        el.style.transform = `rotate(${-20 + 20 * k}deg) scale(${1.32 - 0.32 * k})`;
      },
      easeOutCubic
    ).then(async () => {
      if (!mine()) return;
      if (E > 0.75) {
        tween(
          850,
          (k) => {
            if (mine()) el.style.transform = `rotate(${k * 360}deg)`;
          },
          easeOutQuint
        );
      }
      await wait(680);
      await tween(190, (k) => {
        if (mine()) el.style.opacity = 1 - k;
      });
    });
  }

  function cutin(text, E) {
    if (S.reduced) return;
    audio.cutin();
    const r = $('#app').getBoundingClientRect();
    const band = document.createElement('div');
    band.className = 'cutin-band';
    const h = 58 + 22 * Math.min(1, E);
    const palettes = [
      ['#3b6bff', '#5b8cff'],
      ['#ff7ab6', '#ff9ccc'],
      ['#ffb000', '#ffd23f'],
      ['#1b1d4d', '#3b3f8f'],
    ];
    const pal = palettes[Math.min(3, Math.floor(E * 3.6))];
    band.style.cssText = `top:${r.top + r.height * 0.24 - h / 2}px;height:${h}px;--c1:${pal[0]};--c2:${pal[1]}`;
    band.innerHTML = `<div class="band-bg"></div><div class="band-text" style="font-size:${clamp(28 + 14 * Math.min(1, E), 26, 44)}px">${text}</div>`;
    $('#cutins').appendChild(band);
    const rot = -5;
    (async () => {
      await tween(
        220,
        (k) => {
          band.style.transform = `translateX(${(1 - k) * 110}%) rotate(${rot}deg) scaleY(${0.6 + 0.4 * k})`;
        },
        easeOutBack
      );
      await wait(340 + 130 * Math.min(1, E));
      await tween(
        185,
        (k) => {
          band.style.transform = `translateX(${-k * 110}%) rotate(${rot}deg)`;
        },
        easeInCubic
      );
      band.remove();
    })();
  }

  function bumpDopa(el) {
    const prev = S.dopa.L;
    const base =
      S.mode === 'extra'
        ? extraProblemGain(S.extra.solved)
        : basicDopaL((S.qi + 1) / S.N) - basicDopaL(S.qi / S.N);
    S.dopa.L = addDopa(prev, base, S.combo);
    if (!S.demo && S.dopa.L > (storeData.bestDopaL || 0)) {
      storeData.bestDopaL = S.dopa.L;
      saveStore();
    }
    const E = S.E;
    if (!S.reduced) {
      const gain = S.dopa.L + Math.log10(Math.max(1e-6, 1 - 10 ** (prev - S.dopa.L)));
      const c = centerOf(el);
      fx.text(c.x + 70, c.y - 46, `+${10 ** gain < 1 ? 1 : fmtDopa(gain)} HYPE`, {
        color: pick(['#ffd23f', '#ff7ab6', '#3fdcb0']),
        size: 20 + 8 * Math.min(1, E),
        vy: -130,
      });
    }
    popEl($('#dopa-box'), 0.22 + 0.2 * Math.min(1, E), 260);
  }

  function armCombo() {
    S.comboLimit = COMBO_WINDOW_MS;
    S.comboEnd = performance.now() + S.comboLimit;
  }

  function addCombo() {
    S.combo += 1;
    S.comboPeak = Math.max(S.comboPeak, S.combo);
    showCombo();
    if (S.combo < 2) return;
    const box = $('#combo-box');
    popEl(box, 0.28 + 0.24 * Math.min(1, S.E), 240);
    spawnComboCameo(S.combo);

    if (!comboMilestone(S.combo)) return;
    audio.unit(Math.min(1, 0.35 + S.combo / 40));
    if (S.reduced) return;
    const c = centerOf(box);
    fx.burst(c.x, c.y, { count: 24 + Math.min(35, S.combo), kinds: ['star', 'spark', 'confetti', 'mini'], speed: 400, up: 90 });
    fx.ring(c.x, c.y, { color: '#ff7ab6', radius: 70 + Math.min(70, S.combo * 2), width: 7 });
  }

  function breakCombo(timeout = false) {
    const had = S.combo;
    S.combo = 0;
    showCombo();
    if (had < 3) return;
    audio.play('blip', audio.now(), { m: 60, v: 0.07 });
    if (S.reduced) return;
    const c = centerOf($('#combo-box'));
    fx.text(c.x + 20, c.y + 20, timeout ? `${had} COMBO END` : `${had} COMBO`, {
      color: '#b9bbd9',
      size: 16,
      vy: 40,
      life: 0.8,
    });
  }

  function showCombo() {
    const box = $('#combo-box');
    const on = S.combo >= 2;
    box.classList.toggle('on', on);
    if (!on) return;
    $('#combo').textContent = S.combo;
    const max = comboMaxed(S.combo);
    $('#combo-mult').textContent = max ? 'HYPE x2 MAX!' : `HYPE x${comboMult(S.combo).toFixed(2)}`;
    box.classList.toggle('hot', max);
  }

  function tickCombo(t) {
    if (S.screen !== 'play' || S.combo < 2) return;
    const left = S.comboEnd - t;
    if (!S.ready) {
      S.comboEnd = t + Math.max(left, 0);
      return;
    }
    if (left <= 0) {
      breakCombo(true);
      return;
    }
    const k = clamp(left / S.comboLimit);
    $('#combo-bar').style.transform = `scaleX(${k.toFixed(3)})`;
    $('#combo-box').classList.toggle('hurry', k < 0.28);
  }

  function pointsPop(points) {
    if (S.reduced) return;
    const r = card.getBoundingClientRect();
    fx.text(r.left + r.width / 2, r.top + 24, `+${points} PTS!`, {
      color: '#ffd23f',
      size: 32 + Math.min(22, Math.log2(points / 10) * 4),
      vy: -150,
      life: 1.1,
    });
  }

  function unitSlam(label) {
    const E = S.E;
    audio.unit(E);
    if (S.reduced) return;
    const box = $('#dopa-box').getBoundingClientRect();
    const r = stage.getBoundingClientRect();
    const el = document.createElement('div');
    el.className = 'unit-slam';
    const big = E > 0.35 && label !== '100!';
    const size = big ? 58 + 34 * Math.min(1, E) : 34;
    el.style.fontSize = `${size}px`;
    el.textContent = label;
    $('#cutins').appendChild(el);
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const x0 = big ? r.left + r.width / 2 - w / 2 : box.left + box.width / 2 - w / 2;
    const y0 = big ? r.top + r.height * 0.32 - h / 2 : box.bottom + 6;
    el.style.left = `${x0}px`;
    el.style.top = `${y0}px`;
    if (big) {
      const c = { x: x0 + w / 2, y: y0 + h / 2 };
      fx.burst(c.x, c.y, { count: 28 + 38 * E, kinds: ['coin', 'star', 'spark', 'mini'], speed: 580 });
      fx.ring(c.x, c.y, { color: '#ffd23f', radius: 175, width: 11 });
      S.shake = Math.max(S.shake, 6);
    }
    (async () => {
      await tween(
        big ? 260 : 190,
        (k) => {
          el.style.transform = `scale(${lerp(big ? 3.0 : 1.8, 1, k)}) rotate(${lerp(-18, -4, k)}deg)`;
          el.style.opacity = Math.min(1, k * 2);
        },
        easeOutBack
      );
      await wait(big ? 480 : 360);
      const tx = box.left + box.width / 2 - (x0 + w / 2);
      const ty = box.top + box.height / 2 - (y0 + h / 2);
      await tween(
        240,
        (k) => {
          el.style.transform = `translate(${tx * k}px, ${ty * k}px) scale(${1 - 0.8 * k}) rotate(-4deg)`;
          el.style.opacity = 1 - k * 0.6;
        },
        easeInCubic
      );
      el.remove();
      popEl($('#dopa-box'), 0.35, 300);
    })();
  }

  function crowdSpeciesOrder() {
    return ALL_CAST.filter((k) => k !== hero.speciesKey);
  }

  function ensureCrowd(E) {
    const want = [];
    if (E >= 0.22) want.push({ i: 0, side: -1, s: 0.76 });
    if (E >= 0.45) want.push({ i: 1, side: 1, s: 0.76 });
    if (E >= 0.72) want.push({ i: 2, side: -1.85, s: 0.60 }, { i: 3, side: 1.85, s: 0.60 });
    if (S.reduced || S.motion < 0.4) want.length = 0;

    while (crowd.length > want.length) {
      const m = crowd.pop();
      m.destroy();
      actors.splice(actors.indexOf(m), 1);
    }
    const pals = crowdSpeciesOrder();
    for (let i = crowd.length; i < want.length; i++) {
      const w = want[i];
      const m = new VD.Mascot(backLayer, {
        scale: w.s,
        species: pals[w.i % pals.length],
        front: frontLayer,
      });
      m.side = w.side;
      m.bob = 0.9;
      crowd.push(m);
      actors.splice(actors.indexOf(hero), 0, m);
      placeCrowd(m, i);
      const home = { ...m.home };
      m.place(home.x + (w.side < 0 ? -120 : 120), home.y);
      m.hop(55, 420, { to: home }).then(() => m.place(home.x, home.y));
    }
  }

  function placeCrowd(m) {
    if (S.screen !== 'play') {
      m.visible = false;
      return;
    }
    m.visible = true;
    const r = stage.getBoundingClientRect();
    const outer = Math.abs(m.side) > 1.5;
    const off = outer ? 0.13 : 0.22;
    const x = m.side < 0 ? r.left + r.width * off : r.right - r.width * off;
    const y = r.bottom - (outer ? 112 : 58);
    m.place(x, y);
  }

  async function parade(E, big) {
    if (actors.length > 12 || S.motion < 0.45) return;
    const r = stage.getBoundingClientRect();
    const n = Math.round(3 + 3 * Math.min(1, E) + (big ? 2 : 0));
    const dir = chance(0.5) ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const m = new VD.Mascot(backLayer, {
        scale: 0.54 + rand(0, 0.14),
        species: ALL_CAST[i % ALL_CAST.length],
        front: frontLayer,
      });
      const y = r.bottom - rand(24, 90);
      const x0 = dir > 0 ? -90 - i * 88 : innerWidth + 90 + i * 88;
      m.place(x0, y);
      m.setPose('happy');
      actors.push(m);
      (async () => {
        const x1 = dir > 0 ? innerWidth + 100 : -100;
        const hops = 6 + Math.floor(rand(0, 3));
        for (let k = 1; k <= hops; k++) {
          const tx = lerp(x0, x1, k / hops);
          await m.hop(34 + rand(0, 36), 280 + rand(0, 70), {
            to: { x: tx, y },
            spin: chance(0.22) ? 360 * dir : 0,
          });
        }
        m.destroy();
        const idx = actors.indexOf(m);
        if (idx >= 0) actors.splice(idx, 1);
      })();
    }
  }

  function bigStamp(text) {
    const el = document.createElement('div');
    el.className = 'unit-slam';
    el.style.fontSize = `${Math.min(104, innerWidth * 0.14)}px`;
    el.style.color = '#ff7ab6';
    el.textContent = text;
    $('#cutins').appendChild(el);
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    el.style.left = `${innerWidth / 2 - w / 2}px`;
    el.style.top = `${innerHeight * 0.24 - h / 2}px`;
    (async () => {
      await tween(
        320,
        (k) => {
          el.style.transform = `scale(${lerp(3.6, 1, k)}) rotate(${lerp(-22, -5, k)}deg)`;
          el.style.opacity = Math.min(1, k * 2);
        },
        easeOutBack
      );
      await wait(1400);
      await tween(260, (k) => {
        el.style.opacity = 1 - k;
        el.style.transform = `scale(${1 + k * 0.26}) rotate(-5deg)`;
      });
      el.remove();
    })();
  }

  async function finale() {
    const run = S.run;
    S.ready = false;
    S.endT = performance.now();
    const W = innerWidth;
    const H = innerHeight;
    audio.finale();
    await wait(110);
    if (!S.reduced) {
      S.flash = 1;
      fxBack.fireworks(W, H, 10, 0.06, 0.45);
      fx.streamers(W, H, 14);
      fxBack.rain(W, 75, { kinds: ['confetti', 'star', 'mini', 'heart', 'coin'] });
      fx.burst(W / 2, H * 0.42, {
        count: 80,
        speed: 1150,
        kinds: ['confetti', 'star', 'spark', 'coin', 'mini'],
        up: 300,
        life: 0.75,
      });
      spawnPeekCameo(1, true);

      const giant = new VD.Mascot(backLayer, {
        scale: Math.min(2.15, H / 260),
        species: hero.speciesKey,
        front: frontLayer,
      });
      actors.push(giant);
      giant.place(W / 2, H + 320);
      giant.setPose('happy');
      const y0 = giant.y;
      const y1 = H - 24;
      await tween(
        640,
        (k) => {
          giant.y = lerp(y0, y1, k);
          giant.ground = giant.y;
        },
        easeOutBack
      );
      bigStamp('STAGE CLEAR!');
      S.shake = 14;
      for (let i = 0; i < 3; i++) {
        await tween(240, (k) => {
          giant.lift = Math.sin(k * Math.PI) * 54;
          giant.rot = Math.sin(k * Math.PI * 2) * 6;
        });
        giant.lift = 0;
        giant.rot = 0;
        giant.sq.value = 0.85;
      }
      parade(1, true);
      await wait(840);
      fxBack.fireworks(W, H, 6, 0.06, 0.35);
      await tween(
        440,
        (k) => {
          giant.y = lerp(y1, y0, k);
          giant.ground = giant.y;
        },
        easeInCubic
      );
      giant.destroy();
      const idx = actors.indexOf(giant);
      if (idx >= 0) actors.splice(idx, 1);
    } else {
      await wait(700);
    }
    if (run === S.run) showResult();
  }

  function countUp(el, to, dur, from = 0) {
    if (S.reduced) {
      el.textContent = to.toLocaleString('en-US');
      return;
    }
    let lastV = -1;
    tween(
      dur,
      (k) => {
        const v = Math.round(lerp(from, to, k));
        if (v !== lastV) {
          el.textContent = v.toLocaleString('en-US');
          lastV = v;
          if (v % 5 === 0 || to > 400) {
            audio.play('blip', audio.now(), { m: 72 + Math.floor((v / Math.max(1, to)) * 24), v: 0.06 });
          }
        }
      },
      easeOutCubic
    ).then(() => {
      audio.clear(1);
      const c = centerOf(el);
      fx.burst(c.x, c.y, { count: 44, kinds: ['confetti', 'star', 'coin', 'mini'], speed: 680, up: 200, life: 0.65 });
      hero.celebrate(1, { big: true, audio });
    });
  }

  function showResult() {
    if (S.demo) {
      S.demo = false;
      audio.stopMusic();
      showScreen('title');
      return;
    }
    const rate = S.firstTry / Math.max(1, S.N);
    if (S.solved > 0 && window.hcyMarkGameCleared) window.hcyMarkGameCleared('u4_vocab_pop', 'Vocab Pop! Save the Earth');
    if (BASIC_SCORE > (storeData.bestScore || 0)) {
      storeData.bestScore = BASIC_SCORE;
      saveStore();
    }
    $('#r-score').textContent = String(BASIC_SCORE);
    $('#r-ok').textContent = `${S.solved} / ${S.N}`;
    $('#r-ng').textContent = String(S.misses);
    $('#r-rate').textContent = `${Math.round(rate * 100)}%`;
    const elapsed = S.endT - S.startT;
    $('#r-time').textContent = fmtTime(elapsed);
    $('#r-dopa').textContent = fmtDopa(S.dopa.L);

    const isReview = S.pack === 'review';
    const extraUnlocked = rate >= 0.8 && !isReview;
    $('#result-title').textContent = isReview ? 'REVIEW COMPLETE!' : 'STAGE CLEAR!';
    const un = $('#r-unlock');
    un.textContent = isReview
      ? S.sessionMissedIds.length
        ? `${S.sessionMissedIds.length} word(s) still need another look!`
        : 'All reviewed words cleared on the first try!'
      : extraUnlocked
      ? '★ 80%+ First-Try! 90s EXTRA STAGE Unlocked! ★'
      : 'Get 80%+ First-Try Accuracy to unlock the 90s Extra Stage!';
    un.classList.toggle('yes', extraUnlocked);
    $('#go-extra').hidden = !extraUnlocked;

    const missedLeft = (storeData.missedIds || []).filter((id) => VD.BY_ID[id]).length;
    const revBtn = $('#go-review');
    revBtn.hidden = missedLeft === 0;
    revBtn.textContent = `Review Missed (${missedLeft})`;

    audio.play('musicGain', audio.now(), { v: 0.52, ramp: 0.6 });
    showScreen('result');
    countUp($('#r-score'), BASIC_SCORE, 850);
  }

  function startExtra() {
    S.run += 1;
    S.mode = 'extra';
    S.extra = { score: 0, solved: 0, misses: 0, end: 0, over: false, deck: [] };
    S.combo = 0;
    showCombo();
    $('.clock').classList.add('extra');
    $('#clock-label').textContent = 'LEFT';
    $('#ok-total').textContent = '';
    $('#pips').innerHTML = '';
    updateTally();
    audio.play('musicGain', audio.now(), { v: 0.8, ramp: 0.2 });
    showScreen('play');
    S.extra.end = performance.now() + EXTRA_MS + 800;
    audio.gong();
    cutin('EXTRA STAGE! 90s', 1);
    S.flash = 0.75;
    setupQuestion();
  }

  async function endExtra() {
    const run = S.run;
    S.extra.over = true;
    S.ready = false;
    if (S.reach) endReach();
    audio.gong();
    bigStamp("TIME'S UP!");
    S.flash = 0.6;
    await wait(1600);
    if (run !== S.run) return;

    const total = BASIC_SCORE + S.extra.score;
    if (total > (storeData.bestScore || 0)) {
      storeData.bestScore = total;
      saveStore();
    }
    $('#f-score').textContent = String(BASIC_SCORE);
    $('#f-break').textContent = `Base 100 + Extra ${S.extra.score.toLocaleString('en-US')}`;
    $('#f-ok').textContent = `${S.extra.solved} words`;
    $('#f-ng').textContent = String(S.extra.misses);
    $('#f-combo').textContent = `${S.comboPeak}x`;
    $('#f-time').textContent = fmtTime(S.endT - S.startT);
    $('#f-dopa').textContent = fmtDopa(S.dopa.L);

    const missedLeft = (storeData.missedIds || []).filter((id) => VD.BY_ID[id]).length;
    const fRev = $('#f-review');
    fRev.hidden = missedLeft === 0;
    fRev.textContent = `Review Missed (${missedLeft})`;

    audio.play('musicGain', audio.now(), { v: 0.5, ramp: 0.5 });
    showScreen('final');
    countUp($('#f-score'), total, 1100, BASIC_SCORE);
  }

  function bindEvents() {
    $$('.buddy-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.unlock();
        const sp = btn.dataset.species;
        storeData.species = sp;
        saveStore();
        hero.setSpecies(sp);
        syncTitlePals();
        layoutActors();
        refreshTitleBadges();
        audio.keyTap(2);
        hero.celebrate(0.45, { variant: 'hop', audio });
        const c = centerOf(btn);
        fx.burst(c.x, c.y, { count: 18, kinds: ['star', 'confetti', 'mini'], speed: 320, up: 90 });
        fx.ring(c.x, c.y, { color: '#ffd23f', radius: 68, width: 6 });
      });
    });

    $('#start-key').addEventListener('click', () => startGame('key'));
    $('#start-reading').addEventListener('click', () => startGame('reading'));
    $('#start-mix').addEventListener('click', () => startGame('mix'));
    $('#start-review').addEventListener('click', () => startGame('review'));

    $('#home-btn').addEventListener('click', () => {
      S.run += 1;
      S.ready = false;
      S.demo = false;
      if (S.reach) endReach();
      audio.stopMusic();
      showScreen('title');
    });

    $('#mute').addEventListener('click', () => {
      audio.unlock();
      S.muted = !S.muted;
      audio.setMuted(S.muted);
      $('#mute').setAttribute('aria-pressed', String(S.muted));
      syncSettingsUI();
    });

    $('#voice-btn').addEventListener('click', () => {
      audio.unlock();
      audio.voiceOn = !audio.voiceOn;
      storeData.voice = audio.voiceOn;
      saveStore();
      $('#voice-btn').setAttribute('aria-pressed', String(!audio.voiceOn));
      syncSettingsUI();
    });

    $('#speak-def').addEventListener('click', () => {
      audio.unlock();
      if (S.q && window.speechSynthesis) {
        try {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(S.q.def);
          u.lang = 'en-GB';
          u.rate = 0.96;
          window.speechSynthesis.speak(u);
        } catch (_) {}
      }
    });

    optButtons.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        if (S.demo) {
          S.demo = false;
          S.run += 1;
          audio.stopMusic();
          showScreen('title');
          return;
        }
        pickOption(idx);
      });
    });

    window.addEventListener('keydown', (e) => {
      if (S.demo && S.screen === 'play') {
        S.demo = false;
        S.run += 1;
        audio.stopMusic();
        showScreen('title');
        return;
      }
      if (e.key === 'Escape' && S.settingsOpen) {
        closeSettings();
        return;
      }
      if (S.screen !== 'play' || !S.ready || S.settingsOpen) return;
      const map = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3, A: 0, B: 1, C: 2, D: 3 };
      if (map[e.key] !== undefined) {
        e.preventDefault();
        pickOption(map[e.key]);
      }
    });

    $('#go-extra').addEventListener('click', () => startExtra());
    $('#go-review').addEventListener('click', () => startGame('review'));
    $('#go-again').addEventListener('click', () => startGame(S.pack));
    $('#go-title').addEventListener('click', () => {
      audio.stopMusic();
      showScreen('title');
    });

    $('#f-review').addEventListener('click', () => startGame('review'));
    $('#f-again').addEventListener('click', () => startGame(S.pack));
    $('#f-title').addEventListener('click', () => {
      audio.stopMusic();
      showScreen('title');
    });

    $('#open-settings').addEventListener('click', () => {
      audio.unlock();
      S.settingsOpen = true;
      $('#settings').hidden = false;
      syncSettingsUI();
      requestAnimationFrame(layoutActors);
    });
    const closeSettings = () => {
      S.settingsOpen = false;
      $('#settings').hidden = true;
      requestAnimationFrame(layoutActors);
    };
    $('#close-settings').addEventListener('click', closeSettings);
    $('#settings').addEventListener('click', (e) => {
      if (e.target === $('#settings')) closeSettings();
    });

    $$('.pick button').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.unlock();
        audio.keyTap(1);
        $$('.pick button').forEach((b) => b.setAttribute('aria-checked', String(b === btn)));
        storeData.count = Number(btn.dataset.count);
        saveStore();
      });
    });

    $('#toggle-sound').addEventListener('click', () => {
      audio.unlock();
      S.muted = !S.muted;
      audio.setMuted(S.muted);
      $('#mute').setAttribute('aria-pressed', String(S.muted));
      syncSettingsUI();
    });

    $('#toggle-voice').addEventListener('click', () => {
      audio.unlock();
      audio.voiceOn = !audio.voiceOn;
      storeData.voice = audio.voiceOn;
      saveStore();
      $('#voice-btn').setAttribute('aria-pressed', String(!audio.voiceOn));
      syncSettingsUI();
    });

    $('#volume').addEventListener('input', (e) => {
      audio.unlock();
      const v = Number(e.target.value);
      storeData.volume = v;
      saveStore();
      audio.setVolume(v / 100);
      e.target.style.setProperty('--v', (v / 100).toFixed(2));
    });

    $('#motion').addEventListener('input', (e) => {
      const m = Number(e.target.value);
      storeData.motion = m;
      saveStore();
      applyMotion(m / 100);
      syncSettingsUI();
    });

    $('#demo-play').addEventListener('click', () => {
      closeSettings();
      startGame('mix', { demo: true });
    });

    $('#reset-data').addEventListener('click', () => {
      storeData.bestScore = 0;
      storeData.bestDopaL = 0;
      storeData.missedIds = [];
      saveStore();
      refreshTitleBadges();
      audio.keyTap(0);
    });

    window.addEventListener('resize', () => requestAnimationFrame(layoutActors));
    window.addEventListener('pointermove', (e) => {
      if (!S.reduced) hero.lookAt({ x: e.clientX, y: e.clientY });
    });
  }

  function applyMotion(m) {
    S.motion = clamp(m);
    S.reduced = S.motion <= 0.02;
    fx.motion = fxBack.motion = S.motion;
    fx.reduced = fxBack.reduced = S.reduced;
    body.classList.toggle('reduced', S.reduced);
  }

  function syncSettingsUI() {
    $$('.pick button').forEach((b) => {
      b.setAttribute('aria-checked', String(Number(b.dataset.count) === (storeData.count || 15)));
    });
    const vol = storeData.volume ?? 85;
    $('#volume').value = String(vol);
    $('#volume').style.setProperty('--v', (vol / 100).toFixed(2));
    const mot = storeData.motion ?? 100;
    $('#motion').value = String(mot);
    $('#motion').style.setProperty('--v', (mot / 100).toFixed(2));
    $('#motion-val').textContent = `${mot}%`;
    $('#toggle-sound b').textContent = S.muted ? 'OFF' : 'ON';
    $('#toggle-voice b').textContent = audio.voiceOn ? 'ON' : 'OFF';
  }

  let lastSecTick = -1;
  let spinDeg = 0;

  function boot() {
    initDecor();
    audio.setVolume((storeData.volume ?? 85) / 100);
    audio.voiceOn = storeData.voice !== false;
    $('#voice-btn').setAttribute('aria-pressed', String(!audio.voiceOn));
    applyMotion((storeData.motion ?? 100) / 100);
    syncSettingsUI();
    refreshTitleBadges();
    bindEvents();

    startClock();
    VD.startActors(actors, () => {
      const p = audio.pulse();
      return { beat: p.kick };
    });

    fxBack.onPop = () => audio.play('pop', audio.now(), { v: 0.08, f: 360 + Math.random() * 240 });

    onFrame((dt, t) => {
      audio.update();
      const pulse = audio.pulse();
      S.kick = S.reduced ? 0 : pulse.kick;
      body.style.setProperty('--kick', S.kick.toFixed(3));

      if (S.screen === 'title' && !S.reduced) {
        spinDeg = (spinDeg + dt * 16) % 360;
        const lb = $('.logo-burst');
        if (lb) lb.style.setProperty('--spin', spinDeg.toFixed(2));
      }

      const targetE = S.screen === 'play' ? S.E : S.screen === 'title' ? 0.08 : 0.42;
      S.visualE = lerp(S.visualE, targetE, Math.min(1, dt * 3.5));

      if (S.screen === 'play') {
        if (S.mode === 'extra') {
          const rem = Math.max(0, S.extra.end - t);
          $('#clock').textContent = fmtTime(rem);
          const sec = Math.ceil(rem / 1000);
          $('.clock').classList.toggle('hurry', sec <= 10 && !S.extra.over);
          if (sec <= 5 && sec >= 1 && sec !== lastSecTick && !S.extra.over) {
            lastSecTick = sec;
            audio.tick(sec === 1);
          }
          if (rem <= 0 && !S.extra.over) endExtra();
        } else {
          const elap = t - S.startT;
          $('#clock').textContent = fmtTime(elap);
          $('.clock').classList.toggle('over', elap > S.targetMs);
        }

        tickCombo(t);

        S.dopa.shown = lerp(S.dopa.shown, S.dopa.L, Math.min(1, dt * 9));
        $('#dopa').textContent = fmtDopa(S.dopa.shown);
        const u = unitOf(S.dopa.L);
        if (u && u !== S.dopa.unit) {
          S.dopa.unit = u;
          unitSlam(u);
        }
      }

      S.flash = Math.max(0, S.flash - dt * 2.8);
      $('#flash').style.opacity = S.reduced ? '0' : (S.flash * 0.65).toFixed(3);

      if (S.shake > 0.05 && !S.reduced) {
        S.shake *= Math.exp(-dt * 14);
        const sx = (Math.random() - 0.5) * 2 * S.shake * S.motion;
        const sy = (Math.random() - 0.5) * 2 * S.shake * S.motion;
        $('#app').style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
      } else {
        S.shake = 0;
        $('#app').style.transform = '';
      }

      const stageRect = (S.screen === 'play' ? stage : $('#app')).getBoundingClientRect();
      bg.state.cx = stageRect.left + stageRect.width / 2;
      bg.state.cy = stageRect.top + stageRect.height * 0.45;
      bg.state.E = S.reduced ? Math.min(0.18, S.visualE) : S.visualE;
      bg.state.kick = S.kick;
      bg.state.flash = S.reduced ? 0 : S.flash * 0.4;
      bg.state.reach = S.reach ? 1 : 0;
      bg.render(t);

      fxBack.update(dt);
      fxBack.draw();
      fx.update(dt);
      fx.draw();
    });

    requestAnimationFrame(layoutActors);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
