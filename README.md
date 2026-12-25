# ⚔️ 별빛 용병단 — STARLIGHT BRIGADE

다온소프트(DAONSOFT) 7호 공식 게임 — **귀여운 SD 판타지 영웅 4종을 합체해 별빛 성벽을 지키는 머지 + 로그라이크 타워 디펜스**.
정적 사이트(서버 0 · 외부 API 0) · 100% 무료 · 광고 0 · 가입 0.

- **라이브**: https://kiyoung762-design.github.io/starlight-brigade/
- **개인정보처리방침**: https://kiyoung762-design.github.io/starlight-brigade/privacy.html

## 게임 특징

- **귀여운 SD 영웅 4종** (2등 두신 치비, 투명 PNG 스프라이트)
  1. **루나 (별빛 기사)** — 아기 사자 망토 + 별 왕관 + 작은 대검, 근접 광역 **별빛 회전검**
  2. **포포 (숲속 궁수)** — 여우 후드 + 작은 활, 연사 화살비 · ★3부터 멀티샷(2발→★5 3발)
  3. **모모 (별빛 마법사)** — 별 달린 마녀 모자 + 반짝 지팡이, 보라/골드 **별똥별 낙하** 폭발
  4. **설이 (얼음 정령사)** — 겨울 망토 + 눈꽃 지팡이, **서리 송곳** 슬로우(★5 3연타 + 짧은 동결)
- **별 등급 ★1~★5 진화 연출** — ★2 발밑 회전 마법진 → ★3 후광 오라 + 별빛 왕관 → ★4 천사의 날개 + 성휘 오라 → ★5 황금 광선 + 확대 + 전설 오라. 등급이 오를수록 합체 빛기둥·파편·음계가 화려해진다.
- **핵심 루프**
  1. **전투 영역(상단)** — 밤하늘 전장 위로 몬스터 웨이브(슬라임·고블린·해골병사·오크·망령)가 4개 레인으로 몰려오고, **별빛 성벽(HP 100%)**을 노린다. **웨이브마다 보스 등장**(경고 배너 + 뿔피리) — 5웨이브 중간 보스(성벽 골렘·리치·서리 드래곤 mini), 10웨이브 최종 보스.
  2. **배치·머지 그리드(하단 4×4)** — 골드로 랜덤 용병 **소환** → 같은 영웅·같은 별을 **드래그 앤 드롭 또는 탭 두 번**으로 합체 → 한 단계 높은 별 + 빛기둥·파편·상승 화음! 선택 후 **해고(판매)**로 자리 확보.
  3. **자동 전투 & 스킬 이펙트** — 검기 회전·화살비·운석 폭발·얼음 송곳, 데미지 숫자 팝업·치명타 ✦·히트 플래시·화면 셰이크. 게이지가 차면 **광역 궁극기 「별빛 심판」** 발동!
  4. **로그라이크 3택 1 축복** — 3·5·7 웨이브 클리어 시 **별빛 축복 카드 3장**(공속 +25%, 소환 할인, 연쇄 번개, 치명타, 영웅 전용 강화 등 17종).
  5. **기대감 & 컬렉션** — **영웅 도감**(4종 × ★1~★5 진화 모습 + 스킬 프리뷰 재생) , **챕터 1장 별빛 숲 → 2장 붉은 협곡 → 3장 서리 성채 → 4장 천공의 왕좌 Coming Soon**, 챕터별 최고 웨이브·별(★) 기록, **시즌 2 영웅 2종 실루엣 + Coming Soon**.
- **사운드** — `assets/bgm-starlight.mp3`(80초 오리지널 판타지 어드벤처 BGM, AI `music` 생성, 루프) + Web Audio 실시간 합성 SFX(소환 퐁, 등급별 상승 화음 머지 차임, 검·화살·운석·얼음·번개, 보스 뿔피리, 성벽 타격, 축복 차임, 승/패 징글). **`🎵` BGM / `🔊` SFX 개별 토글**.
- **다국어·PWA·저장** — KO / EN / JA 즉시 전환, `manifest.json` + `sw.js` 오프라인 캐시 설치형 PWA, localStorage에 도감·최고 웨이브·별 진행도·설정 저장.

## 조작

- **소환** 버튼(또는 `S`): 골드로 랜덤 영웅 소환(8% 확률 ★2 대박).
- **합체**: 같은 영웅을 드래그해 다른 같은 영웅 위에 놓기 / 또는 탭 → 탭. 다른 영웅끼리는 자리 교환.
- **해고**: 영웅을 탭해 선택 → 하단 "해고 +NG".
- **궁극기**(또는 `Q`/`Space`): 게이지 100%일 때 발동.
- **일시정지**(`Esc` 또는 ⏸): 계속하기 · 다시 시작 · 타이틀 · 언어 전환.

## 파일 구조

```
index.html          타이틀 · HUD · 전투 스테이지 · 4×4 그리드 · 모달
styles.css          별빛 판타지 UI (모바일 390×844 우선, 데스크톱 중앙 시어터 프레임)
js/data.js          영웅 4종 · 몬스터 8종 · 챕터 4개 · 축복 17종
js/i18n.js          KO/EN/JA 문자열
js/audio.js         Web Audio SFX 합성 + BGM 컨트롤러
js/game.js          게임 루프 · Canvas 2D 렌더 · 머지 그리드 · 도감/스킬 프리뷰 · 저장
assets/heroes/      luna · popo · momo · seoli (+ 시즌2 s2a/s2b) 투명 PNG
assets/monsters/    slime · goblin · skeleton · orc · wraith · golem · lich · dragon
assets/bg/          ch1~ch4 밤하늘 전장 배경
assets/deco/        마법진(금/청) · 별빛 왕관 · 천사 날개
assets/fonts/       jua-subset.woff2 (Jua, OFL)
assets/bgm-starlight.mp3 · icon-192/512 · apple-touch-icon · favicon · og-starlight.jpg
manifest.json · sw.js · privacy.html · .nojekyll
```

## 로컬에서 열기

```bash
python3 -m http.server 8793 --directory .
# http://127.0.0.1:8793/index.html
```

## 테스트용 공개 API (`window.__SB`)

- `__SB.snapshot()` — 현재 상태(phase, chapter, wave, gold, wallHP, grid, save, audio 등) JSON.
- `__SB.debug.giveGold(n)` / `addHero(type, star, i)` / `killAll()` / `skipPrep()` / `setTimeScale(x)` / `fillUlt()` / `setWall(n)` / `unlockAll()` / `resetSave()` / `spawnBoss()`.

## 크레딧

- 게임 · 일러스트 · 사운드: **DAONSOFT** (AI 생성 에셋 + 자체 제작 코드). © 2026 DAONSOFT.
