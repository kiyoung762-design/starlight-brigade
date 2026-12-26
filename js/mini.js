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
  /* ---- v3.5 별빛 칼날 아레나: 광활한 초원 배틀로얄 ---- */
  const T35 = {
    ko: {
      arenaSub: '광활한 초원에서 2~4인 배틀로얄! 칼날과 대시로 라이벌을 베어 최후의 1인이 되세요',
      arenaDesc: '초원 맵을 누비며 중앙 보석을 쟁탈해 칼날을 3→12개로 키우고, 좁아지는 별빛 자기장 속에서 라이벌을 모두 쓰러뜨리면 우승! 접속 유저가 없으면 AI 라이벌(연습전)로 바로 시작합니다.',
      arenaGo: '⚔️ 빠른 매칭 시작', arenaDash: '대시', arenaRank: '순위', arenaStreak: '연승',
      arenaMatchStart: '⚔️ AI 라이벌 (연습전) 4인 난투 시작!', arenaOnlineMatched: '🌐 온라인 대전 매칭! ({n}인)',
      arenaCrystalGet: '💎 보석 쟁탈! 칼날 {n}/12', arenaKO: '{name} K.O.!', arenaAIKO: '라이벌 격파!', arenaWin: '최후의 1인 우승!',
      arenaRankN: '{n}위', arenaStreakN: '{n}연승', arenaOutside: '⚠ 별빛 자기장 밖! 어서 안으로!',
      arenaHeroLock: 'STAGE {n} 해금', arenaControls: '드래그로 이동 · ⚡ 대시 · PC: 방향키/WASD + Space 대시'
    },
    en: {
      arenaSub: '2–4 player battle royale on a wide meadow! Slash rivals with blades and dash to be the last one standing',
      arenaDesc: 'Roam the meadow, grab the center crystal to grow blades 3→12, and outlast rivals inside the shrinking starlight zone. With no players online, AI rivals (practice) start instantly.',
      arenaGo: '⚔️ Quick Match', arenaDash: 'Dash', arenaRank: 'Rank', arenaStreak: 'Streak',
      arenaMatchStart: '⚔️ AI Rivals (practice) 4-way brawl begins!', arenaOnlineMatched: '🌐 Online match found! ({n} players)',
      arenaCrystalGet: '💎 Crystal captured! Blades {n}/12', arenaKO: '{name} K.O.!', arenaAIKO: 'Rival defeated!', arenaWin: 'Last one standing — WIN!',
      arenaRankN: '#{n}', arenaStreakN: '{n} win streak', arenaOutside: '⚠ Outside the starlight zone! Get back in!',
      arenaHeroLock: 'Unlock at STAGE {n}', arenaControls: 'Drag to move · ⚡ Dash · PC: WASD/Arrows + Space dash'
    },
    ja: {
      arenaSub: '広大な草原で2〜4人バトルロイヤル！刃とダッシュでライバルを斬り、最後の1人に！',
      arenaDesc: '草原を駆け、中央の宝石を奪って刃を3→12本に成長させ、狭まる星明かりフィールドの中でライバルを全滅させれば優勝！接続者がいなければAIライバル(練習戦)で即開始。',
      arenaGo: '⚔️ クイックマッチ開始', arenaDash: 'ダッシュ', arenaRank: '順位', arenaStreak: '連勝',
      arenaMatchStart: '⚔️ AIライバル(練習戦) 4人乱戦開始！', arenaOnlineMatched: '🌐 オンライン対戦マッチ！({n}人)',
      arenaCrystalGet: '💎 宝石奪取！刃 {n}/12', arenaKO: '{name} K.O.!', arenaAIKO: 'ライバル撃破！', arenaWin: '最後の1人 優勝！',
      arenaRankN: '{n}位', arenaStreakN: '{n}連勝', arenaOutside: '⚠ 星明かりフィールドの外！早く中へ！',
      arenaHeroLock: 'STAGE {n} で解放', arenaControls: 'ドラッグで移動 · ⚡ダッシュ · PC: 矢印/WASD + Space'
    }
  };
  Object.keys(T35).forEach((l) => { if (window.SB_I18N && window.SB_I18N[l]) Object.assign(window.SB_I18N[l], T35[l]); });
  /* ---- v3.6 별빛 캡슐 머신 · RPG 보상 팝업 ---- */
  const T36 = {
    ko: {
      capsuleSpinTxt: '찰칵! 드르르륵… 캡슐이 굴러 나옵니다!',
      capsuleTapTxt: '캡슐을 탭해서 열어 보세요! (1.5초 뒤 자동으로 열려요)',
      capsuleResetIn: '리셋까지 {h}:{m}',
      capsuleRates: '확률',
      capsuleRatesTitle: '별빛 캡슐 확률표',
      capsuleRatesNote: '하루 6회 무료 · 자정에 다시 채워집니다. 캡슐 색이 곧 등급입니다 (파랑 N/R · 보라 SR · 황금 SSR · 무지개 UR).',
      capsuleRateRar: '등급 (캡슐 색)', capsuleRateReward: '보상 종류',
      capsuleRewardLine: '골드 34% · 별빛 보석 26% · ★강화 20% · 행운 카드 20%',
      capsuleLuckTitle: '행운의 별',
      capsuleTapAny: '탭!',
      capsuleResultBest: '✦ {n} 등장! ✦'
    },
    en: {
      capsuleSpinTxt: 'Click! Brrrr… a capsule rolls out!',
      capsuleTapTxt: 'Tap the capsule to open it! (auto-opens in 1.5s)',
      capsuleResetIn: 'Resets in {h}:{m}',
      capsuleRates: 'Rates',
      capsuleRatesTitle: 'Starlight Capsule Rates',
      capsuleRatesNote: '6 free pulls daily · refills at midnight. Capsule color = rarity (Blue N/R · Purple SR · Gold SSR · Rainbow UR).',
      capsuleRateRar: 'Rarity (capsule color)', capsuleRateReward: 'Reward type',
      capsuleRewardLine: 'Gold 34% · Starlight Gems 26% · ★Boost 20% · Lucky Card 20%',
      capsuleLuckTitle: 'Lucky Star',
      capsuleTapAny: 'TAP!',
      capsuleResultBest: '✦ {n} appears! ✦'
    },
    ja: {
      capsuleSpinTxt: 'カチッ！ガラガラ…カプセルが出てきます！',
      capsuleTapTxt: 'カプセルをタップして開けよう！（1.5秒後に自動で開きます）',
      capsuleResetIn: 'リセットまで {h}:{m}',
      capsuleRates: '確率',
      capsuleRatesTitle: '星明かりカプセル確率表',
      capsuleRatesNote: '毎日6回無料・0時に回復。カプセルの色がレア度（青 N/R・紫 SR・金 SSR・虹 UR）。',
      capsuleRateRar: 'レア度（カプセル色）', capsuleRateReward: '報酬の種類',
      capsuleRewardLine: 'ゴールド 34% · 星明かりの宝石 26% · ★強化 20% · 幸運カード 20%',
      capsuleLuckTitle: '幸運の星',
      capsuleTapAny: 'タップ！',
      capsuleResultBest: '✦ {n} 登場！✦'
    }
  };
  Object.keys(T36).forEach((l) => { if (window.SB_I18N && window.SB_I18N[l]) Object.assign(window.SB_I18N[l], T36[l]); });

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
    'arRank', 'arZoneTxt', 'arZoneWarn', 'arDashBtn', 'arDashCd', 'arResRank', 'arResStreak',
    'arenaJoy', 'arenaJoyKnob', 'arenaIntro', 'arenaBack', 'arenaArt', 'arenaHeroes', 'arenaBestNum', 'arenaBuff', 'arenaGoBtn',
    'arenaResult', 'arNewRecord', 'arResScore', 'arResKills', 'arResTime', 'arResCombo', 'arResBest', 'arReward', 'arRetryBtn', 'arHubBtn',
    'arenaPause', 'arResumeBtn', 'arQuitBtn',
    'cardsOverlay', 'cardsBack', 'cardsFree', 'cardsGrid', 'cardsResult', 'cardsFlipBtn', 'cardsBuyGold', 'cardsBuyGem', 'cardsGem', 'cardsGold', 'cardsTicket', 'cardsActions',
    'jackpotMask', 'jackpotReward', 'jackpotOk', 'jackpotParticles',
    'capsuleOverlay', 'capsuleBack', 'capsuleFree', 'capScene', 'capStage', 'capMachine', 'capBalls', 'capDial', 'capDialGlow', 'capFlap', 'capBurst', 'capRays', 'capFx', 'capCard', 'capsuleReward', 'capsuleBtn', 'capsuleGem', 'capsuleGold', 'capLeftInfo', 'capResetInfo', 'capRatesBtn', 'capRates', 'capRatesTitle', 'capRatesList', 'capRatesNote', 'capRatesOk',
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
    m.arena = Object.assign({ best: 0, plays: 0, streak: 0, wins: 0, badge: '' }, m.arena || {});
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
  /* ⚔️ 별빛 칼날 아레나 v3.5 — 광활한 초원 배틀로얄 PvP (2~4인)          */
  /*   · 초원 스크롤 맵 1200×1200 (기존 대비 2.5~3배) · 플레이어 추적 카메라 */
  /*   · 2~4인 대전: 공개 MQTT 빠른 매칭(타일ON v2.0 검증 브로커) + 없으면 AI 라이벌(연습전) */
  /*   · 시간이 갈수록 좁아지는 '별빛 자기장' · 대시/회피 · 중앙 보석 쟁탈(칼날 3→12) */
  /* ------------------------------------------------------------------ */
  const AW = 1200, ACX = 600, ACY = 600, ATILE = 100;
  const BASE_HEROES = ['luna', 'popo', 'momo', 'seoli'];
  const ARENA_ORDER = ['luna', 'popo', 'momo', 'seoli', 'tori', 'ppiyo', 'nabi', 'kongi', 'gomdol', 'mello', 'tsubaki', 'koko'];
  const AI_NAMES = ['AI 라이벌①', 'AI 라이벌②', 'AI 라이벌③'];
  const ARENA = {
    running: false, raf: 0, last: 0, W: 390, H: 844, DPR: 1,
    t: 0, score: 0, combo: 0, comboT: 0, maxCombo: 0, kills: 0,
    hp: 100, maxHp: 100, level: 1, xp: 0, xpNeed: 8,
    blades: 3, bladeAng: 0, bladeSpd: 2.6, bladeR: 62, bladeDmg: 12,
    px: ACX, py: ACY + 150, invuln: 1.0, hitFlash: 0, moving: false, face: 1,
    camX: 0, camY: 0, shake: 0, flash: 0, bannerT: 0,
    zoneR: 560, zoneMax: 560, zoneMin: 110,
    crystal: { x: ACX, y: ACY, respawn: 0, t: 0 },
    crystals: 0, captures: 0,
    rivals: [], gems: [], parts: [], texts: [], rings: [], bolts: [], sparks: [], blasts: [],
    decor: null, leaves: [],
    spawnT: 0, dashCd: 0, dashT: 0, dashX: 0, dashY: 0,
    keys: {}, drag: null, paused: false, over: false, win: false, deathT: 0,
    rank: 1, online: false, net: null, netTried: false, lastSend: 0, lastMsgT: 0,
    bladeHitSfxAt: 0, coinSfxAt: 0, bet: 0
  };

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
    BASE_HEROES.forEach((h) => loadImg(D.HEROES[h].img));
    ['slime', 'goblin', 'skeleton', 'orc'].forEach((k) => loadImg(D.MONSTERS[k].img));
  }

  function seededRand(seed) { let s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function buildDecor() {
    const R = seededRand(20261226);
    const patches = [], tufts = [], flowers = [], rocks = [], stumps = [], trees = [];
    const pcols = ['#8fd35a', '#7fc84e', '#9adf6a', '#76bf48', '#88d056', '#a6e678'];
    for (let i = 0; i < 300; i++) patches.push({ x: R() * AW, y: R() * AW, rx: 60 + R() * 110, ry: 34 + R() * 70, rot: R() * 3.14, col: pcols[(i * 7) % pcols.length], a: 0.35 + R() * 0.35 });
    for (let i = 0; i < 280; i++) tufts.push({ x: R() * AW, y: R() * AW, s: 5 + R() * 6, ph: R() * 6.28 });
    const fcols = [['#ffffff', '#ffd166'], ['#ffe066', '#ff9a3d'], ['#ffb3d9', '#fff0a8'], ['#c9b6ff', '#fff6c8'], ['#ff8f8f', '#ffe066']];
    for (let i = 0; i < 90; i++) flowers.push({ x: R() * AW, y: R() * AW, s: 3.5 + R() * 3.5, c: fcols[i % fcols.length], ph: R() * 6.28 });
    for (let i = 0; i < 20; i++) { const x = R() * AW, y = R() * AW; if (Math.hypot(x - ACX, y - ACY) < 130) continue; rocks.push({ x, y, s: 13 + R() * 14, rot: R() * 3.14, shade: R() }); }
    for (let i = 0; i < 9; i++) { const x = R() * AW, y = R() * AW; if (Math.hypot(x - ACX, y - ACY) < 170) continue; stumps.push({ x, y, s: 18 + R() * 10 }); }
    for (let i = 0; i < 16; i++) {
      const edge = R() < 0.5; const x = edge ? (R() < 0.5 ? 20 + R() * 110 : AW - 20 - R() * 110) : R() * AW;
      const y = edge ? R() * AW : (R() < 0.5 ? 20 + R() * 110 : AW - 20 - R() * 110);
      if (Math.hypot(x - ACX, y - ACY) < 250) continue;
      trees.push({ x, y, s: 44 + R() * 30, hue: (i % 3) });
    }
    return { patches, tufts, flowers, rocks, stumps, trees };
  }

  function renderArenaIntro() {
    const m = miniState(), s = bridge.getSave();
    if (!bridge.heroUnlocked(arenaHero)) arenaHero = 'luna';
    const hd = D.HEROES[arenaHero];
    els.arenaArt.innerHTML = `<img src="${hd.img}" alt="${bridge.heroName(arenaHero)}" draggable="false">`;
    setText('arenaBestNum', fmtNum(m.arena.best));
    const stk = m.arena.streak || 0;
    const buff = (s.bank.buffs.arena2x || 0) > 0;
    els.arenaBuff.hidden = !buff && stk <= 0;
    els.arenaBuff.innerHTML = (buff ? '🔥 ' + tr('arenaBuff2x') + ' ' : '') + (stk > 0 ? '🔥 ' + tr('arenaStreakN', { n: stk }) + (m.arena.badge ? ' · ' + m.arena.badge : '') : '');
    els.arenaHeroes.innerHTML = ARENA_ORDER.map((h) => {
      const d = D.HEROES[h], unlocked = bridge.heroUnlocked(h);
      const nm = unlocked ? bridge.heroName(h) : '???';
      if (!unlocked) {
        return `<button type="button" class="ai-h locked" data-h="${h}"><img src="${d.img}" alt="?" draggable="false"><span class="ai-h-lock">🔒</span><span class="ai-h-stage">${tr('arenaHeroLock', { n: d.unlock })}</span><span>${nm}</span></button>`;
      }
      return `<button type="button" class="ai-h${h === arenaHero ? ' sel' : ''}" data-h="${h}"><img src="${d.img}" alt="${nm}" draggable="false"><span>${nm}</span></button>`;
    }).join('');
  }

  function openArena() {
    preloadArenaImgs();
    els.arenaOverlay.hidden = false;
    els.arenaIntro.hidden = false; els.arenaResult.hidden = true; els.arenaPause.hidden = true; els.arenaHud.hidden = true;
    els.arDashBtn.hidden = true; els.arZoneWarn.hidden = true;
    renderArenaIntro();
    try { bridge.audio.select(); } catch (e) { /* ignore */ }
  }

  function makeRivals() {
    const spots = [[ACX - 300, ACY - 230], [ACX + 310, ACY - 170], [ACX + 10, ACY - 330]];
    const out = [];
    for (let k = 0; k < 3; k++) {
      out.push({
        id: 'ai' + k, name: AI_NAMES[k], hero: BASE_HEROES[(k + 1 + Math.floor(Math.random() * 3)) % 4], ai: true,
        x: spots[k][0], y: spots[k][1], tx: spots[k][0], ty: spots[k][1], r: 22,
        hp: 100, maxHp: 100, blades: 3, bladeAng: Math.random() * 6.28, bladeSpd: 2.2 + k * 0.25, bladeT: 9 + k * 2,
        alive: true, flash: 0, hitCd: 0, kx: 0, ky: 0, bob: Math.random() * 6.28, spd: 105 + k * 10, deadT: 0, color: D.HEROES[k === 0 ? 'momo' : (k === 1 ? 'popo' : 'seoli')].glow, score: 0
      });
    }
    return out;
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
    A.blades = 3; A.bladeAng = 0; A.bladeSpd = 2.6; A.bladeR = 62; A.bladeDmg = 12;
    A.px = ACX; A.py = ACY + 150; A.invuln = 1.2; A.hitFlash = 0; A.face = 1;
    A.zoneR = A.zoneMax; A.crystal = { x: ACX, y: ACY, respawn: 0, t: 0 }; A.crystals = 0; A.captures = 0;
    if (!A.decor) A.decor = buildDecor();
    A.leaves = [];
    for (let i = 0; i < 46; i++) A.leaves.push({ x: Math.random() * AW, y: Math.random() * AW, vx: 26 + Math.random() * 46, vy: -6 + Math.random() * 20, s: 2.6 + Math.random() * 2.6, ph: Math.random() * 6.28, col: Math.random() < 0.45 ? '#ffd0e4' : (Math.random() < 0.5 ? '#c8f08a' : '#fff6c8') });
    A.rivals = makeRivals();
    A.gems = []; A.parts = []; A.texts = []; A.rings = []; A.bolts = []; A.sparks = []; A.blasts = [];
    A.shake = 0; A.flash = 0; A.spawnT = 0.8; A.dashCd = 0; A.dashT = 0;
    A.keys = {}; A.drag = null; A.paused = false; A.over = false; A.win = false; A.deathT = 0; A.rank = 1;
    A.online = false; A.net = null; A.netTried = false; A.lastSend = 0;
    els.arenaIntro.hidden = true; els.arenaResult.hidden = true; els.arenaPause.hidden = true; els.arenaHud.hidden = false;
    els.arenaJoy.hidden = true; els.arDashBtn.hidden = false; els.arZoneWarn.hidden = true;
    A.camX = clamp(A.px - A.W / 2, 0, AW - A.W); A.camY = clamp(A.py - A.H / 2, 0, AW - A.H);
    A.running = true; A.last = performance.now();
    showArenaBanner(tr('arenaMatchStart'));
    updateArenaHud();
    cancelAnimationFrame(A.raf);
    A.raf = requestAnimationFrame(arenaFrame);
    try { bridge.audio.resume(); bridge.audio.start(); } catch (e) { /* ignore */ }
    tryOnline();
  }

  // 🌐 공개 MQTT 빠른 매칭 (백그라운드). 접속자가 없으면 이미 시작된 AI 라이벌(연습전) 그대로 진행.
  function tryOnline() {
    const A = ARENA;
    if (A.netTried || !window.SBNet || typeof WebSocket === 'undefined' || navigator.onLine === false) return;
    A.netTried = true;
    window.SBNet.quickMatch({ nick: '용병', hero: arenaHero, timeoutMs: 600 }).then(function (res) {
      if (!res || !res.online || !A.running || A.over) return;
      A.net = res; A.online = true;
      // AI 라이벌 자리를 실제 접속 유저로 교체 (인원 2~4인)
      res.peers.slice(0, 3).forEach(function (p, k) {
        if (!A.rivals[k]) return;
        const r = A.rivals[k];
        r.id = p.id; r.ai = false; r.name = (p.nick || '용병') + ' (LIVE)'; r.hero = BASE_HEROES.includes(p.hero) ? p.hero : 'luna';
        r.x = ACX + (k - 1) * 220; r.y = ACY - 200;
        r.lastSeen = performance.now();
      });
      showArenaBanner(tr('arenaOnlineMatched', { n: res.peers.length + 1 }));
      try { bridge.audio.merge(4); } catch (e) { /* ignore */ }
    }).catch(function () { /* 오프라인 연습전 유지 */ });
  }
  function netOnMessage(topic, msg) {
    const A = ARENA;
    if (!A.running || !A.net || !msg || msg.id === window.SBNet.clientId) return;
    if (msg.t === 'st') {
      let r = A.rivals.find(function (x) { return x.id === msg.id; });
      if (!r) return;
      r.tx = msg.x; r.ty = msg.y; r.hp = msg.hp; r.score = msg.score || 0; r.blades = clamp(msg.blades || 3, 3, 12);
      r.alive = msg.alive !== false && r.hp > 0; r.lastSeen = performance.now();
      if (BASE_HEROES.includes(msg.hero)) r.hero = msg.hero;
    } else if (msg.t === 'hit' && msg.to === window.SBNet.clientId) {
      const r = A.rivals.find(function (x) { return x.id === msg.id; });
      hitPlayer(msg.dmg || 8, r);
    }
  }

  /* ---------------- helpers ---------------- */
  function showArenaBanner(text) {
    els.arBanner.textContent = text;
    els.arBanner.hidden = false;
    els.arBanner.style.animation = 'none'; void els.arBanner.offsetWidth; els.arBanner.style.animation = '';
    clearTimeout(ARENA.bannerT);
    ARENA.bannerT = setTimeout(function () { els.arBanner.hidden = true; }, 1250);
  }
  function arenaAddText(x, y, text, col, size, sub) {
    ARENA.texts.push({ x, y, text: text, col: col || '#ffffff', size: size || 16, life: 0.75, max: 0.75, vy: -46, sub: sub || null });
    if (ARENA.texts.length > 30) ARENA.texts.shift();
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

  function arenaLevelUp() {
    const A = ARENA;
    A.level++; A.bladeDmg += 2.5; A.bladeSpd = Math.min(7, A.bladeSpd + 0.1); A.hp = Math.min(A.maxHp, A.hp + 8);
    if (A.blades < 12) { A.blades++; arenaRing(A.px, A.py, '#ffe08a', 16, 150, 0.5); showArenaBanner(tr('arenaLevelUp') + '  (' + A.blades + '/12)'); }
    else { showArenaBanner(tr('arenaLevelMax')); }
    arenaBurst(A.px, A.py, ['#ffe066', '#fff6d8', '#ffd166', '#ffffff'], 14, false);
    try { bridge.audio.merge(Math.min(5, 2 + Math.floor(A.level / 2))); } catch (e) { /* ignore */ }
  }
  function relocateCrystal() {
    const A = ARENA;
    for (let t = 0; t < 20; t++) {
      const a = Math.random() * 6.283, d = 140 + Math.random() * Math.max(80, A.zoneR - 220);
      const x = clamp(ACX + Math.cos(a) * d, 60, AW - 60), y = clamp(ACY + Math.sin(a) * d, 60, AW - 60);
      if (Math.hypot(x - A.px, y - A.py) > 120) { A.crystal.x = x; A.crystal.y = y; return; }
    }
    A.crystal.x = ACX; A.crystal.y = ACY - 120;
  }
  function captureCrystal(who) {
    const A = ARENA;
    const c = A.crystal;
    c.respawn = 4.0; c.t = 0;
    arenaRing(c.x, c.y, '#ffe066', 10, 120, 0.55);
    arenaBurst(c.x, c.y, ['#ffe066', '#9fe6ff', '#ffffff', '#ffd166'], 18, true);
    if (who === 'player') {
      A.captures++; A.crystals++;
      if (A.blades < 12) A.blades++; else A.bladeDmg += 1;
      A.score += 250; A.bolts.push({ pts: [{ x: A.px, y: A.py }, { x: c.x, y: c.y }], t: 0, dur: 0.28 });
      arenaAddText(A.px, A.py - 34, '◆ +250', '#ffe066', 22, '보석 쟁탈!');
      A.shake = Math.max(A.shake, 6);
      try { bridge.audio.merge(4); } catch (e) { /* ignore */ }
      showArenaBanner(tr('arenaCrystalGet', { n: A.blades }));
    } else {
      if (who.blades < 12) who.blades++;
      who.score = (who.score || 0) + 250;
      arenaAddText(who.x, who.y - 34, '◆ +250', '#ffb3d9', 18);
      who.tx = who.x; who.ty = who.y;
    }
    relocateCrystal();
  }

  function hitRival(r, dmg, ang, fromNet) {
    const A = ARENA;
    if (!r.alive || A.over) return;
    r.hp = Math.max(0, r.hp - dmg); r.flash = 1; r.hitCd = 0.26;
    if (ang != null) { r.kx = Math.cos(ang) * 200; r.ky = Math.sin(ang) * 200; }
    arenaAddText(r.x + rnd(-8, 8), r.y - 30 - rnd(0, 8), String(Math.round(dmg)), '#ffffff', 16);
    arenaBurst(r.x, r.y, ['#ffe9a8', '#ffffff', '#ffd166'], 5, false);
    A.combo++; A.comboT = 2.4; A.maxCombo = Math.max(A.maxCombo, A.combo);
    if (!fromNet && A.online && !r.ai) { try { window.SBNet.sendHit(r.id, dmg); } catch (e) { /* ignore */ } }
    if (r.hp <= 0) eliminateRival(r, true);
  }
  function eliminateRival(r, byPlayer) {
    const A = ARENA;
    if (!r.alive) return;
    r.alive = false; r.deadT = 0; r.hp = 0;
    arenaBurst(r.x, r.y, ['#ffe066', '#ff8a8a', '#ffffff', '#c9b2ff'], 26, true);
    arenaRing(r.x, r.y, '#ffe066', 12, 130, 0.5);
    arenaAddText(r.x, r.y - 36, 'K.O.!', '#ffe066', 26, byPlayer ? null : null);
    if (byPlayer) {
      A.kills++; A.score += 600;
      arenaAddText(r.x, r.y - 62, '+600', '#ffe066', 22);
      for (let g = 0; g < 4; g++) A.gems.push({ x: r.x + rnd(-14, 14), y: r.y + rnd(-14, 14), vx: rnd(-60, 60), vy: rnd(-60, 60), v: 2, age: 0, ph: rnd(0, 6.28) });
      if (A.blades < 12) A.blades++;
      A.shake = Math.max(A.shake, 12); A.flash = Math.max(A.flash, 0.3);
      try { bridge.audio.explosion(); bridge.audio.victory(); } catch (e) { /* ignore */ }
      showArenaBanner(tr('arenaKO', { name: r.name }));
    } else {
      arenaAddText(r.x, r.y - 62, tr('arenaAIKO'), '#ffb3d9', 16);
    }
    // 승리 조건: 라이벌 전멸 → 최후의 1인!
    if (A.rivals.every(function (x) { return !x.alive; }) && !A.over) {
      A.win = true;
      setTimeout(function () { if (A.running && !A.over) { A.over = true; A.win = true; A.deathT = 0.9; A.shake = 14; A.flash = 0.5; arenaRing(A.px, A.py, '#ffe066', 20, 260, 0.8); arenaBurst(A.px, A.py, ['#ffe066', '#fff6d8', '#ffd166', '#ffffff'], 40, true); try { bridge.audio.victory(); } catch (e) { /* ignore */ } } }, 500);
    }
  }
  function hitPlayer(dmg, src) {
    const A = ARENA;
    if (A.invuln > 0 || A.over) return;
    A.hp = Math.max(0, A.hp - dmg);
    A.invuln = 0.75; A.hitFlash = 1; A.shake = Math.max(A.shake, 10);
    arenaAddText(A.px, A.py - 32, '-' + Math.round(dmg), '#ff6b6b', 20);
    arenaBurst(A.px, A.py, ['#ff6b6b', '#ffffff', '#ffb347'], 10, false);
    if (src) { const dx = A.px - src.x, dy = A.py - src.y, d = Math.hypot(dx, dy) || 1; A.dashX = dx / d; A.dashY = dy / d; A.dashT = Math.max(A.dashT, 0.1); A.dashCd = Math.min(A.dashCd, 0); }
    try { bridge.audio.wallHit(); } catch (e) { /* ignore */ }
    if (A.hp <= 0) {
      A.over = true; A.win = false; A.deathT = 1.0; A.shake = 16; A.flash = 0.6;
      arenaBurst(A.px, A.py, ['#ffe066', '#ff8a8a', '#ffffff', '#ffd166'], 40, true);
      arenaRing(A.px, A.py, '#ff8a8a', 20, 240, 0.7);
      try { bridge.audio.explosion(); bridge.audio.defeat(); } catch (e) { /* ignore */ }
    }
  }
  function triggerDash(mx, my) {
    const A = ARENA;
    if (A.dashCd > 0 || !A.running || A.paused || A.over) return;
    let dx = mx, dy = my;
    if (!dx && !dy) { dx = A.face >= 0 ? 1 : -1; dy = 0; }
    const l = Math.hypot(dx, dy) || 1;
    A.dashX = dx / l; A.dashY = dy / l; A.dashT = 0.17; A.dashCd = 2.0; A.invuln = Math.max(A.invuln, 0.36);
    arenaBurst(A.px, A.py, ['#9fe6ff', '#ffffff', '#ffe066'], 12, false);
    arenaRing(A.px, A.py, '#9fe6ff', 8, 70, 0.35);
    try { bridge.audio.zap(); } catch (e) { /* ignore */ }
  }

  function arenaUpdate(dt) {
    const A = ARENA;
    A.t += dt;
    A.shake = Math.max(0, A.shake - dt * 26);
    A.flash = Math.max(0, A.flash - dt * 2.8);
    if (A.invuln > 0) A.invuln -= dt;
    if (A.hitFlash > 0) A.hitFlash = Math.max(0, A.hitFlash - dt * 3.5);
    if (A.comboT > 0) { A.comboT -= dt; if (A.comboT <= 0) A.combo = 0; }
    if (A.dashCd > 0) A.dashCd = Math.max(0, A.dashCd - dt);

    // ---- 별빛 자기장: 시간이 갈수록 좁아진다 (100초에 걸쳐 560 → 110) ----
    const zp = clamp(A.t / 100, 0, 1);
    A.zoneR = A.zoneMax + (A.zoneMin - A.zoneMax) * zp;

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
    const SPD = 235;
    if (A.dashT > 0) {
      A.dashT -= dt;
      A.px += A.dashX * 760 * dt; A.py += A.dashY * 760 * dt;
      A.moving = true; A.face = A.dashX >= 0 ? 1 : -1;
      if (A.parts.length < 180) A.parts.push({ x: A.px + rnd(-10, 10), y: A.py + rnd(-8, 8), vx: -A.dashX * 60, vy: -A.dashY * 60, life: 0.3, max: 0.3, size: 4.4, col: '#bff4ff' });
    } else {
      A.px += mx * SPD * dt; A.py += my * SPD * dt;
      A.moving = ml > 0.05;
      if (A.moving) A.face = mx !== 0 ? (mx > 0 ? 1 : -1) : A.face;
    }
    A.px = clamp(A.px, 26, AW - 26); A.py = clamp(A.py, 26, AW - 26);
    // 카메라 추적
    const tx = clamp(A.px - A.W / 2, 0, Math.max(0, AW - A.W));
    const ty = clamp(A.py - A.H / 2, 0, Math.max(0, AW - A.H));
    A.camX += (tx - A.camX) * Math.min(1, dt * 8); A.camY += (ty - A.camY) * Math.min(1, dt * 8);

    // ---- 자기장 피해 (밖은 붉은 경고 + 지속 피해) ----
    const pdc = Math.hypot(A.px - ACX, A.py - ACY);
    const outZone = pdc > A.zoneR;
    if (els.arZoneWarn && els.arZoneWarn.hidden === outZone) els.arZoneWarn.hidden = !outZone;
    if (outZone && !A.over) {
      A.hp = Math.max(0, A.hp - 7 * dt);
      if (Math.random() < dt * 8) arenaAddText(A.px + rnd(-12, 12), A.py - 26, '-' + Math.ceil(7), '#ff5b7a', 14);
      if (A.hp <= 0) { A.over = true; A.win = false; A.deathT = 0.9; A.shake = 14; A.flash = 0.4; try { bridge.audio.defeat(); } catch (e) { /* ignore */ } }
    }

    // ---- 중앙 보석 쟁탈 ----
    const c = A.crystal;
    if (c.respawn > 0) { c.respawn -= dt; c.t = 0; } else {
      c.t += dt;
      if (Math.random() < dt * 10) A.parts.push({ x: c.x + rnd(-18, 18), y: c.y + rnd(-18, 18), vx: 0, vy: -30, life: 0.5, max: 0.5, size: 2.4, col: '#ffe08a' });
      if (!A.over && dist2(A.px, A.py, c.x, c.y) < 34 * 34) captureCrystal('player');
    }

    // ---- 칼날 회전 + 라이벌 피격 ----
    A.bladeAng += A.bladeSpd * dt;
    const br = A.bladeR;
    for (let ri = 0; ri < A.rivals.length; ri++) {
      const r = A.rivals[ri];
      if (!r.alive || r.hitCd > 0) continue;
      for (let k = 0; k < A.blades; k++) {
        const a = A.bladeAng + k * 6.283 / A.blades;
        const bx = A.px + Math.cos(a) * br, by = A.py + Math.sin(a) * br;
        if (dist2(bx, by, r.x, r.y) <= (r.r + 16) * (r.r + 16)) {
          const tang = a + Math.PI / 2;
          hitRival(r, A.bladeDmg, tang, false);
          const nowMs = performance.now();
          if (nowMs - A.bladeHitSfxAt > 70) { A.bladeHitSfxAt = nowMs; try { bridge.audio.slash(); bridge.audio.hit(); } catch (e) { /* ignore */ } }
          break;
        }
      }
    }

    // ---- 라이벌 업데이트 (AI) ----
    for (let i = 0; i < A.rivals.length; i++) {
      const r = A.rivals[i];
      if (r.flash > 0) r.flash = Math.max(0, r.flash - dt * 7);
      if (r.hitCd > 0) r.hitCd -= dt;
      if (!r.alive) { r.deadT += dt; continue; }
      r.bladeAng += r.bladeSpd * dt;
      if (r.ai) {
        // 목표: 보석(쟁탈) → 가까우면 플레이어 → 아니면 자기장 안쪽 중심
        let gx = ACX, gy = ACY;
        const dC = c.respawn <= 0 ? Math.hypot(r.x - c.x, r.y - c.y) : 9999;
        const dP = Math.hypot(r.x - A.px, r.y - A.py);
        if (c.respawn <= 0 && dC < 420) { gx = c.x; gy = c.y; }
        else if (dP < 250 && !A.over) { gx = A.px; gy = A.py; }
        else if (c.respawn <= 0) { gx = c.x; gy = c.y; }
        // 자기장 밖이면 중심으로
        const rdc = Math.hypot(r.x - ACX, r.y - ACY);
        if (rdc > A.zoneR - 70) { gx = ACX; gy = ACY; }
        const dx = gx - r.x, dy = gy - r.y, dl = Math.hypot(dx, dy) || 1;
        if (dl > 26) { r.x += dx / dl * r.spd * dt; r.y += dy / dl * r.spd * dt; }
        // 적끼리 겹침 완화 + 플레이어와도
        for (let j = i + 1; j < A.rivals.length; j++) {
          const o = A.rivals[j]; if (!o.alive) continue;
          const ox = o.x - r.x, oy = o.y - r.y, dd = ox * ox + oy * oy, rr = 50;
          if (dd > 0.01 && dd < rr * rr) { const d = Math.sqrt(dd), push = (rr - d) * 0.4, nx = ox / d, ny = oy / d; r.x -= nx * push; r.y -= ny * push; o.x += nx * push; o.y += ny * push; }
        }
        r.x = clamp(r.x, 26, AW - 26); r.y = clamp(r.y, 26, AW - 26);
        // 자기장 피해
        if (rdc > A.zoneR) { r.hp -= 7 * dt; if (r.hp <= 0) { r.hp = 0; eliminateRival(r, false); continue; } }
        // 보석 쟁탈
        if (c.respawn <= 0 && dist2(r.x, r.y, c.x, c.y) < 30 * 30) captureCrystal(r);
        // 시간이 지나면 칼날 증가
        r.bladeT -= dt; if (r.bladeT <= 0) { r.bladeT = 13; if (r.blades < 9) r.blades++; }
        // 라이벌 칼날 → 플레이어 / 다른 라이벌
        if (!A.over) {
          for (let k = 0; k < r.blades; k++) {
            const a = r.bladeAng + k * 6.283 / r.blades;
            const bx = r.x + Math.cos(a) * 58, by = r.y + Math.sin(a) * 58;
            if (dist2(bx, by, A.px, A.py) <= (16 + 16) * (16 + 16)) { hitPlayer(6 + r.blades * 1.2, r); break; }
            if (r.hitCd <= 0) {
              for (let j = 0; j < A.rivals.length; j++) {
                const o = A.rivals[j]; if (o === r || !o.alive) continue;
                if (dist2(bx, by, o.x, o.y) <= (o.r + 14) * (o.r + 14)) { o.hp -= 5 + r.blades; o.flash = 1; o.hitCd = Math.max(o.hitCd, 0.2); arenaAddText(o.x, o.y - 28, String(Math.round(5 + r.blades)), '#ffd0e8', 13); if (o.hp <= 0) eliminateRival(o, false); break; }
              }
            }
          }
        }
      } else {
        // 온라인 원격 플레이어: 네트워크 상태로 보간
        r.x += (r.tx - r.x) * Math.min(1, dt * 12); r.y += (r.ty - r.y) * Math.min(1, dt * 12);
        if (performance.now() - (r.lastSeen || 0) > 6000) r.alive = false;
        if (r.alive && !A.over) {
          for (let k = 0; k < r.blades; k++) {
            const a = r.bladeAng + k * 6.283 / r.blades;
            const bx = r.x + Math.cos(a) * 58, by = r.y + Math.sin(a) * 58;
            if (dist2(bx, by, A.px, A.py) <= 32 * 32) { hitPlayer(8, r); break; }
          }
        }
      }
      if (r.kx || r.ky) { r.x += r.kx * dt; r.y += r.ky * dt; r.kx *= Math.pow(0.02, dt); r.ky *= Math.pow(0.02, dt); if (Math.abs(r.kx) < 4) r.kx = 0; if (Math.abs(r.ky) < 4) r.ky = 0; }
    }

    // ---- 경험치 보석 (흡수) ----
    for (let i = A.gems.length - 1; i >= 0; i--) {
      const g = A.gems[i];
      g.age += dt;
      const dx = A.px - g.x, dy = A.py - g.y, d = Math.hypot(dx, dy) || 1;
      if (d < 110 || g.age > 2.4) { const pull = 360 + g.age * 120; g.vx += dx / d * pull * dt * 3; g.vy += dy / d * pull * dt * 3; }
      g.x += g.vx * dt; g.y += g.vy * dt; g.vx *= Math.pow(0.2, dt); g.vy *= Math.pow(0.2, dt);
      if (d < 22) {
        A.gems.splice(i, 1);
        A.xp += g.v || 1; A.score += 4;
        A.sparks.push({ x: g.x, y: g.y, t: 0, dur: 0.25, col: '#9fe6ff' });
        while (A.xp >= A.xpNeed) { A.xp -= A.xpNeed; A.xpNeed = 8 + A.level * 4; arenaLevelUp(); }
        if (performance.now() - (A.coinSfxAt || 0) > 90) { A.coinSfxAt = performance.now(); try { bridge.audio.coin(); } catch (e) { /* ignore */ } }
        continue;
      }
      if (g.age > 14) A.gems.splice(i, 1);
    }

    // ---- 낙엽/꽃잎 바람 (월드 좌표) ----
    for (const l of A.leaves) {
      l.x += (l.vx + Math.sin(A.t * 1.4 + l.ph) * 22) * dt; l.y += (l.vy + Math.cos(A.t + l.ph) * 14) * dt;
      if (l.x > AW + 20) l.x = -10; if (l.x < -20) l.x = AW + 10; if (l.y > AW + 20) l.y = -10; if (l.y < -20) l.y = AW + 10;
    }
    // ---- 이펙트 ----
    for (let i = A.parts.length - 1; i >= 0; i--) { const p = A.parts[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.pow(0.25, dt); p.vy *= Math.pow(0.25, dt); if (p.life <= 0) A.parts.splice(i, 1); }
    for (let i = A.texts.length - 1; i >= 0; i--) { const t = A.texts[i]; t.life -= dt; t.y += t.vy * dt; t.vy *= 0.93; if (t.life <= 0) A.texts.splice(i, 1); }
    for (let i = A.rings.length - 1; i >= 0; i--) { const r = A.rings[i]; r.t += dt; if (r.t >= r.dur) A.rings.splice(i, 1); }
    for (let i = A.bolts.length - 1; i >= 0; i--) { const b = A.bolts[i]; b.t += dt; if (b.t >= b.dur) A.bolts.splice(i, 1); }
    for (let i = A.sparks.length - 1; i >= 0; i--) { const s = A.sparks[i]; s.t += dt; if (s.t >= s.dur) A.sparks.splice(i, 1); }

    // ---- 순위 계산 (#1/4) ----
    const alive = A.rivals.filter(function (r) { return r.alive; });
    A.rank = A.over ? (A.win ? 1 : 1 + alive.length) : 1 + alive.filter(function (r) { return r.hp > A.hp || (r.hp === A.hp && r.score > A.score); }).length;

    // ---- 🌐 온라인 상태 송신 (10Hz) ----
    if (A.online && A.net && performance.now() - A.lastSend > 100) {
      A.lastSend = performance.now();
      try { window.SBNet.sendState({ x: Math.round(A.px), y: Math.round(A.py), hp: Math.round(A.hp), score: Math.round(A.score), blades: A.blades, hero: arenaHero, alive: !A.over }); } catch (e) { /* ignore */ }
    }
    updateArenaHud();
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
    if (els.arRank) els.arRank.textContent = A.rank;
    if (els.arZoneTxt) els.arZoneTxt.textContent = Math.round(A.zoneR / A.zoneMax * 100) + '%';
    if (els.arDashCd) { els.arDashCd.style.width = Math.round(clamp(A.dashCd / 2.0, 0, 1) * 100) + '%'; els.arDashBtn.classList.toggle('ready', A.dashCd <= 0); }
  }

  function arenaFrame(now) {
    const A = ARENA;
    if (!A.running) return;
    let dt = (now - A.last) / 1000; A.last = now;
    if (!(dt > 0)) dt = 0.016;
    dt = Math.min(0.05, dt);
    if (A.over) {
      A.deathT -= dt;
      for (let i = A.parts.length - 1; i >= 0; i--) { const p = A.parts[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.life <= 0) A.parts.splice(i, 1); }
      if (A.deathT <= 0) { finishArena(false, A.win); return; }
    } else if (!A.paused) {
      arenaUpdate(dt);
      if (!A.running) return;
    }
    arenaDraw(now / 1000);
    A.raf = requestAnimationFrame(arenaFrame);
  }

  /* ---------------- 그리기: 광활한 초원 ---------------- */
  function drawArenaGrass(ctx, ts, camX, camY) {
    const D0 = ARENA.decor;
    const g = ctx.createLinearGradient(0, 0, 0, AW);
    g.addColorStop(0, '#a6e070'); g.addColorStop(0.5, '#8fd45a'); g.addColorStop(1, '#79c64a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, AW, AW);
    const vx0 = camX - 140, vx1 = camX + ARENA.W + 140, vy0 = camY - 140, vy1 = camY + ARENA.H + 140;
    // 잔디 패치 (물결치는 초원)
    for (let i = 0; i < D0.patches.length; i++) {
      const p = D0.patches[i]; if (p.x + p.rx < vx0 || p.x - p.rx > vx1 || p.y + p.ry < vy0 || p.y - p.ry > vy1) continue;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = p.a; ctx.fillStyle = p.col;
      ctx.beginPath(); ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, 6.283); ctx.fill(); ctx.restore();
    }
    // 바람에 흔들리는 풀숲
    for (let i = 0; i < D0.tufts.length; i++) {
      const t = D0.tufts[i]; if (t.x < vx0 || t.x > vx1 || t.y < vy0 || t.y > vy1) continue;
      const sw = Math.sin(ts * 2.2 + t.ph) * 2.4;
      ctx.strokeStyle = 'rgba(52,120,36,.55)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.quadraticCurveTo(t.x + sw * 0.4, t.y - t.s * 0.6, t.x + sw, t.y - t.s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(t.x + 2.5, t.y); ctx.quadraticCurveTo(t.x + 2.5 + sw * 0.5, t.y - t.s * 0.5, t.x + 2.5 + sw * 1.2, t.y - t.s * 0.82); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(t.x - 2.5, t.y); ctx.quadraticCurveTo(t.x - 2.5 + sw * 0.3, t.y - t.s * 0.5, t.x - 2.5 + sw * 0.8, t.y - t.s * 0.76); ctx.stroke();
    }
    // 들꽃
    for (let i = 0; i < D0.flowers.length; i++) {
      const f = D0.flowers[i]; if (f.x < vx0 || f.x > vx1 || f.y < vy0 || f.y > vy1) continue;
      const sw = Math.sin(ts * 1.8 + f.ph) * 2;
      ctx.strokeStyle = '#3f8f2e'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + sw, f.y - f.s * 2.1); ctx.stroke();
      const cx = f.x + sw, cy = f.y - f.s * 2.1;
      for (let k = 0; k < 5; k++) { const a = k * 1.256 + f.ph; ctx.fillStyle = f.c[0]; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * f.s, cy + Math.sin(a) * f.s, f.s * 0.72, 0, 6.283); ctx.fill(); }
      ctx.fillStyle = f.c[1]; ctx.beginPath(); ctx.arc(cx, cy, f.s * 0.62, 0, 6.283); ctx.fill();
    }
    // 작은 돌
    for (let i = 0; i < D0.rocks.length; i++) {
      const r = D0.rocks[i]; if (r.x < vx0 || r.x > vx1 || r.y < vy0 || r.y > vy1) continue;
      ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.rot);
      ctx.fillStyle = 'rgba(30,60,20,.25)'; ctx.beginPath(); ctx.ellipse(2, r.s * 0.32, r.s * 1.05, r.s * 0.38, 0, 0, 6.283); ctx.fill();
      const rg = ctx.createLinearGradient(-r.s, -r.s, r.s, r.s); rg.addColorStop(0, '#e2e6ee'); rg.addColorStop(0.5, '#a4acb8'); rg.addColorStop(1, '#666e7c');
      ctx.fillStyle = rg; ctx.strokeStyle = '#464e5c'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-r.s, 2); ctx.lineTo(-r.s * 0.6, -r.s * 0.66); ctx.lineTo(r.s * 0.2, -r.s * 0.82); ctx.lineTo(r.s * 0.9, -r.s * 0.2); ctx.lineTo(r.s * 0.8, r.s * 0.36); ctx.lineTo(-r.s * 0.5, r.s * 0.42); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(-r.s * 0.25, -r.s * 0.45, r.s * 0.35, r.s * 0.16, -0.4, 0, 6.283); ctx.fill();
      ctx.restore();
    }
    // 나무 그루터기
    for (let i = 0; i < D0.stumps.length; i++) {
      const s = D0.stumps[i]; if (s.x < vx0 || s.x > vx1 || s.y < vy0 || s.y > vy1) continue;
      ctx.fillStyle = 'rgba(30,60,20,.28)'; ctx.beginPath(); ctx.ellipse(s.x + 2, s.y + s.s * 0.55, s.s * 1.1, s.s * 0.34, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#8a5a2c'; ctx.strokeStyle = '#5a3818'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(s.x, s.y + s.s * 0.2, s.s, s.s * 0.62, 0, 0, 6.283); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c98a4c'; ctx.beginPath(); ctx.ellipse(s.x, s.y - s.s * 0.1, s.s, s.s * 0.58, 0, 0, 6.283); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#8a5a2c'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(s.x, s.y - s.s * 0.1, s.s * 0.7, s.s * 0.38, 0, 0, 6.283); ctx.stroke(); ctx.beginPath(); ctx.ellipse(s.x, s.y - s.s * 0.1, s.s * 0.36, s.s * 0.18, 0, 0, 6.283); ctx.stroke();
    }
    // 나무 (가장자리 위주)
    for (let i = 0; i < D0.trees.length; i++) {
      const t = D0.trees[i]; if (t.x + 60 < vx0 || t.x - 60 > vx1 || t.y + 20 < vy0 || t.y - 110 > vy1) continue;
      const sway = Math.sin(ts * 1.2 + i) * 2.5;
      ctx.fillStyle = 'rgba(30,60,20,.3)'; ctx.beginPath(); ctx.ellipse(t.x + 6, t.y + 8, t.s * 0.9, t.s * 0.26, 0, 0, 6.283); ctx.fill();
      const tg = ctx.createLinearGradient(t.x - 8, 0, t.x + 8, 0); tg.addColorStop(0, '#a8763c'); tg.addColorStop(1, '#6a451e');
      ctx.fillStyle = tg; ctx.beginPath(); ctx.moveTo(t.x - 6, t.y); ctx.lineTo(t.x - 3, t.y - t.s * 1.1); ctx.lineTo(t.x + 3 + sway, t.y - t.s * 1.1); ctx.lineTo(t.x + 6, t.y); ctx.closePath(); ctx.fill();
      const cols = t.hue === 0 ? ['#7cc94a', '#4f9e2c', '#9be060'] : (t.hue === 1 ? ['#63b85a', '#3d8a3a', '#8ad27a'] : ['#8fd35a', '#5aa832', '#b2ea78']);
      const blobs = [[0, -t.s * 1.45, t.s * 0.66], [-t.s * 0.42, -t.s * 1.15, t.s * 0.5], [t.s * 0.44, -t.s * 1.18, t.s * 0.5], [0, -t.s * 1.08, t.s * 0.58]];
      blobs.forEach(function (b, bi) { ctx.fillStyle = bi === 0 ? cols[2] : cols[bi % 2]; ctx.beginPath(); ctx.arc(t.x + b[0] + sway, t.y + b[1], b[2], 0, 6.283); ctx.fill(); });
      ctx.fillStyle = cols[0]; ctx.beginPath(); ctx.arc(t.x - t.s * 0.18 + sway, t.y - t.s * 1.56, t.s * 0.34, 0, 6.283); ctx.fill();
    }
    // 바람에 날리는 꽃잎·풀잎 (초원 위를 가로지름)
    for (let i = 0; i < ARENA.leaves.length; i++) {
      const l = ARENA.leaves[i]; if (l.x < vx0 || l.x > vx1 || l.y < vy0 || l.y > vy1) continue;
      ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(ts * 1.6 + l.ph); ctx.globalAlpha = 0.75; ctx.fillStyle = l.col;
      ctx.beginPath(); ctx.ellipse(0, 0, l.s, l.s * 0.5, 0, 0, 6.283); ctx.fill(); ctx.restore();
    }
  }

  function arenaDraw(ts) {
    const A = ARENA, ctx = els.arenaCanvas.getContext('2d');
    const W = A.W, H = A.H;
    ctx.setTransform(A.DPR, 0, 0, A.DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const sh = A.shake > 0.3 && !A.paused ? A.shake : 0;
    ctx.save();
    if (sh) ctx.translate(rnd(-sh, sh) * 0.6, rnd(-sh, sh) * 0.6);
    const camX = Math.round(A.camX), camY = Math.round(A.camY);
    ctx.save(); ctx.translate(-camX, -camY);
    drawArenaGrass(ctx, ts, camX, camY);

    // ---- 별빛 자기장 (원형 링 축소) + 바깥 붉은 경고 ----
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, AW, AW); ctx.arc(ACX, ACY, A.zoneR, 0, 6.283, true);
    ctx.fillStyle = 'rgba(255,40,80,.20)'; ctx.fill('evenodd');
    ctx.beginPath(); ctx.arc(ACX, ACY, A.zoneR, 0, 6.283);
    ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = 7; ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 22; ctx.stroke();
    ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ACX, ACY, A.zoneR - 10, 0, 6.283); ctx.stroke();
    // 다음 자기장 예고 (10초 뒤 반경, 점선)
    const nz = A.zoneMax + (A.zoneMin - A.zoneMax) * clamp((A.t + 10) / 100, 0, 1);
    ctx.setLineDash([14, 16]); ctx.strokeStyle = 'rgba(159,230,255,.65)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(ACX, ACY, nz, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();

    // ---- 중앙 보석 (쟁탈 대상) — 각진 다이아 크리스탈 면 음영 ----
    const c = A.crystal;
    if (c.respawn <= 0) {
      const bob = Math.sin(ts * 4) * 5, sc = 1 + 0.07 * Math.sin(ts * 6);
      ctx.save(); ctx.translate(c.x, c.y + bob);
      glowDisc(ctx, 0, 0, 56 * sc, 'rgba(255,235,150,.55)', 'rgba(255,180,60,0)');
      glowDisc(ctx, 0, 0, 30 * sc, 'rgba(255,250,220,.32)', 'rgba(255,200,90,0)');
      ctx.strokeStyle = 'rgba(255,225,140,.82)'; ctx.lineWidth = 2.4; ctx.setLineDash([5, 9]); ctx.beginPath(); ctx.arc(0, 0, 35 + Math.sin(ts * 3) * 3, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
      ctx.save();
      ctx.rotate(Math.sin(ts * 1.1) * 0.09);
      ctx.scale(sc, sc);
      const cA = [0, -31], cB = [13, -9], cC = [16, 2], cD = [0, 31], cE = [-16, 2], cF = [-13, -9], cM = [0, -9], cN = [0, 2];
      const facet = (pts, fill) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
      facet([cA, cF, cM], '#fffbe8');            // 크라운 좌 (가장 밝음)
      facet([cA, cM, cB], '#ffe58a');            // 크라운 우
      facet([cF, cE, cN, cM], '#ffdf7a');        // 거들 밴드 좌
      facet([cM, cN, cC, cB], '#f2b53a');        // 거들 밴드 우
      facet([cE, cN, cD], '#ffd35a');            // 파빌리온 좌
      facet([cN, cC, cD], '#d98f1f');            // 파빌리온 우 (그늘)
      // 면 경계선 · 능선 하이라이트
      ctx.strokeStyle = 'rgba(255,253,235,.92)'; ctx.lineWidth = 1.25;
      ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, 30); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-13, -9); ctx.lineTo(13, -9); ctx.moveTo(-16, 2); ctx.lineTo(16, 2); ctx.stroke();
      // 바깥 테두리 — 살짝 어두운 밖선 + 쨍한 흰 선
      ctx.beginPath(); ctx.moveTo(cA[0], cA[1]); ctx.lineTo(cB[0], cB[1]); ctx.lineTo(cC[0], cC[1]); ctx.lineTo(cD[0], cD[1]); ctx.lineTo(cE[0], cE[1]); ctx.lineTo(cF[0], cF[1]); ctx.closePath();
      ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(92,52,8,.9)'; ctx.lineWidth = 3.6; ctx.stroke();
      ctx.strokeStyle = '#fffbe8'; ctx.lineWidth = 1.6; ctx.stroke();
      // 반짝임 별
      const sp = 0.55 + 0.45 * Math.sin(ts * 5);
      ctx.save(); ctx.globalAlpha = sp; starPath(ctx, 5, -19, 4, 7.5, 1.6, ts * 1.4); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore();
      ctx.save(); ctx.globalAlpha = sp * 0.7; starPath(ctx, -21, 9, 4, 4.5, 1.1, -ts); ctx.fillStyle = '#fff6d0'; ctx.fill(); ctx.restore();
      ctx.restore();
      ctx.restore();
    } else {
      ctx.save(); ctx.translate(c.x, c.y); ctx.strokeStyle = 'rgba(255,225,140,.5)'; ctx.lineWidth = 3; ctx.setLineDash([5, 9]);
      ctx.beginPath(); ctx.arc(0, 0, 22, ts * 2, ts * 2 + 4.6); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255,235,150,.85)'; ctx.font = "bold 13px 'SBJua', sans-serif"; ctx.textAlign = 'center'; ctx.fillText(Math.ceil(c.respawn) + 's', 0, 5);
      ctx.restore();
    }

    // ---- 충격 링 / 번개 / 보석 반짝임 (뒤 레이어) ----
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const g of A.gems) {
      const bob = Math.sin(ts * 6 + g.ph) * 2;
      glowDisc(ctx, g.x, g.y + bob, 13, 'rgba(160,235,255,.6)', 'rgba(80,180,255,0)');
      ctx.save(); ctx.translate(g.x, g.y + bob); ctx.rotate(ts * 2.4 + g.ph);
      ctx.fillStyle = '#dff8ff'; ctx.strokeStyle = '#9fe6ff'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(5, 0); ctx.lineTo(0, 7); ctx.lineTo(-5, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    for (const r of A.rings) {
      const p = clamp(r.t / r.dur, 0, 1);
      ctx.save(); ctx.globalAlpha = (1 - p) * 0.9; ctx.strokeStyle = r.col; ctx.lineWidth = 5 * (1 - p) + 1; ctx.shadowColor = r.col; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r0 + (r.r1 - r.r0) * easeOut(p), 0, 6.283); ctx.stroke(); ctx.restore();
    }
    for (const b of A.bolts) {
      const p = clamp(b.t / b.dur, 0, 1);
      ctx.save(); ctx.globalAlpha = 1 - p * p; ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 5; ctx.shadowColor = '#ffe066'; ctx.shadowBlur = 14;
      ctx.beginPath(); b.pts.forEach(function (pt, i) { if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y); }); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8; ctx.stroke(); ctx.restore();
    }
    for (const s of A.sparks) { const p = s.t / s.dur; ctx.save(); ctx.globalAlpha = 1 - p; glowDisc(ctx, s.x, s.y, 14 * (1 - p * 0.5), s.col, 'rgba(120,220,255,0)'); ctx.restore(); }
    ctx.restore();

    // ---- 라이벌 + 플레이어 (y 순 정렬) ----
    const chars = [];
    for (const r of A.rivals) chars.push({ kind: 'rival', r: r, y: r.y });
    chars.push({ kind: 'player', y: A.py });
    chars.sort(function (a, b) { return a.y - b.y; });
    for (const ch of chars) {
      if (ch.kind === 'player') drawArenaHero(ctx, ts);
      else drawArenaRival(ctx, ch.r, ts);
    }

    // ---- 파티클 ----
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const p of A.parts) { const a = clamp(p.life / p.max, 0, 1); ctx.globalAlpha = a; ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 6.283); ctx.fill(); }
    ctx.restore();

    // ---- 데미지 텍스트 ----
    for (const tx of A.texts) {
      const a = clamp(tx.life / tx.max, 0, 1);
      const age = tx.max - tx.life;
      const sc = age < 0.09 ? 0.5 + 5.5 * age : 1 + Math.max(0, 0.25 * (1 - (age - 0.09) * 3.5));
      ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.8); ctx.translate(tx.x, tx.y); ctx.scale(sc, sc);
      ctx.font = `bold ${tx.size}px 'SBBlack', 'SBJua', 'Noto Sans KR', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(4.5, tx.size * 0.26); ctx.strokeStyle = 'rgba(10,6,34,.92)';
      if (tx.sub) { ctx.font = `bold ${Math.round(tx.size * 0.56)}px 'SBBlack', 'SBJua', sans-serif`; ctx.strokeText(tx.sub, 0, -tx.size * 0.86); ctx.fillStyle = '#fff6c8'; ctx.fillText(tx.sub, 0, -tx.size * 0.86); ctx.font = `bold ${tx.size}px 'SBBlack', 'SBJua', 'Noto Sans KR', sans-serif`; }
      ctx.strokeText(tx.text, 0, 0); ctx.fillStyle = tx.col; ctx.fillText(tx.text, 0, 0);
      ctx.restore();
    }
    ctx.restore(); // world → screen

    // 화면 플래시 / 피격 붉은 비네트 / 자기장 경고
    if (A.flash > 0) { ctx.save(); ctx.globalAlpha = Math.min(0.55, A.flash * 0.6); ctx.fillStyle = '#fff6d8'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (A.hitFlash > 0) { ctx.save(); ctx.globalAlpha = Math.min(0.4, A.hitFlash * 0.4); ctx.fillStyle = '#ff3b5c'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    const pdc = Math.hypot(A.px - ACX, A.py - ACY);
    if (pdc > A.zoneR && !A.over) {
      ctx.save(); const a = 0.22 + 0.16 * Math.sin(ts * 8); const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.26, W / 2, H / 2, H * 0.62);
      g.addColorStop(0, 'rgba(255,40,70,0)'); g.addColorStop(1, `rgba(255,40,70,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
    } else if (A.hp / A.maxHp <= 0.3 && !A.over) {
      ctx.save(); const a = 0.16 + 0.12 * Math.sin(ts * 6); const g = ctx.createLinearGradient(0, H - 140, 0, H); g.addColorStop(0, 'rgba(255,40,60,0)'); g.addColorStop(1, `rgba(255,40,60,${a})`); ctx.fillStyle = g; ctx.fillRect(0, H - 140, W, 140); ctx.restore();
    }
    ctx.restore(); // shake
  }

  /* v3.6 — 날카로운 강철/황금 단검 실루엣 (손잡이·크로스가드·양날 음영·은빛 하이라이트) */
  function drawDagger(ctx, pink) {
    const gold = !pink;
    const hi = gold ? '#fff3c4' : '#ffe0f0';
    const mid = gold ? '#f0b43c' : '#e0709f';
    const lo = gold ? '#8a5516' : '#7a3050';
    // 뒤 후광 (은은하게)
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55;
    const ag = ctx.createRadialGradient(0, -12, 1, 0, -12, 34);
    ag.addColorStop(0, gold ? 'rgba(255,214,110,.5)' : 'rgba(255,140,200,.45)');
    ag.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(0, -12, 34, 0, 6.283); ctx.fill();
    ctx.restore();

    // 1) 손잡이(그립) — 어두운 가죽 + 감김선
    const hg = ctx.createLinearGradient(-3, 0, 3, 0);
    hg.addColorStop(0, '#2c1a12'); hg.addColorStop(0.45, gold ? '#c58b3a' : '#c06a92'); hg.addColorStop(1, '#221410');
    ctx.fillStyle = hg;
    rrPath(ctx, -2.7, 8.5, 5.4, 12.5, 2.2); ctx.fill();
    ctx.strokeStyle = 'rgba(15,8,30,.85)'; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,235,190,.5)'; ctx.lineWidth = 0.8;
    for (let gy = 10.5; gy <= 19; gy += 2.6) { ctx.beginPath(); ctx.moveTo(-2.4, gy); ctx.lineTo(2.4, gy + 1.1); ctx.stroke(); }
    // 폼멜(손잡이 끝 구슬)
    const pg = ctx.createRadialGradient(-0.8, 22.4, 0.4, 0, 23, 3.6);
    pg.addColorStop(0, hi); pg.addColorStop(0.6, mid); pg.addColorStop(1, lo);
    ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, 23, 3.2, 0, 6.283); ctx.fill();
    ctx.strokeStyle = 'rgba(15,8,30,.9)'; ctx.lineWidth = 1.1; ctx.stroke();

    // 2) 크로스가드 — 양끝이 살짝 치켜올라간 가드
    const gg = ctx.createLinearGradient(-12, 0, 12, 0);
    gg.addColorStop(0, lo); gg.addColorStop(0.3, hi); gg.addColorStop(0.55, mid); gg.addColorStop(0.8, hi); gg.addColorStop(1, lo);
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.moveTo(-12.5, 4.2); ctx.quadraticCurveTo(-8.5, 9.2, -3.2, 8.2); ctx.lineTo(3.2, 8.2); ctx.quadraticCurveTo(8.5, 9.2, 12.5, 4.2);
    ctx.quadraticCurveTo(9.6, 11.2, 3.4, 10.6); ctx.lineTo(-3.4, 10.6); ctx.quadraticCurveTo(-9.6, 11.2, -12.5, 4.2);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(15,8,30,.9)'; ctx.lineWidth = 1.2; ctx.lineJoin = 'round'; ctx.stroke();

    // 3) 검신 — 양날: 왼쪽 밝은 강철 / 오른쪽 어두운 강철(면 음영)
    const lg = ctx.createLinearGradient(-6, 0, 0, -10);
    lg.addColorStop(0, '#ffffff'); lg.addColorStop(0.55, '#e6edf8'); lg.addColorStop(1, '#b7c4dc');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.moveTo(0, -37); ctx.lineTo(-5.6, -12); ctx.lineTo(-6.0, 4.6); ctx.lineTo(0, 4.6); ctx.closePath(); ctx.fill();
    const rg = ctx.createLinearGradient(0, -10, 6, 0);
    rg.addColorStop(0, '#b9c5db'); rg.addColorStop(0.5, '#8b99b4'); rg.addColorStop(1, '#5a6684');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.moveTo(0, -37); ctx.lineTo(5.6, -12); ctx.lineTo(6.0, 4.6); ctx.lineTo(0, 4.6); ctx.closePath(); ctx.fill();
    // 중앙 능선(풀러) — 밝은 선
    ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.lineWidth = 1.15; ctx.beginPath(); ctx.moveTo(0, -35); ctx.lineTo(0, 4); ctx.stroke();
    // 바깥 윤곽 — 진한 남색 외곽선(실루엣 또렷) + 흰 테두리
    ctx.beginPath(); ctx.moveTo(0, -37); ctx.lineTo(5.6, -12); ctx.lineTo(6.0, 4.6); ctx.lineTo(-6.0, 4.6); ctx.lineTo(-5.6, -12); ctx.closePath();
    ctx.lineJoin = 'miter'; ctx.strokeStyle = 'rgba(14,10,40,.92)'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.05; ctx.stroke();
    // 은빛 하이라이트 (왼쪽 날)
    ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-0.6, -34); ctx.lineTo(-4.4, -12); ctx.lineTo(-4.7, 3.6); ctx.stroke();
    // 가드 위 보석 (작은 다이아)
    ctx.fillStyle = gold ? '#fff2b0' : '#ffd0e6';
    ctx.beginPath(); ctx.moveTo(0, 0.6); ctx.lineTo(2.4, 4.2); ctx.lineTo(0, 8.2); ctx.lineTo(-2.4, 4.2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(14,10,40,.9)'; ctx.lineWidth = 0.9; ctx.stroke();
  }

  function drawOrbitBlades(ctx, cx, cy, n, ang, radius, ts, colA, colB, tint) {
    const pink = tint === 'pink';
    ctx.save();
    // 궤도 링 (가느다랗게)
    ctx.strokeStyle = pink ? 'rgba(255,170,210,.22)' : 'rgba(255,220,130,.22)';
    ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, radius, 0, 6.283); ctx.stroke();
    // ---- 가느다란 회전 참격 궤적 (뒤 레이어) ----
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    const fx = pink ? '255,150,200' : '255,216,120';
    for (let k = 0; k < n; k++) {
      const a = ang + k * 6.283 / n;
      ctx.strokeStyle = `rgba(${fx},.20)`; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.arc(cx, cy, radius, a - 1.05, a - 0.06); ctx.stroke();
      ctx.strokeStyle = `rgba(${fx},.42)`; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(cx, cy, radius, a - 0.72, a - 0.05); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.60)'; ctx.lineWidth = 1.0;
      ctx.beginPath(); ctx.arc(cx, cy, radius, a - 0.42, a - 0.04); ctx.stroke();
      ctx.strokeStyle = `rgba(${fx},.24)`; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.arc(cx, cy, radius + 9, a - 0.34, a - 0.06); ctx.stroke();
    }
    ctx.restore();
    // ---- 단검 실루엣 ----
    for (let k = 0; k < n; k++) {
      const a = ang + k * 6.283 / n;
      const bx = cx + Math.cos(a) * radius, by = cy + Math.sin(a) * radius;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(a + Math.PI / 2 + Math.sin(ts * 14 + k) * 0.05 + 0.2);
      drawDagger(ctx, pink);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawArenaHero(ctx, ts) {
    const A = ARENA;
    const hd = D.HEROES[arenaHero], him = loadImg(hd.img);
    // 발밑 그림자
    ctx.save(); ctx.globalAlpha = 0.32; ctx.fillStyle = '#1a3a10'; ctx.beginPath(); ctx.ellipse(A.px, A.py + 26, 24, 9, 0, 0, 6.283); ctx.fill(); ctx.restore();
    if (him && him.naturalWidth) {
      const hh = 66, ww = hh * him.width / him.height;
      const blink = A.invuln > 0 && Math.floor(ts * 18) % 2 === 0;
      ctx.save(); ctx.translate(A.px, A.py + (A.moving ? Math.sin(ts * 15) * 3 : Math.sin(ts * 3) * 1.6));
      ctx.globalAlpha = blink ? 0.6 : 1;
      if (A.hitFlash > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDisc(ctx, 0, 0, 50, 'rgba(255,120,120,.8)', 'rgba(255,60,60,0)'); ctx.restore(); }
      glowDisc(ctx, 0, 0, 46, `rgba(${hd.glow},.42)`, `rgba(${hd.glow},0)`);
      ctx.scale(A.face, 1);
      ctx.drawImage(him, -ww / 2, -hh * 0.72, ww, hh);
      ctx.restore();
    }
    drawOrbitBlades(ctx, A.px, A.py, A.blades, A.bladeAng, A.bladeR, ts, '#ffb347', '#ffe08a', null);
    // 대시 준비 반짝임
    if (A.dashCd <= 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + 0.25 * Math.sin(ts * 8); glowDisc(ctx, A.px, A.py, 30, 'rgba(159,230,255,.5)', 'rgba(159,230,255,0)'); ctx.restore(); }
  }

  function drawArenaRival(ctx, r, ts) {
    if (!r.alive) return;
    const hd = D.HEROES[r.hero] || D.HEROES.luna, him = loadImg(hd.img);
    ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#1a3a10'; ctx.beginPath(); ctx.ellipse(r.x, r.y + 24, 22, 8, 0, 0, 6.283); ctx.fill(); ctx.restore();
    // 진영 표시 링 (AI=주황, 온라인=보라)
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.8;
    ctx.strokeStyle = r.ai ? '#ffb347' : '#c08bff'; ctx.lineWidth = 2.6; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.ellipse(r.x, r.y + 22, 26, 9, 0, 0, 6.283); ctx.stroke(); ctx.restore();
    if (him && him.naturalWidth) {
      const hh = 62, ww = hh * him.width / him.height;
      const bob = Math.sin(ts * 4 + r.bob) * 1.8;
      ctx.save(); ctx.translate(r.x, r.y + bob);
      glowDisc(ctx, 0, 0, 42, r.ai ? 'rgba(255,170,80,.3)' : 'rgba(190,140,255,.36)', 'rgba(0,0,0,0)');
      ctx.drawImage(him, -ww / 2, -hh * 0.72, ww, hh);
      if (r.flash > 0) { const wi = whiteSprite(hd.img); if (wi) { ctx.save(); ctx.globalAlpha = Math.min(0.9, r.flash * 1.1); ctx.drawImage(wi, -ww / 2, -hh * 0.72, ww, hh); ctx.restore(); } }
      ctx.restore();
    }
    drawOrbitBlades(ctx, r.x, r.y, r.blades, r.bladeAng, 58, ts, '#c76d9c', '#ffb0d0', 'pink');
    // 이름표: AI 라이벌(연습전) / LIVE
    const label = r.ai ? r.name : r.name;
    const sub = r.ai ? 'AI (연습전)' : 'LIVE';
    ctx.save(); ctx.font = "bold 13px 'SBJua', 'Noto Sans KR', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tw = Math.max(56, ctx.measureText(label).width + 14);
    ctx.fillStyle = 'rgba(10,8,34,.72)'; rrPath(ctx, r.x - tw / 2, r.y - 78, tw, 17, 8); ctx.fill();
    ctx.fillStyle = r.ai ? '#ffd88a' : '#d7bfff'; ctx.fillText(label, r.x, r.y - 69.5);
    ctx.font = "bold 10px 'SBJua', 'Noto Sans KR', sans-serif"; ctx.fillStyle = r.ai ? '#ffb347' : '#c08bff'; ctx.fillText(sub, r.x, r.y - 56);
    // HP 바
    const bw = 52, bx = r.x - bw / 2, by = r.y - 48;
    ctx.fillStyle = 'rgba(8,6,30,.8)'; rrPath(ctx, bx - 1.5, by - 1.5, bw + 3, 8, 3); ctx.fill();
    const ratio = clamp(r.hp / r.maxHp, 0, 1);
    const hg = ctx.createLinearGradient(bx, 0, bx + bw, 0); hg.addColorStop(0, '#ff7a8a'); hg.addColorStop(1, '#ffd166');
    ctx.fillStyle = ratio > 0.35 ? hg : '#ff5b6b'; rrPath(ctx, bx, by, bw * ratio, 5, 2); ctx.fill();
    ctx.restore();
  }
  function rrPath(ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); }

  function finishArena(quit, win) {
    const A = ARENA;
    A.running = false; A.over = true;
    cancelAnimationFrame(A.raf);
    els.arenaHud.hidden = true; els.arenaPause.hidden = true; els.arenaJoy.hidden = true; els.arDashBtn.hidden = true; els.arZoneWarn.hidden = true;
    els.arBanner.hidden = true;
    const m = miniState(), s = bridge.getSave();
    const score = Math.floor(A.score);
    const isNew = score > (m.arena.best || 0);
    if (isNew) m.arena.best = score;
    m.arena.plays = (m.arena.plays || 0) + 1;
    const rank = win ? 1 : (quit ? A.rank : A.rank);
    if (rank === 1) { m.arena.wins = (m.arena.wins || 0) + 1; m.arena.streak = (m.arena.streak || 0) + 1; }
    else m.arena.streak = 0;
    const stk = m.arena.streak || 0;
    const badges = [[10, '아레나 제왕'], [5, '별빛 투사'], [3, '불꽃 검객'], [2, '초원의 승부사']];
    if (stk > 0) { let b = m.arena.badge || ''; for (const bd of badges) if (stk >= bd[0]) { b = bd[1]; break; } m.arena.badge = b || '첫 승리'; }
    else m.arena.badge = '';
    let gold = [0, 220, 110, 60, 30][rank] || 30;
    gold += clamp(Math.round(score / 30), 0, 300);
    let gems = [0, 8, 4, 2, 1][rank] || 1;
    const dbl = (s.bank.buffs.arena2x || 0) > 0;
    if (dbl) { gold *= 2; gems *= 2; s.bank.buffs.arena2x = Math.max(0, s.bank.buffs.arena2x - 1); }
    bridge.addGold(gold); bridge.addGems(gems); bridge.persist();
    els.arNewRecord.hidden = !isNew;
    els.arResScore.textContent = fmtNum(score);
    if (els.arResRank) els.arResRank.textContent = tr('arenaRankN', { n: rank });
    els.arResKills.textContent = A.kills;
    els.arResTime.textContent = Math.floor(A.t / 60) + ':' + String(Math.floor(A.t % 60)).padStart(2, '0');
    if (els.arResStreak) els.arResStreak.textContent = stk > 0 ? '🔥 x' + stk + (m.arena.badge ? ' · ' + m.arena.badge : '') : '0';
    els.arResCombo.textContent = 'x' + A.maxCombo;
    els.arResBest.textContent = fmtNum(m.arena.best);
    els.arReward.innerHTML = (win ? '🏆 ' + tr('arenaWin') + ' ' : '') + `🪙 +${gold}${dbl ? ' ×2' : ''} · 💎 +${gems}${dbl ? ' ×2' : ''}${stk > 0 ? ' · 🔥 ' + tr('arenaStreakN', { n: stk }) : ''}${quit ? ' <small>(' + tr('arenaQuit') + ')</small>' : ''}`;
    els.arenaResult.hidden = false;
    try { if (win) bridge.audio.victory(); else bridge.audio.defeat(); } catch (e) { /* ignore */ }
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
    if (s === 'gold_s') { const g = rndi(15, 30); return { t: s, icon: '🪙', iconSrc: 'assets/ui/icon-coin.png', short: '+' + g + 'G', title: tr('rwGold') + ' +' + g, sub: '' }; }
    if (s === 'gold_l') { const g = rndi(60, 120); return { t: s, icon: '💰', iconSrc: 'assets/ui/icon-coin.png', short: '+' + g + 'G', title: tr('rwGold') + ' +' + g, sub: '' }; }
    if (s === 'gem_s') { const g = rndi(2, 4); return { t: s, icon: '💎', iconSrc: 'assets/ui/icon-diamond.png', short: '+' + g + '💎', title: tr('rwGem') + ' +' + g, sub: '' }; }
    if (s === 'gem_l') { const g = rndi(6, 10); return { t: s, icon: '💠', iconSrc: 'assets/ui/icon-diamond.png', short: '+' + g + '💎', title: tr('rwGem') + ' +' + g, sub: '' }; }
    if (s === 'summon') return { t: s, icon: '🎟️', iconSrc: 'assets/ui/icon-ticket.png', short: '★2 소환권', title: tr('rwTicket') + ' +1', sub: '' };
    if (s === 'frame') return { t: s, icon: '✨', iconSrc: 'assets/ui/icon-frame.png', short: '★별빛 프레임', title: tr('rwFrame'), sub: '' };
    if (s === 'buff2x') return { t: s, icon: '🔥', iconSrc: 'assets/ui/icon-ore.png', short: '2배 버프', title: tr('rwBuff2x') + ' +1', sub: '' };
    return { t: 'jackpot', icon: '★', iconSrc: 'assets/ui/icon-chest.png', short: '황금 상자', title: tr('rwJackpot'), sub: '' };
  }

  function buildDeck() {
    deck = [];
    for (let i = 0; i < 9; i++) deck.push(rollCardReward());
    cardPickIdx = -1; cardRewardNow = null;
  }

  function applyCardReward(r) {
    const s = bridge.getSave();
    const ic = r.iconSrc || 'assets/ui/icon-coin.png';
    switch (r.t) {
      case 'gold_s': case 'gold_l': {
        const g = parseInt(r.short.replace(/[^0-9]/g, ''), 10) || 0;
        bridge.addGold(g); return { title: r.title, sub: '', iconSrc: ic };
      }
      case 'gem_s': case 'gem_l': {
        const g = parseInt(r.short.replace(/[^0-9]/g, ''), 10) || 0;
        bridge.addGems(g); return { title: r.title, sub: '', iconSrc: ic };
      }
      case 'summon': bridge.addTicket(1); return { title: r.title, sub: tr('rwSummonSub'), iconSrc: ic };
      case 'frame': {
        if ((s.bank.frames || 0) < 1) { bridge.addFrame(); return { title: r.title, sub: '', iconSrc: ic }; }
        bridge.addGold(80); bridge.addGems(6); return { title: r.title, sub: tr('rwFrameOwned'), iconSrc: ic };
      }
      case 'buff2x': bridge.addBuff('arena2x', 1); return { title: r.title, sub: tr('arenaBuff2x'), iconSrc: ic };
      default: {
        bridge.addGold(200); bridge.addGems(15); bridge.addTicket(1);
        return { title: r.title, sub: tr('rwGold') + ' +200 · ' + tr('rwGem') + ' +15 · ' + tr('rwTicket') + ' +1', iconSrc: 'assets/ui/icon-chest.png' };
      }
    }
  }

  function itemRevealHTML(iconSrc, title, sub) {
    return `<div class="item-reveal"><span class="ir-rays" aria-hidden="true"></span><img class="ir-icon" src="${iconSrc}" alt="" draggable="false"><b class="ir-title">${title}</b>${sub ? `<span class="ir-sub">${sub}</span>` : ''}</div>`;
  }

  function cardsFrameHTML() {
    const frameOn = (bridge.getSave().bank.frames || 0) > 0;
    let html = '';
    for (let i = 0; i < 9; i++) {
      const d = deck[i] || { icon: '✦', short: '' };
      html += `<button type="button" class="fcard${frameOn ? ' frame-on' : ''}" data-i="${i}" aria-label="card ${i + 1}">
        <span class="fc-face fc-back"></span>
        <span class="fc-face fc-front"><span class="fc-ico">${d.iconSrc ? `<img src="${d.iconSrc}" alt="">` : d.icon}</span><span class="fc-txt">${d.short}</span></span>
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
      els.jackpotReward.innerHTML = `<span class="jp-item"><img src="assets/ui/icon-coin.png" alt="" draggable="false"><b>+200</b></span><span class="jp-item"><img src="assets/ui/icon-diamond.png" alt="" draggable="false"><b>+15</b></span><span class="jp-item"><img src="assets/ui/icon-ticket.png" alt="" draggable="false"><b>+1</b></span>`;
      els.jackpotMask.hidden = false;
      burstJackpot();
      try { bridge.audio.victory(); bridge.audio.explosion(); } catch (e) { /* ignore */ }
      els.cardsResult.hidden = false;
      els.cardsResult.className = 'cards-result jackpot';
      els.cardsResult.innerHTML = itemRevealHTML(res.iconSrc, res.title, res.sub);
    } else {
      els.cardsResult.className = 'cards-result';
      els.cardsResult.hidden = false;
      els.cardsResult.innerHTML = itemRevealHTML(res.iconSrc, res.title, res.sub);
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
  /* 🔮 매일 별빛 캡슐 v3.6 — 유리돔 머신 · 물리 캡슐 · 대형 보상 카드       */
  /* ------------------------------------------------------------------ */
  let capBusy = false, capState = 'idle', capReady = null, capForceNext = null;
  let capTimers = [], capShotDelay = 0;
  const CAPW = 414, CAPH = 760;                       // 머신 이미지 좌표계
  const DOME = { cx: 203, cy: 300, rx: 174, ry: 134 }; // 유리돔 안쪽 타원(캡슐이 튀는 범위)
  const BALL_COLORS = ['gold', 'purple', 'blue', 'pink', 'mint'];
  const capPhys = { balls: [], raf: 0, last: 0, jumble: 0, on: false };
  const CAP_TYPES = [{ t: 'gold', w: 34 }, { t: 'gems', w: 26 }, { t: 'star', w: 20 }, { t: 'luck', w: 20 }];
  const CAP_RAR = { gold: [['N', 0.6], ['R', 0.4]], gems: [['R', 0.5], ['SR', 0.5]], star: [['SR', 0.5], ['SSR', 0.5]], luck: [['SSR', 0.4], ['UR', 0.6]] };
  const CAP_RAR_ORDER = ['N', 'R', 'SR', 'SSR', 'UR'];

  function capClearTimers() { capTimers.forEach(clearTimeout); capTimers = []; }
  function capRarityTotals() {
    const out = { N: 0, R: 0, SR: 0, SSR: 0, UR: 0 };
    const tot = CAP_TYPES.reduce((a, p) => a + p.w, 0);
    CAP_TYPES.forEach((p) => CAP_RAR[p.t].forEach(([r, pr]) => { out[r] += (p.w / tot) * pr * 100; }));
    return out;
  }
  function capRarityOf(t, pickRar) {
    const rows = CAP_RAR[t] || CAP_RAR.gold;
    let rar = rows[rows.length - 1][0];
    const x = pickRar != null ? pickRar : Math.random();
    let acc = 0;
    for (const row of rows) { acc += row[1]; if (x < acc) { rar = row[0]; break; } }
    return rar;
  }
  function capsuleRewardRoll() {
    let pick = 'gold', forceRar = null;
    if (capForceNext) { pick = capForceNext.t; forceRar = capForceNext.x; capForceNext = null; }
    else {
      let r = Math.random() * 100;
      for (const p of CAP_TYPES) { r -= p.w; if (r <= 0) { pick = p.t; break; } }
    }
    const rar = capRarityOf(pick, forceRar);
    const rarCls = rar.toLowerCase();
    if (pick === 'gold') { const g = rndi(20, 80); return { t: 'gold', cls: 'gold', rar, rarCls, iconSrc: 'assets/ui/icon-coin.png', title: tr('rwGold') + ' +' + g, sub: tr('capsuleSubGold'), apply: () => bridge.addGold(g) }; }
    if (pick === 'gems') { const g = rndi(1, 5); return { t: 'gems', cls: 'gem', rar, rarCls, iconSrc: 'assets/ui/icon-diamond.png', title: tr('rwGem') + ' +' + g, sub: tr('capsuleSubGem'), apply: () => bridge.addGems(g) }; }
    if (pick === 'star') return { t: 'star', cls: 'star', rar, rarCls, iconSrc: 'assets/ui/icon-ore.png', title: tr('rwStarUp'), sub: tr('capsuleSubStar'), apply: () => bridge.addBuff('heroUp', 1) };
    return { t: 'luck', cls: 'luck', rar, rarCls, iconSrc: 'assets/ui/icon-rune.png', title: tr('rwLuck') + ' + ' + tr('rwCard') + ' 1', sub: tr('capsuleSubLuck'), apply: () => { const m = miniState(); m.cards.bonus = (m.cards.bonus || 0) + 1; m.cards.date = todayStr(); bridge.addGems(2); bridge.persist(); } };
  }

  /* ---------- 유리돔 안 캡슐 물리 (진짜 튕김) ---------- */
  function capBallInit() {
    const layer = els.capBalls; if (!layer) return;
    if (capPhys.balls.length) return;
    const N = 18;
    let html = '';
    for (let i = 0; i < N; i++) {
      const r = 15 + (i % 4) * 1.8;
      const ang = Math.random() * 6.283, rr = Math.sqrt(Math.random()) * 0.78;
      const x = DOME.cx + Math.cos(ang) * DOME.rx * rr * 0.8;
      const y = DOME.cy + Math.sin(ang) * DOME.ry * rr * 0.7 - 30;
      capPhys.balls.push({ x, y, vx: rnd(-60, 60), vy: rnd(0, 80), r, el: null });
      html += `<i class="cap-orb b-${BALL_COLORS[i % 5]}"></i>`;
    }
    layer.innerHTML = html;
    capPhys.balls.forEach((b, i) => {
      b.el = layer.children[i];
      b.el.style.width = (2 * b.r / CAPW * 100).toFixed(2) + '%';
      b.el.style.left = (b.x / CAPW * 100).toFixed(2) + '%';
      b.el.style.top = (b.y / CAPH * 100).toFixed(2) + '%';
    });
  }
  function capPhysStep(dt) {
    const P = capPhys, bs = P.balls, g = 1500;
    if (P.jumble > 0) {
      P.jumble -= dt;
      for (const b of bs) {
        b.vx += (Math.random() * 2 - 1) * 5600 * dt;
        b.vy += (-5400 + Math.random() * 2800) * dt;
      }
    } else if (Math.random() < dt * 2.2) {
      // 잔잔히 쉬는 중에도 가끔 톡톡 튀어 생동감
      const b = bs[Math.floor(Math.random() * bs.length)];
      b.vx += (Math.random() * 2 - 1) * 240; b.vy -= 240 + Math.random() * 200;
    }
    for (const b of bs) {
      b.vy += g * dt;
      b.vx *= (1 - 0.35 * dt); b.vy *= (1 - 0.12 * dt);
      const sp = Math.hypot(b.vx, b.vy);
      if (sp > 1500) { b.vx *= 1500 / sp; b.vy *= 1500 / sp; }
      b.x += b.vx * dt; b.y += b.vy * dt;
      const rx = DOME.rx - b.r, ry = DOME.ry - b.r;
      const nx = (b.x - DOME.cx) / rx, ny = (b.y - DOME.cy) / ry;
      const d = Math.sqrt(nx * nx + ny * ny);
      if (d > 1) {
        b.x = DOME.cx + (nx / d) * rx; b.y = DOME.cy + (ny / d) * ry;
        let gx = nx / rx, gy = ny / ry; const gl = Math.hypot(gx, gy) || 1; gx /= gl; gy /= gl;
        const vn = b.vx * gx + b.vy * gy;
        if (vn > 0) { b.vx -= 1.72 * vn * gx; b.vy -= 1.72 * vn * gy; }
      }
    }
    for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
      const a = bs[i], c = bs[j];
      const dx = c.x - a.x, dy = c.y - a.y, dist = Math.hypot(dx, dy), min = a.r + c.r;
      if (dist > 0.01 && dist < min) {
        const ux = dx / dist, uy = dy / dist, push = (min - dist) / 2;
        a.x -= ux * push; a.y -= uy * push; c.x += ux * push; c.y += uy * push;
        const vn = (c.vx - a.vx) * ux + (c.vy - a.vy) * uy;
        if (vn < 0) { const imp = -0.78 * vn; a.vx -= imp * ux; a.vy -= imp * uy; c.vx += imp * ux; c.vy += imp * uy; }
      }
    }
    for (const b of bs) {
      if (!b.el) continue;
      b.el.style.left = (b.x / CAPW * 100).toFixed(2) + '%';
      b.el.style.top = (b.y / CAPH * 100).toFixed(2) + '%';
    }
  }
  function capLoop(now) {
    if (!capPhys.on) return;
    let dt = (now - capPhys.last) / 1000; if (!(dt > 0)) dt = 0.016;
    capPhys.last = now; dt = Math.min(0.033, dt);
    capPhysStep(dt);
    capPhys.raf = requestAnimationFrame(capLoop);
  }
  function capStartPhys() { if (capPhys.on) return; capPhys.on = true; capPhys.last = performance.now(); capPhys.raf = requestAnimationFrame(capLoop); }
  function capStopPhys() { capPhys.on = false; cancelAnimationFrame(capPhys.raf); }

  /* ---------- 머신 UI ---------- */
  function setCapMsg(html) { if (els.capsuleReward) els.capsuleReward.innerHTML = html || ''; }
  function capResetStr() {
    const now = new Date(), mid = new Date(now); mid.setHours(24, 0, 0, 0);
    let s = Math.max(0, Math.floor((mid - now) / 1000));
    const h = String(Math.floor(s / 3600)).padStart(2, '0'), m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
    return tr('capsuleResetIn', { h, m });
  }
  function renderCapRates() {
    if (!els.capRatesList) return;
    const tot = capRarityTotals();
    els.capRatesTitle.textContent = tr('capsuleRatesTitle');
    if (els.capRatesOk) els.capRatesOk.textContent = tr('okLabel');
    els.capRatesNote.textContent = tr('capsuleRatesNote') + ' ' + tr('capsuleRateReward') + ': ' + tr('capsuleRewardLine');
    els.capRatesList.innerHTML = CAP_RAR_ORDER.map((r) => {
      const col = { N: '#9fb4d8', R: '#64b8ff', SR: '#c48cff', SSR: '#ffd54f', UR: '#ff9ecb' }[r];
      return `<div class="sum-rate-row rar-${r}"><b>${r}</b><span>${tr('rar' + r)}</span><i style="color:${col}">${tot[r].toFixed(1)}%</i></div>`;
    }).join('');
  }
  function renderCapsuleInfo() {
    if (!els.capsuleFree) return;
    const left = capsuleLeft(), bank = bridge.getSave().bank || {};
    els.capsuleFree.textContent = tr('capsuleLeftFmt', { n: left });
    if (els.capsuleGem) els.capsuleGem.textContent = bank.gems || 0;
    if (els.capsuleGold) els.capsuleGold.textContent = bank.gold || 0;
    if (els.capLeftInfo) els.capLeftInfo.textContent = tr('capsuleLeftFmt', { n: left });
    if (els.capResetInfo) els.capResetInfo.textContent = capResetStr();
    if (els.capsuleBtn) {
      els.capsuleBtn.disabled = left <= 0 || capBusy;
      els.capsuleBtn.textContent = left > 0 ? (tr('capsuleBtn') + ' · ' + tr('capsuleLeftFmt', { n: left })) : tr('capsuleDone');
    }
  }
  function capResetVisuals() {
    capClearTimers();
    const rays = els.capRays, fx = els.capFx, machine = els.capMachine;
    if (rays) rays.className = 'cap-rays';
    if (fx) fx.innerHTML = '';
    if (machine) machine.classList.remove('spin');
    if (els.capDialGlow) els.capDialGlow.classList.remove('on');
    if (els.capFlap) els.capFlap.classList.remove('open');
    hideCapCard();
    capReady = null;
    if (els.capScene) els.capScene.classList.remove('open');
  }
  function openCapsule() {
    normalizeDaily();
    els.capsuleOverlay.hidden = false;
    capBusy = false; capState = 'idle';
    capResetVisuals();
    capBallInit();
    capStartPhys();
    setCapMsg(`<span>${tr('capsuleHint')}</span>`);
    renderCapRates();
    renderCapsuleInfo();
    try { bridge.audio.select(); } catch (e) { /* ignore */ }
  }
  function capsuleCleanup() {
    capClearTimers();
    capStopPhys();
    capBusy = false; capState = 'idle'; capReady = null;
  }

  /* ---------- ① 다이얼 회전 + ② 캡슐 뒤섞임 ---------- */
  function startCapDialSpin() {
    const dial = els.capDial;
    try {
      if (dial && dial.animate) {
        dial.getAnimations && dial.getAnimations().forEach((a) => a.cancel());
        dial.animate([
          { transform: 'translate(-50%, -50%) rotate(0deg)', offset: 0, easing: 'cubic-bezier(.2, 1.8, .45, 1)' },
          { transform: 'translate(-50%, -50%) rotate(26deg)', offset: 0.1, easing: 'cubic-bezier(.4, 0, .6, 1)' },
          { transform: 'translate(-50%, -50%) rotate(16deg)', offset: 0.17, easing: 'cubic-bezier(.45, 0, .25, 1)' },
          { transform: 'translate(-50%, -50%) rotate(736deg)', offset: 1 }
        ], { duration: 950, fill: 'forwards' });
      }
    } catch (e) { /* ignore */ }
  }
  function capsulePop() {
    if (capBusy) return;
    const left = capsuleLeft();
    if (left <= 0) return;
    capBusy = true; capState = 'spin';
    const m = miniState();
    if (m.capsule.date !== todayStr()) { m.capsule.date = todayStr(); m.capsule.used = 0; }
    m.capsule.used++; m.capsule.total = (m.capsule.total || 0) + 1;
    const r = capsuleRewardRoll();
    bridge.persist();
    capResetVisuals();
    const machine = els.capMachine;
    if (machine) { void machine.offsetWidth; machine.classList.add('spin'); }
    startCapDialSpin();
    if (els.capDialGlow) els.capDialGlow.classList.add('on');
    capPhys.jumble = 0.98;
    renderCapsuleInfo();
    setCapMsg(`<span class="cr-spin">${tr('capsuleSpinTxt')}</span>`);
    try { bridge.audio.ratchet(13); bridge.audio.summon(); } catch (e) { /* ignore */ }
    try { if (navigator.vibrate) navigator.vibrate(15); } catch (e) { /* ignore */ }
    capTimers.push(setTimeout(() => { if (machine) machine.classList.remove('spin'); if (els.capDialGlow) els.capDialGlow.classList.remove('on'); }, 980));
    capTimers.push(setTimeout(() => { if (els.capFlap) els.capFlap.classList.add('open'); }, 760));
    capTimers.push(setTimeout(() => { ejectCapsule(r); }, 920));
  }

  /* ---------- ③ 배출구에서 통! 통! 굴러 나와 중앙 확대 ---------- */
  function ejectCapsule(r) {
    const fx = els.capFx, flap = els.capFlap;
    if (!fx) return;
    capState = 'eject';
    const fr = fx.getBoundingClientRect(), mr = flap ? flap.getBoundingClientRect() : fr;
    const sx = mr.left - fr.left + mr.width / 2, sy = mr.top - fr.top + mr.height * 0.72;
    const ex = fr.width / 2, ey = fr.height * 0.46;
    const dx = sx - ex, dy = sy - ey;
    const cap = document.createElement('div');
    cap.className = 'cap-capsule rar-' + r.rarCls;
    cap.id = 'capCapsule';
    cap.innerHTML = '<span class="cap-halo" aria-hidden="true"></span><div class="cap-half cap-top"><i class="cap-shine"></i></div><div class="cap-half cap-bot"><i class="cap-shine"></i></div>';
    cap.style.left = ex + 'px'; cap.style.top = ey + 'px';
    fx.appendChild(cap);
    const frames = [
      { transform: `translate(${dx.toFixed(1)}px, ${(dy + 4).toFixed(1)}px) scale(.40) rotate(0deg)`, opacity: 0, offset: 0 },
      { transform: `translate(${dx.toFixed(1)}px, ${(dy + 8).toFixed(1)}px) scale(.52) rotate(40deg)`, opacity: 1, offset: 0.1 },
      { transform: `translate(${(dx * 0.72).toFixed(1)}px, ${(dy * 0.82 - 104).toFixed(1)}px) scale(.68) rotate(150deg)`, offset: 0.28 },
      { transform: `translate(${(dx * 0.6).toFixed(1)}px, ${(dy * 0.72 + 10).toFixed(1)}px) scale(.78) rotate(215deg)`, offset: 0.42 },
      { transform: `translate(${(dx * 0.34).toFixed(1)}px, ${(dy * 0.44 - 86).toFixed(1)}px) scale(.94) rotate(330deg)`, offset: 0.58 },
      { transform: `translate(${(dx * 0.16).toFixed(1)}px, ${(dy * 0.2 + 6).toFixed(1)}px) scale(1.04) rotate(370deg)`, offset: 0.74 },
      { transform: `translate(${(dx * 0.05).toFixed(1)}px, ${(dy * 0.06 - 34).toFixed(1)}px) scale(1.16) rotate(396deg)`, offset: 0.86 },
      { transform: 'translate(0px, 0px) scale(1.06) rotate(404deg)', offset: 1 }
    ];
    try { if (cap.animate) cap.animate(frames, { duration: 980, easing: 'linear', fill: 'forwards' }); } catch (e) { /* ignore */ }
    try { bridge.audio.capsuleRoll(); } catch (e) { /* ignore */ }
    capTimers.push(setTimeout(() => { if (els.capFlap) els.capFlap.classList.remove('open'); }, 520));
    capTimers.push(setTimeout(() => {
      capState = 'wait'; capReady = r;
      cap.classList.add('ready');
      setCapMsg(`<span class="cr-tap">${tr('capsuleTapTxt')}</span>`);
      capTimers.push(setTimeout(() => { if (capState === 'wait') capOpenCapsule(); }, 1500));
    }, 980));
  }

  /* ---------- ④ 탭(또는 1.5초 자동) → 쩍! 갈라지며 대형 아이템 공개 ---------- */
  function capSpawnSparks(x, y, rar) {
    const fx = els.capFx; if (!fx) return;
    const pal = { n: ['#8fd4ff', '#d6f3ff', '#ffffff'], r: ['#64b8ff', '#a8e4ff', '#ffffff'], sr: ['#c48cff', '#e6c8ff', '#b58cff', '#ffffff'], ssr: ['#ffd54f', '#ffe9a8', '#fff6d8', '#ffb347'], ur: ['#ff9ecb', '#ffd166', '#a8f08a', '#8fe6ff', '#b58cff', '#ffffff'] }[rar] || ['#ffd166', '#ffffff'];
    for (let i = 0; i < 34; i++) {
      const sp = document.createElement('i'); sp.className = 'cap-spark' + (i % 3 === 0 ? ' star' : '');
      const a = Math.random() * 6.283, d = 60 + Math.random() * 170;
      sp.style.left = x + 'px'; sp.style.top = y + 'px';
      sp.style.setProperty('--dx', (Math.cos(a) * d).toFixed(1) + 'px');
      sp.style.setProperty('--dy', (Math.sin(a) * d).toFixed(1) + 'px');
      sp.style.setProperty('--sc', (0.5 + Math.random() * 1.1).toFixed(2));
      sp.style.background = pal[i % pal.length];
      sp.style.animationDelay = (Math.random() * 0.06).toFixed(2) + 's';
      fx.appendChild(sp);
      setTimeout(() => sp.remove(), 950);
    }
  }
  function showCapCard(r) {
    const card = els.capCard; if (!card) return;
    card.className = 'cap-card rar-' + r.rarCls;
    card.innerHTML = `<div class="cap-card-rays" aria-hidden="true"></div>
      <div class="cap-card-rar"><b>${tr('rar' + r.rar)}</b><em>${r.rar}</em></div>
      <img class="cap-card-icon" src="${r.iconSrc}" alt="" draggable="false">
      <b class="cap-card-title">${r.title}</b>
      <span class="cap-card-sub">${r.sub || ''}</span>`;
    card.hidden = false;
    void card.offsetWidth;
  }
  function hideCapCard() { const c = els.capCard; if (c) { c.hidden = true; c.innerHTML = ''; } }
  function capOpenCapsule() {
    if (capState !== 'wait' || !capReady) return;
    capState = 'open';
    capClearTimers();
    const r = capReady, fx = els.capFx, cap = $('capCapsule');
    const fr = fx ? fx.getBoundingClientRect() : { width: 300, height: 400 };
    const cx = fr.width / 2, cy = fr.height * 0.46;
    if (cap) {
      cap.classList.remove('ready'); cap.classList.add('split');
      const top = cap.querySelector('.cap-top'), bot = cap.querySelector('.cap-bot');
      try {
        if (top && top.animate) top.animate([
          { transform: 'translate(0, 0) rotate(0deg)', opacity: 1, offset: 0 },
          { transform: 'translate(-30px, -46px) rotate(-16deg)', opacity: 1, offset: 0.44 },
          { transform: 'translate(-86px, -116px) rotate(-42deg)', opacity: 0, offset: 1 }
        ], { duration: 720, easing: 'cubic-bezier(.2, .8, .3, 1)', fill: 'forwards' });
        if (bot && bot.animate) bot.animate([
          { transform: 'translate(0, 0) rotate(0deg)', opacity: 1, offset: 0 },
          { transform: 'translate(32px, 48px) rotate(14deg)', opacity: 1, offset: 0.44 },
          { transform: 'translate(90px, 122px) rotate(34deg)', opacity: 0, offset: 1 }
        ], { duration: 720, easing: 'cubic-bezier(.2, .8, .3, 1)', fill: 'forwards' });
        if (cap.animate) cap.animate([
          { transform: 'translate(0px, 0px) scale(1.06) rotate(404deg)' }, { transform: 'translate(0px, 0px) scale(1.22) rotate(404deg)', offset: 0.25 }, { transform: 'translate(0px, 0px) scale(0.98) rotate(404deg)', offset: 1 }
        ], { duration: 720, easing: 'ease-out', fill: 'forwards' });
      } catch (e) { /* ignore */ }
    }
    if (els.capRays) { els.capRays.className = 'cap-rays show rar-' + r.rarCls; }
    capSpawnSparks(cx, cy, r.rarCls);
    if (els.capScene) els.capScene.classList.add('open');
    try {
      bridge.audio.capsuleCrack(); bridge.audio.pop();
      if (r.rar === 'UR') bridge.audio.victory(); else if (r.rar === 'SSR') bridge.audio.merge(5); else if (r.rar === 'SR') bridge.audio.merge(3);
      bridge.audio.coin();
    } catch (e) { /* ignore */ }
    try { if (navigator.vibrate) navigator.vibrate([14, 26, 22]); } catch (e) { /* ignore */ }
    r.apply();
    bridge.persist();
    refresh();
    setCapMsg('');
    capTimers.push(setTimeout(() => { showCapCard(r); }, 320 + capShotDelay)); capShotDelay = 0;
    capTimers.push(setTimeout(() => {
      if (cap) cap.remove();
      if (els.capRays) els.capRays.className = 'cap-rays';
      capState = 'card'; capReady = null; capBusy = false;
      renderCapsuleInfo();
    }, 1500));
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
    capsuleCleanup();
    if (els.capRates) els.capRates.hidden = true;
    if (ARENA.running) { ARENA.running = false; cancelAnimationFrame(ARENA.raf); }
    ARENA.drag = null; els.arenaJoy.hidden = true; els.arDashBtn.hidden = true; els.arZoneWarn.hidden = true;
    els.hubOverlay.hidden = false;
    renderHub();
  }
  function closeAll() {
    ['hubOverlay', 'arenaOverlay', 'cardsOverlay', 'capsuleOverlay', 'attendOverlay'].forEach((id) => { if (els[id]) els[id].hidden = true; });
    capsuleCleanup();
    if (els.capRates) els.capRates.hidden = true;
    if (ARENA.running) { ARENA.running = false; cancelAnimationFrame(ARENA.raf); }
    if (els.arDashBtn) els.arDashBtn.hidden = true; if (els.arZoneWarn) els.arZoneWarn.hidden = true;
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
    // ⚡ 대시 버튼
    if (els.arDashBtn) {
      els.arDashBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); triggerDash(0, 0); });
      els.arDashBtn.addEventListener('click', (e) => { e.preventDefault(); });
    }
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
      if (k === ' ') { e.preventDefault(); triggerDash(0, 0); return; }
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd'].indexOf(k) >= 0) { ARENA.keys[k] = true; e.preventDefault(); }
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
    if (els.capScene) els.capScene.addEventListener('pointerdown', (e) => {
      if (capState === 'wait') { e.preventDefault(); capOpenCapsule(); }
      else if (capState === 'card' && e.target && e.target.closest && e.target.closest('.cap-card')) { hideCapCard(); }
    });
    if (els.capRatesBtn) els.capRatesBtn.addEventListener('click', () => { renderCapRates(); els.capRates.hidden = false; });
    if (els.capRatesOk) els.capRatesOk.addEventListener('click', () => { els.capRates.hidden = true; });
    if (els.capRates) els.capRates.addEventListener('click', (e) => { if (e.target === els.capRates) els.capRates.hidden = true; });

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
      arena: { score: Math.floor(ARENA.score), hp: Math.round(ARENA.hp), blades: ARENA.blades, level: ARENA.level, enemies: ARENA.rivals.filter((r) => r.alive).length, rivalsAlive: ARENA.rivals.filter((r) => r.alive).length, rivals: ARENA.rivals.map((r) => ({ name: r.name, alive: r.alive, hp: Math.round(r.hp), x: Math.round(r.x), y: Math.round(r.y), ai: r.ai, blades: r.blades })), kills: ARENA.kills, combo: ARENA.combo, maxCombo: ARENA.maxCombo, t: Math.round(ARENA.t * 10) / 10, hero: arenaHero, px: Math.round(ARENA.px), py: Math.round(ARENA.py), gems: ARENA.gems.length, xp: ARENA.xp, xpNeed: ARENA.xpNeed, rank: ARENA.rank, online: ARENA.online, zoneR: Math.round(ARENA.zoneR), crystals: ARENA.crystals, captures: ARENA.captures, win: ARENA.win, dashCd: Math.round(ARENA.dashCd * 100) / 100, crystalRespawn: Math.round(ARENA.crystal.respawn * 10) / 10, camX: Math.round(ARENA.camX), camY: Math.round(ARENA.camY), over: ARENA.over },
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
    arenaSpawn(kind) { ARENA.gems.push({ x: ARENA.px + 60, y: ARENA.py, vx: 0, vy: 0, v: 1, age: 0, ph: Math.random() * 6, kind: kind || 'gem' }); },
    arenaKillAll() { ARENA.rivals.forEach((r) => { if (r.alive) eliminateRival(r, true); }); },
    arenaHurt(n) { ARENA.hp = Math.max(0, ARENA.hp - n); ARENA.invuln = 0; if (ARENA.hp <= 0) { ARENA.over = true; ARENA.win = false; ARENA.deathT = 0.3; ARENA.rank = 4; } },
    arenaSetBlades(n) { ARENA.blades = clamp(n, 1, 12); },
    arenaSetPos(x, y) { ARENA.px = clamp(x, 26, AW - 26); ARENA.py = clamp(y, 26, AW - 26); ARENA.camX = clamp(ARENA.px - ARENA.W / 2, 0, Math.max(0, AW - ARENA.W)); ARENA.camY = clamp(ARENA.py - ARENA.H / 2, 0, Math.max(0, AW - ARENA.H)); },
    arenaCapture() { captureCrystal('player'); },
    arenaDash() { triggerDash(0, 0); },
    arenaRivalHurt(i, dmg) { const r = ARENA.rivals[i || 0]; if (r) hitRival(r, dmg || 20, 0, false); },
    arenaMoveRival(i, x, y) { const r = ARENA.rivals[i || 0]; if (r) { r.x = x; r.y = y; r.tx = x; r.ty = y; } },
    arenaSkip(sec) { ARENA.t += sec || 20; },
    arenaZone(n) { ARENA.zoneR = n; },
    arenaWatch() { const s = arguments; void s; },
    capForce(rar) {
      // 테스트용: 다음 캡슐 등급을 강제 (N/R → 골드, SR → 보석, SSR → ★강화, UR → 행운)
      const map = { UR: ['luck', 0.99], SSR: ['star', 0.99], SR: ['gems', 0.99], R: ['gold', 0.99], N: ['gold', 0.01] };
      const it = map[rar] || map.N; capForceNext = { t: it[0], x: it[1] };
    },
    capState() { return { state: capState, busy: capBusy, ready: capReady ? capReady.rar : null, left: capsuleLeft(), balls: capPhys.balls.length, jumble: capPhys.jumble }; },
    capShotDelay(ms) { capShotDelay = ms || 0; },
    capTap() { capOpenCapsule(); },
    cardDeckSet(types) { deck = (types || []).map((t) => t === 'jackpot' ? { t: 'jackpot', icon: '★', short: '황금 상자', title: tr('rwJackpot'), sub: '' } : rollCardReward()); while (deck.length < 9) deck.push(rollCardReward()); renderCards(); },
    openScreen(k) { openScreen(k); },
    setArenaHero(h) { if (bridge.heroUnlocked(h)) arenaHero = h; renderArenaIntro(); }
  };
})();
