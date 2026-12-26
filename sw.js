/* 별빛 용병단 — 서비스 워커: 게임 껍데기·스프라이트·배경·BGM을 캐시해 오프라인에서도 열린다.
   모든 기록은 이 기기의 브라우저(localStorage)에만 저장되고 서버로 보내지 않는다. */
const CACHE = 'starlight-brigade-v5';
const FILES = [
  './',
  './index.html',
  './privacy.html',
  './styles.css',
  './manifest.json',
  './js/data.js',
  './js/i18n.js',
  './js/audio.js',
  './js/projectiles.js',
  './js/net.js',
  './js/mini.js',
  './js/summon.js',
  './js/game.js',
  './assets/bgm-starlight.mp3',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/apple-touch-icon.png',
  './assets/favicon.png',
  './assets/og-starlight.jpg',
  './assets/fonts/jua-subset.woff2',
  './assets/deco/circle-gold.png',
  './assets/deco/circle-cyan.png',
  './assets/deco/deco-wings.png',
  './assets/deco/deco-crown.png',
  './assets/heroes/luna.png',
  './assets/heroes/popo.png',
  './assets/heroes/momo.png',
  './assets/heroes/seoli.png',
  './assets/heroes/s2a.png',
  './assets/heroes/s2b.png',
  './assets/heroes/tori.png',
  './assets/heroes/ppiyo.png',
  './assets/heroes/nabi.png',
  './assets/heroes/kongi.png',
  './assets/heroes/gomdol.png',
  './assets/heroes/mello.png',
  './assets/heroes/tsubaki.png',
  './assets/heroes/koko.png',
  './assets/heroes/luna_atk.png',
  './assets/heroes/popo_atk.png',
  './assets/heroes/momo_atk.png',
  './assets/heroes/seoli_atk.png',
  './assets/heroes/tori_atk.png',
  './assets/heroes/ppiyo_atk.png',
  './assets/heroes/nabi_atk.png',
  './assets/heroes/kongi_atk.png',
  './assets/heroes/gomdol_atk.png',
  './assets/heroes/mello_atk.png',
  './assets/heroes/tsubaki_atk.png',
  './assets/heroes/koko_atk.png',
  './assets/monsters/slime.png',
  './assets/monsters/goblin.png',
  './assets/monsters/skeleton.png',
  './assets/monsters/orc.png',
  './assets/monsters/wraith.png',
  './assets/monsters/golem.png',
  './assets/monsters/lich.png',
  './assets/monsters/dragon.png',
  './assets/bg/ch1.jpg',
  './assets/bg/ch2.jpg',
  './assets/bg/ch3.jpg',
  './assets/bg/ch4.jpg',
  './assets/bg/ch5.jpg',
  './assets/bg/ch6.jpg',
  './assets/bg/ch7.jpg',
  './assets/bg/ch8.jpg',
  './assets/bg/ch9.jpg',
  './assets/bg/ch10.jpg',
  './assets/ui/capsule-machine.png',
  './assets/ui/capsule-dial.png',
  './assets/ui/icon-coin.png',
  './assets/ui/icon-diamond.png',
  './assets/ui/icon-feather.png',
  './assets/ui/icon-frame.png',
  './assets/ui/icon-ore.png',
  './assets/ui/icon-rune.png',
  './assets/ui/icon-shard.png',
  './assets/ui/icon-ticket.png',
  './assets/ui/icon-chest.png',
  './assets/ui/icon-flame.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()).catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 페이지 이동은 네트워크 우선(새 버전 바로 반영) → 실패 시 캐시
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        if (fresh && fresh.ok) (await caches.open(CACHE)).put(req, fresh.clone());
        return fresh;
      } catch (err) {
        return (await caches.match(req)) || (await caches.match('./index.html')) || Response.error();
      }
    })());
    return;
  }

  // 정적 자산: 캐시 우선 + 뒤에서 조용히 갱신
  e.respondWith((async () => {
    const hit = await caches.match(req);
    if (hit) {
      fetch(req).then((r) => { if (r && r.ok) caches.open(CACHE).then((c) => c.put(req, r)); }).catch(() => {});
      return hit;
    }
    try {
      const fresh = await fetch(req);
      if (fresh && fresh.ok) (await caches.open(CACHE)).put(req, fresh.clone());
      return fresh;
    } catch (err) {
      return Response.error();
    }
  })());
});
