/* 별빛 용병단 v3.5 — ✨ 별빛 소환 제단 (풀스크린 뽑기)
   · 회전하는 황금 마법진 제단 + 중앙 소환 수정 + 별가루 → ①기 모으기 ②등급 예고 폭발 ③카드 공개
   · 등급: N / R / SR(보라 번개) / SSR(황금 기둥·깃털 샤워) / UR(무지개 프리즘·충격파)
   · 확률표는 실제 난수 테이블과 단일 소스(POOL) — 투명 공개. 100% 무료 재화(골드·다이아)만 사용. */
(function () {
  'use strict';
  const T = {
    ko: {
      sumTitle: '별빛 소환 제단', sumSub: '별의 문이 열린다 — 운명의 동료를 소환하세요',
      sum1: '1회 소환', sum10: '10회 소환', sumFree: '무료 {a}/{b}', sumCostGem: '{n} 💎',
      sumPity: 'SSR 확정까지 {n}회', sumPityMax: '다음 소환 SSR 확정!', sumRates: '확률표', sumClose: '닫기',
      sumCharging: '별빛을 모으는 중…', sumSkip: '건너뛰기 ▶', sumFlipAll: '모두 열기', sumTapFlip: '카드를 탭해서 뒤집어 보세요!',
      sumNoGems: '별빛 보석이 부족해요!', sumDaily: '매일 무료 3회 (자정 초기화)',
      rarN: '일반', rarR: '레어', rarSR: 'SR', rarSSR: 'SSR', rarUR: 'UR',
      ratesTitle: '소환 확률표 (단일 소스)', ratesNote: '50회 이내 SSR 이상 확정 · 100회 이내 UR 확정 · 10회 소환은 SR 이상 1장 보장. 모든 확률은 실제 소환 난수와 동일합니다.',
      ratesPity: '천장: SSR 이상 {n}/50 · UR {u}/100',
      rwGold: '골드', rwGem: '별빛 보석', rwTicket: '★2 소환권', rwFrame: '별빛 프레임', rwFeather: '성광 깃털', rwHero: '{name} ★2 영웅', rwHeroMax: '{name} ★3 영웅!', rwBless: '별빛 여신의 축복', rwShard: '{name} 조각',
      sumBest: '최고 등급', sumNew: 'NEW!'
    },
    en: {
      sumTitle: 'Starlight Summon Altar', sumSub: 'The gate of stars opens — summon your destined allies',
      sum1: 'Summon ×1', sum10: 'Summon ×10', sumFree: 'Free {a}/{b}', sumCostGem: '{n} 💎',
      sumPity: 'SSR guaranteed in {n}', sumPityMax: 'Next summon is SSR guaranteed!', sumRates: 'Rates', sumClose: 'Close',
      sumCharging: 'Gathering starlight…', sumSkip: 'Skip ▶', sumFlipAll: 'Flip All', sumTapFlip: 'Tap a card to flip it!',
      sumNoGems: 'Not enough starlight gems!', sumDaily: '3 free daily (resets at midnight)',
      rarN: 'Normal', rarR: 'Rare', rarSR: 'SR', rarSSR: 'SSR', rarUR: 'UR',
      ratesTitle: 'Summon Rates (single source)', ratesNote: 'SSR+ guaranteed within 50 · UR within 100 · a 10-pull guarantees at least one SR+. All rates match the real RNG.',
      ratesPity: 'Pity: SSR+ {n}/50 · UR {u}/100',
      rwGold: 'Gold', rwGem: 'Starlight Gems', rwTicket: '★2 Summon Ticket', rwFrame: 'Starlight Frame', rwFeather: 'Starlight Feather', rwHero: '{name} ★2 Hero', rwHeroMax: '{name} ★3 Hero!', rwBless: 'Blessing of the Star Goddess', rwShard: '{name} Shard',
      sumBest: 'Best rarity', sumNew: 'NEW!'
    },
    ja: {
      sumTitle: '星明かり召喚祭壇', sumSub: '星の門が開く — 運命の仲間を召喚しよう',
      sum1: '1回召喚', sum10: '10回召喚', sumFree: '無料 {a}/{b}', sumCostGem: '{n} 💎',
      sumPity: 'SSR確定まで {n}回', sumPityMax: '次の召喚はSSR確定！', sumRates: '確率表', sumClose: '閉じる',
      sumCharging: '星明かりを集めています…', sumSkip: 'スキップ ▶', sumFlipAll: 'すべて開く', sumTapFlip: 'カードをタップしてめくろう！',
      sumNoGems: '星明かりの宝石が足りません！', sumDaily: '毎日無料3回（0時リセット）',
      rarN: 'ノーマル', rarR: 'レア', rarSR: 'SR', rarSSR: 'SSR', rarUR: 'UR',
      ratesTitle: '召喚確率表（単一ソース）', ratesNote: '50回以内にSSR以上確定 · 100回以内にUR確定 · 10回召喚はSR以上1枚保証。確率は実際の乱数と同一です。',
      ratesPity: '天井: SSR以上 {n}/50 · UR {u}/100',
      rwGold: 'ゴールド', rwGem: '星明かりの宝石', rwTicket: '★2召喚券', rwFrame: '星明かりフレーム', rwFeather: '星明かりの羽根', rwHero: '{name} ★2 ヒーロー', rwHeroMax: '{name} ★3 ヒーロー！', rwBless: '星の女神の祝福', rwShard: '{name} の欠片',
      sumBest: '最高レア', sumNew: 'NEW!'
    }
  };
  Object.keys(T).forEach(function (l) { if (window.SB_I18N && window.SB_I18N[l]) Object.assign(window.SB_I18N[l], T[l]); });

  // 단일 소스 확률표 (%)
  const POOL = [
    { r: 'UR', w: 0.4 }, { r: 'SSR', w: 3.6 }, { r: 'SR', w: 11.0 }, { r: 'R', w: 30.0 }, { r: 'N', w: 55.0 }
  ];
  const FREE_PER_DAY = 3, COST1 = 30, COST10 = 260, PITY_SSR = 50, PITY_UR = 100;
  const RANK = { N: 0, R: 1, SR: 2, SSR: 3, UR: 4 };

  let bridge = null, els = null, busy = false, phase = 'idle', results = [], revealed = 0, timers = [], pendingN = 0, lastPullBest = 'N';
  let forcedRarities = null, cutinT = null;

  function tr(k, vars) {
    const L = bridge ? bridge.lang() : 'ko';
    let s = (window.SB_I18N[L] && window.SB_I18N[L][k] != null) ? window.SB_I18N[L][k] : (window.SB_I18N.ko[k] != null ? window.SB_I18N.ko[k] : k);
    if (vars) for (const v in vars) s = s.replace(new RegExp('\\{' + v + '\\}', 'g'), vars[v]);
    return s;
  }
  function today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function sumState() {
    const s = bridge.getSave();
    if (!s.summon) s.summon = { date: '', freeUsed: 0, pity: 0, total: 0 };
    if (s.summon.date !== today()) { s.summon.date = today(); s.summon.freeUsed = 0; }
    return s.summon;
  }
  function freeLeft() { const st = sumState(); return Math.max(0, FREE_PER_DAY - (st.freeUsed || 0)); }

  function pickRarity(st) {
    // 디버그·스크린샷용 강제 등급 큐 (천장 수치는 그대로 반영)
    if (forcedRarities && forcedRarities.length) {
      const r = forcedRarities.shift();
      if (r === 'UR') { st.pityUR = 0; st.pity = 0; }
      else if (r === 'SSR') { st.pity = 0; st.pityUR = (st.pityUR || 0) + 1; }
      else { st.pity = (st.pity || 0) + 1; st.pityUR = (st.pityUR || 0) + 1; }
      return r;
    }
    // 천장: UR 100회, SSR 50회 이내 확정
    st.pity = (st.pity || 0) + 1;
    st.pityUR = (st.pityUR || 0) + 1;
    if (st.pityUR >= PITY_UR) { st.pityUR = 0; st.pity = 0; return 'UR'; }
    if (st.pity >= PITY_SSR) {
      st.pity = 0;
      if (Math.random() < 0.12) { st.pityUR = 0; return 'UR'; }
      return 'SSR';
    }
    const tot = POOL.reduce((a, p) => a + p.w, 0);
    let x = Math.random() * tot;
    for (const p of POOL) { x -= p.w; if (x <= 0) { if (p.r === 'UR') st.pityUR = 0; if (p.r === 'SSR' || p.r === 'UR') st.pity = 0; return p.r; } }
    return 'N';
  }

  function unlockedHeroes() { return bridge.unlockedHeroList ? bridge.unlockedHeroList() : ['luna', 'popo', 'momo', 'seoli']; }
  function rollReward(rarity) {
    const s = bridge.getSave();
    const heroes = unlockedHeroes();
    const h = heroes[Math.floor(Math.random() * heroes.length)];
    const nm = bridge.heroName(h);
    const img = window.SB_DATA.HEROES[h].img;
    const U = function (n) { return 'ui:' + n; };
    if (rarity === 'UR') {
      const pick = Math.random();
      if (pick < 0.45) { bridge.addGems(200); bridge.addTicket(2); bridge.addFeather(8); return { r: 'UR', art: U('icon-rune.png'), title: tr('rwBless'), sub: tr('rwGem') + ' +200 · ' + tr('rwTicket') + ' ×2 · ' + tr('rwFeather') + ' +8', applied: true }; }
      if (pick < 0.8) { bridge.setFreeHero(h); return { r: 'UR', art: 'img:' + img, title: tr('rwHeroMax', { name: nm }), sub: tr('rwTicket') + ' ×2 · ' + tr('rwFeather') + ' +5', applied: true, bonus: function () { bridge.addTicket(2); bridge.addFeather(5); } }; }
      bridge.addGems(120); bridge.addFeather(10); return { r: 'UR', art: U('icon-feather.png'), title: tr('rwBless'), sub: tr('rwGem') + ' +120 · ' + tr('rwFeather') + ' +10', applied: true };
    }
    if (rarity === 'SSR') {
      const pick = Math.random();
      if (pick < 0.3) { bridge.setFreeHero(h); return { r: 'SSR', art: 'img:' + img, title: tr('rwHero', { name: nm }), sub: '★2', applied: true }; }
      if (pick < 0.6) { bridge.addGems(60); return { r: 'SSR', art: U('icon-diamond.png'), title: tr('rwGem'), sub: '+60', applied: true }; }
      if (pick < 0.78) { bridge.addTicket(1); return { r: 'SSR', art: U('icon-ticket.png'), title: tr('rwTicket'), sub: '×1', applied: true }; }
      if (pick < 0.9) { bridge.addFrame(); return { r: 'SSR', art: U('icon-frame.png'), title: tr('rwFrame'), sub: '', applied: true }; }
      bridge.addFeather(5); return { r: 'SSR', art: U('icon-feather.png'), title: tr('rwFeather'), sub: '+5', applied: true };
    }
    if (rarity === 'SR') {
      const pick = Math.random();
      if (pick < 0.3) { bridge.addGems(18); return { r: 'SR', art: U('icon-diamond.png'), title: tr('rwGem'), sub: '+18', applied: true }; }
      if (pick < 0.5) { bridge.addTicket(1); return { r: 'SR', art: U('icon-ticket.png'), title: tr('rwTicket'), sub: '×1', applied: true }; }
      if (pick < 0.75) { bridge.addGold(150); return { r: 'SR', art: U('icon-coin.png'), title: tr('rwGold'), sub: '+150', applied: true }; }
      if (pick < 0.9) { bridge.addFeather(2); return { r: 'SR', art: U('icon-feather.png'), title: tr('rwFeather'), sub: '+2', applied: true }; }
      return { r: 'SR', art: U('icon-shard.png'), title: tr('rwShard', { name: nm }), sub: tr('rwGem') + ' +8', applied: true, bonus: function () { bridge.addGems(8); } };
    }
    if (rarity === 'R') {
      const pick = Math.random();
      if (pick < 0.5) { bridge.addGold(80); return { r: 'R', art: U('icon-coin.png'), title: tr('rwGold'), sub: '+80', applied: true }; }
      if (pick < 0.85) { bridge.addGems(5); return { r: 'R', art: U('icon-diamond.png'), title: tr('rwGem'), sub: '+5', applied: true }; }
      bridge.addFeather(1); return { r: 'R', art: U('icon-feather.png'), title: tr('rwFeather'), sub: '+1', applied: true };
    }
    const g = 20 + Math.floor(Math.random() * 4) * 10;
    bridge.addGold(g);
    return { r: 'N', art: 'ui:icon-coin.png', title: tr('rwGold'), sub: '+' + g, applied: true };
  }

  function applyReward(r) {
    if (r.bonus) { try { r.bonus(); } catch (e) { /* ignore */ } }
    bridge.persist();
  }

  /* ---------------- UI ---------------- */
  function shellHTML() {
    return `
      <div class="sum-sky" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <header class="sum-top">
        <button type="button" class="close-btn sum-close" id="sumClose" aria-label="Close">✕</button>
        <div class="sum-wallet">
          <span class="sum-wal sum-wal-gold"><span aria-hidden="true">🪙</span> <b id="sumGold">0</b></span>
          <span class="sum-wal sum-wal-gem"><span aria-hidden="true">💎</span> <b id="sumGem">0</b></span>
        </div>
        <button type="button" class="sum-rates-btn" id="sumRatesBtn">📜 <span>확률표</span></button>
      </header>
      <div class="sum-pity">
        <div class="sum-pity-row"><span id="sumPityTxt">SSR 확정까지 50회</span><span id="sumPityUr">UR 0/100</span></div>
        <div class="sum-pity-bar"><i id="sumPityFill"></i></div>
      </div>
      <div class="sum-stage" id="sumStage">
        <div class="sum-flash" id="sumFlash"></div>
        <div class="sum-altar" id="sumAltar">
          <div class="sum-ring sum-ring-a"></div>
          <div class="sum-ring sum-ring-b"></div>
          <div class="sum-ring sum-ring-c"></div>
          <div class="sum-runes" id="sumRunes"></div>
          <div class="sum-pillar" id="sumPillar"></div>
          <div class="sum-crystal" id="sumCrystal">
            <svg viewBox="0 0 120 160" aria-hidden="true">
              <defs>
                <linearGradient id="crA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffbe8"/><stop offset=".45" stop-color="#ffe08a"/><stop offset="1" stop-color="#b46bff"/></linearGradient>
                <linearGradient id="crB" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#7b4dff"/><stop offset="1" stop-color="#e6c2ff"/></linearGradient>
              </defs>
              <polygon points="60,4 104,56 84,150 60,132 36,150 16,56" fill="url(#crA)" stroke="#fff6d0" stroke-width="3"/>
              <polygon points="60,4 104,56 84,150 60,132" fill="url(#crB)" opacity=".55"/>
              <polygon points="60,4 16,56 36,150 60,132" fill="#ffffff" opacity=".28"/>
              <path d="M60 4 L60 132 M16 56 L104 56" stroke="#fffbe8" stroke-width="2" opacity=".65" fill="none"/>
              <polygon points="60,34 70,58 60,84 50,58" fill="#ffffff" opacity=".75"/>
            </svg>
          </div>
          <div class="sum-sparks" id="sumSparks" aria-hidden="true"></div>
        </div>
        <div class="sum-cards" id="sumCards" hidden></div>
        <div class="sum-msg" id="sumMsg"></div>
      </div>
      <div class="sum-bottom" id="sumBottom">
        <div class="sum-hero-line">
          <span class="sum-hero-title" id="sumTitleTxt">별빛 소환 제단</span>
          <span class="sum-daily" id="sumDailyTxt"></span>
        </div>
        <div class="sum-btns">
          <button type="button" class="sum-btn sum-btn1" id="sum1Btn"><span class="sum-btn-l1" id="sum1Label">1회 소환</span><span class="sum-btn-l2" id="sum1Cost">30 💎</span></button>
          <button type="button" class="sum-btn sum-btn10" id="sum10Btn"><span class="sum-btn-l1" id="sum10Label">10회 소환</span><span class="sum-btn-l2" id="sum10Cost">260 💎</span><span class="sum-badge">SR+ 보장</span></button>
        </div>
      </div>
      <div class="sum-rates" id="sumRates" hidden>
        <div class="sum-rates-box">
          <h3 id="sumRatesTitle">소환 확률표</h3>
          <div class="sum-rates-list" id="sumRatesList"></div>
          <p class="sum-rates-note" id="sumRatesNote"></p>
          <button type="button" class="btn-primary" id="sumRatesOk">확인</button>
        </div>
      </div>`;
  }

  function $(id) { return document.getElementById(id); }
  function refreshWallet() {
    const s = bridge.getSave();
    $('sumGold').textContent = (s.bank.gold || 0).toLocaleString('en-US');
    $('sumGem').textContent = (s.bank.gems || 0).toLocaleString('en-US');
    const st = sumState();
    const left = freeLeft();
    if (left > 0) { $('sum1Cost').textContent = tr('sumFree', { a: left, b: FREE_PER_DAY }); }
    else $('sum1Cost').textContent = tr('sumCostGem', { n: COST1 });
    $('sum10Cost').textContent = tr('sumCostGem', { n: COST10 });
    const remain = Math.max(0, PITY_SSR - (st.pity || 0));
    $('sumPityTxt').textContent = remain <= 0 ? tr('sumPityMax') : tr('sumPity', { n: remain });
    $('sumPityFill').style.width = Math.round(Math.min(1, (st.pity || 0) / PITY_SSR) * 100) + '%';
    $('sumPityUr').textContent = 'UR ' + Math.min(PITY_UR, st.pityUR || 0) + '/' + PITY_UR;
    $('sumDailyTxt').textContent = tr('sumDaily');
    $('sumTitleTxt').textContent = tr('sumTitle');
    $('sum1Label').textContent = tr('sum1'); $('sum10Label').textContent = tr('sum10');
    $('sumRatesBtn').innerHTML = '📜 <span>' + tr('sumRates') + '</span>';
    $('sumRatesTitle').textContent = tr('ratesTitle');
    $('sumRatesNote').textContent = tr('ratesNote') + ' ' + tr('ratesPity', { n: Math.min(PITY_SSR, st.pity || 0), u: Math.min(PITY_UR, st.pityUR || 0) });
    $('sumRatesOk').textContent = tr('okLabel');
    const total = POOL.reduce((a, p) => a + p.w, 0);
    $('sumRatesList').innerHTML = POOL.map(function (p) {
      return `<div class="sum-rate-row rar-${p.r}"><b>${p.r}</b><span>${tr('rar' + p.r)}</span><i>${(p.w / total * 100).toFixed(1)}%</i></div>`;
    }).join('') + `<div class="sum-rate-row sum-rate-pity"><b>★</b><span>SSR+ ${PITY_SSR}회 이내 확정 · UR ${PITY_UR}회 이내 확정</span><i>100%</i></div>`;
    const btn1 = $('sum1Btn'), btn10 = $('sum10Btn');
    if (btn1) btn1.disabled = busy;
    if (btn10) btn10.disabled = busy;
  }

  function buildRunes() {
    const box = $('sumRunes'); if (!box || box.dataset.on) return; box.dataset.on = '1';
    let h = '';
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; h += `<i style="--x:${(Math.cos(a) * 47).toFixed(1)}%;--y:${(Math.sin(a) * 47).toFixed(1)}%;--d:${(i * 0.09).toFixed(2)}s">✦</i>`; }
    box.innerHTML = h;
  }

  function open() {
    els = $('summonOverlay'); if (!els) return;
    if (!els.dataset.built) { els.innerHTML = shellHTML(); els.dataset.built = '1'; buildRunes(); bindUI(); }
    resetStage();
    els.hidden = false;
    refreshWallet();
    try { bridge.audio.resume(); bridge.audio.startBgm(); } catch (e) { /* ignore */ }
  }
  function close() {
    if (!els) return;
    clearTimers();
    els.hidden = true; busy = false; phase = 'idle';
    if (bridge && bridge.refreshMini) bridge.refreshMini();
  }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function artSrc(r) {
    const a = (r && r.art) || '';
    if (a.indexOf('img:') === 0) return a.slice(4);
    if (a.indexOf('ui:') === 0) return 'assets/ui/' + a.slice(3);
    return 'assets/ui/icon-rune.png';
  }
  function artHTML(r) {
    const a = (r && r.art) || '';
    if (a.indexOf('img:') === 0) return `<img class="sum-art-img" src="${a.slice(4)}" alt="" draggable="false">`;
    if (a.indexOf('ui:') === 0) return `<img class="sum-art-icon" src="assets/ui/${a.slice(3)}" alt="" draggable="false">`;
    return `<span class="sum-card-ico">${a || '✦'}</span>`;
  }

  function resetStage() {
    const stage = $('sumStage'); if (!stage) return;
    stage.className = 'sum-stage';
    $('sumCards').hidden = true; $('sumCards').innerHTML = '';
    $('sumPillar').style.display = '';
    $('sumCrystal').style.display = '';
    $('sumMsg').textContent = '';
    $('sumFlash').style.opacity = '';
    const cut = $('sumCutin'); if (cut) { cut.hidden = true; cut.innerHTML = ''; }
    $('sumBottom').classList.remove('sum-bottom-mini');
  }

  function bindUI() {
    $('sumClose').addEventListener('click', close);
    $('sum1Btn').addEventListener('click', function () { startPull(1); });
    $('sum10Btn').addEventListener('click', function () { startPull(10); });
    $('sumRatesBtn').addEventListener('click', function () { $('sumRates').hidden = false; refreshWallet(); });
    $('sumRatesOk').addEventListener('click', function () { $('sumRates').hidden = true; });
    $('sumRates').addEventListener('click', function (e) { if (e.target === $('sumRates')) $('sumRates').hidden = true; });
    $('sumCards').addEventListener('click', function (e) {
      const c = e.target.closest('.sum-card'); if (!c || phase !== 'reveal') return;
      flipCard(+c.dataset.i);
    });
    // 컷인 팝업을 탭하면 바로 결과 그리드로
    els.addEventListener('click', function (e) {
      if (phase === 'cutin' && e.target && e.target.closest && e.target.closest('#sumCutin')) { clearTimers(); hideCutIn(); }
    });
  }

  function startPull(n) {
    if (busy) return;
    const s = bridge.getSave(), st = sumState();
    const free = freeLeft();
    let cost = 0, useFree = 0;
    if (n === 1) { if (free > 0) useFree = 1; else cost = COST1; }
    else { cost = COST10; }
    if (cost > (s.bank.gems || 0)) {
      $('sumMsg').textContent = tr('sumNoGems');
      try { bridge.audio.deny(); } catch (e) { /* ignore */ }
      return;
    }
    busy = true; phase = 'charge'; pendingN = n;
    if (cost) bridge.addGems(-cost);
    if (useFree) st.freeUsed = (st.freeUsed || 0) + useFree;
    st.total = (st.total || 0) + n;
    const stage = $('sumStage');
    resetStage();
    // 결과 미리 굴리기 (단일 소스 RNG + 천장)
    results = []; revealed = 0;
    for (let i = 0; i < n; i++) { const r = pickRarity(st); results.push(rollReward(r)); }
    // 10회 소환은 SR 이상 1장 보장
    if (n >= 10 && !results.some(function (x) { return RANK[x.r] >= RANK.SR; })) {
      results[results.length - 1] = rollReward('SR');
    }
    results.forEach(applyReward);
    bridge.persist();
    lastPullBest = results.reduce(function (a, b) { return RANK[b.r] > RANK[a] ? b.r : a; }, 'N');
    refreshWallet();
    clearTimers();
    stage.classList.add('charging');
    $('sumMsg').textContent = tr('sumCharging');
    showSkip();
    try { bridge.audio.select(); bridge.audio.tone && bridge.audio.tone({ freq: 392, to: 784, dur: 0.8, type: 'sine', vol: 0.06 }); } catch (e) { /* ignore */ }
    timers.push(setTimeout(function () { if (phase === 'charge') { stage.classList.remove('charging'); doBurst(); } }, 820));
  }

  function showSkip() {
    const stage = $('sumStage');
    let sk = $('sumSkipBtn');
    if (!sk) {
      sk = document.createElement('button'); sk.id = 'sumSkipBtn'; sk.type = 'button'; sk.className = 'sum-skip';
      stage.appendChild(sk);
      sk.addEventListener('click', function () {
        if (phase === 'charge' || phase === 'burst') { clearTimers(); $('sumStage').className = 'sum-stage'; if (RANK[lastPullBest] >= RANK.SR) showCutIn(); else doReveal(); }
        else if (phase === 'cutin') { clearTimers(); hideCutIn(); }
      });
    }
    sk.textContent = tr('sumSkip'); sk.hidden = false;
  }
  function hideSkip() { const sk = $('sumSkipBtn'); if (sk) sk.hidden = true; }

  function doBurst() {
    phase = 'burst';
    const stage = $('sumStage');
    const best = lastPullBest;
    stage.classList.add('burst', 'burst-' + best.toLowerCase());
    const flash = $('sumFlash');
    flash.className = 'sum-flash flash-' + best.toLowerCase();
    try {
      if (best === 'UR') { bridge.audio.victory(); }
      else if (best === 'SSR') { bridge.audio.merge(5); }
      else if (best === 'SR') { bridge.audio.crit(); }
      else { bridge.audio.merge(2); }
    } catch (e) { /* ignore */ }
    timers.push(setTimeout(function () {
      if (phase !== 'burst') return;
      stage.className = 'sum-stage';
      if (RANK[lastPullBest] >= RANK.SR) showCutIn(); else doReveal();
    }, best === 'UR' ? 900 : (best === 'SSR' ? 780 : 560)));
  }

  /* ---- SR/SSR/UR 초대형 컷인 팝업: 빵!! 하고 중앙에 크게 보여 준 뒤 결과로 ---- */
  function showCutIn() {
    phase = 'cutin';
    const stage = $('sumStage');
    const best = lastPullBest;
    const rl = best.toLowerCase();
    stage.className = 'sum-stage cutin rar-' + rl;
    const rep = results.find(function (x) { return x.r === best; }) || results[0];
    let cut = $('sumCutin');
    if (!cut) { cut = document.createElement('div'); cut.id = 'sumCutin'; stage.appendChild(cut); }
    cut.hidden = false;
    cut.className = 'sum-cutin rar-' + rl;
    cut.innerHTML = `<div class="sc-flash" aria-hidden="true"></div>
      <div class="sc-rays" aria-hidden="true"></div>
      <div class="sc-stars" aria-hidden="true"></div>
      <div class="sc-body">
        <span class="sc-bang" aria-hidden="true">${rl === 'ur' ? 'UR!!' : rl === 'ssr' ? 'SSR!!' : 'SR!!'}</span>
        <img class="sc-icon" src="${artSrc(rep)}" alt="" draggable="false">
        <span class="sc-name">${rep.title}</span>
      </div>`;
    const stars = cut.querySelector('.sc-stars');
    for (let i = 0; i < 26; i++) {
      const s = document.createElement('i'); s.className = 'sc-star' + (i % 3 === 0 ? ' st' : '');
      const a = Math.random() * 6.283, d = 90 + Math.random() * 170;
      s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
      s.style.animationDelay = (Math.random() * 0.12).toFixed(2) + 's';
      stars.appendChild(s);
    }
    showSkip();
    $('sumMsg').textContent = '';
    try {
      if (best === 'UR') { bridge.audio.victory(); if (bridge.audio.explosion) bridge.audio.explosion(); }
      else if (best === 'SSR') { bridge.audio.merge(5); bridge.audio.explosion && bridge.audio.explosion(); }
      else { bridge.audio.crit(); }
    } catch (e) { /* ignore */ }
    clearTimeout(cutinT);
    cutinT = setTimeout(function () { if (phase === 'cutin') hideCutIn(); }, 1350);
  }
  function hideCutIn() {
    clearTimeout(cutinT); cutinT = null;
    const cut = $('sumCutin');
    if (cut) { cut.hidden = true; cut.innerHTML = ''; }
    if (phase === 'cutin') doReveal();
  }

  function doReveal() {
    phase = 'reveal'; hideSkip();
    const stage = $('sumStage');
    stage.className = 'sum-stage reveal rar-' + lastPullBest.toLowerCase();
    const box = $('sumCards');
    box.hidden = false;
    box.className = 'sum-cards' + (results.length > 1 ? ' ten' : ' one');
    box.scrollTop = 0;
    box.innerHTML = results.map(function (r, i) {
      return `<button type="button" class="sum-card rar-${r.r}" data-i="${i}" style="--d:${(i * 0.05).toFixed(2)}s">
        <span class="sum-card-inner">
          <span class="sum-card-back"><i>✦</i><em>?</em></span>
          <span class="sum-card-front">
            <span class="sum-card-foil" aria-hidden="true"></span>
            <b class="sum-card-rar">${r.r}</b>
            <span class="sum-card-art">${artHTML(r)}</span>
            <span class="sum-card-title">${r.title}</span>
            <span class="sum-card-sub">${r.sub || ''}</span>
          </span>
        </span>
      </button>`;
    }).join('');
    $('sumMsg').innerHTML = `<span>${tr('sumTapFlip')}</span> <button type="button" class="sum-flipall" id="sumFlipAll">${tr('sumFlipAll')}</button>`;
    const fa = $('sumFlipAll');
    if (fa) fa.addEventListener('click', function () { for (let i = 0; i < results.length; i++) flipCard(i); });
    // 10연속은 첫 카드 자동 공개(연출), 나머지는 탭해서
    if (results.length > 1) timers.push(setTimeout(function () { flipCard(0); }, 240));
    busy = false; refreshWallet();
  }

  function flipCard(i) {
    const c = $('sumCards').querySelector('.sum-card[data-i="' + i + '"]');
    if (!c || c.classList.contains('flipped')) return;
    c.classList.add('flipped');
    revealed++;
    const r = results[i];
    try {
      if (r.r === 'UR' || r.r === 'SSR') { bridge.audio.merge(5); }
      else if (r.r === 'SR') bridge.audio.crit();
      else bridge.audio.coin();
    } catch (e) { /* ignore */ }
    if (revealed >= results.length) $('sumMsg').innerHTML = `<span class="sum-done">✨ ${tr('sumBest')}: ${lastPullBest} ✨</span>`;
  }

  window.SBSummon = {
    init: function (b) {
      bridge = b;
      const a = $('summonBtnTitle'); if (a) a.addEventListener('click', open);
      const c = $('summonBtnTop'); if (c) c.addEventListener('click', open);
    },
    open: open, close: close,
    _debug: {
      open: open,
      pull: function (n) { startPull(n || 1); },
      pullWith: function (n, list) { forcedRarities = (list || []).slice(); startPull(n || 1); },
      forceNext: function (list) { forcedRarities = (list || []).slice(); },
      skip: function () { clearTimers(); $('sumStage').className = 'sum-stage'; if (phase === 'cutin') hideCutIn(); else if (RANK[lastPullBest] >= RANK.SR && phase !== 'reveal') showCutIn(); else doReveal(); },
      skipCutin: function () { if (phase === 'cutin') { clearTimers(); hideCutIn(); } },
      flipAll: function () { for (let i = 0; i < results.length; i++) flipCard(i); },
      forceRarity: function (r) { lastPullBest = r; },
      state: function () { return { phase: phase, busy: busy, results: results.length, revealed: revealed, best: lastPullBest, hidden: !els || els.hidden, list: results.map(function (r) { return r.r; }) }; }
    }
  };
})();
