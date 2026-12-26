/* 별빛 용병단 (STARLIGHT BRIGADE) — static game data: heroes (12), monsters, variants, chapters (10 zones), blessings */
(function () {
  'use strict';

  const STAR_MULT = [1, 2.1, 4.4, 9.2, 19.0]; // dmg multiplier for ★1..★5

  /* ------------------------------------------------------------------ */
  /* heroes — 기본 4종 + 단계 해금 8종 (총 12종)                          */
  /* unlock: 이 STAGE 를 클리어하면 소환 풀·도감에 합류                     */
  /* ------------------------------------------------------------------ */
  const HEROES = {
    luna: {
      id: 'luna', tier: 'R', mult: 1.00, spd: 1.00, img: 'assets/heroes/luna.png', color: '#ffd166', glow: '255,209,102', circle: 'gold', unlock: 0,
      name: { ko: '루나', en: 'Luna', ja: 'ルナ' },
      title: { ko: '별빛 기사', en: 'Star Knight', ja: '星明かりの騎士' },
      role: { ko: '금빛 회전 검기 · 광역 베기', en: 'Golden spin slash · wide arc', ja: '黄金の回転斬り・広範囲' },
      skill: { ko: '별빛 회전검', en: 'Starlight Spin Slash', ja: '星明かりの回転斬り' },
      skillDesc: {
        ko: '작은 성검을 휘둘러 금빛 초승달 검기 4갈래를 회전시키며 주변 적들을 베어냅니다.',
        en: 'Swings her little starblade, spinning four golden crescent arcs through nearby foes.',
        ja: '小さな聖剣を振り回し、黄金の三日月斬撃4筋を回転させて周りの敵を斬ります。'
      },
      perk: {
        ko: '★3 검기 범위 +20% · ★5 검기 범위 +50%',
        en: '★3 slash range +20% · ★5 slash range +50%',
        ja: '★3 斬撃範囲 +20% · ★5 斬撃範囲 +50%'
      },
      stats: { dmg: 24, cd: 0.85, splash: 48, kind: 'slash' }
    },
    popo: {
      id: 'popo', tier: 'R', mult: 1.00, spd: 1.00, img: 'assets/heroes/popo.png', color: '#8be36b', glow: '139,227,107', circle: 'gold', unlock: 0,
      name: { ko: '포포', en: 'Popo', ja: 'ポポ' },
      title: { ko: '숲속 궁수', en: 'Forest Archer', ja: '森の弓使い' },
      role: { ko: '에메랄드 빛깃 화살 · 연사', en: 'Emerald light arrows · rapid fire', ja: 'エメラルドの光の矢・連射' },
      skill: { ko: '연사 화살비', en: 'Rapid Arrow Rain', ja: '連射の矢の雨' },
      skillDesc: {
        ko: '나무 활시위를 당겨 에메랄드 빛깃 화살을 연달아 쏩니다. 별이 오를수록 화살이 늘어나요.',
        en: 'Draws her wooden bow and looses emerald-feathered light arrows. Higher stars add more arrows.',
        ja: '木の弓を引き絞り、エメラルドの光の矢を次々と放ちます。星が上がるほど矢が増えます。'
      },
      perk: {
        ko: '★3 2발 동시 사격 · ★5 3발 동시 사격',
        en: '★3 fires 2 arrows at once · ★5 fires 3 at once',
        ja: '★3 2本同時射撃 · ★5 3本同時射撃'
      },
      stats: { dmg: 9, cd: 0.32, splash: 0, kind: 'arrow' }
    },
    momo: {
      id: 'momo', tier: 'R', mult: 1.00, spd: 1.00, img: 'assets/heroes/momo.png', color: '#c08bff', glow: '192,139,255', circle: 'gold', unlock: 0,
      name: { ko: '모모', en: 'Momo', ja: 'モモ' },
      title: { ko: '별빛 마법사', en: 'Star Mage', ja: '星明かりの魔法使い' },
      role: { ko: '은하수 별똥별 · 별 마법진 폭발', en: 'Galaxy meteor · star sigil blast', ja: '天の川の流れ星・星の魔法陣爆発' },
      skill: { ko: '별똥별 낙하', en: 'Falling Star Meteor', ja: '流れ星の隕石' },
      skillDesc: {
        ko: '별 지팡이를 치켜들어 은하수 꼬리를 단 별똥별을 떨어뜨리고, 착탄 지점에 별 마법진을 피웁니다.',
        en: 'Raises her star wand to call a galaxy-tailed meteor that blooms into a star sigil on impact.',
        ja: '星の杖を掲げ、天の川の尾を引く流れ星を落として星の魔法陣を咲かせます。'
      },
      perk: {
        ko: '★3 폭발 범위 +15% · ★5 폭발 범위 +35%',
        en: '★3 blast radius +15% · ★5 blast radius +35%',
        ja: '★3 爆発範囲 +15% · ★5 爆発範囲 +35%'
      },
      stats: { dmg: 42, cd: 1.65, splash: 78, kind: 'meteor' }
    },
    seoli: {
      id: 'seoli', tier: 'R', mult: 1.00, spd: 1.00, img: 'assets/heroes/seoli.png', color: '#8fe6ff', glow: '143,230,255', circle: 'cyan', unlock: 0,
      name: { ko: '설이', en: 'Seoli', ja: 'ソリ' },
      title: { ko: '얼음 정령사', en: 'Ice Spirit Mage', ja: '氷の精霊使い' },
      role: { ko: '눈꽃 결정 투사체 · 서리 장판', en: 'Snowflake crystals · frost field', ja: '雪の結晶・霜のフィールド' },
      skill: { ko: '서리 송곳', en: 'Frost Spikes', ja: '霜の氷柱' },
      skillDesc: {
        ko: '얼음 수정을 돌리며 눈꽃 결정을 쏘아 보내고, 적을 꿰뚫어 서리 장판으로 느려지게 합니다.',
        en: 'Spins her ice crystal to launch snowflake crystals that pierce foes and leave a chilling frost field.',
        ja: '氷の結晶を回して雪の結晶を放ち、敵を貫いて霜のフィールドで遅くします。'
      },
      perk: {
        ko: '★3 빙결 강화 · ★5 3연타 + 짧은 동결',
        en: '★3 stronger chill · ★5 triple spike + brief freeze',
        ja: '★3 氷結強化 · ★5 3連棘 + 短い凍結'
      },
      stats: { dmg: 14, cd: 0.95, splash: 28, slow: 0.5, slowDur: 2.0, kind: 'ice' }
    },
    tori: {
      id: 'tori', tier: 'SR', mult: 1.28, spd: 1.06, img: 'assets/heroes/tori.png', color: '#ff8a3d', glow: '255,138,61', circle: 'gold', unlock: 5,
      name: { ko: '토리', en: 'Tori', ja: 'トリー' },
      title: { ko: '불꽃 망치병', en: 'Flame Hammer Guard', ja: '炎の鎚戦士' },
      role: { ko: '불꽃 혜성 강타 · 용암 균열 폭발', en: 'Flame comet slam · magma quake', ja: '炎の彗星撃・溶岩の地割れ' },
      skill: { ko: '용암 균열 대지강타', en: 'Magma Quake', ja: '溶岩の地割れ' },
      skillDesc: {
        ko: '대형 불꽃 워해머를 내려찍어 불꽃 혜성을 날리고, 착탄 지점에 용암 균열과 연꽃 모양 화염 고리를 터뜨립니다.',
        en: 'Slams his giant flame warhammer to send a blazing comet crashing down, splitting the ground into lava cracks and a lotus-shaped fire ring.',
        ja: '巨大な炎の戦槌を振り下ろし、炎の彗星を落として溶岩の亀裂と蓮形の炎の輪を爆発させます。'
      },
      perk: {
        ko: '★3 균열 범위 +20% · ★5 화염 고리 2중 폭발',
        en: '★3 quake radius +20% · ★5 double fire rings',
        ja: '★3 亀裂範囲 +20% · ★5 炎の輪 2重爆発'
      },
      stats: { dmg: 38, cd: 1.42, splash: 80, kind: 'quake' }
    },
    ppiyo: {
      id: 'ppiyo', tier: 'SR', mult: 1.32, spd: 1.08, img: 'assets/heroes/ppiyo.png', color: '#ffe14d', glow: '255,225,77', circle: 'gold', unlock: 10,
      name: { ko: '삐요', en: 'Ppiyo', ja: 'ピヨ' },
      title: { ko: '번개 창술사', en: 'Thunder Lancer', ja: '雷の槍使い' },
      role: { ko: '하늘빛 뇌창 관통 · 지그재그 낙뢰', en: 'Sky-lightning pierce · zigzag bolts', ja: '雷槍の貫通・ジグザグ落雷' },
      skill: { ko: '천둥 관통 창', en: 'Thunder Pierce', ja: '雷鳴の貫通槍' },
      skillDesc: {
        ko: '황금 뇌창을 던져 투명 하늘빛 창날로 적을 꿰뚫고, 지그재그 번개 실선이 주변 적들을 연쇄 강타합니다.',
        en: 'Hurls a golden thunder spear that pierces foes with a sky-blue light blade, then zigzag lightning lashes nearby enemies.',
        ja: '黄金の雷槍を投げて透き通る空色の刃で敵を貫き、ジグザグの電撃が周囲の敵を連鎖で打ちます。'
      },
      perk: {
        ko: '★3 관통 창 2연발 · ★5 낙뢰 연쇄 +2',
        en: '★3 twin piercing spears · ★5 chain lightning +2',
        ja: '★3 貫通槍2連射 · ★5 連鎖落雷 +2'
      },
      stats: { dmg: 28, cd: 0.95, splash: 0, kind: 'thunder' }
    },
    nabi: {
      id: 'nabi', tier: 'SR', mult: 1.36, spd: 1.09, img: 'assets/heroes/nabi.png', color: '#b58cff', glow: '181,140,255', circle: 'cyan', unlock: 20,
      name: { ko: '나비', en: 'Nabi', ja: 'ナビ' },
      title: { ko: '달빛 암살자', en: 'Moonlit Assassin', ja: '月光の暗殺者' },
      role: { ko: '은보라 초승달 수리검 · 달빛 쌍참', en: 'Silver-violet crescent daggers · moonlit twin slash', ja: '銀紫の三日月手裏剣・月光双斬' },
      skill: { ko: '초승달 쌍참', en: 'Crescent Twin Slash', ja: '三日月双斬' },
      skillDesc: {
        ko: '쌍단검을 교차시켜 은보라 초승달 수리검을 던지고, 달빛 잔상 리본이 남은 자리에 X자 쌍참격을 새깁니다.',
        en: 'Crosses her twin daggers to fling silver-violet crescent blades, leaving a ribboned moonlight afterimage and an X-shaped slash.',
        ja: '双短剣を交差させて銀紫の三日月刃を放ち、月光の残像リボンとX字の双斬撃を刻みます。'
      },
      perk: {
        ko: '★3 쌍참 2회 연속 · ★5 초승달 3발',
        en: '★3 double twin slash · ★5 three crescents',
        ja: '★3 双斬2連続 · ★5 三日月3発'
      },
      stats: { dmg: 25, cd: 0.62, splash: 46, kind: 'crescent' }
    },
    kongi: {
      id: 'kongi', tier: 'SR', mult: 1.42, spd: 1.10, img: 'assets/heroes/kongi.png', color: '#8be36b', glow: '139,227,107', circle: 'gold', unlock: 30,
      name: { ko: '콩이', en: 'Kongi', ja: 'コンイ' },
      title: { ko: '숲속 연금술사', en: 'Forest Alchemist', ja: '森の錬金術師' },
      role: { ko: '민트 포션병 투척 · 독안개 꽃 폭발', en: 'Mint flask throw · venom mist bloom', ja: 'ミントのフラスコ・毒霧の花爆発' },
      skill: { ko: '독안개 플라스크', en: 'Venom Flask', ja: '毒霧のフラスコ' },
      skillDesc: {
        ko: '반짝이는 민트빛 포션병을 던져 무지개 거품 꼬리를 남기고, 착탄 지점에 보글보글 독안개 꽃이 피어나 적을 녹입니다.',
        en: 'Tosses glittering mint potion flasks with rainbow bubble trails; on impact they bloom into bubbling venom-mist flowers that melt foes over time.',
        ja: 'きらめくミント色のポーション瓶を投げ、虹色の泡の尾を引いて毒霧の花を咲かせ、敵を溶かします。'
      },
      perk: {
        ko: '★3 독안개 지속 +1초 · ★5 꽃 폭발 2회',
        en: '★3 venom mist +1s · ★5 double bloom',
        ja: '★3 毒霧持続 +1秒 · ★5 花爆発2回'
      },
      stats: { dmg: 16, cd: 1.2, splash: 64, kind: 'potion' }
    },
    gomdol: {
      id: 'gomdol', tier: 'SSR', mult: 1.60, spd: 1.12, img: 'assets/heroes/gomdol.png', color: '#ffc76b', glow: '255,199,107', circle: 'gold', unlock: 40,
      name: { ko: '곰돌', en: 'Gomdol', ja: 'コムドル' },
      title: { ko: '대방패 수호자', en: 'Great Shield Guardian', ja: '大盾の守護者' },
      role: { ko: '황금 방패 문양 파동 · 광역 넉백', en: 'Golden shield crest wave · wide knockback', ja: '黄金盾の紋章波・広範囲ノックバック' },
      skill: { ko: '황금 방패 충격파', en: 'Golden Shield Shockwave', ja: '黄金盾の衝撃波' },
      skillDesc: {
        ko: '황금 대방패를 내밀어 성문 문양 파동을 내보내 적들을 넓게 밀쳐내고, 빛방울 잔상이 성벽을 살짝 감쌉니다.',
        en: 'Thrusts his golden great shield to release a crest-wave shockwave that knocks foes far back; warm light droplets leave the wall shielded.',
        ja: '黄金の大盾を突き出し紋章の波動で敵を大きく押し返し、光の雫が城壁をそっと守ります。'
      },
      perk: {
        ko: '★3 충격파 넉백 +20% · ★5 성벽 보호막 +8',
        en: '★3 knockback +20% · ★5 wall shield +8',
        ja: '★3 ノックバック +20% · ★5 城壁シールド +8'
      },
      stats: { dmg: 22, cd: 1.75, splash: 96, kind: 'shield' }
    },
    mello: {
      id: 'mello', tier: 'SSR', mult: 1.68, spd: 1.14, img: 'assets/heroes/mello.png', color: '#ff9ed8', glow: '255,158,216', circle: 'cyan', unlock: 50,
      name: { ko: '멜로', en: 'Mello', ja: 'メロ' },
      title: { ko: '음유시인', en: 'Starlight Bard', ja: '星明かりの吟遊詩人' },
      role: { ko: '무지개 음표 파동 · 아군 공속 버프', en: 'Rainbow note wave · ally haste aura', ja: '虹の音符波・味方攻速バフ' },
      skill: { ko: '무지개 음표 물결', en: 'Rainbow Note Wave', ja: '虹の音符ウェーブ' },
      skillDesc: {
        ko: '별빛 하프를 뜯어 파스텔 무지개 음표(♪♫)와 하트 파동을 날리고, 잠시 모든 영웅의 공격속도를 높입니다.',
        en: 'Plucks her starlight harp to send pastel rainbow notes (♪♫) and heart ribbons flying, briefly hastening every hero’s attack speed.',
        ja: '星明かりのハープを奏でて虹色の音符(♪♫)とハートの波を飛ばし、しばらく全ヒーローの攻撃速度を上げます。'
      },
      perk: {
        ko: '★3 공속 버프 +10%·지속 +1초 · ★5 버프 강화',
        en: '★3 haste +10% & +1s · ★5 stronger buff',
        ja: '★3 攻速バフ +10%・+1秒 · ★5 バフ強化'
      },
      stats: { dmg: 13, cd: 1.25, splash: 76, kind: 'harp' }
    },
    tsubaki: {
      id: 'tsubaki', tier: 'SSR', mult: 1.78, spd: 1.15, img: 'assets/heroes/tsubaki.png', color: '#ff8fb8', glow: '255,143,184', circle: 'cyan', unlock: 60,
      name: { ko: '츠바키', en: 'Tsubaki', ja: 'ツバキ' },
      title: { ko: '벚꽃 사무라이', en: 'Sakura Samurai', ja: '桜の侍' },
      role: { ko: '분홍 일섬 섬광 · 벚꽃잎 난무', en: 'Pink flash slash · sakura petal storm', ja: '桃色一閃・桜吹雪' },
      skill: { ko: '벚꽃 일섬', en: 'Sakura Flash Slash', ja: '桜一閃' },
      skillDesc: {
        ko: '벚꽃 카타나로 가로 일섬을 그어 선명한 핑크빛 섬광을 날리고, 흩날리는 벚꽃잎이 적들을 휩쓸며 베어냅니다.',
        en: 'Draws her sakura katana in a horizontal flash of pink light, then swirling cherry blossom petals slice through the area.',
        ja: '桜の刀で横一文字に斬り、鮮やかな桃色の閃光と舞い散る桜の花びらが敵を切り裂きます。'
      },
      perk: {
        ko: '★3 베기 범위 +20% · ★5 벚꽃잎 폭풍 2중',
        en: '★3 slash range +20% · ★5 double petal storm',
        ja: '★3 斬撃範囲 +20% · ★5 花びら嵐 2重'
      },
      stats: { dmg: 33, cd: 0.98, splash: 90, kind: 'sakura' }
    },
    koko: {
      id: 'koko', tier: 'SSR', mult: 1.90, spd: 1.18, img: 'assets/heroes/koko.png', color: '#66e0e6', glow: '102,224,230', circle: 'cyan', unlock: 70,
      name: { ko: '코코', en: 'Koko', ja: 'ココ' },
      title: { ko: '기계 포수', en: 'Clockwork Gunner', ja: '機械砲手' },
      role: { ko: '별빛 미사일 3연발 · 시안 에너지 빔', en: 'Triple star missiles · cyan energy beam', ja: '星明かりミサイル3連射・シアンビーム' },
      skill: { ko: '별빛 미사일 3연발', en: 'Triple Star Missiles', ja: '星明かりミサイル3連発' },
      skillDesc: {
        ko: '미니 캐논포로 둥근 별빛 미사일을 3연발 발사하고, 가끔 시안색 에너지 빔으로 길을 뚫습니다.',
        en: 'Fires three round star missiles from her mini cannon, and every few shots blasts a cyan energy beam down the lane.',
        ja: 'ミニキャノンで丸い星明かりミサイルを3連射し、時々シアンのエネルギービームで道を貫きます。'
      },
      perk: {
        ko: '★3 미사일 4연발 · ★5 에너지 빔 매 발사',
        en: '★3 four missiles · ★5 beam every volley',
        ja: '★3 ミサイル4連発 · ★5 毎回ビーム発射'
      },
      stats: { dmg: 19, cd: 1.5, splash: 40, kind: 'cannon' }
    }
  };
  const HERO_ORDER = ['luna', 'popo', 'momo', 'seoli', 'tori', 'ppiyo', 'nabi', 'kongi', 'gomdol', 'mello', 'tsubaki', 'koko'];
  const HEROWEIGHT = { luna: 1, popo: 1, momo: 1, seoli: 1, tori: 1, ppiyo: 1, nabi: 1, kongi: 1, gomdol: 1, mello: 1, tsubaki: 1, koko: 1 };

  /* ------------------------------------------------------------------ */
  /* v3.7 — 영웅 티어(등급) · 기본 능력치 차등                             */
  /*  R(기본 4종) ×1.00 · SR(중반 해금 4종) ×1.28~1.42 · SSR(후반 해금 4종) ×1.60~1.90 */
  /*  mult = 공격력·스킬 계수 배율, spd = 공격속도 배율                       */
  /* ------------------------------------------------------------------ */
  const TIERS = {
    R: { key: 'R', name: { ko: '스타터', en: 'Starter', ja: 'スターター' }, order: 1 },
    SR: { key: 'SR', name: { ko: '정예', en: 'Elite', ja: 'エリート' }, order: 2 },
    SSR: { key: 'SSR', name: { ko: '전설', en: 'Legend', ja: '伝説' }, order: 3 }
  };
  // ★1 기준 표시용 공격력(티어 배율 반영)
  function heroAtk(type, star) {
    const h = HEROES[type]; if (!h) return 0;
    const sm = STAR_MULT[Math.max(1, Math.min(5, (star | 0) || 1)) - 1] || 1;
    return Math.round(h.stats.dmg * h.mult * sm * 10) / 10;
  }
  // ★1 기준 전투력(CP) — 기본 화력(초당 피해×범위 가중)에 티어 배율을 곱한 종합 점수
  function heroCp(type) {
    const h = HEROES[type]; if (!h) return 0;
    const st = h.stats;
    const dps = st.dmg * (1 + (st.splash || 0) / 120) / st.cd;
    return Math.round((800 + dps * 4) * h.mult);
  }
  const BASE_HEROES = ['luna', 'popo', 'momo', 'seoli'];
  const UNLOCK_STAGES = [5, 10, 20, 30, 40, 50, 60, 70]; // tori, ppiyo, nabi, kongi, gomdol, mello, tsubaki, koko
  const UNLOCK_BY_STAGE = {}; UNLOCK_STAGES.forEach((s, i) => { UNLOCK_BY_STAGE[s] = HERO_ORDER[4 + i]; });

  // monsters: hp base at stage 1; spd px/s; dmg = wall damage per hit; size = draw height px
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

  /* 색상 변이 엘리트 + 특수 특성 — 챕터가 올라갈수록 새로 등장 */
  // hp/spd/dmg/gold = 배율, dmgTaken = 받는 피해 배율(방패형), explode = 성벽 도달 시 폭발 배율(폭탄형)
  const VARIANTS = {
    golden: { id: 'golden', tint: '#ffd166', ring: '#ffe066', hp: 1.5, spd: 1.0, dmg: 1.0, gold: 3.2, from: 2, w: 0.07, badge: '✦' },
    sprint: { id: 'sprint', tint: '#fff08a', ring: '#ffe14d', hp: 0.8, spd: 1.75, dmg: 1.0, gold: 1.5, from: 3, w: 0.08, badge: '»' },
    frost: { id: 'frost', tint: '#8fe6ff', ring: '#7fdcff', hp: 2.0, spd: 0.85, dmg: 1.0, gold: 1.7, from: 4, w: 0.08, badge: '❄' },
    shield: { id: 'shield', tint: '#b8c4ff', ring: '#9fb0ff', hp: 1.5, spd: 0.9, dmg: 1.0, gold: 1.9, dmgTaken: 0.6, from: 4, w: 0.07, badge: '🛡' },
    dark: { id: 'dark', tint: '#7d54d8', ring: '#8a5cff', hp: 1.3, spd: 1.2, dmg: 1.3, gold: 1.7, from: 5, w: 0.08, badge: '☠' },
    bomb: { id: 'bomb', tint: '#ff8a5c', ring: '#ff5a3c', hp: 1.1, spd: 1.15, dmg: 1.0, gold: 1.8, explode: 3.0, from: 6, w: 0.06, badge: '💥' },
    flame: { id: 'flame', tint: '#ff6a4a', ring: '#ff4d3a', hp: 1.2, spd: 1.05, dmg: 1.8, gold: 1.8, from: 7, w: 0.08, badge: '🔥' },
    split: { id: 'split', tint: '#9cff6b', ring: '#7dff4d', hp: 1.25, spd: 1.0, dmg: 1.0, gold: 1.4, split: 2, from: 8, w: 0.07, badge: '✚' }
  };
  const VARIANT_ORDER = ['golden', 'sprint', 'frost', 'shield', 'dark', 'bomb', 'flame', 'split'];

  const BOSS_NAMES = {
    golem: { ko: '성벽 골렘', en: 'Wall Golem', ja: '城壁ゴーレム' },
    lich: { ko: '리치 왕', en: 'Lich King', ja: 'リッチキング' },
    dragon: { ko: '서리 드래곤', en: 'Frost Dragon', ja: 'フロストドラゴン' },
    elite: { ko: '오크 대장', en: 'Orc Captain', ja: 'オーク隊長' },
    elite2: { ko: '해골 기사', en: 'Skeleton Knight', ja: '骸骨騎士' },
    elite3: { ko: '서리 망령', en: 'Frost Wraith', ja: '霜の亡霊' }
  };

  /* ------------------------------------------------------------------ */
  /* 10개 구역(챕터) × 10 웨이브 = STAGE 1 ~ 100                          */
  /* weather/glow 으로 구역마다 다른 분위기 연출                           */
  /* ------------------------------------------------------------------ */
  const CHAPTERS = [
    {
      id: 'ch1', num: 1, bg: 'assets/bg/ch1.jpg', tint: '#66d9c8',
      name: { ko: '별빛 숲', en: 'Starlit Forest', ja: '星明かりの森' },
      desc: { ko: '별이 내려앉은 고요한 숲. 첫 번째 마수가 성벽을 노린다.', en: 'A quiet forest where stars come to rest. The first monsters march on the wall.', ja: '星が降りそそぐ静かな森。最初の魔物が城壁を狙います。' },
      boss: 'golem', elite: 'orc', weather: 'stars', grade: 'rgba(90,220,200,.10)',
      hpMult: 3.2, dmgMult: 1.0, spdMult: 1.0, goldMult: 0.85
    },
    {
      id: 'ch2', num: 2, bg: 'assets/bg/ch2.jpg', tint: '#ff7a59',
      name: { ko: '붉은 협곡', en: 'Crimson Canyon', ja: '紅蓮の渓谷' },
      desc: { ko: '용암이 흐르는 붉은 바위 협곡. 질주하는 고블린 무리가 다가온다.', en: 'Red rock canyons lit by lava. Sprinting goblin packs approach.', ja: '溶岩が流れる赤い岩の渓谷。疾走するゴブリンが迫ります。' },
      boss: 'lich', elite: 'skeleton', weather: 'embers', grade: 'rgba(255,110,70,.12)',
      hpMult: 14, dmgMult: 1.12, spdMult: 1.03, goldMult: 1.1
    },
    {
      id: 'ch3', num: 3, bg: 'assets/bg/ch3.jpg', tint: '#8fd0ff',
      name: { ko: '서리 성채', en: 'Frost Citadel', ja: '霜の砦' },
      desc: { ko: '오로라 아래 얼어붙은 성채. 빙결 갑옷의 적들이 얼어붙은 성벽을 두드린다.', en: 'A frozen citadel under the aurora. Frost-armored foes hammer the icy wall.', ja: 'オーロラの下、凍りついた砦。氷結の鎧の敵が城壁を叩きます。' },
      boss: 'dragon', elite: 'wraith', weather: 'snow', grade: 'rgba(140,210,255,.13)',
      hpMult: 40, dmgMult: 1.24, spdMult: 1.05, goldMult: 1.45
    },
    {
      id: 'ch4', num: 4, bg: 'assets/bg/ch4.jpg', tint: '#ffd88a',
      name: { ko: '천공의 왕좌', en: 'Sky Throne', ja: '天空の玉座' },
      desc: { ko: '구름 위 황금 왕좌. 방패를 두른 황금 기사들이 길을 막는다.', en: 'A golden throne above the clouds. Golden shield-bearers block the way.', ja: '雲の上の黄金の玉座。盾を構えた黄金の騎士が道を塞ぎます。' },
      boss: 'golem', elite: 'orc', weather: 'motes', grade: 'rgba(255,215,140,.12)',
      hpMult: 72, dmgMult: 1.36, spdMult: 1.08, goldMult: 1.9
    },
    {
      id: 'ch5', num: 5, bg: 'assets/bg/ch5.jpg', tint: '#ffcf66',
      name: { ko: '황금 신전', en: 'Golden Temple', ja: '黄金の神殿' },
      desc: { ko: '빛나는 황금 신전 회랑. 암흑에 물든 사제들이 그림자를 끌고 온다.', en: 'A radiant golden temple hall. Shadow-tainted acolytes drag their darkness in.', ja: '輝く黄金の神殿回廊。闇に染まった司祭が影を引き連れます。' },
      boss: 'lich', elite: 'skeleton', weather: 'motes', grade: 'rgba(255,190,90,.12)',
      hpMult: 110, dmgMult: 1.5, spdMult: 1.11, goldMult: 2.5
    },
    {
      id: 'ch6', num: 6, bg: 'assets/bg/ch6.jpg', tint: '#ff9ec4',
      name: { ko: '벚꽃 성역', en: 'Sakura Sanctum', ja: '桜の聖域' },
      desc: { ko: '달빛 아래 흩날리는 벚꽃 성역. 폭탄을 품은 요괴들이 꽃잎 속을 누빈다.', en: 'A moonlit sanctuary of falling petals. Bomb-carrying yokai dart through the blossoms.', ja: '月光の下、花びら舞う聖域。爆弾を抱えた妖が駆け抜けます。' },
      boss: 'dragon', elite: 'wraith', weather: 'petals', grade: 'rgba(255,150,200,.13)',
      hpMult: 150, dmgMult: 1.66, spdMult: 1.14, goldMult: 3.2
    },
    {
      id: 'ch7', num: 7, bg: 'assets/bg/ch7.jpg', tint: '#ff6a3c',
      name: { ko: '용암 심연', en: 'Magma Abyss', ja: '溶岩の深淵' },
      desc: { ko: '끓어오르는 용암 심연. 불길에 휩싸인 화염 악마들이 몰려온다.', en: 'A seething magma abyss. Flame-cloaked demons surge forward.', ja: '煮えたぎる溶岩の深淵。炎をまといし悪魔が押し寄せます。' },
      boss: 'golem', elite: 'orc', weather: 'embers', grade: 'rgba(255,90,40,.15)',
      hpMult: 195, dmgMult: 1.84, spdMult: 1.17, goldMult: 4.1
    },
    {
      id: 'ch8', num: 8, bg: 'assets/bg/ch8.jpg', tint: '#a78bff',
      name: { ko: '달빛 폐허', en: 'Moonlit Ruins', ja: '月光の廃墟' },
      desc: { ko: '커다란 달 아래 무너진 별의 기둥들. 둘로 갈라지는 망령들이 스며 나온다.', en: 'Broken star pillars under a giant moon. Splitting wraiths seep out of the ruins.', ja: '巨大な月の下、崩れた星の柱。二つに分かれる亡霊が滲み出します。' },
      boss: 'lich', elite: 'skeleton', weather: 'motes', grade: 'rgba(150,120,255,.15)',
      hpMult: 245, dmgMult: 2.02, spdMult: 1.2, goldMult: 5.2
    },
    {
      id: 'ch9', num: 9, bg: 'assets/bg/ch9.jpg', tint: '#5fd0ff',
      name: { ko: '별바다 회랑', en: 'Starfall Corridor', ja: '星海の回廊' },
      desc: { ko: '은하가 출렁이는 수정 회랑. 모든 변이 엘리트가 뒤섞여 쏟아진다.', en: 'A crystal corridor over a sea of stars. Every elite variant floods in at once.', ja: '銀河が揺れる水晶の回廊。あらゆる変異エリートが入り乱れます。' },
      boss: 'dragon', elite: 'wraith', weather: 'stars', grade: 'rgba(90,190,255,.14)',
      hpMult: 300, dmgMult: 2.2, spdMult: 1.23, goldMult: 6.5
    },
    {
      id: 'ch10', num: 10, bg: 'assets/bg/ch10.jpg', tint: '#ffe066',
      name: { ko: '운명의 성좌', en: 'Throne of Fate', ja: '運命の星座' },
      desc: { ko: '은하 끝 황금 성좌 궁전. 운명을 지키는 최후의 별빛 군주가 기다린다.', en: 'A golden constellation palace at the galaxy’s edge. The final Starlight Sovereign awaits.', ja: '銀河の果て、黄金の星座宮殿。最後の星明かり君主が待ち受けます。' },
      boss: 'dragon', elite: 'orc', weather: 'stars', grade: 'rgba(255,220,110,.13)',
      hpMult: 360, dmgMult: 2.4, spdMult: 1.26, goldMult: 8.0
    }
  ];

  const STAGE_MAX = 100;
  const WAVES_PER_CHAPTER = 10;

  /* 스테이지 → 구역/웨이브/스케일 */
  function stageInfo(stage) {
    const s = Math.max(1, Math.min(STAGE_MAX, stage | 0));
    const c = Math.floor((s - 1) / 10);
    const w = ((s - 1) % 10) + 1;
    const ch = CHAPTERS[c];
    const wf = Math.pow(1.055, w - 1);
    return {
      stage: s, c, w, ch,
      hpMult: ch.hpMult * wf,
      dmgMult: ch.dmgMult * Math.pow(1.02, w - 1),
      spdMult: ch.spdMult * Math.pow(1.008, w - 1),
      goldMult: ch.goldMult * Math.pow(1.05, w - 1),
      isBoss: w === 10, isMini: w === 5
    };
  }

  // 한 스테이지에 나오는 적 수 (일반 14~22, 후반 25~40, 보스전은 호위병 + 보스)
  function stageCount(stage) {
    const { c, w } = stageInfo(stage);
    if (w === 10) return Math.min(18, 6 + c);           // 호위병 수(보스 별도)
    return Math.min(40, 13 + Math.floor(w * 0.9) + Math.floor(c * 2.2));
  }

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
    { id: 'stun', icon: '🔮', w: 6, max: 3, name: { ko: '별빛 속박', en: 'Starlight Bind', ja: '星明かりの束縛' }, desc: { ko: '공격 명중 시 12% 확률로 0.7초 기절', en: 'Hits have a 12% chance to stun for 0.7s', ja: '攻撃命中時 12%で0.7秒スタン' } },
    { id: 'knock', icon: '💫', w: 6, max: 3, name: { ko: '밀쳐내는 별', en: 'Repelling Star', ja: '押し返す星' }, desc: { ko: '모든 공격이 적을 뒤로 10px 밀쳐냄', en: 'All attacks push foes back 10px', ja: 'すべての攻撃が敵を10px押し返す' } },
    { id: 'luna', icon: '🦁', w: 6, max: 4, name: { ko: '기사의 맹세', en: 'Knight’s Oath', ja: '騎士の誓い' }, desc: { ko: '루나 공격력 +40% · 검기 범위 +15%', en: 'Luna damage +40% · slash range +15%', ja: 'ルナの攻撃力 +40% · 斬撃範囲 +15%' } },
    { id: 'popo', icon: '🏹', w: 6, max: 4, name: { ko: '바람의 화살', en: 'Wind Arrow', ja: '風の矢' }, desc: { ko: '포포 공격력 +35% · 연사 속도 +10%', en: 'Popo damage +35% · fire rate +10%', ja: 'ポポの攻撃力 +35% · 連射速度 +10%' } },
    { id: 'momo', icon: '🔥', w: 6, max: 4, name: { ko: '유성 소환', en: 'Meteor Call', ja: '隕石召喚' }, desc: { ko: '모모 공격력 +35% · 폭발 범위 +20%', en: 'Momo damage +35% · blast radius +20%', ja: 'モモの攻撃力 +35% · 爆発範囲 +20%' } },
    { id: 'seoli', icon: '❄️', w: 6, max: 4, name: { ko: '혹한의 속삭임', en: 'Frost Whisper', ja: '極寒のささやき' }, desc: { ko: '설이 공격력 +35% · 빙결 지속 +30%', en: 'Seoli damage +35% · chill duration +30%', ja: 'ソリの攻撃力 +35% · 氷結時間 +30%' } },
    { id: 'bounty', icon: '🎁', w: 5, max: 99, name: { ko: '즉시 보상', en: 'Instant Reward', ja: '即時報酬' }, desc: { ko: '즉시 골드 +90', en: 'Gain 90 gold now', ja: '今すぐゴールド +90' } },
    { id: 'heal', icon: '💧', w: 6, max: 99, needsDamage: true, name: { ko: '별빛 샘', en: 'Starlight Spring', ja: '星明かりの泉' }, desc: { ko: '성벽 HP +35 즉시 회복', en: 'Restore 35 wall HP now', ja: '城壁HPを今すぐ35回復' } }
  ];

  // 별빛 보석·칭호 보상 (80/90/100 스테이지)
  const LEGEND_STAGES = {
    80: { gems: 30, title: { ko: '별빛 수호자', en: 'Starlight Guardian', ja: '星明かりの守護者' } },
    90: { gems: 45, title: { ko: '은하의 지휘관', en: 'Galaxy Commander', ja: '銀河の指揮官' } },
    100: { gems: 100, title: { ko: '전설의 용병단장', en: 'Legendary Brigadier', ja: '伝説の傭兵団長' } }
  };

  const TIER = [
    { star: 1, circle: 0, aura: 0, crown: 0, wings: 0, rays: 0, scale: 0.88 },
    { star: 2, circle: 1, aura: 0, crown: 0, wings: 0, rays: 0, scale: 0.96 },
    { star: 3, circle: 1, aura: 1, crown: 1, wings: 0, rays: 0, scale: 1.02 },
    { star: 4, circle: 1, aura: 1, crown: 1, wings: 1, rays: 0, scale: 1.08 },
    { star: 5, circle: 1, aura: 1, crown: 1, wings: 1, rays: 1, scale: 1.14 }
  ];

  window.SB_DATA = {
    STAR_MULT, HEROES, HERO_ORDER, HEROWEIGHT, BASE_HEROES, UNLOCK_STAGES, UNLOCK_BY_STAGE,
    TIERS, heroAtk, heroCp,
    MONSTERS, VARIANTS, VARIANT_ORDER, BOSS_NAMES, CHAPTERS, BLESSINGS, TIER, LEGEND_STAGES,
    STAGE_MAX, WAVES_PER_CHAPTER, stageInfo, stageCount,
    SUMMON_BASE: 20, START_GOLD: 40, BLESSING_WAVES: [3, 5, 7, 10], WALL_BASE: 100
  };
})();
