/* 별빛 용병단 v3 — 미니게임 & 이벤트 허브
   ⚔️ 별빛 칼날 아레나 · 🃏 행운 카드 뒤집기 · 🔮 매일 별빛 캡슐 · 📅 7일 무료 출석
   100% 무료 · 광고 0 · 결제 0 — 모든 기록은 이 기기의 localStorage 에만 저장된다. */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* i18n (SB_I18N 에 합쳐 게임의 applyI18n·tr 이 그대로 쓴다)            */
  /* ------------------------------------------------------------------ */
  const T = {
    ko: {
      miniGame: '미니게임', eventTab: '이벤트', hubTitle: '미니게임 & 이벤트',
      arenaTitle: '별빛 칼날 아레나', arenaSub: '회전하는 황금 별빛 칼날로 몰려오는 적을 베어내라!',
      arenaDesc: '회전하는 황금 별빛 칼날을 두르고 끝까지 살아남아 최고 점수에 도전! 경험치 구슬을 모아 칼날을 최대 12개까지 늘려 보세요.',
      arenaBest: '최고 기록', arenaGo: '도전', arenaResultTitle: '아레나 결과', arenaKills: '처치', arenaTime: '생존 시간', arenaMaxCombo: '최고 콤보',
      arenaRetry: '다시 도전', toHub: '허브로', arenaQuit: '그만두기', arenaStartBanner: '살아남아라!',
      arenaBestBadge: '최고 기록 {n}', arenaNoRecord: '아직 기록 없음', arenaBuff2x: '🔥 2배 버프 적용 중! 이번 판 골드·보석 2배',
      arenaHeroLock: 'STAGE {n} 해금!', arenaReward: '점수에 비례해 골드·별빛 보석 지급',
      arenaLevelUp: '★ 레벨 업! 칼날 +1', arenaLevelMax: '★ 레벨 업! 칼날 강화!', arenaMilestone: '✦ 마일스톤! 칼날 +1', arenaMilestoneMax: '✦ 마일스톤! 별빛 폭발!',
      arenaHpLow: '위험!', arenaControls: '드래그로 이동 · PC는 방향키/WASD',
      cardsTitle: '행운 카드 뒤집기', cardsDesc: '반짝이는 별빛 카드를 한 장 골라 뒤집어 보세요! 꽝은 없어요 ✨',
      cardsExtra: '추가 도전', cardsFreeFmt: '오늘 무료 {a}/{b}', cardsShuffle: '카드 섞고 뽑기', cardsPick: '카드를 골라 뒤집어 보세요!',
      cardsTapLeft: '오늘 무료 뽑기 {n}회 남음', cardsNoAttempt: '무료 뽑기를 다 썼어요! 골드·보석으로 더 도전할 수 있어요',
      jackpotTitle: 'JACKPOT!', jackpotSub: '★황금 별빛 상자',
      rwGold: '골드', rwGem: '별빛 보석', rwTicket: '★2 영웅 소환권', rwFrame: '특별 별빛 프레임', rwBuff2x: '아레나 2배 버프', rwCard: '행운 카드',
      rwJackpot: '★황금 별빛 상자!', rwSummonSub: '다음 판 시작 시 ★2 영웅 1명 자동 소환!', rwFrameOwned: '프레임 보유 중 → 골드+보석으로 변환!', rwLuck: '행운의 별!', rwStarUp: '★강화 — 다음 판 첫 영웅 ★2!',
      notEnoughGold: '골드가 부족해요!', notEnoughGems: '별빛 보석이 부족해요!', cardPickFirst: '카드를 골라 주세요',
      capsuleTitle: '매일 별빛 캡슐', capsuleHint: '버튼을 눌러 오늘의 별빛 캡슐을 열어 보세요!', capsuleBtn: '캡슐 뽑기',
      capsuleLeftFmt: '오늘 남은 {n}/6', capsuleDone: '오늘은 다 뽑았어요! 내일 다시 만나요 ✨', capsulePop: '팡!',
      capsuleSubGold: '캡슐에서 골드가 나왔어요!', capsuleSubGem: '캡슐에서 별빛 보석이 나왔어요!', capsuleSubStar: '다음 판 시작 시 첫 영웅이 ★2로 강화돼요!', capsuleSubLuck: '행운 카드 1회 무료 + 별빛 보석 +2!',
      attendTitle: '7일 무료 출석', attendNote: '매일 출석 도장을 찍고 7일차 대박 보상을 받아 보세요!',
      attendDayN: '{n}일차', attendDayLabel: '일차', attendDayShort: '{n}일', attendClaim: '오늘 출석하기', attendDone: '오늘 출석 완료 ✓',
      attendBig: '7일차 대박 보상!', attendStamp: '출석!', attendToday: '오늘!', attendRewardTitle: '출석 보상!', attendDay7Txt: '대량 골드+보석+★2 소환권'
    },
    en: {
      miniGame: 'Mini Games', eventTab: 'Events', hubTitle: 'Mini Games & Events',
      arenaTitle: 'Starlight Blade Arena', arenaSub: 'Spin golden starlight blades and cut down waves of foes!',
      arenaDesc: 'Orbit spinning golden blades, survive as long as you can and chase a high score! Collect XP gems to grow up to 12 blades.',
      arenaBest: 'Best', arenaGo: 'CHALLENGE', arenaResultTitle: 'Arena Result', arenaKills: 'Kills', arenaTime: 'Survived', arenaMaxCombo: 'Max combo',
      arenaRetry: 'Try Again', toHub: 'To Hub', arenaQuit: 'Quit', arenaStartBanner: 'SURVIVE!',
      arenaBestBadge: 'Best {n}', arenaNoRecord: 'No record yet', arenaBuff2x: '🔥 Double buff active! Gold & gems ×2 this run',
      arenaHeroLock: 'Unlocks at STAGE {n}!', arenaReward: 'Gold and starlight gems scale with your score',
      arenaLevelUp: '★ Level up! Blade +1', arenaLevelMax: '★ Level up! Blade boost!', arenaMilestone: '✦ Milestone! Blade +1', arenaMilestoneMax: '✦ Milestone! Starlight burst!',
      arenaHpLow: 'Danger!', arenaControls: 'Drag to move · PC: arrow keys / WASD',
      cardsTitle: 'Lucky Card Flip', cardsDesc: 'Pick a sparkling starlight card and flip it! No blanks ✨',
      cardsExtra: 'Extra try', cardsFreeFmt: 'Free today {a}/{b}', cardsShuffle: 'Shuffle & Pick', cardsPick: 'Pick a card to flip!',
      cardsTapLeft: '{n} free flips left today', cardsNoAttempt: 'No free flips left! Use gold or gems for more tries',
      jackpotTitle: 'JACKPOT!', jackpotSub: '★ Golden Starlight Chest',
      rwGold: 'Gold', rwGem: 'Starlight Gems', rwTicket: '★2 Hero Summon Ticket', rwFrame: 'Special Starlight Frame', rwBuff2x: 'Arena ×2 Buff', rwCard: 'Lucky Card',
      rwJackpot: '★Golden Starlight Chest!', rwSummonSub: 'A ★2 hero auto-summoned next run!', rwFrameOwned: 'Frame owned → converted to gold + gems!', rwLuck: 'Lucky Star!', rwStarUp: '★Boost — first hero starts ★2 next run!',
      notEnoughGold: 'Not enough gold!', notEnoughGems: 'Not enough starlight gems!', cardPickFirst: 'Pick a card',
      capsuleTitle: 'Daily Starlight Capsule', capsuleHint: 'Press the button to pop today’s starlight capsule!', capsuleBtn: 'Pop Capsule',
      capsuleLeftFmt: '{n}/6 left today', capsuleDone: 'All done today! See you tomorrow ✨', capsulePop: 'POP!',
      capsuleSubGold: 'Gold popped out of the capsule!', capsuleSubGem: 'Starlight gems popped out!', capsuleSubStar: 'First hero starts ★2 next run!', capsuleSubLuck: '1 free lucky card + 2 gems!',
      attendTitle: '7-Day Free Attendance', attendNote: 'Stamp in every day and claim the day-7 jackpot!',
      attendDayN: 'Day {n}', attendDayLabel: 'DAY', attendDayShort: 'D{n}', attendClaim: 'Check In Today', attendDone: 'Checked in ✓',
      attendBig: 'Day-7 Jackpot!', attendStamp: 'STAMP', attendToday: 'TODAY', attendRewardTitle: 'Check-in Reward!', attendDay7Txt: 'Big gold + gems + ★2 ticket'
    },
    ja: {
      miniGame: 'ミニゲーム', eventTab: 'イベント', hubTitle: 'ミニゲーム & イベント',
      arenaTitle: '星明かりの刃アリーナ', arenaSub: '回転する黄金の刃で押し寄せる敵を斬り払え！',
      arenaDesc: '回転する黄金の星明かりの刃をまとって生き残り、ハイスコアに挑戦！経験値の宝石を集めて刃を最大12本に！',
      arenaBest: '最高記録', arenaGo: '挑戦', arenaResultTitle: 'アリーナ結果', arenaKills: '撃破', arenaTime: '生存時間', arenaMaxCombo: '最高コンボ',
      arenaRetry: 'もう一度', toHub: 'ハブへ', arenaQuit: 'やめる', arenaStartBanner: '生き残れ！',
      arenaBestBadge: '最高記録 {n}', arenaNoRecord: '記録なし', arenaBuff2x: '🔥 2倍バフ適用中！今回のゴールド・宝石2倍',
      arenaHeroLock: 'STAGE {n} で解放！', arenaReward: 'スコアに応じてゴールド・星明かりの宝石を獲得',
      arenaLevelUp: '★ レベルアップ！刃 +1', arenaLevelMax: '★ レベルアップ！刃強化！', arenaMilestone: '✦ マイルストーン！刃 +1', arenaMilestoneMax: '✦ マイルストーン！星明かり爆発！',
      arenaHpLow: '危険！', arenaControls: 'ドラッグで移動 · PCは矢印キー/WASD',
      cardsTitle: '幸運カードめくり', cardsDesc: 'きらめく星明かりカードを1枚めくってみよう！ハズレなし ✨',
      cardsExtra: '追加挑戦', cardsFreeFmt: '本日無料 {a}/{b}', cardsShuffle: 'シャッフルして引く', cardsPick: 'カードを選んでめくろう！',
      cardsTapLeft: '本日の無料 {n}回 残り', cardsNoAttempt: '無料分は終了！ゴールド・宝石で追加挑戦できます',
      jackpotTitle: 'JACKPOT!', jackpotSub: '★黄金の星明かりの箱',
      rwGold: 'ゴールド', rwGem: '星明かりの宝石', rwTicket: '★2 ヒーロー召喚券', rwFrame: '特別な星明かりフレーム', rwBuff2x: 'アリーナ2倍バフ', rwCard: '幸運カード',
      rwJackpot: '★黄金の星明かりの箱！', rwSummonSub: '次のプレイ開始時に★2ヒーローが自動召喚！', rwFrameOwned: 'フレーム所持済 → ゴールド+宝石に変換！', rwLuck: '幸運の星！', rwStarUp: '★強化 — 次のプレイで最初のヒーローが★2！',
      notEnoughGold: 'ゴールドが足りません！', notEnoughGems: '星明かりの宝石が足りません！', cardPickFirst: 'カードを選んでください',
      capsuleTitle: '毎日星明かりカプセル', capsuleHint: 'ボタンを押して今日の星明かりカプセルを開けよう！', capsuleBtn: 'カプセルを開ける',
      capsuleLeftFmt: '本日残り {n}/6', capsuleDone: '今日は全部開けました！また明日 ✨', capsulePop: 'パン！',
      capsuleSubGold: 'カプセルからゴールドが出ました！', capsuleSubGem: '星明かりの宝石が出ました！', capsuleSubStar: '次のプレイで最初のヒーローが★2に強化！', capsuleSubLuck: '幸運カード1回無料 + 宝石 +2！',
      attendTitle: '7日間無料出席', attendNote: '毎日出席スタンプを押して7日目の大当たり報酬をもらおう！',
      attendDayN: '{n}日目', attendDayLabel: '日目', attendDayShort: '{n}日', attendClaim: '今日の出席', attendDone: '本日出席済み ✓',
      attendBig: '7日目大当たり報酬！', attendStamp: '出席!', attendToday: '今日!', attendRewardTitle: '出席報酬！', attendDay7Txt: '大量ゴールド+宝石+★2召喚券'
    }
  };
  Object.keys(T).forEach((l) => { if (window.SB_I18N && window.SB_I18N[l]) Object.assign(window.SB_I18N[l], T[l]); });

  const D = window.SB_DATA;
  const $ = (id) => document.getElementById(id);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const rndi = (a, b) => Math.floor(rnd(a, b + 1));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const easeOut = (p) => 1 - (1 - p) * (1 - p);
  const dist2 = (x1, y1, x2, y2) => { const dx = x1 - x2, dy = y1 - y2; return dx * dx + dy * dy; };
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

  /* ------------------------------------------------------------------ */
  /* state                                                               */
  /* ------------------------------------------------------------------ */
  let bridge = null;
  let hubPaused = false;
  const els = {};
  const IMGS = {};
  const WHITE = {};

  const ELS = ['hubOverlay', 'hubList', 'hubClose', 'hubStageBtn', 'hubStageNum', 'hubGemNum', 'hubGoldNum', 'hubTicketChip', 'hubTicketNum',
    'miniBtn', 'eventBtn', 'miniBtnTitle', 'eventBtnTitle', 'miniDot', 'eventDot', 'miniDotTitle', 'eventDotTitle', 'gemNum', 'bankGoldNum',
    'arenaOverlay', 'arenaCanvas', 'arenaHud', 'arScore', 'arBest', 'arPauseBtn', 'arHpFill', 'arHpText', 'arTime', 'arBlades', 'arLevel', 'arCombo', 'arComboNum', 'arBanner',
    'arenaJoy', 'arenaJoyKnob', 'arenaIntro', 'arenaBack', 'arenaArt', 'arenaHeroes', 'arenaBestNum', 'arenaBuff', 'arenaGoBtn',
    'arenaResult', 'arNewRecord', 'arResScore', 'arResKills', 'arResTime', 'arResCombo', 'arResBest', 'arReward', 'arRetryBtn', 'arHubBtn',
    'arenaPause', 'arResumeBtn', 'arQuitBtn',
    'cardsOverlay', 'cardsBack', 'cardsFree', 'cardsGrid', 'cardsResult', 'cardsFlipBtn', 'cardsBuyGold', 'cardsBuyGem', 'cardsGem', 'cardsGold', 'cardsTicket', 'cardsActions',
    'jackpotMask', 'jackpotReward', 'jackpotOk', 'jackpotParticles',
    'capsuleOverlay', 'capsuleBack', 'capsuleFree', 'capDome', 'capBurst', 'capsuleReward', 'capsuleBtn', 'capsuleGem', 'capsuleGold',
    'attendOverlay', 'attendBack', 'attendDayLabel', 'attendGrid', 'attendBtn'];

  function tr(k, vars) {
    const d = window.SB_I18N[bridge ? bridge.lang() : 'ko'] || window.SB_I18N.ko;
    let s = d[k] != null ? d[k] : (window.SB_I18N.ko[k] != null ? window.SB_I18N.ko[k] : k);
    if (vars) for (const v in vars) s = s.replace(new RegExp('\\{' + v + '\\}', 'g'), vars[v]);
    return s;
  }
  const lang = () => (bridge ? bridge.lang() : 'ko');
  function dateStr(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function todayStr() { return dateStr(new Date()); }
  function yestStr() { const d = new Date(); d.setDate(d.getDate() - 1); return dateStr(d); }
  function fmtNum(n) { return String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  function miniState() {
    const s = bridge.getSave();
    if (!s.mini || typeof s.mini !== 'object') s.mini = {};
    const m = s.mini;
    m.arena = Object.assign({ best: 0, plays: 0 }, m.arena || {});
    m.cards = Object.assign({ date: '', used: 0, bonus: 0, total: 0 }, m.cards || {});
    m.capsule = Object.assign({ date: '', used: 0, total: 0 }, m.capsule || {});
    m.attend = Object.assign({ day: 0, lastDate: '', total: 0 }, m.attend || {});
    return m;
  }
  function normalizeDaily() {
    const m = miniState(), today = todayStr();
    let changed = false;
    if (m.cards.date !== today) { m.cards.date = today; m.cards.used = 0; m.cards.bonus = 0; changed = true; }
    if (m.capsule.date !== today) { m.capsule.date = today; m.capsule.used = 0; changed = true; }
    if (changed) bridge.persist();
  }
  function cardsFree() { const m = miniState(); if (m.cards.date !== todayStr()) return 5; return Math.max(0, 5 - m.cards.used + (m.cards.bonus || 0)); }
  function capsuleLeft() { const m = miniState(); if (m.capsule.date !== todayStr()) return 6; return Math.max(0, 6 - m.capsule.used); }
  function attendNextDay() {
    const m = miniState();
    if (m.attend.lastDate === todayStr()) return 0; // already done
    return (m.attend.lastDate === yestStr() && m.attend.day < 7) ? m.attend.day + 1 : 1;
  }
  function attendCanToday() { return attendNextDay() > 0; }
  function hasEventDot() { return cardsFree() > 0 || capsuleLeft() > 0 || attendCanToday(); }
  function hasMiniDot() { return !(miniState().arena.plays > 0); }
  function setText(id, v) { const e = $(id); if (e) e.textContent = v; }
  function setHidden(id, v) { const e = $(id); if (e) e.hidden = !!v; }

  /* ------------------------------------------------------------------ */
  /* refresh — gem/gold chips, red dots, open screens                     */
  /* ------------------------------------------------------------------ */
  function refresh() {
    if (!bridge) return;
    const s = bridge.getSave(), bank = s.bank || {};
    setText('gemNum', bank.gems || 0);
    setText('bankGoldNum', bank.gold || 0);
    setText('hubGemNum', bank.gems || 0);
    setText('hubGoldNum', bank.gold || 0);
    setText('hubTicketNum', bank.tickets || 0);
    setHidden('hubTicketChip', !(bank.tickets > 0));
    setHidden('miniDot', !hasMiniDot()); setHidden('miniDotTitle', !hasMiniDot());
    setHidden('eventDot', !hasEventDot()); setHidden('eventDotTitle', !hasEventDot());
    if (!els.hubOverlay.hidden) renderHub();
    if (!els.arenaOverlay.hidden && !els.arenaIntro.hidden) renderArenaIntro();
    if (!els.cardsOverlay.hidden) renderCardsInfo();
    if (!els.capsuleOverlay.hidden) renderCapsuleInfo();
    if (!els.attendOverlay.hidden && !attendStamping) renderAttend();
  }

  /* ------------------------------------------------------------------ */
  /* hub                                                                 */
  /* ------------------------------------------------------------------ */
  let arenaHero = 'luna';
  function hubCardsHTML() {
    const m = miniState();
    const best = m.arena.best ? tr('arenaBestBadge', { n: fmtNum(m.arena.best) }) : tr('arenaNoRecord');
    const cf = cardsFree(), cl = capsuleLeft(), ad = attendNextDay();
    const adLabel = ad ? tr('attendDayN', { n: ad }) : tr('attendDone');
    return [
      hubCard('arena', 'hc-arena', `<img src="assets/heroes/${arenaHero}.png" alt="">`, 'arenaTitle', 'arenaSub', best, false, '⚔️'),
      hubCard('cards', 'hc-cards', `<span class="hc-emoji">🃏</span>`, 'cardsTitle', 'cardsDesc', tr('cardsFreeFmt', { a: cf, b: 5 }), cf > 0, '🃏'),
      hubCard('capsule', 'hc-capsule', `<span class="hc-emoji">🔮</span>`, 'capsuleTitle', 'capsuleHint', tr('capsuleLeftFmt', { n: cl }), cl > 0, '🔮'),
      hubCard('attend', 'hc-attend', `<span class="hc-emoji">📅</span>`, 'attendTitle', 'attendNote', adLabel, !!ad, '📅')
    ].join('');
  }
  function hubCard(key, cls, art, titleKey, subKey, badge, dot, goIco) {
    return `<button type="button" class="hub-card ${cls}" data-k="${key}">
      <div class="hc-art">${art}</div>
      <div class="hc-body">
        <div class="hc-title">${tr(titleKey)}</div>
        <div class="hc-sub">${tr(subKey).length > 46 ? tr(subKey).slice(0, 44) + '…' : tr(subKey)}</div>
        <div class="hc-meta"><span class="hc-badge">${badge}</span><span class="hc-go">${goIco} ▶</span></div>
      </div>
      ${dot ? '<i class="reddot"></i>' : ''}
    </button>`;
  }
  function renderHub() {
    const s = bridge.getSave(), bank = s.bank || {};
    setText('hubGemNum', bank.gems || 0); setText('hubGoldNum', bank.gold || 0);
    setText('hubTicketNum', bank.tickets || 0); setHidden('hubTicketChip', !(bank.tickets > 0));
    setText('hubStageNum', (Math.min(D.STAGE_MAX, (s.stageCleared || 0) + 1)) + '/' + D.STAGE_MAX);
    els.hubList.innerHTML = hubCardsHTML();
  }
  function openHub(focus) {
    normalizeDaily();
    hubPaused = bridge.pauseForMini();
    els.hubOverlay.hidden = false;
    renderHub();
    if (focus === 'event') { const c = els.hubList.querySelector('.hc-capsule'); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'center' }); }
    try { bridge.audio.select(); } catch (e) { /* ignore */ }
  }
  function closeHub() {
    els.hubOverlay.hidden = true;
    if (hubPaused) { hubPaused = false; bridge.resumeFromMini(); }
    bridge.refreshMini();
  }

  /* ------------------------------------------------------------------ */
  /* ⚔️ 별빛 칼날 아레나                                                  */
  /* ------------------------------------------------------------------ */
  const ARENA = {
    running: false, raf: 0, last: 0, W: 390, H: 844, DPR: 1,
    t: 0, score: 0, combo: 0, comboT: 0, maxCombo: 0, kills: 0,
    hp: 100, maxHp: 100, level: 1, xp: 0, xpNeed: 8,
    blades: 3, bladeAng: 0, bladeSpd: 2.4, bladeR: 66, bladeDmg: 12,
    px: 195, py: 420, invuln: 0, hitFlash: 0,
    enemies: [], gems: [], parts: [], texts: [], rings: [], bolts: [], sparks: [],
    spawnT: 0.6, shake: 0, flash: 0, nextMile: 2500, flameT: 0.3, boltT: 1.2, bladeHitSfxAt: 0,
    keys: {}, drag: null, paused: false, over: false, deathT: 0, bannerT: 0,
    stars: [], arenaBg: null
  };
  const ARENA_ENEMY = {
    slime: { r: 15, hp: 24, spd: 48, dmg: 8, pts: 10, xp: 1 },
    goblin: { r: 16, hp: 36, spd: 66, dmg: 10, pts: 15, xp: 1 },
    skeleton: { r: 17, hp: 52, spd: 56, dmg: 12, pts: 20, xp: 2 },
    orc: { r: 23, hp: 120, spd: 42, dmg: 18, pts: 35, xp: 3 }
  };
  const ARENA_ORDER = ['luna', 'popo', 'momo', 'seoli', 'tori', 'ppiyo', 'nabi', 'kongi', 'gomdol', 'mello', 'tsubaki', 'koko'];

  function loadImg(src) {
    if (IMGS[src]) return IMGS[src];
    const im = new Image(); im.src = src; IMGS[src] = im; return im;
  }
  function whiteSprite(src) {
    if (WHITE[src]) return WHITE[src];
    const im = IMGS[src];
    if (!im || !im.complete || !im.naturalWidth) return null;
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    x.globalCompositeOperation = 'source-in'; x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height);
    WHITE[src] = c; return c;
  }
  function preloadArenaImgs() {
    ARENA_ORDER.forEach((h) => loadImg(D.HEROES[h].img));
    ['slime', 'goblin', 'skeleton', 'orc'].forEach((k) => loadImg(D.MONSTERS[k].img));
    if (!ARENA.stars.length) for (let i = 0; i < 60; i++) ARENA.stars.push({ x: Math.random(), y: Math.random(), r: rnd(0.6, 1.8), ph: rnd(0, 6.28), sp: rnd(0.8, 2.4) });
  }

  function renderArenaIntro() {
    const m = miniState(), s = bridge.getSave();
    if (!bridge.heroUnlocked(arenaHero)) arenaHero = 'luna';
    const hd = D.HEROES[arenaHero];
    els.arenaArt.innerHTML = `<img src="${hd.img}" alt="${bridge.heroName(arenaHero)}" draggable="false">`;
    setText('arenaBestNum', fmtNum(m.arena.best));
    const buff = (s.bank.buffs.arena2x || 0) > 0;
    els.arenaBuff.hidden = !buff;
    if (buff) els.arenaBuff.textContent = tr('arenaBuff2x');
    els.arenaHeroes.innerHTML = ARENA_ORDER.map((h) => {
      const d = D.HEROES[h], unlocked = bridge.heroUnlocked(h);
      const nm = unlocked ? bridge.heroName(h) : '???';
      if (!unlocked) {
        return `<button type="button" class="ai-h locked" data-h="${h}"><img src="${d.img}" alt="?" draggable="false"><span class="ai-h-lock">🔒</span><span class="ai-h-stage">${tr('arenaHeroLock', { n: d.unlock }).replace('STAGE ', 'S')}</span><span>${nm}</span></button>`;
      }
      return `<button type="button" class="ai-h${h === arenaHero ? ' sel' : ''}" data-h="${h}"><img src="${d.img}" alt="${nm}" draggable="false"><span>${nm}</span></button>`;
    }).join('');
  }

  function openArena() {
    preloadArenaImgs();
    els.arenaOverlay.hidden = false;
    els.arenaIntro.hidden = false; els.arenaResult.hidden = true; els.arenaPause.hidden = true; els.arenaHud.hidden = true;
    renderArenaIntro();
    try { bridge.audio.select(); } catch (e) { /* ignore */ }
  }

  function startArena() {
    preloadArenaImgs();
    const cv = els.arenaCanvas;
    const r = cv.getBoundingClientRect();
    ARENA.W = Math.round(r.width || 390); ARENA.H = Math.round(r.height || 844);
    ARENA.DPR = Math.min(2.5, window.devicePixelRatio || 1);
    cv.width = Math.round(ARENA.W * ARENA.DPR); cv.height = Math.round(ARENA.H * ARENA.DPR);
    const A = ARENA;
    A.t = 0; A.score = 0; A.combo = 0; A.comboT = 0; A.maxCombo = 0; A.kills = 0;
    A.hp = 100; A.maxHp = 100; A.level = 1; A.xp = 0; A.xpNeed = 8;
    A.blades = 3; A.bladeAng = 0; A.bladeSpd = 2.4; A.bladeR = Math.min(70, A.W * 0.185); A.bladeDmg = 12;
    A.px = A.W / 2; A.py = A.H * 0.52; A.invuln = 1.0; A.hitFlash = 0;
    A.enemies = []; A.gems = []; A.parts = []; A.texts = []; A.rings = []; A.bolts = []; A.sparks = [];
    A.spawnT = 0.5; A.shake = 0; A.flash = 0; A.nextMile = 2500; A.flameT = 0.3; A.boltT = 1.2;
    A.keys = {}; A.drag = null; A.paused = false; A.over = false; A.deathT = 0;
    els.arenaIntro.hidden = true; els.arenaResult.hidden = true; els.arenaPause.hidden = true; els.arenaHud.hidden = false;
    els.arenaJoy.hidden = true;
    A.running = true; A.last = performance.now();
    showArenaBanner(tr('arenaStartBanner'));
    updateArenaHud();
    cancelAnimationFrame(A.raf);
    A.raf = requestAnimationFrame(arenaFrame);
    try { bridge.audio.resume(); bridge.audio.start(); } catch (e) { /* ignore */ }
  }

  function showArenaBanner(text) {
    els.arBanner.textContent = text;
    els.arBanner.hidden = false;
    els.arBanner.style.animation = 'none'; void els.arBanner.offsetWidth; els.arBanner.style.animation = '';
    clearTimeout(ARENA.bannerT);
    ARENA.bannerT = setTimeout(() => { els.arBanner.hidden = true; }, 1150);
  }

  function arenaAddText(x, y, text, col, size) {
    ARENA.texts.push({ x, y, text, col: col || '#ffffff', size: size || 16, life: 0.7, max: 0.7, vy: -46 });
    if (ARENA.texts.length > 28) ARENA.texts.shift();
  }
  function arenaBurst(x, y, col, n, big) {
    const A = ARENA;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, sp = rnd(60, big ? 320 : 200);
      A.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rnd(0.3, big ? 0.8 : 0.55), max: 0.7, size: rnd(1.8, big ? 4.6 : 3.4), col: Array.isArray(col) ? col[i % col.length] : col });
    }
    if (A.parts.length > 220) A.parts.splice(0, A.parts.length - 220);
  }
  function arenaRing(x, y, col, r0, r1, dur) { ARENA.rings.push({ x, y, col: col || '#ffe08a', r0: r0 || 20, r1: r1 || 120, t: 0, dur: dur || 0.45 }); }

  function arenaNova(big) {
    const A = ARENA;
    arenaRing(A.px, A.py, '#ffe08a', 16, big ? 190 : 130, big ? 0.6 : 0.45);
    arenaRing(A.px, A.py, '#ffffff', 8, big ? 120 : 80, 0.35);
    arenaBurst(A.px, A.py, ['#ffe066', '#fff6d8', '#ffd166', '#ffffff'], big ? 26 : 14, big);
    A.shake = Math.max(A.shake, big ? 8 : 5); A.flash = Math.max(A.flash, big ? 0.3 : 0.15);
  }
  function arenaLevelUp() {
    const A = ARENA;
    A.level++; A.bladeDmg += 2.5; A.bladeSpd = Math.min(7, A.bladeSpd + 0.1); A.hp = Math.min(A.maxHp, A.hp + 6);
    if (A.blades < 12) { A.blades++; arenaNova(false); showArenaBanner(tr('arenaLevelUp') + '  (' + A.blades + '/12)'); }
    else { arenaNova(true); showArenaBanner(tr('arenaLevelMax')); }
    try { bridge.audio.merge(Math.min(5, 2 + Math.floor(A.level / 2))); } catch (e) { /* ignore */ }
  }

  function arenaSpawnEnemy() {
    const A = ARENA;
    const tt = A.t;
    let pool = ['slime'];
    if (tt > 8) pool = ['slime', 'slime', 'goblin'];
    if (tt > 20) pool = ['slime', 'goblin', 'goblin', 'skeleton'];
    if (tt > 38) pool = ['goblin', 'skeleton', 'skeleton', 'orc'];
    if (tt > 62) pool = ['goblin', 'skeleton', 'orc', 'orc', 'skeleton'];
    const kind = pool[Math.floor(Math.random() * pool.length)];
    const def = ARENA_ENEMY[kind];
    const side = Math.floor(Math.random() * 4);
    const m = 26;
    let x, y;
    if (side === 0) { x = rnd(-m, A.W + m); y = -m; }
    else if (side === 1) { x = A.W + m; y = rnd(-m, A.H + m); }
    else if (side === 2) { x = rnd(-m, A.W + m); y = A.H + m; }
    else { x = -m; y = rnd(-m, A.H + m); }
    const scale = 1 + tt / 42;
    const hp = def.hp * scale * 3.4; // 3.4× — 칼날 한두 번에 죽지 않는 생존형 밸런스
    A.enemies.push({ kind, x, y, hp, maxHp: hp, spd: def.spd * rnd(0.92, 1.08), r: def.r * (kind === 'orc' ? 1.02 : 1), dmg: def.dmg, pts: def.pts, xp: def.xp, flash: 0, hitCd: 0, kx: 0, ky: 0, bob: rnd(0, 6.28), stunT: 0 });
  }

  function arenaUpdate(dt) {
    const A = ARENA;
    A.t += dt;
    A.shake = Math.max(0, A.shake - dt * 26);
    A.flash = Math.max(0, A.flash - dt * 2.8);
    if (A.invuln > 0) A.invuln -= dt;
    if (A.hitFlash > 0) A.hitFlash = Math.max(0, A.hitFlash - dt * 3.5);
    if (A.comboT > 0) { A.comboT -= dt; if (A.comboT <= 0) A.combo = 0; }

    // ---- 이동 (드래그/터치 가상패드 + 방향키/WASD) ----
    let mx = 0, my = 0;
    const K = A.keys;
    if (K['arrowleft'] || K['a']) mx -= 1;
    if (K['arrowright'] || K['d']) mx += 1;
    if (K['arrowup'] || K['w']) my -= 1;
    if (K['arrowdown'] || K['s']) my += 1;
    if (A.drag) {
      const dx = A.drag.x - A.drag.ox, dy = A.drag.y - A.drag.oy, len = Math.hypot(dx, dy);
      if (len > 6) { const k = Math.min(1, len / 52); mx += dx / len * k; my += dy / len * k; }
    }
    const ml = Math.hypot(mx, my);
    if (ml > 1) { mx /= ml; my /= ml; }
    const SPD = 225;
    A.px = clamp(A.px + mx * SPD * dt, 22, A.W - 22);
    A.py = clamp(A.py + my * SPD * dt, 26, A.H - 26);
    A.moving = ml > 0.05;

    // ---- 칼날 회전 ----
    A.bladeAng += A.bladeSpd * dt;
    const br = A.bladeR, bx0 = A.px, by0 = A.py;
    const bladeDmg = A.bladeDmg;

    if (A.blades >= 7) {
      A.flameT -= dt;
      if (A.flameT <= 0) {
        A.flameT = 0.36;
        const rr = br + 30;
        for (const e of A.enemies) {
          if (dist2(e.x, e.y, A.px, A.py) <= (rr + e.r) * (rr + e.r)) {
            arenaDamage(e, bladeDmg * 0.42, '#ffb347');
          }
        }
        A.parts.push({ x: A.px + rnd(-rr, rr) * 0.7, y: A.py + rnd(-rr, rr) * 0.7, vx: rnd(-10, 10), vy: rnd(-70, -30), life: 0.5, max: 0.5, size: rnd(2, 4), col: Math.random() < 0.5 ? '#ff9a3d' : '#ffe066' });
      }
    }
    if (A.blades >= 10) {
      A.boltT -= dt;
      if (A.boltT <= 0) {
        A.boltT = 1.25;
        const cands = A.enemies.filter((e) => dist2(e.x, e.y, A.px, A.py) < 330 * 330).sort((a, b) => dist2(a.x, a.y, A.px, A.py) - dist2(b.x, b.y, A.px, A.py)).slice(0, 2);
        cands.forEach((e) => {
          const pts = [{ x: A.px, y: A.py }];
          for (let j = 1; j <= 4; j++) { const tt = j / 5; pts.push({ x: A.px + (e.x - A.px) * tt + rnd(-16, 16), y: A.py + (e.y - A.py) * tt + rnd(-16, 16) }); }
          pts.push({ x: e.x, y: e.y });
          A.bolts.push({ pts, t: 0, dur: 0.24 });
          arenaDamage(e, bladeDmg * 1.7, '#9fe4ff');
          e.stunT = Math.max(e.stunT || 0, 0.35);
          arenaBurst(e.x, e.y, ['#9fe4ff', '#ffffff', '#ffe14d'], 8, false);
          try { bridge.audio.zap(); } catch (er) { /* ignore */ }
        });
      }
    }

    // ---- 적 업데이트 ----
    const near = 1e9; void near;
    for (let i = A.enemies.length - 1; i >= 0; i--) {
      const e = A.enemies[i];
      if (e.flash > 0) e.flash = Math.max(0, e.flash - dt * 7);
      if (e.hitCd > 0) e.hitCd -= dt;
      if (e.stunT > 0) { e.stunT -= dt; }
      // 넉백
      if (e.kx || e.ky) { e.x += e.kx * dt; e.y += e.ky * dt; e.kx *= Math.pow(0.02, dt); e.ky *= Math.pow(0.02, dt); if (Math.abs(e.kx) < 4) e.kx = 0; if (Math.abs(e.ky) < 4) e.ky = 0; }
      // 추격
      if (e.stunT <= 0) {
        const dx = A.px - e.x, dy = A.py - e.y, d = Math.hypot(dx, dy) || 1;
        e.x += dx / d * e.spd * dt; e.y += dy / d * e.spd * dt;
      }
      // 적끼리 겹침 완화
      for (let j = i - 1; j >= 0; j--) {
        const o = A.enemies[j];
        const dx = o.x - e.x, dy = o.y - e.y, dd = dx * dx + dy * dy, rr = (e.r + o.r) * 0.82;
        if (dd > 0.01 && dd < rr * rr) {
          const d = Math.sqrt(dd), push = (rr - d) * 0.45;
          const nx = dx / d, ny = dy / d;
          e.x -= nx * push; e.y -= ny * push; o.x += nx * push; o.y += ny * push;
        }
      }
      // 칼날 피격
      if (e.hitCd <= 0) {
        let hitB = -1;
        for (let k = 0; k < A.blades; k++) {
          const a = A.bladeAng + k * 6.283 / A.blades;
          const bx = bx0 + Math.cos(a) * br, by = by0 + Math.sin(a) * br;
          if (dist2(bx, by, e.x, e.y) <= (e.r + 17) * (e.r + 17)) { hitB = k; break; }
        }
        if (hitB >= 0) {
          e.hitCd = 0.24;
          const a = A.bladeAng + hitB * 6.283 / A.blades;
          const tx = -Math.sin(a), ty = Math.cos(a); // 칼날 회전 접선 방향으로 넉백
          const dx = e.x - A.px, dy = e.y - A.py, dl = Math.hypot(dx, dy) || 1;
          e.kx = (tx * 0.7 + dx / dl * 0.5) * 260; e.ky = (ty * 0.7 + dy / dl * 0.5) * 260;
          arenaDamage(e, bladeDmg, '#ffe08a');
          const nowMs = performance.now();
          if (nowMs - A.bladeHitSfxAt > 70) { A.bladeHitSfxAt = nowMs; try { bridge.audio.slash(); bridge.audio.hit(); } catch (er) { /* ignore */ } }
        }
      }
      // 영웅 피격
      const ddx = A.px - e.x, ddy = A.py - e.y, dd = Math.hypot(ddx, ddy) || 1;
      if (dd < e.r + 13 && A.invuln <= 0) {
        A.hp = Math.max(0, A.hp - e.dmg);
        A.invuln = 0.8; A.hitFlash = 1; A.shake = Math.max(A.shake, 10);
        e.kx = -ddx / dd * 260; e.ky = -ddy / dd * 260;
        arenaAddText(A.px, A.py - 30, '-' + e.dmg, '#ff6b6b', 20);
        arenaBurst(A.px, A.py, ['#ff6b6b', '#ffffff', '#ffb347'], 12, false);
        try { bridge.audio.wallHit(); } catch (er) { /* ignore */ }
        if (A.hp <= 0) { arenaDie(); return; }
      }
      if (e.hp <= 0) {
        A.enemies.splice(i, 1);
        A.kills++;
        A.combo++; A.comboT = 2.2; A.maxCombo = Math.max(A.maxCombo, A.combo);
        const mult = 1 + Math.min(60, A.combo) * 0.03;
        const add = Math.round(e.pts * mult);
        A.score += add;
        arenaAddText(e.x, e.y - 16, '+' + add, A.combo >= 10 ? '#ffe066' : '#ffffff', A.combo >= 10 ? 19 : 15);
        arenaBurst(e.x, e.y, ['#ffd166', '#ffe9a8', '#c9b2ff', '#ffffff'], 10, false);
        const gn = Math.min(4, e.xp + (e.kind === 'orc' ? 1 : 0));
        for (let g = 0; g < gn; g++) A.gems.push({ x: e.x + rnd(-8, 8), y: e.y + rnd(-8, 8), vx: rnd(-60, 60), vy: rnd(-60, 60), v: 1, age: 0, ph: rnd(0, 6.28) });
        try { bridge.audio.pop(); } catch (er) { /* ignore */ }
      }
    }
    // ---- 보석(경험치) ----
    for (let i = A.gems.length - 1; i >= 0; i--) {
      const g = A.gems[i];
      g.age += dt;
      const dx = A.px - g.x, dy = A.py - g.y, d = Math.hypot(dx, dy) || 1;
      const mag = 92 + A.level * 3;
      if (d < mag || g.age > 2.2) {
        const pull = 320 + g.age * 120;
        g.vx += dx / d * pull * dt * 3; g.vy += dy / d * pull * dt * 3;
      }
      g.x += g.vx * dt; g.y += g.vy * dt; g.vx *= Math.pow(0.2, dt); g.vy *= Math.pow(0.2, dt);
      if (d < 20) {
        A.gems.splice(i, 1);
        A.xp += g.v;
        A.score += 4;
        A.sparks.push({ x: g.x, y: g.y, t: 0, dur: 0.25, col: '#9fe6ff' });
        while (A.xp >= A.xpNeed) { A.xp -= A.xpNeed; A.xpNeed = 8 + A.level * 4; arenaLevelUp(); }
        if (performance.now() - (A.coinSfxAt || 0) > 90) { A.coinSfxAt = performance.now(); try { bridge.audio.coin(); } catch (er) { /* ignore */ } }
        continue;
      }
      if (g.age > 12) A.gems.splice(i, 1);
    }
    // ---- 점수 마일스톤 (칼날 추가 + 이펙트 폭발) ----
    if (A.score >= A.nextMile) {
      A.nextMile += 2500;
      if (A.blades < 12) { A.blades++; arenaNova(true); showArenaBanner(tr('arenaMilestone') + '  (' + A.blades + '/12)'); }
      else { arenaNova(true); A.score += 200; arenaAddText(A.px, A.py - 44, '+200', '#ffe066', 22); showArenaBanner(tr('arenaMilestoneMax')); }
      try { bridge.audio.merge(4); } catch (er) { /* ignore */ }
    }
    // ---- 스폰 ----
    A.spawnT -= dt;
    if (A.spawnT <= 0 && A.enemies.length < 72) {
      A.spawnT = Math.max(0.26, 0.92 - A.t * 0.011);
      arenaSpawnEnemy();
      if (A.t > 30 && Math.random() < 0.35) arenaSpawnEnemy();
    }
    // ---- 이펙트 ----
    for (let i = A.parts.length - 1; i >= 0; i--) { const p = A.parts[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.pow(0.25, dt); p.vy *= Math.pow(0.25, dt); if (p.life <= 0) A.parts.splice(i, 1); }
    for (let i = A.texts.length - 1; i >= 0; i--) { const t = A.texts[i]; t.life -= dt; t.y += t.vy * dt; t.vy *= 0.93; if (t.life <= 0) A.texts.splice(i, 1); }
    for (let i = A.rings.length - 1; i >= 0; i--) { const r = A.rings[i]; r.t += dt; if (r.t >= r.dur) A.rings.splice(i, 1); }
    for (let i = A.bolts.length - 1; i >= 0; i--) { const b = A.bolts[i]; b.t += dt; if (b.t >= b.dur) A.bolts.splice(i, 1); }
    for (let i = A.sparks.length - 1; i >= 0; i--) { const s = A.sparks[i]; s.t += dt; if (s.t >= s.dur) A.sparks.splice(i, 1); }
    updateArenaHud();
  }

  function arenaDamage(e, dmg, col) {
    const A = ARENA;
    e.hp -= dmg; e.flash = 1;
    arenaAddText(e.x + rnd(-6, 6), e.y - 14 - rnd(0, 8), Math.round(dmg), col, 15);
    arenaBurst(e.x, e.y, [col, '#ffffff'], 3, false);
  }
  function arenaDie() {
    const A = ARENA;
    A.over = true; A.deathT = 0.75;
    A.shake = 16; A.flash = 0.6;
    arenaBurst(A.px, A.py, ['#ffe066', '#ff8a8a', '#ffffff', '#ffd166'], 44, true);
    arenaRing(A.px, A.py, '#ff8a8a', 20, 240, 0.7);
    try { bridge.audio.explosion(); bridge.audio.defeat(); } catch (e) { /* ignore */ }
  }

  function updateArenaHud() {
    const A = ARENA;
    els.arScore.textContent = fmtNum(A.score);
    els.arBest.textContent = fmtNum(Math.max(miniState().arena.best, Math.floor(A.score)));
    els.arTime.textContent = Math.floor(A.t / 60) + ':' + String(Math.floor(A.t % 60)).padStart(2, '0');
    els.arBlades.textContent = A.blades;
    els.arLevel.textContent = A.level;
    const pct = clamp(A.hp / A.maxHp, 0, 1) * 100;
    els.arHpFill.style.width = pct + '%';
    els.arHpText.textContent = Math.ceil(A.hp) + ' / ' + A.maxHp;
    if (A.combo >= 2) { els.arCombo.hidden = false; els.arComboNum.textContent = 'x' + A.combo; } else els.arCombo.hidden = true;
  }

  function arenaFrame(now) {
    const A = ARENA;
    if (!A.running) return;
    let dt = (now - A.last) / 1000; A.last = now;
    if (!(dt > 0)) dt = 0.016;
    dt = Math.min(0.05, dt);
    if (A.over) {
      A.deathT -= dt;
      // 잔불 이펙트만 계속
      for (let i = A.parts.length - 1; i >= 0; i--) { const p = A.parts[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.life <= 0) A.parts.splice(i, 1); }
      if (A.deathT <= 0) { finishArena(false); return; }
    } else if (!A.paused) {
      arenaUpdate(dt);
      if (!A.running) return;
    }
    arenaDraw(now / 1000);
    A.raf = requestAnimationFrame(arenaFrame);
  }

  function arenaDraw(ts) {
    const A = ARENA, ctx = els.arenaCanvas.getContext('2d');
    const W = A.W, H = A.H;
    ctx.setTransform(A.DPR, 0, 0, A.DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    if (A.shake > 0.3 && !A.paused) ctx.translate(rnd(-A.shake, A.shake) * 0.6, rnd(-A.shake, A.shake) * 0.6);

    // ---- 배경: 별빛 아레나 바닥 ----
    const bg = ctx.createRadialGradient(W / 2, H * 0.48, 30, W / 2, H * 0.48, Math.max(W, H) * 0.78);
    bg.addColorStop(0, '#2b2368'); bg.addColorStop(0.42, '#171342'); bg.addColorStop(1, '#070620');
    ctx.fillStyle = bg; ctx.fillRect(-20, -20, W + 40, H + 40);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const s of A.stars) {
      const a = 0.22 + 0.5 * Math.max(0, Math.sin(ts * s.sp + s.ph));
      ctx.globalAlpha = a * 0.8; ctx.fillStyle = '#fff2c8';
      ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, 6.283); ctx.fill();
    }
    ctx.restore();
    // 바닥 룬 링
    ctx.save(); ctx.translate(W / 2, H * 0.5); ctx.globalAlpha = 0.5;
    ctx.strokeStyle = 'rgba(150,130,255,.22)'; ctx.lineWidth = 1.5;
    for (const r of [70, 140, 210, 280, 350]) { ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.283); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(180,160,255,.14)';
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 70, Math.sin(a) * 70); ctx.lineTo(Math.cos(a) * 360, Math.sin(a) * 360); ctx.stroke(); }
    ctx.rotate(ts * 0.08); ctx.strokeStyle = 'rgba(255,215,120,.16)'; ctx.lineWidth = 2.5; ctx.setLineDash([14, 18]);
    ctx.beginPath(); ctx.arc(0, 0, 250, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();

    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    // ---- 경험치 보석 ----
    for (const g of A.gems) {
      const bob = Math.sin(ts * 6 + g.ph) * 2;
      glowDisc(ctx, g.x, g.y + bob, 13, 'rgba(160,235,255,.6)', 'rgba(80,180,255,0)');
      ctx.save(); ctx.translate(g.x, g.y + bob); ctx.rotate(ts * 2.4 + g.ph);
      ctx.fillStyle = '#dff8ff'; ctx.strokeStyle = '#9fe6ff'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(5, 0); ctx.lineTo(0, 7); ctx.lineTo(-5, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    // ---- 충격 링 ----
    for (const r of A.rings) {
      const p = clamp(r.t / r.dur, 0, 1);
      ctx.save(); ctx.globalAlpha = (1 - p) * 0.9; ctx.strokeStyle = r.col; ctx.lineWidth = 5 * (1 - p) + 1;
      ctx.shadowColor = r.col; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r0 + (r.r1 - r.r0) * easeOut(p), 0, 6.283); ctx.stroke();
      ctx.restore();
    }
    // ---- 번개 ----
    for (const b of A.bolts) {
      const p = clamp(b.t / b.dur, 0, 1);
      ctx.save(); ctx.globalAlpha = 1 - p * p; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      for (const pass of [[8, 'rgba(255,230,90,.55)'], [4, '#ffef8a'], [1.8, '#ffffff']]) {
        ctx.strokeStyle = pass[1]; ctx.lineWidth = pass[0]; ctx.shadowColor = '#ffe14d'; ctx.shadowBlur = pass[0] > 4 ? 14 : 4;
        ctx.beginPath(); b.pts.forEach((pt, i) => { if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y); }); ctx.stroke();
      }
      ctx.restore();
    }
    // ---- 보석 흡수 반짝임 ----
    for (const s of A.sparks) { const p = s.t / s.dur; ctx.save(); ctx.globalAlpha = 1 - p; glowDisc(ctx, s.x, s.y, 14 * (1 - p * 0.5), s.col, 'rgba(120,220,255,0)'); ctx.restore(); }
    ctx.restore();

    // ---- 적 ----
    const list = A.enemies.slice().sort((a, b) => a.y - b.y);
    for (const e of list) {
      const def = D.MONSTERS[e.kind], im = IMGS[def.img];
      if (!im || !im.naturalWidth) continue;
      const h = e.r * 2.9, w = h * im.width / im.height;
      const bob = Math.sin(ts * 4 + e.bob) * 1.6;
      // 그림자
      ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#04031a';
      ctx.beginPath(); ctx.ellipse(e.x, e.y + e.r * 0.7, e.r * 0.9, e.r * 0.32, 0, 0, 6.283); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(e.x, e.y + bob);
      ctx.drawImage(im, -w / 2, -h / 2, w, h);
      if (e.flash > 0) { const wi = whiteSprite(def.img); if (wi) { ctx.save(); ctx.globalAlpha = Math.min(0.85, e.flash * 1.1); ctx.drawImage(wi, -w / 2, -h / 2, w, h); ctx.restore(); } }
      ctx.restore();
      if (e.stunT > 0) { ctx.save(); ctx.fillStyle = '#ffe066'; for (let k = 0; k < 2; k++) { const a = ts * 6 + k * Math.PI; ctx.beginPath(); ctx.arc(e.x + Math.cos(a) * 12, e.y - h * 0.62 + Math.sin(a) * 4, 2.2, 0, 6.283); ctx.fill(); } ctx.restore(); }
      if (e.hp < e.maxHp) {
        const bw = Math.max(20, e.r * 2), bx = e.x - bw / 2, by = e.y - h * 0.62 - 8;
        ctx.fillStyle = 'rgba(8,6,30,.8)'; ctx.fillRect(bx - 1, by - 1, bw + 2, 5);
        const ratio = clamp(e.hp / e.maxHp, 0, 1);
        ctx.fillStyle = ratio > 0.5 ? '#ff8a8a' : (ratio > 0.25 ? '#ffb347' : '#ffd166');
        ctx.fillRect(bx, by, bw * ratio, 3);
      }
    }

    // ---- 영웅 + 칼날 ----
    const hd = D.HEROES[arenaHero], him = loadImg(hd.img);
    const A_col = hd.glow;
    // 오라 (7개↑ 화염 / 10개↑ 번개)
    if (A.blades >= 7 || A.level >= 6) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const pr = 1 + 0.06 * Math.sin(ts * 6);
      ctx.globalAlpha = 0.55;
      glowDisc(ctx, A.px, A.py, 70 * pr, 'rgba(255,140,50,.5)', 'rgba(255,70,20,0)');
      ctx.strokeStyle = 'rgba(255,170,80,.75)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(A.px, A.py, 62 * pr, 0, 6.283); ctx.stroke();
      if (A.blades >= 10) {
        ctx.strokeStyle = 'rgba(150,230,255,.8)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(A.px, A.py, 72 * pr, ts * 2, ts * 2 + 4.4); ctx.stroke();
        ctx.beginPath(); ctx.arc(A.px, A.py, 72 * pr, ts * 2 + Math.PI, ts * 2 + Math.PI + 4.4); ctx.stroke();
      }
      ctx.restore();
    }
    // 칼날 잔상 궤도
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(255,220,130,.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(A.px, A.py, A.bladeR, 0, 6.283); ctx.stroke();
    for (let k = 0; k < A.blades; k++) {
      const a = A.bladeAng + k * 6.283 / A.blades;
      const bx = A.px + Math.cos(a) * A.bladeR, by = A.py + Math.sin(a) * A.bladeR;
      // 검기 잔상 아크
      const grad = ctx.createLinearGradient(A.px, A.py, bx, by);
      grad.addColorStop(0, 'rgba(255,210,110,0)'); grad.addColorStop(0.75, 'rgba(255,215,120,.35)'); grad.addColorStop(1, 'rgba(255,240,180,.85)');
      ctx.strokeStyle = grad; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(A.px, A.py, A.bladeR, a - 0.75, a - 0.08); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,250,220,.75)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(A.px, A.py, A.bladeR, a - 0.5, a - 0.04); ctx.stroke();
      // 칼날 본체
      ctx.save(); ctx.translate(bx, by); ctx.rotate(a + Math.PI / 2 + Math.sin(ts * 14 + k) * 0.08);
      glowDisc(ctx, 0, 0, 26, 'rgba(255,225,130,.75)', 'rgba(255,170,40,0)');
      const bl = ctx.createLinearGradient(0, -20, 0, 22);
      bl.addColorStop(0, '#fffdf0'); bl.addColorStop(0.5, '#ffe08a'); bl.addColorStop(1, '#ffb347');
      ctx.fillStyle = bl; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(7, -6); ctx.lineTo(4, 12); ctx.lineTo(0, 18); ctx.lineTo(-4, 12); ctx.lineTo(-7, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.shadowBlur = 0; ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(0, -4, 2.6, 0, 6.283); ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 영웅 스프라이트
    if (him && him.naturalWidth) {
      const hh = 62, ww = hh * him.width / him.height;
      const blink = A.invuln > 0 && Math.floor(ts * 18) % 2 === 0;
      ctx.save(); ctx.translate(A.px, A.py + (A.moving ? Math.sin(ts * 14) * 2 : Math.sin(ts * 3) * 1.6));
      ctx.globalAlpha = blink ? 0.55 : 1;
      if (A.hitFlash > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDisc(ctx, 0, 0, 46, 'rgba(255,120,120,.8)', 'rgba(255,60,60,0)'); ctx.restore(); }
      glowDisc(ctx, 0, 0, 44, `rgba(${A_col},.4)`, `rgba(${A_col},0)`);
      ctx.drawImage(him, -ww / 2, -hh * 0.62, ww, hh);
      ctx.restore();
    }

    // ---- 파티클 ----
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const p of A.parts) {
      const a = clamp(p.life / p.max, 0, 1);
      ctx.globalAlpha = a; ctx.fillStyle = p.col;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 6.283); ctx.fill();
    }
    ctx.restore();

    // ---- 데미지 텍스트 ----
    for (const tx of A.texts) {
      const a = clamp(tx.life / tx.max, 0, 1);
      ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.8); ctx.translate(tx.x, tx.y);
      ctx.font = `bold ${tx.size}px 'SBJua', 'Noto Sans KR', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      ctx.lineWidth = 4.5; ctx.strokeStyle = 'rgba(10,6,34,.9)'; ctx.strokeText(tx.text, 0, 0); ctx.fillStyle = tx.col; ctx.fillText(tx.text, 0, 0);
      ctx.restore();
    }
    ctx.restore();

    if (A.flash > 0) { ctx.save(); ctx.globalAlpha = Math.min(0.55, A.flash * 0.6); ctx.fillStyle = '#fff6d8'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (A.hitFlash > 0) { ctx.save(); ctx.globalAlpha = Math.min(0.4, A.hitFlash * 0.4); ctx.fillStyle = '#ff3b5c'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (A.hp / A.maxHp <= 0.3 && !A.over) {
      ctx.save(); const a = 0.16 + 0.12 * Math.sin(ts * 6); const g = ctx.createLinearGradient(0, H - 140, 0, H); g.addColorStop(0, 'rgba(255,40,60,0)'); g.addColorStop(1, `rgba(255,40,60,${a})`); ctx.fillStyle = g; ctx.fillRect(0, H - 140, W, 140); ctx.restore();
    }
  }

  function finishArena(quit) {
    const A = ARENA;
    A.running = false; A.over = true;
    cancelAnimationFrame(A.raf);
    els.arenaHud.hidden = true; els.arenaPause.hidden = true; els.arenaJoy.hidden = true;
    els.arBanner.hidden = true;
    const m = miniState(), s = bridge.getSave();
    const score = Math.floor(A.score);
    const isNew = score > m.arena.best;
    if (isNew) m.arena.best = score;
    m.arena.plays = (m.arena.plays || 0) + 1;
    let gold = clamp(Math.round(score / 16), 5, 500);
    let gems = clamp(Math.floor(score / 700), 0, 15);
    const dbl = (s.bank.buffs.arena2x || 0) > 0;
    if (dbl) { gold *= 2; gems *= 2; s.bank.buffs.arena2x = Math.max(0, s.bank.buffs.arena2x - 1); }
    bridge.addGold(gold); bridge.addGems(gems); bridge.persist();
    els.arNewRecord.hidden = !isNew;
    els.arResScore.textContent = fmtNum(score);
    els.arResKills.textContent = A.kills;
    els.arResTime.textContent = Math.floor(A.t / 60) + ':' + String(Math.floor(A.t % 60)).padStart(2, '0');
    els.arResCombo.textContent = 'x' + A.maxCombo;
    els.arResBest.textContent = fmtNum(m.arena.best);
    els.arReward.innerHTML = `🪙 +${gold}${dbl ? ' ×2' : ''}${gems > 0 ? ' · 💎 +' + gems + (dbl ? ' ×2' : '') : ''}${quit ? ' <small>(' + tr('arenaQuit') + ')</small>' : ''}`;
    els.arenaResult.hidden = false;
    try { bridge.audio.victory(); } catch (e) { /* ignore */ }
    refresh();
  }

  /* ------------------------------------------------------------------ */
  /* 🃏 행운 카드 뒤집기                                                  */
  /* ------------------------------------------------------------------ */
  const CARD_COST_GOLD = 30, CARD_COST_GEM = 3;
  let deck = [];
  let cardPhase = 'idle'; // idle | picking | flipped
  let cardRevealT = 0, cardPickIdx = -1, cardRewardNow = null;

  function rw(r) { return r; }
  function rollCardReward() {
    const pool = [
      { t: 'gold_s', w: 24 }, { t: 'gold_l', w: 13 }, { t: 'gem_s', w: 20 }, { t: 'gem_l', w: 6 },
      { t: 'summon', w: 10 }, { t: 'frame', w: 6 }, { t: 'buff2x', w: 8 }, { t: 'jackpot', w: 5 }
    ];
    let tot = 0; pool.forEach((p) => { tot += p.w; });
    let r = Math.random() * tot, pick = pool[0];
    for (const p of pool) { r -= p.w; if (r <= 0) { pick = p; break; } }
    const s = pick.t;
    if (s === 'gold_s') { const g = rndi(15, 30); return { t: s, icon: '🪙', short: '+' + g + 'G', title: '🪙 ' + tr('rwGold') + ' +' + g, sub: '' }; }
    if (s === 'gold_l') { const g = rndi(60, 120); return { t: s, icon: '💰', short: '+' + g + 'G', title: '💰 ' + tr('rwGold') + ' 대박 +' + g, sub: '' }; }
    if (s === 'gem_s') { const g = rndi(2, 4); return { t: s, icon: '💎', short: '+' + g + '💎', title: '💎 ' + tr('rwGem') + ' +' + g, sub: '' }; }
    if (s === 'gem_l') { const g = rndi(6, 10); return { t: s, icon: '💠', short: '+' + g + '💎', title: '💠 ' + tr('rwGem') + ' +' + g, sub: '' }; }
    if (s === 'summon') return { t: s, icon: '🎟️', short: '★2 소환권', title: '🎟️ ' + tr('rwTicket') + ' +1', sub: '' };
    if (s === 'frame') return { t: s, icon: '✨', short: '★별빛 프레임', title: '✨ ' + tr('rwFrame'), sub: '' };
    if (s === 'buff2x') return { t: s, icon: '🔥', short: '2배 버프', title: '🔥 ' + tr('rwBuff2x') + ' +1', sub: '' };
    return { t: 'jackpot', icon: '★', short: '황금 상자', title: tr('rwJackpot'), sub: '' };
  }

  function buildDeck() {
    deck = [];
    for (let i = 0; i < 9; i++) deck.push(rollCardReward());
    cardPickIdx = -1; cardRewardNow = null;
  }

  function applyCardReward(r) {
    const s = bridge.getSave();
    switch (r.t) {
      case 'gold_s': case 'gold_l': {
        const g = parseInt(r.short.replace(/[^0-9]/g, ''), 10) || 0;
        bridge.addGold(g); return { title: r.title, sub: '' };
      }
      case 'gem_s': case 'gem_l': {
        const g = parseInt(r.short.replace(/[^0-9]/g, ''), 10) || 0;
        bridge.addGems(g); return { title: r.title, sub: '' };
      }
      case 'summon': bridge.addTicket(1); return { title: r.title, sub: tr('rwSummonSub') };
      case 'frame': {
        if ((s.bank.frames || 0) < 1) { bridge.addFrame(); return { title: r.title, sub: '' }; }
        bridge.addGold(80); bridge.addGems(6); return { title: r.title, sub: tr('rwFrameOwned') };
      }
      case 'buff2x': bridge.addBuff('arena2x', 1); return { title: r.title, sub: tr('arenaBuff2x') };
      default: {
        bridge.addGold(200); bridge.addGems(15); bridge.addTicket(1);
        return { title: r.title, sub: '🪙 +200 · 💎 +15 · 🎟️ +1' };
      }
    }
  }

  function cardsFrameHTML() {
    const frameOn = (bridge.getSave().bank.frames || 0) > 0;
    let html = '';
    for (let i = 0; i < 9; i++) {
      const d = deck[i] || { icon: '✦', short: '' };
      html += `<button type="button" class="fcard${frameOn ? ' frame-on' : ''}" data-i="${i}" aria-label="card ${i + 1}">
        <span class="fc-face fc-back"></span>
        <span class="fc-face fc-front"><span class="fc-ico">${d.icon}</span><span class="fc-txt">${d.short}</span></span>
      </button>`;
    }
    return html;
  }

  function renderCards() {
    if (!deck.length) buildDeck();
    els.cardsGrid.innerHTML = cardsFrameHTML();
  }

  function renderCardsInfo() {
    if (cardPhase === 'idle' && !deck.length) renderCards();
    const m = miniState(), s = bridge.getSave(), bank = s.bank || {};
    const free = cardsFree();
    els.cardsFree.textContent = tr('cardsFreeFmt', { a: free, b: 5 });
    els.cardsGem.textContent = bank.gems || 0;
    els.cardsGold.textContent = bank.gold || 0;
    els.cardsTicket.textContent = bank.tickets || 0;
    if (cardPhase === 'idle') {
      if (free > 0) {
        els.cardsResult.hidden = false;
        els.cardsResult.innerHTML = `<span class="cr-sub">✨ ${tr('cardsPick')} · ${tr('cardsTapLeft', { n: free })}</span>`;
      } else {
        els.cardsResult.hidden = false;
        els.cardsResult.innerHTML = `<span class="cr-sub">${tr('cardsNoAttempt')}</span>`;
      }
      els.cardsActions.classList.toggle('no-free', free <= 0);
      els.cardsFlipBtn.textContent = free > 0 ? tr('cardsShuffle') : ('🪙 ' + CARD_COST_GOLD + ' ' + tr('cardsExtra'));
      els.cardsFlipBtn.disabled = false;
    }
    void m;
  }
  function openCards() {
    normalizeDaily();
    cardPhase = 'idle';
    buildDeck();
    renderCards();
    els.cardsResult.hidden = true;
    els.cardsResult.innerHTML = '';
    els.jackpotMask.hidden = true;
    els.cardsOverlay.hidden = false;
    renderCardsInfo();
    try { bridge.audio.select(); } catch (e) { /* ignore */ }
  }

  function cardsStartShuffle() {
    // free attempt remaining → just reshuffle; otherwise buy a gold attempt
    const free = cardsFree();
    if (free <= 0) {
      if (!bridge.spendGold(CARD_COST_GOLD)) { cardsMsg(tr('notEnoughGold')); return; }
      const m = miniState(); m.cards.bonus = (m.cards.bonus || 0) + 1; bridge.persist();
    }
    buildDeck();
    renderCards();
    els.cardsResult.hidden = false;
    els.cardsResult.innerHTML = `<span class="cr-big">${tr('cardsPick')}</span>`;
    cardPhase = 'picking';
    try { bridge.audio.select(); } catch (e) { /* ignore */ }
  }
  function cardsMsg(text) {
    els.cardsResult.hidden = false;
    els.cardsResult.innerHTML = `<span class="cr-sub" style="color:#ffb0b8">${text}</span>`;
    try { bridge.audio.deny(); } catch (e) { /* ignore */ }
  }

  function cardsPick(i) {
    if (cardPhase !== 'picking') {
      if (cardPhase === 'idle' && cardsFree() <= 0) cardsMsg(tr('cardsNoAttempt'));
      return;
    }
    cardPhase = 'flipped';
    cardPickIdx = i;
    const node = els.cardsGrid.querySelector(`.fcard[data-i="${i}"]`);
    if (node) node.classList.add('flipped');
    const r = deck[i];
    cardRewardNow = r;
    const m = miniState();
    if (cardsFree() > 0) { if ((m.cards.bonus || 0) > 0) m.cards.bonus--; else m.cards.used++; }
    m.cards.total = (m.cards.total || 0) + 1;
    const res = applyCardReward(r);
    bridge.persist();
    if (r.t === 'jackpot') {
      els.jackpotReward.textContent = res.sub;
      els.jackpotMask.hidden = false;
      burstJackpot();
      try { bridge.audio.victory(); bridge.audio.explosion(); } catch (e) { /* ignore */ }
      els.cardsResult.hidden = false;
      els.cardsResult.className = 'cards-result jackpot';
      els.cardsResult.innerHTML = `<span class="cr-big">${res.title}</span><span class="cr-sub">${res.sub}</span>`;
    } else {
      els.cardsResult.className = 'cards-result';
      els.cardsResult.hidden = false;
      els.cardsResult.innerHTML = `<span class="cr-big">${res.title}</span><span class="cr-sub">${res.sub}</span>`;
      burstAtCard(node, r.t === 'gold_l' || r.t === 'gem_l' || r.t === 'summon' || r.t === 'frame' || r.t === 'buff2x');
      try { bridge.audio.merge(r.t === 'gold_s' || r.t === 'gem_s' ? 2 : 4); bridge.audio.coin(); } catch (e) { /* ignore */ }
    }
    updateCardsButtons();
    refresh();
    cardRevealT = setTimeout(() => {
      // 다음 시도 준비: 카드 다시 섞기
      if (els.cardsOverlay.hidden) return;
      if (r.t === 'jackpot' && !els.jackpotMask.hidden) { cardPhase = 'flipped-wait'; return; }
      cardsResetDeck();
    }, 1700);
  }
  function cardsResetDeck() {
    if (els.cardsOverlay.hidden) return;
    buildDeck();
    renderCards();
    cardPhase = 'idle';
    els.cardsResult.hidden = false;
    els.cardsResult.className = 'cards-result';
    const free = cardsFree();
    if (free > 0) els.cardsResult.innerHTML = `<span class="cr-sub">✨ ${tr('cardsPick')} · ${tr('cardsTapLeft', { n: free })}</span>`;
    else els.cardsResult.innerHTML = `<span class="cr-sub">${tr('cardsNoAttempt')}</span>`;
    updateCardsButtons();
    renderCardsInfo();
  }
  function updateCardsButtons() {
    const m = miniState(), bank = bridge.getSave().bank || {};
    const free = cardsFree();
    const canBuy = cardPhase === 'idle';
    els.cardsFlipBtn.textContent = free > 0 ? tr('cardsShuffle') : ('🪙 ' + CARD_COST_GOLD + ' ' + tr('cardsExtra'));
    els.cardsFlipBtn.disabled = !canBuy;
    els.cardsBuyGold.disabled = !canBuy && cardPhase !== 'idle';
    els.cardsBuyGem.disabled = !canBuy && cardPhase !== 'idle';
    els.cardsGem.textContent = bank.gems || 0; els.cardsGold.textContent = bank.gold || 0; els.cardsTicket.textContent = bank.tickets || 0;
    els.cardsFree.textContent = tr('cardsFreeFmt', { a: free, b: 5 });
    void m;
  }
  function cardsBuy(kind) {
    if (cardPhase !== 'idle') return;
    if (kind === 'gold') { if (!bridge.spendGold(CARD_COST_GOLD)) { cardsMsg(tr('notEnoughGold')); return; } }
    else { if (!bridge.spendGems(CARD_COST_GEM)) { cardsMsg(tr('notEnoughGems')); return; } }
    const m = miniState(); m.cards.bonus = (m.cards.bonus || 0) + 1; bridge.persist();
    buildDeck(); renderCards();
    cardPhase = 'picking';
    els.cardsResult.hidden = false; els.cardsResult.className = 'cards-result';
    els.cardsResult.innerHTML = `<span class="cr-big">${tr('cardsPick')}</span><span class="cr-sub">${tr('cardsTapLeft', { n: cardsFree() })}</span>`;
    updateCardsButtons();
    refresh();
    try { bridge.audio.select(); } catch (e) { /* ignore */ }
  }
  function burstAtCard(node, big) {
    if (!node) return;
    const r = node.getBoundingClientRect();
    const host = els.cardsOverlay;
    const hr = host.getBoundingClientRect();
    for (let i = 0; i < (big ? 16 : 9); i++) {
      const sp = document.createElement('i');
      sp.className = 'ul-p' + (i % 3 === 0 ? ' star' : '');
      const a = Math.random() * 6.283, d = 40 + Math.random() * 80;
      sp.style.position = 'fixed';
      sp.style.left = (r.left + r.width / 2 - hr.left) + 'px'; sp.style.top = (r.top + r.height / 2 - hr.top) + 'px';
      sp.style.zIndex = '8';
      sp.style.setProperty('--dx', Math.cos(a) * d + 'px'); sp.style.setProperty('--dy', Math.sin(a) * d + 'px');
      sp.style.background = ['#ffe08a', '#ff9ecb', '#8fe6ff', '#a8f08a', '#ffffff'][i % 5];
      host.appendChild(sp);
      setTimeout(() => sp.remove(), 1000);
    }
  }
  function burstJackpot() {
    const box = els.jackpotParticles; box.innerHTML = '';
    for (let i = 0; i < 34; i++) {
      const sp = document.createElement('i'); sp.className = 'jp-p';
      const a = Math.random() * 6.283, d = 80 + Math.random() * 170;
      sp.style.setProperty('--dx', Math.cos(a) * d + 'px'); sp.style.setProperty('--dy', Math.sin(a) * d + 'px');
      sp.style.background = ['#ffe08a', '#fff6d8', '#ff9ecb', '#8fe6ff', '#ffd166'][i % 5];
      sp.style.animationDelay = (i * 0.012) + 's';
      box.appendChild(sp);
    }
  }

  /* ------------------------------------------------------------------ */
  /* 🔮 매일 별빛 캡슐                                                    */
  /* ------------------------------------------------------------------ */
  let capBusy = false;
  function capsuleRewardRoll() {
    const pool = [{ t: 'gold', w: 34 }, { t: 'gems', w: 26 }, { t: 'star', w: 20 }, { t: 'luck', w: 20 }];
    let tot = 0; pool.forEach((p) => { tot += p.w; });
    let r = Math.random() * tot, pick = pool[0];
    for (const p of pool) { r -= p.w; if (r <= 0) { pick = p; break; } }
    if (pick.t === 'gold') { const g = rndi(20, 80); return { t: 'gold', cls: 'gold', icon: '🪙', title: '🪙 ' + tr('rwGold') + ' +' + g, sub: tr('capsuleSubGold'), apply: () => bridge.addGold(g) }; }
    if (pick.t === 'gems') { const g = rndi(1, 5); return { t: 'gems', cls: 'gem', icon: '💎', title: '💎 ' + tr('rwGem') + ' +' + g, sub: tr('capsuleSubGem'), apply: () => bridge.addGems(g) }; }
    if (pick.t === 'star') return { t: 'star', cls: 'star', icon: '★', title: '★ ' + tr('rwStarUp'), sub: tr('capsuleSubStar'), apply: () => bridge.addBuff('heroUp', 1) };
    return { t: 'luck', cls: 'luck', icon: '🍀', title: '🍀 ' + tr('rwLuck') + ' +' + tr('rwCard') + ' 1', sub: tr('capsuleSubLuck'), apply: () => { const m = miniState(); m.cards.bonus = (m.cards.bonus || 0) + 1; m.cards.date = todayStr(); bridge.addGems(2); bridge.persist(); } };
  }
  function renderCapsuleBalls() {
    const cols = ['gold', 'gem', 'star', 'luck'];
    let html = '<div class="cap-shine"></div>';
    // 돔 안에 통통 튀는 캡슐 14개 (원형 안쪽 배치)
    const spots = [[24, 34], [62, 22], [104, 26], [140, 40], [20, 82], [56, 70], [96, 66], [134, 78], [152, 104], [30, 126], [70, 114], [108, 116], [138, 134], [88, 148], [46, 146]];
    spots.forEach((p, i) => {
      const c = cols[(i * 3 + 1) % 4];
      html += `<span class="cap-ball ${c}" style="left:${p[0]}px;top:${p[1]}px;--bd:${(1.5 + (i % 5) * 0.22).toFixed(2)}s;--bx:${(i % 2 ? 6 : -7)}px;--by:${-6 - (i % 4) * 2}px;--by2:${8 + (i % 3) * 3}px;animation-delay:-${(i * 0.37).toFixed(2)}s"></span>`;
    });
    els.capDome.innerHTML = html;
  }
  function renderCapsuleInfo() {
    const left = capsuleLeft(), bank = bridge.getSave().bank || {};
    els.capsuleFree.textContent = tr('capsuleLeftFmt', { n: left });
    els.capsuleGem.textContent = bank.gems || 0; els.capsuleGold.textContent = bank.gold || 0;
    els.capsuleBtn.disabled = left <= 0 || capBusy;
    els.capsuleBtn.textContent = left > 0 ? (tr('capsuleBtn') + ' · ' + tr('capsuleLeftFmt', { n: left })) : tr('capsuleDone');
  }
  function openCapsule() {
    normalizeDaily();
    els.capsuleOverlay.hidden = false;
    renderCapsuleBalls();
    els.capsuleReward.innerHTML = `<span>${tr('capsuleHint')}</span>`;
    capBusy = false;
    renderCapsuleInfo();
    try { bridge.audio.select(); } catch (e) { /* ignore */ }
  }
  function capsulePop() {
    if (capBusy) return;
    const left = capsuleLeft();
    if (left <= 0) return;
    capBusy = true;
    const m = miniState();
    if (m.capsule.date !== todayStr()) { m.capsule.date = todayStr(); m.capsule.used = 0; }
    m.capsule.used++; m.capsule.total = (m.capsule.total || 0) + 1;
    const r = capsuleRewardRoll();
    bridge.persist();
    renderCapsuleInfo();
    // 떨어지는 캡슐
    const drop = document.createElement('span');
    drop.className = 'cap-drop cap-ball ' + r.cls;
    els.capDome.parentElement.appendChild(drop);
    try { bridge.audio.select(); bridge.audio.summon(); } catch (e) { /* ignore */ }
    setTimeout(() => {
      drop.remove();
      // 팡 터짐 파티클
      const box = els.capBurst; box.innerHTML = '';
      const pc = { gold: '#ffd166', gem: '#8fe6ff', star: '#c08bff', luck: '#8be36b' }[r.cls];
      for (let i = 0; i < 18; i++) {
        const sp = document.createElement('i'); sp.className = 'cb-p';
        const a = Math.random() * 6.283, d = 30 + Math.random() * 70;
        sp.style.setProperty('--dx', Math.cos(a) * d + 'px'); sp.style.setProperty('--dy', Math.sin(a) * d + 'px');
        sp.style.background = [pc, '#ffffff', '#ffe08a'][i % 3];
        box.appendChild(sp);
      }
      r.apply();
      bridge.persist();
      els.capsuleReward.innerHTML = `<span class="cr-pop">${r.title}</span><span class="cr-sub">${r.sub}</span>`;
      try { bridge.audio.pop(); bridge.audio.merge(r.t === 'luck' || r.t === 'star' ? 4 : 2); bridge.audio.coin(); } catch (e) { /* ignore */ }
      refresh();
      setTimeout(() => { capBusy = false; renderCapsuleInfo(); refresh(); }, 450);
    }, 520);
  }

  /* ------------------------------------------------------------------ */
  /* 📅 7일 무료 출석                                                     */
  /* ------------------------------------------------------------------ */
  const ATTEND_REWARDS = [
    { gold: 20, icon: '🪙', txt: '+20G' },
    { gold: 30, icon: '🪙', txt: '+30G' },
    { gems: 3, icon: '💎', txt: '+3💎' },
    { gold: 50, icon: '🪙', txt: '+50G' },
    { gems: 5, icon: '💎', txt: '+5💎' },
    { gold: 80, icon: '🪙', txt: '+80G' },
    { gold: 250, gems: 20, ticket: 1, icon: '★', txt: '+250G +20💎 ★2 소환권' }
  ];
  let attendAnimT = 0, attendStamping = false;
  function renderAttend() {
    const m = miniState();
    const attended = m.attend.lastDate === todayStr();
    const nextDay = attendNextDay(); // 0 if attended today
    const doneDay = attended ? m.attend.day : (nextDay - 1);
    let html = '';
    for (let d = 1; d <= 7; d++) {
      const rw = ATTEND_REWARDS[d - 1];
      const isDone = d <= doneDay;
      const isToday = !attended && d === nextDay;
      const cls = 'ad-card' + (d === 7 ? ' day7' : '') + (isDone ? ' done' : '') + (isToday ? ' today' : '');
      const txt = d === 7 ? tr('attendDay7Txt') : rw.txt;
      html += `<div class="${cls}" data-d="${d}">
        <span class="ad-day">${d === 7 ? '👑 ' + tr('attendBig') : tr('attendDayShort', { n: d }) + (isToday ? ' · ' + tr('attendToday') : '')}</span>
        <span class="ad-ico">${rw.icon}</span>
        <span class="ad-txt">${txt}</span>
      </div>`;
    }
    els.attendGrid.innerHTML = html;
    els.attendDayLabel.textContent = attended ? tr('attendDone') : tr('attendDayN', { n: nextDay });
    els.attendBtn.disabled = attended;
    els.attendBtn.textContent = attended ? tr('attendDone') : tr('attendClaim');
  }
  function openAttend() {
    normalizeDaily();
    els.attendOverlay.hidden = false;
    renderAttend();
    try { bridge.audio.select(); } catch (e) { /* ignore */ }
  }
  function attendClaim() {
    const nextDay = attendNextDay();
    if (nextDay <= 0) return;
    const m = miniState();
    const rw = ATTEND_REWARDS[nextDay - 1];
    if (rw.gold) bridge.addGold(rw.gold);
    if (rw.gems) bridge.addGems(rw.gems);
    if (rw.ticket) bridge.addTicket(rw.ticket);
    m.attend.day = nextDay; m.attend.lastDate = todayStr(); m.attend.total = (m.attend.total || 0) + 1;
    bridge.persist();
    // 도장 쾅 애니메이션
    clearTimeout(attendAnimT);
    attendStamping = true;
    renderAttend();
    const card = els.attendGrid.querySelector(`.ad-card[data-d="${nextDay}"]`);
    if (card) {
      const st = document.createElement('span'); st.className = 'ad-stamp'; st.textContent = tr('attendStamp');
      card.appendChild(st);
      const r = card.getBoundingClientRect(), hr = els.attendOverlay.getBoundingClientRect();
      for (let i = 0; i < 14; i++) {
        const sp = document.createElement('i'); sp.className = 'ul-p' + (i % 2 ? ' star' : '');
        sp.style.position = 'fixed';
        sp.style.left = (r.left + r.width / 2 - hr.left) + 'px'; sp.style.top = (r.top + r.height / 2 - hr.top) + 'px';
        sp.style.zIndex = '8';
        const a = Math.random() * 6.283, d = 30 + Math.random() * 70;
        sp.style.setProperty('--dx', Math.cos(a) * d + 'px'); sp.style.setProperty('--dy', Math.sin(a) * d + 'px');
        sp.style.background = ['#ffe08a', '#fff6d8', '#ff9ecb', '#8fe6ff'][i % 4];
        els.attendOverlay.appendChild(sp);
        setTimeout(() => sp.remove(), 1000);
      }
      els.attendBtn.disabled = true;
      els.attendBtn.textContent = tr('attendDone');
      els.attendDayLabel.textContent = tr('attendDayN', { n: nextDay });
    }
    try { bridge.audio.explosion(); bridge.audio.merge(5); bridge.audio.coin(); } catch (e) { /* ignore */ }
    if (nextDay === 7) { try { bridge.audio.victory(); } catch (e) { /* ignore */ } }
    refresh();
    attendAnimT = setTimeout(() => { attendStamping = false; if (!els.attendOverlay.hidden) renderAttend(); }, 1150);
  }

  /* ------------------------------------------------------------------ */
  /* navigation + events                                                 */
  /* ------------------------------------------------------------------ */
  const SUB = ['arenaOverlay', 'cardsOverlay', 'capsuleOverlay', 'attendOverlay'];
  function closeSub() {
    SUB.forEach((id) => { els[id].hidden = true; });
    if (ARENA.running) { ARENA.running = false; cancelAnimationFrame(ARENA.raf); }
    ARENA.drag = null; els.arenaJoy.hidden = true;
    els.hubOverlay.hidden = false;
    renderHub();
  }
  function closeAll() {
    ['hubOverlay', 'arenaOverlay', 'cardsOverlay', 'capsuleOverlay', 'attendOverlay'].forEach((id) => { if (els[id]) els[id].hidden = true; });
    if (ARENA.running) { ARENA.running = false; cancelAnimationFrame(ARENA.raf); }
    ARENA.drag = null;
    hubPaused = false;
    clearTimeout(cardRevealT);
    cardPhase = 'idle';
  }
  function openScreen(k) {
    try { bridge.audio.select(); } catch (e) { /* ignore */ }
    if (k === 'arena') openArena();
    else if (k === 'cards') openCards();
    else if (k === 'capsule') openCapsule();
    else if (k === 'attend') openAttend();
  }

  function bind() {
    els.miniBtn.addEventListener('click', () => openHub('arena'));
    els.miniBtnTitle.addEventListener('click', () => openHub('arena'));
    els.eventBtn.addEventListener('click', () => openHub('event'));
    els.eventBtnTitle.addEventListener('click', () => openHub('event'));
    els.hubClose.addEventListener('click', closeHub);
    els.hubStageBtn.addEventListener('click', () => { closeAll(); if (bridge.openStageSelect) bridge.openStageSelect(); });
    els.hubList.addEventListener('click', (e) => { const c = e.target.closest('.hub-card'); if (c) openScreen(c.dataset.k); });

    // ---- arena ----
    els.arenaBack.addEventListener('click', closeSub);
    els.arenaGoBtn.addEventListener('click', startArena);
    els.arRetryBtn.addEventListener('click', startArena);
    els.arHubBtn.addEventListener('click', closeSub);
    els.arPauseBtn.addEventListener('click', () => {
      if (!ARENA.running || ARENA.over) return;
      ARENA.paused = true; els.arenaPause.hidden = false;
      ARENA.drag = null; els.arenaJoy.hidden = true;
    });
    els.arResumeBtn.addEventListener('click', () => { ARENA.paused = false; ARENA.last = performance.now(); els.arenaPause.hidden = true; });
    els.arQuitBtn.addEventListener('click', () => { els.arenaPause.hidden = true; ARENA.paused = false; if (ARENA.running) finishArena(true); });
    els.arenaHeroes.addEventListener('click', (e) => {
      const b = e.target.closest('.ai-h'); if (!b) return;
      const h = b.dataset.h;
      if (!bridge.heroUnlocked(h)) { showArenaBanner(tr('arenaHeroLock', { n: D.HEROES[h].unlock })); try { bridge.audio.deny(); } catch (er) { /* ignore */ } return; }
      arenaHero = h; renderArenaIntro();
      try { bridge.audio.select(); } catch (er) { /* ignore */ }
    });
    const cv = els.arenaCanvas;
    const local = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    cv.addEventListener('pointerdown', (e) => {
      if (!ARENA.running || ARENA.paused || ARENA.over) return;
      const p = local(e);
      ARENA.drag = { id: e.pointerId, ox: p.x, oy: p.y, x: p.x, y: p.y };
      els.arenaJoy.hidden = false; els.arenaJoy.style.left = p.x + 'px'; els.arenaJoy.style.top = p.y + 'px';
      els.arenaJoyKnob.style.transform = 'translate(0, 0)';
      try { cv.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
      e.preventDefault();
    });
    cv.addEventListener('pointermove', (e) => {
      const d = ARENA.drag; if (!d || d.id !== e.pointerId) return;
      const p = local(e); d.x = p.x; d.y = p.y;
      const dx = p.x - d.ox, dy = p.y - d.oy, len = Math.hypot(dx, dy);
      const k = len > 52 ? 52 / len : 1;
      els.arenaJoyKnob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
      e.preventDefault();
    });
    const endDrag = (e) => { if (ARENA.drag && ARENA.drag.id === e.pointerId) { ARENA.drag = null; els.arenaJoy.hidden = true; } };
    cv.addEventListener('pointerup', endDrag);
    cv.addEventListener('pointercancel', endDrag);
    window.addEventListener('keydown', (e) => {
      if (els.arenaOverlay.hidden || !ARENA.running) return;
      const k = e.key.toLowerCase();
      if (k === 'escape') { if (!ARENA.paused && !ARENA.over) { ARENA.paused = true; els.arenaPause.hidden = false; } return; }
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' ', 'w', 'a', 's', 'd'].indexOf(k) >= 0) { ARENA.keys[k] = true; e.preventDefault(); }
    });
    window.addEventListener('keyup', (e) => { ARENA.keys[e.key.toLowerCase()] = false; });
    window.addEventListener('resize', () => {
      if (els.arenaOverlay.hidden || !ARENA.running) return;
      const r = cv.getBoundingClientRect();
      const sx = (r.width || 390) / ARENA.W, sy = (r.height || 844) / ARENA.H;
      ARENA.W = Math.round(r.width || 390); ARENA.H = Math.round(r.height || 844);
      ARENA.DPR = Math.min(2.5, window.devicePixelRatio || 1);
      cv.width = Math.round(ARENA.W * ARENA.DPR); cv.height = Math.round(ARENA.H * ARENA.DPR);
      ARENA.px *= sx; ARENA.py *= sy;
    });

    // ---- cards ----
    els.cardsBack.addEventListener('click', closeSub);
    els.cardsGrid.addEventListener('click', (e) => { const c = e.target.closest('.fcard'); if (c) cardsPick(+c.dataset.i); });
    els.cardsFlipBtn.addEventListener('click', cardsStartShuffle);
    els.cardsBuyGold.addEventListener('click', () => cardsBuy('gold'));
    els.cardsBuyGem.addEventListener('click', () => cardsBuy('gem'));
    els.jackpotOk.addEventListener('click', () => { els.jackpotMask.hidden = true; if (cardPhase === 'flipped-wait') { buildDeck(); renderCards(); cardPhase = 'idle'; updateCardsButtons(); renderCardsInfo(); } });
    els.jackpotMask.addEventListener('click', (e) => { if (e.target === els.jackpotMask) { els.jackpotMask.hidden = true; if (cardPhase === 'flipped-wait') { buildDeck(); renderCards(); cardPhase = 'idle'; updateCardsButtons(); renderCardsInfo(); } } });

    // ---- capsule ----
    els.capsuleBack.addEventListener('click', closeSub);
    els.capsuleBtn.addEventListener('click', capsulePop);

    // ---- attend ----
    els.attendBack.addEventListener('click', closeSub);
    els.attendBtn.addEventListener('click', attendClaim);
  }

  /* ------------------------------------------------------------------ */
  /* init                                                                */
  /* ------------------------------------------------------------------ */
  function init(bridgeObj) {
    bridge = bridgeObj;
    window.SBMini = window.SBMini || {};
    ELS.forEach((id) => { els[id] = $(id); });
    els.arenaCanvas = els.arenaCanvas || document.getElementById('arenaCanvas');
    miniState();
    normalizeDaily();
    bind();
    preloadArenaImgs();
    refresh();
  }

  window.SBMini = window.SBMini || {};
  window.SBMini.init = init;
  window.SBMini.refresh = refresh;
  window.SBMini.closeAll = closeAll;
  window.SBMini.open = openHub;
  window.SBMini.snapshot = function () {
    const m = bridge ? miniState() : null;
    return {
      hubOpen: els.hubOverlay && !els.hubOverlay.hidden,
      arenaIntroOpen: els.arenaIntro && !els.arenaIntro.hidden,
      arenaOpen: els.arenaOverlay && !els.arenaOverlay.hidden,
      arenaRunning: ARENA.running, arenaOver: ARENA.over, arenaPaused: ARENA.paused,
      arena: { score: Math.floor(ARENA.score), hp: Math.round(ARENA.hp), blades: ARENA.blades, level: ARENA.level, enemies: ARENA.enemies.length, kills: ARENA.kills, combo: ARENA.combo, maxCombo: ARENA.maxCombo, t: Math.round(ARENA.t * 10) / 10, hero: arenaHero, px: Math.round(ARENA.px), py: Math.round(ARENA.py), gems: ARENA.gems.length, xp: ARENA.xp, xpNeed: ARENA.xpNeed },
      cardPhase: cardPhase, deck: deck.map((d) => d.t), cardsFree: bridge ? cardsFree() : 0,
      capsuleLeft: bridge ? capsuleLeft() : 0, capBusy: capBusy,
      attendDay: m ? m.attend.day : 0, attendNext: bridge ? attendNextDay() : 0,
      cardsOpen: els.cardsOverlay && !els.cardsOverlay.hidden, capsuleOpen: els.capsuleOverlay && !els.capsuleOverlay.hidden, attendOpen: els.attendOverlay && !els.attendOverlay.hidden,
      jackpotOpen: els.jackpotMask && !els.jackpotMask.hidden,
      mini: m ? JSON.parse(JSON.stringify(m)) : null
    };
  };
  // 테스트용 빠른 접근
  window.SBMini._debug = {
    arenaWinScore(n) { ARENA.score += n; },
    arenaSpawn(kind) { const def = ARENA_ENEMY[kind || 'slime']; ARENA.enemies.push({ kind: kind || 'slime', x: ARENA.px + 60, y: ARENA.py, hp: def.hp, maxHp: def.hp, spd: 0, r: def.r, dmg: def.dmg, pts: def.pts, xp: def.xp, flash: 0, hitCd: 0, kx: 0, ky: 0, bob: 0, stunT: 0 }); },
    arenaKillAll() { ARENA.enemies.forEach((e) => { e.hp = 0; }); },
    arenaHurt(n) { ARENA.hp = Math.max(0, ARENA.hp - n); if (ARENA.hp <= 0) arenaDie(); },
    arenaSetBlades(n) { ARENA.blades = clamp(n, 1, 12); ARENA.bladeDmg = 12; },
    capForce(type) { const r = capsuleRewardRoll(); void r; void type; },
    cardDeckSet(types) { deck = (types || []).map((t) => t === 'jackpot' ? { t: 'jackpot', icon: '★', short: '황금 상자', title: tr('rwJackpot'), sub: '' } : rollCardReward()); while (deck.length < 9) deck.push(rollCardReward()); renderCards(); },
    openScreen(k) { openScreen(k); },
    setArenaHero(h) { if (bridge.heroUnlocked(h)) arenaHero = h; renderArenaIntro(); }
  };
})();
