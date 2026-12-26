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
  function glowDisc(ctx, x, y, r, c0, c1) {
    const g = ctx.createRadialGradient(x, y, Math.max(0.5, r * 0.05), x, y, Math.max(1, r));
    g.addColorStop(0, c0); g.addColorStop(1, c1);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
  }

  function el(id) { return document.getElementById(id); }

  /* ------------------------------------------------------------------ */
  /* state                                                               */
  /* ------------------------------------------------------------------ */
  const audio = new window.SBAudio();
  const sfx = audio; // short alias used throughout the game code

  let save = { lang: 'ko', bgm: true, sfx: true, codex: {}, chapters: {}, lastChapter: 0 };

  const G = {
    phase: 'title', prevPhase: 'playing',
    chapter: 0, wave: 0,
    gold: 0, goldEarned: 0,
    wallHP: 100, wallMax: 100,
    kills: 0, time: 0, ult: 0,
    grid: new Array(16).fill(null),
    enemies: [], effects: [], parts: [], texts: [],
    spawnQueue: [], spawnNext: 0, bossWarned: false,
    prepT: 0, clearT: 0,
    mods: makeMods(),
    uid: 1, selected: -1,
    shake: 0, flash: 0, wallFlash: 0, hitstop: 0,
    timeScale: 1,
    blessingChoices: [],
    previewHero: null,
    tileAtkAt: {}
  };

  function makeMods() {
    return {
      atk: 1, atkspeed: 1, crit: 0.05, critMult: 1.5, bolt: 0, summonDisc: 0, goldMult: 1, ultMult: 1,
      wallBonus: 0, aoe: 1, bossDmg: 1,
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
  function chLabel(i) { return tr('chFmt', { n: D.CHAPTERS[i].num }); }
  function bossName(key) { const n = D.BOSS_NAMES[key] || D.BOSS_NAMES.elite; return n[lang()] || n.ko; }

  /* ------------------------------------------------------------------ */
  /* DOM refs                                                            */
  /* ------------------------------------------------------------------ */
  const els = {};
  function cacheEls() {
    ['app', 'hud', 'chapNum', 'chapName', 'waveNum', 'goldNum', 'bgmBtn', 'sfxBtn', 'pauseBtn', 'wallFill', 'wallText', 'wallBar', 'enemyLeft',
      'stage', 'game', 'bossBar', 'bossName', 'bossFill', 'waveBanner', 'waveBannerText', 'bossWarning', 'prepStrip', 'prepText', 'startWaveBtn',
      'toast', 'gridWrap', 'grid', 'fxLayer', 'selBar', 'selText', 'sellBtn', 'cancelSelBtn', 'summonBtn', 'summonCost', 'ultBtn', 'ultFill', 'ultPct',
      'titleOverlay', 'startBtn', 'chapterBtn', 'codexBtn', 'bgmBtnTitle', 'sfxBtnTitle', 'titleHeroes',
      'chapterOverlay', 'chapterList', 'chapterClose', 'codexOverlay', 'codexClose', 'codexScroll', 'codexProgress', 'codexGrid', 's2Row', 'heroDetail',
      'blessingOverlay', 'blessingCards', 'pauseOverlay', 'resumeBtn', 'restartBtn', 'toTitleBtn',
      'gameoverOverlay', 'newRecordBadge', 'resWave', 'resKills', 'resGold', 'resTime', 'resBest', 'retryBtn', 'goTitleBtn',
      'clearOverlay', 'clearStars', 'clearSub', 'clearKills', 'clearGold', 'clearTime', 'clearMaxStar', 'unlockNote', 'nextChapterBtn', 'clearRetryBtn', 'clearTitleBtn',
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
        save = Object.assign({ lang: 'ko', bgm: true, sfx: true, codex: {}, chapters: {}, lastChapter: 0 }, o);
        save.codex = o.codex || {};
        save.chapters = o.chapters || {};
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
  function preloadImages() {
    const urls = [];
    D.HERO_ORDER.forEach((h) => urls.push(D.HEROES[h].img));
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
  function toast(text, kind) {
    els.toast.textContent = text;
    els.toast.className = 'toast' + (kind ? ' ' + kind : '');
    els.toast.hidden = false;
    // restart animation
    els.toast.style.animation = 'none'; void els.toast.offsetWidth; els.toast.style.animation = '';
    clearTimeout(toastT);
    toastT = setTimeout(() => { els.toast.hidden = true; }, 1500);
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
    if (force || hudCache.wave !== G.wave) { hudCache.wave = G.wave; els.waveNum.textContent = G.wave; }
    const left = G.enemies.length + G.spawnQueue.length;
    if (force || hudCache.left !== left) { hudCache.left = left; els.enemyLeft.textContent = tr('enemyLeft', { n: left }); }
    const cost = summonCost();
    if (force || hudCache.cost !== cost) {
      hudCache.cost = cost;
      els.summonCost.textContent = cost + 'G';
      els.summonBtn.setAttribute('aria-label', tr('summonAria', { n: cost }));
    }
    if (force || hudCache.poor !== (G.gold < cost)) { hudCache.poor = G.gold < cost; els.summonBtn.classList.toggle('poor', G.gold < cost); }
    if (force) { els.chapNum.textContent = chLabel(G.chapter); els.chapName.textContent = chName(G.chapter); }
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
  function renderChapters() {
    els.chapterList.innerHTML = D.CHAPTERS.map((ch, i) => {
      const st = chapterState(ch.id);
      const unlocked = isUnlocked(i) && !ch.comingSoon;
      if (ch.comingSoon) {
        return `<div class="chapter-card soon" data-ch="${i}" style="background-image:url('${ch.bg}')">
          <div class="ch-shade"></div>
          <div class="ch-body">
            <div class="ch-num">${chLabel(i)}</div>
            <div class="ch-name">${ch.name[lang()]}</div>
            <div class="ch-desc">${ch.desc[lang()]}</div>
            <div class="ch-meta"><span class="soon-badge">${tr('comingSoonBadge')}</span></div>
          </div>
        </div>`;
      }
      if (!unlocked) {
        return `<div class="chapter-card locked" data-ch="${i}" style="background-image:url('${ch.bg}')">
          <div class="ch-shade"></div>
          <div class="ch-body">
            <div class="ch-num">${chLabel(i)}</div>
            <div class="ch-name">${ch.name[lang()]}</div>
            <div class="ch-desc">${ch.desc[lang()]}</div>
            <div class="ch-meta"><span class="lock-tag">🔒 ${tr('lockedHint')}</span></div>
          </div>
        </div>`;
      }
      return `<button type="button" class="chapter-card open" data-ch="${i}" style="background-image:url('${ch.bg}')">
        <div class="ch-shade"></div>
        <div class="ch-body">
          <div class="ch-top"><span class="ch-num">${chLabel(i)}</span>${st.cleared ? `<span class="clear-tag">${tr('cleared')}</span>` : ''}</div>
          <div class="ch-name">${ch.name[lang()]}</div>
          <div class="ch-desc">${ch.desc[lang()]}</div>
          <div class="ch-meta">
            ${starsHTML(st.stars)}
            <span class="ch-best">${tr('bestShort', { n: st.bestWave })}</span>
            <span class="ch-go">${tr('startChapter')} ▶</span>
          </div>
        </div>
      </button>`;
    }).join('');
  }

  function openChapterSelect() {
    renderChapters();
    els.chapterOverlay.hidden = false;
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
  function silhouetteHTML(type) {
    return `<div class="hv silhouette hv-${type} t1"><div class="hv-sq"><img class="hero-img" src="${D.HEROES[type].img}" alt="?" draggable="false"><span class="q-mark">?</span></div></div>`;
  }
  function renderCodex() {
    let found = 0, sum = 0;
    D.HERO_ORDER.forEach((h) => { const m = save.codex[h] || 0; if (m > 0) found++; sum += m; });
    els.codexProgress.textContent = tr('codexProgress', { a: found, b: sum });
    els.codexGrid.innerHTML = D.HERO_ORDER.map((h) => {
      const mx = save.codex[h] || 0;
      const hd = D.HEROES[h];
      if (mx <= 0) {
        return `<button type="button" class="codex-card unknown" data-hero="${h}" style="--hc:${hd.glow}">
          <div class="cc-art">${silhouetteHTML(h)}</div>
          <div class="cc-name">???</div>
          <div class="cc-sub">${tr('notFoundYet')}</div>
        </button>`;
      }
      let st = '';
      for (let i = 1; i <= 5; i++) st += `<i class="st${i <= mx ? ' on' : ''}">★</i>`;
      return `<button type="button" class="codex-card" data-hero="${h}" style="--hc:${hd.glow}">
        <div class="cc-art">${heroVisualHTML(h, mx)}</div>
        <div class="cc-name">${heroName(h)} <small>${heroTitle(h)}</small></div>
        <div class="cc-stars"><span class="stars">${st}</span></div>
        <div class="cc-sub">${tr('maxStarShort', { n: mx })} · ${hd.role[lang()]}</div>
      </button>`;
    }).join('');
    els.s2Row.innerHTML = ['s2a', 's2b'].map((k) => {
      const hint = tr(k + 'Hint');
      return `<div class="s2-card">
        <div class="s2-art"><div class="hv silhouette s2-${k}"><div class="hv-sq"><img class="hero-img" src="assets/heroes/${k}.png" alt="" draggable="false"></div></div><span class="soon-badge small">${tr('comingSoonBadge')}</span></div>
        <div class="s2-name">???</div>
        <div class="s2-hint">${hint}</div>
      </div>`;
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
    const mx = save.codex[h] || 0;
    if (mx <= 0) { toast(tr('notFoundYet')); audio.deny(); return; }
    const hd = D.HEROES[h];
    const tiers = tArr('tierNames'), descs = tArr('tierDescs');
    let ev = '';
    for (let s = 1; s <= 5; s++) {
      const on = mx >= s;
      ev += `<div class="ev-cell ${on ? 'on' : 'off'} t${s}" style="--hc:${hd.glow}">
        <div class="ev-art">${on ? heroVisualHTML(h, s) : silhouetteHTML(h)}</div>
        <div class="ev-star">★${s}</div>
        <div class="ev-name">${tiers[s - 1]}</div>
        <div class="ev-desc">${on ? descs[s - 1] : tr('tierLocked')}</div>
      </div>`;
    }
    els.heroDetail.innerHTML = `
      <div class="hd-head">
        <button type="button" class="close-btn hd-back" id="hdBack" aria-label="Back">←</button>
        <div class="hd-titles"><span class="hd-name">${heroName(h)}</span><span class="hd-title">${heroTitle(h)}</span></div>
        <span class="hd-maxstar" style="--hc:${hd.glow}">${tr('maxStarShort', { n: mx })}</span>
      </div>
      <div class="hd-scroll">
        <div class="hd-big" style="--hc:${hd.glow}">${heroVisualHTML(h, mx)}</div>
        <div class="hd-skill">
          <div class="hd-skill-head"><span class="hd-skill-tag">${tr('skillLabel')}</span><strong>${hd.skill[lang()]}</strong></div>
          <p>${hd.skillDesc[lang()]}</p>
          <p class="hd-perk">${hd.perk[lang()]}</p>
        </div>
        <h4 class="hd-sec">${tr('evolutionLabel')} <span>★1 ~ ★5</span></h4>
        <div class="ev-row">${ev}</div>
        <div class="hd-preview">
          <canvas id="previewCanvas"></canvas>
          <button type="button" id="previewBtn" class="btn-primary small">${tr('previewBtn')}</button>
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
  function previewTick(dt) {
    const pv = preview, h = pv.hero, w = pv.pc.w, hh = pv.pc.h;
    pv.nextAtk -= dt;
    for (let i = 0; i < 3; i++) { if (pv.flashes[i] > 0) pv.flashes[i] = Math.max(0, pv.flashes[i] - dt * 4); }
    pv.fx = pv.fx.filter((f) => { f.t += dt; return f.t < f.dur; });
    if (pv.nextAtk <= 0) {
      pv.nextAtk = h === 'popo' ? 0.55 : (h === 'momo' ? 1.15 : 0.85);
      const ex = [w * 0.62, w * 0.80, w * 0.92];
      const ey = [hh * 0.60, hh * 0.68, hh * 0.56];
      const sx = w * 0.20, sy = hh * 0.52;
      if (h === 'luna') {
        pv.fx.push({ type: 'slash', x: ex[0], y: ey[0] - 6, r: 44, t: 0, dur: 0.36 });
        pv.flashes[0] = 1; pv.flashes[1] = 1;
      } else if (h === 'popo') {
        for (let k = 0; k < 3; k++) pv.fx.push({ type: 'arrow', x0: sx + 16, y0: sy, x1: ex[k], y1: ey[k] - 12 + 18, t: -k * 0.05, dur: 0.16, hit: k });
        pv.flashes[0] = 1; pv.flashes[1] = 1; pv.flashes[2] = 1;
      } else if (h === 'momo') {
        pv.fx.push({ type: 'meteor', x: ex[1], y: ey[1] - 4, t: 0, dur: 0.4, r: 56 });
        pv.fx.push({ type: 'boom', x: ex[1], y: ey[1] - 8, t: 0.4, dur: 0.45, r: 56 });
        pv.flashes[0] = 1; pv.flashes[1] = 1; pv.flashes[2] = 1;
      } else {
        for (let k = 0; k < 3; k++) pv.fx.push({ type: 'ice', x: ex[k], y: ey[k] + 16, t: -k * 0.06, dur: 0.3, r: 22 });
        pv.flashes[0] = 1; pv.flashes[1] = 1; pv.flashes[2] = 1;
      }
    }
  }
  function drawPreviewFrame(t) {
    const pv = preview; if (!pv) return;
    const { ctx, w, h } = pv.pc;
    const hero = pv.hero, hd = D.HEROES[hero];
    ctx.clearRect(0, 0, w, h);
    // bg
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#141043'); bg.addColorStop(1, '#241a5e');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    // ground
    ctx.fillStyle = 'rgba(120,110,220,.22)'; ctx.fillRect(0, h * 0.78, w, h * 0.22);
    ctx.strokeStyle = 'rgba(255,225,150,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, h * 0.78); ctx.lineTo(w, h * 0.78); ctx.stroke();
    // aura behind hero
    ctx.save();
    const g = ctx.createRadialGradient(w * 0.2, h * 0.55, 2, w * 0.2, h * 0.55, 60);
    g.addColorStop(0, `rgba(${hd.glow},.35)`); g.addColorStop(1, `rgba(${hd.glow},0)`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w * 0.5, h);
    ctx.restore();
    // hero sprite
    const him = IMG[hd.img];
    if (him && him.naturalWidth) {
      const hh = h * 0.72, ww = hh * him.width / him.height;
      const bob = Math.sin(t * 3) * 2;
      ctx.drawImage(him, w * 0.20 - ww / 2, h * 0.80 - hh + bob, ww, hh);
    }
    // dummies
    const ex = [w * 0.62, w * 0.80, w * 0.92];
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
    // fx
    for (const f of pv.fx) {
      if (f.t < 0) continue;
      const p = clamp(f.t / f.dur, 0, 1);
      if (f.type === 'slash') {
        ctx.save(); ctx.translate(f.x, f.y); ctx.globalAlpha = 1 - p * p;
        ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = 5 * (1 - p) + 1.5; ctx.lineCap = 'round';
        ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 12;
        for (let k = 0; k < 2; k++) {
          const a0 = (k ? Math.PI * 0.9 : -0.6) + p * 2.2;
          ctx.beginPath(); ctx.arc(0, 0, f.r * (0.55 + 0.55 * easeOut(p)), a0, a0 + 1.9); ctx.stroke();
        }
        ctx.restore();
      } else if (f.type === 'arrow') {
        const x = f.x0 + (f.x1 - f.x0) * p, y = f.y0 + (f.y1 - f.y0) * p;
        const ang = Math.atan2(f.y1 - f.y0, f.x1 - f.x0);
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
        ctx.strokeStyle = '#d6ffb8'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(6, 0); ctx.stroke();
        ctx.fillStyle = '#f4ffe8'; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(2, -4); ctx.lineTo(2, 4); ctx.closePath(); ctx.fill();
        ctx.restore();
      } else if (f.type === 'meteor') {
        const x = f.x + 40 * (1 - p) * (1 - p), y = -30 + (f.y + 30) * easeOut(p);
        const g2 = ctx.createRadialGradient(x, y, 1, x, y, 16);
        g2.addColorStop(0, '#fff6d8'); g2.addColorStop(0.4, '#d7a8ff'); g2.addColorStop(1, 'rgba(160,90,255,0)');
        ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(x, y, 16, 0, 6.283); ctx.fill();
        ctx.strokeStyle = 'rgba(215,168,255,.6)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x + 26, y - 26); ctx.lineTo(x + 4, y - 4); ctx.stroke();
      } else if (f.type === 'boom') {
        const r = f.r * (0.35 + 0.8 * easeOut(p));
        ctx.save(); ctx.globalAlpha = 1 - p * p;
        const g3 = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, r);
        g3.addColorStop(0, 'rgba(255,246,216,.95)'); g3.addColorStop(0.5, 'rgba(200,140,255,.65)'); g3.addColorStop(1, 'rgba(160,90,255,0)');
        ctx.fillStyle = g3; ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, 6.283); ctx.fill();
        ctx.strokeStyle = 'rgba(255,230,170,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.x, f.y, r * 0.92, 0, 6.283); ctx.stroke();
        ctx.restore();
      } else if (f.type === 'ice') {
        const hgt = f.r * 2.4 * Math.min(1, p / 0.5);
        const alpha = p < 0.65 ? 1 : 1 - (p - 0.65) / 0.35;
        ctx.save(); ctx.globalAlpha = alpha; ctx.translate(f.x, f.y);
        for (const [ox, k] of [[-7, 0.6], [0, 1], [7, 0.72]]) {
          ctx.fillStyle = '#aeeaff';
          ctx.beginPath(); ctx.moveTo(ox - 4, 0); ctx.lineTo(ox, -hgt * k); ctx.lineTo(ox + 4, 0); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* level: start / end                                                  */
  /* ------------------------------------------------------------------ */
  function resetRun(chapterIdx) {
    G.chapter = chapterIdx;
    G.wave = 0;
    G.gold = D.START_GOLD; G.goldEarned = 0;
    G.wallMax = D.WALL_BASE; G.wallHP = G.wallMax;
    G.kills = 0; G.time = 0; G.ult = 0;
    G.grid = new Array(16).fill(null);
    // 첫 영웅 3명 자동 출전 — 시작부터 바로 전투와 스킬 연출이 보이도록
    [['luna', 5], ['popo', 6], ['momo', 9]].forEach(([type, idx], k) => {
      G.grid[idx] = { type, star: 1, cd: 0.1 + k * 0.14 };
      save.codex[type] = Math.max(save.codex[type] || 0, 1);
    });
    persist();
    G.enemies = []; G.effects = []; G.parts = []; G.texts = [];
    G.spawnQueue = []; G.spawnNext = 0; G.bossWarned = false;
    G.prepT = 0; G.clearT = 0;
    G.mods = makeMods();
    G.uid = 1; G.selected = -1;
    G.shake = 0; G.flash = 0; G.wallFlash = 0; G.hitstop = 0;
    G.previewHero = null;
    G.tileAtkAt = {};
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
  }

  function hideAllOverlays() {
    [els.titleOverlay, els.chapterOverlay, els.codexOverlay, els.blessingOverlay, els.pauseOverlay, els.gameoverOverlay, els.clearOverlay].forEach((o) => { o.hidden = true; });
    stopPreview();
  }

  function startChapter(idx) {
    hideAllOverlays();
    resetRun(idx);
    save.lastChapter = idx; persist();
    els.app.classList.remove('mode-title');
    resizeCanvas();
    renderGrid();
    updateSelBar();
    updateHud(true);
    updateUltUI();
    audio.resume();
    audio.startBgm();
    audio.duck(false);
    audio.start();
    G.phase = 'playing';
    startWave(1);
  }

  function toTitle() {
    stopPreview();
    hideAllOverlays();
    G.phase = 'title';
    audio.duck(false);
    els.app.classList.add('mode-title');
    els.titleOverlay.hidden = false;
    renderChapters();
    updateTitleUI();
  }

  function updateTitleUI() {
    // nothing dynamic right now beyond i18n; chapter cards re-render on open
  }

  function startFromTitle() {
    let idx = save.lastChapter || 0;
    if (D.CHAPTERS[idx].comingSoon || !isUnlocked(idx)) {
      idx = 0;
      for (let i = 0; i < D.CHAPTERS.length; i++) if (!D.CHAPTERS[i].comingSoon && isUnlocked(i)) idx = i;
    }
    startChapter(idx);
  }

  /* ------------------------------------------------------------------ */
  /* waves                                                               */
  /* ------------------------------------------------------------------ */
  function makeWaveQueue(chapterIdx, wave) {
    const ch = D.CHAPTERS[chapterIdx];
    const q = [];
    const total = 5 + wave;
    let pool;
    if (wave <= 1) pool = ['slime'];
    else if (wave === 2) pool = ['slime', 'goblin'];
    else if (wave === 3) pool = ['slime', 'goblin', 'skeleton'];
    else if (wave === 4) pool = ['goblin', 'skeleton', 'wraith'];
    else if (wave <= 7) pool = ['slime', 'goblin', 'skeleton', 'orc', 'wraith'];
    else pool = ['goblin', 'skeleton', 'orc', 'wraith', 'wraith'];
    const interval = Math.max(0.46, 0.96 - wave * 0.045);
    const rush = [0.08, 0.26, 0.42]; // 웨이브 시작 1초 안에 적 3마리가 전장에 등장
    for (let i = 0; i < total; i++) {
      q.push({ kind: pool[Math.floor(Math.random() * pool.length)], delay: i < rush.length ? rush[i] : interval });
    }
    let bossKind, bossType;
    if (wave >= D.WAVES_PER_CHAPTER) { bossType = 'final'; bossKind = ch.boss; }
    else if (wave === 5) { bossType = 'mini'; bossKind = ch.boss; }
    else { bossType = 'elite'; bossKind = ch.elite; }
    q.push({ kind: bossKind, boss: bossType, delay: 1.0 });
    return q;
  }

  function startWave(n) {
    G.wave = n;
    G.phase = 'playing';
    G.spawnQueue = makeWaveQueue(G.chapter, n);
    G.spawnNext = G.spawnQueue.length ? G.spawnQueue[0].delay : 1.5;
    G.bossWarned = false;
    els.prepStrip.hidden = true;
    showBanner(tr('waveBanner', { n }), 1.1);
    updateHud(true);
  }

  function waveCleared() {
    const bonus = Math.round((18 + G.wave * 2) * G.mods.goldMult);
    G.gold += bonus; G.goldEarned += bonus;
    addUlt(4);
    sfx.waveClear();
    updateHud(true);
    if (G.wave >= D.WAVES_PER_CHAPTER) {
      showBanner(tr('waveClearBanner') + ' +' + bonus + 'G', 0.9, 'clear');
      G.phase = 'clearing'; G.clearT = 0.8;
      return;
    }
    if (D.BLESSING_WAVES.indexOf(G.wave) >= 0 && G.wave < D.WAVES_PER_CHAPTER) {
      G.phase = 'blessing';
      audio.duck(true);
      sfx.blessingOpen();
      offerBlessing();
    } else {
      showBanner(tr('waveClearBanner') + ' +' + bonus + 'G', 1.1, 'clear');
      enterPrep();
    }
  }

  function enterPrep() {
    G.phase = 'prep'; G.prepT = 5.0;
    els.prepStrip.hidden = false;
    els.startWaveBtn.textContent = tr('startNow');
    updatePrepUI();
  }

  function chapterClear() {
    const ch = D.CHAPTERS[G.chapter];
    const pct = G.wallHP / G.wallMax;
    const stars = pct >= 0.8 ? 3 : (pct >= 0.5 ? 2 : 1);
    const st = chapterState(ch.id);
    st.cleared = true; st.stars = Math.max(st.stars || 0, stars); st.bestWave = D.WAVES_PER_CHAPTER;
    save.chapters[ch.id] = st;
    const nextIdx = G.chapter + 1;
    if (nextIdx < D.CHAPTERS.length && !D.CHAPTERS[nextIdx].comingSoon) save.lastChapter = nextIdx;
    persist();
    G.phase = 'clear';
    audio.duck(true);
    sfx.victory();
    // stars animation
    let sh = '';
    for (let i = 1; i <= 3; i++) sh += `<span class="cstar${i <= stars ? ' on' : ''}" style="animation-delay:${0.15 * i}s">★</span>`;
    els.clearStars.innerHTML = sh;
    els.clearSub.textContent = tr('chapterClearSub', { name: chName(G.chapter) });
    els.clearKills.textContent = G.kills;
    els.clearGold.textContent = Math.floor(G.goldEarned);
    els.clearTime.textContent = fmtTime(G.time);
    let maxStar = 0;
    D.HERO_ORDER.forEach((h) => { if ((save.codex[h] || 0) > maxStar) maxStar = save.codex[h]; });
    els.clearMaxStar.textContent = '★' + Math.max(1, maxStar);
    const next = D.CHAPTERS[nextIdx];
    if (next && !next.comingSoon) {
      els.nextChapterBtn.hidden = false;
      els.nextChapterBtn.textContent = tr('nextChapter');
      els.unlockNote.hidden = false;
      els.unlockNote.textContent = '✦ ' + tr('unlockNext', { name: chName(nextIdx) });
    } else {
      els.nextChapterBtn.hidden = true;
      els.unlockNote.hidden = false;
      els.unlockNote.textContent = '✦ ' + tr('allClear');
    }
    els.clearOverlay.hidden = false;
  }

  function gameOver() {
    if (G.phase === 'gameover' || G.phase === 'clear') return;
    G.phase = 'gameover';
    audio.duck(true);
    sfx.defeat();
    const ch = D.CHAPTERS[G.chapter];
    const st = chapterState(ch.id);
    const isNew = G.wave > (st.bestWave || 0);
    st.bestWave = Math.max(st.bestWave || 0, G.wave);
    save.chapters[ch.id] = st;
    persist();
    els.newRecordBadge.hidden = !(isNew && G.wave > 1 && G.kills > 0);
    els.resWave.textContent = tr('chShort', { n: ch.num }) + ' · W' + G.wave;
    els.resKills.textContent = G.kills;
    els.resGold.textContent = Math.floor(G.goldEarned);
    els.resTime.textContent = fmtTime(G.time);
    els.resBest.textContent = tr('bestWave', { n: st.bestWave });
    els.gameoverOverlay.hidden = false;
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
      case 'wall': m.wallBonus += 0.25; G.wallMax = D.WALL_BASE * (1 + m.wallBonus); G.wallHP = Math.min(G.wallMax, G.wallHP + 25); break;
      case 'aoe': m.aoe *= 1.25; break;
      case 'bossdmg': m.bossDmg *= 1.4; break;
      case 'luna': m.luna.atk *= 1.4; m.luna.splash *= 1.15; break;
      case 'popo': m.popo.atk *= 1.35; m.popo.speed *= 1.1; break;
      case 'momo': m.momo.atk *= 1.35; m.momo.splash *= 1.2; break;
      case 'seoli': m.seoli.atk *= 1.35; m.seoli.slowDur *= 1.3; break;
      case 'bounty': G.gold += 70; G.goldEarned += 70; break;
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
    enterPrep();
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
    s += `<img class="hero-img" src="${h.img}" alt="${heroName(type)}" draggable="false">`;
    if (star >= 3) s += '<img class="fx-crown" src="assets/deco/deco-crown.png" alt="" draggable="false">';
    return `<div class="hv hv-${type} t${star}" style="--hc:${h.glow}"><div class="hv-sq">${s}</div></div>`;
  }
  function renderGrid() {
    let html = '';
    for (let i = 0; i < 16; i++) {
      const c = G.grid[i];
      if (!c) { html += `<div class="tile empty" data-i="${i}"></div>`; continue; }
      const h = D.HEROES[c.type];
      html += `<div class="tile occupied t${c.star} hero-${c.type}${G.selected === i ? ' sel' : ''}" data-i="${i}" style="--hc:${h.glow}">
        ${tierInnerHTML(c.type, c.star)}
        <div class="tile-stars" aria-label="★${c.star}">${starStr(c.star)}</div>
      </div>`;
    }
    els.grid.innerHTML = html;
    G.tileAtkAt = {};
  }
  function tileEl(i) { return els.grid.querySelector('.tile[data-i="' + i + '"]'); }

  function summonCost() { return Math.max(8, D.SUMMON_BASE - G.mods.summonDisc); }
  const SELL_VAL = [10, 25, 55, 120, 250];
  function sellValue(c) { return SELL_VAL[c.star - 1] || 10; }

  function discover(type, star) {
    const prev = save.codex[type] || 0;
    if (prev === 0) {
      save.codex[type] = star;
      persist();
      toast(tr('newHero', { name: heroName(type) }), 'gold');
    } else if (star > prev) {
      save.codex[type] = star;
      persist();
    }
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
    const type = D.HERO_ORDER[Math.floor(Math.random() * D.HERO_ORDER.length)];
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
    discover(b.type, nstar);
    sfx.merge(nstar);
    renderGrid();
    updateSelBar();
    fxMerge(toIdx, b.type, nstar);
    toast(tr('mergedToast', { n: nstar, name: heroName(b.type) }), 'gold');
    if (nstar >= 4) { G.shake = Math.max(G.shake, nstar === 5 ? 6 : 3.5); G.flash = Math.max(G.flash, nstar === 5 ? 0.5 : 0.2); }
    return true;
  }

  function handleTap(i) {
    if (G.phase !== 'playing' && G.phase !== 'prep') return;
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
    drag = { id: e.pointerId, from: i, x0: e.clientX, y0: e.clientY, active: false, ghost: null, over: -1 };
    try { els.grid.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    e.preventDefault();
  }
  function onGridMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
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

  function damageEnemy(e, amount, o) {
    if (!e || e.dead) return;
    o = o || {};
    let dmg = amount;
    if (e.isBoss) dmg *= G.mods.bossDmg;
    dmg = Math.max(1, Math.round(dmg));
    e.hp -= dmg;
    e.flash = 1;
    const K = fxK();
    if (!o.silent) {
      const seq = (e._tx = (e._tx || 0) + 1);
      G.texts.push({ x: e.x + ((seq % 3) - 1) * 16 + rnd(-4, 4), y: e.y - e.size * 1.0 - (seq % 2) * 12 - rnd(0, 4), vy: -44, life: 0.9, max: 0.9, text: (o.crit ? '✦' : '') + dmg, col: o.col || (o.crit ? '#ffe066' : '#ffffff'), size: Math.round((o.crit ? 25 : 19) * K), crit: !!o.crit });
      if (G.texts.length > 70) G.texts.shift();
    }
    if (o.spark !== false) {
      addSpark(e.x, e.y - e.size * 0.5, o.col || '#ffe9a8', o.crit ? 6 : 3);
      if (G.effects.length < 90) pushEffect({ type: 'hit', x: e.x + rnd(-8, 8), y: e.y - e.size * 0.5 + rnd(-9, 9), r: o.crit ? 17 : 11, col: o.col || '#ffe9a8', t: 0, dur: 0.24 });
      if (o.crit) burst(e.x, e.y - e.size * 0.5, [o.col || '#ffe066', '#ffffff', '#ffe066'], 5, false);
    }
    if (o.crit) sfx.crit();
    if (e.hp <= 0) killEnemy(e, o);
  }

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
    let dmg = st.dmg * sm * m.atk;
    let cd = st.cd;
    let splash = st.splash;
    let shots = 1, slow = st.slow || 0, slowDur = st.slowDur || 0, freeze = 0;
    if (cell.type === 'luna') {
      splash *= (1 + (s >= 3 ? 0.2 : 0) + (s >= 5 ? 0.5 : 0)) * m.luna.splash;
      dmg *= m.luna.atk;
    } else if (cell.type === 'popo') {
      shots = s >= 5 ? 3 : (s >= 3 ? 2 : 1);
      dmg *= m.popo.atk;
      cd /= m.popo.speed;
    } else if (cell.type === 'momo') {
      splash *= (1 + (s >= 3 ? 0.15 : 0) + (s >= 5 ? 0.35 : 0)) * m.momo.splash;
      dmg *= m.momo.atk;
    } else if (cell.type === 'seoli') {
      dmg *= m.seoli.atk;
      slowDur *= m.seoli.slowDur;
      slow = s >= 3 ? 0.55 : 0.5;
      if (s >= 5) { slow = 0.62; freeze = 0.25; shots = 3; }
    }
    splash *= m.aoe;
    cd /= m.atkspeed;
    return { dmg, cd: Math.max(0.12, cd), splash, shots, slow, slowDur, freeze };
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

  function animTile(i) {
    const elT = tileEl(i);
    if (!elT) return;
    elT.classList.remove('atk'); void elT.offsetWidth; elT.classList.add('atk');
  }

  function heroAttack(idx, cell) {
    const stats = heroStats(cell);
    const col = idx % 4;
    const type = cell.type;
    const crit = Math.random() < G.mods.crit;
    const dmg = stats.dmg * (crit ? G.mods.critMult : 1);
    const x0 = laneX(col), y0 = CH - WALL_H + 3;
    if (type === 'luna') {
      const t = pickTargets(col, 1)[0]; if (!t) return false;
      const ty = t.y - t.size * 0.44, r = stats.splash;
      pushEffect({ type: 'slash', x: t.x, y: ty, r: r * 1.05, t: 0, dur: 0.46 });
      pushEffect({ type: 'cast', x: x0, y: y0, col: '#ffd166', t: 0, dur: 0.3 });
      burst(t.x, ty, ['#ffe9a8', '#fff6d8', '#ffd166'], 7, false);
      for (const e of G.enemies) {
        if (e.dead) continue;
        const rr = r + e.size * 0.34;
        if (dist2(e.x, e.y - e.size * 0.42, t.x, ty) <= rr * rr) damageEnemy(e, dmg, { crit, col: '#ffe08a' });
      }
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
          G.shake = Math.max(G.shake, 4.5);
          sfx.explosion();
          burst(tx, ty, ['#ffd166', '#d7a8ff', '#ffffff', '#ffe9a8'], 16, true);
          let firstHit = null;
          for (const e of G.enemies) {
            if (e.dead) continue;
            const rr = r + e.size * 0.34;
            if (dist2(e.x, e.y - e.size * 0.42, tx, ty) <= rr * rr) { if (!firstHit) firstHit = e; damageEnemy(e, dmg, { crit, col: '#d7a8ff' }); }
          }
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
          type: 'ice', x: tx, y: ty, r, t: -k * 0.05, dur: 0.45,
          onEnd: () => {
            sfx.ice();
            for (const e of G.enemies) {
              if (e.dead) continue;
              const rr = r + e.size * 0.34;
              if (dist2(e.x, e.y - e.size * 0.42, tx, ty) <= rr * rr) {
                damageEnemy(e, dmg, { crit, col: '#9fe6ff' });
                if (!e.dead) {
                  e.slowAmt = Math.max(e.slowAmt || 0, stats.slow);
                  e.slowT = Math.max(e.slowT || 0, stats.slowDur);
                  if (stats.freeze) e.stunT = Math.max(e.stunT || 0, stats.freeze);
                }
              }
            }
            addSpark(tx, ty, '#bff0ff', 6);
            burst(tx, ty, ['#bff0ff', '#ffffff', '#8fe6ff'], 6, false);
          }
        });
      });
      return true;
    }
    return false;
  }

  function updateHeroes(dt) {
    for (let i = 0; i < 16; i++) {
      const cell = G.grid[i];
      if (!cell) continue;
      cell.cd -= dt;
      if (cell.cd > 0) continue;
      if (G.phase !== 'playing') { cell.cd = 0; continue; }
      const fired = heroAttack(i, cell);
      if (fired) {
        const st = heroStats(cell);
        cell.cd = st.cd;
        animTile(i);
      } else {
        cell.cd = 0;
      }
    }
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
      damageEnemy(e, dd, { col: '#ffe066', crit: true });
    });
    if (!targets.length) pushEffect({ type: 'ultRing', x: CW / 2, y: CH * 0.5, t: 0, dur: 0.7 });
    updateUltUI();
  }

  /* ------------------------------------------------------------------ */
  /* spawning                                                            */
  /* ------------------------------------------------------------------ */
  function spawnEnemy(item) {
    const ch = D.CHAPTERS[G.chapter], def = D.MONSTERS[item.kind], wave = G.wave;
    const wm = 1 + 0.36 * (wave - 1) + 0.035 * (wave - 1) * (wave - 1);
    // chapter difficulty ramps in over the first waves (0.5 → 1.05) so later chapters don't wall-slam wave 1
    const chEff = 1 + (ch.hpMult - 1) * Math.min(1.05, 0.5 + 0.055 * wave);
    let hp = def.hp * chEff * wm;
    let size = def.size * sizeK(), spd = def.spd, dmg = def.dmg * ch.dmgMult, gold = def.gold;
    let isBoss = false, bossType = null, nameKey = null;
    let lane = Math.floor(Math.random() * 4);
    const bossChill = (1 + (ch.hpMult - 1) * 0.65) / chEff; // bosses ramp softer than regulars in later chapters
    if (item.boss === 'final') { isBoss = true; bossType = 'final'; hp *= 3.0 * bossChill; size *= 1.1; gold = 70; nameKey = def.id; lane = 1 + Math.floor(Math.random() * 2); }
    else if (item.boss === 'mini') { isBoss = true; bossType = 'mini'; hp *= 2.0 * bossChill; size *= 0.72; gold = 36; nameKey = def.id; lane = 1 + Math.floor(Math.random() * 2); }
    else if (item.boss === 'elite') { isBoss = true; bossType = 'elite'; hp *= (wave <= 2 ? 2.2 : 3.0 + 0.3 * wave); size *= 1.24; gold = Math.round(gold * 3); dmg *= 1.5; nameKey = ['elite', 'elite2', 'elite3'][G.chapter] || 'elite'; }
    // y는 적의 발끝 좌표(스프라이트는 [y-size, y]). 화면 맨 위 밖이 아니라 상단 전장 안에 등장시킨다.
    const spawnY = Math.min(size * 0.95 + 34, wallTopY() * (isBoss ? 0.5 : 0.64));
    const e = {
      uid: G.uid++, kind: item.kind, lane, x: laneX(lane) + (isBoss ? 0 : rnd(-9, 9)), y: spawnY,
      hp, maxHp: hp, spd, dmg, size, gold, isBoss, bossType, nameKey,
      slowT: 0, slowAmt: 0, stunT: 0, flash: 0, atkT: 0, atkCd: def.atkCd * (isBoss ? 1.15 : 1), spawnT: SPAWN_T,
      phase: Math.random() * 6.28, dead: false, bump: 0
    };
    G.enemies.push(e);
    pushEffect({ type: 'spawn', x: e.x, y: spawnY, r: size * 0.66, t: 0, dur: 0.5 });
    if (isBoss) {
      const nm = bossName(nameKey) + (bossType === 'mini' ? ' (mini)' : '');
      showBanner('⚠ ' + nm + ' · ' + tr('bossIncoming') + ' ⚠', 1.25, 'boss');
      sfx.bossHorn();
      G.shake = Math.max(G.shake, 5);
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
    updateEnemies(dt);
    updateHeroes(dt);
    simulateEffects(dt);
    updateParticles(dt);
    updateTexts(dt);

    if (G.phase === 'prep') {
      G.prepT -= dt;
      updatePrepUI();
      if (G.prepT <= 0) startWave(G.wave + 1);
    }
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
      if (e.bump > 0) e.bump -= dt;
      if (e.spawnT > 0) { e.spawnT = Math.max(0, e.spawnT - dt); continue; }
      if (e.slowT > 0) { e.slowT -= dt; if (e.slowT <= 0) { e.slowT = 0; e.slowAmt = 0; } }
      if (e.stunT > 0) { e.stunT -= dt; continue; }
      if (e.y < wy) {
        const spd = e.spd * (1 - (e.slowT > 0 ? e.slowAmt : 0));
        e.y += spd * dt;
        if (e.y > wy) e.y = wy;
      }
      if (e.y >= wy - 14) {
        e.atkT += dt;
        if (e.atkT >= e.atkCd) { e.atkT = 0; e.bump = 0.22; damageWall(e.dmg); }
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
    if (G.parts.length > 220) G.parts.splice(0, G.parts.length - 220);
  }
  function updateTexts(dt) {
    for (const t of G.texts) { t.life -= dt; t.y += t.vy * dt; t.vy *= 0.94; if (t.y < 28) t.y = 28; }
    if (G.texts.length && G.texts[0].life <= 0) G.texts = G.texts.filter((t) => t.life > 0);
  }

  /* ------------------------------------------------------------------ */
  /* canvas rendering                                                    */
  /* ------------------------------------------------------------------ */
  const twinkle = [];
  for (let i = 0; i < 26; i++) twinkle.push({ x: Math.random(), y: Math.random() * 0.62, r: rnd(0.7, 1.9), ph: Math.random() * 6.28, sp: rnd(1.2, 2.8) });

  function drawBg() {
    const ctx = els.ctx;
    const im = IMG[D.CHAPTERS[G.chapter].bg];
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
    // soft dark top (HUD readability) + bottom behind wall
    let g2 = ctx.createLinearGradient(0, 0, 0, 74);
    g2.addColorStop(0, 'rgba(6,5,26,.72)'); g2.addColorStop(1, 'rgba(6,5,26,0)');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, CW, 74);
    g2 = ctx.createLinearGradient(0, CH - 78, 0, CH);
    g2.addColorStop(0, 'rgba(6,5,26,0)'); g2.addColorStop(1, 'rgba(6,5,26,.55)');
    ctx.fillStyle = g2; ctx.fillRect(0, CH - 78, CW, 78);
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
    const cx = e.x, cy = e.y - h * 0.5 * sc + bob + bump * 0.4;
    // 어두운 배경 위에서도 적이 또렷하게 떠 보이도록 뒤에 어두운 후광
    const hw = Math.max(w, h) * 0.8;
    ctx.save(); ctx.globalAlpha = 0.95;
    ctx.drawImage(getHalo(), cx - hw, cy - hw, hw * 2, hw * 2);
    ctx.restore();
    // shadow
    ctx.save();
    ctx.globalAlpha = 0.34; ctx.fillStyle = '#04031a';
    ctx.beginPath(); ctx.ellipse(e.x, Math.min(e.y, wallTopY()) - 1, w * 0.32 * sc, Math.max(3, w * 0.09 * sc), 0, 0, 6.283); ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(cx, cy);
    if (e.bump > 0) { const k = Math.sin((0.22 - e.bump) / 0.22 * Math.PI); ctx.translate(0, k * 4); ctx.scale(1 + k * 0.04, 1 - k * 0.04); }
    ctx.scale(sc, sc);
    ctx.drawImage(im, -w / 2, -h / 2, w, h);
    if (e.slowT > 0) {
      const ci = tintedSprite(def.img, '#7fe0ff');
      if (ci) { ctx.save(); ctx.globalAlpha = 0.42; ctx.drawImage(ci, -w / 2, -h / 2, w, h); ctx.restore(); }
    }
    if (e.flash > 0) {
      const wi = tintedSprite(def.img, '#ffffff');
      if (wi) { ctx.save(); ctx.globalAlpha = Math.min(0.82, e.flash * 1.15); ctx.drawImage(wi, -w / 2, -h / 2, w, h); ctx.restore(); }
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
    // small hp bar for regular damaged enemies
    if (!e.isBoss && e.hp < e.maxHp) {
      const bw = Math.min(36, Math.max(22, w * 0.62)), bx = e.x - bw / 2, by = e.y - h - 9;
      ctx.fillStyle = 'rgba(8,6,30,.8)'; ctx.fillRect(bx - 1, by - 1, bw + 2, 5);
      const ratio = clamp(e.hp / e.maxHp, 0, 1);
      ctx.fillStyle = ratio > 0.5 ? '#6be675' : (ratio > 0.25 ? '#ffd166' : '#ff6b6b');
      ctx.fillRect(bx, by, bw * ratio, 3);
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

  function drawEffect(ctx, ef, t) {
    const p = clamp(ef.t / ef.dur, 0, 1);
    const K = fxK();
    if (ef.type === 'slash') {
      const R = (ef.r || 48) * K * 1.15;
      ctx.save(); ctx.translate(ef.x, ef.y);
      const ga = 1 - p;
      glowDisc(ctx, 0, 0, R * (0.95 + 0.3 * easeOut(p)), `rgba(255,240,180,${0.32 * ga})`, 'rgba(255,190,60,0)');
      // 퍼지는 충격 링
      ctx.globalAlpha = ga * 0.9;
      ctx.strokeStyle = 'rgba(255,228,150,.95)'; ctx.lineWidth = 3.5 * (1 - p) + 1;
      ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(0, 0, R * (0.6 + 0.7 * easeOut(p)), 0, 6.283); ctx.stroke();
      // 회전하는 별빛 검기 4갈래 — 속이 비어 있어 적이 가려지지 않는다
      ctx.lineCap = 'round';
      const rot = p * 5.4;
      const rr = R * (0.9 + 0.1 * Math.sin(p * Math.PI));
      for (let k = 0; k < 4; k++) {
        const a0 = rot + k * Math.PI / 2, a1 = a0 + 1.22;
        ctx.shadowBlur = 12;
        ctx.globalAlpha = 0.5 * (1 - p * p);
        ctx.strokeStyle = 'rgba(255,170,40,.9)'; ctx.lineWidth = 12 * (1 - p) + 4;
        ctx.beginPath(); ctx.arc(0, 0, rr, a0, a1); ctx.stroke();
        ctx.globalAlpha = 1 - p * p;
        ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 6.5 * (1 - p) + 2.4;
        ctx.beginPath(); ctx.arc(0, 0, rr, a0, a1); ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#fffbe8'; ctx.lineWidth = 2.6 * (1 - p) + 0.9;
        ctx.beginPath(); ctx.arc(0, 0, rr, a0, a1); ctx.stroke();
      }
      // 중심 별섬광
      ctx.globalAlpha = Math.pow(1 - p, 1.4);
      ctx.fillStyle = '#fff6d8'; ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 16;
      starPath(ctx, 0, 0, 4, R * (0.38 + 0.45 * easeOut(p)), R * 0.1, rot * 0.7); ctx.fill();
      ctx.restore();
    } else if (ef.type === 'hit') {
      const r = (ef.r || 14) * K * (0.55 + 0.9 * easeOut(p));
      ctx.save(); ctx.translate(ef.x, ef.y); ctx.globalAlpha = 1 - p;
      ctx.fillStyle = '#ffffff';
      starPath(ctx, 0, 0, 4, r, r * 0.24, p * 1.3); ctx.fill();
      ctx.strokeStyle = ef.col || '#ffe9a8'; ctx.lineWidth = 3 * (1 - p) + 0.8;
      ctx.beginPath(); ctx.arc(0, 0, r * 1.2, 0, 6.283); ctx.stroke();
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
    ctx.save();
    if (sh > 0) ctx.translate(rnd(-sh, sh), rnd(-sh, sh));
    drawBg();
    drawTwinkle(t);
    // 등장 포탈·디버프류는 적 뒤에
    for (const ef of G.effects) if (ef.type === 'spawn') drawEffect(ctx, ef, t);
    // enemies sorted by y (further back first)
    const list = G.enemies.slice().sort((a, b) => a.y - b.y);
    for (const e of list) drawEnemy(e, t);
    // projectiles first, then other fx
    for (const ef of G.effects) if (ef.type === 'arrow') drawEffect(ctx, ef, t);
    for (const ef of G.effects) if (ef.type !== 'arrow' && ef.type !== 'spawn') drawEffect(ctx, ef, t);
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
      if (G.clearT <= 0) chapterClear();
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
    if (!els.chapterOverlay.hidden) renderChapters();
    if (!els.codexOverlay.hidden) {
      renderCodex();
      const openBtn = els.heroDetail.querySelector('.hd-back');
      if (openBtn && !els.heroDetail.hidden) { const cur = openHeroId; if (cur) openHeroDetail(cur); }
    }
    if (G.phase === 'blessing' && !els.blessingOverlay.hidden) offerBlessing();
    if (G.phase === 'prep') updatePrepUI();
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
    els.chapterBtn.addEventListener('click', openChapterSelect);
    els.codexBtn.addEventListener('click', openCodex);
    els.chapterClose.addEventListener('click', () => { els.chapterOverlay.hidden = true; });
    els.codexClose.addEventListener('click', closeCodex);

    els.chapterList.addEventListener('click', (e) => {
      const card = e.target.closest('.chapter-card'); if (!card) return;
      const i = +card.dataset.ch;
      const ch = D.CHAPTERS[i];
      if (ch.comingSoon) { toast(tr('comingSoonBadge')); audio.deny(); return; }
      if (!isUnlocked(i)) { toast(tr('lockedHint')); audio.deny(); return; }
      els.chapterOverlay.hidden = true;
      startChapter(i);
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
    els.ultBtn.addEventListener('click', fireUlt);
    els.sellBtn.addEventListener('click', sellSelected);
    els.cancelSelBtn.addEventListener('click', () => { clearSelection(); renderGrid(); updateSelBar(); audio.select(); });
    els.startWaveBtn.addEventListener('click', () => { if (G.phase === 'prep') { G.prepT = 0; startWave(G.wave + 1); } });

    // blessing
    els.blessingCards.addEventListener('click', (e) => {
      const card = e.target.closest('.bless-card'); if (!card) return;
      chooseBlessing(card.dataset.b);
    });

    // pause modal
    els.resumeBtn.addEventListener('click', resumeGame);
    els.restartBtn.addEventListener('click', () => { els.pauseOverlay.hidden = true; resetRun(G.chapter); startChapter(G.chapter); });
    els.toTitleBtn.addEventListener('click', toTitle);

    // gameover modal
    els.retryBtn.addEventListener('click', () => startChapter(G.chapter));
    els.goTitleBtn.addEventListener('click', toTitle);

    // clear modal
    els.nextChapterBtn.addEventListener('click', () => {
      const nx = G.chapter + 1;
      if (nx < D.CHAPTERS.length && !D.CHAPTERS[nx].comingSoon && isUnlocked(nx)) startChapter(nx); else toTitle();
    });
    els.clearRetryBtn.addEventListener('click', () => startChapter(G.chapter));
    els.clearTitleBtn.addEventListener('click', toTitle);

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
  window.__SB = {
    snapshot() {
      const maxStar = {}; D.HERO_ORDER.forEach((h) => { maxStar[h] = save.codex[h] || 0; });
      return {
        phase: G.phase, chapter: G.chapter, wave: G.wave, gold: Math.floor(G.gold), goldEarned: Math.floor(G.goldEarned),
        wallHP: Math.round(G.wallHP * 10) / 10, wallMax: G.wallMax, kills: G.kills, time: Math.round(G.time * 10) / 10,
        ult: Math.round(G.ult * 10) / 10, enemies: G.enemies.length, queue: G.spawnQueue.length,
        grid: G.grid.map((c) => (c ? { type: c.type, star: c.star } : null)),
        selected: G.selected, lang: lang(), save: JSON.parse(JSON.stringify(save)), audio: audio.snapshot(),
        canvas: { w: CW, h: CH, wallY: WALL_Y, dpr: DPR },
        enemyList: G.enemies.map((e) => ({ kind: e.kind, x: Math.round(e.x), y: Math.round(e.y), size: Math.round(e.size), hp: Math.round(e.hp), boss: e.isBoss ? e.bossType : null })),
        fx: G.effects.map((e) => e.type), texts: G.texts.length,
        mods: { atk: G.mods.atk, atkspeed: G.mods.atkspeed, crit: G.mods.crit, bolt: G.mods.bolt, stacks: Object.assign({}, G.mods.stacks) }
      };
    },
    debug: {
      giveGold(n) { G.gold += n; updateHud(true); },
      addHero(type, star, i) { G.grid[i] = { type, star, cd: 0.2 }; discover(type, star); renderGrid(); updateSelBar(); },
      killAll() { G.enemies.forEach((e) => { e.hp = 0; killEnemy(e); }); G.enemies = []; G.spawnQueue = []; updateHud(true); },
      skipPrep() { if (G.phase === 'prep') { G.prepT = 0; startWave(G.wave + 1); } },
      setTimeScale(x) { G.timeScale = x; },
      fillUlt() { G.ult = 100; updateUltUI(); },
      setWall(n) { G.wallHP = n; updateHud(true); },
      unlockAll() {
        D.CHAPTERS.forEach((ch) => { if (!ch.comingSoon) save.chapters[ch.id] = { bestWave: 10, stars: 3, cleared: true }; });
        D.HERO_ORDER.forEach((h) => { save.codex[h] = 5; });
        save.lastChapter = 1; persist();
      },
      resetSave() { save = { lang: 'ko', bgm: true, sfx: true, codex: {}, chapters: {}, lastChapter: 0 }; persist(); },
      tapCell(i) { handleTap(i); },
      spawnBoss() { spawnEnemy({ kind: D.CHAPTERS[G.chapter].boss, boss: 'final' }); },
      stageEnemies(list) {
        const wy = wallTopY();
        (list || []).forEach((it, i) => {
          spawnEnemy({ kind: it.kind });
          const e = G.enemies[G.enemies.length - 1];
          e.spawnT = 0;
          e.lane = it.lane != null ? it.lane : (i % 4);
          e.x = laneX(e.lane) + rnd(-6, 6);
          e.y = wy * (it.y != null ? it.y : 0.3 + 0.1 * (i % 5));
          if (it.hp) { e.maxHp = it.hp; e.hp = Math.round(it.hp * (it.hpPct != null ? it.hpPct : 0.85)); }
        });
      }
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
    applyI18n();
    renderChapters();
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
