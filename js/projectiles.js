/* 별빛 용병단 v3.5 — 리얼 투사체 · 무기 이펙트 라이브러리 (SBProj)
   단순 빛 구슬/점 대신 실제 사물의 윤곽·질감·하이라이트·그림자를 Canvas 다중 패스로 그린다.
   수록: 화살 · 검기(초승달/십자) · 운석 · 얼음 송곳 · 번개(가지) · 총알(황동 탄두+화염+연기 궤적) ·
         표창/수리검 · 거대 망치+균열 · 화염구 · 벚꽃잎 다발 · 황금 성창 · 음표/음파 · 도화선 폭탄 ·
         독 유리병 · 톱니바퀴 황금 칼날 · 회오리바람 · 하늘의 거대 검 · 방패 성광 · 회전 칼날 등 20여 종.
   영웅 12종 + 향후 50종까지 재사용한다. */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function star(c, cx, cy, spikes, outer, inner, rot) {
    c.beginPath();
    for (let k = 0; k < spikes * 2; k++) { const a = rot + k * Math.PI / spikes, rad = k % 2 ? inner : outer; const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad; if (!k) c.moveTo(x, y); else c.lineTo(x, y); }
    c.closePath();
  }
  function glow(c, x, y, r, c0, c1) {
    const g = c.createRadialGradient(x, y, Math.max(0.4, r * 0.05), x, y, Math.max(1, r));
    g.addColorStop(0, c0); g.addColorStop(1, c1); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  function hexPath(c, x, y, r, rot) {
    c.beginPath();
    for (let k = 0; k < 6; k++) { const a = rot + k * TAU / 6, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (!k) c.moveTo(px, py); else c.lineTo(px, py); }
    c.closePath();
  }

  /* ================= 실제 사물 드로잉 ================= */

  // 화살: 나무 화살대 + 깃털(플레칭) + 날카로운 은빛 쇠촉 + 바람 꼬리
  function arrow(c, len, col, trail, t) {
    const L = len || 44;
    col = col || '#9fe86a';
    c.save();
    if (trail) {
      const tg = c.createLinearGradient(-L - trail, 0, -L * 0.4, 0);
      tg.addColorStop(0, 'rgba(255,255,255,0)'); tg.addColorStop(0.55, col); tg.addColorStop(1, 'rgba(255,255,255,.85)');
      c.globalAlpha *= 0.72; c.strokeStyle = tg; c.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        const off = (k - 1) * 3.4, ph = (t || 0) * 16 + k * 1.7;
        c.lineWidth = (k === 1 ? 3.2 : 1.8);
        c.beginPath(); c.moveTo(-L * 0.45, off);
        c.bezierCurveTo(-L - trail * 0.45, off + Math.sin(ph) * 6, -L - trail * 0.8, off + Math.sin(ph + 1) * 9, -L - trail, off + Math.sin(ph + 2) * 5);
        c.stroke();
      }
    }
    c.globalAlpha = 1;
    // 나무 화살대
    c.fillStyle = '#7a4a1f'; rr(c, -L + 12, -1.9, L - 10, 3.8, 1.6); c.fill();
    c.fillStyle = 'rgba(255,220,170,.5)'; rr(c, -L + 12, -1.4, L - 14, 1.1, 0.6); c.fill();
    // 깃털(플레칭) 3장
    for (let k = 0; k < 3; k++) {
      const fx = -L + 11 + k * 5.2;
      c.save(); c.translate(fx, 0); c.rotate(0.32 + k * 0.06);
      c.fillStyle = k % 2 ? '#f2ffe0' : col;
      c.beginPath(); c.moveTo(-4, -1); c.quadraticCurveTo(4, -8, 12, -5); c.quadraticCurveTo(5, -1, -2, 0); c.closePath(); c.fill();
      c.scale(1, -1); c.fillStyle = k % 2 ? col : '#d8ffb0';
      c.beginPath(); c.moveTo(-4, -1); c.quadraticCurveTo(4, -7, 11, -4.5); c.quadraticCurveTo(5, -1, -2, 0); c.closePath(); c.fill();
      c.restore();
    }
    // 쇠촉 (다이아몬드 단면)
    const hx = L * 0.42;
    const hg = c.createLinearGradient(hx - 8, -5, hx + 12, 5);
    hg.addColorStop(0, '#ffffff'); hg.addColorStop(0.5, '#c7d3e2'); hg.addColorStop(1, '#6d7c93');
    c.fillStyle = hg; c.strokeStyle = '#2f3a4d'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(hx + 10, 0); c.lineTo(hx - 2, -5); c.lineTo(hx - 8, 0); c.lineTo(hx - 2, 5); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.moveTo(hx + 8, -0.3); c.lineTo(hx - 1, -3.6); c.lineTo(hx - 4, 0); c.closePath(); c.fill();
    // 촉과 대를 묶은 실
    c.strokeStyle = '#3a2412'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(hx - 10, -2.6); c.lineTo(hx - 10, 2.6); c.stroke();
    c.restore();
  }

  // 두꺼운 칼날 검기 아크 (초승달) — 금속 날 몸통 + 흰 날끝 + 스파크
  function bladeArc(c, r, a0, a1, thick, colA, colB, alpha) {
    c.save(); c.globalAlpha = alpha == null ? 1 : alpha;
    const steps = 18, outer = [], inner = [];
    for (let i = 0; i <= steps; i++) {
      const p = i / steps, a = a0 + (a1 - a0) * p;
      const taper = Math.sin(p * Math.PI);
      const th = thick * (0.25 + 0.75 * taper);
      outer.push([Math.cos(a) * r, Math.sin(a) * r]);
      inner.push([Math.cos(a) * (r - th), Math.sin(a) * (r - th)]);
    }
    c.beginPath(); outer.forEach((pt, i) => i ? c.lineTo(pt[0], pt[1]) : c.moveTo(pt[0], pt[1]));
    for (let i = inner.length - 1; i >= 0; i--) c.lineTo(inner[i][0], inner[i][1]); c.closePath();
    const g = c.createLinearGradient(Math.cos(a0) * r, Math.sin(a0) * r, Math.cos(a1) * r, Math.sin(a1) * r);
    g.addColorStop(0, colA); g.addColorStop(0.55, colB); g.addColorStop(1, '#ffffff');
    c.fillStyle = g; c.shadowColor = colB; c.shadowBlur = 12; c.fill(); c.shadowBlur = 0;
    // 칼끝 하이라이트
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = Math.max(1.2, thick * 0.16); c.lineCap = 'round';
    c.beginPath(); outer.forEach((pt, i) => i ? c.lineTo(pt[0], pt[1]) : c.moveTo(pt[0], pt[1])); c.stroke();
    // 날 몸통의 금속 어두운 면
    c.strokeStyle = 'rgba(110,70,10,.4)'; c.lineWidth = Math.max(1, thick * 0.12);
    c.beginPath(); inner.forEach((pt, i) => i ? c.lineTo(pt[0], pt[1]) : c.moveTo(pt[0], pt[1])); c.stroke();
    c.restore();
  }

  function slashBurst(c, R, p, colA, colB, n, rot0) {
    const q = 1 - p; n = n || 4;
    c.save(); c.globalCompositeOperation = 'lighter';
    glow(c, 0, 0, R * (1 + 0.2 * p), 'rgba(255,235,170,.22)', 'rgba(255,170,40,0)');
    const rot = (rot0 || 0) + p * 4.8;
    for (let k = 0; k < n; k++) {
      const a0 = rot + k * TAU / n, a1 = a0 + 1.15 + 0.4 * p;
      bladeArc(c, R * (0.86 + 0.16 * p), a0, a1, R * 0.30 * q + 3, colA, colB, 0.55 + 0.45 * q);
    }
    // 날린 스파크 파편
    for (let k = 0; k < 10; k++) {
      const a = rot * 1.3 + k * 0.7, rr2 = R * (1.0 + 0.25 * p) + (k % 3) * 4;
      c.globalAlpha = q * 0.9; c.fillStyle = k % 2 ? '#fff6c8' : colB;
      c.beginPath(); c.arc(Math.cos(a) * rr2, Math.sin(a) * rr2, 1.6 + (k % 3), 0, TAU); c.fill();
    }
    c.restore();
  }

  // 운석: 울퉁불퉁한 암석 + 크레이터 + 화염 꼬리
  function meteorRock(c, s, rot, tail, t) {
    c.save();
    if (tail) {
      c.save(); c.globalCompositeOperation = 'lighter';
      const tl = s * 6.2;
      for (let k = 0; k < 5; k++) {
        const w0 = s * (0.9 - k * 0.11), ph = (t || 0) * 22 + k * 1.4;
        const g = c.createLinearGradient(0, 0, tl * (0.7 + k * 0.08), 0);
        g.addColorStop(0, k % 2 ? 'rgba(255,245,200,.95)' : 'rgba(255,160,90,.9)');
        g.addColorStop(0.4, k % 2 ? 'rgba(255,120,60,.7)' : 'rgba(190,110,255,.62)');
        g.addColorStop(1, 'rgba(120,60,255,0)');
        c.fillStyle = g; c.beginPath(); c.moveTo(0, -w0);
        for (let i = 1; i <= 5; i++) { const px = tl * (0.7 + k * 0.08) * i / 5; c.lineTo(px, Math.sin(ph + i * 1.1) * w0 * 0.55 * (1 - i / 6)); }
        for (let i = 5; i >= 1; i--) { const px = tl * (0.7 + k * 0.08) * i / 5; c.lineTo(px, -Math.sin(ph + i * 1.1 + 0.8) * w0 * 0.55 * (1 - i / 6)); }
        c.closePath(); c.fill();
      }
      // 불티
      for (let k = 0; k < 7; k++) { const px = tl * (0.2 + Math.random() * 0.7), py = (Math.random() - 0.5) * s * 2.2; c.fillStyle = k % 2 ? '#ffe9a8' : '#ffb347'; c.beginPath(); c.arc(px, py, 1.4 + Math.random() * 2.2, 0, TAU); c.fill(); }
      c.restore();
    }
    // 암석 본체 (울퉁불퉁한 10각형)
    c.rotate(rot || 0);
    const pts = []; const n = 11;
    for (let k = 0; k < n; k++) { const a = k / n * TAU; const rad = s * (0.86 + 0.2 * Math.sin(k * 2.3 + 1.2)); pts.push([Math.cos(a) * rad, Math.sin(a) * rad]); }
    const rg = c.createRadialGradient(-s * 0.35, -s * 0.4, s * 0.1, 0, 0, s * 1.1);
    rg.addColorStop(0, '#c98a5a'); rg.addColorStop(0.45, '#7a4a34'); rg.addColorStop(1, '#2c1a2e');
    c.fillStyle = rg; c.strokeStyle = '#1d1220'; c.lineWidth = Math.max(1.4, s * 0.07);
    c.beginPath(); pts.forEach((pt, i) => i ? c.lineTo(pt[0], pt[1]) : c.moveTo(pt[0], pt[1])); c.closePath(); c.fill(); c.stroke();
    // 크레이터 3개
    const cr = [[-s * 0.25, -s * 0.12, s * 0.26], [s * 0.32, s * 0.1, s * 0.2], [-s * 0.05, s * 0.42, s * 0.17]];
    cr.forEach((k, i) => {
      c.fillStyle = 'rgba(28,16,30,.6)'; c.beginPath(); c.ellipse(k[0], k[1], k[2], k[2] * 0.72, i * 0.4, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(255,170,110,.4)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(k[0], k[1], k[2], k[2] * 0.72, i * 0.4, Math.PI, Math.PI * 1.8); c.stroke();
    });
    // 달궈진 균열
    c.strokeStyle = 'rgba(255,150,70,.85)'; c.lineWidth = Math.max(1, s * 0.06); c.shadowColor = '#ff8a3d'; c.shadowBlur = 8;
    c.beginPath(); c.moveTo(-s * 0.55, s * 0.1); c.lineTo(-s * 0.15, 0); c.lineTo(s * 0.1, s * 0.22); c.lineTo(s * 0.5, s * 0.05); c.stroke();
    c.shadowBlur = 0;
    c.restore();
  }

  // 얼음 다면체 크리스탈 (면 음영 + 하이라이트)
  function crystalShard(c, w, h, hue, alpha) {
    c.save(); c.globalAlpha = alpha == null ? 1 : alpha;
    const top = -h, bw = w * 0.5;
    c.beginPath(); c.moveTo(0, top); c.lineTo(bw * 0.78, top + h * 0.3); c.lineTo(bw, 0); c.lineTo(bw * 0.55, h * 0.08); c.lineTo(-bw * 0.55, h * 0.08); c.lineTo(-bw, 0); c.lineTo(-bw * 0.78, top + h * 0.3); c.closePath();
    const g = c.createLinearGradient(-bw, 0, bw, 0);
    g.addColorStop(0, hue || '#eafcff'); g.addColorStop(0.42, '#8ad8ff'); g.addColorStop(0.62, '#c9f4ff'); g.addColorStop(1, '#3f8fd6');
    c.fillStyle = g; c.strokeStyle = 'rgba(230,250,255,.95)'; c.lineWidth = Math.max(1.2, w * 0.05); c.fill(); c.stroke();
    // 면 선
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = Math.max(0.8, w * 0.035);
    c.beginPath(); c.moveTo(0, top); c.lineTo(0, 0); c.moveTo(0, top); c.lineTo(bw * 0.78, top + h * 0.3); c.moveTo(0, top); c.lineTo(-bw * 0.78, top + h * 0.3); c.stroke();
    // 밝은 하이라이트 면
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(0, top); c.lineTo(bw * 0.78, top + h * 0.3); c.lineTo(bw * 0.32, top + h * 0.5); c.lineTo(-bw * 0.12, top + h * 0.36); c.closePath(); c.fill();
    c.restore();
  }

  // 번개: 굵은 중심 + 가지(branch) + 흰 코어
  function lightning(c, pts, alpha, col, spread, seed) {
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round'; c.lineCap = 'round'; c.globalAlpha = alpha == null ? 1 : alpha;
    col = col || '#ffe14d';
    const passes = [[10, 'rgba(255,220,80,.35)', 18], [5, col, 12], [2, '#ffffff', 4]];
    for (const ps of passes) {
      c.strokeStyle = ps[1]; c.lineWidth = ps[0]; c.shadowColor = col; c.shadowBlur = ps[2];
      c.beginPath(); pts.forEach((pt, i) => i ? c.lineTo(pt.x, pt.y) : c.moveTo(pt.x, pt.y)); c.stroke();
    }
    // 가지
    c.shadowBlur = 6;
    for (let i = 1; i < pts.length - 1; i++) {
      if ((i + (seed || 0)) % 2) continue;
      const a = pts[i], b = pts[i + 1], ang = Math.atan2(b.y - a.y, b.x - a.x) + (i % 2 ? 0.9 : -0.9), len = (spread || 26) * (0.7 + ((i * 37) % 10) / 14);
      const mx = a.x + Math.cos(ang) * len, my = a.y + Math.sin(ang) * len;
      for (const ps of [[3.4, col, 8], [1.4, '#ffffff', 2]]) {
        c.strokeStyle = ps[1]; c.lineWidth = ps[0]; c.shadowBlur = ps[2];
        c.beginPath(); c.moveTo(a.x, a.y); c.lineTo((a.x + mx) / 2 + (i % 2 ? 5 : -5), (a.y + my) / 2 - 4); c.lineTo(mx, my); c.stroke();
      }
    }
    c.restore();
  }

  // 총알: 황동 탄두 + 화염(머즐 플래시) + 직선 연기 트레이서
  function bullet(c, len, t, sc) {
    sc = sc || 1; len = len || 30;
    c.save();
    // 연기 트레이서 (뒤쪽)
    for (let k = 0; k < 5; k++) {
      const px = -len - k * 12 * sc;
      c.fillStyle = `rgba(220,225,235,${0.34 - k * 0.06})`;
      c.beginPath(); c.arc(px, Math.sin(k * 1.7 + (t || 0) * 10) * 3 * sc, (5.5 - k * 0.8) * sc, 0, TAU); c.fill();
    }
    c.strokeStyle = 'rgba(255,236,170,.8)'; c.lineWidth = 2.4 * sc; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-len, 0); c.lineTo(-len * 0.2, 0); c.stroke();
    // 탄피(황동) — 원통 + 밑면
    const g = c.createLinearGradient(0, -5 * sc, 0, 5 * sc);
    g.addColorStop(0, '#fff3c4'); g.addColorStop(0.35, '#e0a53a'); g.addColorStop(0.7, '#a86a1c'); g.addColorStop(1, '#5e3708');
    c.fillStyle = g; c.strokeStyle = '#3d2406'; c.lineWidth = 1;
    rr(c, -len * 0.55, -4.6 * sc, len * 0.8, 9.2 * sc, 2.6 * sc); c.fill(); c.stroke();
    c.fillStyle = '#8a5a1a'; rr(c, -len * 0.62, -5 * sc, 5 * sc, 10 * sc, 1.6 * sc); c.fill();
    // 구리 탄두 (둥근 첨두)
    const tg = c.createLinearGradient(0, -5 * sc, 0, 5 * sc);
    tg.addColorStop(0, '#ffe9d0'); tg.addColorStop(0.5, '#d9803c'); tg.addColorStop(1, '#7a3410');
    c.fillStyle = tg; c.beginPath(); c.moveTo(len * 0.24, -4.8 * sc); c.quadraticCurveTo(len * 0.46, -3.4 * sc, len * 0.46, 0); c.quadraticCurveTo(len * 0.46, 3.4 * sc, len * 0.24, 4.8 * sc); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.65)'; rr(c, -len * 0.4, -3.4 * sc, len * 0.5, 1.4 * sc, 0.7 * sc); c.fill();
    // 머즐 플래시 (앞쪽 일 때만)
    if (t != null && t < 0.12) {
      const k = 1 - t / 0.12;
      c.save(); c.globalCompositeOperation = 'lighter'; c.translate(len * 0.48, 0); c.rotate((t * 60) % TAU);
      c.fillStyle = `rgba(255,230,120,${0.95 * k})`;
      star(c, 0, 0, 5, 16 * sc * (0.6 + k), 4 * sc, 0); c.fill();
      c.fillStyle = `rgba(255,255,240,${k})`; star(c, 0, 0, 5, 9 * sc * (0.6 + k), 2.4 * sc, 0.6); c.fill();
      c.restore();
    }
    c.restore();
  }

  // 수리검 (4각 회전 표창)
  function shuriken(c, r, rot, col) {
    c.save(); c.rotate(rot || 0);
    col = col || '#c9d6e8';
    const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, col); g.addColorStop(1, '#42506a');
    c.fillStyle = g; c.strokeStyle = '#1e2638'; c.lineWidth = Math.max(1, r * 0.07); c.shadowColor = '#9db8ff'; c.shadowBlur = 6;
    c.beginPath();
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2;
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      c.lineTo(Math.cos(a + 0.42) * r * 0.3, Math.sin(a + 0.42) * r * 0.3);
      c.lineTo(Math.cos(a + 0.78) * r * 0.34, Math.sin(a + 0.78) * r * 0.34);
    }
    c.closePath(); c.fill(); c.stroke(); c.shadowBlur = 0;
    c.fillStyle = '#dbe6f5'; c.beginPath(); c.arc(0, 0, r * 0.2, 0, TAU); c.fill();
    c.fillStyle = '#1b2233'; c.beginPath(); c.arc(0, 0, r * 0.09, 0, TAU); c.fill();
    c.restore();
  }

  // 거대 망치
  function hammer(c, s, rot) {
    c.save(); c.rotate(rot || 0);
    // 자루
    const hg = c.createLinearGradient(0, -s * 0.12, 0, s * 0.12); hg.addColorStop(0, '#c79a5a'); hg.addColorStop(1, '#5e3a18');
    c.fillStyle = hg; rr(c, -s * 0.12, s * 0.34, s * 0.24, s * 1.05, s * 0.08); c.fill();
    c.strokeStyle = '#3a2410'; c.lineWidth = Math.max(1, s * 0.04); c.stroke();
    // 머리 (쇠 + 불꽃 문양)
    const g = c.createLinearGradient(-s * 0.85, -s * 0.3, s * 0.85, s * 0.42);
    g.addColorStop(0, '#fff0c8'); g.addColorStop(0.35, '#9aa3b8'); g.addColorStop(0.75, '#484f66'); g.addColorStop(1, '#1c2030');
    c.fillStyle = g; c.strokeStyle = '#16121e'; c.lineWidth = Math.max(1.6, s * 0.07);
    rr(c, -s * 0.86, -s * 0.34, s * 1.72, s * 0.76, s * 0.18); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)'; rr(c, -s * 0.72, -s * 0.26, s * 1.44, s * 0.14, s * 0.07); c.fill();
    c.fillStyle = '#ff8a3d'; c.shadowColor = '#ff6a1a'; c.shadowBlur = 10;
    star(c, -s * 0.42, s * 0.04, 4, s * 0.2, s * 0.08, 0.3); c.fill(); star(c, s * 0.42, s * 0.04, 4, s * 0.2, s * 0.08, 0.6); c.fill();
    c.restore();
  }

  // 화염구 (불꽃 혀 + 검은 그을음 암석 심)
  function fireball(c, r, rot) {
    c.save(); c.rotate(rot || 0);
    for (let k = 0; k < 7; k++) {
      const a = k / 7 * TAU, l = r * (1.5 + 0.45 * Math.sin(k * 2.1 + rot * 5));
      const g = c.createLinearGradient(0, 0, Math.cos(a) * l, Math.sin(a) * l);
      g.addColorStop(0, 'rgba(255,240,180,.95)'); g.addColorStop(0.45, 'rgba(255,140,50,.8)'); g.addColorStop(1, 'rgba(220,50,20,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(0, 0);
      c.quadraticCurveTo(Math.cos(a - 0.45) * l * 0.6, Math.sin(a - 0.45) * l * 0.6, Math.cos(a) * l, Math.sin(a) * l);
      c.quadraticCurveTo(Math.cos(a + 0.45) * l * 0.6, Math.sin(a + 0.45) * l * 0.6, 0, 0); c.fill();
    }
    const g = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#fff6c8'); g.addColorStop(0.45, '#ffb347'); g.addColorStop(0.85, '#d8451a'); g.addColorStop(1, '#5a1408');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.fillStyle = 'rgba(40,16,8,.55)'; c.beginPath(); c.arc(r * 0.2, r * 0.15, r * 0.3, 0, TAU); c.fill();
    c.restore();
  }

  // 벚꽃잎
  function petal(c, x, y, s, rot, col, a) {
    c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = a == null ? 1 : a;
    c.fillStyle = col || '#ffb7d5';
    c.beginPath(); c.moveTo(0, -s); c.bezierCurveTo(s * 0.9, -s * 0.6, s * 0.75, s * 0.55, 0, s);
    c.bezierCurveTo(-s * 0.75, s * 0.55, -s * 0.9, -s * 0.6, 0, -s); c.fill();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-s * 0.15, -s * 0.15, s * 0.34, s * 0.18, -0.5, 0, TAU); c.fill();
    c.fillStyle = 'rgba(230,90,140,.5)'; c.beginPath(); c.ellipse(0, -s * 0.8, s * 0.18, s * 0.26, 0, 0, TAU); c.fill();
    c.restore();
  }

  // 황금 성창
  function holySpear(c, len, col) {
    c.save(); col = col || '#ffe066';
    // 창대
    const g = c.createLinearGradient(0, -4, 0, 4); g.addColorStop(0, '#fff6d0'); g.addColorStop(0.5, '#d8a53a'); g.addColorStop(1, '#6e4a10');
    c.fillStyle = g; rr(c, -len, -3.2, len * 1.35, 6.4, 2); c.fill();
    // 창날 (길쭉한 마름모 + 날개 장식)
    const tg = c.createLinearGradient(len * 0.3, 0, len, 0); tg.addColorStop(0, '#fff9df'); tg.addColorStop(0.5, col); tg.addColorStop(1, '#ffffff');
    c.fillStyle = tg; c.strokeStyle = '#7a5210'; c.lineWidth = 1.2; c.shadowColor = col; c.shadowBlur = 10;
    c.beginPath(); c.moveTo(len * 1.05, 0); c.lineTo(len * 0.72, -11); c.lineTo(len * 0.34, -4); c.lineTo(len * 0.34, 4); c.lineTo(len * 0.72, 11); c.closePath(); c.fill(); c.stroke();
    c.shadowBlur = 0;
    c.beginPath(); c.moveTo(len * 0.34, -3); c.quadraticCurveTo(len * 0.2, -17, len * 0.02, -13); c.quadraticCurveTo(len * 0.18, -6, len * 0.3, -1); c.closePath(); c.fill();
    c.scale(1, -1); c.beginPath(); c.moveTo(len * 0.34, -3); c.quadraticCurveTo(len * 0.2, -17, len * 0.02, -13); c.quadraticCurveTo(len * 0.18, -6, len * 0.3, -1); c.closePath(); c.fill();
    c.restore();
  }

  // 음표 (8분/16분)
  function note(c, s, kind, col, a) {
    c.save(); c.globalAlpha = a == null ? 1 : a; c.fillStyle = col || '#ffd166'; c.strokeStyle = col || '#ffd166'; c.lineWidth = Math.max(1.8, s * 0.17); c.lineCap = 'round';
    c.beginPath(); c.ellipse(-s * 0.22, s * 0.56, s * 0.44, s * 0.32, -0.38, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(s * 0.18, s * 0.46); c.lineTo(s * 0.18, -s * 0.8); c.stroke();
    if (kind === 2) {
      c.beginPath(); c.ellipse(s * 0.5, s * 0.38, s * 0.44, s * 0.32, -0.38, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(s * 0.84, s * 0.28); c.lineTo(s * 0.84, -s * 0.98); c.stroke();
      c.lineWidth = Math.max(2.6, s * 0.24); c.beginPath(); c.moveTo(s * 0.18, -s * 0.8); c.lineTo(s * 0.84, -s * 0.98); c.stroke();
      c.lineWidth = Math.max(1.6, s * 0.14); c.beginPath(); c.moveTo(s * 0.18, -s * 0.5); c.lineTo(s * 0.84, -s * 0.68); c.stroke();
    } else {
      c.beginPath(); c.moveTo(s * 0.18, -s * 0.8); c.quadraticCurveTo(s * 0.86, -s * 0.6, s * 0.66, -s * 0.06); c.stroke();
    }
    c.restore();
  }

  // 도화선 폭탄/대포알
  function bomb(c, r, t) {
    c.save();
    const g = c.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#8a94a8'); g.addColorStop(0.45, '#2e3444'); g.addColorStop(1, '#0c0f18');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.strokeStyle = '#0a0c12'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-r * 0.34, -r * 0.38, r * 0.26, r * 0.15, -0.6, 0, TAU); c.fill();
    // 심지 + 불티
    c.strokeStyle = '#c9a26a'; c.lineWidth = Math.max(1.6, r * 0.14); c.lineCap = 'round';
    c.beginPath(); c.moveTo(r * 0.25, -r * 0.92); c.quadraticCurveTo(r * 0.8, -r * 1.36, r * 0.5, -r * 1.66); c.stroke();
    const fx = r * 0.5, fy = -r * 1.66, sp = 1 + 0.4 * Math.sin((t || 0) * 26);
    c.fillStyle = '#ffd166'; star(c, fx, fy, 5, r * 0.42 * sp, r * 0.16 * sp, (t || 0) * 8); c.fill();
    c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(fx, fy, r * 0.14, 0, TAU); c.fill();
    c.restore();
  }

  // 독 유리병 (코르크 마개 + 초록 액체 + 거품 + 하이라이트)
  function flask(c, s) {
    c.save(); s = s || 24;
    const g = c.createLinearGradient(-s * 0.5, 0, s * 0.5, 0);
    g.addColorStop(0, 'rgba(235,255,245,.9)'); g.addColorStop(0.35, 'rgba(150,235,170,.55)'); g.addColorStop(0.7, 'rgba(90,200,120,.65)'); g.addColorStop(1, 'rgba(30,110,60,.75)');
    c.fillStyle = g; c.strokeStyle = 'rgba(220,255,235,.95)'; c.lineWidth = 1.6;
    // 병 목
    rr(c, -s * 0.18, -s * 0.98, s * 0.36, s * 0.42, 2); c.fill(); c.stroke();
    // 병 몸통 (둥근 삼각 플라스크)
    c.beginPath(); c.moveTo(-s * 0.18, -s * 0.58); c.lineTo(-s * 0.62, s * 0.12); c.quadraticCurveTo(-s * 0.72, s * 0.78, 0, s * 0.82); c.quadraticCurveTo(s * 0.72, s * 0.78, s * 0.62, s * 0.12); c.lineTo(s * 0.18, -s * 0.58); c.closePath(); c.fill(); c.stroke();
    // 액체 수면
    c.fillStyle = 'rgba(110,240,120,.85)'; c.beginPath(); c.ellipse(0, s * 0.22, s * 0.42, s * 0.12, 0, 0, TAU); c.fill();
    // 거품
    for (let k = 0; k < 4; k++) { c.fillStyle = 'rgba(230,255,220,.85)'; c.beginPath(); c.arc((-0.22 + k * 0.16) * s, (0.42 - (k % 2) * 0.14) * s, s * 0.07, 0, TAU); c.fill(); }
    // 하이라이트
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = s * 0.08; c.beginPath(); c.arc(0, s * 0.3, s * 0.44, Math.PI * 1.05, Math.PI * 1.45); c.stroke();
    // 코르크 마개
    c.fillStyle = '#b07a42'; c.strokeStyle = '#5a3818'; c.lineWidth = 1.2; rr(c, -s * 0.22, -s * 1.18, s * 0.44, s * 0.3, 3); c.fill(); c.stroke();
    c.restore();
  }

  // 톱니바퀴 황금 칼날
  function sawblade(c, r, rot, teeth) {
    c.save(); c.rotate(rot || 0); teeth = teeth || 10;
    const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.45, '#ffd15c'); g.addColorStop(1, '#a85e12');
    c.fillStyle = g; c.strokeStyle = '#5e3608'; c.lineWidth = Math.max(1, r * 0.06);
    c.beginPath();
    for (let k = 0; k < teeth; k++) {
      const a0 = k / teeth * TAU, a1 = (k + 0.55) / teeth * TAU, a2 = (k + 0.8) / teeth * TAU;
      if (!k) c.moveTo(Math.cos(a0) * r * 0.78, Math.sin(a0) * r * 0.78);
      c.lineTo(Math.cos(a1) * r, Math.sin(a1) * r); c.lineTo(Math.cos(a2) * r * 0.8, Math.sin(a2) * r * 0.8);
    }
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#5e3608'; c.beginPath(); c.arc(0, 0, r * 0.3, 0, TAU); c.fill();
    c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(0, 0, r * 0.14, 0, TAU); c.fill();
    c.restore();
  }

  // 회오리바람(토네이도)
  function tornado(c, h, w, t) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 12; k++) {
      const p = k / 12, y = h * 0.5 - p * h, rx = w * (0.25 + 0.75 * p), ph = (t || 0) * 9 + k * 0.8;
      c.strokeStyle = `rgba(${180 + k * 5},${240},${235},${0.25 + 0.5 * p})`; c.lineWidth = 2.4; c.lineCap = 'round';
      c.beginPath(); c.ellipse(Math.sin(ph) * 4, y, rx, rx * 0.24, 0, ph, ph + Math.PI * 1.25); c.stroke();
    }
    c.restore();
  }

  // 하늘의 거대 검 (수직 낙하)
  function holySword(c, s) {
    c.save();
    const g = c.createLinearGradient(-s * 0.2, 0, s * 0.2, 0); g.addColorStop(0, '#fff9df'); g.addColorStop(0.5, '#ffd45e'); g.addColorStop(1, '#9a6410');
    c.fillStyle = g; c.strokeStyle = '#fff3c4'; c.lineWidth = Math.max(1.4, s * 0.04); c.shadowColor = '#ffe066'; c.shadowBlur = 16;
    // 칼날 (아래로 뾰족)
    c.beginPath(); c.moveTo(0, s * 0.9); c.lineTo(s * 0.16, s * 0.3); c.lineTo(s * 0.16, -s * 0.42); c.lineTo(-s * 0.16, -s * 0.42); c.lineTo(-s * 0.16, s * 0.3); c.closePath(); c.fill(); c.stroke();
    // 중앙 능선
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = Math.max(1, s * 0.03); c.beginPath(); c.moveTo(0, s * 0.82); c.lineTo(0, -s * 0.4); c.stroke();
    // 가드
    c.fillStyle = '#ffe58a'; rr(c, -s * 0.42, -s * 0.54, s * 0.84, s * 0.14, s * 0.05); c.fill(); c.stroke();
    // 손잡이
    c.fillStyle = '#7a4a1f'; rr(c, -s * 0.07, -s * 0.9, s * 0.14, s * 0.38, 4); c.fill();
    c.fillStyle = '#ffe066'; c.beginPath(); c.arc(0, -s * 0.94, s * 0.1, 0, TAU); c.fill();
    c.restore();
  }

  // 방패 (성광 방패)
  function shield(c, s) {
    c.save();
    const g = c.createLinearGradient(-s, -s, s, s); g.addColorStop(0, '#fff8d8'); g.addColorStop(0.5, '#f2c14e'); g.addColorStop(1, '#8a5a12');
    c.fillStyle = g; c.strokeStyle = '#5e3c08'; c.lineWidth = Math.max(2, s * 0.06);
    c.beginPath(); c.moveTo(0, -s); c.lineTo(s * 0.86, -s * 0.72); c.quadraticCurveTo(s * 0.9, s * 0.5, 0, s); c.quadraticCurveTo(-s * 0.9, s * 0.5, -s * 0.86, -s * 0.72); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff6d8'; star(c, 0, 0, 5, s * 0.55, s * 0.22, 0); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = Math.max(1.4, s * 0.04); c.stroke();
    c.restore();
  }

  /* ================= 이펙트 렌더러 (fx) ================= */
  const ACT_HANDLED = true;
  function fx(c, ef, t, K) {
    if (ef.t < 0) return ef.type.indexOf('pj_') === 0 || ef.type.indexOf('act_') === 0 || ef.type === 'swing';
    const p = Math.max(0, Math.min(1, ef.t / ef.dur));
    const q = 1 - p, eo = 1 - (1 - p) * (1 - p);
    switch (ef.type) {
      case 'arrow': {
        const x = ef.x0 + (ef.x1 - ef.x0) * p, y = ef.y0 + (ef.y1 - ef.y0) * p;
        const ang = Math.atan2(ef.y1 - ef.y0, ef.x1 - ef.x0);
        c.save(); c.translate(x, y); c.rotate(ang);
        arrow(c, 40 * K, ef.col || '#9fe86a', 74 * K, p * 3);
        glow(c, 0, 0, 12 * K, 'rgba(225,255,190,.45)', 'rgba(120,255,90,0)');
        c.restore(); return true;
      }
      case 'slash': {
        const R = (ef.r || 48) * K * 1.15;
        c.save(); c.translate(ef.x, ef.y);
        slashBurst(c, R, p, '#ff9a2a', '#ffd166', 4, 0.3);
        c.restore(); return true;
      }
      case 'crescent': {
        // 나비 수리검: 회전하며 날아감
        const x = ef.x0 + (ef.x1 - ef.x0) * p, y = ef.y0 + (ef.y1 - ef.y0) * p;
        const ang = Math.atan2(ef.y1 - ef.y0, ef.x1 - ef.x0);
        c.save(); c.translate(x, y);
        c.save(); c.rotate(ang); c.globalAlpha = 0.5; c.fillStyle = 'rgba(181,140,255,.7)';
        c.beginPath(); c.moveTo(-6, 0); c.lineTo(-70 * K, -10); c.lineTo(-52 * K, 0); c.lineTo(-70 * K, 10); c.closePath(); c.fill(); c.restore();
        glow(c, 0, 0, 24 * K, 'rgba(200,160,255,.55)', 'rgba(120,80,255,0)');
        c.restore();
        c.save(); c.translate(x, y); shuriken(c, 20 * K, p * 26 + (ef.seed || 0), '#cbb6f5'); c.restore();
        return true;
      }
      case 'meteor': {
        const R = (ef.r || 70) * K;
        // 착탄 지점 마법진(보라)
        c.save(); c.translate(ef.x, ef.y + 6);
        c.globalAlpha = 0.45 + 0.4 * p; c.strokeStyle = '#d7a8ff'; c.lineWidth = 2.6; c.shadowColor = '#b47cff'; c.shadowBlur = 12;
        c.beginPath(); c.ellipse(0, 0, R * (0.6 + 0.4 * p), R * (0.22 + 0.16 * p), 0, 0, TAU); c.stroke();
        c.rotate((t || 0) * 1.5); c.globalAlpha = 0.35 + 0.35 * p; c.strokeStyle = '#ffe066'; c.lineWidth = 1.8;
        hexPath(c, 0, 0, R * 0.55, 0); c.stroke(); hexPath(c, 0, 0, R * 0.38, Math.PI / 6); c.stroke();
        c.restore();
        const pe = Math.pow(p, 1.2);
        const x = ef.x + 100 * K * Math.pow(1 - p, 1.5), y = -64 + (ef.y + 64) * pe;
        const ang = Math.atan2(ef.y + 64, -100 * K);
        c.save(); c.translate(x, y); c.rotate(ang);   // 꼬리는 진행 반대(뒤)쪽 → rotate(ang)에서 로컬 +x가 뒤
        meteorRock(c, 20 * K, p * 5, true, p);
        c.restore(); return true;
      }
      case 'boom': {
        const R = (ef.r || 70) * K, e = 0.3 + 1.0 * eo, fade = q;
        c.save(); c.translate(ef.x, ef.y);
        glow(c, 0, 0, R * e * 1.05, `rgba(255,244,210,${0.85 * fade})`, 'rgba(180,110,255,0)');
        // 폭발 불꽃 덩어리
        for (let k = 0; k < 7; k++) {
          const a = k / 7 * TAU + p * 0.6, d = R * e * (0.45 + 0.3 * (k % 2));
          glow(c, Math.cos(a) * d, Math.sin(a) * d, R * e * 0.55, `rgba(255,${190 - k * 10},${90 + k * 10},${0.75 * fade})`, 'rgba(255,80,20,0)');
        }
        // 바위 파편
        c.globalAlpha = fade; c.fillStyle = '#5a4030'; c.strokeStyle = '#241a22'; c.lineWidth = 1;
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * TAU + 0.3, d = R * e * (0.9 + 0.35 * ((k * 7) % 5) / 5), s = R * 0.1 * (1 - p * 0.5);
          c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d); c.rotate(k + p * 5);
          c.beginPath(); c.moveTo(s, 0); c.lineTo(0, s * 0.8); c.lineTo(-s, 0); c.lineTo(0, -s * 0.9); c.closePath(); c.fill(); c.stroke(); c.restore();
        }
        c.globalAlpha = fade * 0.9; c.fillStyle = '#ffffff'; star(c, 0, 0, 4, R * e * 0.65, R * e * 0.14, p * 2.4); c.fill();
        c.restore(); return true;
      }
      case 'ice': {
        const R = (ef.r || 40) * K;
        c.save(); c.translate(ef.x, ef.y + R * 0.35);
        // 얼음 기둥 5개 솟구침
        const sp = [[-0.72, 0.7, 1.5], [0.7, 0.72, 1.35], [-0.25, 0.86, 1.8], [0.3, 0.84, 1.6], [0, 0.92, 2.15]];
        sp.forEach((s, i) => {
          const rise = Math.min(1, p * 2.2 - i * 0.08), fall = p > 0.72 ? 1 - (p - 0.72) / 0.28 : 1;
          c.save(); c.translate(s[0] * R, 0); c.globalAlpha = Math.min(1, rise) * (0.3 + 0.7 * fall);
          crystalShard(c, R * 0.32 * (0.6 + 0.4 * fall), R * s[2] * rise * (0.5 + 0.5 * fall), i % 2 ? '#d9f7ff' : '#a8e4ff');
          c.restore();
        });
        // 깨진 얼음 조각 비산
        if (p > 0.5) {
          c.globalCompositeOperation = 'lighter'; c.globalAlpha = (1 - p) * 1.8;
          for (let k = 0; k < 9; k++) { const a = k * 0.7, d = R * (0.4 + (p - 0.5) * 2.2); c.fillStyle = k % 2 ? '#ffffff' : '#a8ecff'; c.save(); c.translate(Math.cos(a) * d, -Math.abs(Math.sin(a)) * d * 0.8 - 6); c.rotate(k + p * 9); c.beginPath(); c.moveTo(0, -4); c.lineTo(3, 2); c.lineTo(-3, 2); c.closePath(); c.fill(); c.restore(); }
        }
        c.restore(); return true;
      }
      case 'crystal': {
        const x = ef.x0 + (ef.x1 - ef.x0) * p, y = ef.y0 + (ef.y1 - ef.y0) * p;
        const ang = Math.atan2(ef.y1 - ef.y0, ef.x1 - ef.x0) - Math.PI / 2;
        c.save(); c.translate(x, y); c.rotate(ang);
        c.save(); c.globalAlpha = 0.7; c.fillStyle = 'rgba(190,240,255,.65)'; c.beginPath(); c.moveTo(0, 14 * K); c.lineTo(-5 * K, -40 * K); c.lineTo(5 * K, -40 * K); c.closePath(); c.fill(); c.restore();
        crystalShard(c, 15 * K, 40 * K, '#eafcff');
        c.restore(); return true;
      }
      case 'spear': {
        // 하늘로 솟구치는 황금 뇌창
        const y = ef.y0 + (ef.y1 - ef.y0) * p;
        c.save(); c.translate(ef.x, y); c.rotate(-Math.PI / 2);
        c.save(); c.globalAlpha = 0.5; c.strokeStyle = '#9fe4ff'; c.lineWidth = 10 * K; c.lineCap = 'round'; c.shadowColor = '#ffe14d'; c.shadowBlur = 16;
        c.beginPath(); c.moveTo(-40 * K, 0); c.lineTo(20 * K, 0); c.stroke(); c.restore();
        holySpear(c, 52 * K, '#ffe14d');
        c.restore();
        // 주변 번개 가지
        c.save(); c.translate(ef.x, y);
        for (let k = 0; k < 2; k++) {
          const pts = [{ x: 0, y: 10 }]; for (let j = 1; j <= 4; j++) pts.push({ x: (j % 2 ? 1 : -1) * 12 * K, y: 10 + j * 22 * K });
          lightning(c, pts, q * 0.8, '#ffe14d', 14 * K, k);
        }
        c.restore(); return true;
      }
      case 'zapchain': case 'bolt': {
        lightning(c, ef.pts, Math.min(1, q * 2.4), ef.type === 'bolt' ? '#9fe4ff' : '#ffe14d', 22 * K, 1);
        // 바닥 감전 스파크
        const last = ef.pts[ef.pts.length - 1];
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = q; c.strokeStyle = '#fff6c0'; c.lineWidth = 1.8;
        for (let k = 0; k < 5; k++) { const a = -Math.PI * (0.15 + k * 0.17); c.beginPath(); c.moveTo(last.x, last.y); c.lineTo(last.x + Math.cos(a) * 16 * K, last.y + Math.sin(a) * 12 * K); c.stroke(); }
        c.restore(); return true;
      }
      case 'fireball': {
        const x = ef.x0 + (ef.x1 - ef.x0) * p, y = ef.y0 + (ef.y1 - ef.y0) * p + Math.sin(p * Math.PI) * 8 * K;
        const ang = Math.atan2(ef.y1 - ef.y0, ef.x1 - ef.x0);
        c.save(); c.translate(x, y);
        c.save(); c.globalAlpha = 0.55; c.rotate(ang);
        for (let k = 0; k < 6; k++) { const px = -k * 16 * K; c.fillStyle = k % 2 ? 'rgba(255,170,70,.5)' : 'rgba(255,90,30,.45)'; c.beginPath(); c.arc(px, Math.sin(p * 20 + k) * 5 * K, (11 - k * 1.4) * K, 0, TAU); c.fill(); }
        c.restore();
        fireball(c, 19 * K, p * 12);
        c.restore(); return true;
      }
      case 'flask': {
        const x = ef.x0 + (ef.x1 - ef.x0) * p, y = ef.y0 + (ef.y1 - ef.y0) * p - Math.sin(p * Math.PI) * 54 * K;
        c.save(); c.translate(x, y); c.rotate(p * 9);
        flask(c, 22 * K);
        c.restore(); return true;
      }
      case 'poison': {
        const R = (ef.r || 40) * K;
        c.save(); c.translate(ef.x, ef.y);
        for (let k = 0; k < 6; k++) {
          const a = k * 1.1 + 0.4, d = R * (0.15 + eo * 0.55);
          glow(c, Math.cos(a) * d, Math.sin(a) * d - eo * 10 * K, R * (0.55 + 0.3 * eo), `rgba(130,240,110,${0.55 * q})`, 'rgba(40,160,60,0)');
        }
        // 유리 조각 비산
        c.globalAlpha = q; c.fillStyle = 'rgba(220,255,235,.9)'; c.strokeStyle = 'rgba(120,220,160,.9)'; c.lineWidth = 1;
        for (let k = 0; k < 7; k++) { const a = k * 0.9 + 0.2, d = R * (0.25 + eo * 0.95); c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d - eo * 14); c.rotate(k + p * 8); c.beginPath(); c.moveTo(5, 0); c.lineTo(-2, 4); c.lineTo(-4, -3); c.closePath(); c.fill(); c.stroke(); c.restore(); }
        // 거품
        c.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 5; k++) { c.globalAlpha = q * 0.8; c.strokeStyle = '#c8ffb8'; c.lineWidth = 1.4; c.beginPath(); c.arc(Math.cos(k * 1.4) * R * 0.4, -eo * 16 * K - k * 4, (3 + k * 0.8) * (0.5 + eo), 0, TAU); c.stroke(); }
        c.restore(); return true;
      }
      case 'petals': {
        const R = (ef.r || 40) * K;
        c.save(); c.translate(ef.x, ef.y);
        for (let k = 0; k < 24; k++) {
          const a = k * 0.52 + p * 2.2, d = R * (0.15 + eo * (0.55 + 0.45 * ((k * 13) % 10) / 10)), sz = (4.5 + (k % 4)) * K * (0.7 + 0.5 * q);
          petal(c, Math.cos(a) * d, Math.sin(a) * d - eo * 8, sz, a + p * 5 + k, k % 3 ? '#ffb7d5' : '#ffe1ee', q * 1.15);
        }
        c.restore(); return true;
      }
      case 'sakuflash': {
        const R = (ef.r || 40) * K;
        c.save(); c.translate(ef.x, ef.y);
        c.save(); c.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 2; k++) {
          c.save(); c.rotate(k ? Math.PI / 2 : 0.5 + p * 0.2);
          bladeArc(c, R * (0.8 + 0.4 * eo), -0.5, 0.5, 16 * K * q + 2, '#ff6f9e', '#ffd0e2', q);
          c.restore();
        }
        c.restore(); c.restore(); return true;
      }
      case 'notes': {
        const R = (ef.r || 40) * K;
        c.save(); c.translate(ef.x, ef.y);
        // 음파 링
        c.save(); c.globalAlpha = q * 0.8; c.strokeStyle = '#ffd166'; c.lineWidth = 3 * q + 1; c.shadowColor = '#ff9ed8'; c.shadowBlur = 10;
        for (let k = 0; k < 2; k++) { c.beginPath(); c.arc(0, 0, R * (0.25 + 0.7 * eo + k * 0.22), -0.9, 0.9); c.stroke(); c.beginPath(); c.arc(0, 0, R * (0.25 + 0.7 * eo + k * 0.22), Math.PI - 0.9, Math.PI + 0.9); c.stroke(); }
        c.restore();
        for (let k = 0; k < 6; k++) {
          const a = k * 1.05 + 0.3, d = R * (0.15 + eo * 0.6);
          c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d - eo * 16 * K); c.rotate(Math.sin(p * 10 + k) * 0.2);
          note(c, 9 * K, k % 2 ? 2 : 1, k % 2 ? '#ffd166' : '#ff9ed8', q * 1.3);
          c.restore();
        }
        c.restore(); return true;
      }
      case 'hastering': {
        const R = (ef.r || 42) * K;
        c.save(); c.translate(ef.x, ef.y + 4); c.globalAlpha = q * 0.95;
        c.strokeStyle = '#ffd166'; c.lineWidth = 3; c.shadowColor = '#ff9ed8'; c.shadowBlur = 12;
        for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(0, -k * 10 * K * p, R * (0.7 + 0.1 * k), R * 0.26, 0, 0, TAU); c.stroke(); }
        for (let k = 0; k < 4; k++) note(c, 8 * K, k % 2 ? 2 : 1, k % 2 ? '#ffd166' : '#ffb0d8', q);
        c.restore(); return true;
      }
      case 'missile': {
        const x = ef.x0 + (ef.x1 - ef.x0) * p, y = ef.y0 + (ef.y1 - ef.y0) * p;
        const ang = Math.atan2(ef.y1 - ef.y0, ef.x1 - ef.x0);
        c.save(); c.translate(x, y); c.rotate(ang); glow(c, -4, 0, 18 * K, 'rgba(255,220,140,.5)', 'rgba(255,120,40,0)');
        bullet(c, 30 * K, p * ef.dur, 1.05 * K);
        c.restore(); return true;
      }
      case 'mboom': {
        const R = (ef.r || 36) * K;
        c.save(); c.translate(ef.x, ef.y);
        glow(c, 0, 0, R * (0.6 + eo), `rgba(255,230,170,${0.8 * q})`, 'rgba(255,110,40,0)');
        // 연기 구름
        for (let k = 0; k < 5; k++) { const a = k * 1.3, d = R * (0.2 + eo * 0.7); c.globalAlpha = q * 0.65; c.fillStyle = k % 2 ? '#3a3a44' : '#6a6a78'; c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d - eo * 10, R * 0.34 * (0.6 + eo), 0, TAU); c.fill(); }
        // 황동 파편
        c.globalAlpha = q; c.fillStyle = '#e0a53a';
        for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.2, d = R * (0.3 + eo * 1.1); c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d + eo * eo * 16); c.rotate(k + p * 9); rr(c, -3, -1.6, 6, 3.2, 1); c.fill(); c.restore(); }
        c.fillStyle = '#fff3c4'; star(c, 0, 0, 5, R * 0.6 * (1 - p * 0.4), R * 0.16, p * 3); c.fill();
        c.restore(); return true;
      }
      case 'xcross': {
        const R = (ef.r || 40) * K;
        c.save(); c.translate(ef.x, ef.y); c.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 2; k++) {
          c.save(); c.rotate((k ? -1 : 1) * 0.78 + (k ? 1 : -1) * p * 0.15);
          bladeArc(c, R * (0.9 + 0.3 * eo), -0.75, 0.75, 13 * K * q + 2, '#7a3df0', '#d7bfff', q);
          c.restore();
        }
        c.restore(); return true;
      }
      case 'shieldwave': {
        const R = (ef.r || 40) * K;
        c.save(); c.translate(ef.x, ef.y);
        c.globalAlpha = q; c.globalCompositeOperation = 'lighter';
        c.strokeStyle = '#ffe066'; c.lineWidth = 7 * q + 2; c.shadowColor = '#ffd166'; c.shadowBlur = 16;
        c.beginPath(); c.ellipse(0, 0, R * (0.4 + eo * 0.9), R * (0.24 + eo * 0.55), 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
        c.strokeStyle = '#fff9df'; c.lineWidth = 3 * q + 1;
        c.beginPath(); c.ellipse(0, 0, R * (0.4 + eo * 0.9) * 0.82, R * (0.24 + eo * 0.55) * 0.82, 0, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
        c.restore();
        c.save(); c.translate(ef.x, ef.y - 4); c.globalAlpha = q * 0.95; shield(c, 22 * K * (0.7 + 0.4 * eo)); c.restore();
        return true;
      }
      case 'quake': {
        const R = (ef.r || 70) * K;
        c.save(); c.translate(ef.x, ef.y);
        // 바닥 균열
        c.globalAlpha = Math.min(1, q * 1.6); c.strokeStyle = '#2a1208'; c.lineWidth = 5 * q + 1.5; c.lineCap = 'round';
        for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + 0.2; c.beginPath(); c.moveTo(Math.cos(a) * R * 0.15, Math.sin(a) * R * 0.1); c.lineTo(Math.cos(a) * R * (0.4 + 0.5 * eo) + 6, Math.sin(a) * R * 0.3 * (0.4 + 0.5 * eo)); c.lineTo(Math.cos(a) * R * (0.6 + 0.6 * eo) - 4, Math.sin(a) * R * 0.36 * (0.4 + 0.6 * eo)); c.stroke(); }
        // 용암 불꽃
        c.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, d = R * 0.5 * eo; glow(c, Math.cos(a) * d, Math.sin(a) * d * 0.45, R * 0.36, `rgba(255,${170 - k * 10},60,${0.65 * q})`, 'rgba(255,60,10,0)'); }
        // 잔해
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = q; c.fillStyle = '#5a4030';
        for (let k = 0; k < 6; k++) { const a = k * 1.1, d = R * (0.3 + eo * 0.8); c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d * 0.6 - eo * 20 * K, 4.5 * K * q + 1, 0, TAU); c.fill(); }
        c.restore(); return true;
      }
      case 'beam': {
        // 기관총 탄막이 한 줄기로 쏟아진다
        const x = ef.x, yTop = ef.y - 380, yBot = ef.y;
        c.save();
        for (let k = 0; k < 6; k++) {
          const ph = ((t || 0) * 3.2 + k / 6) % 1, y = yBot - (yBot - yTop) * ph;
          c.save(); c.translate(x + Math.sin(k * 2 + (t || 0) * 8) * 4, y); c.rotate(-Math.PI / 2);
          c.globalAlpha = Math.min(1, 1.4 - ph); bullet(c, 30 * K, null, 0.9 * K); c.restore();
        }
        c.restore(); return true;
      }
      case 'starigil': {
        const R = (ef.r || 40) * K;
        c.save(); c.translate(ef.x, ef.y); c.rotate((t || 0) * 1.2); c.globalAlpha = q * 0.95; c.globalCompositeOperation = 'lighter';
        c.strokeStyle = '#e2b6ff'; c.lineWidth = 2.4; c.shadowColor = '#b47cff'; c.shadowBlur = 12;
        c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, R * 0.72, 0, TAU); c.stroke();
        for (let k = 0; k < 5; k++) { const a0 = k * TAU / 5, a1 = (k + 2) * TAU / 5; c.beginPath(); c.moveTo(Math.cos(a0) * R * 0.72, Math.sin(a0) * R * 0.72); c.lineTo(Math.cos(a1) * R * 0.72, Math.sin(a1) * R * 0.72); c.stroke(); }
        c.fillStyle = '#fff3c4'; star(c, 0, 0, 4, R * 0.42, R * 0.12, 0.4); c.fill();
        c.restore(); return true;
      }
      case 'swing': {
        // 평타 무기 휘두름 궤적 (영웅별 무기 형태)
        const k = ef.kind, prog = Math.sin(p * Math.PI);
        c.save(); c.translate(ef.x, ef.y); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, q * 1.8 + 0.25);
        const col = ef.col || '#ffd166';
        if (k === 'popo') {
          // 활시위를 팽기며 초록 바람 아크
          c.strokeStyle = '#d8ffb0'; c.lineWidth = 4 * q + 1; c.shadowColor = col; c.shadowBlur = 10;
          c.beginPath(); c.arc(0, -10, 26 + 18 * prog, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
          c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); c.arc(0, -10, 20 + 12 * prog, Math.PI * 1.2, Math.PI * 1.8); c.stroke();
        } else if (k === 'momo' || k === 'seoli' || k === 'mello' || k === 'kongi') {
          // 마법진이 발밑에서 번쩍
          c.strokeStyle = col; c.lineWidth = 3; c.shadowColor = col; c.shadowBlur = 12;
          c.beginPath(); c.ellipse(0, -2, 22 + 16 * prog, 8 + 6 * prog, 0, 0, TAU); c.stroke();
          c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; hexPath(c, 0, -16 - 6 * prog, 10 + 8 * prog, p * 3); c.stroke();
        } else if (k === 'tori') {
          hammer(c, 22, -0.5 + p * 1.2); c.restore(); return true;
        } else if (k === 'gomdol') {
          c.save(); c.translate(0, -14); shield(c, 20); c.restore();
          c.strokeStyle = '#ffe066'; c.lineWidth = 4 * q + 1; c.beginPath(); c.arc(0, -14, 24 + 16 * prog, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
        } else if (k === 'koko') {
          c.save(); c.translate(10, -24); c.rotate(-0.5); bullet(c, 26, p * 0.3, 1.1); c.restore();
        } else if (k === 'nabi') {
          c.save(); c.translate(6, -26 - 10 * prog); shuriken(c, 12 + 4 * prog, p * 14, '#cbb6f5'); c.restore();
        } else if (k === 'ppiyo') {
          c.save(); c.translate(6, -18); c.rotate(-Math.PI / 2 + 0.2); holySpear(c, 34, '#ffe14d'); c.restore();
        } else {
          // 검 계열: 두꺼운 초승달 칼날 궤적
          c.rotate(-0.3 + p * 0.6);
          bladeArc(c, 28 + 22 * prog, -1.05, 0.55, 12 * q + 3, col, '#fff3c4', 0.95);
          c.save(); c.rotate(0.55); bladeArc(c, 26 + 16 * prog, -0.8, 0.4, 7 * q + 2, '#ffffff', col, 0.85); c.restore();
        }
        c.restore(); return true;
      }
      /* ---- 액티브(탭) 스킬 전용 대형 연출 ---- */
      case 'act_luna': {
        const y0 = ef.y, y1 = ef.y - 240 * K;
        c.save();
        // 앞으로 튀어나가는 잔상 + 거대 황금 십자/초승달 검기
        const cy = y0 + (y1 - y0) * eo;
        c.globalAlpha = q;
        c.save(); c.translate(ef.x, y0 - 14); c.globalCompositeOperation = 'lighter';
        glow(c, 0, 0, 70 * K, 'rgba(255,230,140,.55)', 'rgba(255,170,40,0)');
        c.restore();
        c.save(); c.translate(ef.x, cy); c.rotate(0.0); c.globalCompositeOperation = 'lighter';
        // 거대 초승달 2겹
        bladeArc(c, 104 * K * (0.7 + 0.35 * eo), -Math.PI * 0.95, -Math.PI * 0.05, 34 * K * q + 8, '#e08a20', '#ffd166', q);
        bladeArc(c, 84 * K * (0.7 + 0.35 * eo), -Math.PI * 0.9, -Math.PI * 0.1, 18 * K * q + 4, '#ffffff', '#fff3c4', q);
        // 세로 십자 참격
        c.save(); c.rotate(Math.PI / 2); bladeArc(c, 130 * K * eo, -0.5, 0.5, 26 * K * q + 6, '#ffd166', '#ffffff', q * 0.95); c.restore();
        c.restore();
        // 충격파 링
        c.save(); c.translate(ef.x, cy + 30 * K); c.globalCompositeOperation = 'lighter'; c.globalAlpha = q * 0.9;
        c.strokeStyle = '#ffe066'; c.lineWidth = 6 * q + 1; c.shadowColor = '#ffd166'; c.shadowBlur = 16;
        c.beginPath(); c.ellipse(0, 0, 90 * K * (0.3 + eo), 28 * K * (0.3 + eo), 0, 0, TAU); c.stroke();
        c.restore();
        // 금빛 불꽃 파편
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = q;
        for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, d = 100 * K * (0.3 + eo); c.fillStyle = k % 2 ? '#fff6c8' : '#ffb347'; c.beginPath(); c.arc(ef.x + Math.cos(a) * d * 0.7, cy + Math.sin(a) * d * 0.5, 2.6 * K, 0, TAU); c.fill(); }
        c.restore(); c.restore(); return true;
      }
      case 'act_popo': {
        // 하늘에서 떨어지는 에메랄드 5연발 관통 화살비
        c.save();
        for (let k = 0; k < 5; k++) {
          const px = ef.x + (k - 2) * ef.spread / 4, delay = k * 0.09;
          const pp = Math.max(0, Math.min(1, (p - delay) / (1 - delay * 4)));
          if (p < delay) continue;
          const sy = -40, ey = ef.y + 8, y = sy + (ey - sy) * pp;
          // 하늘의 초록 조준 광선
          c.save(); c.globalAlpha = 0.3 * q; c.strokeStyle = '#b8ff8a'; c.lineWidth = 1.5; c.setLineDash([5, 7]); c.beginPath(); c.moveTo(px, sy); c.lineTo(px, ey); c.stroke(); c.setLineDash([]); c.restore();
          // 바람 소용돌이 궤적
          c.save(); c.globalAlpha = 0.8 * (1 - pp * 0.5); c.strokeStyle = '#9cff6b'; c.lineWidth = 2; c.lineCap = 'round';
          for (let j = 0; j < 3; j++) { const oy = y - 30 - j * 28; c.beginPath(); c.moveTo(px - 8 + j * 3, oy); c.quadraticCurveTo(px + 14, oy - 12, px + 2, oy - 26); c.stroke(); }
          c.restore();
          // 실제 화살 (아래로 향함)
          c.save(); c.translate(px, y); c.rotate(Math.PI / 2); arrow(c, 46 * K, '#8dff5a', 80 * K, pp * 4); c.restore();
        }
        c.restore(); return true;
      }
      case 'act_momo': {
        // 적 위에 보라 마법진이 열리고 거대 별빛 유성 낙하
        const R = ef.r * K;
        c.save(); c.translate(ef.x, ef.y + 6);
        c.save(); c.rotate((t || 0) * 2); c.globalAlpha = 0.4 + 0.5 * Math.min(1, p * 2); c.strokeStyle = '#d9a8ff'; c.lineWidth = 3; c.shadowColor = '#b47cff'; c.shadowBlur = 14;
        c.beginPath(); c.ellipse(0, 0, R * 0.95, R * 0.36, 0, 0, TAU); c.stroke();
        for (let k = 0; k < 2; k++) { hexPath(c, 0, 0, R * (0.74 - k * 0.2), k * 0.52); c.stroke(); }
        c.restore();
        // 마법진 기둥
        const beamA = Math.min(1, p * 2.5) * (p > 0.72 ? (1 - p) / 0.28 : 1);
        c.globalAlpha = 0.35 * beamA; const g = c.createLinearGradient(0, -R * 2.6, 0, 0); g.addColorStop(0, 'rgba(200,140,255,0)'); g.addColorStop(1, 'rgba(230,190,255,.9)'); c.fillStyle = g;
        c.fillRect(-R * 0.28, -R * 2.6, R * 0.56, R * 2.6);
        c.restore();
        if (p < 0.78) {
          const pp = Math.min(1, p / 0.78), pe = Math.pow(pp, 1.15);
          const sx = ef.x + R * 1.5 * Math.pow(1 - pp, 1.6), sy = ef.y - R * 2.8 + (ef.y - (ef.y - R * 2.8)) * pe;
          c.save(); c.translate(sx, sy); c.rotate(1.0 + pp * 2);
          c.globalCompositeOperation = 'lighter';
          // 별빛 유성 꼬리 (보라→마젠타→골드)
          for (let k = 0; k < 4; k++) {
            const tl = R * (2.2 - k * 0.3); const tg = c.createLinearGradient(0, 0, tl, -tl * 0.7);
            tg.addColorStop(0, k % 2 ? 'rgba(255,230,150,.95)' : 'rgba(255,150,240,.9)'); tg.addColorStop(0.4, 'rgba(200,110,255,.65)'); tg.addColorStop(1, 'rgba(110,60,255,0)');
            c.fillStyle = tg; c.beginPath(); c.moveTo(0, -R * 0.24); c.quadraticCurveTo(tl * 0.5, -tl * 0.2, tl, -tl * 0.5); c.quadraticCurveTo(tl * 0.45, tl * 0.12, 0, R * 0.24); c.closePath(); c.fill();
          }
          c.globalCompositeOperation = 'source-over';
          meteorRock(c, R * 0.42, pp * 6, false, pp);
          c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 0, 0, R * 0.7, 'rgba(255,240,200,.55)', 'rgba(190,110,255,0)'); c.restore();
          c.restore();
        }
        return true;
      }
      case 'act_seoli': {
        // 바닥에서 솟구치는 거대 빙결 크리스탈 가시
        const R = ef.r * K;
        c.save(); c.translate(ef.x, ef.y + R * 0.3);
        // 서리 안개
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = q * 0.8;
        glow(c, 0, 0, R * 1.3, 'rgba(170,235,255,.5)', 'rgba(80,160,255,0)'); c.restore();
        const spikes = [[-0.85, 1.3, 2.0, 0.0], [-0.5, 1.6, 2.5, 0.06], [0.05, 1.7, 3.0, 0.0], [0.55, 1.55, 2.5, 0.05], [0.9, 1.25, 1.9, 0.1], [-0.22, 1.3, 2.0, 0.14], [0.32, 1.32, 1.9, 0.12]];
        spikes.forEach((s, i) => {
          const rise = Math.max(0, Math.min(1, p * 2.4 - s[3] * 3));
          const fall = p > 0.8 ? 1 - (p - 0.8) / 0.2 : 1;
          if (rise <= 0) return;
          c.save(); c.translate(s[0] * R, 0); c.rotate((i % 2 ? 1 : -1) * 0.10);
          c.globalAlpha = Math.min(1, rise * 1.5) * (0.55 + 0.45 * fall);
          crystalShard(c, R * 0.34 * s[1], R * s[2] * rise * (0.6 + 0.4 * fall) * 0.72, i % 2 ? '#eafcff' : '#9fe0ff');
          c.restore();
        });
        // 비산 얼음 조각
        if (p > 0.55) {
          c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = (1 - p) * 2;
          for (let k = 0; k < 16; k++) { const a = k * 0.45, d = R * (0.4 + (p - 0.55) * 2.4); c.fillStyle = k % 2 ? '#ffffff' : '#a8ecff'; c.save(); c.translate(Math.cos(a) * d, -Math.abs(Math.sin(a)) * d - 10); c.rotate(k + p * 10); c.beginPath(); c.moveTo(0, -5); c.lineTo(4, 3); c.lineTo(-4, 3); c.closePath(); c.fill(); c.restore(); }
          c.restore();
        }
        c.restore(); return true;
      }
      case 'act_tori': {
        // 거대 불꽃 망치 내려찍기 + 균열 + 화염 기둥
        const R = ef.r * K;
        c.save(); c.translate(ef.x, ef.y);
        if (p < 0.45) {
          const d = p / 0.45;
          c.save(); c.translate(0, -R * 2.6 + R * 2.3 * (d * d)); c.rotate(0.2 - d * 0.3);
          c.globalCompositeOperation = 'lighter'; glow(c, 0, 0, R * 1.2, 'rgba(255,150,60,.55)', 'rgba(255,60,10,0)');
          c.globalCompositeOperation = 'source-over'; hammer(c, R * 0.95, 0);
          c.restore();
        } else {
          const q2 = (p - 0.45) / 0.55;
          c.save(); c.globalAlpha = 1 - q2; c.strokeStyle = '#2a1208'; c.lineWidth = 6 * (1 - q2) + 2; c.lineCap = 'round';
          for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * R * 0.6, Math.sin(a) * R * 0.25); c.lineTo(Math.cos(a + 0.15) * R, Math.sin(a + 0.1) * R * 0.36); c.stroke(); }
          c.globalCompositeOperation = 'lighter';
          for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, dd = R * 0.55; glow(c, Math.cos(a) * dd, Math.sin(a) * dd * 0.5 - q2 * 40, R * 0.42 * (1 - q2 * 0.5), `rgba(255,${180 - k * 10},60,${0.8 * (1 - q2)})`, 'rgba(255,60,10,0)'); }
          c.restore();
        }
        c.restore(); return true;
      }
      case 'act_thunder': {
        // 하늘에서 내리꽂히는 3갈래 거대 번개
        c.save();
        const cols = ef.strikes || [];
        cols.forEach((sx, k) => {
          const delay = k * 0.12, pp = Math.max(0, Math.min(1, (p - delay) / (1 - delay)));
          if (p < delay) return;
          const pts = [{ x: sx + 24, y: 0 }];
          const segs = 6;
          for (let i = 1; i <= segs; i++) { const tt = i / segs; pts.push({ x: sx + 24 + (sx - (sx + 24)) * tt + (i % 2 ? 1 : -1) * (14 + (i * 7) % 12), y: ef.y * tt }); }
          pts[pts.length - 1] = { x: sx, y: ef.y };
          lightning(c, pts, Math.min(1, (1 - pp) * 2.2), k % 2 ? '#9fe4ff' : '#ffe14d', 34 * K, k);
          // 바닥 섬광
          c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, (1 - pp) * 2);
          glow(c, sx, ef.y, 60 * K, 'rgba(255,245,190,.9)', 'rgba(120,190,255,0)');
          c.strokeStyle = '#fff6c0'; c.lineWidth = 2.2;
          for (let j = 0; j < 6; j++) { const a = -Math.PI * (0.08 + j * 0.17); c.beginPath(); c.moveTo(sx, ef.y); c.lineTo(sx + Math.cos(a) * 34 * K, ef.y + Math.sin(a) * 20 * K); c.stroke(); }
          c.restore();
        });
        c.restore(); return true;
      }
      case 'act_nabi': {
        // 수리검 폭풍: 3개의 거대 수리검이 팬 모양으로 회전 비행
        c.save(); c.translate(ef.x, ef.y);
        for (let k = 0; k < 5; k++) {
          const a = -Math.PI / 2 + (k - 2) * 0.42, d = 220 * K * eo, sz = (26 - Math.abs(k - 2) * 3) * K;
          const px = Math.cos(a) * d, py = Math.sin(a) * d;
          c.save(); c.globalAlpha = q * 1.1; c.translate(px, py); c.rotate(p * 7 + k);
          c.strokeStyle = 'rgba(180,140,255,.5)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, sz * 1.6, 0, TAU); c.stroke();
          shuriken(c, sz, 0, '#c3b0f5'); c.restore();
        }
        c.restore(); return true;
      }
      case 'act_kongi': {
        // 독 유리병 3개 투척 → 초록 독안개 확산
        c.save(); c.translate(ef.x, ef.y);
        for (let k = 0; k < 3; k++) {
          const a = -Math.PI / 2 + (k - 1) * 0.5, d = 190 * K * eo;
          c.save(); c.globalAlpha = q; c.translate(Math.cos(a) * d, Math.sin(a) * d);
          if (p < 0.6) { c.rotate(p * 12 + k); flask(c, 26 * K); }
          else { c.globalCompositeOperation = 'lighter'; glow(c, 0, 0, 56 * K, 'rgba(130,240,110,.55)', 'rgba(40,150,60,0)'); }
          c.restore();
        }
        c.restore(); return true;
      }
      case 'act_gomdol': {
        // 황금 방패 밀쳐내기 성광 폭풍
        c.save(); c.translate(ef.x, ef.y);
        const R = 150 * K;
        c.save(); c.globalCompositeOperation = 'lighter';
        c.globalAlpha = q; c.strokeStyle = '#ffe066'; c.lineWidth = 12 * q + 3; c.shadowColor = '#ffd166'; c.shadowBlur = 20;
        for (let k = 0; k < 2; k++) { c.beginPath(); c.arc(0, 0, R * (0.3 + 0.8 * eo) - k * 20, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); }
        c.restore();
        c.save(); c.translate(0, -110 * K * eo); c.globalAlpha = q; shield(c, 54 * K);
        c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 0, 0, 80 * K, 'rgba(255,240,180,.6)', 'rgba(255,200,80,0)'); c.restore(); c.restore();
        for (let k = 0; k < 12; k++) { const a = -Math.PI / 2 + (k - 5.5) * 0.24, d = R * (0.3 + eo * 0.8); c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d); c.rotate(a + Math.PI / 2); glow(c, 0, 0, 16 * K, `rgba(255,240,180,${q})`, 'rgba(255,200,80,0)'); c.restore(); }
        c.restore(); return true;
      }
      case 'act_mello': {
        // 하프 음파 폭풍: 음표 · 음파링
        c.save(); c.translate(ef.x, ef.y);
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = q * 0.9;
        for (let k = 0; k < 4; k++) { c.strokeStyle = k % 2 ? '#ffd166' : '#ffb0d8'; c.lineWidth = 4 * q + 1.2; c.shadowColor = '#ffb0d8'; c.shadowBlur = 12; c.beginPath(); c.ellipse(0, -10, 34 + k * 30 + eo * 120, 14 + k * 10 + eo * 28, 0, Math.PI, TAU); c.stroke(); }
        c.restore();
        c.globalAlpha = q * 1.2;
        for (let k = 0; k < 10; k++) { const a = -Math.PI + (k / 9) * Math.PI, d = 60 + eo * 210; c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d * 0.7 - 12); c.rotate(Math.sin(p * 12 + k) * 0.25); note(c, 14 * K, k % 2 ? 2 : 1, k % 2 ? '#ffd166' : '#ffb0d8', 1); c.restore(); }
        c.restore(); return true;
      }
      case 'act_tsubaki': {
        // 벚꽃 폭풍 + 일섬
        c.save(); c.translate(ef.x, ef.y);
        // 벚꽃 소용돌이
        for (let k = 0; k < 40; k++) {
          const a = k * 0.42 + p * 7, d = (40 + (k * 13) % 150) * (0.4 + eo * 0.8), sz = (5 + (k % 5)) * K * (0.7 + 0.5 * q);
          petal(c, Math.cos(a) * d, Math.sin(a) * d * 0.85 - eo * 24, sz, a + p * 8 + k, k % 4 ? (k % 2 ? '#ffb7d5' : '#ffd0e2') : '#ffffff', Math.min(1, q * 1.4));
        }
        // 분홍 칼날 궤적
        c.save(); c.globalCompositeOperation = 'lighter'; c.rotate(-0.6);
        bladeArc(c, 60 + 150 * eo, -0.6, 0.6, 26 * K * q + 4, '#ff6f9e', '#ffe1ee', q);
        c.restore(); c.restore(); return true;
      }
      case 'act_koko': {
        // 기관포 탄막: 총구 화염 + 황동 총알 + 연기
        c.save(); c.translate(ef.x, ef.y);
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = q * 0.9;
        c.save(); c.rotate(-Math.PI / 2); glow(c, 0, 0, 46 * K, 'rgba(255,220,130,.8)', 'rgba(255,120,40,0)'); c.restore();
        c.restore();
        for (let k = 0; k < 22; k++) {
          const ph = ((k / 22) + p * 1.3) % 1, x = (Math.sin(k * 12.9) * 52) * K * (0.4 + ph * 0.6), y = -ph * 330 * K;
          c.save(); c.translate(x, y); c.rotate(-Math.PI / 2 + Math.sin(k) * 0.14);
          c.globalAlpha = Math.min(1, (1 - ph) * 1.8); bullet(c, 28 * K, (k % 5) / 20, 0.95 * K);
          c.restore();
        }
        // 총알 궤적 연기 기둥
        c.save(); c.globalAlpha = q * 0.5; c.fillStyle = '#d8dce8';
        for (let k = 0; k < 8; k++) { c.beginPath(); c.arc(Math.sin(k * 2) * 22, -40 - k * 26, 13 - k * 0.9, 0, TAU); c.fill(); }
        c.restore(); c.restore(); return true;
      }
      default: return false;
    }
  }

  window.SBProj = {
    fx, arrow, bladeArc, meteorRock, crystalShard, lightning, bullet, shuriken, hammer, fireball, petal,
    holySpear, note, bomb, flask, sawblade, tornado, holySword, shield, slashBurst, glow, star, rr
  };
})();
