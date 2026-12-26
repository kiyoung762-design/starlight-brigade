/* 별빛 용병단 (STARLIGHT BRIGADE) — game logic, canvas render, merge grid, codex, i18n glue */
(function () {
  'use strict';

  const D = window.SB_DATA;
  const I18N = window.SB_I18N;
  const SAVE_KEY = 'sb_save_v1';
  const WALL_H = 28;
  const GAP = 5;
  const DEG = Math.PI / 180;

  /* ------------------------------------------------------------------ */
  /* helpers                                                             */
  /* ------------------------------------------------------------------ */
  const $ = (id) => document.getElementById(id);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const easeOut = (p) => 1 - (1 - p) * (1 - p);
  const dist2 = (x1, y1, x2, y2) => { const dx = x1 - x2, dy = y1 - y2; return dx * dx + dy * dy; };
  const starStr = (n) => '★'.repeat(n);

  /* 전투 화면(캔버스) 크기에 맞춘 이펙트·적 크기 배율 — 작은 폰에서도 스킬이 크게 보이도록 */
  const SPAWN_T = 0.26;
  const fxK = () => clamp(CH / 330, 0.84, 1.16);
  const sizeK = () => clamp(CH / 340, 0.72, 1.12);
  function starPath(ctx, cx, cy, spikes, outer, inner, rot) {
    const n = spikes * 2;
    ctx.beginPath();
    for (let k = 0; k < n; k++) {
      const a = rot + k * Math.PI / spikes;
      const rr = k % 2 === 0 ? outer : inner;
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }
  function scaleAlpha(c, k) {
    if (typeof c !== 'string') return c;
    const m = c.match(/^rgba?\(([^)]+)\)$/);
    if (!m) return c;
    const parts = m[1].split(',').map((v) => v.trim());
    if (parts.length === 4) {
      parts[3] = String(Math.round(Math.min(1, parseFloat(parts[3]) * k) * 1000) / 1000);
      return 'rgba(' + parts[0] + ',' + parts[1] + ',' + parts[2] + ',' + parts[3] + ')';
    }
    return c;
  }
  // 'lighter' 합성 빛무리 — 여러 이펙트가 겹쳐도 화면이 하얗게 타지 않도록 알파를 절제한다
  function glowDisc(ctx, x, y, r, c0, c1) {
    const g = ctx.createRadialGradient(x, y, Math.max(0.5, r * 0.05), x, y, Math.max(1, r));
    g.addColorStop(0, scaleAlpha(c0, 0.5)); g.addColorStop(1, scaleAlpha(c1, 0.5));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
  }

  function el(id) { return document.getElementById(id); }

  /* ------------------------------------------------------------------ */
  /* state                                                               */
  /* ------------------------------------------------------------------ */
  const audio = new window.SBAudio();
  const sfx = audio; // short alias used throughout the game code

  function defaultBank() { return { gold: 0, gems: 0, tickets: 0, frames: 0, buffs: { arena2x: 0, heroUp: 0 }, freeHero: null }; }
  function defaultSave() {
    return { lang: 'ko', bgm: true, sfx: true, codex: {}, wings: {}, chapters: {}, lastChapter: 0, lastStage: 1, stageCleared: 0, titles: [], bank: defaultBank(), mini: null, angel: { lv: 1, feathers: 0 }, seenHeroes: {}, summon: { date: '', freeUsed: 0, pity: 0, total: 0 } };
  }
  let save = defaultSave();

  const G = {
    phase: 'title', prevPhase: 'playing',
    chapter: 0, wave: 1, stage: 1,
    gold: 0, goldEarned: 0,
    wallHP: 100, wallMax: 100, wallShield: 0,
    buffSpd: 0, debuffs: {},
    kills: 0, time: 0, ult: 0,
    grid: new Array(16).fill(null),
    enemies: [], effects: [], parts: [], texts: [], shots: [],
    spawnQueue: [], spawnNext: 0, bossWarned: false,
    prepT: 0, clearT: 0,
    mods: makeMods(),
    uid: 1, selected: -1,
    rowMode: false, rowPick: -1, rowDeadlock: false,
    shake: 0, flash: 0, wallFlash: 0, hitstop: 0,
    timeScale: 1,
    blessingChoices: [],
    pendingNext: false,
    previewHero: null,
    tileAtkAt: {},
    actCd: new Array(16).fill(0),
    angelT: 3.2, angelBeams: 0,
    cpShown: -1, cpQueue: 0,
    openingT: 0, bossWarnT: 0, bossWarnName: '',
    freezeSeq: 0,
    miniPaused: false,
    lastClear: null,
    wingUses: {},   // v3.7 ★4 날개 출전 바: 이번 스테이지에서 영웅별로 쓴 횟수
    pendingResetToast: 0   // v3.7 축복 선택 뒤에 「보드 리셋」 토스트를 띄우기 위한 예약
  };
  const WING_USES_PER_STAGE = 2;   // ★4 날개 영웅 1명당 스테이지당 무료 즉시 출전 횟수

  function makeMods() {
    return {
      atk: 1, atkspeed: 1, crit: 0.05, critMult: 1.5, bolt: 0, summonDisc: 0, goldMult: 1, ultMult: 1,
      wallBonus: 0, aoe: 1, bossDmg: 1, stunChance: 0, knock: 0,
      luna: { atk: 1, splash: 1 }, popo: { atk: 1, speed: 1 }, momo: { atk: 1, splash: 1 }, seoli: { atk: 1, slowDur: 1 },
      stacks: {}
    };
  }

  /* ------------------------------------------------------------------ */
  /* i18n                                                                */
  /* ------------------------------------------------------------------ */
  function lang() { return save.lang || 'ko'; }
  function tr(key, vars) {
    const d = I18N[lang()] || I18N.ko;
    let s = d[key] != null ? d[key] : (I18N.ko[key] != null ? I18N.ko[key] : key);
    if (vars) for (const k in vars) s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]);
    return s;
  }
  function tArr(key) {
    const d = I18N[lang()] || I18N.ko;
    return d[key] || I18N.ko[key];
  }
  function heroName(type) { return D.HEROES[type].name[lang()] || D.HEROES[type].name.ko; }
  function heroTitle(type) { return D.HEROES[type].title[lang()] || D.HEROES[type].title.ko; }
  function chName(i) { const n = D.CHAPTERS[i].name; return n[lang()] || n.ko; }
  function chLabel(i) { return tr('chapterShort', { n: D.CHAPTERS[i].num }); }
  function bossName(key) { const n = D.BOSS_NAMES[key] || D.BOSS_NAMES.elite; return n[lang()] || n.ko; }

  /* ------------------------------------------------------------------ */
  /* DOM refs                                                            */
  /* ------------------------------------------------------------------ */
  const els = {};
  function cacheEls() {
    ['app', 'hud', 'chapNum', 'chapName', 'stageNum', 'goldNum', 'bgmBtn', 'sfxBtn', 'pauseBtn', 'wallFill', 'wallText', 'wallBar', 'enemyLeft',
      'stage', 'game', 'bossBar', 'bossName', 'bossFill', 'waveBanner', 'waveBannerText', 'bossWarning', 'prepStrip', 'prepText', 'startWaveBtn',
      'toast', 'gridWrap', 'grid', 'fxLayer', 'selBar', 'selText', 'sellBtn', 'cancelSelBtn', 'summonBtn', 'summonCost', 'ultBtn', 'ultFill', 'ultPct',
      'rowClearBanner', 'rowClearBtn', 'rowClearTitle', 'rowClearSub', 'rowPickBar', 'rowPickTitle', 'rowPickFee', 'rowPickRows', 'rowPickConfirm', 'rowPickCancel', 'tidyBtn', 'tidyLbl',
      'titleOverlay', 'startBtn', 'stageBtn', 'codexBtn', 'bgmBtnTitle', 'sfxBtnTitle', 'titleHeroes', 'startStageLabel', 'titleStageText', 'titleStageFill', 'titleTitleBadge',
      'miniBtn', 'eventBtn', 'miniBtnTitle', 'eventBtnTitle', 'miniDot', 'eventDot', 'miniDotTitle', 'eventDotTitle', 'gemNum', 'bankGoldNum',
      'stageOverlay', 'stageList', 'stageClose', 'stageProgressText', 'stageProgressFill', 'stageTitles',
      'codexOverlay', 'codexClose', 'codexScroll', 'codexProgress', 'codexGrid', 'heroDetail',
      'blessingOverlay', 'blessingCards', 'pauseOverlay', 'resumeBtn', 'restartBtn', 'toTitleBtn',
      'gameoverOverlay', 'newRecordBadge', 'gameoverTitle', 'gameoverSub', 'resWave', 'resKills', 'resGold', 'resTime', 'resBest', 'retryBtn', 'goTitleBtn',
      'clearOverlay', 'clearBossBadge', 'clearStars', 'clearTitle', 'clearSub', 'clearKills', 'clearGold', 'clearTime', 'clearMaxStar', 'clearReward', 'unlockNote', 'nextStageBtn', 'clearRetryBtn', 'clearTitleBtn',
      'unlockOverlay', 'unlockArt', 'unlockName', 'unlockTitle', 'unlockSkill', 'unlockFree', 'unlockOkBtn', 'unlockParticles',
      'loadingOverlay'].forEach((id) => { els[id] = $(id); });
    els.canvas = els.game;
    els.ctx = els.canvas.getContext('2d');
  }

  /* ------------------------------------------------------------------ */
  /* save                                                                */
  /* ------------------------------------------------------------------ */
  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const o = JSON.parse(raw);
        save = Object.assign(defaultSave(), o);
        save.codex = o.codex || {};
        save.chapters = o.chapters || {};
        save.titles = Array.isArray(o.titles) ? o.titles : [];
        save.angel = Object.assign({ lv: 1, feathers: 0 }, o.angel || {});
        save.seenHeroes = o.seenHeroes || {};
        // v3.7 ★4 날개 영구 기록 — 기존 세이브도 도감 최고 ★4 이상이면 자동 등록
        save.wings = Object.assign({}, o.wings || {});
        D.HERO_ORDER.forEach((h) => { if ((save.codex[h] || 0) >= 4) save.wings[h] = true; });
        save.summon = Object.assign({ date: '', freeUsed: 0, pity: 0, total: 0 }, o.summon || {});
        save.stageCleared = Math.max(0, Math.min(D.STAGE_MAX, o.stageCleared | 0));
        const b = o.bank || {};
        save.bank = Object.assign(defaultBank(), b);
        save.bank.buffs = Object.assign({ arena2x: 0, heroUp: 0 }, b.buffs || {});
        if (!D.HEROES[save.bank.freeHero]) save.bank.freeHero = null;
        // v2 세이브 호환: 챕터 클리어 기록만 있던 경우 stageCleared 환산
        if (!o.stageCleared && o.chapters) {
          let cleared = 0;
          D.CHAPTERS.forEach((ch, i) => { if (o.chapters[ch.id] && o.chapters[ch.id].cleared) cleared = Math.max(cleared, (i + 1) * 10); });
          save.stageCleared = Math.min(D.STAGE_MAX, cleared);
        }
      }
    } catch (e) { /* ignore */ }
    if (!I18N[save.lang]) save.lang = 'ko';
  }
  function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ } }

  /* ------------------------------------------------------------------ */
  /* images                                                              */
  /* ------------------------------------------------------------------ */
  const IMG = {};
  const tintCache = {};
  function heroAtkImg(type) { return 'assets/heroes/' + type + '_atk.png'; }
  function preloadImages() {
    const urls = [];
    D.HERO_ORDER.forEach((h) => { urls.push(D.HEROES[h].img); urls.push(heroAtkImg(h)); });
    urls.push('assets/heroes/s2a.png', 'assets/heroes/s2b.png');
    Object.keys(D.MONSTERS).forEach((m) => urls.push(D.MONSTERS[m].img));
    D.CHAPTERS.forEach((c) => urls.push(c.bg));
    urls.push('assets/deco/circle-gold.png', 'assets/deco/circle-cyan.png', 'assets/deco/deco-wings.png', 'assets/deco/deco-crown.png');
    return Promise.all(urls.map((u) => new Promise((res) => {
      const im = new Image();
      im.onload = () => res(); im.onerror = () => res();
      im.src = u; IMG[u] = im;
    })));
  }
  function tintedSprite(path, color) {
    const k = path + '|' + color;
    if (tintCache[k]) return tintCache[k];
    const im = IMG[path];
    if (!im || !im.complete || !im.naturalWidth) return null;
    const c = document.createElement('canvas');
    c.width = im.naturalWidth; c.height = im.naturalHeight;
    const cx = c.getContext('2d');
    cx.drawImage(im, 0, 0);
    cx.globalCompositeOperation = 'source-in';
    cx.fillStyle = color; cx.fillRect(0, 0, c.width, c.height);
    tintCache[k] = c;
    return c;
  }

  /* ------------------------------------------------------------------ */
  /* canvas sizing                                                       */
  /* ------------------------------------------------------------------ */
  let CW = 390, CH = 300, DPR = 1, WALL_Y = 272;
  function resizeCanvas() {
    const r = els.canvas.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    DPR = Math.min(2.5, window.devicePixelRatio || 1);
    CW = Math.round(r.width); CH = Math.round(r.height);
    WALL_Y = CH - WALL_H;
    els.canvas.width = Math.round(CW * DPR);
    els.canvas.height = Math.round(CH * DPR);
  }
  const laneX = (c) => (CW * (c + 0.5)) / 4;
  const wallTopY = () => WALL_Y;

  /* ------------------------------------------------------------------ */
  /* misc UI: toast, banner                                              */
  /* ------------------------------------------------------------------ */
  let toastT = 0;
  function toast(text, kind, dur) {
    els.toast.textContent = text;
    els.toast.className = 'toast' + (kind ? ' ' + kind : '');
    els.toast.hidden = false;
    // restart animation
    els.toast.style.animation = 'none'; void els.toast.offsetWidth; els.toast.style.animation = '';
    clearTimeout(toastT);
    toastT = setTimeout(() => { els.toast.hidden = true; }, dur || 1500);
  }
  let bannerT = 0;
  function showBanner(text, dur, cls) {
    els.waveBannerText.textContent = text;
    els.waveBanner.className = 'wave-banner' + (cls ? ' ' + cls : '');
    els.waveBanner.hidden = false;
    els.waveBanner.style.animation = 'none'; void els.waveBanner.offsetWidth; els.waveBanner.style.animation = '';
    clearTimeout(bannerT);
    bannerT = setTimeout(() => { els.waveBanner.hidden = true; }, (dur || 1.2) * 1000);
  }

  /* ------------------------------------------------------------------ */
  /* HUD / bottom UI                                                     */
  /* ------------------------------------------------------------------ */
  const hudCache = {};
  function heroUnlocked(type) { return (save.stageCleared || 0) >= (D.HEROES[type].unlock || 0); }
  function unlockedHeroes() { return D.HERO_ORDER.filter((h) => heroUnlocked(h)); }

  function updateHud(force) {
    const wallPct = Math.max(0, Math.round((G.wallHP / G.wallMax) * 100));
    if (force || hudCache.wall !== wallPct) {
      hudCache.wall = wallPct;
      els.wallFill.style.width = wallPct + '%';
      els.wallText.textContent = wallPct + '%';
      els.wallFill.classList.toggle('low', wallPct <= 30);
    }
    const gold = Math.floor(G.gold);
    if (force || hudCache.gold !== gold) { hudCache.gold = gold; els.goldNum.textContent = gold; }
    if (force || hudCache.stage !== G.stage) { hudCache.stage = G.stage; if (els.stageNum) els.stageNum.textContent = G.stage; }
    const left = G.enemies.length + G.spawnQueue.length + G.shots.length;
    if (force || hudCache.left !== left) { hudCache.left = left; els.enemyLeft.textContent = tr('enemyLeft', { n: left }); }
    const cost = summonCost();
    if (force || hudCache.cost !== cost) {
      hudCache.cost = cost;
      els.summonCost.textContent = cost + 'G';
      els.summonBtn.setAttribute('aria-label', tr('summonAria', { n: cost }));
    }
    if (force || hudCache.poor !== (G.gold < cost)) { hudCache.poor = G.gold < cost; els.summonBtn.classList.toggle('poor', G.gold < cost); }
    if (force) { els.chapNum.textContent = chLabel(G.chapter); els.chapName.textContent = chName(G.chapter); }
    updateCP(force);
    if (G.phase === 'playing' || G.phase === 'prep') updateRowClearUI();
    const ab = el('angelBtn'); if (ab) { const lv = angelLv(); if (hudCache.angelLv !== lv) { hudCache.angelLv = lv; const lvEl = el('angelLvTag'); if (lvEl) lvEl.textContent = 'Lv.' + lv; } }
  }
  function updateUltUI() {
    const v = Math.min(100, Math.floor(G.ult));
    if (hudCache.ult !== v) {
      hudCache.ult = v;
      els.ultFill.style.height = v + '%';
      const ready = G.ult >= 100;
      els.ultBtn.disabled = !ready;
      els.ultBtn.classList.toggle('ready', ready);
      els.ultPct.textContent = ready ? tr('ultReady') : tr('ultCharging', { n: v });
    }
  }
  function updatePrepUI() {
    const s = Math.max(0, G.prepT).toFixed(1);
    els.prepText.textContent = tr('prepTitle') + ' · ' + tr('nextWaveIn', { s });
  }
  function updateSelBar() {
    const c = G.selected >= 0 ? G.grid[G.selected] : null;
    if (!c) { els.selBar.hidden = true; return; }
    els.selBar.hidden = false;
    els.selText.textContent = tr('selectedLabel', { name: heroName(c.type), n: c.star });
    els.sellBtn.textContent = tr('sellBtn', { n: sellValue(c) });
    els.cancelSelBtn.textContent = tr('cancel');
  }
  function updateBossUI() {
    const b = G.enemies.find((e) => e.bossType === 'final' || e.bossType === 'mini') || G.enemies.find((e) => e.isBoss);
    if (!b) { if (!els.bossBar.hidden) els.bossBar.hidden = true; return; }
    els.bossBar.hidden = false;
    if (hudCache.bossName !== b.nameKey + '|' + b.bossType) {
      hudCache.bossName = b.nameKey + '|' + b.bossType;
      els.bossName.textContent = bossName(b.nameKey) + (b.bossType === 'mini' ? ' (mini)' : '');
    }
    els.bossFill.style.width = clamp((b.hp / b.maxHp) * 100, 0, 100).toFixed(1) + '%';
  }
  function updateGoldUI() { updateHud(true); }

  /* ------------------------------------------------------------------ */
  /* chapter / title / codex UI                                          */
  /* ------------------------------------------------------------------ */
  function chapterState(id) { return save.chapters[id] || { bestWave: 0, stars: 0, cleared: false }; }
  function isUnlocked(ci) {
    if (ci === 0) return true;
    const prev = D.CHAPTERS[ci - 1];
    return !!chapterState(prev.id).cleared;
  }
  function starsHTML(n, cls) {
    let s = '';
    for (let i = 1; i <= 3; i++) s += `<i class="st${i <= n ? ' on' : ''}">★</i>`;
    return `<span class="stars ${cls || ''}">${s}</span>`;
  }
  function renderStageSelect() {
    const cleared = save.stageCleared || 0;
    els.stageProgressText.textContent = 'STAGE ' + Math.min(D.STAGE_MAX, cleared) + '/' + D.STAGE_MAX;
    els.stageProgressFill.style.width = Math.round((cleared / D.STAGE_MAX) * 100) + '%';
    const t = save.titles || [];
    els.stageTitles.textContent = t.length ? '🏅 ' + t[t.length - 1][lang()] : '';
    let html = '';
    for (let c = 0; c < D.CHAPTERS.length; c++) {
      const ch = D.CHAPTERS[c];
      const zStart = c * 10 + 1, zEnd = c * 10 + 10;
      const zLocked = cleared < zStart - 1;
      const zCleared = cleared >= zEnd;
      let pips = '';
      for (let w = 1; w <= 10; w++) {
        const s = c * 10 + w;
        const done = s <= cleared;
        const next = s === cleared + 1;
        const locked = s > cleared + 1;
        const cls = 'stg' + (done ? ' done' : '') + (next ? ' next' : '') + (locked ? ' locked' : '') + (w === 10 ? ' boss' : '');
        pips += `<button type="button" class="${cls}" data-stage="${s}" ${locked ? 'disabled' : ''} aria-label="STAGE ${s}">${w === 10 ? '<i class="st-crown" aria-hidden="true">👑</i>' : ''}<span class="st-n">${w === 10 ? 'BOSS' : s}</span>${done ? '<i class="st-check" aria-hidden="true">✔</i>' : ''}</button>`;
      }
      html += `<div class="stage-zone${zLocked ? ' z-locked' : ''}${zCleared ? ' z-cleared' : ''}" data-z="${c}" style="--zc:${ch.tint};background-image:url('${ch.bg}')">
        <div class="sz-shade"></div>
        <div class="sz-head">
          <span class="sz-num">${chLabel(c)}</span>
          <span class="sz-name">${ch.name[lang()]}</span>
          ${zLocked ? `<span class="sz-lock">🔒 ${tr('lockedHint')}</span>` : (zCleared ? `<span class="sz-clear">✔ ${tr('clearedTag')}</span>` : `<span class="sz-range">STAGE ${zStart}~${zEnd}</span>`)}
        </div>
        <div class="sz-pips">${pips}</div>
      </div>`;
    }
    els.stageList.innerHTML = html;
  }

  function openStageSelect() {
    renderStageSelect();
    els.stageOverlay.hidden = false;
    audio.select();
  }

  /* ---------- codex ---------- */
  function heroVisualHTML(type, star) {
    const h = D.HEROES[type];
    let deco = '';
    if (star >= 2) deco += '<div class="fx-circle"><i></i></div>';
    if (star >= 5) deco += '<div class="fx-rays"></div>';
    if (star >= 3) deco += '<div class="fx-aura"></div>';
    if (star >= 4) deco += '<img class="fx-wings" src="assets/deco/deco-wings.png" alt="" draggable="false">';
    deco += `<img class="hero-img" src="${h.img}" alt="${heroName(type)}" draggable="false">`;
    if (star >= 3) deco += '<img class="fx-crown" src="assets/deco/deco-crown.png" alt="" draggable="false">';
    return `<div class="hv hv-${type} t${star}" style="--hc:${h.glow}"><div class="hv-sq">${deco}</div></div>`;
  }
  function shadowHTML(type) {
    return `<div class="hv hv-shadow hv-${type} t1"><div class="hv-sq"><img class="hero-img" src="${D.HEROES[type].img}" alt="?" draggable="false"><span class="q-mark">?</span></div></div>`;
  }
  function silhouetteHTML(type) {
    return `<div class="hv silhouette hv-${type} t1"><div class="hv-sq"><img class="hero-img" src="${D.HEROES[type].img}" alt="?" draggable="false"><span class="q-mark">?</span></div></div>`;
  }
  function renderCodex() {
    let found = 0, sum = 0;
    D.HERO_ORDER.forEach((h) => { let m = save.codex[h] || 0; if (heroUnlocked(h) && m <= 0) m = 1; if (m > 0) found++; sum += m; });
    els.codexProgress.textContent = tr('codexProgress', { a: found, b: sum, c: D.HERO_ORDER.length, d: D.HERO_ORDER.length * 5 });
    els.codexGrid.innerHTML = D.HERO_ORDER.map((h) => {
      const hd = D.HEROES[h];
      const unlocked = heroUnlocked(h);
      // 기본 4종(unlock 0)은 처음부터 컬러 공개 · 나머지 8종은 해금 전까지 검은 실루엣 + ??? + STAGE N 해금
      let mx = save.codex[h] || 0;
      if (unlocked && mx <= 0) mx = 1; // 해금(오픈)된 영웅은 즉시 컬러 공개 + NEW!
      // v3.7 — 티어 배지(R / SR / SSR)는 해금 전에도 보여 「신캐 뚫고 싶다」 동기를 준다
      const tierBadge = `<span class="tier-badge tier-${hd.tier}" title="${tr('tierLabel')} ${hd.tier}">${hd.tier}</span>`;
      if (!unlocked) {
        return `<button type="button" class="codex-card locked-hero tier-card-${hd.tier}" data-hero="${h}" style="--hc:${hd.glow}">
          <div class="cc-art">${shadowHTML(h)}<span class="lock-badge" aria-hidden="true">🔒</span>${tierBadge}</div>
          <div class="cc-name">${tr('lockedHeroName')}</div>
          <div class="cc-lockstage">${tr('unlockInCodex', { n: hd.unlock })}</div>
          <div class="cc-cp locked"><span>CP ???</span></div>
        </button>`;
      }
      if (mx <= 0) {
        return `<button type="button" class="codex-card unknown tier-card-${hd.tier}" data-hero="${h}" style="--hc:${hd.glow}">
          <div class="cc-art">${silhouetteHTML(h)}${tierBadge}</div>
          <div class="cc-name">???</div>
          <div class="cc-sub">${tr('notFoundYet')}</div>
        </button>`;
      }
      let st = '';
      for (let i = 1; i <= 5; i++) st += `<i class="st${i <= mx ? ' on' : ''}">★</i>`;
      const isNew = !save.seenHeroes[h];
      const wingTag = save.wings[h] ? '<span class="cc-wing" aria-label="★4 wing">🪽</span>' : '';
      return `<button type="button" class="codex-card tier-card-${hd.tier}${isNew ? ' is-new' : ''}" data-hero="${h}" style="--hc:${hd.glow}">
        <div class="cc-art">${heroVisualHTML(h, mx)}${isNew ? '<span class="new-badge">NEW!</span>' : ''}${tierBadge}${wingTag}</div>
        <div class="cc-name">${heroName(h)} <small>${heroTitle(h)}</small></div>
        <div class="cc-stars"><span class="stars">${st}</span></div>
        <div class="cc-cp"><b>CP ${D.heroCp(h).toLocaleString('en-US')}</b><span>ATK ${D.heroAtk(h, 1)}</span></div>
        <div class="cc-sub">${tr('maxStarShort', { n: mx })} · ${hd.role[lang()]}</div>
      </button>`;
    }).join('');
  }

  function openCodex() {
    els.heroDetail.hidden = true;
    stopPreview();
    renderCodex();
    els.codexOverlay.hidden = false;
    audio.select();
  }
  function closeCodex() {
    stopPreview();
    els.heroDetail.hidden = true;
    els.codexOverlay.hidden = true;
  }

  function openHeroDetail(h) {
    let mx = save.codex[h] || 0;
    const locked = !heroUnlocked(h);
    const hd = D.HEROES[h];
    if (!locked && mx <= 0) mx = 1;
    if (!locked && !save.seenHeroes[h]) { save.seenHeroes[h] = 1; persist(); setTimeout(renderCodex, 0); }
    const tiers = tArr('tierNames'), descs = tArr('tierDescs');
    let ev = '';
    for (let s = 1; s <= 5; s++) {
      const on = !locked && mx >= s;
      ev += `<div class="ev-cell ${on ? 'on' : 'off'} t${s}" style="--hc:${hd.glow}">
        <div class="ev-art">${on ? heroVisualHTML(h, s) : (locked ? shadowHTML(h) : silhouetteHTML(h))}</div>
        <div class="ev-star">★${s}</div>
        <div class="ev-name">${tiers[s - 1]}</div>
        <div class="ev-desc">${on ? descs[s - 1] : (locked ? tr('unlockInCodex', { n: hd.unlock }) : tr('tierLocked'))}</div>
      </div>`;
    }
    const big = locked ? shadowHTML(h) : (mx > 0 ? heroVisualHTML(h, mx) : silhouetteHTML(h));
    // v3.7 — 티어·기본 능력치 한눈에 (R ×1.00 / SR ×1.28~1.42 / SSR ×1.60~1.90)
    const tierName = (D.TIERS[hd.tier].name[lang()] || D.TIERS[hd.tier].name.ko);
    const tierBox = `<div class="hd-tier tier-card-${hd.tier}">
      <div class="hdt-top"><span class="tier-badge tier-${hd.tier}">${hd.tier}</span><b class="hdt-name">${tierName}</b><span class="hdt-mult">${tr('tierHint', { a: hd.mult.toFixed(2), b: hd.spd.toFixed(2) })}</span></div>
      <div class="hdt-stats">
        <span class="hdt-stat"><i>⚔️ ${tr('atkLabel')}</i><b>${locked ? '???' : D.heroAtk(h, 1)}</b></span>
        <span class="hdt-stat"><i>⚡ ${tr('spdLabel')}</i><b>${locked ? '???' : (hd.stats.cd / hd.spd).toFixed(2) + 's'}</b></span>
        <span class="hdt-stat"><i>💪 CP</i><b>${locked ? '???' : D.heroCp(h).toLocaleString('en-US')}</b></span>
      </div>
    </div>`;
    els.heroDetail.innerHTML = `
      <div class="hd-head">
        <button type="button" class="close-btn hd-back" id="hdBack" aria-label="Back">←</button>
        <div class="hd-titles"><span class="hd-name">${locked ? tr('lockedHeroName') : heroName(h)}</span><span class="hd-title">${locked ? tr('unlockInCodex', { n: hd.unlock }) : heroTitle(h)}</span></div>
        <span class="hd-maxstar" style="--hc:${hd.glow}">${locked ? '🔒' : (mx > 0 ? tr('maxStarShort', { n: mx }) : '???')}</span>
      </div>
      <div class="hd-scroll">
        <div class="hd-big${locked ? ' hd-big-locked' : ''}" style="--hc:${hd.glow}">${big}${locked ? `<div class="hd-lock-tag">🔒 ${tr('unlockInCodex', { n: hd.unlock })}</div>` : ''}</div>
        ${tierBox}
        <div class="hd-skill">
          <div class="hd-skill-head"><span class="hd-skill-tag">${tr('skillLabel')}</span><strong>${hd.skill[lang()]}</strong></div>
          <p>${hd.skillDesc[lang()]}</p>
          <p class="hd-perk">${hd.perk[lang()]}</p>
        </div>
        <h4 class="hd-sec">${tr('evolutionLabel')} <span>★1 ~ ★5</span></h4>
        <div class="ev-row">${ev}</div>
        <div class="hd-preview">
          <canvas id="previewCanvas"></canvas>
          <button type="button" id="previewBtn" class="btn-primary small">${locked ? tr('previewHint') : tr('previewBtn')}</button>
        </div>
      </div>`;
    els.heroDetail.hidden = false;
    els.codexScroll.scrollTop = 0;
    el('hdBack').addEventListener('click', () => { stopPreview(); els.heroDetail.hidden = true; });
    el('previewBtn').addEventListener('click', () => startPreview(h));
    stopPreview();
    // draw an idle preview frame
    drawPreviewIdle(h);
  }

  /* ---------- skill preview (mini canvas) ---------- */
  let preview = null;
  function setupPreviewCanvas() {
    const c = el('previewCanvas');
    if (!c) return null;
    const r = c.getBoundingClientRect();
    if (r.width < 10) return null;
    const dpr = Math.min(2.5, window.devicePixelRatio || 1);
    c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr);
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: Math.round(r.width), h: Math.round(r.height) };
  }
  function drawPreviewIdle(h) {
    const pc = setupPreviewCanvas(); if (!pc) return;
    preview = { hero: h, pc, t: 0, fx: [], raf: 0, running: false, nextAtk: 0.5 };
    drawPreviewFrame(0);
  }
  function startPreview(h) {
    stopPreview();
    const pc = setupPreviewCanvas(); if (!pc) return;
    preview = { hero: h, pc, t: 0, fx: [], raf: 0, running: true, nextAtk: 0.4, flashes: [0, 0, 0] };
    const btn = el('previewBtn'); if (btn) btn.textContent = tr('previewing');
    let last = performance.now();
    const loop = (now) => {
      if (!preview || !preview.running) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      preview.t += dt;
      previewTick(dt);
      drawPreviewFrame(preview.t);
      preview.raf = requestAnimationFrame(loop);
    };
    preview.raf = requestAnimationFrame(loop);
  }
  function stopPreview() {
    if (preview) {
      preview.running = false;
      if (preview.raf) cancelAnimationFrame(preview.raf);
      preview = null;
    }
  }
  const PREVIEW_ATK_CD = { luna: 0.9, popo: 0.55, momo: 1.25, seoli: 1.0, tori: 1.3, ppiyo: 1.0, nabi: 0.7, kongi: 1.2, gomdol: 1.5, mello: 1.15, tsubaki: 1.0, koko: 1.4 };

  function previewTick(dt) {
    const pv = preview, h = pv.hero, w = pv.pc.w, hh = pv.pc.h;
    pv.nextAtk -= dt;
    if (pv.anim > 0) pv.anim = Math.max(0, pv.anim - dt);
    for (let i = 0; i < 3; i++) { if (pv.flashes[i] > 0) pv.flashes[i] = Math.max(0, pv.flashes[i] - dt * 4); }
    for (const f of pv.fx) f.t += dt;
    pv.fx = pv.fx.filter((f) => {
      if (f.onEnd && !f._ended && f.t >= f.dur) { f._ended = true; const r = f.onEnd(pv); if (r) pv.fx.push(r); }
      return f.t < f.dur;
    });
    if (pv.nextAtk <= 0) {
      pv.nextAtk = PREVIEW_ATK_CD[h] || 1.0;
      pv.anim = 0.32;
      const ex = [w * 0.58, w * 0.78, w * 0.93];
      const ey = [hh * 0.62, hh * 0.67, hh * 0.56];
      const sx = w * 0.22, sy = hh * 0.48;
      const push = (...objs) => objs.forEach((o) => pv.fx.push(o));
      for (let i = 0; i < 3; i++) pv.flashes[i] = 1;
      switch (h) {
        case 'luna':
          push({ type: 'slash', x: ex[0], y: ey[0] - 4, r: 46, t: 0, dur: 0.42 }); break;
        case 'popo':
          for (let k = 0; k < 3; k++) push({ type: 'arrow', x0: sx + 14, y0: sy, x1: ex[k], y1: ey[k] - 10, t: -k * 0.06, dur: 0.18 }); break;
        case 'momo':
          push({ type: 'meteor', x: ex[1], y: ey[1] - 6, r: 54, t: 0, dur: 0.42, onEnd: () => ({ type: 'boom', x: ex[1], y: ey[1] - 6, r: 56, t: 0, dur: 0.55 }) });
          push({ type: 'starigil', x: ex[1], y: ey[1], r: 62, t: 0.38, dur: 0.7 }); break;
        case 'seoli':
          for (let k = 0; k < 3; k++) push({ type: 'crystal', x0: ex[k] + 26, y0: -14, x1: ex[k], y1: ey[k] - 8, t: -k * 0.06, dur: 0.2 });
          for (let k = 0; k < 3; k++) push({ type: 'ice', x: ex[k], y: ey[k] + 8, r: 20, t: k * 0.05, dur: 0.46 }); break;
        case 'tori':
          push({ type: 'fireball', x0: sx + 18, y0: sy - 4, x1: ex[1], y1: ey[1] - 4, t: 0, dur: 0.34, onEnd: () => ({ type: 'quake', x: ex[1], y: ey[1] + 4, r: 62, t: 0, dur: 0.62 }) }); break;
        case 'ppiyo':
          push({ type: 'spear', x: sx + 6, y0: hh * 0.98, y1: -24, t: 0, dur: 0.3 });
          push({ type: 'zapchain', pts: [{ x: ex[0], y: ey[0] - 18 }, { x: ex[0] + 16, y: ey[0] - 30 }, { x: ex[1], y: ey[1] - 20 }, { x: ex[1] + 14, y: ey[1] - 32 }, { x: ex[2], y: ey[2] - 16 }], t: 0.24, dur: 0.34 }); break;
        case 'nabi':
          push({ type: 'crescent', x0: sx + 14, y0: sy, x1: ex[0], y1: ey[0] - 6, t: 0, dur: 0.2 });
          push({ type: 'crescent', x0: sx + 14, y0: sy + 8, x1: ex[1], y1: ey[1] - 4, t: 0.06, dur: 0.2 });
          push({ type: 'xcross', x: ex[1], y: ey[1] - 8, r: 42, t: 0.22, dur: 0.42 }); break;
        case 'kongi':
          push({ type: 'flask', x0: sx + 12, y0: sy, x1: ex[1], y1: ey[1], t: 0, dur: 0.34, onEnd: () => ({ type: 'poison', x: ex[1], y: ey[1], r: 56, t: 0, dur: 0.7 }) }); break;
        case 'gomdol':
          push({ type: 'cast', x: sx, y: sy + 16, col: '#ffc76b', t: 0, dur: 0.3 });
          push({ type: 'shieldwave', x: ex[1], y: ey[1], r: 72, t: 0.05, dur: 0.62 }); break;
        case 'mello':
          push({ type: 'hastering', x: sx, y: sy + 18, r: 40, t: 0, dur: 0.6 });
          push({ type: 'notes', x: ex[1], y: ey[1] - 4, r: 64, t: 0.05, dur: 0.72 }); break;
        case 'tsubaki':
          push({ type: 'sakuflash', x: ex[1], y: ey[1] - 4, r: 60, t: 0, dur: 0.42 });
          push({ type: 'petals', x: ex[1], y: ey[1] - 4, r: 64, t: 0.1, dur: 0.72 }); break;
        case 'koko':
          for (let k = 0; k < 3; k++) push({ type: 'missile', x0: sx + 14, y0: sy + 4, x1: ex[k], y1: ey[k] - 8, t: -k * 0.07, dur: 0.26, onEnd: (pv2) => ({ type: 'mboom', x: ex[k], y: ey[k] - 8, r: 34, t: 0, dur: 0.42 }) });
          push({ type: 'beam', x: ex[1], y: ey[1], t: 0.2, dur: 0.3 }); break;
        default: break;
      }
    }
  }
  function drawPreviewFrame(t) {
    const pv = preview; if (!pv) return;
    const { ctx, w, h } = pv.pc;
    const hero = pv.hero, hd = D.HEROES[hero];
    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#141043'); bg.addColorStop(1, '#241a5e');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(120,110,220,.22)'; ctx.fillRect(0, h * 0.78, w, h * 0.22);
    ctx.strokeStyle = 'rgba(255,225,150,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, h * 0.78); ctx.lineTo(w, h * 0.78); ctx.stroke();
    ctx.save();
    const g = ctx.createRadialGradient(w * 0.2, h * 0.55, 2, w * 0.2, h * 0.55, 64);
    g.addColorStop(0, `rgba(${hd.glow},.38)`); g.addColorStop(1, `rgba(${hd.glow},0)`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w * 0.5, h);
    ctx.restore();
    // dummies
    const ex = [w * 0.58, w * 0.78, w * 0.93];
    const ey = [h * 0.78, h * 0.84, h * 0.76];
    const mkeys = ['slime', 'goblin', 'skeleton'];
    for (let i = 0; i < 3; i++) {
      const mk = mkeys[i], mim = IMG[D.MONSTERS[mk].img];
      const sz = h * 0.34, szw = sz * (mim && mim.naturalWidth ? mim.width / mim.height : 1);
      const bob = Math.sin(t * 4 + i * 1.7) * 1.5;
      if (mim && mim.naturalWidth) {
        ctx.drawImage(mim, ex[i] - szw / 2, ey[i] - sz + bob, szw, sz);
        if (pv.flashes && pv.flashes[i] > 0) {
          const wi = tintedSprite(D.MONSTERS[mk].img, '#ffffff');
          if (wi) { ctx.save(); ctx.globalAlpha = pv.flashes[i]; ctx.drawImage(wi, ex[i] - szw / 2, ey[i] - sz + bob, szw, sz); ctx.restore(); }
        }
      }
    }
    // hero sprite with weapon-use motion (tilt / squash- stretch per attack)
    const lockedHero = !heroUnlocked(hero);
    const him = lockedHero ? tintedSprite(hd.img, '#000000') : IMG[hd.img];
    if (him && him.naturalWidth) {
      const hh = h * 0.72, ww = hh * him.width / him.height;
      const ak = pv.anim > 0 ? Math.sin((0.32 - pv.anim) / 0.32 * Math.PI) : 0;
      const bob = Math.sin(t * 3) * 2;
      ctx.save();
      ctx.translate(w * 0.20, h * 0.80 + bob);
      if (hero === 'seoli') ctx.rotate(ak * Math.PI * 0.5);
      else if (hero === 'ppiyo' || hero === 'tsubaki' || hero === 'koko') { ctx.translate(ak * ww * 0.18, 0); ctx.rotate(ak * 0.12); }
      else if (hero === 'momo' || hero === 'mello' || hero === 'tori') { ctx.rotate(-ak * 0.13); ctx.scale(1 + ak * 0.04, 1 - ak * 0.03); }
      else { ctx.rotate(-ak * 0.15); ctx.scale(1 + ak * 0.06, 1 - ak * 0.05); }
      ctx.drawImage(him, -ww / 2, -hh, ww, hh);
      ctx.restore();
    }
    // skill fx
    const K = h / 330;
    for (const f of pv.fx) {
      if (f.t < 0) continue;
      fxSkill(ctx, f, t, K, h * 0.78);
    }
  }


  /* ------------------------------------------------------------------ */
  /* level: start / end                                                  */
  /* ------------------------------------------------------------------ */
  // v3.7 — 스테이지 시작 골드: 기본 40G(2회 소환) + 깊은 스테이지는 합류 자금
  function stageStartGold(stage) { return D.START_GOLD + Math.max(0, stage - 11) * 25; }

  // 미니게임·이벤트·해금 보상 주입: 보관 골드 · 무료 영웅 · ★2 소환권 · ★강화 버프
  function applyBankRewards() {
    const bank = save.bank;
    const notes = [];
    if (bank.gold > 0) { G.gold += bank.gold; notes.push('+' + bank.gold + 'G'); bank.gold = 0; }
    const nextEmpty = () => { for (let i = 0; i < 16; i++) if (!G.grid[i]) return i; return -1; };
    if (bank.freeHero && D.HEROES[bank.freeHero] && heroUnlocked(bank.freeHero)) {
      const idx = nextEmpty();
      if (idx >= 0) { G.grid[idx] = { type: bank.freeHero, star: 2, cd: 0.3 }; save.codex[bank.freeHero] = Math.max(save.codex[bank.freeHero] || 0, 2); notes.push('★2 ' + heroName(bank.freeHero)); bank.freeHero = null; }
    }
    let guard = 0;
    while (bank.tickets > 0 && guard++ < 8) {
      const idx = nextEmpty(); if (idx < 0) break;
      const pool = unlockedHeroes();
      const type = pool[Math.floor(Math.random() * pool.length)];
      G.grid[idx] = { type, star: 2, cd: 0.3 };
      save.codex[type] = Math.max(save.codex[type] || 0, 2);
      bank.tickets--; notes.push('★2 ' + heroName(type));
    }
    if (bank.buffs.heroUp > 0) {
      for (let i = 0; i < 16; i++) { const c = G.grid[i]; if (c && c.star === 1) { c.star = 2; save.codex[c.type] = Math.max(save.codex[c.type] || 0, 2); bank.buffs.heroUp--; notes.push('★2 ' + heroName(c.type)); break; } }
    }
    return notes;
  }

  function resetRun(stage) {
    const si = D.stageInfo(stage);
    G.stage = si.stage; G.chapter = si.c; G.wave = si.w; G.si = si;
    // v3.7 — 매 스테이지 0(빈 보드)에서 새 판 시작: 영웅 배치 없이 시작 골드만 보충!
    const catchUp = Math.max(0, si.stage - 11);
    G.gold = stageStartGold(si.stage); G.goldEarned = 0;
    G.wallMax = Math.round(D.WALL_BASE * (1 + 0.08 * (si.stage - 1))); G.wallHP = G.wallMax; G.wallShield = 0;
    G.kills = 0; G.time = 0; G.ult = 0;
    G.buffSpd = 0; G.debuffs = {};
    G.grid = new Array(16).fill(null);
    G.wingUses = {};
    G.catchUpBless = catchUp > 0 ? Math.min(60, Math.floor((si.stage - 11) * 0.95)) : 0;
    G.bonusNote = applyBankRewards().join(' · ');
    persist();
    G.enemies = []; G.effects = []; G.parts = []; G.texts = []; G.shots = [];
    G.spawnQueue = []; G.spawnNext = 0; G.bossWarned = false;
    G.prepT = 0; G.clearT = 0;
    G.mods = makeMods();
    // 합류 축복: 도달 단계에 맞춰 별빛 축복을 자동으로 챙겨 온다 (STAGE 12+)
    if (G.catchUpBless > 0) {
      for (let k = 0; k < G.catchUpBless; k++) {
        const choices = pickBlessings();
        if (!choices.length) break;
        applyBlessing(choices[Math.floor(Math.random() * choices.length)].id);
      }
      G.catchUpBless = 0;
      G.wallHP = G.wallMax;
    }
    G.uid = 1; G.selected = -1;
    G.rowMode = false; G.rowPick = -1; G.rowDeadlock = false; rowUiSig = '';
    G.shake = 0; G.flash = 0; G.wallFlash = 0; G.hitstop = 0;
    G.pendingNext = false; G.previewHero = null;
    G.tileAtkAt = {};
    G.actCd = new Array(16).fill(0);
    G.angelT = 3.2;
    G.openingT = 0; G.cpShown = -1;
    hideBossWarning();
    for (const k in hudCache) delete hudCache[k];
    els.fxLayer.innerHTML = '';
    els.selBar.hidden = true;
    els.toast.hidden = true;
    els.bossBar.hidden = true;
    els.prepStrip.hidden = true;
    els.blessingOverlay.hidden = true;
    els.pauseOverlay.hidden = true;
    els.gameoverOverlay.hidden = true;
    els.clearOverlay.hidden = true;
    els.unlockOverlay.hidden = true;
    wingBarSig = '';
    G.pendingResetToast = 0;
  }

  /* ------------------------------------------------------------------ */
  /* v3.7 — 스테이지 클리어 → 다음 스테이지: 보드 0에서 새 판 시작            */
  /*  영구 데이터(골드·다이아·해금·도감 ★기록·날개·수호천사·강화)는 그대로,     */
  /*  지금 판의 보드·골드·성벽·궁극기·날개 사용 횟수만 초기화한다.              */
  /*  별빛 축복(G.mods)은 기존처럼 런을 따라 계승된다.                        */
  /* ------------------------------------------------------------------ */
  function resetBoardForStage(stage) {
    const si = D.stageInfo(stage);
    G.stage = si.stage; G.chapter = si.c; G.wave = si.w; G.si = si;
    G.gold = stageStartGold(si.stage); G.goldEarned = 0;
    G.wallMax = Math.round(D.WALL_BASE * (1 + 0.08 * (si.stage - 1)) * (1 + (G.mods.wallBonus || 0)));
    G.wallHP = G.wallMax; G.wallShield = 0;
    G.kills = 0; G.time = 0; G.ult = 0;
    G.buffSpd = 0; G.debuffs = {};
    G.grid = new Array(16).fill(null);
    G.wingUses = {};
    G.enemies = []; G.effects = []; G.parts = []; G.texts = []; G.shots = [];
    G.spawnQueue = []; G.spawnNext = 0; G.bossWarned = false;
    G.prepT = 0; G.clearT = 0;
    G.uid = 1; G.selected = -1;
    G.rowMode = false; G.rowPick = -1; G.rowDeadlock = false; rowUiSig = '';
    G.shake = 0; G.flash = 0; G.wallFlash = 0; G.hitstop = 0;
    G.pendingNext = false; G.previewHero = null;
    G.tileAtkAt = {};
    G.actCd = new Array(16).fill(0);
    G.angelT = 3.2;
    G.openingT = 0; G.cpShown = -1;
    hideBossWarning();
    for (const k in hudCache) delete hudCache[k];
    els.fxLayer.innerHTML = '';
    els.selBar.hidden = true;
    els.bossBar.hidden = true;
    els.prepStrip.hidden = true;
    wingBarSig = '';
    // 영구 보상(보관 골드·무료 영웅·소환권)은 다음 판 시작 때 그대로 지급
    G.bonusNote = applyBankRewards().join(' · ');
    persist();
    updateWingBarAfterReset();
  }
  function updateWingBarAfterReset() { renderWingBar(true); }

  function hideAllOverlays() {
    [els.titleOverlay, els.stageOverlay, els.codexOverlay, els.blessingOverlay, els.pauseOverlay, els.gameoverOverlay, els.clearOverlay, els.unlockOverlay].forEach((o) => { if (o) o.hidden = true; });
    if (window.SBMini && window.SBMini.closeAll) window.SBMini.closeAll();
    stopPreview();
  }

  function startStage(stage) {
    hideAllOverlays();
    stage = clamp(stage | 0, 1, D.STAGE_MAX);
    resetRun(stage);
    save.lastStage = stage; save.lastChapter = Math.floor((stage - 1) / 10); persist();
    els.app.classList.remove('mode-title');
    resizeCanvas();
    renderGrid();
    renderWingBar(true);
    updateSelBar();
    updateHud(true);
    updateUltUI();
    audio.resume();
    audio.startBgm();
    audio.duck(false);
    audio.start();
    G.phase = 'playing';
    startWave();
    G.openingT = 0.9;      // 첫 10초 쾌감: 시작 직후 별빛 오프닝 폭발
    G.angelT = Math.min(G.angelT, 2.8);
    updateCP(true);
    updateActUI(true);
    if (window.SBMini && window.SBMini.refresh) window.SBMini.refresh();
  }

  function toTitle() {
    stopPreview();
    hideAllOverlays();
    if (window.SBMini && window.SBMini.closeAll) window.SBMini.closeAll();
    G.phase = 'title';
    audio.duck(false);
    els.app.classList.add('mode-title');
    els.titleOverlay.hidden = false;
    updateTitleUI();
    if (window.SBMini && window.SBMini.refresh) window.SBMini.refresh();
  }

  function updateTitleUI() {
    const cleared = save.stageCleared || 0;
    const next = Math.min(D.STAGE_MAX, cleared + 1);
    if (els.startStageLabel) els.startStageLabel.textContent = 'STAGE ' + next + (cleared >= D.STAGE_MAX ? ' ↺' : '');
    if (els.titleStageText) els.titleStageText.textContent = 'STAGE ' + cleared + '/' + D.STAGE_MAX;
    if (els.titleStageFill) els.titleStageFill.style.width = Math.round((cleared / D.STAGE_MAX) * 100) + '%';
    if (els.titleTitleBadge) {
      const t = save.titles || [];
      els.titleTitleBadge.hidden = !t.length;
      if (t.length) els.titleTitleBadge.textContent = '🏅 ' + t[t.length - 1][lang()];
      if (els.titleOverlay) els.titleOverlay.classList.toggle('legend-aura', cleared >= 100);
    }
  }

  function startFromTitle() {
    const next = Math.min(D.STAGE_MAX, (save.stageCleared || 0) + 1);
    startStage(next);
  }

  /* ------------------------------------------------------------------ */
  /* stage battle queue — 14~22마리(후반 25~40), 2~3 미니러시, 보스전 호위   */
  /* ------------------------------------------------------------------ */
  function stagePool(c, w) {
    let pool;
    if (c === 0) {
      if (w <= 1) pool = ['slime'];
      else if (w <= 2) pool = ['slime', 'slime', 'goblin'];
      else if (w <= 4) pool = ['slime', 'goblin', 'skeleton'];
      else if (w <= 6) pool = ['slime', 'goblin', 'skeleton', 'orc'];
      else pool = ['goblin', 'skeleton', 'orc', 'wraith'];
    } else if (c === 1) pool = w <= 2 ? ['slime', 'goblin', 'goblin'] : (w <= 5 ? ['goblin', 'skeleton', 'orc'] : ['goblin', 'skeleton', 'orc', 'wraith']);
    else if (c === 2) pool = w <= 3 ? ['goblin', 'skeleton', 'skeleton', 'wraith'] : ['skeleton', 'orc', 'wraith', 'wraith', 'goblin'];
    else if (c <= 5) pool = ['goblin', 'skeleton', 'orc', 'wraith', 'wraith'];
    else pool = ['skeleton', 'orc', 'orc', 'wraith', 'wraith', 'goblin'];
    return pool;
  }

  function makeWaveQueue(stage) {
    const si = D.stageInfo(stage);
    const c = si.c, w = si.w, ch = si.ch;
    const q = [];
    const pool = stagePool(c, w);
    const pick = () => pool[Math.floor(Math.random() * pool.length)];
    const total = D.stageCount(stage);
    const isBoss = w === 10;
    const gap = Math.max(0.55, 1.55 - c * 0.09 - w * 0.02);
    const groupPause = Math.max(1.3, 2.1 - c * 0.06);
    let first = true;
    const push = (kind, extra) => {
      const item = Object.assign({ kind }, extra || {});
      if (first) { item.delay = 0.08; first = false; }
      else if (item.delay == null) item.delay = gap * rnd(0.9, 1.1);
      q.push(item);
    };
    if (isBoss) {
      const esc = total; // 8..30 호위병
      const g1 = Math.ceil(esc * 0.4), g2 = esc - g1;
      for (let i = 0; i < g1; i++) push(pick(), i < 3 ? { delay: i === 0 ? 0.08 : 0.28 } : null);
      first = false;
      q.push({ kind: ch.boss, boss: 'final', delay: 0.95 });
      for (let i = 0; i < Math.min(2, g2); i++) push(pick(), { delay: i === 0 ? groupPause : 0.42 });
      for (let i = 2; i < g2; i++) push(pick());
      return q;
    }
    const groups = total >= 15 ? 3 : 2;
    const per = Math.ceil(total / groups);
    let left = total;
    for (let g = 0; g < groups && left > 0; g++) {
      const n = Math.min(left, per);
      for (let i = 0; i < n; i++) {
        if (first) push(pick(), { delay: 0.08 });
        else if (i === 0) push(pick(), { delay: g === 0 ? gap : groupPause });
        else if (i < 3) push(pick(), { delay: i === 1 ? 0.3 : 0.42 });
        else push(pick());
      }
      left -= n;
    }
    if (w === 5) q.push({ kind: ch.boss, boss: 'mini', delay: groupPause + 0.15 });
    else q.push({ kind: ch.elite, boss: 'elite', delay: 0.9 });
    return q;
  }

  function startWave() {
    const si = D.stageInfo(G.stage);
    G.si = si; G.chapter = si.c; G.wave = si.w;
    G.phase = 'playing';
    G.spawnQueue = makeWaveQueue(G.stage);
    G.spawnNext = G.spawnQueue.length ? G.spawnQueue[0].delay : 1.5;
    G.bossWarned = false;
    els.prepStrip.hidden = true;
    showBanner(si.isBoss ? ('👑 STAGE ' + G.stage + ' · BOSS') : ('STAGE ' + G.stage), 1.1, si.isBoss ? 'boss' : '');
    updateHud(true);
    if (G.bonusNote) { const bm = G.bonusNote; G.bonusNote = ''; setTimeout(() => { if (G.phase === 'playing' || G.phase === 'prep') toast('🎁 ' + bm, 'gold'); }, 1100); }
  }

  function waveCleared() {
    const bonus = Math.round((18 + G.stage * 2.2) * G.mods.goldMult);
    G.gold += bonus; G.goldEarned += bonus;
    addUlt(4);
    sfx.waveClear();
    updateHud(true);
    showBanner(tr('waveClearBanner') + ' +' + bonus + 'G', 0.9, 'clear');
    G.phase = 'clearing'; G.clearT = 0.8;
  }

  let unlockPending = null;
  function stageClear() {
    const si = G.si || D.stageInfo(G.stage);
    const s = G.stage;
    const ch = D.CHAPTERS[si.c];
    const pct = G.wallHP / G.wallMax;
    const stars = pct >= 0.8 ? 3 : (pct >= 0.5 ? 2 : 1);
    const prevCleared = save.stageCleared || 0;
    const firstClear = s > prevCleared;
    if (firstClear) save.stageCleared = s;
    const st = chapterState(ch.id);
    st.bestWave = Math.max(st.bestWave || 0, si.w);
    st.stars = Math.max(st.stars || 0, stars);
    if (si.w === 10) st.cleared = true;
    save.chapters[ch.id] = st;
    // 보상: 스테이지 클리어 골드 + 보스 스테이지 대량 골드·별빛 보석
    const isBoss = si.isBoss;
    const mult = firstClear ? 1 : 0.4;
    let rewardGold = Math.round((20 + s * 2.0) * G.mods.goldMult * mult);
    let rewardGems = 0;
    if (isBoss) { rewardGold += Math.round((100 + si.c * 60) * mult); rewardGems += firstClear ? (6 + si.c * 2) : 0; }
    const legend = D.LEGEND_STAGES[s];
    let titleGot = null;
    if (legend && firstClear) {
      rewardGems += legend.gems;
      if (!save.titles.some((t) => t.ko === legend.title.ko)) { save.titles.push(legend.title); titleGot = legend.title; }
    }
    G.gold += rewardGold; G.goldEarned += rewardGold;
    if (rewardGems > 0) save.bank.gems = (save.bank.gems || 0) + rewardGems;
    G.lastClear = { stage: s, firstClear, rewardGold, rewardGems, isBoss, titleGot };
    persist();
    G.phase = 'clear';
    audio.duck(true);
    sfx.victory();
    let sh = '';
    for (let i = 1; i <= 3; i++) sh += `<span class="cstar${i <= stars ? ' on' : ''}" style="animation-delay:${0.15 * i}s">★</span>`;
    els.clearStars.innerHTML = sh;
    els.clearBossBadge.hidden = !isBoss;
    if (isBoss) els.clearBossBadge.textContent = s === D.STAGE_MAX ? '👑 FINAL BOSS CLEAR!' : 'BOSS CLEAR!';
    els.clearTitle.textContent = tr('stageClearTitle', { n: s });
    els.clearSub.textContent = ch.name[lang()] + ' · STAGE ' + s + '/' + D.STAGE_MAX;
    els.clearKills.textContent = G.kills;
    els.clearGold.textContent = Math.floor(G.goldEarned);
    els.clearTime.textContent = fmtTime(G.time);
    let maxStar = 0;
    D.HERO_ORDER.forEach((h) => { if ((save.codex[h] || 0) > maxStar) maxStar = save.codex[h]; });
    els.clearMaxStar.textContent = '★' + Math.max(1, maxStar);
    let rw = `<span class="cr-item"><img src="assets/ui/icon-coin.png" alt="" draggable="false"><b>+${rewardGold}</b><em>${tr('goldLabel')}</em></span>`;
    if (rewardGems > 0) rw += `<span class="cr-item"><img src="assets/ui/icon-diamond.png" alt="" draggable="false"><b>+${rewardGems}</b><em>${tr('gemsLabel')}</em></span>`;
    if (isBoss) rw += `<b class="cr-boss">${tr('bossReward')}</b>`;
    if (titleGot) rw += `<span class="cr-item cr-title"><span class="cr-emoji" aria-hidden="true">🏅</span><b>${titleGot[lang()]}</b></span>`;
    els.clearReward.innerHTML = rw;
    // 다음 해금 안내
    const unlockHero = firstClear ? D.UNLOCK_BY_STAGE[s] : null;
    if (s >= D.STAGE_MAX) {
      els.unlockNote.hidden = false; els.unlockNote.textContent = '✦ ' + tr('allStagesClear');
    } else if (unlockHero) {
      els.unlockNote.hidden = false; els.unlockNote.textContent = '✦ ' + tr('unlockHeroTitle');
    } else {
      const nextUnlock = D.UNLOCK_STAGES.find((u) => u > s);
      if (nextUnlock && nextUnlock <= s + 5) { els.unlockNote.hidden = false; els.unlockNote.textContent = '✦ NEXT: STAGE ' + nextUnlock + ' · ???'; }
      else els.unlockNote.hidden = true;
    }
    els.nextStageBtn.hidden = s >= D.STAGE_MAX;
    els.nextStageBtn.textContent = tr('nextStage');
    els.clearOverlay.hidden = false;
    if (window.SBMini && window.SBMini.refresh) window.SBMini.refresh();
    if (unlockHero) { const h = unlockHero; setTimeout(() => { if (G.phase === 'clear') showUnlockPopup(h, s); }, 500); }
  }

  function showUnlockPopup(type, stage) {
    unlockPending = type;
    const hd = D.HEROES[type];
    els.unlockArt.innerHTML = `<div class="ul-hero" style="--hc:${hd.glow}"><img src="${hd.img}" alt="${heroName(type)}" draggable="false"></div>`;
    els.unlockName.textContent = heroName(type);
    els.unlockTitle.textContent = heroTitle(type) + ' · ' + hd.role[lang()];
    els.unlockSkill.innerHTML = `<b>${hd.skill[lang()]}</b><span>${hd.skillDesc[lang()]}</span>`;
    els.unlockFree.textContent = '🎉 ' + tr('unlockHeroSub', { n: stage }) + ' ' + tr('unlockHeroFree', { name: heroName(type) });
    els.unlockOverlay.hidden = false;
    audio.victory();
    const box = els.unlockParticles; box.innerHTML = '';
    for (let i = 0; i < 26; i++) {
      const sp = document.createElement('i');
      sp.className = 'ul-p' + (i % 3 === 0 ? ' star' : '');
      const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3, d = 90 + Math.random() * 110;
      sp.style.setProperty('--dx', Math.cos(a) * d + 'px'); sp.style.setProperty('--dy', Math.sin(a) * d + 'px');
      sp.style.animationDelay = (i * 0.02) + 's';
      box.appendChild(sp);
    }
  }
  function confirmUnlock() {
    const type = unlockPending; unlockPending = null;
    els.unlockOverlay.hidden = true;
    if (!type) return;
    let idx = -1;
    for (let i = 0; i < 16; i++) if (!G.grid[i]) { idx = i; break; }
    // v3.7 — 스테이지 클리어 직후(nextStage에서 보드가 0으로 리셋)라면 새 판 시작 때 ★2로 지급
    if (idx >= 0 && G.phase !== 'title' && G.phase !== 'clear') {
      G.grid[idx] = { type, star: 2, cd: 0.3 };
      save.codex[type] = Math.max(save.codex[type] || 0, 2);
      renderGrid(); updateSelBar();
      toast('★2 ' + heroName(type), 'gold');
    } else {
      save.bank.freeHero = type;
      save.codex[type] = Math.max(save.codex[type] || 0, 1);
    }
    persist();
    sfx.merge(4);
    if (window.SBMini && window.SBMini.refresh) window.SBMini.refresh();
  }

  function nextStage() {
    if (G.stage >= D.STAGE_MAX) return;
    els.clearOverlay.hidden = true;
    const nextS = G.stage + 1;
    save.lastStage = nextS; persist();
    // v3.7 — 매 스테이지 리셋: 보드·골드·성벽·궁극기·날개 사용 횟수를 0에서 새로 시작 (영구 데이터·축복은 계승)
    resetBoardForStage(nextS);
    renderGrid();
    updateSelBar();
    updateHud(true);
    updateUltUI();
    updateActUI(true);
    audio.duck(false);
    G.pendingNext = true;
    const choices = pickBlessings();
    if (choices.length) {
      G.phase = 'blessing';
      G.pendingResetToast = nextS;
      audio.duck(true);
      sfx.blessingOpen();
      offerBlessing();
    } else {
      G.pendingNext = false;
      G.phase = 'playing';
      startWave();
      toast(tr('stageResetToast', { n: nextS }), 'wing', 2200);
    }
    if (window.SBMini && window.SBMini.refresh) window.SBMini.refresh();
  }

  function gameOver() {
    if (G.phase === 'gameover' || G.phase === 'clear') return;
    G.phase = 'gameover';
    audio.duck(true);
    sfx.defeat();
    els.gameoverTitle.textContent = tr('stageFailTitle');
    els.gameoverSub.textContent = tr('stageFailSub', { n: G.stage });
    els.resWave.textContent = 'STAGE ' + G.stage + ' / ' + D.STAGE_MAX;
    els.resKills.textContent = G.kills;
    els.resGold.textContent = Math.floor(G.goldEarned);
    els.resTime.textContent = fmtTime(G.time);
    els.resBest.textContent = tr('progressMax', { n: save.stageCleared || 0 });
    els.gameoverOverlay.hidden = false;
    if (window.SBMini && window.SBMini.refresh) window.SBMini.refresh();
  }


  function fmtTime(s) {
    const m = Math.floor(s / 60), ss = Math.floor(s % 60);
    return String(m).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
  }

  /* ------------------------------------------------------------------ */
  /* blessings                                                           */
  /* ------------------------------------------------------------------ */
  function blessingAvailable(b) {
    const have = G.mods.stacks[b.id] || 0;
    if (have >= b.max) return false;
    if (b.needsDamage && G.wallHP >= G.wallMax - 5) return false;
    return true;
  }
  function pickBlessings() {
    const pool = D.BLESSINGS.filter(blessingAvailable).slice();
    const picks = [];
    while (picks.length < 3 && pool.length) {
      let total = 0;
      pool.forEach((b) => { total += b.w; });
      let r = Math.random() * total;
      let idx = 0;
      for (let i = 0; i < pool.length; i++) { r -= pool[i].w; if (r <= 0) { idx = i; break; } }
      picks.push(pool.splice(idx, 1)[0]);
    }
    return picks;
  }
  function offerBlessing() {
    const choices = pickBlessings();
    G.blessingChoices = choices;
    els.blessingCards.innerHTML = choices.map((b) => {
      const have = G.mods.stacks[b.id] || 0;
      return `<button type="button" class="bless-card" data-b="${b.id}">
        <span class="bl-ico" aria-hidden="true">${b.icon}</span>
        <span class="bl-body">
          <strong class="bl-name">${b.name[lang()]}${have ? ` <em>Lv.${have + 1}</em>` : ''}</strong>
          <span class="bl-desc">${b.desc[lang()]}</span>
        </span>
        <span class="bl-chev" aria-hidden="true">›</span>
      </button>`;
    }).join('');
    els.blessingOverlay.hidden = false;
  }
  function applyBlessing(id) {
    const b = D.BLESSINGS.find((x) => x.id === id);
    if (!b) return;
    const m = G.mods;
    m.stacks[id] = (m.stacks[id] || 0) + 1;
    switch (id) {
      case 'atk': m.atk *= 1.2; break;
      case 'atkspeed': m.atkspeed *= 1.25; break;
      case 'crit': m.crit += 0.15; break;
      case 'critdmg': m.critMult += 0.5; break;
      case 'bolt': m.bolt += 1; break;
      case 'summon': m.summonDisc += 4; break;
      case 'gold': m.goldMult *= 1.3; break;
      case 'ult': m.ultMult *= 1.35; break;
      case 'wall': m.wallBonus += 0.25; G.wallMax = Math.round(D.WALL_BASE * (1 + 0.08 * (G.stage - 1)) * (1 + m.wallBonus)); G.wallHP = Math.min(G.wallMax, G.wallHP + 25); break;
      case 'aoe': m.aoe *= 1.25; break;
      case 'bossdmg': m.bossDmg *= 1.4; break;
      case 'stun': m.stunChance = (m.stunChance || 0) + 0.12; break;
      case 'knock': m.knock = (m.knock || 0) + 10; break;
      case 'luna': m.luna.atk *= 1.4; m.luna.splash *= 1.15; break;
      case 'popo': m.popo.atk *= 1.35; m.popo.speed *= 1.1; break;
      case 'momo': m.momo.atk *= 1.35; m.momo.splash *= 1.2; break;
      case 'seoli': m.seoli.atk *= 1.35; m.seoli.slowDur *= 1.3; break;
      case 'bounty': G.gold += 90; G.goldEarned += 90; break;
      case 'heal': G.wallHP = Math.min(G.wallMax, G.wallHP + 35); break;
      default: break;
    }
    updateHud(true);
  }
  function chooseBlessing(id) {
    if (G.phase !== 'blessing') return;
    applyBlessing(id);
    sfx.blessingPick();
    audio.duck(false);
    els.blessingOverlay.hidden = true;
    toast('✦ ' + (D.BLESSINGS.find((b) => b.id === id).name[lang()]), 'gold');
    if (G.pendingNext) { G.pendingNext = false; G.phase = 'playing'; startWave(); }
    else G.phase = 'playing';
    // v3.7 — 축복 토스트가 지나간 뒤 「보드 리셋 · 0에서 새 출발」 안내
    if (G.pendingResetToast) {
      const n = G.pendingResetToast; G.pendingResetToast = 0;
      setTimeout(() => { if (G.phase === 'playing' || G.phase === 'prep') toast(tr('stageResetToast', { n }), 'wing', 2200); }, 950);
    }
  }

  /* ------------------------------------------------------------------ */
  /* grid: render + interactions                                         */
  /* ------------------------------------------------------------------ */
  function tierInnerHTML(type, star) {
    const h = D.HEROES[type];
    let s = '';
    if (star >= 2) s += '<div class="fx-circle"><i></i></div>';
    if (star >= 5) s += '<div class="fx-rays"></div>';
    if (star >= 3) s += '<div class="fx-aura"></div>';
    if (star >= 4) s += '<img class="fx-wings" src="assets/deco/deco-wings.png" alt="" draggable="false">';
    s += `<img class="hero-img atk-img" src="${heroAtkImg(type)}" alt="" draggable="false">`;
    s += `<img class="hero-img idle-img" src="${h.img}" alt="${heroName(type)}" draggable="false">`;
    if (star >= 3) s += '<img class="fx-crown" src="assets/deco/deco-crown.png" alt="" draggable="false">';
    return `<div class="hv hv-${type} t${star}" style="--hc:${h.glow}"><div class="hv-sq">${s}</div></div>`;
  }
  function actCdMax(c) { return Math.max(3.5, 5.6 - ((c && c.star) || 1) * 0.4); }
  let tileCache = [];
  function renderGrid() {
    let html = '';
    // 합체 가능한 쌍에 반짝 힌트
    const pairSet = {};
    for (let i = 0; i < 16; i++) {
      const a = G.grid[i]; if (!a || a.star >= 5) continue;
      for (let j = i + 1; j < 16; j++) { const b = G.grid[j]; if (b && b.type === a.type && b.star === a.star) { pairSet[i] = 1; pairSet[j] = 1; } }
    }
    for (let i = 0; i < 16; i++) {
      const c = G.grid[i];
      const rcCls = G.rowMode ? (Math.floor(i / 4) === G.rowPick ? ' rc-pick' : ' rc-dim') : '';
      if (!c) { html += `<div class="tile empty${rcCls}" data-i="${i}"></div>`; continue; }
      const h = D.HEROES[c.type];
      const cd = Math.max(0, G.actCd[i] || 0), cdm = actCdMax(c), ready = cd <= 0;
      html += `<div class="tile occupied t${c.star} hero-${c.type}${G.selected === i ? ' sel' : ''}${G.debuffs[i] > 0 ? ' cursed' : ''}${pairSet[i] ? ' merge-hint' : ''}${ready ? ' act-ready' : ''}${rcCls}${G.rowMode && G.rowDeadlock ? ' rc-dead' : ''}" data-i="${i}" style="--hc:${h.glow};--cd:${Math.round((1 - cd / cdm) * 100)}%">
        ${tierInnerHTML(c.type, c.star)}
        <i class="act-ring" aria-hidden="true"></i>
        <span class="wa wa-${c.type}" aria-hidden="true"></span>
        <div class="tile-stars" aria-label="★${c.star}">${starStr(c.star)}</div>
      </div>`;
    }
    els.grid.innerHTML = html;
    tileCache = [];
    for (let i = 0; i < 16; i++) tileCache[i] = els.grid.querySelector('.tile[data-i="' + i + '"]');
    G.tileAtkAt = {};
  }
  function tileEl(i) { return tileCache[i] || els.grid.querySelector('.tile[data-i="' + i + '"]'); }

  function summonCost() { return Math.max(8, D.SUMMON_BASE - G.mods.summonDisc); }
  const SELL_VAL = [10, 25, 55, 120, 250];
  function sellValue(c) { return SELL_VAL[c.star - 1] || 10; }

  function discover(type, star) {
    const prev = save.codex[type] || 0;
    let wingNew = false;
    if (prev === 0) {
      save.codex[type] = star;
      persist();
      toast(tr('newHero', { name: heroName(type) }), 'gold');
    } else if (star > prev) {
      save.codex[type] = star;
      persist();
    }
    // v3.7 — 한 번이라도 ★4(날개) 도달 → 영구 등록(localStorage). 다음 판부터 터치로 즉시 출전!
    if (star >= 4 && !save.wings[type]) {
      save.wings[type] = true;
      persist();
      wingNew = true;
    }
    return wingNew;
  }

  /* ------------------------------------------------------------------ */
  /* 🪽 v3.7 ★4 날개 출전 바 — ★4 달성 영웅을 터치 한 번으로 즉시 소환      */
  /* ------------------------------------------------------------------ */
  let wingBarSig = '';
  function wingHeroes() { return D.HERO_ORDER.filter((h) => !!save.wings[h]); }
  function wingUsesLeft(type) { return Math.max(0, WING_USES_PER_STAGE - (G.wingUses[type] || 0)); }

  function renderWingBar(force) {
    const bar = el('wingBar'), list = el('wingList');
    if (!bar || !list) return;
    const wt = el('wingTitle'); if (wt) wt.textContent = tr('wingBarTitle');
    const heroes = wingHeroes();
    bar.classList.toggle('wing-empty', !heroes.length);
    if (!heroes.length) {
      if (force || wingBarSig !== 'empty|' + lang()) {
        wingBarSig = 'empty|' + lang();
        list.innerHTML = `<span class="wing-hint">${tr('wingBarHint')}</span>`;
      }
      return;
    }
    const sig = lang() + '|' + heroes.map((h) => h + ':' + wingUsesLeft(h)).join(',');
    if (!force && sig === wingBarSig) return;
    wingBarSig = sig;
    list.innerHTML = heroes.map((h) => {
      const hd = D.HEROES[h];
      const left = wingUsesLeft(h);
      const cp = D.heroCp(h).toLocaleString('en-US');
      return `<button type="button" class="wing-chip tier-${hd.tier}${left <= 0 ? ' used' : ''}" data-wing="${h}" style="--hc:${hd.glow}" aria-label="${tr('wingAria', { name: heroName(h), n: left })}">
        <span class="wc-face"><img src="${hd.img}" alt="" draggable="false"><img class="wc-wings" src="assets/deco/deco-wings.png" alt="" draggable="false"></span>
        <b class="wc-tier">${hd.tier}</b>
        <i class="wc-uses">${left > 0 ? '×' + left : '0'}</i>
        <em class="wc-cp">CP ${cp}</em>
      </button>`;
    }).join('');
  }

  function celebrateWing(type) {
    renderWingBar(true);
    toast(tr('wingRegisteredToast', { name: heroName(type) }), 'wing', 3600);
    showBanner(tr('wingRegisteredBanner', { name: heroName(type) }), 2.3, 'wing');
    try { sfx.victory(); } catch (e) { /* ignore */ }
  }

  function wingSummon(type) {
    if (G.phase !== 'playing' && G.phase !== 'prep') return false;
    if (!D.HEROES[type] || !save.wings[type]) return false;
    if (wingUsesLeft(type) <= 0) {
      toast(tr('wingEmptyToast'), 'wing', 1900);
      try { sfx.deny(); } catch (e) { /* ignore */ }
      return false;
    }
    const empties = [];
    for (let i = 0; i < 16; i++) if (!G.grid[i]) empties.push(i);
    if (!empties.length) { toast(tr('gridFull')); try { sfx.deny(); } catch (e) { /* ignore */ } bump(els.grid); return false; }
    const slot = empties[Math.floor(Math.random() * empties.length)];
    G.wingUses[type] = (G.wingUses[type] || 0) + 1;
    G.grid[slot] = { type, star: 1, cd: 0.22 + Math.random() * 0.22 };
    discover(type, 1);
    try { sfx.summon(); sfx.coin(); } catch (e) { /* ignore */ }
    renderGrid();
    updateSelBar();
    updateHud(true);
    const tile = tileEl(slot);
    if (tile) {
      tile.classList.add('summon-pop', 'wing-pop');
      setTimeout(() => { const t2 = tileEl(slot); if (t2) t2.classList.remove('summon-pop', 'wing-pop'); }, 560);
    }
    fxSpawn(slot, type, 1);
    renderWingBar(true);
    toast(tr('wingUseToast', { name: heroName(type) }), 'wing', 1300);
    return true;
  }

  function doSummon() {
    if (G.phase !== 'playing' && G.phase !== 'prep') return;
    const cost = summonCost();
    if (G.gold < cost) { toast(tr('notEnoughGold')); sfx.deny(); bump(els.summonBtn); return; }
    const empties = [];
    for (let i = 0; i < 16; i++) if (!G.grid[i]) empties.push(i);
    if (!empties.length) { toast(tr('gridFull')); sfx.deny(); bump(els.grid); return; }
    G.gold -= cost;
    const slot = empties[Math.floor(Math.random() * empties.length)];
    const pool = unlockedHeroes();
    const type = pool[Math.floor(Math.random() * pool.length)];
    const superS = Math.random() < 0.08;
    const star = superS ? 2 : 1;
    G.grid[slot] = { type, star, cd: 0.35 + Math.random() * 0.3 };
    discover(type, star);
    sfx.summon();
    renderGrid();
    updateSelBar();
    const tile = tileEl(slot);
    if (tile) {
      tile.classList.add('summon-pop');
      setTimeout(() => { const t2 = tileEl(slot); if (t2) t2.classList.remove('summon-pop'); }, 520);
    }
    fxSpawn(slot, type, star);
    if (superS) { toast(tr('superSummon'), 'gold'); sfx.merge(2); }
    updateHud(true);
  }

  function clearSelection() { G.selected = -1; }

  function tryMerge(fromIdx, toIdx) {
    const a = G.grid[fromIdx], b = G.grid[toIdx];
    if (!a || !b || a === b) return false;
    if (a.type !== b.type || a.star !== b.star) return false;
    if (a.star >= 5) {
      toast(tr('maxStarToast')); sfx.deny();
      G.selected = -1; renderGrid(); updateSelBar();
      return 'deny';
    }
    const nstar = a.star + 1;
    G.grid[toIdx] = { type: b.type, star: nstar, cd: 0.15 };
    G.grid[fromIdx] = null;
    G.selected = -1;
    const wingNew = discover(b.type, nstar);
    sfx.merge(nstar);
    renderGrid();
    updateSelBar();
    fxMerge(toIdx, b.type, nstar);
    toast(tr('mergedToast', { n: nstar, name: heroName(b.type) }), 'gold');
    if (nstar >= 4) { G.shake = Math.max(G.shake, nstar === 5 ? 6 : 3.5); G.flash = Math.max(G.flash, nstar === 5 ? 0.5 : 0.2); }
    if (wingNew) celebrateWing(b.type);
    return true;
  }

  function handleTap(i) {
    if (G.phase !== 'playing' && G.phase !== 'prep') return;
    if (G.rowMode) { rowPickTap(Math.floor(i / 4)); return; }
    // 영웅 탭 → 해당 영웅의 고유 액티브 스킬 발동(쿨타임이 찼을 때)
    if (G.grid[i] && G.phase === 'playing' && (G.actCd[i] || 0) <= 0) tryActiveSkill(i);
    if (G.selected < 0) {
      if (!G.grid[i]) return;
      G.selected = i; sfx.select(); renderGrid(); updateSelBar();
      return;
    }
    if (G.selected === i) { clearSelection(); renderGrid(); updateSelBar(); return; }
    const from = G.selected;
    const a = G.grid[from], b = G.grid[i];
    if (!a) { clearSelection(); renderGrid(); updateSelBar(); return; }
    if (!b) {
      G.grid[i] = a; G.grid[from] = null; G.selected = -1;
      sfx.select(); renderGrid(); updateSelBar();
    } else if (a.type === b.type && a.star === b.star) {
      tryMerge(from, i);
    } else {
      G.grid[i] = a; G.grid[from] = b; G.selected = -1;
      sfx.select(); renderGrid(); updateSelBar();
    }
  }

  function sellSelected() {
    const i = G.selected;
    if (i < 0 || !G.grid[i]) return;
    const c = G.grid[i];
    const val = sellValue(c);
    G.gold += val;
    G.grid[i] = null; G.selected = -1;
    sfx.coin();
    toast(tr('soldHero', { name: heroName(c.type), n: val }));
    renderGrid(); updateSelBar(); updateHud(true);
  }

  /* ------------------------------------------------------------------ */
  /* 🧹 한 줄 지우기 (v3.6) — 16칸 만석 + 합체 불가 교착 탈출           */
  /* ------------------------------------------------------------------ */
  const ROW_REFUND = [12, 28, 60, 130, 260];   // ★1..★5 전액 환급 기준
  const ROW_TIDY_RATE = 0.6;                   // 교착이 아닌 일반 정리는 60% 환급
  let rowUiSig = '';
  function isGridDeadlocked() {
    let full = true, mergeable = false;
    for (let i = 0; i < 16; i++) {
      const a = G.grid[i];
      if (!a) { full = false; continue; }
      if (a.star >= 5) continue;
      for (let j = i + 1; j < 16; j++) {
        const b = G.grid[j];
        if (b && b.type === a.type && b.star === a.star && b.star < 5) mergeable = true;
      }
    }
    return full && !mergeable;
  }
  function rowHasAny(row) { for (let c = 0; c < 4; c++) if (G.grid[row * 4 + c]) return true; return false; }
  function rowRefundOf(row, full) {
    let total = 0, cells = 0;
    for (let c = 0; c < 4; c++) {
      const cell = G.grid[row * 4 + c]; if (!cell) continue;
      cells++;
      const base = ROW_REFUND[clamp(cell.star, 1, 5) - 1] || 12;
      total += full ? base : Math.floor(base * ROW_TIDY_RATE);
    }
    return { total: total, cells: cells };
  }
  function recommendRow() {
    // 별이 가장 낮은 줄 (합계 최소) — 동점이면 더 아래 줄
    let best = -1, bestScore = Infinity;
    for (let r = 0; r < 4; r++) {
      let s = 0, n = 0;
      for (let c = 0; c < 4; c++) { const cell = G.grid[r * 4 + c]; if (cell) { s += cell.star; n++; } }
      if (!n) continue;
      if (s <= bestScore) { bestScore = s; best = r; }
    }
    return best;
  }
  function updateRowClearUI() {
    if (!els.rowClearBanner) return;
    const active = (G.phase === 'playing' || G.phase === 'prep');
    const dead = active ? isGridDeadlocked() : false;
    G.rowDeadlock = dead;
    const hasAny = G.grid.some(function (c) { return !!c; });
    const sig = [active, dead, G.rowMode, G.rowPick, hasAny, G.selected].join('|');
    if (sig === rowUiSig) return;
    rowUiSig = sig;
    els.rowClearBanner.hidden = !(active && dead && !G.rowMode);
    if (els.tidyBtn) {
      els.tidyBtn.hidden = !active;
      els.tidyBtn.disabled = !hasAny && !G.rowMode;
      els.tidyBtn.classList.toggle('urge', active && dead && !G.rowMode);
      els.tidyBtn.classList.toggle('on', G.rowMode);
      if (els.tidyLbl) els.tidyLbl.textContent = tr('rowClearTidy');
    }
    if (els.rowClearTitle) els.rowClearTitle.textContent = tr('rowClearTitle');
    if (els.rowClearSub) els.rowClearSub.textContent = tr('rowClearDeadlockSub');
    if (els.rowPickCancel) els.rowPickCancel.textContent = tr('rowPickCancel');
    if (G.rowMode && active) { els.selBar.hidden = true; }
    els.rowPickBar.hidden = !(G.rowMode && active);
    if (G.rowMode && active) {
      els.rowPickTitle.textContent = tr('rowPickTitle');
      els.rowPickFee.textContent = G.rowDeadlock ? tr('rowClearFeeDead') : tr('rowClearFeeNormal');
      const btns = els.rowPickRows.querySelectorAll('.rp-row');
      for (let r = 0; r < 4; r++) {
        const b = btns[r]; if (!b) continue;
        const any = rowHasAny(r);
        const rf = rowRefundOf(r, G.rowDeadlock);
        b.classList.toggle('sel', G.rowPick === r);
        b.disabled = !any;
        b.innerHTML = `<b>${tr('rowPickRow', { n: r + 1 })}</b><i>${tr('rowPickRefund', { g: rf.total })}</i>`;
      }
      const anySel = G.rowPick >= 0 && rowHasAny(G.rowPick);
      const rf = anySel ? rowRefundOf(G.rowPick, G.rowDeadlock).total : 0;
      els.rowPickConfirm.disabled = !anySel;
      els.rowPickConfirm.textContent = anySel ? tr('rowPickConfirm', { n: G.rowPick + 1, g: rf }) : tr('rowPickTitle');
      els.rowPickConfirm.classList.toggle('dead', G.rowDeadlock);
    }
  }
  function openRowClear() {
    if (G.phase !== 'playing' && G.phase !== 'prep') return;
    if (G.rowMode) { closeRowClear(); return; }
    if (!G.grid.some(function (c) { return !!c; })) { toast(tr('rowPickNoGrid')); sfx.deny(); return; }
    G.rowDeadlock = isGridDeadlocked();
    G.rowMode = true; G.rowPick = recommendRow();
    if (G.selected >= 0) G.selected = -1;
    rowUiSig = '';
    renderGrid(); updateSelBar(); updateRowClearUI();
    try { sfx.select(); } catch (e) { /* ignore */ }
  }
  function closeRowClear() {
    if (!G.rowMode) return;
    G.rowMode = false; G.rowPick = -1; rowUiSig = '';
    renderGrid(); updateSelBar(); updateRowClearUI();
    try { sfx.select(); } catch (e) { /* ignore */ }
  }
  function rowPickTap(row) {
    if (!G.rowMode) return;
    if (!rowHasAny(row)) { toast(tr('rowPickEmpty')); sfx.deny(); return; }
    if (G.rowPick === row) { confirmRowClear(); return; }
    G.rowPick = row; rowUiSig = '';
    renderGrid(); updateRowClearUI();
    try { sfx.select(); } catch (e) { /* ignore */ }
  }
  function fxRowClear(row, dead) {
    const t0 = tileEl(row * 4), { r, tw, th } = tileMetrics(), wr = els.gridWrap.getBoundingClientRect();
    if (!t0) return;
    const bar = document.createElement('div');
    bar.className = 'fx-rowclear' + (dead ? ' dead' : '');
    bar.style.left = (r.left - wr.left) + 'px'; bar.style.top = (r.top - wr.top + row * (th + GAP)) + 'px';
    bar.style.width = r.width + 'px'; bar.style.height = th + 'px';
    els.fxLayer.appendChild(bar); setTimeout(() => bar.remove(), 680);
    for (let c = 0; c < 4; c++) {
      const idx = row * 4 + c, cell = G.grid[idx]; if (!cell) continue;
      const p = tileCenter(idx);
      const ring = document.createElement('div'); ring.className = 'fx-ring s' + clamp(cell.star, 1, 5);
      ring.style.left = p.x + 'px'; ring.style.top = p.y + 'px'; ring.style.setProperty('--hc', D.HEROES[cell.type].glow);
      els.fxLayer.appendChild(ring); setTimeout(() => ring.remove(), 700);
      for (let k = 0; k < 10; k++) {
        const sp = document.createElement('i'); sp.className = 'fx-part';
        sp.style.left = p.x + 'px'; sp.style.top = p.y + 'px';
        const a = Math.random() * Math.PI * 2, dist = 28 + Math.random() * 48;
        sp.style.setProperty('--dx', Math.cos(a) * dist + 'px'); sp.style.setProperty('--dy', Math.sin(a) * dist + 'px');
        sp.style.setProperty('--hc', D.HEROES[cell.type].glow);
        els.fxLayer.appendChild(sp); setTimeout(() => sp.remove(), 760);
      }
    }
  }
  function confirmRowClear() {
    if (!G.rowMode || G.rowPick < 0) return;
    const row = G.rowPick;
    if (!rowHasAny(row)) { toast(tr('rowPickEmpty')); sfx.deny(); return; }
    const dead = isGridDeadlocked();
    const rf = rowRefundOf(row, dead);
    fxRowClear(row, dead);
    for (let c = 0; c < 4; c++) G.grid[row * 4 + c] = null;
    G.gold += rf.total; G.goldEarned += rf.total;
    G.rowMode = false; G.rowPick = -1; G.selected = -1; rowUiSig = '';
    G.flash = Math.max(G.flash, 0.22); G.shake = Math.max(G.shake, 3.5);
    try { sfx.merge(3); sfx.coin(); } catch (e) { /* ignore */ }
    toast(tr('rowClearDone', { n: rf.total }), 'gold');
    renderGrid(); updateSelBar(); updateHud(true); updateRowClearUI();
  }

  /* ---------- drag & drop ---------- */
  let drag = null;
  function tileMetrics() {
    const r = els.grid.getBoundingClientRect();
    const tw = (r.width - GAP * 3) / 4;
    const th = (r.height - GAP * 3) / 4;
    return { r, tw, th };
  }
  function cellAtPoint(cx, cy) {
    const { r, tw, th } = tileMetrics();
    const x = cx - r.left, y = cy - r.top;
    if (x < -8 || y < -8 || x > r.width + 8 || y > r.height + 8) return -1;
    const col = clamp(Math.floor(x / (tw + GAP)), 0, 3);
    const row = clamp(Math.floor(y / (th + GAP)), 0, 3);
    return row * 4 + col;
  }
  function onGridDown(e) {
    if (G.phase !== 'playing' && G.phase !== 'prep') return;
    const tile = e.target.closest ? e.target.closest('.tile') : null;
    if (!tile) return;
    const i = +tile.dataset.i;
    if (G.rowMode) {
      drag = { id: e.pointerId, from: i, x0: e.clientX, y0: e.clientY, active: false, ghost: null, over: -1, rowPick: true };
      try { els.grid.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      e.preventDefault();
      return;
    }
    drag = { id: e.pointerId, from: i, x0: e.clientX, y0: e.clientY, active: false, ghost: null, over: -1 };
    try { els.grid.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    e.preventDefault();
  }
  function onGridMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.rowPick) return;
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.active && G.grid[drag.from] && (Math.abs(dx) > 7 || Math.abs(dy) > 7)) startDrag(e);
    if (!drag.active) return;
    moveGhost(e);
    const over = cellAtPoint(e.clientX, e.clientY);
    if (over !== drag.over) markDrop(over);
  }
  function startDrag(e) {
    drag.active = true;
    const idx = drag.from;
    if (G.selected >= 0) { G.selected = -1; updateSelBar(); }
    const src = tileEl(idx);
    const wrap = src ? src.querySelector('.hv') : null;
    const ghost = document.createElement('div');
    ghost.className = 'drag-ghost tile occupied t' + G.grid[idx].star + ' hero-' + G.grid[idx].type;
    ghost.style.setProperty('--hc', D.HEROES[G.grid[idx].type].glow);
    if (wrap) ghost.innerHTML = wrap.outerHTML;
    els.fxLayer.appendChild(ghost);
    drag.ghost = ghost;
    if (src) src.classList.add('drag-src');
    moveGhost(e);
  }
  function moveGhost(e) {
    if (!drag || !drag.ghost) return;
    const wr = els.gridWrap.getBoundingClientRect();
    const { tw, th } = tileMetrics();
    drag.ghost.style.width = tw + 'px'; drag.ghost.style.height = th + 'px';
    drag.ghost.style.transform = `translate(${e.clientX - wr.left - tw / 2}px, ${e.clientY - wr.top - th * 0.68}px)`;
  }
  function markDrop(over) {
    drag.over = over;
    els.grid.querySelectorAll('.tile').forEach((t) => t.classList.remove('drop-ok', 'drop-swap'));
    if (over < 0 || over === drag.from) return;
    const tEl = tileEl(over);
    if (!tEl) return;
    const a = G.grid[drag.from], b = G.grid[over];
    if (b && a.type === b.type && a.star === b.star && a.star < 5) tEl.classList.add('drop-ok');
    else if (!b || b.type !== a.type || b.star !== a.star) tEl.classList.add('drop-swap');
  }
  function finishDrag(d, e) {
    const over = cellAtPoint(e.clientX, e.clientY);
    if (d.ghost) d.ghost.remove();
    els.grid.querySelectorAll('.tile').forEach((t) => t.classList.remove('drop-ok', 'drop-swap', 'drag-src'));
    const from = d.from;
    if (over < 0 || over === from) { renderGrid(); return; }
    const a = G.grid[from], b = G.grid[over];
    if (!a) { renderGrid(); return; }
    if (b && a.type === b.type && a.star === b.star) {
      tryMerge(from, over);
    } else {
      G.grid[over] = a; G.grid[from] = b;
      sfx.select();
      renderGrid();
      updateSelBar();
    }
  }
  function onGridUp(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (d.rowPick) { rowPickTap(Math.floor(d.from / 4)); return; }
    if (d.active) finishDrag(d, e);
    else handleTap(d.from);
  }
  function onGridCancel(e) {
    if (!drag) return;
    if (drag.ghost) drag.ghost.remove();
    els.grid.querySelectorAll('.tile').forEach((t) => t.classList.remove('drop-ok', 'drop-swap', 'drag-src'));
    renderGrid();
    drag = null;
  }

  /* ---------- DOM fx ---------- */
  function tileCenter(i) {
    const t = tileEl(i), wr = els.gridWrap.getBoundingClientRect();
    if (!t) return { x: 0, y: 0 };
    const r = t.getBoundingClientRect();
    return { x: r.left - wr.left + r.width / 2, y: r.top - wr.top + r.height / 2 };
  }
  function fxMerge(i, type, star) {
    const { x, y } = tileCenter(i);
    const glow = D.HEROES[type].glow;
    const pillar = document.createElement('div');
    pillar.className = 'fx-pillar s' + star;
    pillar.style.left = x + 'px'; pillar.style.top = y + 'px';
    pillar.style.setProperty('--hc', glow);
    els.fxLayer.appendChild(pillar);
    setTimeout(() => pillar.remove(), 850);
    const ring = document.createElement('div');
    ring.className = 'fx-ring s' + star;
    ring.style.left = x + 'px'; ring.style.top = y + 'px';
    ring.style.setProperty('--hc', glow);
    els.fxLayer.appendChild(ring);
    setTimeout(() => ring.remove(), 700);
    const n = 8 + star * 3;
    for (let k = 0; k < n; k++) {
      const p = document.createElement('i');
      p.className = 'fx-part';
      p.style.left = x + 'px'; p.style.top = y + 'px';
      const ang = Math.random() * Math.PI * 2, dist = 26 + Math.random() * (26 + star * 10);
      p.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      p.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
      p.style.setProperty('--hc', glow);
      els.fxLayer.appendChild(p);
      setTimeout(() => p.remove(), 760);
    }
    const ft = document.createElement('div');
    ft.className = 'fx-float s' + star;
    ft.textContent = starStr(star);
    ft.style.left = x + 'px'; ft.style.top = y + 'px';
    ft.style.setProperty('--hc', glow);
    els.fxLayer.appendChild(ft);
    setTimeout(() => ft.remove(), 950);
  }
  function fxSpawn(i, type, star) {
    const { x, y } = tileCenter(i);
    const ring = document.createElement('div');
    ring.className = 'fx-spawn-ring';
    ring.style.left = x + 'px'; ring.style.top = y + 'px';
    ring.style.setProperty('--hc', D.HEROES[type].glow);
    els.fxLayer.appendChild(ring);
    setTimeout(() => ring.remove(), 620);
  }

  /* ------------------------------------------------------------------ */
  /* combat                                                              */
  /* ------------------------------------------------------------------ */
  function addUlt(v) { G.ult = Math.min(100, G.ult + v * G.mods.ultMult); }

  function pushEffect(ef) {
    if (ef.t == null) ef.t = 0;
    if (ef.dur == null) ef.dur = 0.3;
    G.effects.push(ef);
    return ef;
  }
  function addSpark(x, y, col, n) {
    for (let i = 0; i < (n || 3); i++) {
      const a = Math.random() * Math.PI * 2, sp = rnd(40, 150);
      G.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20, g: 180, life: rnd(0.18, 0.34), max: 0.34, size: rnd(1.6, 3), col: col || '#ffe9a8', shape: 'dot' });
    }
  }
  function burst(x, y, col, n, big) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = rnd(30, big ? 210 : 130);
      G.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, g: 260, life: rnd(0.3, 0.65), max: 0.65, size: rnd(2, big ? 5 : 3.6), col: Array.isArray(col) ? col[Math.floor(Math.random() * col.length)] : (col || '#ffd166'), shape: Math.random() < 0.35 ? 'star' : 'dot' });
    }
  }

  const WEAK_ELEM = { slime: 'fire', goblin: 'thunder', skeleton: 'holy', orc: 'ice', wraith: 'holy', golem: 'ice', lich: 'holy', dragon: 'ice' };
  const HERO_ELEM = { luna: 'steel', popo: 'wind', momo: 'star', seoli: 'ice', tori: 'fire', ppiyo: 'thunder', nabi: 'steel', kongi: 'poison', gomdol: 'holy', mello: 'sound', tsubaki: 'petal', koko: 'bullet' };
  let curElem = '';
  function damageEnemy(e, amount, o) {
    if (!e || e.dead) return;
    o = o || {};
    if (e.blinkT > 0) return; // 망령 어둠의 안개 — 잠시 무적
    let dmg = amount;
    const elem = o.elem || curElem;
    const weak = !!(elem && WEAK_ELEM[e.kind] === elem && !o.noWeak);
    if (weak) dmg *= (o.act ? 1.4 : 1.28);
    if (e.isBoss) dmg *= G.mods.bossDmg;
    if (e.variant && D.VARIANTS[e.variant] && D.VARIANTS[e.variant].dmgTaken) dmg *= D.VARIANTS[e.variant].dmgTaken;
    dmg = Math.max(1, Math.round(dmg));
    if (e.shieldHp > 0) {
      const ab = Math.min(e.shieldHp, dmg);
      e.shieldHp -= ab; dmg -= ab;
      if (!o.silent && ab > 0) G.texts.push({ x: e.x + rnd(-8, 8), y: e.y - e.size * 1.02, vy: -30, life: 0.6, max: 0.6, text: '🛡 -' + ab, col: '#cfe8ff', size: Math.round(15 * fxK()), crit: false });
      if (dmg <= 0) { e.flash = Math.max(e.flash, 0.6); addSpark(e.x, e.y - e.size * 0.5, '#bfe6ff', 2); return; }
    }
    e.hp -= dmg;
    e.flash = 1; e.flashBig = 0.09;
    const K = fxK();
    // 타격감: 밀림(knockback) + 짧은 히트스톱 + 치명타/보스 화면 흔들림
    if (!e.isBoss) { const kb = o.kb != null ? o.kb : (o.crit ? 9 : 4.5); e.kb = Math.max(e.kb || 0, kb); }
    G.hitstop = Math.max(G.hitstop, o.hitstop != null ? o.hitstop : (o.crit ? 0.042 : 0.028));
    if (o.crit) G.shake = Math.max(G.shake, e.isBoss ? 4.5 : 2.2);
    if (o.ult) G.shake = Math.max(G.shake, 7);
    if (!o.silent) {
      const seq = (e._tx = (e._tx || 0) + 1);
      if (o.ult) {
        // 궁극기: 대형 부채꼴 숫자 퍼짐
        const fan = (seq % 7) - 3;
        G.texts.push({ x: ef0x(e.x) + fan * 20, y: e.y - e.size * 0.9 - Math.abs(fan) * 8, vx: fan * 46, vy: -36, life: 1.15, max: 1.15, text: String(dmg), col: '#ffe066', size: Math.round(34 * K), crit: true, sub: 'ULT!', subCol: '#ff9ee0' });
      } else if (o.crit) {
        G.texts.push({ x: e.x + ((seq % 3) - 1) * 14 + rnd(-4, 4), y: e.y - e.size * 1.0 - (seq % 2) * 10 - rnd(0, 4), vy: -52, life: 1.0, max: 1.0, text: String(dmg), col: weak ? '#ffb347' : '#ffe066', size: Math.round(30 * K), crit: true, sub: weak ? 'WEAK! CRIT!' : 'CRIT!', subCol: weak ? '#ff7a3d' : '#fff3c4' });
      } else {
        G.texts.push({ x: e.x + ((seq % 3) - 1) * 16 + rnd(-4, 4), y: e.y - e.size * 1.0 - (seq % 2) * 12 - rnd(0, 4), vy: -44, life: 0.85, max: 0.85, text: String(dmg), col: weak ? '#ff9b4d' : (o.col || '#ffffff'), size: Math.round((weak ? 22 : 18) * K), crit: false, sub: weak ? 'WEAK!' : null, subCol: '#ff7a3d' });
      }
      if (G.texts.length > 60) G.texts.shift();
    }
    if (o.spark !== false) {
      addSpark(e.x, e.y - e.size * 0.5, o.col || '#ffe9a8', o.crit ? 6 : 3);
      let hitN = 0; if (!o.noHitFx) for (let k = 0; k < G.effects.length; k++) if (G.effects[k].type === 'hit') hitN++;
      if (G.effects.length < 130 && !o.noHitFx && hitN < 9) pushEffect({ type: 'hit', x: e.x + rnd(-8, 8), y: e.y - e.size * 0.5 + rnd(-9, 9), r: o.crit ? 17 : 9, col: o.col || '#ffe9a8', t: 0, dur: 0.24 });
      if (o.crit) burst(e.x, e.y - e.size * 0.5, [o.col || '#ffe066', '#ffffff', '#ffe066'], 6, false);
    }
    if (o.crit) sfx.crit();
    if (G.mods.knock && !e.isBoss) e.y = Math.max(e.size * 0.6, e.y - G.mods.knock);
    if (G.mods.stunChance && !e.isBoss && Math.random() < G.mods.stunChance) e.stunT = Math.max(e.stunT || 0, 0.7);
    if (e.hp <= 0) killEnemy(e, o);
  }
  function ef0x(x) { return x; }

  function killEnemy(e, o) {
    if (e.dead) return;
    e.dead = true;
    const g = Math.max(1, Math.round(e.gold * G.mods.goldMult));
    G.gold += g; G.goldEarned += g;
    G.kills++;
    addUlt(e.isBoss ? 5 : 1.25);
    sfx.pop();
    const cols = ['#ffd166', '#ffe9a8', '#c9b2ff', '#ffffff'];
    burst(e.x, e.y - e.size * 0.5, cols, e.isBoss ? 44 : 16, e.isBoss);
    // 분열형: 죽을 때 작은 슬라임 2마리로 갈라진다
    if (e.variant === 'split' && !e.noSplit && !e.isBoss) {
      for (let k = 0; k < 2; k++) {
        const sx = clamp(e.x + (k ? 15 : -15), 16, CW - 16);
        const shp = e.maxHp * 0.32;
        G.enemies.push({
          uid: G.uid++, kind: 'slime', lane: e.lane, x: sx, y: e.y, hp: shp, maxHp: shp, spd: e.spd * 1.1, dmg: e.dmg * 0.6,
          size: e.size * 0.62, gold: Math.max(1, Math.round(e.gold * 0.25)), isBoss: false, bossType: null, nameKey: null, variant: null,
          slowT: 0, slowAmt: 0, stunT: 0, flash: 0.6, atkT: 0, atkCd: 1.0, spawnT: 0.12, phase: rnd(0, 6.28), dead: false, bump: 0,
          shieldHp: 0, enrageT: 0, blinkT: 0, poisonT: 0, poisonDps: 0, poisonAcc: 0, cast: null, skillCd: 99, bossSkillCd: 0, noSkill: true, noSplit: true
        });
      }
    }
    if (e.isBoss) {
      sfx.explosion();
      G.shake = Math.max(G.shake, 8);
      G.flash = Math.max(G.flash, 0.35);
      showBanner(tr('bossDefeated'), 1.1, 'boss');
      G.texts.push({ x: e.x, y: e.y - e.size * 0.9, vy: -26, life: 1.0, max: 1.0, text: '+' + g + 'G', col: '#ffe066', size: 18, crit: true });
    }
    updateHud(true);
  }

  function damageWall(n) {
    if (G.wallHP <= 0 || G.phase === 'gameover' || G.phase === 'clear') return;
    if (G.wallShield > 0) {
      const ab = Math.min(G.wallShield, n);
      G.wallShield -= ab; n -= ab;
      if (ab > 0) {
        G.texts.push({ x: rnd(CW * 0.3, CW * 0.7), y: wallTopY() - 26, vy: -30, life: 0.7, max: 0.7, text: '🛡 -' + Math.round(ab), col: '#bfe6ff', size: Math.round(17 * fxK()), crit: false });
        addSpark(rnd(CW * 0.3, CW * 0.7), wallTopY() - 10, '#ffe39a', 3);
      }
      if (n <= 0) { updateHud(true); return; }
    }
    G.wallHP = Math.max(0, G.wallHP - n);
    G.wallFlash = 1;
    G.shake = Math.max(G.shake, 4.5);
    sfx.wallHit();
    G.texts.push({ x: rnd(CW * 0.25, CW * 0.75), y: wallTopY() - 14, vy: -32, life: 0.85, max: 0.85, text: '-' + Math.round(n), col: '#ff6b6b', size: Math.round(23 * fxK()), crit: true });
    updateHud(true);
    if (G.wallHP <= 0) gameOver();
  }

  function heroStats(cell) {
    const def = D.HEROES[cell.type], st = def.stats, s = cell.star, m = G.mods;
    const sm = D.STAR_MULT[s - 1];
    // v3.7 — 티어 배율: R ×1.00 · SR ×1.28~1.42 · SSR ×1.60~1.90 (공격력·스킬 계수에 곱, 공속은 spd 배율)
    const tierMult = def.mult || 1, tierSpd = def.spd || 1;
    let dmg = st.dmg * sm * m.atk * tierMult;
    let cd = st.cd;
    let splash = st.splash;
    let shots = 1, slow = st.slow || 0, slowDur = st.slowDur || 0, freeze = 0;
    let poisonDur = 2.0, poisonMult = 0.22, haste = 1.3, hasteDur = 4.0;
    switch (cell.type) {
      case 'luna': splash *= (1 + (s >= 3 ? 0.2 : 0) + (s >= 5 ? 0.5 : 0)) * m.luna.splash; dmg *= m.luna.atk; break;
      case 'popo': shots = s >= 5 ? 3 : (s >= 3 ? 2 : 1); dmg *= m.popo.atk; cd /= m.popo.speed; break;
      case 'momo': splash *= (1 + (s >= 3 ? 0.15 : 0) + (s >= 5 ? 0.35 : 0)) * m.momo.splash; dmg *= m.momo.atk; break;
      case 'seoli': dmg *= m.seoli.atk; slowDur *= m.seoli.slowDur; slow = s >= 3 ? 0.55 : 0.5; if (s >= 5) { slow = 0.62; freeze = 0.25; shots = 3; } break;
      case 'tori': splash *= (1 + (s >= 3 ? 0.2 : 0)); break;
      case 'ppiyo': if (s >= 3) cd *= 0.85; break;
      case 'nabi': shots = s >= 5 ? 3 : (s >= 3 ? 2 : 1); break;
      case 'kongi': splash *= (1 + (s >= 5 ? 0.2 : 0)); poisonDur = s >= 3 ? 3.0 : 2.0; poisonMult = s >= 5 ? 0.3 : 0.22; break;
      case 'gomdol': splash *= (1 + (s >= 3 ? 0.15 : 0)); break;
      case 'mello': splash *= (1 + (s >= 3 ? 0.15 : 0)); haste = s >= 5 ? 1.45 : (s >= 3 ? 1.4 : 1.3); hasteDur = s >= 3 ? 5.0 : 4.0; break;
      case 'tsubaki': splash *= (1 + (s >= 3 ? 0.2 : 0)); break;
      case 'koko': splash *= (1 + (s >= 3 ? 0.15 : 0)); break;
      default: break;
    }
    splash *= m.aoe;
    cd /= m.atkspeed * tierSpd;
    if (G.buffSpd > 0) cd /= (G.hasteMult || 1.3);
    return { dmg, cd: Math.max(0.12, cd), splash, shots, slow, slowDur, freeze, poisonDur, poisonMult, haste, hasteDur };
  }

  function pickTargets(col, n) {
    const alive = [];
    for (const e of G.enemies) { if (!e.dead && e.spawnT <= 0 && e.y > 4) alive.push(e); }
    if (!alive.length) return [];
    const inLane = [], other = [];
    for (const e of alive) { if (e.lane === col) inLane.push(e); else other.push(e); }
    inLane.sort((a, b) => b.y - a.y);
    other.sort((a, b) => b.y - a.y);
    return inLane.concat(other).slice(0, n);
  }

  let zapAt = 0;
  function chainFrom(origin, baseDmg, col) {
    if (G.mods.bolt <= 0) return;
    const hit = [origin];
    let last = origin;
    for (let k = 0; k < G.mods.bolt; k++) {
      let best = null, bd = 175 * 175;
      for (const e of G.enemies) {
        if (e.dead || hit.indexOf(e) >= 0) continue;
        const d = dist2(e.x, e.y - e.size * 0.4, last.x, last.y - last.size * 0.4);
        if (d < bd) { bd = d; best = e; }
      }
      if (!best) break;
      hit.push(best);
      const pts = [{ x: last.x, y: last.y - last.size * 0.45 }];
      const x2 = best.x, y2 = best.y - best.size * 0.45;
      for (let s = 1; s < 4; s++) {
        const tt = s / 4;
        pts.push({ x: last.x + (x2 - last.x) * tt + rnd(-12, 12), y: (last.y - last.size * 0.45) + (y2 - (last.y - last.size * 0.45)) * tt + rnd(-10, 10) });
      }
      pts.push({ x: x2, y: y2 });
      pushEffect({ type: 'bolt', pts, t: 0, dur: 0.22 });
      if (performance.now() - zapAt > 90) { zapAt = performance.now(); sfx.zap(); }
      damageEnemy(best, baseDmg * 0.35, { col: '#9fe4ff', spark: true });
      last = best;
    }
  }

  function animTile(i, type) {
    const elT = tileEl(i);
    if (!elT) return;
    elT.classList.remove('atk');
    for (let k = elT.classList.length - 1; k >= 0; k--) { if (elT.classList[k].indexOf('atk-') === 0) elT.classList.remove(elT.classList[k]); }
    void elT.offsetWidth;
    elT.classList.add('atk');
    if (type) elT.classList.add('atk-' + type);
    // 2프레임 액션: 공격 포즈 유지 후 대기 포즈로 복귀 (반동)
    clearTimeout(elT._atkTimer);
    elT._atkTimer = setTimeout(() => { const e2 = tileEl(i); if (e2) { e2.classList.remove('atk'); for (let k = e2.classList.length - 1; k >= 0; k--) { if (e2.classList[k].indexOf('atk-') === 0) e2.classList.remove(e2.classList[k]); } } }, type && (type === 'momo' || type === 'seoli' || type === 'tori' || type === 'mello' || type === 'kongi') ? 420 : 340);
  }

  /* ------------------------------------------------------------------ */
  /* 12종 영웅 고유 공격 — 무기별 완전히 다른 이펙트 시퀀스                 */
  /* ------------------------------------------------------------------ */
  function heroAttack(idx, cell) {
    const stats = heroStats(cell);
    const col = idx % 4;
    const type = cell.type;
    const s = cell.star;
    const crit = Math.random() < G.mods.crit;
    const dmg = stats.dmg * (crit ? G.mods.critMult : 1);
    const x0 = laneX(col), y0 = CH - WALL_H + 3;
    const anyAlive = () => { for (const e of G.enemies) if (!e.dead && e.spawnT <= 0 && e.y > 4) return true; return false; };
    const hitArea = (tx, ty, r, mult, colr, slowIt) => {
      let first = null;
      for (const e of G.enemies) {
        if (e.dead) continue;
        const rr = r + e.size * 0.34;
        if (dist2(e.x, e.y - e.size * 0.42, tx, ty) <= rr * rr) {
          if (!first) first = e;
          damageEnemy(e, dmg * (mult || 1), { crit, col: colr || '#ffe08a', noHitFx: true });
          if (slowIt && !e.dead) {
            e.slowAmt = Math.max(e.slowAmt || 0, stats.slow);
            e.slowT = Math.max(e.slowT || 0, stats.slowDur);
            if (stats.freeze) e.stunT = Math.max(e.stunT || 0, stats.freeze);
          }
        }
      }
      return first;
    };
    curElem = HERO_ELEM[type] || '';
    // 무기 휘두름 궤적 아크 + 앞돌진/반동 모션
    pushEffect({ type: 'swing', x: x0, y: y0 - 8, kind: type, col: D.HEROES[type].color, t: 0, dur: 0.34 });

    if (type === 'luna') {
      const t = pickTargets(col, 1)[0]; if (!t) return false;
      const ty = t.y - t.size * 0.44, r = stats.splash;
      pushEffect({ type: 'slash', x: t.x, y: ty, r: r * 1.05, t: 0, dur: 0.46 });
      pushEffect({ type: 'cast', x: x0, y: y0, col: '#ffd166', t: 0, dur: 0.3 });
      burst(t.x, ty, ['#ffe9a8', '#fff6d8', '#ffd166'], 7, false);
      hitArea(t.x, ty, r, 1, '#ffe08a');
      sfx.slash();
      chainFrom(t, dmg, '#ffe08a');
      return true;
    }
    if (type === 'popo') {
      const targets = pickTargets(col, stats.shots); if (!targets.length) return false;
      pushEffect({ type: 'cast', x: x0, y: y0, col: '#8be36b', t: 0, dur: 0.26 });
      targets.forEach((t, k) => {
        const tx = t.x + rnd(-5, 5), ty = t.y - t.size * 0.45;
        const d = Math.hypot(tx - x0, ty - y0);
        pushEffect({
          type: 'arrow', x0: x0 + (k - (stats.shots - 1) / 2) * 11, y0, x1: tx, y1: ty, t: -k * 0.045, dur: clamp(d / 620, 0.1, 0.34),
          onEnd: () => {
            let hitT = t;
            if (t.dead) {
              hitT = null; let bd = 40 * 40;
              for (const e of G.enemies) { if (e.dead) continue; const dd = dist2(e.x, e.y - e.size * 0.45, tx, ty); if (dd < bd) { bd = dd; hitT = e; } }
            }
            if (hitT) { damageEnemy(hitT, dmg, { crit, col: '#c8ff9e' }); addSpark(tx, ty, '#c8ff9e', 3); burst(tx, ty, ['#d6ffb8', '#ffffff'], 3, false); chainFrom(hitT, dmg, '#c8ff9e'); }
          }
        });
      });
      sfx.arrow();
      return true;
    }
    if (type === 'momo') {
      const t = pickTargets(col, 1)[0]; if (!t) return false;
      const tx = t.x + rnd(-6, 6), ty = t.y - t.size * 0.42, r = stats.splash;
      pushEffect({ type: 'cast', x: x0, y: y0, col: '#c08bff', t: 0, dur: 0.3 });
      pushEffect({
        type: 'meteor', x: tx, y: ty, r, t: 0, dur: 0.5,
        onEnd: () => {
          pushEffect({ type: 'boom', x: tx, y: ty, r, t: 0, dur: 0.58 });
          pushEffect({ type: 'starigil', x: tx, y: ty, r: r * 0.78, t: 0, dur: 0.75 });
          G.shake = Math.max(G.shake, 4.5);
          sfx.explosion();
          burst(tx, ty, ['#ffd166', '#d7a8ff', '#ffffff', '#ffe9a8'], 16, true);
          const firstHit = hitArea(tx, ty, r, 1, '#d7a8ff');
          if (firstHit) chainFrom(firstHit, dmg, '#d7a8ff');
        }
      });
      sfx.meteorFall();
      return true;
    }
    if (type === 'seoli') {
      const targets = pickTargets(col, stats.shots); if (!targets.length) return false;
      pushEffect({ type: 'cast', x: x0, y: y0, col: '#8fe6ff', t: 0, dur: 0.28 });
      targets.forEach((t, k) => {
        const tx = t.x + rnd(-4, 4), ty = t.y - t.size * 0.42, r = stats.splash;
        pushEffect({
          type: 'crystal', x0: tx + 34 * k + 20, y0: -18, x1: tx, y1: ty, t: -k * 0.05, dur: 0.22,
          onEnd: () => {
            pushEffect({ type: 'ice', x: tx, y: ty, r, t: 0, dur: 0.46 });
            sfx.ice();
            hitArea(tx, ty, r, 1, '#9fe6ff', true);
            burst(tx, ty, ['#c9f6ff', '#ffffff', '#8fe6ff'], 8, false);
          }
        });
      });
      return true;
    }
    if (type === 'tori') {
      const t = pickTargets(col, 1)[0]; if (!t) return false;
      const tx = t.x, ty = t.y - t.size * 0.3, r = stats.splash;
      pushEffect({ type: 'cast', x: x0, y: y0, col: '#ff8a3d', t: 0, dur: 0.28 });
      pushEffect({
        type: 'fireball', x0, y0: y0 - 26, x1: tx, y1: ty, t: 0, dur: 0.3,
        onEnd: () => {
          pushEffect({ type: 'quake', x: tx, y: ty, r, t: 0, dur: 0.62 });
          if (s >= 5) pushEffect({ type: 'quake', x: tx, y: ty, r: r * 0.78, t: 0.2, dur: 0.56 });
          G.shake = Math.max(G.shake, 4.5);
          sfx.explosion();
          burst(tx, ty, ['#ffd166', '#ff8a3d', '#ffffff', '#ffe9a8'], 16, false);
          for (const e of G.enemies) {
            if (e.dead) continue;
            const rr = r + e.size * 0.34;
            if (dist2(e.x, e.y - e.size * 0.42, tx, ty) <= rr * rr) {
              damageEnemy(e, dmg, { crit, col: '#ffb347', noHitFx: true });
              if (!e.dead && !e.isBoss) e.y = Math.max(e.size * 0.62, e.y - 16);
            }
          }
          chainFrom(t, dmg, '#ffb347');
        }
      });
      sfx.meteorFall();
      return true;
    }
    if (type === 'ppiyo') {
      if (!anyAlive()) return false;
      let first = null;
      for (const e of G.enemies) {
        if (e.dead || e.spawnT > 0 || e.lane !== col) continue;
        if (!first) first = e;
        damageEnemy(e, dmg, { crit, col: '#9fe4ff', noHitFx: true });
        addSpark(e.x, e.y - e.size * 0.5, '#dffaff', 4);
      }
      if (!first) { const t = pickTargets(col, 1)[0]; if (!t) return false; first = t; damageEnemy(t, dmg, { crit, col: '#9fe4ff' }); }
      pushEffect({ type: 'spear', x: laneX(col), y0: y0 - 10, y1: -30, t: 0, dur: 0.32 });
      const chainN = 2 + (s >= 5 ? 2 : 0);
      const hitList = [first]; let last = first;
      for (let k = 0; k < chainN; k++) {
        let best = null, bd = 210 * 210;
        for (const e of G.enemies) { if (e.dead || hitList.indexOf(e) >= 0) continue; const dd = dist2(e.x, e.y - e.size * 0.4, last.x, last.y - last.size * 0.4); if (dd < bd) { bd = dd; best = e; } }
        if (!best) break;
        hitList.push(best);
        const pts = [{ x: last.x, y: last.y - last.size * 0.45 }];
        for (let j = 1; j <= 4; j++) {
          const tt = j / 5;
          pts.push({ x: last.x + (best.x - last.x) * tt + (j % 2 ? 1 : -1) * rnd(10, 20), y: (last.y - last.size * 0.45) + ((best.y - best.size * 0.45) - (last.y - last.size * 0.45)) * tt + rnd(-6, 6) });
        }
        pts.push({ x: best.x, y: best.y - best.size * 0.45 });
        pushEffect({ type: 'zapchain', pts, t: 0.1 + k * 0.06, dur: 0.32 });
        damageEnemy(best, dmg * 0.7, { crit, col: '#ffe14d', noHitFx: true });
        last = best;
      }
      sfx.zap();
      return true;
    }
    if (type === 'nabi') {
      const targets = pickTargets(col, stats.shots); if (!targets.length) return false;
      targets.forEach((t, k) => {
        const tx = t.x, ty = t.y - t.size * 0.42, r = stats.splash * 0.9;
        pushEffect({
          type: 'crescent', x0: x0 + (k - (stats.shots - 1) / 2) * 10, y0: y0 - 12, x1: tx, y1: ty, t: -k * 0.04, dur: 0.2,
          onEnd: () => {
            pushEffect({ type: 'xcross', x: tx, y: ty, r: r * 0.95, t: 0, dur: 0.42 });
            burst(tx, ty, ['#e6d4ff', '#b58cff', '#ffffff'], 8, false);
            hitArea(tx, ty, r, k === 0 ? 1 : 0.8, '#d7bfff');
            if (k === 0) chainFrom(t, dmg, '#d7bfff');
          }
        });
      });
      sfx.slash();
      return true;
    }
    if (type === 'kongi') {
      const t = pickTargets(col, 1)[0]; if (!t) return false;
      const tx = t.x, ty = t.y - t.size * 0.35, r = stats.splash;
      pushEffect({
        type: 'flask', x0, y0: y0 - 16, x1: tx, y1: ty, t: 0, dur: 0.34,
        onEnd: () => {
          pushEffect({ type: 'poison', x: tx, y: ty, r, t: 0, dur: 0.72 });
          if (s >= 5) pushEffect({ type: 'poison', x: tx - r * 0.3, y: ty, r: r * 0.7, t: 0.22, dur: 0.6 });
          burst(tx, ty, ['#c8ffb8', '#b58cff', '#eafff4', '#a8f08a'], 14, false);
          sfx.pop();
          for (const e of G.enemies) {
            if (e.dead) continue;
            const rr = r + e.size * 0.34;
            if (dist2(e.x, e.y - e.size * 0.42, tx, ty) <= rr * rr) {
              damageEnemy(e, dmg, { crit, col: '#b8ff9e', noHitFx: true });
              if (!e.dead) { e.poisonT = Math.max(e.poisonT || 0, stats.poisonDur); e.poisonDps = Math.max(e.poisonDps || 0, dmg * stats.poisonMult); }
            }
          }
        }
      });
      return true;
    }
    if (type === 'gomdol') {
      if (!anyAlive()) return false;
      const ty = wallTopY() * 0.52, r = stats.splash * 1.15;
      pushEffect({ type: 'cast', x: x0, y: y0, col: '#ffc76b', t: 0, dur: 0.3 });
      pushEffect({ type: 'shieldwave', x: x0, y: ty, r, t: 0, dur: 0.62 });
      const kb = (s >= 3 ? 50 : 40);
      for (const e of G.enemies) {
        if (e.dead) continue;
        const rr = r + e.size * 0.34;
        if (dist2(e.x, e.y - e.size * 0.42, x0, ty) <= rr * rr) {
          damageEnemy(e, dmg, { crit, col: '#ffd77a', noHitFx: true });
          if (!e.dead && !e.isBoss) e.y = Math.max(e.size * 0.62, e.y - kb);
        }
      }
      G.wallShield = Math.min(s >= 5 ? 16 : 8, G.wallShield + 2);
      addSpark(x0, wallTopY() - 8, '#ffe39a', 4);
      sfx.wallHit();
      return true;
    }
    if (type === 'mello') {
      const t = pickTargets(col, 1)[0]; if (!t) return false;
      const tx = t.x, ty = t.y - t.size * 0.35, r = stats.splash;
      pushEffect({ type: 'hastering', x: x0, y: y0 - 8, r: 42, t: 0, dur: 0.55 });
      pushEffect({ type: 'notes', x: tx, y: ty, r, t: 0, dur: 0.72 });
      G.buffSpd = Math.max(G.buffSpd, stats.hasteDur);
      G.hasteMult = stats.haste;
      hitArea(tx, ty, r, 1, '#ffb0d8');
      audio.tone({ freq: 659.25, to: 987.77, dur: 0.18, type: 'triangle', vol: 0.06 });
      audio.tone({ freq: 783.99, delay: 0.08, dur: 0.2, type: 'triangle', vol: 0.05 });
      return true;
    }
    if (type === 'tsubaki') {
      const t = pickTargets(col, 1)[0]; if (!t) return false;
      const tx = t.x, ty = t.y - t.size * 0.42, r = stats.splash;
      pushEffect({ type: 'cast', x: x0, y: y0, col: '#ff8fb8', t: 0, dur: 0.26 });
      pushEffect({ type: 'sakuflash', x: tx, y: ty, r: r * 0.95, t: 0, dur: 0.42 });
      pushEffect({ type: 'petals', x: tx, y: ty, r, t: 0.06, dur: 0.72 });
      if (s >= 5) pushEffect({ type: 'petals', x: tx, y: ty, r: r * 0.82, t: 0.34, dur: 0.6 });
      hitArea(tx, ty, r, 1, '#ffb0cc');
      if (s >= 5) hitArea(tx, ty, r, 0.5, '#ffb0cc');
      sfx.slash();
      chainFrom(t, dmg, '#ffb0cc');
      return true;
    }
    if (type === 'koko') {
      const targets = pickTargets(col, s >= 3 ? 4 : 3); if (!targets.length) return false;
      const nMis = targets.length;
      cell.shotsFired = (cell.shotsFired || 0) + 1;
      pushEffect({ type: 'cast', x: x0, y: y0, col: '#66e0e6', t: 0, dur: 0.28 });
      targets.forEach((t, k) => {
        const tx = t.x + rnd(-6, 6), ty = t.y - t.size * 0.38, r = stats.splash;
        pushEffect({
          type: 'missile', x0: x0 + (k - (nMis - 1) / 2) * 9, y0: y0 - 14, x1: tx, y1: ty, t: -k * 0.06, dur: 0.26,
          onEnd: () => {
            pushEffect({ type: 'mboom', x: tx, y: ty, r: r * 0.95, t: 0, dur: 0.42 });
            burst(tx, ty, ['#bff4ff', '#ffd6f2', '#ffffff'], 8, false);
            hitArea(tx, ty, r, 1, '#9fe8ff');
          }
        });
      });
      if (s >= 5 || cell.shotsFired % 4 === 0) {
        pushEffect({ type: 'beam', x: laneX(col), y: wallTopY() - 4, t: 0.1, dur: 0.42 });
        for (const e of G.enemies) {
          if (e.dead) continue;
          if (Math.abs(e.x - laneX(col)) < 30) damageEnemy(e, dmg * 0.9, { crit, col: '#9fe8ff', noHitFx: true });
        }
        sfx.zap();
      }
      sfx.pop();
      return true;
    }
    return false;
  }


  function updateHeroes(dt) {
    if (G.buffSpd > 0) G.buffSpd = Math.max(0, G.buffSpd - dt);
    let actDirty = false;
    for (let i = 0; i < 16; i++) {
      if (G.actCd[i] > 0) { G.actCd[i] = Math.max(0, G.actCd[i] - dt); actDirty = true; }
      const cell = G.grid[i];
      const cursed = !!(G.debuffs[i] > 0);
      if (G.debuffs[i] > 0) { G.debuffs[i] -= dt; if (G.debuffs[i] <= 0) delete G.debuffs[i]; }
      if (cell) {
        if (cell._curse !== cursed) {
          cell._curse = cursed;
          const elT = tileEl(i);
          if (elT) elT.classList.toggle('cursed', cursed);
        }
        cell.cd -= dt;
        if (cell.cd > 0) continue;
        if (G.phase !== 'playing') { cell.cd = 0; continue; }
        const fired = heroAttack(i, cell);
        if (fired) {
          const st = heroStats(cell);
          cell.cd = st.cd * (cursed ? 1.45 : 1);
          animTile(i, cell.type);
        } else {
          cell.cd = 0;
        }
      }
    }
    if (actDirty) updateActUI(false);
  }

  function fireUlt() {
    if (G.ult < 100 || (G.phase !== 'playing' && G.phase !== 'prep')) return;
    G.ult = 0;
    sfx.ult();
    G.flash = 1.15; G.shake = 14;
    showBanner(tr('ultBanner'), 1.5, 'ult');
    // 풀스크린 별빛 폭발 + 충격파 링
    pushEffect({ type: 'ultBurst', x: CW / 2, y: CH * 0.46, t: 0, dur: 1.25 });
    pushEffect({ type: 'ultRing', x: CW / 2, y: CH * 0.46, t: -0.08, dur: 0.95 });
    pushEffect({ type: 'ultRing', x: CW / 2, y: CH * 0.46, t: 0.14, dur: 0.9 });
    burst(CW / 2, CH * 0.46, ['#ffe066', '#fff6d8', '#ffd166', '#ffffff', '#d7a8ff'], 46, true);
    const targets = G.enemies.filter((e) => !e.dead).sort((a, b) => b.hp - a.hp).slice(0, 8);
    targets.forEach((e, i) => {
      pushEffect({ type: 'ultBeam', x: e.x, y: e.y, t: -0.04 * i, dur: 0.72, size: e.size });
      e.stunT = Math.max(e.stunT || 0, 1.2);
      const dd = 80 + 45 * (G.chapter + 1) + e.maxHp * 0.35;
      damageEnemy(e, dd, { col: '#ffe066', crit: true, ult: true, elem: 'star', kb: 30, hitstop: 0.04 });
    });
    if (!targets.length) pushEffect({ type: 'ultRing', x: CW / 2, y: CH * 0.5, t: 0, dur: 0.7 });
    updateUltUI();
  }

  /* ------------------------------------------------------------------ */
  /* ⚡ 액티브(탭) 스킬 — 영웅 12종 전부 다른 연출·궤적·효과           */
  /* ------------------------------------------------------------------ */
  function tryActiveSkill(i) {
    const c = G.grid[i];
    if (!c) return false;
    if ((G.actCd[i] || 0) > 0) return false;
    castActiveSkill(i, c);
    return true;
  }

  function castActiveSkill(i, cell) {
    const type = cell.type, s = cell.star;
    const st = heroStats(cell);
    const base = st.dmg * (2.5 + s * 0.55);
    const col = i % 4, x0 = laneX(col), wy = wallTopY();
    const crit = Math.random() < (G.mods.crit + 0.15);
    const dmg = base * (crit ? G.mods.critMult : 1);
    const def = D.HEROES[type];
    const colr = def.color;
    const alive = () => G.enemies.filter((e) => !e.dead && e.spawnT <= 0);
    curElem = HERO_ELEM[type] || '';
    G.actCd[i] = actCdMax(cell);
    G.shake = Math.max(G.shake, 5.5);
    G.hitstop = Math.max(G.hitstop, 0.032);
    animTile(i, type);
    const tile = tileEl(i);
    if (tile) { tile.classList.remove('act-cast'); void tile.offsetWidth; tile.classList.add('act-cast'); setTimeout(() => { const t2 = tileEl(i); if (t2) t2.classList.remove('act-cast'); }, 520); }
    // 스킬 이름 팝업
    G.texts.push({ x: x0, y: wy - 6, vy: -22, life: 0.85, max: 0.85, text: def.skill[lang()] || def.skill.ko, col: colr, size: Math.round(15 * fxK()), crit: false });
    const aura = (tx, ty, r, mult, opts) => {
      let n = 0;
      for (const e of G.enemies) {
        if (e.dead) continue;
        const rr = r + e.size * 0.3;
        if (dist2(e.x, e.y - e.size * 0.42, tx, ty) <= rr * rr) {
          damageEnemy(e, dmg * (mult || 1), Object.assign({ crit, col: colr, act: true, noHitFx: true }, opts || {})); n++;
        }
      }
      return n;
    };
    const column = (mult, opts, halfW) => {
      let n = 0;
      for (const e of G.enemies) {
        if (e.dead || Math.abs(e.x - x0) > (halfW || 60)) continue;
        damageEnemy(e, dmg * (mult || 1), Object.assign({ crit, col: colr, act: true, noHitFx: true }, opts || {})); n++;
      }
      return n;
    };
    const sfxActive = () => { try { sfx.crit(); } catch (er) { /* ignore */ } };

    if (type === 'luna') {
      // 1) 별빛 기사 — 앞으로 튀어나가며 거대한 황금 초승달·십자 검기 파동 + 넉백 충격파
      const t = pickTargets(col, 1)[0];
      const fx0 = t ? t.x : x0;
      pushEffect({ type: 'act_luna', x: fx0, y: wy - 4, dur: 0.66 });
      burst(fx0, wy * 0.6, ['#ffe066', '#fff6d8', '#ffb347', '#ffffff'], 20, true);
      const n1 = aura(fx0, wy * 0.58, 108, 1, { kb: 26 });
      if (!n1) aura(fx0, wy * 0.58, 60, 1, { kb: 26 });
      G.wallShield = Math.min(18, G.wallShield + 2);
      sfxActive(); sfx.slash();
    } else if (type === 'popo') {
      // 2) 숲속 궁수 — 하늘을 쏘고 떨어지는 에메랄드 5연발 관통 화살비
      pushEffect({ type: 'act_popo', x: CW / 2, y: wy * 0.62, spread: CW - 16, dur: 0.95 });
      const list = alive().sort((a, b) => b.y - a.y).slice(0, 12);
      list.forEach((e, k) => {
        damageEnemy(e, dmg * (k < 5 ? 0.9 : 0.55), { crit, col: '#a8ff7a', act: true, noHitFx: true, kb: 7, hitstop: 0.018 });
        addSpark(e.x, e.y - e.size * 0.5, '#c8ffb8', 4);
      });
      G.flash = Math.max(G.flash, 0.18);
      sfx.arrow(); sfxActive();
    } else if (type === 'momo') {
      // 3) 별빛 마법사 — 적 위에 보라 마법진이 열리고 거대 별빛 유성 낙하 + 스플래시 폭발
      const list = alive();
      let tx = CW / 2, ty = wy * 0.52, best = -1;
      for (const e of list) { let c = 0; for (const o of list) if (dist2(o.x, o.y, e.x, e.y) < 95 * 95) c++; const sc = c * 100 + (e.isBoss ? 60 : 0) + e.hp / 50; if (sc > best) { best = sc; tx = e.x; ty = e.y - e.size * 0.3; } }
      if (best < 0) ty = wy * 0.55;
      const R = 110;
      pushEffect({ type: 'act_momo', x: tx, y: ty, r: R, dur: 1.0 });
      pushEffect({
        type: 'meteor', x: tx, y: ty, r: 40, t: 0, dur: 0.78,
        onEnd: () => {
          pushEffect({ type: 'boom', x: tx, y: ty, r: R, t: 0, dur: 0.62 });
          pushEffect({ type: 'starigil', x: tx, y: ty, r: R * 0.8, t: 0, dur: 0.85 });
          G.shake = Math.max(G.shake, 11); G.flash = Math.max(G.flash, 0.34);
          burst(tx, ty, ['#ffd166', '#e2a8ff', '#ff9ee0', '#ffffff', '#b47cff'], 30, true);
          aura(tx, ty, R, 1, { kb: 14 });
          sfx.explosion();
        }
      });
      sfxActive();
    } else if (type === 'seoli') {
      // 4) 얼음 정령사 — 바닥에서 솟구치는 거대 빙결 크리스탈 가시 + 2.5초 빙결(파란 틴트·속도 50%↓)
      const cx = CW / 2, cy = wy * 0.56;
      pushEffect({ type: 'act_seoli', x: cx, y: cy, r: 150, dur: 0.95 });
      G.flash = Math.max(G.flash, 0.16);
      let n = 0;
      for (const e of G.enemies) {
        if (e.dead || e.y < 6) continue;
        damageEnemy(e, dmg * (e.isBoss ? 0.85 : 1), { crit, col: '#9fe6ff', act: true, noHitFx: true, kb: 10 });
        if (!e.dead) { e.slowT = Math.max(e.slowT || 0, 2.5); e.slowAmt = Math.max(e.slowAmt || 0, 0.5); e.freezeT = Math.max(e.freezeT || 0, 2.5); e.stunT = Math.max(e.stunT || 0, 0.35); }
        n++;
      }
      if (!n) addSpark(cx, cy, '#bfe9ff', 8);
      sfx.ice(); sfxActive();
    } else if (type === 'tori') {
      // 5) 불꽃 망치병 — 거대 망치 내려찍기 + 바닥 균열 화염
      const t = pickTargets(col, 1)[0];
      const tx = t ? t.x : x0, ty = t ? t.y - t.size * 0.25 : wy * 0.5;
      pushEffect({ type: 'act_tori', x: tx, y: ty, r: 95, dur: 0.78 });
      pushEffect({ type: 'quake', x: tx, y: ty, r: 95, t: 0.22, dur: 0.62 });
      aura(tx, ty, 100, 1, { kb: 18 });
      G.shake = Math.max(G.shake, 9);
      sfx.explosion(); sfxActive();
    } else if (type === 'ppiyo') {
      // 6) 번개 창술사 — 하늘에서 내리꽂히는 3갈래 가지 번개
      const list = alive().sort((a, b) => b.y - a.y).slice(0, 3);
      const strikes = [];
      for (let k = 0; k < 3; k++) strikes.push(list[k] ? list[k].x : clamp(x0 + (k - 1) * CW * 0.28, 20, CW - 20));
      pushEffect({ type: 'act_thunder', strikes, y: wy * 0.92, dur: 0.72 });
      G.flash = Math.max(G.flash, 0.3); G.shake = Math.max(G.shake, 8);
      for (const e of G.enemies) {
        if (e.dead) continue;
        for (let k = 0; k < 3; k++) if (Math.abs(e.x - strikes[k]) < 44 + e.size * 0.25) { damageEnemy(e, dmg * (list[k] === e ? 1 : 0.7), { crit, col: '#fff08a', act: true, noHitFx: true }); break; }
      }
      sfx.zap(); sfxActive();
    } else if (type === 'nabi') {
      // 7) 어둠 수리검술사 — 5개 수리검 폭풍
      pushEffect({ type: 'act_nabi', x: x0, y: wy - 4, dur: 0.72 });
      alive().slice(0, 10).forEach((e) => damageEnemy(e, dmg * 0.8, { crit, col: '#d7bfff', act: true, noHitFx: true, kb: 8 }));
      sfx.slash(); sfxActive();
    } else if (type === 'kongi') {
      // 8) 독안개 연금술사 — 독 유리병 3개 투척 + 독안개 확산
      pushEffect({ type: 'act_kongi', x: CW / 2, y: wy * 0.52, dur: 0.95 });
      pushEffect({ type: 'poison', x: CW * 0.32, y: wy * 0.46, r: 78, t: 0.32, dur: 0.95 });
      pushEffect({ type: 'poison', x: CW * 0.68, y: wy * 0.42, r: 78, t: 0.38, dur: 0.95 });
      pushEffect({ type: 'poison', x: CW * 0.5, y: wy * 0.6, r: 88, t: 0.44, dur: 0.95 });
      for (const e of G.enemies) {
        if (e.dead) continue;
        damageEnemy(e, dmg * 0.75, { crit, col: '#b8ff9e', act: true, noHitFx: true });
        if (!e.dead) { e.poisonT = Math.max(e.poisonT || 0, 4.0); e.poisonDps = Math.max(e.poisonDps || 0, dmg * 0.3); }
      }
      sfx.pop(); sfxActive();
    } else if (type === 'gomdol') {
      // 9) 성광 방패 수호기사 — 황금 방패 밀쳐내기 성광 폭풍 + 성벽 보호막
      pushEffect({ type: 'act_gomdol', x: CW / 2, y: wy - 6, dur: 0.76 });
      for (const e of G.enemies) if (!e.dead) damageEnemy(e, dmg * 0.8, { crit, col: '#ffe08a', act: true, noHitFx: true, kb: 40 });
      G.wallShield = Math.min(s >= 5 ? 26 : 18, G.wallShield + 6);
      addSpark(CW / 2, wy - 10, '#ffe39a', 10);
      G.shake = Math.max(G.shake, 8);
      sfx.wallHit(); sfxActive();
    } else if (type === 'mello') {
      // 10) 하프 음유시인 — 음표·음파 폭풍 + 아군 공속 가속
      pushEffect({ type: 'act_mello', x: CW / 2, y: wy - 6, dur: 0.92 });
      for (const e of G.enemies) if (!e.dead) damageEnemy(e, dmg * 0.72, { crit, col: '#ffb0d8', act: true, noHitFx: true });
      G.buffSpd = Math.max(G.buffSpd, 5.0); G.hasteMult = Math.max(G.hasteMult || 1, 1.5);
      audio.tone({ freq: 659.25, to: 1318.5, dur: 0.3, type: 'triangle', vol: 0.07 });
      audio.tone({ freq: 783.99, delay: 0.1, dur: 0.3, type: 'triangle', vol: 0.06 });
      sfxActive();
    } else if (type === 'tsubaki') {
      // 11) 벚꽃 검객 — 벚꽃 폭풍 + 일섬
      pushEffect({ type: 'act_tsubaki', x: CW / 2, y: wy * 0.55, dur: 0.92 });
      pushEffect({ type: 'sakuflash', x: CW / 2, y: wy * 0.5, r: 120, t: 0.08, dur: 0.5 });
      for (const e of G.enemies) if (!e.dead) damageEnemy(e, dmg * 0.85, { crit, col: '#ffb0cc', act: true, noHitFx: true, kb: 12 });
      sfx.slash(); sfxActive();
    } else if (type === 'koko') {
      // 12) 기관포 사수 — 황동 총알 탄막 + 총구 화염 + 연기 궤적
      pushEffect({ type: 'act_koko', x: CW / 2, y: wy - 4, dur: 0.76 });
      let n = 0;
      for (const e of G.enemies) {
        if (e.dead) continue;
        if (Math.abs(e.x - CW / 2) < CW * 0.32 || n < 5) {
          damageEnemy(e, dmg * 0.7, { crit, col: '#ffe9a8', act: true, noHitFx: true, kb: 6, hitstop: 0.018 });
          n++;
        }
      }
      G.shake = Math.max(G.shake, 7);
      sfx.zap(); sfxActive();
    }
    updateActUI(true);
    return true;
  }

  function updateActUI(force) {
    for (let i = 0; i < 16; i++) {
      const c = G.grid[i]; const t = tileEl(i);
      if (!c || !t) continue;
      const cd = Math.max(0, G.actCd[i] || 0), cdm = actCdMax(c);
      const pct = Math.round((1 - cd / cdm) * 100);
      if (force || t.dataset.actPct !== String(pct)) {
        t.dataset.actPct = String(pct);
        t.style.setProperty('--cd', pct + '%');
        t.classList.toggle('act-ready', cd <= 0);
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* 🕊️ 수호천사 — 우리 편(성벽·용병단)을 지키는 치유 천사                */
  /* ------------------------------------------------------------------ */
  function angelLv() { return clamp((save.angel && save.angel.lv) || 1, 1, 16); }
  function angelPct(lv) { return Math.min(20, 4 + (lv || angelLv())); }
  function angelCd(lv) { return Math.max(4.0, 8.0 - ((lv || angelLv()) - 1) * 0.35); }
  function angelUpCost() { const lv = angelLv(); return 80 + lv * 70; }
  function guardianHeal() {
    const lv = angelLv(), pct = angelPct(lv);
    const wy = wallTopY();
    const before = G.wallHP;
    const heal = Math.max(1, Math.round(G.wallMax * pct / 100));
    G.wallHP = Math.min(G.wallMax, G.wallHP + heal);
    const real = Math.round(G.wallHP - before);
    G.angelT = angelCd(lv);
    G.angelBeams = 0.9;
    // 황금 치유 빛줄기 + 하트·십자가·깃털
    pushEffect({ type: 'angelBeam', x: CW / 2, y: wy - 6, dur: 0.95 });
    for (let k = 0; k < 9; k++) {
      G.parts.push({ x: rnd(CW * 0.2, CW * 0.8), y: wy - 10 - rnd(0, 60), vx: rnd(-12, 12), vy: rnd(-44, -20), g: -10, life: rnd(0.7, 1.2), max: 1.2, size: rnd(3, 5.4), col: ['#8dff9a', '#ffe066', '#b8ffb0', '#fff6c8'][k % 4], shape: k % 3 === 0 ? 'heart' : 'star' });
    }
    G.texts.push({ x: CW / 2, y: wy - 34, vy: -24, life: 1.15, max: 1.15, text: '+' + pct + '%' + (real > 0 ? ' (+' + real + ' HP)' : ''), col: '#8dff9a', size: Math.round(24 * fxK()), crit: true, sub: 'HEAL', subCol: '#fff6c8' });
    try { audio.tone({ freq: 880, to: 1318.5, dur: 0.22, type: 'sine', vol: 0.06 }); audio.tone({ freq: 1318.5, delay: 0.12, dur: 0.28, type: 'sine', vol: 0.05 }); } catch (e) { /* ignore */ }
    updateHud(true);
  }
  function upgradeAngel() {
    const lv = angelLv();
    if (lv >= 16) { toast(tr('angelMax')); return false; }
    const cost = angelUpCost();
    let paid = false;
    if ((G.phase === 'playing' || G.phase === 'prep') && G.gold >= cost) { G.gold -= cost; paid = true; }
    else if ((save.bank.gold || 0) >= cost) { save.bank.gold -= cost; paid = true; }
    if (!paid) { toast(tr('notEnoughGold')); try { sfx.deny(); } catch (e) { /* ignore */ } return false; }
    save.angel.lv = lv + 1;
    persist();
    if (G.phase === 'playing' || G.phase === 'prep') { updateHud(true); cpPopup(40); }
    sfx.merge(3);
    toast(tr('angelUpgraded', { lv: lv + 1, pct: angelPct(lv + 1) }), 'gold');
    renderAngelSheet();
    return true;
  }
  function renderAngelSheet() {
    const sheet = el('angelSheet'); if (!sheet) return;
    const lv = angelLv(), maxed = lv >= 16;
    el('angelLvBig').textContent = 'Lv.' + lv;
    el('angelPctBig').textContent = angelPct(lv) + '%';
    el('angelCdBig').textContent = angelCd(lv).toFixed(1) + 's';
    const nextPct = maxed ? angelPct(lv) : angelPct(lv + 1);
    el('angelNextPct').textContent = maxed ? tr('angelMax') : 'Lv.' + (lv + 1) + ' → ' + nextPct + '% · ' + angelCd(lv + 1).toFixed(1) + 's';
    const btn = el('angelUpBtn');
    btn.hidden = maxed;
    if (!maxed) btn.innerHTML = `<span aria-hidden="true">🪙</span> ${angelUpCost()} <span data-i18n="angelUpgrade">${tr('angelUpgrade')}</span>`;
    el('angelFeathers').textContent = (save.angel.feathers || 0);
  }

  /* ------------------------------------------------------------------ */
  /* 💪 총 전투력(CP) · 첫 10초 오프닝                                  */
  /* ------------------------------------------------------------------ */
  function cpValue() {
    let cp = 100 + (save.stageCleared || 0) * 30 + (angelLv() - 1) * 60;
    // v3.7 — 도감·보드 영웅 CP에 티어 배율 반영 (R ×1.00 · SR ×1.28~1.42 · SSR ×1.60~1.90)
    D.HERO_ORDER.forEach((h) => { const mx = save.codex[h] || 0; if (mx > 0) cp += Math.round((25 + mx * 18) * (D.HEROES[h].mult || 1)); });
    if (G.phase !== 'title') {
      for (let i = 0; i < 16; i++) { const c = G.grid[i]; if (c) cp += Math.round((20 + c.star * 34) * (D.HEROES[c.type].mult || 1)); }
      cp += Math.round(G.ult * 2);
      if (G.wallShield > 0) cp += 15;
    }
    return Math.round(cp);
  }
  function updateCP(force) {
    const v = cpValue();
    const num = el('cpNum'); if (!num) return;
    if (force || v !== G.cpShown) {
      const prev = G.cpShown;
      G.cpShown = v;
      num.textContent = v.toLocaleString('en-US');
      if (prev >= 0 && v > prev) cpPopup(v - prev);
      else if (force || prev < 0) { num.textContent = v.toLocaleString('en-US'); }
    }
  }
  let cpRollRaf = 0;
  function cpPopup(delta) {
    // v3.6 — 상단 칩 줄을 가리던 플로팅 '전투력' 텍스트 제거: CP 칩 자체가 톡 튀며 빛난다
    const pop = el('cpPop');
    if (pop) { pop.classList.remove('show'); pop.textContent = ''; pop.hidden = true; }
    const chip = document.querySelector('.cp-chip');
    if (chip && delta > 0) { chip.classList.remove('cp-bump'); void chip.offsetWidth; chip.classList.add('cp-bump'); }
    const num = el('cpNum');
    if (!num || delta <= 0) return;
    const target = cpValue();
    const from = Math.max(0, target - delta);
    clearTimeout(cpPopup._t); cpPopup._t = setTimeout(() => { if (chip) chip.classList.remove('cp-bump'); }, 700);
    cancelAnimationFrame(cpRollRaf);
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / 620);
      const v = Math.round(from + (target - from) * (1 - Math.pow(1 - p, 3)));
      num.textContent = v.toLocaleString('en-US');
      if (p < 1) cpRollRaf = requestAnimationFrame(tick); else { G.cpShown = target; num.textContent = target.toLocaleString('en-US'); }
    };
    cpRollRaf = requestAnimationFrame(tick);
  }
  function openingSalvo() {
    if (G.phase !== 'playing') return;
    G.shake = Math.max(G.shake, 6); G.flash = Math.max(G.flash, 0.2);
    pushEffect({ type: 'ultRing', x: CW / 2, y: CH * 0.44, t: 0, dur: 0.8 });
    pushEffect({ type: 'ultRing', x: CW / 2, y: CH * 0.44, t: 0.14, dur: 0.75 });
    burst(CW / 2, CH * 0.44, ['#ffe066', '#fff6d8', '#ffd166', '#ffffff'], 18, false);
    let hit = 0;
    for (const e of G.enemies) {
      if (e.dead) continue;
      const dd = 26 + G.stage * 6 + e.maxHp * 0.25;
      damageEnemy(e, dd, { crit: true, col: '#ffe066', elem: 'star', hitstop: 0.03 });
      pushEffect({ type: 'hit', x: e.x, y: e.y - e.size * 0.45, r: 20, col: '#ffe066', t: 0, dur: 0.3 });
      hit++;
    }
    if (!hit) { G.texts.push({ x: CW / 2, y: CH * 0.4, vy: -20, life: 1.0, max: 1.0, text: 'STAGE ' + G.stage + ' START!', col: '#ffe066', size: 24, crit: true }); }
    try { sfx.ult(); } catch (e) { /* ignore */ }
    updateHud(true);
  }

  /* ------------------------------------------------------------------ */
  /* 👑 거대 보스 WARNING! 인트로 배너 (1.5초 · 탭 스킵)                */
  /* ------------------------------------------------------------------ */
  let bossWarnTimer = 0;
  function showBossWarning(name) {
    const w = el('bossWarning'); if (!w) return;
    el('bossWarnMain').textContent = '⚠ WARNING! ⚠';
    el('bossWarnSub').textContent = name;
    w.hidden = false; w.classList.remove('show'); void w.offsetWidth; w.classList.add('show');
    G.bossWarnT = 1.5;
    clearTimeout(bossWarnTimer);
    bossWarnTimer = setTimeout(() => { hideBossWarning(); }, 1500);
  }
  function hideBossWarning() {
    const w = el('bossWarning'); if (!w) return;
    w.hidden = true; G.bossWarnT = 0; clearTimeout(bossWarnTimer);
  }

  /* ------------------------------------------------------------------ */
  /* spawning + monster skills                                           */
  /* ------------------------------------------------------------------ */
  let BOSS_K = [90, 65, 34, 56, 125, 165, 120, 95, 80, 75]; // 챕터별 최종 보스 HP 배율
  const MON_SKILLS = {
    slime: { id: 'hop', cd: 4.2, tele: 0.5 },
    goblin: { id: 'shoot', cd: 4.8, tele: 0.45 },
    orc: { id: 'roar', cd: 6.2, tele: 0.55 },
    skeleton: { id: 'shield', cd: 5.5, tele: 0.4 },
    wraith: { id: 'blink', cd: 5.0, tele: 0.5 }
  };

  function pickVariant() {
    const c = G.chapter + 1; // 1..10
    const cands = D.VARIANT_ORDER.filter((v) => D.VARIANTS[v].from <= c);
    if (!cands.length) return null;
    let tot = 0; const ws = cands.map((v) => { const w = D.VARIANTS[v].w; tot += w; return w; });
    const p = Math.min(0.5, tot * (0.75 + c * 0.04));
    if (Math.random() > p) return null;
    let r = Math.random() * tot;
    for (let i = 0; i < cands.length; i++) { r -= ws[i]; if (r <= 0) return cands[i]; }
    return cands[cands.length - 1];
  }

  function spawnEnemy(item) {
    const si = G.si || D.stageInfo(G.stage);
    const ch = D.CHAPTERS[si.c], def = D.MONSTERS[item.kind];
    let hp = def.hp * si.hpMult;
    let size = def.size * sizeK(), spd = def.spd * si.spdMult, dmg = def.dmg * si.dmgMult, gold = def.gold * si.goldMult;
    let isBoss = false, bossType = null, nameKey = null;
    let lane = Math.floor(Math.random() * 4);
    if (item.boss === 'final') { isBoss = true; bossType = 'final'; hp *= BOSS_K[si.c] || 8; size *= 1.38; gold = 80 * si.goldMult; dmg *= 0.35; nameKey = def.id; lane = 1 + Math.floor(Math.random() * 2); }
    else if (item.boss === 'mini') { isBoss = true; bossType = 'mini'; hp *= 2.0; size *= 1.02; gold = 40 * si.goldMult; dmg *= 0.7; nameKey = def.id; lane = 1 + Math.floor(Math.random() * 2); }
    else if (item.boss === 'elite') { isBoss = true; bossType = 'elite'; hp *= (2.6 + 0.22 * si.c); size *= 1.28; gold *= 3; dmg *= 1.4; nameKey = ['elite', 'elite2', 'elite3'][si.c % 3]; }
    if (isBoss) size = Math.min(size, wallTopY() - 70); // 화면을 꽉 채우는 거대 보스 (상한)
    // 변이 엘리트 (일반 몬스터만, STAGE 3+ 부터 점점 자주)
    let variant = null;
    if (!isBoss && G.stage >= 3 && !item.noVariant) {
      variant = pickVariant();
      if (variant) {
        const v = D.VARIANTS[variant];
        hp *= v.hp; spd *= v.spd; dmg *= v.dmg; gold *= v.gold;
        if (v.split) size *= 0.95;
      }
    }
    // y는 적의 발끝 좌표(스프라이트는 [y-size, y]). 화면 맨 위 밖이 아니라 상단 전장 안에 등장시킨다.
    const spawnY = isBoss ? Math.min(size + 12, wallTopY() - 14) : Math.min(size * 0.95 + 34, wallTopY() * 0.64);
    const e = {
      uid: G.uid++, kind: item.kind, lane, x: laneX(lane) + (isBoss ? 0 : rnd(-9, 9)), y: spawnY,
      hp, maxHp: hp, spd, dmg, size, gold, isBoss, bossType, nameKey, variant,
      slowT: 0, slowAmt: 0, stunT: 0, flash: 0, atkT: 0, atkCd: def.atkCd * (isBoss ? 1.15 : 1), spawnT: SPAWN_T,
      phase: Math.random() * 6.28, dead: false, bump: 0,
      shieldHp: 0, enrageT: 0, blinkT: 0, hopT: 0, poisonT: 0, poisonDps: 0, poisonAcc: 0,
      cast: null, skillCd: rnd(1.6, 3.4), bossSkillCd: isBoss ? 4.5 : 0, noSkill: !!item.noSkill
    };
    G.enemies.push(e);
    pushEffect({ type: 'spawn', x: e.x, y: spawnY, r: size * 0.66, t: 0, dur: 0.5 });
    if (isBoss) {
      const nm = bossName(nameKey) + (bossType === 'mini' ? ' (mini)' : '');
      if (bossType === 'final') {
        showBossWarning(nm);
        showBanner('👑 ' + nm + ' · ' + tr('bossIncoming') + ' 👑', 1.5, 'boss');
      } else {
        showBanner('⚠ ' + nm + ' · ' + tr('bossIncoming') + ' ⚠', 1.25, 'boss');
      }
      sfx.bossHorn();
      G.shake = Math.max(G.shake, 7);
    }
  }

  function startMonsterCast(e) {
    if (e.cast || e.noSkill || e.isBoss) return;
    if (G.stage < 3) { e.skillCd = 3; return; }
    const sk = MON_SKILLS[e.kind]; if (!sk) { e.skillCd = 3; return; }
    const wy = wallTopY();
    if (e.kind === 'slime' && e.y > wy - 82) { e.skillCd = 1.2; return; }
    if (e.kind === 'goblin' && e.y > wy - 70) { e.skillCd = 1.2; return; }
    if (e.kind === 'skeleton' && e.shieldHp > 0) { e.skillCd = 2.0; return; }
    if (e.kind === 'orc' && e.enrageT > 0) { e.skillCd = 2.0; return; }
    if (e.kind === 'wraith' && e.y > wy - 110) { e.skillCd = 1.2; return; }
    e.cast = { skill: sk.id, t: 0, dur: sk.tele, targets: [] };
    pushEffect({ type: 'mtele', x: e.x, y: e.y - e.size * 0.16, r: e.size * 0.58, t: 0, dur: sk.tele });
    if (e.kind === 'orc') sfx.bossHorn();
  }

  function startBossCast(e) {
    if (e.cast) return;
    const pool = e.kind === 'dragon' ? ['bquake', 'bsummon', 'bcurse'] : (e.kind === 'lich' ? ['bcurse', 'bquake', 'bsummon'] : ['bquake', 'bsummon', 'bcurse']);
    const skill = pool[Math.floor(Math.random() * pool.length)];
    const dur = skill === 'bquake' ? 1.15 : 0.95;
    const targets = [];
    if (skill === 'bquake') {
      const used = {};
      const n = e.bossType === 'final' ? 2 : 1;
      for (let k = 0; k < n; k++) {
        let l = Math.floor(Math.random() * 4), guard = 0;
        while (used[l] && guard++ < 8) l = Math.floor(Math.random() * 4);
        used[l] = true;
        const tx = laneX(l);
        targets.push({ x: tx });
        pushEffect({ type: 'mtele', x: tx, y: wallTopY() - 10, r: 44 * fxK(), t: 0, dur });
      }
      showBanner('⚠ ' + (e.kind === 'dragon' ? '🔥 BREATH' : '💥 SHOCKWAVE'), 0.9, 'boss');
      sfx.bossHorn();
    } else if (skill === 'bsummon') {
      pushEffect({ type: 'mtele', x: e.x, y: e.y - 6, r: e.size * 0.62, t: 0, dur });
      showBanner('⚠ SUMMON', 0.9, 'boss');
    } else {
      pushEffect({ type: 'mtele', x: CW / 2, y: 22, r: 46 * fxK(), t: 0, dur });
      pushEffect({ type: 'mtele', x: e.x, y: e.y - e.size * 0.3, r: 40 * fxK(), t: 0, dur });
      showBanner('⚠ CURSE', 0.9, 'boss');
    }
    e.cast = { skill, t: 0, dur, targets };
    e.bossSkillCd = 6.5 + Math.random() * 1.5;
  }

  function spawnSummonSlime(si, sx, sy, lane) {
    const sdef = D.MONSTERS.slime;
    const hp = sdef.hp * si.hpMult * 0.55;
    G.enemies.push({
      uid: G.uid++, kind: 'slime', lane, x: sx, y: sy, hp, maxHp: hp, spd: sdef.spd * si.spdMult * 1.25, dmg: sdef.dmg * si.dmgMult,
      size: sdef.size * sizeK() * 0.72, gold: Math.round(sdef.gold * si.goldMult), isBoss: false, bossType: null, nameKey: null, variant: null,
      slowT: 0, slowAmt: 0, stunT: 0, flash: 0.5, atkT: 0, atkCd: 1.0, spawnT: 0.22, phase: rnd(0, 6.28), dead: false, bump: 0,
      shieldHp: 0, enrageT: 0, blinkT: 0, hopT: 0, poisonT: 0, poisonDps: 0, poisonAcc: 0, cast: null, skillCd: 99, bossSkillCd: 0, noSkill: true, noSplit: true
    });
    pushEffect({ type: 'spawn', x: sx, y: sy, r: 24, t: 0, dur: 0.4 });
  }

  function resolveMonsterCast(e) {
    const c = e.cast; if (!c) return;
    const si = G.si || D.stageInfo(G.stage);
    switch (c.skill) {
      case 'hop': {
        e.y = Math.min(wallTopY(), e.y + 62); e.hopT = 0.32;
        pushEffect({ type: 'poison', x: e.x, y: e.y + 4, r: 20, t: 0, dur: 0.38 });
        break;
      }
      case 'shoot': {
        G.shots.push({ x: e.x, y: e.y - e.size * 0.45, tx: laneX(e.lane), vy: 175, t: 0, dmg: e.dmg * 0.7, lane: e.lane, col: Math.random() < 0.5 ? '#c08bff' : '#ff9a3d' });
        audio.tone({ freq: 520, to: 260, dur: 0.12, type: 'triangle', vol: 0.05 });
        break;
      }
      case 'roar': {
        e.enrageT = 3.2;
        pushEffect({ type: 'mburst', x: e.x, y: e.y - e.size * 0.45, r: 34, t: 0, dur: 0.45 });
        G.shake = Math.max(G.shake, 2.5);
        break;
      }
      case 'shield': {
        e.shieldHp = e.maxHp * 0.35;
        pushEffect({ type: 'mburst', x: e.x, y: e.y - e.size * 0.45, r: 24, t: 0, dur: 0.4 });
        break;
      }
      case 'blink': {
        pushEffect({ type: 'poison', x: e.x, y: e.y - e.size * 0.3, r: 26, t: 0, dur: 0.5 });
        e.y = Math.min(wallTopY() - 8, e.y + 88);
        e.blinkT = 0.65;
        pushEffect({ type: 'poison', x: e.x, y: e.y - e.size * 0.3, r: 30, t: 0, dur: 0.5 });
        break;
      }
      case 'bquake': {
        for (const tl of c.targets) {
          pushEffect({ type: 'mburst', x: tl.x, y: wallTopY() - 6, r: 52, t: 0, dur: 0.55 });
          damageWall(e.dmg * 0.34);
        }
        G.shake = Math.max(G.shake, 9); G.flash = Math.max(G.flash, 0.22);
        sfx.explosion();
        break;
      }
      case 'bsummon': {
        const n = 2 + (Math.random() < 0.5 ? 1 : 0);
        for (let k = 0; k < n; k++) {
          const sx = clamp(e.x + (k - (n - 1) / 2) * 34 + rnd(-6, 6), 18, CW - 18);
          spawnSummonSlime(si, sx, Math.max(e.size * 0.6, e.y - 10 - k * 4), clamp(Math.floor(sx / CW * 4), 0, 3));
        }
        break;
      }
      case 'bcurse': {
        const filled = [];
        for (let i = 0; i < 16; i++) if (G.grid[i]) filled.push(i);
        const pickN = Math.min(filled.length, 2);
        for (let k = 0; k < pickN; k++) G.debuffs[filled.splice(Math.floor(Math.random() * filled.length), 1)[0]] = 4.0;
        pushEffect({ type: 'mburst', x: CW / 2, y: 26, r: 60, t: 0, dur: 0.55 });
        sfx.deny();
        break;
      }
      default: break;
    }
  }

  /* ------------------------------------------------------------------ */
  /* simulation                                                          */
  /* ------------------------------------------------------------------ */
  function simulate(dt) {
    G.time += dt;
    G.shake = Math.max(0, G.shake - dt * 22);
    G.flash = Math.max(0, G.flash - dt * 2.6);
    G.wallFlash = Math.max(0, G.wallFlash - dt * 3);
    if (G.bossWarnT > 0) { G.bossWarnT -= dt; if (G.bossWarnT <= 0) hideBossWarning(); }
    // 🕊️ 수호천사 — 주기적으로 아군 성벽·용병단 체력 회복 (70% 이하이면 우선 발동)
    if (G.phase === 'playing') {
      G.angelT -= dt;
      if (G.angelT <= 0) guardianHeal();
      else if (G.wallHP / G.wallMax <= 0.7 && G.angelT > 0.7) G.angelT = 0.7;
    }
    if (G.openingT > 0) { G.openingT -= dt; if (G.openingT <= 0) openingSalvo(); }

    if (G.phase === 'playing' && G.spawnQueue.length) {
      const head = G.spawnQueue[0];
      if (head.boss && !G.bossWarned && G.spawnNext <= 0.95) {
        G.bossWarned = true; // warning is fired by spawnEnemy banner; play horn a beat early
        sfx.bossHorn();
      }
      G.spawnNext -= dt;
      let guard = 0;
      while (G.spawnNext <= 0 && G.spawnQueue.length && guard < 8) {
        guard++;
        const item = G.spawnQueue.shift();
        spawnEnemy(item);
        G.spawnNext += (G.spawnQueue[0] ? G.spawnQueue[0].delay : 999);
      }
    }
    // 고블린 독침·불화살 투척체
    for (const sh of G.shots) {
      sh.t += dt; sh.y += sh.vy * dt;
      if (sh.y >= wallTopY() - 4) { sh.dead = true; damageWall(sh.dmg); addSpark(sh.tx, wallTopY() - 8, sh.col, 4); }
    }
    if (G.shots.some((x) => x.dead)) G.shots = G.shots.filter((x) => !x.dead);

    updateEnemies(dt);
    updateHeroes(dt);
    simulateEffects(dt);
    updateParticles(dt);
    updateTexts(dt);

    if (G.phase === 'playing' && G.spawnQueue.length === 0 && G.enemies.length === 0) {
      waveCleared();
    }
    updateUltUI();
    updateHud();
    updateBossUI();
  }

  function updateEnemies(dt) {
    const wy = wallTopY();
    for (const e of G.enemies) {
      if (e.flash > 0) e.flash = Math.max(0, e.flash - dt * 7);
      if (e.flashBig > 0) e.flashBig = Math.max(0, e.flashBig - dt);
      if (e.kb > 0) e.kb = Math.max(0, e.kb - dt * 46);
      if (e.freezeT > 0) e.freezeT = Math.max(0, e.freezeT - dt);
      if (e.bump > 0) e.bump -= dt;
      if (e.spawnT > 0) { e.spawnT = Math.max(0, e.spawnT - dt); continue; }
      if (e.enrageT > 0) e.enrageT = Math.max(0, e.enrageT - dt);
      if (e.blinkT > 0) e.blinkT = Math.max(0, e.blinkT - dt);
      if (e.hopT > 0) e.hopT = Math.max(0, e.hopT - dt);
      if (e.poisonT > 0) {
        e.poisonT -= dt; e.poisonAcc = (e.poisonAcc || 0) + dt;
        if (e.poisonAcc >= 0.5) { e.poisonAcc = 0; damageEnemy(e, e.poisonDps || 1, { col: '#9cff6b', spark: false }); }
        if (e.dead) continue;
      }
      // 몬스터 스킬 시전 중 — 예고 링이 끝나면 발동
      if (e.cast) {
        e.cast.t += dt;
        if (e.cast.t >= e.cast.dur) { resolveMonsterCast(e); e.cast = null; }
        continue;
      }
      if (!e.noSkill && !e.isBoss && G.stage >= 3 && e.y < wy - 34) {
        e.skillCd -= dt;
        if (e.skillCd <= 0) { startMonsterCast(e); if (e.cast) continue; }
      }
      if (e.isBoss && e.bossSkillCd > 0) {
        e.bossSkillCd -= dt;
        if (e.bossSkillCd <= 0 && e.y < wy - 26) { startBossCast(e); if (e.cast) continue; }
      }
      if (e.slowT > 0) { e.slowT -= dt; if (e.slowT <= 0) { e.slowT = 0; e.slowAmt = 0; } }
      if (e.stunT > 0) { e.stunT -= dt; continue; }
      if (e.y < wy) {
        const spd = e.spd * (1 - (e.slowT > 0 ? e.slowAmt : 0)) * (e.enrageT > 0 ? 1.35 : 1);
        e.y += spd * dt;
        if (e.y > wy) e.y = wy;
      }
      if (e.y >= wy - 14) {
        e.atkT += dt;
        if (e.atkT >= e.atkCd) {
          e.atkT = 0; e.bump = 0.22;
          const dm = e.dmg * (e.enrageT > 0 ? 1.35 : 1);
          if (e.variant === 'bomb' && !e.exploded) {
            e.exploded = true;
            damageWall(dm * (D.VARIANTS.bomb.explode || 3));
            pushEffect({ type: 'mburst', x: e.x, y: e.y - e.size * 0.4, r: 42, t: 0, dur: 0.5 });
            e.hp = 0; killEnemy(e, { silent: true, spark: false });
            continue;
          }
          damageWall(dm);
        }
      }
    }
    // lane spacing: keep followers from overlapping the one ahead (closer to the wall)
    for (let lane = 0; lane < 4; lane++) {
      const arr = G.enemies.filter((e) => e.lane === lane && e.spawnT <= 0 && !e.dead).sort((a, b) => b.y - a.y);
      for (let i = 1; i < arr.length; i++) {
        const ahead = arr[i - 1], f = arr[i];
        const gap = (ahead.size + f.size) * 0.25;
        if (f.y > ahead.y - gap) f.y = Math.max(ahead.y - gap, f.size * 0.62);
      }
    }
    let dirty = false;
    for (const e of G.enemies) if (e.dead) dirty = true;
    if (dirty) G.enemies = G.enemies.filter((e) => !e.dead);
  }

  function simulateEffects(dt) {
    for (const ef of G.effects) {
      const before = ef.t;
      ef.t += dt;
      // 화살 궤적에 반짝이는 잔불 파티클
      if (ef.type === 'arrow' && ef.t >= 0 && ef.t < ef.dur) {
        ef.pt = (ef.pt || 0) - dt;
        if (ef.pt <= 0) {
          ef.pt = 0.03;
          if (G.parts.length < 200) {
            const pp = clamp(ef.t / ef.dur, 0, 1);
            const x = ef.x0 + (ef.x1 - ef.x0) * pp, y = ef.y0 + (ef.y1 - ef.y0) * pp;
            const ang = Math.atan2(ef.y1 - ef.y0, ef.x1 - ef.x0);
            G.parts.push({ x: x - Math.cos(ang) * 12 + rnd(-3, 3), y: y - Math.sin(ang) * 12 + rnd(-3, 3), vx: rnd(-16, 16), vy: rnd(-16, 16), g: 0, life: 0.24, max: 0.24, size: rnd(1.5, 3), col: Math.random() < 0.5 ? '#d6ffb8' : '#9cff6b', shape: Math.random() < 0.4 ? 'star' : 'dot' });
          }
        }
      }
      if (ef.onEnd && !ef._ended && ef.t >= ef.dur) { ef._ended = true; ef.onEnd(); }
      if (ef.t >= ef.dur) ef.dead = true;
      void before;
    }
    if (G.effects.some((e) => e.dead)) G.effects = G.effects.filter((e) => !e.dead);
  }
  function updateParticles(dt) {
    for (const p of G.parts) {
      p.life -= dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt;
    }
    if (G.parts.length && G.parts[0].life <= 0) G.parts = G.parts.filter((p) => p.life > 0);
    if (G.parts.length > 150) G.parts.splice(0, G.parts.length - 150);
  }
  function updateTexts(dt) {
    for (const t of G.texts) { t.life -= dt; t.x += (t.vx || 0) * dt; t.y += t.vy * dt; t.vy *= 0.94; if (t.y < 28) t.y = 28; }
    if (G.texts.length && G.texts[0].life <= 0) G.texts = G.texts.filter((t) => t.life > 0);
  }

  /* ------------------------------------------------------------------ */
  /* canvas rendering                                                    */
  /* ------------------------------------------------------------------ */
  const twinkle = [];
  for (let i = 0; i < 26; i++) twinkle.push({ x: Math.random(), y: Math.random() * 0.62, r: rnd(0.7, 1.9), ph: Math.random() * 6.28, sp: rnd(1.2, 2.8) });

  function drawBg() {
    const ctx = els.ctx;
    const ch = D.CHAPTERS[G.chapter] || D.CHAPTERS[0];
    const im = IMG[ch.bg];
    if (im && im.naturalWidth) {
      const ir = im.width / im.height, cr = CW / CH;
      let sw = im.width, sh = im.height, sx = 0, sy = 0;
      if (ir > cr) { sw = im.height * cr; sx = (im.width - sw) / 2; } else { sh = im.width / cr; sy = (im.height - sh) * 0.3; }
      ctx.drawImage(im, sx, sy, sw, sh, 0, 0, CW, CH);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, CH);
      g.addColorStop(0, '#0a0a2e'); g.addColorStop(1, '#1c1550');
      ctx.fillStyle = g; ctx.fillRect(0, 0, CW, CH);
    }
    // 구역별 색감(조명) 그레이딩
    if (ch.grade) { ctx.save(); ctx.fillStyle = ch.grade; ctx.fillRect(0, 0, CW, CH); ctx.restore(); }
    // soft dark top (HUD readability) + bottom behind wall
    let g2 = ctx.createLinearGradient(0, 0, 0, 74);
    g2.addColorStop(0, 'rgba(6,5,26,.72)'); g2.addColorStop(1, 'rgba(6,5,26,0)');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, CW, 74);
    g2 = ctx.createLinearGradient(0, CH - 78, 0, CH);
    g2.addColorStop(0, 'rgba(6,5,26,0)'); g2.addColorStop(1, 'rgba(6,5,26,.55)');
    ctx.fillStyle = g2; ctx.fillRect(0, CH - 78, CW, 78);
  }

  // 10개 구역별 날씨 입자 (별비·불티·눈보라·빛가루·벚꽃잎)
  const WEATHER = [];
  for (let i = 0; i < 46; i++) WEATHER.push({ x: Math.random(), y: Math.random(), r: rnd(0.8, 2.4), sp: rnd(0.05, 0.16), ph: rnd(0, 6.28), sw: rnd(0.3, 1) });
  function drawWeather(t, kind) {
    if (!kind) return;
    const ctx = els.ctx;
    ctx.save();
    if (kind === 'stars') {
      ctx.globalCompositeOperation = 'lighter';
      for (const w of WEATHER) {
        const x = ((w.x * CW + t * 14 * w.sw + Math.sin(t * 0.6 + w.ph) * 12) % CW + CW) % CW;
        const y = ((w.y * CH + t * (18 + w.sp * 150)) % (CH - 30));
        ctx.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(t * 1.6 + w.ph)); ctx.fillStyle = '#fff2c0';
        starPath(ctx, x, y, 4, w.r * 2.6, w.r * 0.7, t * 0.6 + w.ph); ctx.fill();
      }
    } else if (kind === 'embers') {
      ctx.globalCompositeOperation = 'lighter';
      for (const w of WEATHER) {
        const y = CH - ((w.y * CH + t * (30 + w.sp * 160)) % CH);
        const x = ((w.x * CW + Math.sin(t * 1.2 + w.ph) * 14) % CW + CW) % CW;
        ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 5 + w.ph); ctx.fillStyle = w.r > 1.7 ? '#ffd166' : '#ff7a3d';
        ctx.beginPath(); ctx.arc(x, y, w.r * 0.9, 0, 6.283); ctx.fill();
      }
    } else if (kind === 'snow') {
      for (const w of WEATHER) {
        const x = ((w.x * CW + t * 20 * w.sw + Math.sin(t * 1.4 + w.ph) * 10) % CW + CW) % CW;
        const y = (w.y * CH + t * (28 + w.sp * 90)) % CH;
        ctx.globalAlpha = 0.55 + 0.3 * Math.sin(t * 2 + w.ph); ctx.fillStyle = '#eaf8ff';
        ctx.beginPath(); ctx.arc(x, y, w.r * 0.8, 0, 6.283); ctx.fill();
      }
    } else if (kind === 'petals') {
      for (const w of WEATHER) {
        const x = ((w.x * CW + t * 24 * w.sw + Math.sin(t * 1.1 + w.ph) * 16) % CW + CW) % CW;
        const y = (w.y * CH + t * (22 + w.sp * 70)) % CH;
        fxPetal(ctx, x, y, w.r * 3.2, t * 1.8 * w.sw + w.ph, w.r > 1.8 ? '#ffd0e4' : '#ff9ec4', 0.78);
      }
    } else { // motes
      ctx.globalCompositeOperation = 'lighter';
      for (const w of WEATHER) {
        const x = ((w.x * CW + Math.sin(t * 0.5 + w.ph) * 22) % CW + CW) % CW;
        const y = ((w.y * CH - t * (10 + w.sp * 40) + Math.sin(t * 0.9 + w.ph) * 10) % CH + CH) % CH;
        ctx.globalAlpha = 0.3 + 0.45 * Math.abs(Math.sin(t * 1.3 + w.ph));
        glowDisc(ctx, x, y, w.r * 5, 'rgba(255,240,190,.55)', 'rgba(255,220,140,0)');
      }
    }
    ctx.restore();
  }

  function drawTwinkle(t) {
    const ctx = els.ctx;
    ctx.save();
    for (const s of twinkle) {
      const a = 0.25 + 0.55 * Math.max(0, Math.sin(t * s.sp + s.ph));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#fff6d0';
      ctx.beginPath(); ctx.arc(s.x * CW, s.y * CH, s.r, 0, 6.283); ctx.fill();
    }
    ctx.restore();
  }

  function drawWall(t) {
    const ctx = els.ctx;
    const y = wallTopY();
    const tint = D.CHAPTERS[G.chapter].tint;
    // glow line above wall
    ctx.save();
    ctx.globalAlpha = 0.5 + 0.12 * Math.sin(t * 2);
    ctx.fillStyle = tint;
    ctx.fillRect(0, y - 1.5, CW, 1.5);
    ctx.restore();
    // body
    const g = ctx.createLinearGradient(0, y, 0, CH);
    g.addColorStop(0, '#40397a'); g.addColorStop(0.4, '#262057'); g.addColorStop(1, '#120e30');
    ctx.fillStyle = g; ctx.fillRect(0, y, CW, WALL_H);
    // merlons (crenellations)
    const mw = 26, mh = 7;
    ctx.fillStyle = '#4a4290';
    for (let x = 6; x < CW; x += mw * 2) {
      ctx.fillRect(x, y - mh, mw, mh + 2);
      ctx.fillStyle = 'rgba(10,8,40,.35)'; ctx.fillRect(x, y - mh, mw, 2); ctx.fillStyle = '#4a4290';
    }
    // stone seams
    ctx.strokeStyle = 'rgba(10,8,40,.45)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = mw; x < CW; x += mw) { ctx.moveTo(x, y + 3); ctx.lineTo(x, CH); }
    ctx.moveTo(0, y + WALL_H * 0.55); ctx.lineTo(CW, y + WALL_H * 0.55);
    ctx.stroke();
    // star gems along the wall
    const hpRatio = clamp(G.wallHP / G.wallMax, 0, 1);
    for (let i = 0; i < 8; i++) {
      const gx = (i + 0.5) * CW / 8, gy = y + WALL_H * 0.34;
      const glow = 0.35 + 0.65 * hpRatio;
      const rg = ctx.createRadialGradient(gx, gy, 0.5, gx, gy, 11);
      rg.addColorStop(0, `rgba(255,236,170,${0.95 * glow})`);
      rg.addColorStop(0.45, `rgba(255,210,110,${0.5 * glow})`);
      rg.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(gx, gy, 11, 0, 6.283); ctx.fill();
      ctx.fillStyle = `rgba(255,246,214,${0.55 + 0.45 * glow})`;
      ctx.beginPath(); ctx.arc(gx, gy, 2.2, 0, 6.283); ctx.fill();
    }
    // cracks when low
    if (hpRatio < 0.55) {
      ctx.save();
      ctx.strokeStyle = 'rgba(8,6,26,.75)'; ctx.lineWidth = 1.4;
      const n = hpRatio < 0.3 ? 6 : 3;
      for (let i = 0; i < n; i++) {
        const cx = ((i * 97) % 100) / 100 * CW + 20;
        ctx.beginPath(); ctx.moveTo(cx, y + 4);
        ctx.lineTo(cx + 7, y + 11); ctx.lineTo(cx - 3, y + 17); ctx.lineTo(cx + 4, CH - 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    // damage flash
    if (G.wallFlash > 0) {
      ctx.save(); ctx.globalAlpha = Math.min(0.6, G.wallFlash * 0.6);
      ctx.fillStyle = '#ff4d4d'; ctx.fillRect(0, y - 6, CW, WALL_H + 6);
      ctx.restore();
    }
  }

  let haloCanvas = null;
  function getHalo() {
    if (haloCanvas) return haloCanvas;
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 10, 64, 64, 64);
    g.addColorStop(0, 'rgba(6,4,28,.62)'); g.addColorStop(0.55, 'rgba(6,4,28,.3)'); g.addColorStop(1, 'rgba(6,4,28,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    haloCanvas = c; return c;
  }
  function drawEnemy(e, t) {
    const ctx = els.ctx;
    const def = D.MONSTERS[e.kind], im = IMG[def.img];
    if (!im || !im.naturalWidth) return;
    const h = e.size, w = h * im.width / im.height;
    const pop = e.spawnT > 0 ? 1 - e.spawnT / SPAWN_T : 1;
    const sc = pop < 1 ? (0.45 + 0.55 * pop) + Math.sin(pop * Math.PI) * 0.16 : 1;
    let bob = 0;
    if (e.stunT <= 0) bob = Math.sin(t * (e.isBoss ? 2.4 : 3.6) + e.phase) * (e.isBoss ? 2.4 : 1.5);
    const bump = e.bump > 0 ? Math.sin((0.22 - e.bump) / 0.22 * Math.PI) * 5 : 0;
    const hopOff = e.hopT > 0 ? -Math.sin((1 - e.hopT / 0.32) * Math.PI) * 22 : 0;
    const cx = e.x, cy = e.y - h * 0.5 * sc + bob + bump * 0.4 + hopOff;
    const v = e.variant ? D.VARIANTS[e.variant] : null;
    // 어두운 배경 위에서도 적이 또렷하게 떠 보이도록 뒤에 어두운 후광
    const hw = Math.max(w, h) * 0.8;
    ctx.save(); ctx.globalAlpha = 0.95;
    ctx.drawImage(getHalo(), cx - hw, cy - hw, hw * 2, hw * 2);
    ctx.restore();
    // 변이 엘리트 발밑 색 링
    if (v) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.8;
      ctx.strokeStyle = v.ring; ctx.lineWidth = 2.6; ctx.shadowColor = v.ring; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.ellipse(e.x, e.y - 2, w * 0.42, w * 0.16, 0, 0, 6.283); ctx.stroke();
      ctx.restore();
    }
    if (e.enrageT > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.7;
      glowDisc(ctx, cx, cy, h * 0.95, 'rgba(255,70,50,.5)', 'rgba(255,40,20,0)');
      ctx.restore();
    }
    // shadow
    ctx.save();
    ctx.globalAlpha = 0.34; ctx.fillStyle = '#04031a';
    ctx.beginPath(); ctx.ellipse(e.x, Math.min(e.y, wallTopY()) - 1, w * 0.32 * sc, Math.max(3, w * 0.09 * sc), 0, 0, 6.283); ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(cx, cy - (e.kb || 0));
    if (e.blinkT > 0) ctx.globalAlpha = 0.28;
    if (e.bump > 0) { const k = Math.sin((0.22 - e.bump) / 0.22 * Math.PI); ctx.translate(0, k * 4); ctx.scale(1 + k * 0.04, 1 - k * 0.04); }
    ctx.scale(sc, sc);
    if (e.flashBig > 0) { ctx.translate(rnd(-2.5, 2.5), rnd(-2.5, 2.5)); ctx.scale(1.07, 0.95); }
    ctx.drawImage(im, -w / 2, -h / 2, w, h);
    if (e.freezeT > 0) {
      const fi = tintedSprite(def.img, '#7fe6ff');
      if (fi) { ctx.save(); ctx.globalAlpha = 0.58; ctx.drawImage(fi, -w / 2, -h / 2, w, h); ctx.restore(); }
    }
    if (v) {
      const ti = tintedSprite(def.img, v.tint);
      if (ti) { ctx.save(); ctx.globalAlpha = 0.52; ctx.drawImage(ti, -w / 2, -h / 2, w, h); ctx.restore(); }
    }
    if (e.slowT > 0) {
      const ci = tintedSprite(def.img, '#7fe0ff');
      if (ci) { ctx.save(); ctx.globalAlpha = 0.42; ctx.drawImage(ci, -w / 2, -h / 2, w, h); ctx.restore(); }
    }
    if (e.flash > 0) {
      const wi = tintedSprite(def.img, '#ffffff');
      if (wi) { ctx.save(); const fa = e.isBoss ? Math.min(0.5, e.flash * 0.55) : (e.flashBig > 0 ? Math.min(0.9, e.flash * 0.95) : Math.min(0.6, e.flash * 0.8)); ctx.globalAlpha = fa; ctx.drawImage(wi, -w / 2, -h / 2, w, h); ctx.restore(); }
    }
    // 뼈 방패 보호막
    if (e.shieldHp > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.75;
      ctx.strokeStyle = '#bfe8ff'; ctx.lineWidth = 3; ctx.shadowColor = '#7fdcff'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.ellipse(0, 0, w * 0.62, h * 0.58, 0, 0, 6.283); ctx.stroke();
      ctx.globalAlpha = 0.16; ctx.fillStyle = '#aee6ff';
      ctx.beginPath(); ctx.ellipse(0, 0, w * 0.62, h * 0.58, 0, 0, 6.283); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    // stun stars
    if (e.stunT > 0) {
      ctx.save(); ctx.fillStyle = '#ffe066';
      for (let k = 0; k < 2; k++) {
        const a = t * 5 + k * Math.PI;
        const sx = e.x + Math.cos(a) * 14, sy = e.y - h - 10 + Math.sin(a) * 4;
        ctx.beginPath(); ctx.arc(sx, sy, 2.4, 0, 6.283); ctx.fill();
      }
      ctx.restore();
    }
    // 변이 배지 / 보스 시전 표식
    if (v) {
      ctx.save(); ctx.font = '11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = v.ring; ctx.shadowColor = '#000'; ctx.shadowBlur = 4;
      ctx.fillText(v.badge, e.x, e.y - h - 2);
      ctx.restore();
    }
    if (e.cast) {
      ctx.save(); ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#ff8098'; ctx.shadowColor = '#ff2d55'; ctx.shadowBlur = 8;
      ctx.fillText('!', e.x, e.y - h - 14 + Math.sin(t * 12) * 2);
      ctx.restore();
    }
    // small hp bar for regular damaged enemies
    if (!e.isBoss && (e.hp < e.maxHp || e.shieldHp > 0)) {
      const bw = Math.min(36, Math.max(22, w * 0.62)), bx = e.x - bw / 2, by = e.y - h - 9;
      ctx.fillStyle = 'rgba(8,6,30,.8)'; ctx.fillRect(bx - 1, by - 1, bw + 2, 5);
      const ratio = clamp(e.hp / e.maxHp, 0, 1);
      ctx.fillStyle = ratio > 0.5 ? '#6be675' : (ratio > 0.25 ? '#ffd166' : '#ff6b6b');
      ctx.fillRect(bx, by, bw * ratio, 3);
      if (e.shieldHp > 0) { ctx.fillStyle = '#9fe4ff'; ctx.fillRect(bx, by - 3, bw * clamp(e.shieldHp / (e.maxHp * 0.35), 0, 1), 2); }
    }
    if (e.isBoss) {
      // crown marker for boss
      ctx.save();
      ctx.font = '13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = e.bossType === 'elite' ? '#ffb347' : '#ffd166';
      ctx.fillText('✦', e.x, e.y - h - 12 + Math.sin(t * 3 + e.phase) * 2);
      ctx.restore();
    }
  }

  /* ------------------------------------------------------------------ */
  /* skill fx renderer — 전장과 도감 미리보기가 함께 쓰는 12종 고유 이펙트     */
  /*  (무기에서 나가는 순간 → 꼬리 트레일 → 착탄 폭발 3단계, lighter 블룸)  */
  /* ------------------------------------------------------------------ */
  const SKILL_FX = { slash: 1, arrow: 1, meteor: 1, boom: 1, starigil: 1, ice: 1, crystal: 1, fireball: 1, quake: 1, spear: 1, zapchain: 1, crescent: 1, xcross: 1, flask: 1, poison: 1, shieldwave: 1, notes: 1, hastering: 1, sakuflash: 1, petals: 1, missile: 1, mboom: 1, beam: 1, mtele: 1, mburst: 1 };

  function fxArc(ctx, r, a0, a1) { ctx.beginPath(); ctx.arc(0, 0, r, a0, a1); ctx.stroke(); }
  function fxDiamond(ctx, x, y, w, h, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(w, 0); ctx.lineTo(0, h); ctx.lineTo(-w, 0); ctx.closePath();
    ctx.restore();
  }
  function fxHeart(ctx, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    ctx.beginPath();
    ctx.moveTo(0, s * 0.9);
    ctx.bezierCurveTo(-s * 1.3, s * 0.1, -s * 0.6, -s * 0.9, 0, -s * 0.3);
    ctx.bezierCurveTo(s * 0.6, -s * 0.9, s * 1.3, s * 0.1, 0, s * 0.9);
    ctx.closePath();
    ctx.restore();
  }
  function fxPetal(ctx, x, y, s, rot, col, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a;
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.55, 0, 0, 6.283); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath(); ctx.ellipse(-s * 0.2, -s * 0.15, s * 0.42, s * 0.2, 0, 0, 6.283); ctx.fill();
    ctx.restore();
  }
  function fxNote(ctx, x, y, s, rot, col, kind, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a;
    ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, s * 0.16); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(-s * 0.25, s * 0.55, s * 0.42, s * 0.3, -0.35, 0, 6.283); ctx.fill();
    ctx.beginPath(); ctx.moveTo(s * 0.15, s * 0.45); ctx.lineTo(s * 0.15, -s * 0.75); ctx.stroke();
    if (kind === 2) { ctx.beginPath(); ctx.moveTo(s * 0.62, s * 0.3); ctx.lineTo(s * 0.62, -s * 0.95); ctx.stroke(); ctx.beginPath(); ctx.moveTo(s * 0.15, -s * 0.75); ctx.lineTo(s * 0.62, -s * 0.95); ctx.stroke(); ctx.beginPath(); ctx.ellipse(s * 0.22, s * 0.4, s * 0.42, s * 0.3, -0.35, 0, 6.283); ctx.fill(); }
    else { ctx.beginPath(); ctx.moveTo(s * 0.15, -s * 0.75); ctx.quadraticCurveTo(s * 0.75, -s * 0.55, s * 0.6, -s * 0.05); ctx.stroke(); }
    ctx.restore();
  }
  const RAINBOW = ['#ff9ecb', '#ffd166', '#a8f08a', '#8fe6ff', '#b58cff'];

  function fxSkill(ctx, ef, t, K, wallY) {
    if (window.SBProj && window.SBProj.fx(ctx, ef, t, K, wallY)) return;
    if (ef.t < 0) return;
    const p = clamp(ef.t / ef.dur, 0, 1);
    const q = 1 - p;
    const eo = easeOut(p);
    switch (ef.type) {
      case 'slash': {
        const R = (ef.r || 48) * K * 1.25;
        ctx.save(); ctx.translate(ef.x, ef.y); ctx.globalCompositeOperation = 'lighter';
        glowDisc(ctx, 0, 0, R * (1 + 0.35 * eo), `rgba(255,226,140,${0.24 * q})`, 'rgba(255,170,40,0)');
        ctx.strokeStyle = 'rgba(255,232,160,.9)'; ctx.lineWidth = 3.5 * q + 1;
        ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 14;
        ctx.globalAlpha = 0.85 * q;
        ctx.beginPath(); ctx.arc(0, 0, R * (0.6 + 0.7 * eo), 0, 6.283); ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.lineCap = 'round';
        const rot = p * 5.6, rr = R * (0.9 + 0.1 * Math.sin(p * Math.PI));
        for (let k = 0; k < 4; k++) {
          const a0 = rot + k * Math.PI / 2, a1 = a0 + 1.18;
          ctx.globalAlpha = 0.55 * (1 - p * p); ctx.strokeStyle = 'rgba(255,170,40,.95)'; ctx.lineWidth = 13 * q + 4; ctx.shadowColor = '#ffb347'; ctx.shadowBlur = 16; fxArc(ctx, rr, a0 - 0.08, a1);
          ctx.globalAlpha = 1 - p * p; ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 6.2 * q + 2.2; ctx.shadowBlur = 10; fxArc(ctx, rr, a0, a1);
          ctx.shadowBlur = 0; ctx.strokeStyle = '#fffdf0'; ctx.lineWidth = 2.2 * q + 0.8; fxArc(ctx, rr, a0 + 0.06, a1 - 0.06);
          // 금가루 꼬리
          for (let j = 0; j < 3; j++) {
            const ja = a1 + 0.05 + j * 0.11, jr = rr + Math.sin(p * 9 + j) * 3;
            ctx.globalAlpha = (0.75 - j * 0.2) * q; ctx.fillStyle = j === 0 ? '#ffffff' : '#ffe9a0';
            ctx.beginPath(); ctx.arc(Math.cos(ja) * jr, Math.sin(ja) * jr, (2.4 - j * 0.5) * K, 0, 6.283); ctx.fill();
          }
        }
        ctx.globalAlpha = 0.75 * Math.pow(q, 1.4); ctx.fillStyle = '#fff3c4'; ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 14;
        starPath(ctx, 0, 0, 4, R * (0.3 + 0.34 * eo), R * 0.085, rot * 0.7); ctx.fill();
        ctx.restore();
        break;
      }
      case 'arrow': {
        const x = ef.x0 + (ef.x1 - ef.x0) * p, y = ef.y0 + (ef.y1 - ef.y0) * p;
        const ang = Math.atan2(ef.y1 - ef.y0, ef.x1 - ef.x0);
        const dist = Math.hypot(ef.x1 - ef.x0, ef.y1 - ef.y0);
        const len = clamp(dist * 0.5, 46, 112) * K;
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalCompositeOperation = 'lighter';
        const tg = ctx.createLinearGradient(-len, 0, 8, 0);
        tg.addColorStop(0, 'rgba(120,255,120,0)'); tg.addColorStop(0.45, 'rgba(160,255,120,.5)'); tg.addColorStop(0.85, 'rgba(230,255,200,.95)'); tg.addColorStop(1, 'rgba(255,255,255,.98)');
        ctx.fillStyle = tg;
        ctx.beginPath(); ctx.moveTo(6 * K, 0); ctx.lineTo(-len, -8 * K); ctx.lineTo(-len * 0.72, 0); ctx.lineTo(-len, 8 * K); ctx.closePath(); ctx.fill();
        glowDisc(ctx, -len * 0.34, 0, 11 * K, 'rgba(220,255,170,.85)', 'rgba(110,255,90,0)');
        glowDisc(ctx, 0, 0, 18 * K, 'rgba(235,255,210,.95)', 'rgba(140,255,90,0)');
        for (let j = 0; j < 3; j++) {
          const dx = -len * (0.22 + j * 0.24), dy = Math.sin(p * 22 + j * 2.1) * 5 * K;
          ctx.globalAlpha = (0.85 - j * 0.18) * (0.4 + 0.6 * q); ctx.fillStyle = j % 2 ? '#e8ffd0' : '#a8ff8a';
          ctx.beginPath(); ctx.ellipse(dx, dy, 4.2 * K, 2.2 * K, 0.6 + j, 0, 6.283); ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#f6ffe9'; ctx.lineWidth = 2.6 * K; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-len * 0.52, 0); ctx.lineTo(8 * K, 0); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.shadowColor = '#8dff5a'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.moveTo(21 * K, 0); ctx.lineTo(3 * K, -8 * K); ctx.lineTo(-4 * K, 0); ctx.lineTo(3 * K, 8 * K); ctx.closePath(); ctx.fill();
        ctx.restore();
        break;
      }
      case 'meteor': {
        const R = (ef.r || 70) * K;
        ctx.save();
        ctx.globalAlpha = 0.5 + 0.45 * p;
        ctx.strokeStyle = '#e2b6ff'; ctx.lineWidth = 2.6; ctx.shadowColor = '#b47cff'; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.ellipse(ef.x, ef.y + 6, R * (0.55 + 0.45 * p), R * (0.2 + 0.16 * p), 0, 0, 6.283); ctx.stroke();
        ctx.globalAlpha = (1 - p) * 0.3; ctx.fillStyle = 'rgba(200,130,255,.6)';
        ctx.beginPath(); ctx.ellipse(ef.x, ef.y + 6, R * (0.55 + 0.45 * p), R * (0.2 + 0.16 * p), 0, 0, 6.283); ctx.fill();
        ctx.restore();
        const pe = Math.pow(p, 1.25);
        const x = ef.x + 92 * K * Math.pow(1 - p, 1.4), y = -46 + (ef.y + 46) * pe;
        const ang = Math.atan2(ef.y + 46, -92 * K);
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang + Math.PI); ctx.globalCompositeOperation = 'lighter';
        const tl = 132 * K;
        const tg = ctx.createLinearGradient(0, 0, tl, 0);
        tg.addColorStop(0, 'rgba(255,246,230,.96)'); tg.addColorStop(0.22, 'rgba(255,170,225,.8)'); tg.addColorStop(0.55, 'rgba(185,130,255,.6)'); tg.addColorStop(1, 'rgba(120,80,255,0)');
        ctx.fillStyle = tg;
        ctx.beginPath(); ctx.moveTo(0, -15 * K); ctx.quadraticCurveTo(tl * 0.5, -11 * K, tl, 0); ctx.quadraticCurveTo(tl * 0.5, 11 * K, 0, 15 * K); ctx.closePath(); ctx.fill();
        // 은하수 별가루
        for (let j = 0; j < 6; j++) {
          const d = tl * (0.16 + j * 0.15), w = (j % 2 ? 1 : -1) * (5 + j * 2.4) * K;
          ctx.globalAlpha = (0.9 - j * 0.12); ctx.fillStyle = j % 2 ? '#ffd6f2' : '#e6d4ff';
          ctx.beginPath(); ctx.arc(d, w, (2.2 - j * 0.2) * K, 0, 6.283); ctx.fill();
        }
        ctx.restore();
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        glowDisc(ctx, x, y, 38 * K, 'rgba(255,240,225,.92)', 'rgba(160,90,255,0)');
        glowDisc(ctx, x, y, 17 * K, '#ffffff', 'rgba(255,190,240,.6)');
        ctx.fillStyle = '#fff6e6'; starPath(ctx, x, y, 4, 23 * K, 5.4 * K, p * 9); ctx.fill();
        ctx.restore();
        break;
      }
      case 'boom': {
        const r = (ef.r || 70) * K * (0.32 + 1.0 * eo);
        ctx.save(); ctx.translate(ef.x, ef.y); ctx.globalCompositeOperation = 'lighter';
        glowDisc(ctx, 0, 0, r * 1.05, `rgba(255,240,225,${0.72 * Math.pow(q, 1.3)})`, 'rgba(190,110,255,0)');
        ctx.globalAlpha = Math.min(1, q * 1.7);
        ctx.fillStyle = 'rgba(214,150,255,.9)'; starPath(ctx, 0, 0, 10, r * 1.5, r * 0.6, -p * 0.7 + 0.2); ctx.fill();
        ctx.fillStyle = 'rgba(255,170,230,.85)'; starPath(ctx, 0, 0, 8, r * 1.28, r * 0.55, p * 0.8 + 0.5); ctx.fill();
        ctx.fillStyle = 'rgba(255,214,120,.92)'; starPath(ctx, 0, 0, 8, r * 1.05, r * 0.45, p * 0.9 + 0.9); ctx.fill();
        ctx.globalAlpha = Math.pow(q, 1.5); ctx.fillStyle = '#ffffff'; starPath(ctx, 0, 0, 4, r * 0.9, r * 0.2, p * 2.4); ctx.fill();
        ctx.globalAlpha = Math.min(1, q * 1.3); ctx.strokeStyle = 'rgba(255,224,170,.95)'; ctx.lineWidth = 4.5 * q + 1; ctx.shadowColor = '#ffb347'; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.arc(0, 0, r * 1.22, 0, 6.283); ctx.stroke();
        ctx.restore();
        break;
      }
      case 'starigil': {
        const R = (ef.r || 70) * K;
        ctx.save(); ctx.translate(ef.x, ef.y + 4); ctx.globalCompositeOperation = 'lighter'; ctx.scale(1, 0.55);
        ctx.globalAlpha = Math.sin(Math.min(1, p) * Math.PI) * 0.62;
        ctx.rotate(p * 1.4);
        ctx.strokeStyle = '#ffd9a8'; ctx.lineWidth = 3.2 * K; ctx.shadowColor = '#ff9ee0'; ctx.shadowBlur = 16;
        ctx.beginPath(); ctx.arc(0, 0, R * (0.5 + 0.6 * eo), 0, 6.283); ctx.stroke();
        ctx.strokeStyle = '#fff2d8'; ctx.lineWidth = 2 * K;
        starPath(ctx, 0, 0, 5, R * (0.48 + 0.58 * eo), R * (0.2 + 0.24 * eo), p * 2.2); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, R * (0.34 + 0.4 * eo), 0, 6.283); ctx.stroke();
        ctx.fillStyle = 'rgba(255,190,240,.35)';
        starPath(ctx, 0, 0, 5, R * (0.46 + 0.56 * eo), R * (0.19 + 0.23 * eo), p * 2.2); ctx.fill();
        ctx.restore();
        break;
      }
      case 'crystal': {
        // 설이: 반짝이는 눈꽃 결정 투사체 + 시안 오로라 꼬리
        const x = ef.x0 + (ef.x1 - ef.x0) * p, y = ef.y0 + (ef.y1 - ef.y0) * p;
        const ang = Math.atan2(ef.y1 - ef.y0, ef.x1 - ef.x0);
        const len = clamp(Math.hypot(ef.x1 - ef.x0, ef.y1 - ef.y0) * 0.55, 42, 100) * K;
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalCompositeOperation = 'lighter';
        // 오로라 리본 꼬리
        for (let wv = 0; wv < 2; wv++) {
          const col = wv ? 'rgba(190,140,255,.55)' : 'rgba(140,240,255,.65)';
          ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = (wv ? 4 : 6) * K;
          ctx.shadowColor = wv ? '#b58cff' : '#8fe6ff'; ctx.shadowBlur = 12;
          ctx.beginPath(); ctx.moveTo(0, 0);
          for (let j = 1; j <= 6; j++) {
            const tt = j / 6;
            ctx.lineTo(-len * tt, Math.sin(tt * 7 + p * 8 + wv * 1.6) * 9 * K * tt);
          }
          ctx.stroke();
        }
        ctx.shadowBlur = 0; ctx.rotate(-ang);
        // 다이아몬드 눈꽃 결정
        const rr = 15 * K * (0.9 + 0.1 * Math.sin(p * 20));
        ctx.save(); ctx.rotate(p * 4);
        glowDisc(ctx, 0, 0, rr * 2.6, 'rgba(210,248,255,.85)', 'rgba(110,220,255,0)');
        ctx.fillStyle = '#dffaff'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2 * K; ctx.shadowColor = '#7fdcff'; ctx.shadowBlur = 14;
        for (let k = 0; k < 6; k++) {
          const a = k * Math.PI / 3;
          ctx.save(); ctx.rotate(a);
          fxDiamond(ctx, rr * 1.05, 0, rr * 0.34, rr * 0.7, 0); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
        fxDiamond(ctx, 0, 0, rr * 0.62, rr * 0.95, 0); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
        fxDiamond(ctx, 0, 0, rr * 0.36, rr * 0.55, 0); ctx.fillStyle = '#8fe6ff'; ctx.globalAlpha = 0.8; ctx.fill();
        ctx.restore();
        ctx.restore();
        break;
      }
      case 'ice': {
        const R = (ef.r || 28) * K;
        const grow = Math.min(1, p / 0.42);
        const alpha = p < 0.68 ? 1 : 1 - (p - 0.68) / 0.32;
        const baseY = ef.y + R * 0.6;
        ctx.save(); ctx.globalAlpha = alpha;
        ctx.fillStyle = 'rgba(160,235,255,.24)';
        ctx.beginPath(); ctx.ellipse(ef.x, baseY, R * (0.9 + 0.3 * p), R * 0.42, 0, 0, 6.283); ctx.fill();
        ctx.strokeStyle = 'rgba(220,250,255,.95)'; ctx.lineWidth = 2.4; ctx.shadowColor = '#7fdcff'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.ellipse(ef.x, baseY, R * (0.95 + 0.35 * p), R * 0.44, 0, 0, 6.283); ctx.stroke();
        ctx.globalAlpha = alpha * 0.8; ctx.strokeStyle = 'rgba(190,150,255,.6)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(ef.x, baseY, R * (0.7 + 0.3 * p), R * 0.3, 0, 0, 6.283); ctx.stroke();
        ctx.globalAlpha = alpha; ctx.shadowBlur = 0;
        if (p < 0.45) {
          const la = 1 - p / 0.45;
          const g = ctx.createLinearGradient(ef.x, 0, ef.x, baseY);
          g.addColorStop(0, 'rgba(180,240,255,0)'); g.addColorStop(1, `rgba(225,250,255,${0.9 * la})`);
          ctx.fillStyle = g; ctx.fillRect(ef.x - 4.5 * K, 0, 9 * K, baseY);
        }
        const spikes = [[-0.44, 0.62, 0.9], [-0.02, 1, 1.15], [0.42, 0.72, 0.95], [-0.22, 0.5, 0.72], [0.22, 0.54, 0.74]];
        ctx.shadowColor = '#7fdcff'; ctx.shadowBlur = 10;
        for (const [ox, kh, kw] of spikes) {
          const bx = ef.x + ox * R, hgt = R * 2.35 * kh * grow, hw = 5.5 * kw * K + 2.6;
          const g = ctx.createLinearGradient(0, baseY, 0, baseY - hgt);
          g.addColorStop(0, '#5fc9fb'); g.addColorStop(0.5, '#b8efff'); g.addColorStop(1, '#ffffff');
          ctx.fillStyle = g; ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(bx - hw, baseY); ctx.lineTo(bx - hw * 0.34, baseY - hgt * 0.72); ctx.lineTo(bx, baseY - hgt); ctx.lineTo(bx + hw * 0.34, baseY - hgt * 0.72); ctx.lineTo(bx + hw, baseY); ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
        ctx.restore();
        break;
      }
      case 'fireball': {
        // 토리: 황금·주황 불꽃 혜성 구체 + 불씨 꼬리
        const x = ef.x0 + (ef.x1 - ef.x0) * p, y = ef.y0 + (ef.y1 - ef.y0) * p;
        const ang = Math.atan2(ef.y1 - ef.y0, ef.x1 - ef.x0);
        const rad = 15 * K * (1 + 0.1 * Math.sin(p * 26));
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang + Math.PI); ctx.globalCompositeOperation = 'lighter';
        const tl = 96 * K;
        const tg = ctx.createLinearGradient(0, 0, tl, 0);
        tg.addColorStop(0, 'rgba(255,240,190,.96)'); tg.addColorStop(0.3, 'rgba(255,160,60,.8)'); tg.addColorStop(0.65, 'rgba(255,90,40,.45)'); tg.addColorStop(1, 'rgba(255,60,20,0)');
        ctx.fillStyle = tg;
        ctx.beginPath(); ctx.moveTo(0, -rad * 0.95); ctx.quadraticCurveTo(tl * 0.55, -rad * 0.6, tl, 0); ctx.quadraticCurveTo(tl * 0.55, rad * 0.6, 0, rad * 0.95); ctx.closePath(); ctx.fill();
        for (let j = 0; j < 7; j++) {
          const d = tl * (0.2 + j * 0.13), wob = Math.sin(p * 30 + j * 1.9) * 7 * K;
          ctx.globalAlpha = 0.9 - j * 0.1;
          ctx.fillStyle = j % 3 === 0 ? '#fff3c0' : (j % 3 === 1 ? '#ffb347' : '#ff6a2a');
          ctx.beginPath(); ctx.arc(d, wob, (3.6 - j * 0.35) * K, 0, 6.283); ctx.fill();
        }
        ctx.restore();
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        glowDisc(ctx, x, y, rad * 2.8, 'rgba(255,230,150,.9)', 'rgba(255,90,20,0)');
        glowDisc(ctx, x, y, rad * 1.1, '#fffbe8', 'rgba(255,170,60,.7)');
        ctx.fillStyle = '#fff6d0'; starPath(ctx, x, y, 4, rad * 1.5, rad * 0.4, p * 12); ctx.fill();
        ctx.strokeStyle = 'rgba(255,190,90,.9)'; ctx.lineWidth = 3 * K; ctx.beginPath(); ctx.arc(x, y, rad * 1.5, p * 6, p * 6 + 4.2); ctx.stroke();
        ctx.restore();
        break;
      }
      case 'quake': {
        // 토리: 용암 균열 + 연꽃 모양 화염 고리 폭발
        const R = (ef.r || 70) * K;
        ctx.save(); ctx.translate(ef.x, ef.y + 6); ctx.globalCompositeOperation = 'lighter';
        glowDisc(ctx, 0, 0, R * (1.2 + 0.5 * eo), `rgba(255,150,60,${0.45 * q})`, 'rgba(255,60,20,0)');
        // 용암 균열 — 땅을 타고 퍼지는 불똥 선
        ctx.globalAlpha = Math.min(1, q * 1.5); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const spikes = 9;
        for (let k = 0; k < spikes; k++) {
          const a = k * 6.283 / spikes + 0.3;
          const len = R * (0.5 + 0.7 * eo) * (0.7 + (k % 3) * 0.16);
          ctx.strokeStyle = 'rgba(255,90,30,.95)'; ctx.lineWidth = 7 * q + 2.2; ctx.shadowColor = '#ff6a2a'; ctx.shadowBlur = 14;
          ctx.beginPath(); ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * len * 0.45 + Math.sin(k) * 5, Math.sin(a) * len * 0.3 + Math.cos(k) * 3);
          ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len * 0.55);
          ctx.stroke();
          ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 2.6 * q + 0.8; ctx.shadowBlur = 6; ctx.stroke();
        }
        // 연꽃 모양 불꽃 고리 (꽃잎 8장)
        ctx.scale(1, 0.72);
        for (let k = 0; k < 8; k++) {
          const a = k * Math.PI / 4 + p * 0.6;
          ctx.save(); ctx.rotate(a);
          const pr = R * (0.42 + 0.5 * eo), ph = R * 0.34;
          const g = ctx.createLinearGradient(pr, 0, pr + ph, 0);
          g.addColorStop(0, 'rgba(255,240,180,.95)'); g.addColorStop(0.5, 'rgba(255,150,50,.85)'); g.addColorStop(1, 'rgba(255,70,30,0)');
          ctx.fillStyle = g; ctx.globalAlpha = Math.min(1, q * 1.4);
          ctx.beginPath(); ctx.moveTo(pr, 0); ctx.quadraticCurveTo(pr + ph * 0.4, -ph * 0.62, pr + ph, 0); ctx.quadraticCurveTo(pr + ph * 0.4, ph * 0.62, pr, 0); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        ctx.restore();
        ctx.save(); ctx.translate(ef.x, ef.y + 2); ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.7 * Math.pow(q, 1.4); ctx.fillStyle = '#fff0c0'; ctx.shadowColor = '#ffb347'; ctx.shadowBlur = 16;
        starPath(ctx, 0, 0, 4, R * (0.24 + 0.28 * eo), R * 0.07, p * 3); ctx.fill();
        ctx.restore();
        break;
      }
      case 'spear': {
        // 삐요: 하늘빛 뇌창 관통 — 투명 하늘빛 빛의 창날 + 지그재그 전기 실선
        const x = ef.x, y = ef.y0 + (ef.y1 - ef.y0) * p; // y0(성벽) → y1(위쪽)
        const len = 86 * K;
        ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = 'lighter';
        // 지그재그 전기 실선 오라
        for (let wv = 0; wv < 3; wv++) {
          ctx.strokeStyle = wv === 0 ? '#eaffff' : (wv === 1 ? '#8fe6ff' : '#ffe14d');
          ctx.lineWidth = (wv === 0 ? 2.4 : 4.6) * K; ctx.shadowColor = wv === 1 ? '#7fdcff' : '#ffe066'; ctx.shadowBlur = 12;
          ctx.globalAlpha = 0.85 - wv * 0.18; ctx.beginPath();
          for (let j = 0; j <= 7; j++) {
            const ty = len * 0.7 - j * len * 0.2 + Math.sin(p * 40 + wv) * 8;
            const tx = (j % 2 ? 1 : -1) * (9 + wv * 5) * K * Math.sin(j * 1.7 + wv);
            if (j === 0) ctx.moveTo(tx, ty); else ctx.lineTo(tx, ty);
          }
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
        // 하늘빛 빛의 창날 (위로 뻗은 긴 마름모)
        glowDisc(ctx, 0, 0, 34 * K, 'rgba(200,245,255,.85)', 'rgba(80,180,255,0)');
        const g = ctx.createLinearGradient(0, -len * 0.62, 0, len * 0.4);
        g.addColorStop(0, 'rgba(235,252,255,1)'); g.addColorStop(0.5, 'rgba(150,230,255,.9)'); g.addColorStop(1, 'rgba(90,170,255,.15)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(0, -len * 0.62); ctx.lineTo(11 * K, -len * 0.1); ctx.lineTo(0, len * 0.38); ctx.lineTo(-11 * K, -len * 0.1); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.moveTo(0, -len * 0.5); ctx.lineTo(3.4 * K, -len * 0.08); ctx.lineTo(0, len * 0.3); ctx.lineTo(-3.4 * K, -len * 0.08); ctx.closePath(); ctx.fill();
        // 별 스파크
        for (let j = 0; j < 4; j++) {
          ctx.fillStyle = j % 2 ? '#fff6b0' : '#dffaff';
          starPath(ctx, Math.sin(p * 30 + j * 2) * 14 * K, -len * 0.2 - j * 14 * K, 4, 6 * K, 1.6 * K, p * 10 + j); ctx.fill();
        }
        ctx.restore();
        break;
      }
      case 'zapchain': {
        // 삐요: 지그재그 낙뢰 체인 (노랑/하늘) — pts 폴리라인
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.globalAlpha = 1 - p * p;
        for (const pass of [[10, 'rgba(255,225,90,.55)'], [5, '#ffef8a'], [2.2, '#ffffff']]) {
          ctx.strokeStyle = pass[1]; ctx.lineWidth = pass[0] * (1 - p * 0.5); ctx.shadowColor = '#ffe14d'; ctx.shadowBlur = pass[0] > 4 ? 16 : 6;
          ctx.beginPath();
          ef.pts.forEach((pt, i) => { if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y); });
          ctx.stroke();
        }
        const lastPt = ef.pts[ef.pts.length - 1];
        glowDisc(ctx, lastPt.x, lastPt.y, 22 * K, 'rgba(255,250,200,.9)', 'rgba(255,200,60,0)');
        ctx.fillStyle = '#fffbe6'; starPath(ctx, lastPt.x, lastPt.y, 4, 12 * K, 3 * K, p * 8); ctx.fill();
        ctx.restore();
        break;
      }
      case 'crescent': {
        // 나비: 은보라 초승달 수리검 + 달빛 잔상 리본
        const x = ef.x0 + (ef.x1 - ef.x0) * p, y = ef.y0 + (ef.y1 - ef.y0) * p;
        const ang = Math.atan2(ef.y1 - ef.y0, ef.x1 - ef.x0);
        const rr = 16 * K;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        // 달빛 잔상 리본
        ctx.strokeStyle = 'rgba(200,165,255,.65)'; ctx.lineWidth = 7 * K; ctx.shadowColor = '#b58cff'; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.moveTo(x, y);
        for (let j = 1; j <= 6; j++) {
          const tt = j / 6, bx = x - Math.cos(ang) * 62 * K * tt, by = y - Math.sin(ang) * 62 * K * tt;
          ctx.lineTo(bx + Math.cos(ang + 1.57) * Math.sin(tt * 6 + p * 10) * 9 * K * tt, by + Math.sin(ang + 1.57) * Math.sin(tt * 6 + p * 10) * 9 * K * tt);
        }
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,220,255,.8)'; ctx.lineWidth = 2.2 * K; ctx.shadowBlur = 0; ctx.stroke();
        ctx.restore();
        ctx.save(); ctx.translate(x, y); ctx.rotate(p * 12); ctx.globalCompositeOperation = 'lighter';
        glowDisc(ctx, 0, 0, rr * 2.4, 'rgba(230,205,255,.85)', 'rgba(140,100,255,0)');
        // 초승달 (큰 원 - 비켜난 원)
        ctx.fillStyle = '#efe2ff'; ctx.shadowColor = '#b58cff'; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(0, 0, rr, 0.55, 5.73); ctx.arc(5 * K, 0, rr * 0.78, 5.2, 1.08, true); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#b58cff'; ctx.beginPath(); ctx.arc(0, 0, rr * 0.5, 1.0, 5.28); ctx.arc(2.4 * K, 0, rr * 0.4, 4.8, 1.48, true); ctx.closePath(); ctx.fill();
        ctx.restore();
        break;
      }
      case 'xcross': {
        // 나비: 초승달 X자 쌍참격 + 그림자 잔상
        const R = (ef.r || 46) * K * (0.55 + 0.55 * eo);
        ctx.save(); ctx.translate(ef.x, ef.y); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        const rot = p * 0.9;
        for (let pass = 0; pass < 2; pass++) {
          const off = pass === 0 ? 0 : 7 * K;
          const cols = pass === 0 ? ['rgba(70,30,130,.55)', 'rgba(90,40,150,.45)'] : ['rgba(215,170,255,.95)', '#ffffff'];
          ctx.globalAlpha = pass === 0 ? 0.7 * q : q;
          for (let k = 0; k < 2; k++) {
            ctx.save(); ctx.rotate(rot + k * Math.PI / 2 + (pass ? 0 : 0.06));
            ctx.strokeStyle = cols[0]; ctx.lineWidth = (pass ? 15 : 12) * (0.4 + 0.6 * q) * K; ctx.shadowColor = '#b58cff'; ctx.shadowBlur = pass ? 16 : 0;
            ctx.beginPath(); ctx.arc(R * 0.25 + off, 0, R, 0.82, 2.32); ctx.stroke();
            ctx.strokeStyle = cols[1]; ctx.lineWidth = 3.4 * q * K + 1; ctx.shadowBlur = 0;
            ctx.beginPath(); ctx.arc(R * 0.25 + off, 0, R * 0.96, 0.9, 2.24); ctx.stroke();
            ctx.restore();
          }
        }
        ctx.globalAlpha = Math.pow(q, 1.5); ctx.fillStyle = '#fff6ff'; ctx.shadowColor = '#c9a8ff'; ctx.shadowBlur = 14;
        starPath(ctx, 0, 0, 4, R * 0.6, R * 0.14, rot * 3); ctx.fill();
        ctx.restore();
        break;
      }
      case 'flask': {
        // 콩이: 민트빛 유리 포션병 + 무지개 거품 꼬리
        const x = ef.x0 + (ef.x1 - ef.x0) * p;
        const y = ef.y0 + (ef.y1 - ef.y0) * p - Math.sin(p * Math.PI) * 34 * K;
        const ang = Math.atan2(ef.y1 - ef.y0, ef.x1 - ef.x0) + Math.PI * 2 * p;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let j = 0; j < 7; j++) {
          const tt = j / 7, bx = ef.x0 + (x - ef.x0) * (1 - tt) + Math.sin(j * 2.1 + p * 12) * 10 * K * tt, by = ef.y0 + (y - ef.y0) * (1 - tt) - Math.sin((1 - tt) * Math.PI) * 20 * K + Math.cos(j * 1.7) * 6 * K * tt;
          const col = RAINBOW[j % RAINBOW.length];
          ctx.globalAlpha = 0.8 * (1 - tt * 0.35);
          ctx.fillStyle = col; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(bx, by, (7 - j * 0.55) * K, 0, 6.283); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(p * 9) * 0.5);
        const rr = 13 * K;
        glowDisc(ctx, 0, 0, rr * 2.6, 'rgba(190,255,210,.8)', 'rgba(90,230,150,0)');
        ctx.fillStyle = 'rgba(160,250,200,.92)'; ctx.strokeStyle = '#eafff4'; ctx.lineWidth = 2.2 * K; ctx.shadowColor = '#8be36b'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.moveTo(-4 * K, -rr); ctx.lineTo(4 * K, -rr); ctx.lineTo(4 * K, -rr * 0.5); ctx.quadraticCurveTo(rr, -rr * 0.1, rr * 0.72, rr * 0.6); ctx.quadraticCurveTo(0, rr * 1.1, -rr * 0.72, rr * 0.6); ctx.quadraticCurveTo(-rr, -rr * 0.1, -4 * K, -rr * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(-rr * 0.3, rr * 0.2, rr * 0.22, rr * 0.46, 0.4, 0, 6.283); ctx.fill();
        for (let j = 0; j < 3; j++) { ctx.fillStyle = j % 2 ? '#fff6b0' : '#c9a8ff'; ctx.beginPath(); ctx.arc((j - 1) * rr * 0.34, rr * (0.1 + (j % 2) * 0.25), rr * 0.14, 0, 6.283); ctx.fill(); }
        ctx.restore();
        break;
      }
      case 'poison': {
        // 콩이: 보글보글 독안개 꽃 폭발 (연두/보라 거품)
        const R = (ef.r || 60) * K;
        ctx.save(); ctx.translate(ef.x, ef.y + 4); ctx.globalCompositeOperation = 'lighter';
        glowDisc(ctx, 0, 0, R * (1.0 + 0.4 * eo), `rgba(170,255,150,${0.35 * q})`, 'rgba(120,80,255,0)');
        ctx.scale(1, 0.7);
        for (let k = 0; k < 7; k++) {
          const a = k * 6.283 / 7 + p * 0.5, pr = R * (0.3 + 0.55 * eo), pw = R * 0.34;
          ctx.save(); ctx.rotate(a);
          const g = ctx.createRadialGradient(pr, 0, 1, pr, 0, pw * 1.2);
          g.addColorStop(0, 'rgba(225,255,200,.9)'); g.addColorStop(0.5, k % 2 ? 'rgba(130,240,140,.7)' : 'rgba(180,140,255,.65)'); g.addColorStop(1, 'rgba(90,60,200,0)');
          ctx.fillStyle = g; ctx.globalAlpha = Math.min(1, q * 1.5);
          ctx.beginPath(); ctx.arc(pr, 0, pw, 0, 6.283); ctx.fill();
          ctx.restore();
        }
        ctx.restore();
        ctx.save(); ctx.translate(ef.x, ef.y); ctx.globalCompositeOperation = 'lighter';
        for (let j = 0; j < 9; j++) {
          const a = j * 2.4 + ef.x * 0.01, rise = (p * 1.5 - j * 0.09) * R;
          const bx = Math.cos(a) * R * 0.55 * (0.4 + p), by = -rise - 6 + Math.sin(a) * 4;
          if (by < -R * 1.2) continue;
          ctx.globalAlpha = Math.max(0, q * 1.2);
          ctx.fillStyle = j % 3 === 0 ? '#d9c2ff' : (j % 3 === 1 ? '#c8ffb8' : '#fff6b0');
          ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(bx, by, (5.5 - (j % 3)) * K * (0.6 + p * 0.5), 0, 6.283); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
        break;
      }
      case 'shieldwave': {
        // 곰돌: 황금 방패 문양 파동 + 따뜻한 빛방울 잔상
        const R = (ef.r || 96) * K;
        ctx.save(); ctx.translate(ef.x, ef.y); ctx.globalCompositeOperation = 'lighter';
        const rr = R * (0.3 + 0.95 * eo);
        glowDisc(ctx, 0, 0, rr * 1.1, `rgba(255,220,130,${0.32 * q})`, 'rgba(255,160,40,0)');
        ctx.globalAlpha = Math.min(1, q * 1.5);
        ctx.strokeStyle = '#ffe39a'; ctx.lineWidth = 9 * q + 2; ctx.shadowColor = '#ffc44d'; ctx.shadowBlur = 16;
        ctx.beginPath(); ctx.ellipse(0, 0, rr, rr * 0.82, 0, 0, 6.283); ctx.stroke();
        ctx.strokeStyle = '#fffbe6'; ctx.lineWidth = 2.6 * q + 0.8; ctx.shadowBlur = 0;
        ctx.beginPath(); ctx.ellipse(0, 0, rr * 0.94, rr * 0.77, 0, 0, 6.283); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,200,90,.7)'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(0, 0, rr * 0.74, rr * 0.6, 0, 0, 6.283); ctx.stroke();
        // 방패 문양 (작아지며 사라지는 황금 성문)
        ctx.globalAlpha = Math.pow(q, 1.3);
        ctx.fillStyle = 'rgba(255,238,170,.85)'; ctx.shadowColor = '#ffc44d'; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.moveTo(0, -rr * 0.4); ctx.lineTo(rr * 0.3, -rr * 0.28); ctx.lineTo(rr * 0.3, rr * 0.06); ctx.quadraticCurveTo(0, rr * 0.44, -rr * 0.3, rr * 0.06); ctx.lineTo(-rr * 0.3, -rr * 0.28); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fffbe6'; starPath(ctx, 0, -rr * 0.04, 4, rr * 0.17, rr * 0.05, 0); ctx.fill();
        // 따뜻한 빛방울
        for (let j = 0; j < 8; j++) {
          const a = j * 0.785 + 0.4, dr = rr * (0.9 + 0.12 * Math.sin(j * 2 + p * 6));
          ctx.globalAlpha = 0.85 * q; ctx.fillStyle = j % 2 ? '#fff6d0' : '#ffd77a';
          ctx.beginPath(); ctx.arc(Math.cos(a) * dr, Math.sin(a) * dr * 0.8, (4 - j * 0.2) * K, 0, 6.283); ctx.fill();
        }
        ctx.restore();
        break;
      }
      case 'notes': {
        // 멜로: 파스텔 무지개 음표(♪♫)와 하트 파동 리본
        const R = (ef.r || 74) * K;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const cx = ef.x, cy = ef.y;
        const rr = R * (0.35 + 0.65 * eo);
        // 하트 파동 리본
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(p * 1.2);
        for (let k = 0; k < 5; k++) {
          const g = ctx.createLinearGradient(-rr, 0, rr, 0);
          g.addColorStop(0, RAINBOW[k % 5]); g.addColorStop(1, RAINBOW[(k + 2) % 5]);
          ctx.strokeStyle = g; ctx.globalAlpha = 0.75 * q; ctx.lineWidth = 5 * q + 1.4; ctx.lineCap = 'round'; ctx.shadowColor = RAINBOW[k % 5]; ctx.shadowBlur = 12;
          ctx.beginPath(); ctx.arc(0, 0, rr * (0.85 - k * 0.08), k * 1.26, k * 1.26 + 0.95); ctx.stroke();
        }
        ctx.restore();
        for (let k = 0; k < 5; k++) {
          const a = k * 1.26 + 0.5, dr = rr * (0.78 + 0.14 * Math.sin(p * 9 + k));
          const nx = cx + Math.cos(a) * dr, ny = cy + Math.sin(a) * dr * 0.85;
          const col = RAINBOW[k % 5];
          glowDisc(ctx, nx, ny, 16 * K, 'rgba(255,255,255,.55)', 'rgba(255,255,255,0)');
          fxNote(ctx, nx, ny, 10 * K, Math.sin(p * 6 + k) * 0.35, col, k % 2 ? 2 : 1, Math.min(1, q * 1.6));
          if (k % 2 === 0) { ctx.globalAlpha = 0.8 * q; ctx.fillStyle = '#ffd0e8'; fxHeart(ctx, cx + Math.cos(a + 0.6) * dr * 0.55, cy + Math.sin(a + 0.6) * dr * 0.5, 7 * K, 0); ctx.fill(); }
        }
        ctx.restore();
        break;
      }
      case 'hastering': {
        const R = (ef.r || 46) * K;
        ctx.save(); ctx.translate(ef.x, ef.y); ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.sin(p * Math.PI) * 0.95;
        for (let k = 0; k < 5; k++) {
          ctx.strokeStyle = RAINBOW[k]; ctx.lineWidth = 4 * K; ctx.shadowColor = RAINBOW[k]; ctx.shadowBlur = 10;
          ctx.beginPath(); ctx.ellipse(0, 0, R * (1 + 0.25 * p), R * (0.55 + 0.12 * p), 0, k * 1.256, k * 1.256 + 0.9); ctx.stroke();
        }
        for (let k = 0; k < 4; k++) {
          fxNote(ctx, Math.cos(k * 1.57 + p * 3) * R * 0.8, -10 - p * 30 * K - k * 8 * K, 8 * K, 0, RAINBOW[(k + 1) % 5], k % 2 ? 2 : 1, Math.min(1, q * 1.6));
        }
        ctx.restore();
        break;
      }
      case 'sakuflash': {
        // 츠바키: 분홍 일섬(가로 베기 섬광)
        const R = (ef.r || 90) * K;
        ctx.save(); ctx.translate(ef.x, ef.y); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        glowDisc(ctx, 0, 0, R * 1.1, `rgba(255,190,220,${0.34 * q})`, 'rgba(255,80,150,0)');
        const wdt = R * 1.5 * (0.4 + 0.6 * eo);
        const thick = 20 * q * K + 5;
        const g = ctx.createLinearGradient(-wdt, 0, wdt, 0);
        g.addColorStop(0, 'rgba(255,140,190,0)'); g.addColorStop(0.3, 'rgba(255,160,205,.85)'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(0.7, 'rgba(255,160,205,.85)'); g.addColorStop(1, 'rgba(255,140,190,0)');
        ctx.fillStyle = g; ctx.shadowColor = '#ff7fb5'; ctx.shadowBlur = 16;
        ctx.globalAlpha = Math.min(1, q * 1.5);
        ctx.beginPath(); ctx.moveTo(-wdt, 0); ctx.quadraticCurveTo(0, -thick * 1.3, wdt, 0); ctx.quadraticCurveTo(0, thick * 1.3, -wdt, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#fff2f8'; ctx.lineWidth = 2.6 * K; ctx.shadowBlur = 0;
        ctx.beginPath(); ctx.moveTo(-wdt * 0.82, -1); ctx.quadraticCurveTo(0, -thick * 0.5, wdt * 0.82, -1); ctx.stroke();
        // 일섬 시작점의 별 섬광
        ctx.globalAlpha = Math.pow(q, 1.4); ctx.fillStyle = '#ffffff'; starPath(ctx, -wdt * 0.8, 0, 4, 20 * K * (0.4 + 0.6 * eo), 4 * K, p * 5); ctx.fill();
        starPath(ctx, wdt * 0.8, 0, 4, 16 * K * (0.4 + 0.6 * eo), 3.4 * K, -p * 5); ctx.fill();
        ctx.restore();
        break;
      }
      case 'petals': {
        const R = (ef.r || 88) * K;
        ctx.save(); ctx.translate(ef.x, ef.y);
        for (let j = 0; j < 16; j++) {
          const base = j * 0.9, sp = 0.55 + (j % 4) * 0.16, rad = R * (0.2 + sp * eo);
          const a = base + p * (2 + (j % 3)) * 0.6;
          const px = Math.cos(a) * rad, py = Math.sin(a) * rad * 0.8 - p * 26 * K + Math.sin(p * 8 + j) * 6 * K;
          fxPetal(ctx, px, py, (7.5 - (j % 3)) * K, a * 2 + p * 6 + j, j % 3 === 0 ? '#ffd0e4' : (j % 3 === 1 ? '#ff9ec4' : '#fff0f6'), Math.min(1, q * 1.7));
        }
        ctx.restore();
        break;
      }
      case 'missile': {
        // 코코: 둥근 별빛 미사일 + 솜사탕 연기 꼬리
        const x = ef.x0 + (ef.x1 - ef.x0) * p, y = ef.y0 + (ef.y1 - ef.y0) * p - Math.sin(p * Math.PI) * 16 * K;
        const ang = Math.atan2(ef.y1 - ef.y0, ef.x1 - ef.x0);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let j = 0; j < 7; j++) {
          const tt = (j + 1) / 8, sx = x - Math.cos(ang) * 54 * K * tt + Math.sin(j * 2.3 + p * 10) * 7 * K * tt, sy = y - Math.sin(ang) * 54 * K * tt + Math.cos(j * 1.9) * 6 * K * tt;
          ctx.globalAlpha = 0.62 * q + 0.2; ctx.fillStyle = j % 3 === 0 ? '#ffd6f2' : (j % 3 === 1 ? '#d9f6ff' : '#ffffff');
          ctx.beginPath(); ctx.arc(sx, sy, (8 - j * 0.8) * K, 0, 6.283); ctx.fill();
        }
        ctx.restore();
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang + Math.PI / 2);
        const rr = 11 * K;
        glowDisc(ctx, 0, 0, rr * 2.6, 'rgba(190,245,255,.85)', 'rgba(90,200,255,0)');
        ctx.fillStyle = '#e9fbff'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2 * K; ctx.shadowColor = '#66e0e6'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(0, 0, rr, 0, 6.283); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#66e0e6'; ctx.beginPath(); ctx.moveTo(-rr * 0.4, -rr * 0.9); ctx.lineTo(0, -rr * 1.6); ctx.lineTo(rr * 0.4, -rr * 0.9); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffd166'; starPath(ctx, 0, 0, 4, rr * 0.62, rr * 0.2, p * 10); ctx.fill();
        ctx.restore();
        break;
      }
      case 'mboom': {
        const r = (ef.r || 40) * K * (0.35 + 1.0 * eo);
        ctx.save(); ctx.translate(ef.x, ef.y); ctx.globalCompositeOperation = 'lighter';
        glowDisc(ctx, 0, 0, r * 1.1, `rgba(215,246,255,${0.72 * Math.pow(q, 1.3)})`, 'rgba(80,190,255,0)');
        ctx.globalAlpha = Math.min(1, q * 1.7);
        ctx.fillStyle = 'rgba(130,225,255,.9)'; starPath(ctx, 0, 0, 9, r * 1.4, r * 0.56, p * 1.2); ctx.fill();
        ctx.fillStyle = 'rgba(255,170,225,.85)'; starPath(ctx, 0, 0, 8, r * 1.1, r * 0.45, -p * 1.4); ctx.fill();
        ctx.globalAlpha = Math.pow(q, 1.5); ctx.fillStyle = '#ffffff'; starPath(ctx, 0, 0, 4, r * 0.85, r * 0.2, p * 2.6); ctx.fill();
        ctx.globalAlpha = Math.min(1, q * 1.2); ctx.strokeStyle = 'rgba(200,245,255,.95)'; ctx.lineWidth = 4 * q + 1; ctx.beginPath(); ctx.arc(0, 0, r * 1.25, 0, 6.283); ctx.stroke();
        ctx.restore();
        break;
      }
      case 'beam': {
        // 코코: 시안색 에너지 빔 (아래→위 관통)
        const wdt = 30 * K * (p < 0.2 ? p / 0.2 : Math.max(0.08, 1 - (p - 0.2) / 0.8 * 0.7));
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createLinearGradient(ef.x - wdt, 0, ef.x + wdt, 0);
        g.addColorStop(0, 'rgba(80,220,255,0)'); g.addColorStop(0.3, 'rgba(110,230,255,.6)'); g.addColorStop(0.5, `rgba(240,253,255,${0.98 * (1 - p * 0.5)})`); g.addColorStop(0.7, 'rgba(110,230,255,.6)'); g.addColorStop(1, 'rgba(80,220,255,0)');
        ctx.fillStyle = g; ctx.fillRect(ef.x - wdt, 0, wdt * 2, ef.y + 6);
        ctx.fillStyle = `rgba(255,255,255,${0.92 * q})`; ctx.fillRect(ef.x - wdt * 0.16, 0, wdt * 0.32, ef.y + 6);
        for (let j = 0; j < 4; j++) {
          const y = ef.y - j * 40 * K - p * 30;
          if (y < 0) continue;
          ctx.strokeStyle = 'rgba(180,245,255,.8)'; ctx.lineWidth = 2.4 * K; ctx.beginPath(); ctx.ellipse(ef.x, y, wdt * 0.8, 7 * K, 0, 0, 6.283); ctx.stroke();
        }
        glowDisc(ctx, ef.x, ef.y, wdt * 1.5, 'rgba(200,248,255,.9)', 'rgba(80,200,255,0)');
        ctx.restore();
        break;
      }
      case 'mtele': {
        // 몬스터/보스 스킬 예고 — 붉은 마법진 (0.8~1.2초)
        const R = (ef.r || 40) * K * (0.8 + 0.2 * Math.sin(p * 18));
        ctx.save(); ctx.translate(ef.x, ef.y); ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.55 + 0.4 * Math.sin(p * 16);
        ctx.strokeStyle = '#ff5a7a'; ctx.lineWidth = 3 * K; ctx.shadowColor = '#ff2d55'; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.5, 0, 0, 6.283); ctx.stroke();
        ctx.strokeStyle = '#ffb0c0'; ctx.lineWidth = 1.8 * K;
        ctx.beginPath(); ctx.ellipse(0, 0, R * 0.72, R * 0.36, 0, 0, 6.283); ctx.stroke();
        ctx.rotate(p * 3);
        for (let k = 0; k < 3; k++) {
          ctx.rotate(2.094);
          ctx.beginPath(); ctx.moveTo(R * 0.8, 0); ctx.lineTo(R * 0.5, R * 0.18); ctx.lineTo(R * 0.5, -R * 0.18); ctx.closePath(); ctx.fillStyle = 'rgba(255,90,120,.55)'; ctx.fill();
        }
        ctx.restore();
        break;
      }
      case 'mburst': {
        const r = (ef.r || 60) * K * (0.35 + 0.95 * eo);
        ctx.save(); ctx.translate(ef.x, ef.y); ctx.globalCompositeOperation = 'lighter';
        glowDisc(ctx, 0, 0, r * 1.1, `rgba(255,180,150,${0.85 * Math.pow(q, 1.2)})`, 'rgba(255,60,60,0)');
        ctx.globalAlpha = Math.min(1, q * 1.6);
        ctx.fillStyle = 'rgba(255,110,90,.88)'; starPath(ctx, 0, 0, 10, r * 1.35, r * 0.5, p); ctx.fill();
        ctx.fillStyle = 'rgba(255,200,120,.9)'; starPath(ctx, 0, 0, 8, r * 0.95, r * 0.38, -p * 1.3); ctx.fill();
        ctx.strokeStyle = 'rgba(255,150,130,.9)'; ctx.lineWidth = 4 * q + 1; ctx.beginPath(); ctx.arc(0, 0, r * 1.2, 0, 6.283); ctx.stroke();
        ctx.restore();
        break;
      }
      default: break;
    }
  }

  let fxCanvas = null, fxCtx = null;
  function fxLayerCtx() {
    const w = Math.max(1, Math.round(CW * DPR)), h = Math.max(1, Math.round(CH * DPR));
    if (!fxCanvas) { fxCanvas = document.createElement('canvas'); fxCtx = fxCanvas.getContext('2d'); }
    if (fxCanvas.width !== w || fxCanvas.height !== h) { fxCanvas.width = w; fxCanvas.height = h; }
    return fxCtx;
  }
  function drawEffect(ctx, ef, t) {
    const p = clamp(ef.t / ef.dur, 0, 1);
    const K = fxK();
    if (window.SBProj && window.SBProj.fx(ctx, ef, t, K, wallTopY())) return;
    if (SKILL_FX[ef.type]) { fxSkill(ctx, ef, t, K, wallTopY()); return; }
    if (ef.type === 'hit') {
      const r = (ef.r || 13) * K * (0.5 + 0.85 * easeOut(p));
      ctx.save(); ctx.translate(ef.x, ef.y); ctx.globalAlpha = (1 - p) * 0.85;
      ctx.fillStyle = '#fff6dc';
      starPath(ctx, 0, 0, 4, r, r * 0.22, p * 1.3); ctx.fill();
      ctx.strokeStyle = ef.col || '#ffe9a8'; ctx.lineWidth = 2.6 * (1 - p) + 0.8;
      ctx.beginPath(); ctx.arc(0, 0, r * 1.15, 0, 6.283); ctx.stroke();
      ctx.restore();
    } else if (ef.type === 'cast') {
      const r = 30 * K * (0.5 + 0.7 * easeOut(p));
      ctx.save(); ctx.globalAlpha = (1 - p) * 0.95;
      const g = ctx.createRadialGradient(ef.x, ef.y - 10, 1, ef.x, ef.y - 10, r);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, ef.col || '#ffe9a8'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(ef.x, ef.y - 8, r, r * 0.85, 0, 0, 6.283); ctx.fill();
      ctx.strokeStyle = ef.col || '#ffe9a8'; ctx.lineWidth = 3.5 * (1 - p) + 1;
      ctx.beginPath(); ctx.ellipse(ef.x, ef.y - 4, r * 1.0, r * 0.42, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
      ctx.restore();
    } else if (ef.type === 'spawn') {
      const r = (ef.r || 30) * K;
      ctx.save(); ctx.translate(ef.x, ef.y - r * 0.55);
      ctx.globalAlpha = (1 - p) * 0.95;
      ctx.strokeStyle = '#c9a8ff'; ctx.lineWidth = 4 * (1 - p) + 1.2; ctx.shadowColor = '#a97cff'; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.ellipse(0, r * 0.55, r * (0.45 + 0.8 * p), r * (0.18 + 0.32 * p), 0, 0, 6.283); ctx.stroke();
      ctx.globalAlpha = (1 - p) * 0.42;
      const g = ctx.createLinearGradient(0, -r * 1.5, 0, r * 0.6);
      g.addColorStop(0, 'rgba(200,160,255,0)'); g.addColorStop(1, 'rgba(225,195,255,.95)');
      ctx.fillStyle = g; ctx.fillRect(-r * 0.5, -r * 1.5, r, r * 2.1);
      ctx.restore();
    } else if (ef.type === 'angelBeam') {
      // 🕊️ 수호천사 황금 치유 빛줄기 + 하트·십자가·깃털
      const q = 1 - p, x = ef.x, y = ef.y, eo = 1 - (1 - p) * (1 - p);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(0, y - 200, 0, y + 14);
      g.addColorStop(0, 'rgba(255,246,200,0)'); g.addColorStop(0.45, `rgba(255,236,150,${0.26 * q})`); g.addColorStop(1, `rgba(255,250,220,${0.55 * q})`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 26 * K * (0.4 + 0.6 * p), y - 210); ctx.lineTo(x + 26 * K * (0.4 + 0.6 * p), y - 210); ctx.lineTo(x + 50 * K * (0.5 + 0.5 * p), y + 12); ctx.lineTo(x - 50 * K * (0.5 + 0.5 * p), y + 12); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#fff6c8'; ctx.lineWidth = 2.4; ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.ellipse(x, y + 8, 60 * K * (0.4 + 0.6 * eo), 15 * K * (0.4 + 0.6 * eo), 0, 0, 6.283); ctx.stroke();
      // 십자가 싱글
      ctx.globalAlpha = q; ctx.fillStyle = '#fff6c8';
      for (let k = 0; k < 4; k++) {
        const cx = x + (k - 1.5) * 34 * K + Math.sin(p * 6 + k) * 8, cy = y - 30 - ((p * 90 + k * 34) % 94);
        ctx.fillRect(cx - 2.4, cy - 9, 4.8, 18); ctx.fillRect(cx - 7, cy - 3.5, 14, 4.8);
      }
      ctx.restore();
    } else if (ef.type === 'boom') {
      const R = (ef.r || 70) * K;
      const r = R * (0.3 + 1.0 * easeOut(p));
      const fade = Math.max(0, 1 - p);
      ctx.save();
      // 하얀 열기 코어
      glowDisc(ctx, ef.x, ef.y, r * 0.9, `rgba(255,250,232,${0.95 * Math.pow(fade, 1.3)})`, 'rgba(190,110,255,0)');
      ctx.translate(ef.x, ef.y);
      // 보랏빛 + 금빛 폭발 별섬광 (원형 링 대신 뾰족한 폭발 형태)
      ctx.globalAlpha = Math.min(1, fade * 1.6);
      ctx.fillStyle = 'rgba(198,140,255,.92)';
      starPath(ctx, 0, 0, 10, r * 1.5, r * 0.62, -p * 0.7 + 0.2); ctx.fill();
      ctx.fillStyle = 'rgba(255,205,110,.96)';
      starPath(ctx, 0, 0, 10, r * 1.22, r * 0.5, p * 0.9 + 0.5); ctx.fill();
      ctx.globalAlpha = Math.pow(fade, 1.5);
      ctx.fillStyle = '#ffffff';
      starPath(ctx, 0, 0, 4, r * 0.95, r * 0.2, p * 2.4); ctx.fill();
      // 바깥으로 퍼지는 충격파 한 겹
      ctx.globalAlpha = Math.min(1, fade * 1.3);
      ctx.strokeStyle = 'rgba(255,238,190,.95)'; ctx.lineWidth = 5 * fade + 1;
      ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(0, 0, r * 1.22, 0, 6.283); ctx.stroke();
      ctx.restore();
    } else if (ef.type === 'meteor') {
      if (ef.t < 0) return;
      const R = (ef.r || 70) * K;
      // 착탄 지점 예고 마법진
      ctx.save();
      ctx.globalAlpha = 0.5 + 0.45 * p;
      ctx.strokeStyle = '#d7a8ff'; ctx.lineWidth = 2.8; ctx.shadowColor = '#b47cff'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.ellipse(ef.x, ef.y + 6, R * (0.55 + 0.45 * p), R * (0.2 + 0.16 * p), 0, 0, 6.283); ctx.stroke();
      ctx.globalAlpha = (1 - p) * 0.32;
      ctx.fillStyle = 'rgba(190,130,255,.6)';
      ctx.beginPath(); ctx.ellipse(ef.x, ef.y + 6, R * (0.55 + 0.45 * p), R * (0.2 + 0.16 * p), 0, 0, 6.283); ctx.fill();
      ctx.restore();
      // 낙하하는 보라빛 운석 + 꼬리
      const pe = Math.pow(p, 1.25);
      const x = ef.x + 92 * K * Math.pow(1 - p, 1.4), y = -46 + (ef.y + 46) * pe;
      const ang = Math.atan2(ef.y + 46, -92 * K);
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang + Math.PI);
      const tl = 120 * K;
      const tg = ctx.createLinearGradient(0, 0, tl, 0);
      tg.addColorStop(0, 'rgba(255,245,220,.95)'); tg.addColorStop(0.35, 'rgba(205,150,255,.72)'); tg.addColorStop(1, 'rgba(150,90,255,0)');
      ctx.fillStyle = tg;
      ctx.beginPath(); ctx.moveTo(0, -14 * K); ctx.lineTo(tl, -2); ctx.lineTo(tl, 2); ctx.lineTo(0, 14 * K); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.save();
      glowDisc(ctx, x, y, 36 * K, 'rgba(255,246,220,.95)', 'rgba(160,90,255,0)');
      glowDisc(ctx, x, y, 16 * K, '#ffffff', 'rgba(215,168,255,.55)');
      ctx.fillStyle = '#fff6d8'; starPath(ctx, x, y, 4, 22 * K, 5 * K, p * 9); ctx.fill();
      ctx.restore();
    } else if (ef.type === 'ice') {
      if (ef.t < 0) return;
      const R = (ef.r || 28) * K;
      const grow = Math.min(1, p / 0.42);
      const alpha = p < 0.68 ? 1 : 1 - (p - 0.68) / 0.32;
      const baseY = ef.y + R * 0.6;
      ctx.save(); ctx.globalAlpha = alpha;
      // 서리 장판
      ctx.fillStyle = 'rgba(160,235,255,.26)';
      ctx.beginPath(); ctx.ellipse(ef.x, baseY, R * (0.9 + 0.3 * p), R * 0.42, 0, 0, 6.283); ctx.fill();
      ctx.strokeStyle = 'rgba(210,248,255,.9)'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(ef.x, baseY, R * (0.95 + 0.35 * p), R * 0.44, 0, 0, 6.283); ctx.stroke();
      // 위에서 꽂히는 얼음 빛줄기
      if (p < 0.45) {
        const la = 1 - p / 0.45;
        const g = ctx.createLinearGradient(ef.x, 0, ef.x, baseY);
        g.addColorStop(0, 'rgba(180,240,255,0)'); g.addColorStop(1, `rgba(225,250,255,${0.9 * la})`);
        ctx.fillStyle = g; ctx.fillRect(ef.x - 4.5 * K, 0, 9 * K, baseY);
      }
      // 얼음 송곳 5개
      const spikes = [[-0.44, 0.62, 0.9], [-0.02, 1, 1.15], [0.42, 0.72, 0.95], [-0.22, 0.5, 0.72], [0.22, 0.54, 0.74]];
      ctx.shadowColor = '#7fdcff'; ctx.shadowBlur = 10;
      for (const [ox, kh, kw] of spikes) {
        const bx = ef.x + ox * R, hgt = R * 2.35 * kh * grow, hw = 5.5 * kw * K + 2.6;
        const g = ctx.createLinearGradient(0, baseY, 0, baseY - hgt);
        g.addColorStop(0, '#5fc9fb'); g.addColorStop(0.5, '#b8efff'); g.addColorStop(1, '#ffffff');
        ctx.fillStyle = g; ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(bx - hw, baseY); ctx.lineTo(bx - hw * 0.34, baseY - hgt * 0.72); ctx.lineTo(bx, baseY - hgt); ctx.lineTo(bx + hw * 0.34, baseY - hgt * 0.72); ctx.lineTo(bx + hw, baseY); ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    } else if (ef.type === 'bolt') {
      ctx.save(); ctx.globalAlpha = 1 - p * p; ctx.strokeStyle = '#b8ecff'; ctx.lineWidth = 4.5;
      ctx.shadowColor = '#7fdcff'; ctx.shadowBlur = 16; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.beginPath();
      ef.pts.forEach((pt, i) => { if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y); });
      ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8; ctx.shadowBlur = 0; ctx.stroke();
      ctx.restore();
    } else if (ef.type === 'spark') {
      ctx.save(); ctx.globalAlpha = 1 - p; ctx.strokeStyle = ef.col || '#ffe9a8'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2 + 0.6;
        const r1 = 4 + 11 * p, r2 = 8 + 18 * p;
        ctx.beginPath(); ctx.moveTo(ef.x + Math.cos(a) * r1, ef.y + Math.sin(a) * r1); ctx.lineTo(ef.x + Math.cos(a) * r2, ef.y + Math.sin(a) * r2); ctx.stroke();
      }
      ctx.restore();
    } else if (ef.type === 'ultBeam') {
      if (ef.t < 0) return;
      const yy = Math.min(ef.y, wallTopY() - 4);
      const wdt = 48 * K * (p < 0.2 ? p / 0.2 : Math.max(0.05, 1 - (p - 0.2) / 0.8 * 0.6));
      ctx.save();
      const g = ctx.createLinearGradient(ef.x - wdt, 0, ef.x + wdt, 0);
      g.addColorStop(0, 'rgba(255,200,80,0)'); g.addColorStop(0.3, 'rgba(255,220,120,.6)'); g.addColorStop(0.5, `rgba(255,252,235,${0.98 * (1 - p * 0.5)})`); g.addColorStop(0.7, 'rgba(255,220,120,.6)'); g.addColorStop(1, 'rgba(255,200,80,0)');
      ctx.fillStyle = g; ctx.fillRect(ef.x - wdt, 0, wdt * 2, yy + 8);
      ctx.fillStyle = `rgba(255,255,255,${0.92 * (1 - p)})`; ctx.fillRect(ef.x - wdt * 0.14, 0, wdt * 0.28, yy + 8);
      ctx.translate(ef.x, yy);
      const ir = (ef.size || 40) * K * (0.9 + 1.15 * easeOut(p));
      ctx.globalAlpha = Math.max(0, 1 - p * p);
      ctx.fillStyle = '#fff8dc'; starPath(ctx, 0, 0, 8, ir, ir * 0.34, p * 2.4); ctx.fill();
      ctx.strokeStyle = '#ffe58a'; ctx.lineWidth = 5 * (1 - p) + 1.2; ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.arc(0, 0, ir * 0.95, 0, 6.283); ctx.stroke();
      ctx.restore();
    } else if (ef.type === 'ultRing') {
      ctx.save(); ctx.globalAlpha = Math.max(0, (1 - p) * 0.95);
      const r = 24 + easeOut(p) * Math.max(CW, CH) * 0.95;
      ctx.strokeStyle = '#ffe58a'; ctx.lineWidth = 15 * (1 - p) + 2; ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 22;
      ctx.beginPath(); ctx.arc(ef.x, ef.y, r, 0, 6.283); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 4 * (1 - p) + 0.6;
      ctx.beginPath(); ctx.arc(ef.x, ef.y, r * 0.88, 0, 6.283); ctx.stroke();
      ctx.restore();
    } else if (ef.type === 'ultBurst') {
      const cx = ef.x, cy = ef.y, e = easeOut(p);
      const L = Math.hypot(CW, CH);
      ctx.save();
      // 화면 전체를 채우는 별빛 베일
      const veil = ctx.createRadialGradient(cx, cy, 10, cx, cy, L * 0.8);
      veil.addColorStop(0, `rgba(255,248,215,${0.85 * (1 - p)})`);
      veil.addColorStop(0.45, `rgba(255,212,110,${0.5 * (1 - p)})`);
      veil.addColorStop(1, `rgba(150,90,255,${0.14 * (1 - p)})`);
      ctx.fillStyle = veil; ctx.fillRect(-40, -40, CW + 80, CH + 80);
      // 회전하는 빛줄기
      ctx.translate(cx, cy); ctx.rotate(p * 1.2);
      ctx.fillStyle = `rgba(255,250,225,${0.9 * (1 - p) * (1 - p)})`;
      const out = L * (0.2 + 0.75 * e);
      for (let k = 0; k < 18; k++) {
        const a = k * Math.PI / 9, w = 0.03 + (k % 3) * 0.022;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a - w) * L * 0.05, Math.sin(a - w) * L * 0.05);
        ctx.lineTo(Math.cos(a) * out, Math.sin(a) * out);
        ctx.lineTo(Math.cos(a + w) * L * 0.05, Math.sin(a + w) * L * 0.05);
        ctx.closePath(); ctx.fill();
      }
      ctx.rotate(-p * 1.2);
      // 큰 별 폭발
      ctx.globalAlpha = Math.max(0, Math.pow(1 - p, 1.3));
      ctx.fillStyle = '#fffbe6'; ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 30;
      starPath(ctx, 0, 0, 8, L * 0.36 * (0.35 + 0.65 * e), L * 0.095 * (0.35 + 0.65 * e), p * 1.6); ctx.fill();
      starPath(ctx, 0, 0, 4, L * 0.46 * (0.35 + 0.65 * e), L * 0.055 * (0.35 + 0.65 * e), -p * 2.2); ctx.fill();
      ctx.strokeStyle = '#ffe58a'; ctx.lineWidth = 9 * (1 - p) + 1.5;
      ctx.beginPath(); ctx.arc(0, 0, L * 0.64 * e, 0, 6.283); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 3.5 * (1 - p) + 0.5;
      ctx.beginPath(); ctx.arc(0, 0, L * 0.82 * e, 0, 6.283); ctx.stroke();
      ctx.restore();
    } else if (ef.type === 'arrow') {
      if (ef.t < 0) return;
      const x = ef.x0 + (ef.x1 - ef.x0) * p, y = ef.y0 + (ef.y1 - ef.y0) * p;
      const ang = Math.atan2(ef.y1 - ef.y0, ef.x1 - ef.x0);
      const len = clamp(Math.hypot(ef.x1 - ef.x0, ef.y1 - ef.y0) * 0.4, 44, 100) * K;
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      const tg = ctx.createLinearGradient(-len, 0, 8, 0);
      tg.addColorStop(0, 'rgba(150,255,110,0)'); tg.addColorStop(0.6, 'rgba(170,255,120,.55)'); tg.addColorStop(1, 'rgba(240,255,225,.95)');
      ctx.strokeStyle = tg; ctx.lineCap = 'round'; ctx.lineWidth = 6.5 * K; ctx.shadowColor = '#8dff5a'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(4, 0); ctx.stroke();
      ctx.strokeStyle = '#f6ffe9'; ctx.lineWidth = 2.6 * K; ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.moveTo(-len * 0.55, 0); ctx.lineTo(6, 0); ctx.stroke();
      glowDisc(ctx, 4, 0, 18 * K, 'rgba(225,255,195,.9)', 'rgba(140,255,90,0)');
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(18 * K, 0); ctx.lineTo(2 * K, -7 * K); ctx.lineTo(-3 * K, 0); ctx.lineTo(2 * K, 7 * K); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  function render(t) {
    const ctx = els.ctx;
    if (!ctx || CW < 10 || CH < 10) return;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, CW, CH);
    const sh = G.shake > 0 ? G.shake : 0;
    const shx = sh > 0 ? rnd(-sh, sh) : 0, shy = sh > 0 ? rnd(-sh, sh) : 0;
    ctx.save();
    if (sh > 0) ctx.translate(shx, shy);
    drawBg();
    drawTwinkle(t);
    drawWeather(t, (D.CHAPTERS[G.chapter] || D.CHAPTERS[0]).weather);
    // 등장 포탈·디버프류는 적 뒤에
    for (const ef of G.effects) if (ef.type === 'spawn') drawEffect(ctx, ef, t);
    // enemies sorted by y (further back first)
    const list = G.enemies.slice().sort((a, b) => a.y - b.y);
    for (const e of list) drawEnemy(e, t);
    // projectiles first, then other fx
    for (const ef of G.effects) if (ef.type === 'arrow') drawEffect(ctx, ef, t);
    // 스킬 이펙트는 별도 레이어에 모아 그린 뒤 한 겹으로 합성 — 여러 이펙트가 겹쳐도 화면이 하얗게 타지 않는다
    {
      let sc = 0;
      for (const ef of G.effects) if (SKILL_FX[ef.type]) sc++;
      if (sc > 0) {
        const lc = fxLayerCtx();
        lc.setTransform(DPR, 0, 0, DPR, 0, 0);
        lc.clearRect(0, 0, CW, CH);
        lc.save();
        if (sh > 0) lc.translate(shx, shy);
        for (const ef of G.effects) if (SKILL_FX[ef.type]) fxSkill(lc, ef, t, fxK(), wallTopY());
        lc.restore();
        ctx.save(); ctx.globalAlpha = clamp(1.7 / sc, 0.5, 1); ctx.drawImage(fxCanvas, 0, 0, CW, CH); ctx.restore();
      }
    }
    for (const ef of G.effects) if (ef.type !== 'arrow' && ef.type !== 'spawn' && !SKILL_FX[ef.type]) drawEffect(ctx, ef, t);
    // 고블린 독침·불화살
    for (const sh of G.shots) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const ang = Math.atan2(1, 0);
      glowDisc(ctx, sh.x, sh.y, 14, 'rgba(255,240,230,.9)', sh.col === '#c08bff' ? 'rgba(190,130,255,0)' : 'rgba(255,140,60,0)');
      ctx.strokeStyle = sh.col; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sh.x, sh.y - 16); ctx.lineTo(sh.x, sh.y + 2); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sh.x, sh.y + 2, 3.2, 0, 6.283); ctx.fill();
      ctx.restore();
      void ang;
    }
    // particles
    for (const p of G.parts) {
      const a = clamp(p.life / p.max, 0, 1);
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = p.col;
      if (p.shape === 'star') {
        ctx.translate(p.x, p.y); ctx.rotate(p.life * 6);
        const r = p.size * 1.7;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) { const ang = k * Math.PI / 4, rr = k % 2 === 0 ? r : r * 0.4; if (k === 0) ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr); else ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); }
        ctx.closePath(); ctx.fill();
      } else if (p.shape === 'heart') {
        ctx.translate(p.x, p.y); ctx.rotate(Math.sin(p.life * 5) * 0.3);
        const s = p.size * 1.5;
        ctx.beginPath(); ctx.moveTo(0, s * 0.9); ctx.bezierCurveTo(-s * 1.3, s * 0.1, -s * 0.6, -s * 0.9, 0, -s * 0.3); ctx.bezierCurveTo(s * 0.6, -s * 0.9, s * 1.3, s * 0.1, 0, s * 0.9); ctx.closePath(); ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 6.283); ctx.fill();
      }
      ctx.restore();
    }
    drawWall(t);
    ctx.restore();
    // screen flash
    if (G.flash > 0) {
      ctx.save(); ctx.globalAlpha = Math.min(0.6, G.flash * 0.6); ctx.fillStyle = '#fff6d8';
      ctx.fillRect(0, 0, CW, CH); ctx.restore();
    }
    // low wall warning vignette
    const wr = G.wallHP / G.wallMax;
    if (wr <= 0.3 && G.phase !== 'title') {
      const g = ctx.createLinearGradient(0, CH - 110, 0, CH);
      const a = 0.18 + 0.14 * Math.sin(t * 5);
      g.addColorStop(0, 'rgba(255,40,60,0)'); g.addColorStop(1, `rgba(255,40,60,${a})`);
      ctx.fillStyle = g; ctx.fillRect(0, CH - 110, CW, 110);
    }
    // damage texts — 화면 플래시 위에 항상 또렷하게, 등장 순간 톡 튀는 팝 스케일
    for (const tx of G.texts) {
      const a = clamp(tx.life / tx.max, 0, 1);
      const age = tx.max - tx.life;
      const sc = age < 0.1 ? 0.55 + 4.5 * age : 1 + Math.max(0, 0.2 * (1 - (age - 0.1) * 3.2));
      ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.8);
      ctx.translate(tx.x, tx.y); ctx.scale(sc, sc);
      ctx.font = `bold ${tx.size}px 'SBJua', 'Noto Sans KR', sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(4, tx.size * 0.28); ctx.strokeStyle = 'rgba(10,6,34,.92)';
      if (tx.crit) { ctx.shadowColor = tx.col; ctx.shadowBlur = 10; }
      ctx.strokeText(tx.text, 0, 0); ctx.fillStyle = tx.col; ctx.fillText(tx.text, 0, 0);
      if (tx.sub) {
        // CRIT! / WEAK! / ULT! 라벨 — 숫자 위에 작게 기울여 팝
        const ss = Math.max(0.72, Math.min(1.15, 15 / Math.max(12, tx.size * 0.62)));
        ctx.font = `900 ${Math.round(tx.size * 0.56)}px 'SBBlack', 'SBJua', sans-serif`;
        ctx.lineWidth = Math.max(3.2, tx.size * 0.2);
        ctx.strokeStyle = 'rgba(10,6,34,.95)';
        ctx.save(); ctx.translate(0, -tx.size * 0.86); ctx.rotate(-0.09); ctx.scale(ss, ss);
        ctx.strokeText(tx.sub, 0, 0); ctx.fillStyle = tx.subCol || '#fff3c4'; ctx.fillText(tx.sub, 0, 0);
        ctx.restore();
      }
      ctx.restore();
    }
  }

  /* ------------------------------------------------------------------ */
  /* main loop                                                           */
  /* ------------------------------------------------------------------ */
  let lastFrame = 0;
  function frame(ts) {
    const now = ts / 1000;
    let dt = now - lastFrame;
    if (!(dt > 0)) dt = 0.016;
    lastFrame = now;
    const rdt = Math.min(0.05, dt);
    const sdt = rdt * (G.timeScale || 1);
    if (G.phase === 'playing' || G.phase === 'prep') {
      if (G.hitstop > 0) G.hitstop -= sdt;
      else simulate(sdt);
      render(now);
    } else if (G.phase === 'clearing') {
      G.clearT -= rdt;
      G.shake = Math.max(0, G.shake - sdt * 22);
      G.flash = Math.max(0, G.flash - sdt * 2.6);
      simulateEffects(sdt); updateParticles(sdt); updateTexts(sdt);
      if (G.clearT <= 0) stageClear();
      render(now);
    } else if (G.phase === 'blessing' || G.phase === 'paused' || G.phase === 'gameover' || G.phase === 'clear') {
      render(now);
    }
    audio.update(rdt);
    requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------ */
  /* pause / resume                                                      */
  /* ------------------------------------------------------------------ */
  function pauseGame() {
    if (G.phase !== 'playing' && G.phase !== 'prep') return;
    G.prevPhase = G.phase;
    G.phase = 'paused';
    audio.duck(true);
    els.pauseOverlay.hidden = false;
  }
  function resumeGame() {
    if (G.phase !== 'paused') return;
    G.phase = G.prevPhase || 'playing';
    audio.duck(false);
    els.pauseOverlay.hidden = true;
  }

  /* ------------------------------------------------------------------ */
  /* language / audio toggles                                            */
  /* ------------------------------------------------------------------ */
  function applyI18n() {
    document.documentElement.lang = lang();
    document.querySelectorAll('[data-i18n]').forEach((n) => { n.textContent = tr(n.dataset.i18n); });
    document.querySelectorAll('.lang-btn').forEach((b) => b.classList.toggle('active', b.dataset.lang === lang()));
    if (els.startWaveBtn) els.startWaveBtn.textContent = tr('startNow');
    updateSelBar();
    updateHud(true);
    updateUltUI();
    updateTitleUI();
    if (els.stageOverlay && !els.stageOverlay.hidden) renderStageSelect();
    if (els.codexOverlay && !els.codexOverlay.hidden) {
      renderCodex();
      const openBtn = els.heroDetail.querySelector('.hd-back');
      if (openBtn && !els.heroDetail.hidden) { const cur = openHeroId; if (cur) openHeroDetail(cur); }
    }
    if (G.phase === 'blessing' && !els.blessingOverlay.hidden) offerBlessing();
    if (G.phase === 'prep') updatePrepUI();
    if (window.SBMini && window.SBMini.refresh) window.SBMini.refresh();
    const cl = el('cpLbl'); if (cl) cl.textContent = tr('cpLabel');
    const sp = document.querySelector('#startBtn [data-i18n="startBtn"]'); if (sp) sp.textContent = tr('startBtn');
    if (el('wingBar')) renderWingBar(true);
  }
  let openHeroId = null;
  function setLang(l) {
    if (!I18N[l] || save.lang === l) return;
    save.lang = l; persist();
    applyI18n();
    audio.select();
  }
  function syncAudioButtons() {
    const bOn = save.bgm, sOn = save.sfx;
    [els.bgmBtn, els.bgmBtnTitle].forEach((b) => { if (!b) return; b.classList.toggle('off', !bOn); b.setAttribute('aria-pressed', String(bOn)); b.title = tr('bgmLabel'); });
    [els.sfxBtn, els.sfxBtnTitle].forEach((b) => { if (!b) return; b.classList.toggle('off', !sOn); b.setAttribute('aria-pressed', String(sOn)); b.title = tr('sfxLabel'); });
    if (els.pauseBtn) els.pauseBtn.title = tr('pauseLabel');
  }
  function toggleBgm() {
    save.bgm = !save.bgm; persist();
    audio.setBgmEnabled(save.bgm);
    if (save.bgm) { audio.resume(); if (!audio.bgmPlaying) audio.startBgm(); }
    syncAudioButtons();
  }
  function toggleSfx() {
    save.sfx = !save.sfx; persist();
    audio.setSfxEnabled(save.sfx);
    syncAudioButtons();
    if (save.sfx) audio.select();
  }

  function bump(node) {
    if (!node) return;
    node.classList.remove('bump'); void node.offsetWidth; node.classList.add('bump');
  }

  /* ------------------------------------------------------------------ */
  /* events                                                              */
  /* ------------------------------------------------------------------ */
  function bindEvents() {
    // title
    els.startBtn.addEventListener('click', startFromTitle);
    els.stageBtn.addEventListener('click', openStageSelect);
    els.codexBtn.addEventListener('click', openCodex);
    els.stageClose.addEventListener('click', () => { els.stageOverlay.hidden = true; });
    els.codexClose.addEventListener('click', closeCodex);

    els.stageList.addEventListener('click', (e) => {
      const btn = e.target.closest('.stg'); if (!btn || btn.disabled) return;
      const s = +btn.dataset.stage;
      if (s > (save.stageCleared || 0) + 1) return;
      els.stageOverlay.hidden = true;
      startStage(s);
    });
    els.codexGrid.addEventListener('click', (e) => {
      const card = e.target.closest('.codex-card'); if (!card) return;
      const h = card.dataset.hero;
      openHeroId = h;
      openHeroDetail(h);
    });

    // HUD buttons
    els.bgmBtn.addEventListener('click', toggleBgm);
    els.bgmBtnTitle.addEventListener('click', toggleBgm);
    els.sfxBtn.addEventListener('click', toggleSfx);
    els.sfxBtnTitle.addEventListener('click', toggleSfx);
    els.pauseBtn.addEventListener('click', () => { if (G.phase === 'paused') resumeGame(); else pauseGame(); });

    // language (delegated)
    document.addEventListener('click', (e) => {
      const lb = e.target.closest ? e.target.closest('.lang-btn') : null;
      if (lb) setLang(lb.dataset.lang);
    });

    // bottom controls
    els.summonBtn.addEventListener('click', doSummon);
    // 🪽 v3.7 ★4 날개 출전 바 — 아이콘을 그냥 누르면 즉시 출전
    const wl = el('wingList');
    if (wl) wl.addEventListener('click', (e) => {
      const b = e.target.closest ? e.target.closest('.wing-chip') : null;
      if (b) wingSummon(b.dataset.wing);
    });
    els.ultBtn.addEventListener('click', fireUlt);
    // 🧹 한 줄 지우기
    if (els.rowClearBtn) els.rowClearBtn.addEventListener('click', openRowClear);
    if (els.tidyBtn) els.tidyBtn.addEventListener('click', openRowClear);
    if (els.rowPickRows) els.rowPickRows.addEventListener('click', (e) => {
      const b = e.target.closest ? e.target.closest('.rp-row') : null;
      if (b && !b.disabled) rowPickTap(+b.dataset.row);
    });
    if (els.rowPickConfirm) els.rowPickConfirm.addEventListener('click', confirmRowClear);
    if (els.rowPickCancel) els.rowPickCancel.addEventListener('click', closeRowClear);
    els.sellBtn.addEventListener('click', sellSelected);
    els.cancelSelBtn.addEventListener('click', () => { clearSelection(); renderGrid(); updateSelBar(); audio.select(); });
    els.startWaveBtn.addEventListener('click', () => { if (G.phase === 'prep') { G.prepT = 0; startWave(); } });

    // blessing
    els.blessingCards.addEventListener('click', (e) => {
      const card = e.target.closest('.bless-card'); if (!card) return;
      chooseBlessing(card.dataset.b);
    });

    // pause modal
    els.resumeBtn.addEventListener('click', resumeGame);
    els.restartBtn.addEventListener('click', () => { els.pauseOverlay.hidden = true; startStage(G.stage); });
    els.toTitleBtn.addEventListener('click', toTitle);

    // gameover modal
    els.retryBtn.addEventListener('click', () => startStage(G.stage));
    els.goTitleBtn.addEventListener('click', toTitle);

    // clear modal / unlock popup
    els.nextStageBtn.addEventListener('click', nextStage);
    els.clearRetryBtn.addEventListener('click', () => startStage(G.stage));
    els.clearTitleBtn.addEventListener('click', toTitle);
    els.unlockOkBtn.addEventListener('click', confirmUnlock);
    // WARNING! 보스 배너 — 탭/클릭으로 스킵, 1.5초 자동 종료
    const bw = el('bossWarning');
    if (bw) { bw.addEventListener('click', hideBossWarning); bw.addEventListener('pointerdown', (e) => { e.preventDefault(); hideBossWarning(); }); }
    // 🕊️ 수호천사 버튼 → 미니 시트
    const ab = el('angelBtn');
    if (ab) ab.addEventListener('click', () => { renderAngelSheet(); el('angelSheet').hidden = false; try { audio.select(); } catch (e) { /* ignore */ } });
    const ac = el('angelClose');
    if (ac) ac.addEventListener('click', () => { el('angelSheet').hidden = true; });
    const au = el('angelUpBtn');
    if (au) au.addEventListener('click', upgradeAngel);
    const asheet = el('angelSheet');
    if (asheet) asheet.addEventListener('click', (e) => { if (e.target === asheet) asheet.hidden = true; });

    // grid pointer events
    els.grid.addEventListener('pointerdown', onGridDown);
    els.grid.addEventListener('pointermove', onGridMove);
    els.grid.addEventListener('pointerup', onGridUp);
    els.grid.addEventListener('pointercancel', onGridCancel);
    els.grid.addEventListener('contextmenu', (e) => e.preventDefault());

    // keyboard shortcuts (desktop): S summon, Q ult, Esc pause
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (e.key === 'Escape') { if (G.phase === 'paused') resumeGame(); else if (G.phase === 'playing' || G.phase === 'prep') pauseGame(); }
      if (G.phase === 'playing' || G.phase === 'prep') {
        if (e.key === 's' || e.key === 'S') doSummon();
        if (e.key === 'q' || e.key === 'Q' || e.key === ' ') { e.preventDefault(); fireUlt(); }
      }
    });

    // visibility / resize
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { audio.onHidden(); if (G.phase === 'playing' || G.phase === 'prep') pauseGame(); }
      else audio.onVisible();
    });
    window.addEventListener('resize', resizeCanvas);
    if (window.ResizeObserver) new ResizeObserver(() => { if (G.phase !== 'title') resizeCanvas(); }).observe(els.stage);

    // first gesture unlocks audio
    const unlock = () => {
      audio.resume();
      if (!audio.bgmPlaying) audio.startBgm();
      document.removeEventListener('pointerdown', unlock);
      document.removeEventListener('keydown', unlock);
    };
    document.addEventListener('pointerdown', unlock);
    document.addEventListener('keydown', unlock);
  }

  /* ------------------------------------------------------------------ */
  /* debug interface (tests & screenshots)                               */
  /* ------------------------------------------------------------------ */
  const bridge = {
    getSave() { return save; },
    persist,
    lang, tr, heroName, heroTitle,
    audio,
    toast(text, kind) { if (G.phase !== 'title') toast(text, kind); },
    isInRun() { return G.phase !== 'title'; },
    gamePhase() { return G.phase; },
    openStageSelect() { hideAllOverlays(); toTitle(); openStageSelect(); },
    addGold(n) {
      n = Math.max(0, Math.floor(n));
      if (G.phase === 'playing' || G.phase === 'prep' || G.phase === 'paused') { G.gold += n; G.goldEarned += n; updateHud(true); }
      else { save.bank.gold = (save.bank.gold || 0) + n; }
      persist();
    },
    addGems(n) { save.bank.gems = Math.max(0, (save.bank.gems || 0) + Math.floor(n)); persist(); },
    spendGold(n) { if ((save.bank.gold || 0) < n) return false; save.bank.gold -= n; persist(); return true; },
    spendGems(n) { if ((save.bank.gems || 0) < n) return false; save.bank.gems -= n; persist(); return true; },
    addTicket(n) { save.bank.tickets = Math.max(0, (save.bank.tickets || 0) + Math.floor(n)); persist(); },
    addBuff(k, n) { save.bank.buffs[k] = Math.max(0, (save.bank.buffs[k] || 0) + n); persist(); },
    addFrame() { save.bank.frames = (save.bank.frames || 0) + 1; persist(); },
    addFeather(n) { save.angel.feathers = Math.max(0, (save.angel.feathers || 0) + Math.floor(n || 1)); persist(); },
    setFreeHero(type) { if (D.HEROES[type] && heroUnlocked(type)) { save.bank.freeHero = type; persist(); return true; } return false; },
    unlockedHeroList() { return unlockedHeroes(); },
    heroAtkImg,
    heroUnlocked,
    unlockedHeroes,
    codexMax(type) { return save.codex[type] || 0; },
    pauseForMini() {
      if (G.phase === 'playing' && !G.miniPaused) { G.miniPaused = true; pauseGame(); return true; }
      return false;
    },
    resumeFromMini() {
      if (G.miniPaused) { G.miniPaused = false; if (G.phase === 'paused') resumeGame(); }
    },
    refreshMini() { if (window.SBMini && window.SBMini.refresh) window.SBMini.refresh(); }
  };
  window.SB_BRIDGE = bridge;

  window.__SB = {
    snapshot() {
      const maxStar = {}; D.HERO_ORDER.forEach((h) => { maxStar[h] = save.codex[h] || 0; });
      const si = D.stageInfo(G.stage);
      return {
        phase: G.phase, chapter: G.chapter, wave: G.wave, stage: G.stage, stageMax: D.STAGE_MAX, zone: si.ch.name.ko,
        gold: Math.floor(G.gold), goldEarned: Math.floor(G.goldEarned),
        wallHP: Math.round(G.wallHP * 10) / 10, wallMax: G.wallMax, wallShield: G.wallShield, kills: G.kills, time: Math.round(G.time * 10) / 10,
        ult: Math.round(G.ult * 10) / 10, enemies: G.enemies.length, queue: G.spawnQueue.length, shots: G.shots.length,
        grid: G.grid.map((c) => (c ? { type: c.type, star: c.star } : null)),
        wingUses: Object.assign({}, G.wingUses), wings: Object.assign({}, save.wings),
        deadlock: isGridDeadlocked(), rowMode: G.rowMode, rowPick: G.rowPick,
        selected: G.selected, lang: lang(), save: JSON.parse(JSON.stringify(save)), audio: audio.snapshot(),
        canvas: { w: CW, h: CH, wallY: WALL_Y, dpr: DPR },
        enemyList: G.enemies.map((e) => ({ kind: e.kind, x: Math.round(e.x), y: Math.round(e.y), size: Math.round(e.size), hp: Math.round(e.hp), maxHp: Math.round(e.maxHp), boss: e.isBoss ? e.bossType : null, variant: e.variant || null, cast: e.cast ? e.cast.skill : null, shield: Math.round(e.shieldHp || 0), enrage: Math.round((e.enrageT || 0) * 10) / 10 })),
        fx: G.effects.map((e) => e.type), texts: G.texts.length,
        cp: cpValue(), angelLv: angelLv(), angelPct: angelPct(), angelT: Math.round(G.angelT * 10) / 10, actCd: G.actCd.map((v) => Math.round(v * 10) / 10), hitstop: G.hitstop, effectsFull: G.effects.map((e) => ({ type: e.type, t: Math.round(e.t * 100) / 100, dur: e.dur })),
        debuffs: Object.assign({}, G.debuffs), buffSpd: Math.round(G.buffSpd * 10) / 10,
        mods: { atk: G.mods.atk, atkspeed: G.mods.atkspeed, crit: G.mods.crit, bolt: G.mods.bolt, stacks: Object.assign({}, G.mods.stacks) }
      };
    },
    debug: {
      giveGold(n) { G.gold += n; updateHud(true); },
      addHero(type, star, i) { G.grid[i] = { type, star, cd: 0.2 }; discover(type, star); renderGrid(); updateSelBar(); },
      killAll() { G.enemies.forEach((e) => { e.hp = 0; killEnemy(e); }); G.enemies = []; G.spawnQueue = []; updateHud(true); },
      clearQueue() { G.spawnQueue = []; G.spawnNext = 999; updateHud(true); },
      setBossK(arr) { BOSS_K = arr.slice(); },
      exportRun() {
        if (G.phase === 'title') return null;
        return JSON.parse(JSON.stringify({ stage: G.stage, gold: G.gold, goldEarned: G.goldEarned, wallMax: G.wallMax, wallHP: G.wallHP, wallShield: G.wallShield, ult: G.ult, grid: G.grid, mods: G.mods, buffSpd: G.buffSpd, kills: G.kills }));
      },
      importRun(d) {
        if (!d) return false;
        hideAllOverlays();
        resetRun(d.stage);
        const si = D.stageInfo(d.stage);
        G.si = si; G.chapter = si.c; G.wave = si.w;
        G.gold = d.gold; G.goldEarned = d.goldEarned; G.wallMax = d.wallMax; G.wallHP = d.wallHP; G.wallShield = d.wallShield || 0; G.ult = d.ult || 0;
        G.grid = d.grid; G.mods = d.mods; G.kills = d.kills || 0; G.buffSpd = 0; G.debuffs = {};
        els.app.classList.remove('mode-title'); resizeCanvas(); renderGrid(); updateSelBar(); updateHud(true); updateUltUI();
        G.phase = 'playing'; startWave();
        return true;
      },
      hideTexts() { G.texts = []; },
      castActive(i) { return tryActiveSkill(i); },
      wingTap(type) { return wingSummon(type); },
      wingRender() { renderWingBar(true); },
      heroInfo(type, star) {
        const h = D.HEROES[type]; if (!h) return null;
        const s = Math.max(1, Math.min(5, (star | 0) || 1));
        const baseCell = { type, star: s };
        const savedMods = G.mods; G.mods = makeMods();
        const st = heroStats(baseCell);
        G.mods = savedMods;
        return { type, tier: h.tier, mult: h.mult, spd: h.spd, atk: D.heroAtk(type, s), cd: Math.round(st.cd * 1000) / 1000, dmg: Math.round(st.dmg * 100) / 100, skillDmg: Math.round(st.dmg * (2.5 + s * 0.55) * 100) / 100, cp: D.heroCp(type), unlock: h.unlock };
      },
      setActCd(i, v) { G.actCd[i] = v; updateActUI(true); },
      healNow() { guardianHeal(); },
      setAngelLv(n) { save.angel.lv = clamp(n | 0, 1, 16); persist(); updateHud(true); },
      upgradeAngel() { return upgradeAngel(); },
      openingNow() { openingSalvo(); },
      setWallPct(p) { G.wallHP = Math.round(G.wallMax * p); updateHud(true); },
      warnBoss() { const b = G.enemies.find((e) => e.isBoss); showBossWarning(b ? bossName(b.nameKey) : 'BOSS'); },
      skipPrep() { if (G.phase === 'prep') { G.prepT = 0; startWave(); } },
      setTimeScale(x) { G.timeScale = x; },
      fillUlt() { G.ult = 100; updateUltUI(); },
      setWall(n) { G.wallHP = n; updateHud(true); },
      gotoStage(n) { startStage(n); },
      nextStage() { if (G.phase === 'clear') nextStage(); },
      confirmUnlock() { confirmUnlock(); },
      unlockAll() {
        save.stageCleared = D.STAGE_MAX;
        D.CHAPTERS.forEach((ch) => { save.chapters[ch.id] = { bestWave: 10, stars: 3, cleared: true }; });
        D.HERO_ORDER.forEach((h) => { save.codex[h] = 5; });
        save.titles = [D.LEGEND_STAGES[80].title, D.LEGEND_STAGES[100].title];
        persist();
        if (window.SBMini && window.SBMini.refresh) window.SBMini.refresh();
      },
      unlockStage(n) { save.stageCleared = Math.max(save.stageCleared || 0, n); persist(); if (window.SBMini && window.SBMini.refresh) window.SBMini.refresh(); },
      resetSave() { save = defaultSave(); persist(); if (window.SBMini && window.SBMini.refresh) window.SBMini.refresh(); },
      tapCell(i) { handleTap(i); },
      setGrid(list) {
        G.rowMode = false; G.rowPick = -1; G.selected = -1; rowUiSig = '';
        for (let i = 0; i < 16; i++) {
          const it = list[i];
          if (it) { G.grid[i] = { type: it[0], star: it[1], cd: 0.2 }; discover(it[0], it[1]); }
          else G.grid[i] = null;
        }
        renderGrid(); updateSelBar(); updateHud(true); updateRowClearUI();
      },
      rowOpen() { openRowClear(); },
      rowTap(r) { rowPickTap(r); },
      rowConfirm() { confirmRowClear(); },
      rowCancel() { closeRowClear(); },
      deadlock() { return isGridDeadlocked(); },
      spawnBoss() { spawnEnemy({ kind: D.CHAPTERS[G.chapter].boss, boss: 'final' }); },
      castBossSkill(kind) { const b = G.enemies.find((e) => e.isBoss); if (b) { b.bossSkillCd = 0.01; b.cast = { skill: kind || 'bquake', t: 0, dur: 0.8, targets: [{ x: laneX(1) }, { x: laneX(2) }] }; pushEffect({ type: 'mtele', x: laneX(1), y: wallTopY() - 10, r: 44, t: 0, dur: 0.8 }); } },
      stageEnemies(list) {
        const wy = wallTopY();
        (list || []).forEach((it, i) => {
          spawnEnemy({ kind: it.kind, noVariant: true });
          const e = G.enemies[G.enemies.length - 1];
          e.spawnT = 0;
          e.lane = it.lane != null ? it.lane : (i % 4);
          e.x = laneX(e.lane) + rnd(-6, 6);
          e.y = wy * (it.y != null ? it.y : 0.3 + 0.1 * (i % 5));
          e.noSkill = it.skill === false;
          if (it.variant) { e.variant = it.variant; }
          if (it.hp) { e.maxHp = it.hp; e.hp = Math.round(it.hp * (it.hpPct != null ? it.hpPct : 0.85)); }
        });
      },
      forceCast(kind) { const e = G.enemies.find((x) => !x.isBoss && !x.cast); if (e) { e.cast = { skill: kind, t: 0, dur: 0.01, targets: [] }; } }
    }
  };

  /* ------------------------------------------------------------------ */
  /* boot                                                                */
  /* ------------------------------------------------------------------ */
  function boot() {
    cacheEls();
    loadSave();
    audio.setBgmEnabled(save.bgm);
    audio.setSfxEnabled(save.sfx);
    syncAudioButtons();
    bindEvents();
    if (window.SBMini && window.SBMini.init) window.SBMini.init(bridge);
    if (window.SBSummon && window.SBSummon.init) window.SBSummon.init(bridge);
    applyI18n();
    updateTitleUI();
    // loading → title
    const done = () => {
      els.loadingOverlay.hidden = true;
      toTitle();
    };
    Promise.race([preloadImages(), new Promise((res) => setTimeout(res, 3500))]).then(done);
    requestAnimationFrame(frame);
    if ('serviceWorker' in navigator) {
      try { navigator.serviceWorker.register('./sw.js').catch(() => {}); } catch (e) { /* ignore */ }
    }
  }

  boot();
})();
