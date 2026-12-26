/* 별빛 용병단 (STARLIGHT BRIGADE) — static game data: heroes, monsters, chapters, blessings */
(function () {
  'use strict';

  const STAR_MULT = [1, 2.1, 4.4, 9.2, 19.0]; // dmg multiplier for ★1..★5

  const HEROES = {
    luna: {
      id: 'luna', img: 'assets/heroes/luna.png', color: '#ffd166', glow: '255,209,102', circle: 'gold',
      name: { ko: '루나', en: 'Luna', ja: 'ルナ' },
      title: { ko: '별빛 기사', en: 'Star Knight', ja: '星明かりの騎士' },
      role: { ko: '근접 광역 검기 회전', en: 'Spinning wide sword slash', ja: '近接・広範囲の回転斬り' },
      skill: { ko: '별빛 회전검', en: 'Starlight Spin Slash', ja: '星明かりの回転斬り' },
      skillDesc: {
        ko: '작은 대검을 힘차게 휘둘러 주변 적들을 한꺼번에 베어냅니다.',
        en: 'Swings her little broadsword in a spinning arc, cutting every nearby foe at once.',
        ja: '小さな大剣を勢いよく振り回し、周りの敵をまとめて斬り払います。'
      },
      perk: {
        ko: '★3 검기 범위 +20% · ★5 검기 범위 +50%',
        en: '★3 slash range +20% · ★5 slash range +50%',
        ja: '★3 斬撃範囲 +20% · ★5 斬撃範囲 +50%'
      },
      stats: { dmg: 24, cd: 0.85, splash: 48, kind: 'slash' }
    },
    popo: {
      id: 'popo', img: 'assets/heroes/popo.png', color: '#8be36b', glow: '139,227,107', circle: 'gold',
      name: { ko: '포포', en: 'Popo', ja: 'ポポ' },
      title: { ko: '숲속 궁수', en: 'Forest Archer', ja: '森の弓使い' },
      role: { ko: '연사 화살비 · 멀티샷', en: 'Rapid-fire arrow volley', ja: '連射の矢の雨・マルチショット' },
      skill: { ko: '연사 화살비', en: 'Rapid Arrow Rain', ja: '連射の矢の雨' },
      skillDesc: {
        ko: '작은 활로 빠른 화살을 연달아 쏘아냅니다. 별이 오를수록 화살이 늘어나요.',
        en: 'Looses a stream of swift arrows from her little bow. Higher stars add more arrows.',
        ja: '小さな弓で素早い矢を次々と放ちます。星が上がるほど矢が増えます。'
      },
      perk: {
        ko: '★3 2발 동시 사격 · ★5 3발 동시 사격',
        en: '★3 fires 2 arrows at once · ★5 fires 3 arrows at once',
        ja: '★3 2本同時射撃 · ★5 3本同時射撃'
      },
      stats: { dmg: 9, cd: 0.32, splash: 0, kind: 'arrow' }
    },
    momo: {
      id: 'momo', img: 'assets/heroes/momo.png', color: '#c08bff', glow: '192,139,255', circle: 'gold',
      name: { ko: '모모', en: 'Momo', ja: 'モモ' },
      title: { ko: '별빛 마법사', en: 'Star Mage', ja: '星明かりの魔法使い' },
      role: { ko: '보라빛 운석 · 폭발', en: 'Violet meteor explosions', ja: '紫の隕石・爆発' },
      skill: { ko: '별똥별 낙하', en: 'Falling Star Meteor', ja: '流れ星の隕石' },
      skillDesc: {
        ko: '하늘에서 반짝이는 운석을 떨어뜨려 넓은 범위를 폭발시킵니다.',
        en: 'Drops a sparkling meteor from the night sky, exploding over a wide area.',
        ja: '夜空からきらめく隕石を落とし、広い範囲を爆発させます。'
      },
      perk: {
        ko: '★3 폭발 범위 +15% · ★5 폭발 범위 +35%',
        en: '★3 blast radius +15% · ★5 blast radius +35%',
        ja: '★3 爆発範囲 +15% · ★5 爆発範囲 +35%'
      },
      stats: { dmg: 42, cd: 1.65, splash: 78, kind: 'meteor' }
    },
    seoli: {
      id: 'seoli', img: 'assets/heroes/seoli.png', color: '#8fe6ff', glow: '143,230,255', circle: 'cyan',
      name: { ko: '설이', en: 'Seoli', ja: 'ソリ' },
      title: { ko: '얼음 정령사', en: 'Ice Spirit Mage', ja: '氷の精霊使い' },
      role: { ko: '서리 슬로우 · 얼음송곳', en: 'Frost slow · ice spikes', ja: '霜のスロー・氷の棘' },
      skill: { ko: '서리 송곳', en: 'Frost Spikes', ja: '霜の氷柱' },
      skillDesc: {
        ko: '얼음 송곳으로 적을 꿰뚫고, 맞은 적은 한동안 느려집니다.',
        en: 'Pierces foes with icicles and slows everything they hit.',
        ja: '氷の棘で敵を貫き、当たった敵をしばらく遅くします。'
      },
      perk: {
        ko: '★3 빙결 강화 · ★5 3연타 + 짧은 동결',
        en: '★3 stronger chill · ★5 triple spike + brief freeze',
        ja: '★3 氷結強化 · ★5 3連棘 + 短い凍結'
      },
      stats: { dmg: 14, cd: 0.95, splash: 28, slow: 0.5, slowDur: 2.0, kind: 'ice' }
    }
  };
  const HERO_ORDER = ['luna', 'popo', 'momo', 'seoli'];
  const HEROWEIGHT = { luna: 1, popo: 1, momo: 1, seoli: 1 };

  // monsters: hp base at wave 1 / chapter 1; spd px/s; dmg = wall damage per hit; size = draw height px
  // spd: 상단 전장에 등장한 뒤 성벽까지 5~8초 안에 도착하도록 상향 (기존 19~41px/s → 32~60px/s)
  const MONSTERS = {
    slime: { id: 'slime', img: 'assets/monsters/slime.png', hp: 34, spd: 42, dmg: 3, size: 50, gold: 3, atkCd: 0.9 },
    goblin: { id: 'goblin', img: 'assets/monsters/goblin.png', hp: 46, spd: 52, dmg: 4, size: 60, gold: 4, atkCd: 0.9 },
    skeleton: { id: 'skeleton', img: 'assets/monsters/skeleton.png', hp: 60, spd: 46, dmg: 5, size: 60, gold: 5, atkCd: 1.0 },
    orc: { id: 'orc', img: 'assets/monsters/orc.png', hp: 86, spd: 36, dmg: 7, size: 68, gold: 6, atkCd: 1.1 },
    wraith: { id: 'wraith', img: 'assets/monsters/wraith.png', hp: 66, spd: 60, dmg: 5, size: 58, gold: 5, atkCd: 0.9 },
    golem: { id: 'golem', img: 'assets/monsters/golem.png', hp: 420, spd: 32, dmg: 14, size: 122, gold: 60, atkCd: 1.4, boss: true },
    lich: { id: 'lich', img: 'assets/monsters/lich.png', hp: 420, spd: 34, dmg: 14, size: 126, gold: 60, atkCd: 1.4, boss: true },
    dragon: { id: 'dragon', img: 'assets/monsters/dragon.png', hp: 420, spd: 36, dmg: 15, size: 128, gold: 60, atkCd: 1.4, boss: true }
  };

  // name plates for bosses/mini-boss
  const BOSS_NAMES = {
    golem: { ko: '성벽 골렘', en: 'Wall Golem', ja: '城壁ゴーレム' },
    lich: { ko: '리치 왕', en: 'Lich King', ja: 'リッチキング' },
    dragon: { ko: '서리 드래곤', en: 'Frost Dragon', ja: 'フロストドラゴン' },
    elite: { ko: '오크 대장', en: 'Orc Captain', ja: 'オーク隊長' },
    elite2: { ko: '해골 기사', en: 'Skeleton Knight', ja: '骸骨騎士' },
    elite3: { ko: '서리 망령', en: 'Frost Wraith', ja: '霜の亡霊' }
  };

  const CHAPTERS = [
    {
      id: 'ch1', num: 1, bg: 'assets/bg/ch1.jpg',
      name: { ko: '별빛 숲', en: 'Starlit Forest', ja: '星明かりの森' },
      desc: { ko: '별이 내려앉은 고요한 숲. 첫 번째 마수가 성벽을 노린다.', en: 'A quiet forest where stars come down to rest. The first monsters march on the wall.', ja: '星が降りそそぐ静かな森。最初の魔物が城壁を狙います。' },
      boss: 'golem', elite: 'orc', hpMult: 1.0, dmgMult: 1.0, tint: '#66d9c8'
    },
    {
      id: 'ch2', num: 2, bg: 'assets/bg/ch2.jpg',
      name: { ko: '붉은 협곡', en: 'Crimson Canyon', ja: '紅蓮の渓谷' },
      desc: { ko: '용암이 흐르는 붉은 바위 협곡. 리치 왕의 군단이 다가온다.', en: 'Red rock canyons lit by lava. The Lich King’s legion approaches.', ja: '溶岩が流れる赤い岩の渓谷。リッチキングの軍団が迫ります。' },
      boss: 'lich', elite: 'skeleton', hpMult: 2.3, dmgMult: 1.15, tint: '#ff7a59'
    },
    {
      id: 'ch3', num: 3, bg: 'assets/bg/ch3.jpg',
      name: { ko: '서리 성채', en: 'Frost Citadel', ja: '霜の砦' },
      desc: { ko: '오로라 아래 얼어붙은 성채. 서리 드래곤이 깨어난다.', en: 'A frozen citadel under the aurora. The Frost Dragon awakens.', ja: 'オーロラの下、凍りついた砦。フロストドラゴンが目覚めます。' },
      boss: 'dragon', elite: 'wraith', hpMult: 3.3, dmgMult: 1.3, tint: '#8fd0ff'
    },
    {
      id: 'ch4', num: 4, bg: 'assets/bg/ch4.jpg',
      name: { ko: '천공의 왕좌', en: 'Sky Throne', ja: '天空の玉座' },
      desc: { ko: '구름 위 황금 왕좌. 별빛 용병단 최후의 결전이 기다린다.', en: 'A golden throne above the clouds. The brigade’s final battle awaits.', ja: '雲の上の黄金の玉座。星明かり傭兵団の最後の決戦が待っています。' },
      boss: 'dragon', elite: 'orc', hpMult: 5.0, dmgMult: 1.45, tint: '#ffd88a', comingSoon: true
    }
  ];

  const BLESSINGS = [
    { id: 'atk', icon: '⚔️', w: 10, max: 5, name: { ko: '별빛의 검', en: 'Starlight Blade', ja: '星明かりの剣' }, desc: { ko: '모든 영웅의 공격력 +20%', en: 'All hero damage +20%', ja: '全ヒーローの攻撃力 +20%' } },
    { id: 'atkspeed', icon: '💨', w: 10, max: 4, name: { ko: '질풍의 가호', en: 'Gale Blessing', ja: '疾風の加護' }, desc: { ko: '모든 영웅의 공격속도 +25%', en: 'All hero attack speed +25%', ja: '全ヒーローの攻撃速度 +25%' } },
    { id: 'crit', icon: '🍀', w: 8, max: 4, name: { ko: '행운의 별', en: 'Lucky Star', ja: '幸運の星' }, desc: { ko: '치명타 확률 +15%', en: 'Critical chance +15%', ja: '会心率 +15%' } },
    { id: 'critdmg', icon: '☄️', w: 7, max: 4, name: { ko: '유성의 일격', en: 'Comet Strike', ja: '流星の一撃' }, desc: { ko: '치명타 피해 +50%', en: 'Critical damage +50%', ja: '会心ダメージ +50%' } },
    { id: 'bolt', icon: '⚡', w: 6, max: 3, name: { ko: '연쇄 번개', en: 'Chain Lightning', ja: '連鎖落雷' }, desc: { ko: '모든 공격에 번개 +1 (주변 적에게 튕김)', en: 'Every attack chains lightning to +1 nearby foe', ja: 'すべての攻撃に雷が +1 連鎖' } },
    { id: 'summon', icon: '🎟️', w: 8, max: 4, name: { ko: '용병 길드 할인', en: 'Guild Discount', ja: '傭兵ギルド割引' }, desc: { ko: '소환 비용 -4G', en: 'Summon cost -4G', ja: '召喚コスト -4G' } },
    { id: 'gold', icon: '💰', w: 8, max: 4, name: { ko: '황금 손길', en: 'Golden Touch', ja: '黄金の手' }, desc: { ko: '골드 획득 +30%', en: 'Gold gained +30%', ja: 'ゴールド獲得 +30%' } },
    { id: 'ult', icon: '🌠', w: 7, max: 3, name: { ko: '별의 총애', en: 'Star’s Favor', ja: '星の寵愛' }, desc: { ko: '궁극기 충전 +35%', en: 'Ultimate charge +35%', ja: 'アルティメット充填 +35%' } },
    { id: 'wall', icon: '🏰', w: 8, max: 3, name: { ko: '강철 성벽', en: 'Iron Wall', ja: '鋼の城壁' }, desc: { ko: '성벽 최대 HP +25% · 즉시 25 회복', en: 'Wall max HP +25% · heal 25 now', ja: '城壁の最大HP +25% · 今すぐ25回復' } },
    { id: 'aoe', icon: '✨', w: 7, max: 3, name: { ko: '광휘의 파동', en: 'Radiant Wave', ja: '光輝の波動' }, desc: { ko: '모든 범위 공격 반경 +25%', en: 'All area attack radius +25%', ja: '範囲攻撃の半径 +25%' } },
    { id: 'bossdmg', icon: '🗡️', w: 7, max: 3, name: { ko: '거인 사냥꾼', en: 'Giant Slayer', ja: '巨人の狩人' }, desc: { ko: '보스에게 주는 피해 +40%', en: 'Damage to bosses +40%', ja: 'ボスへのダメージ +40%' } },
    { id: 'luna', icon: '🦁', w: 7, max: 4, name: { ko: '기사의 맹세', en: 'Knight’s Oath', ja: '騎士の誓い' }, desc: { ko: '루나 공격력 +40% · 검기 범위 +15%', en: 'Luna damage +40% · slash range +15%', ja: 'ルナの攻撃力 +40% · 斬撃範囲 +15%' } },
    { id: 'popo', icon: '🏹', w: 7, max: 4, name: { ko: '바람의 화살', en: 'Wind Arrow', ja: '風の矢' }, desc: { ko: '포포 공격력 +35% · 연사 속도 +10%', en: 'Popo damage +35% · fire rate +10%', ja: 'ポポの攻撃力 +35% · 連射速度 +10%' } },
    { id: 'momo', icon: '🔥', w: 7, max: 4, name: { ko: '유성 소환', en: 'Meteor Call', ja: '隕石召喚' }, desc: { ko: '모모 공격력 +35% · 폭발 범위 +20%', en: 'Momo damage +35% · blast radius +20%', ja: 'モモの攻撃力 +35% · 爆発範囲 +20%' } },
    { id: 'seoli', icon: '❄️', w: 7, max: 4, name: { ko: '혹한의 속삭임', en: 'Frost Whisper', ja: '極寒のささやき' }, desc: { ko: '설이 공격력 +35% · 빙결 지속 +30%', en: 'Seoli damage +35% · chill duration +30%', ja: 'ソリの攻撃力 +35% · 氷結時間 +30%' } },
    { id: 'bounty', icon: '🎁', w: 6, max: 99, name: { ko: '즉시 보상', en: 'Instant Reward', ja: '即時報酬' }, desc: { ko: '즉시 골드 +70', en: 'Gain 70 gold now', ja: '今すぐゴールド +70' } },
    { id: 'heal', icon: '💧', w: 6, max: 99, needsDamage: true, name: { ko: '별빛 샘', en: 'Starlight Spring', ja: '星明かりの泉' }, desc: { ko: '성벽 HP +35 즉시 회복', en: 'Restore 35 wall HP now', ja: '城壁HPを今すぐ35回復' } }
  ];

  // star tier config: what decorations unlock at each tier
  const TIER = [
    { star: 1, circle: 0, aura: 0, crown: 0, wings: 0, rays: 0, scale: 0.88 },
    { star: 2, circle: 1, aura: 0, crown: 0, wings: 0, rays: 0, scale: 0.96 },
    { star: 3, circle: 1, aura: 1, crown: 1, wings: 0, rays: 0, scale: 1.02 },
    { star: 4, circle: 1, aura: 1, crown: 1, wings: 1, rays: 0, scale: 1.08 },
    { star: 5, circle: 1, aura: 1, crown: 1, wings: 1, rays: 1, scale: 1.14 }
  ];

  window.SB_DATA = {
    STAR_MULT, HEROES, HERO_ORDER, HEROWEIGHT, MONSTERS, BOSS_NAMES, CHAPTERS, BLESSINGS, TIER,
    SUMMON_BASE: 20, START_GOLD: 40, WAVES_PER_CHAPTER: 10,
    BLESSING_WAVES: [3, 5, 7, 10],
    WALL_BASE: 100
  };
})();
