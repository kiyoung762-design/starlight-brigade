/* 별빛 용병단 — Web Audio SFX synth + BGM controller (no external audio libs) */
(function () {
  'use strict';

  const BGM_VOL = 0.5;
  const DUCK_VOL = 0.16;

  class SBAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.noiseBuf = null;
      this.sfxOn = true;
      this.bgmEnabled = true;
      this.lastHit = 0;
      this.lastArrow = 0;
      this.lastIce = 0;
      this.ducked = false;
      this.bgm = new Audio('assets/bgm-starlight.mp3');
      this.bgm.loop = true;
      this.bgm.preload = 'auto';
      this.bgm.volume = 0;
      this.bgmPlaying = false;
      this.bgmAutoPaused = false;
      this.bgm.addEventListener('error', () => { /* silent-safe if audio missing */ });
    }

    init() {
      if (this.ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.55;
        this.master.connect(this.ctx.destination);
        const len = Math.floor(this.ctx.sampleRate * 1.5);
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      } catch (e) { this.ctx = null; }
    }

    resume() {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        try { this.ctx.resume(); } catch (e) {}
      }
    }

    now() { return this.ctx ? this.ctx.currentTime : 0; }

    tone(opt) {
      if (!this.ctx || !this.sfxOn) return;
      const t0 = this.now() + (opt.delay || 0);
      const dur = opt.dur || 0.15;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = opt.type || 'sine';
      osc.frequency.setValueAtTime(opt.freq, t0);
      if (opt.to) {
        if (opt.linear) osc.frequency.linearRampToValueAtTime(opt.to, t0 + dur);
        else osc.frequency.exponentialRampToValueAtTime(Math.max(20, opt.to), t0 + dur);
      }
      const vol = opt.vol == null ? 0.15 : opt.vol;
      const att = opt.attack == null ? 0.004 : opt.attack;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + att);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      if (opt.lp) {
        const f = this.ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = opt.lp;
        g.connect(f); f.connect(this.master);
      } else {
        g.connect(this.master);
      }
      osc.start(t0);
      osc.stop(t0 + dur + 0.03);
    }

    noise(opt) {
      if (!this.ctx || !this.sfxOn) return;
      const t0 = this.now() + (opt.delay || 0);
      const dur = opt.dur || 0.12;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const f = this.ctx.createBiquadFilter();
      f.type = opt.type || 'lowpass';
      f.frequency.setValueAtTime(opt.freq || 800, t0);
      if (opt.toFreq) f.frequency.exponentialRampToValueAtTime(Math.max(40, opt.toFreq), t0 + dur);
      f.Q.value = opt.q || 0.9;
      const g = this.ctx.createGain();
      const vol = opt.vol == null ? 0.12 : opt.vol;
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(f); f.connect(g); g.connect(this.master);
      src.start(t0);
      src.stop(t0 + dur + 0.03);
    }

    /* ---------- game SFX ---------- */
    summon() {
      if (!this.ctx || !this.sfxOn) return;
      this.tone({ freq: 480, to: 880, dur: 0.12, type: 'triangle', vol: 0.11 });
      this.tone({ freq: 1174, delay: 0.05, dur: 0.14, type: 'sine', vol: 0.06 });
      this.noise({ dur: 0.12, vol: 0.04, type: 'highpass', freq: 5000 });
    }

    // star: 2..5 — ever higher chords for higher merge tiers
    merge(star) {
      if (!this.ctx || !this.sfxOn) return;
      const chords = {
        2: [523.25, 659.25, 783.99],
        3: [587.33, 739.99, 880.0, 1174.66],
        4: [659.25, 783.99, 987.77, 1318.51, 1567.98],
        5: [783.99, 987.77, 1174.66, 1567.98, 1975.53, 2349.32]
      };
      const notes = chords[star] || chords[2];
      notes.forEach((f, i) => {
        this.tone({ freq: f, delay: i * 0.055, dur: 0.42, type: 'triangle', vol: 0.115, attack: 0.01 });
        this.tone({ freq: f * 2, delay: i * 0.055, dur: 0.3, type: 'sine', vol: 0.045 });
      });
      this.noise({ delay: 0.08, dur: 0.4, vol: 0.045, type: 'highpass', freq: 5200 });
      if (star >= 4) {
        this.tone({ freq: 1318.51, delay: 0.32, dur: 0.5, type: 'sine', vol: 0.06 });
        this.tone({ freq: 1975.53, delay: 0.38, dur: 0.5, type: 'sine', vol: 0.05 });
      }
    }

    slash() {
      if (!this.sfxOn) return;
      this.noise({ dur: 0.14, vol: 0.09, type: 'bandpass', freq: 2400, toFreq: 700, q: 1.2 });
      this.tone({ freq: 660, to: 220, dur: 0.1, type: 'triangle', vol: 0.05 });
    }

    arrow() {
      if (!this.ctx || !this.sfxOn) return;
      const n = this.now();
      if (n - this.lastArrow < 0.05) return;
      this.lastArrow = n;
      this.tone({ freq: 1100, to: 520, dur: 0.05, type: 'triangle', vol: 0.045 });
      this.noise({ dur: 0.04, vol: 0.03, type: 'highpass', freq: 3000 });
    }

    meteorFall() {
      if (!this.ctx || !this.sfxOn) return;
      this.tone({ freq: 420, to: 90, dur: 0.34, type: 'sine', vol: 0.05 });
      this.noise({ dur: 0.34, vol: 0.04, type: 'bandpass', freq: 500, toFreq: 1600, q: 1.1 });
    }

    explosion() {
      if (!this.ctx || !this.sfxOn) return;
      this.noise({ dur: 0.32, vol: 0.16, type: 'lowpass', freq: 1100, toFreq: 110 });
      this.tone({ freq: 130, to: 42, dur: 0.3, type: 'sine', vol: 0.13 });
    }

    ice() {
      if (!this.ctx || !this.sfxOn) return;
      const n = this.now();
      if (n - this.lastIce < 0.06) return;
      this.lastIce = n;
      this.tone({ freq: 1760, to: 1320, dur: 0.09, type: 'triangle', vol: 0.055 });
      this.noise({ dur: 0.08, vol: 0.035, type: 'highpass', freq: 6000 });
    }

    zap() {
      if (!this.ctx || !this.sfxOn) return;
      this.tone({ freq: 1900, to: 320, dur: 0.09, type: 'sawtooth', vol: 0.05, lp: 3200 });
      this.noise({ dur: 0.06, vol: 0.05, type: 'bandpass', freq: 2600, q: 1.6 });
    }

    hit() {
      if (!this.ctx || !this.sfxOn) return;
      const n = this.now();
      if (n - this.lastHit < 0.055) return;
      this.lastHit = n;
      this.noise({ dur: 0.04, vol: 0.055, type: 'bandpass', freq: 1500 + Math.random() * 600, q: 1.4 });
      this.tone({ freq: 230 + Math.random() * 60, to: 120, dur: 0.05, type: 'square', vol: 0.028 });
    }

    crit() {
      if (!this.ctx || !this.sfxOn) return;
      this.tone({ freq: 1568, dur: 0.09, type: 'triangle', vol: 0.07 });
      this.tone({ freq: 2093, dur: 0.07, type: 'sine', vol: 0.04 });
    }

    pop() {
      if (!this.ctx || !this.sfxOn) return;
      this.tone({ freq: 520 + Math.random() * 160, to: 150, dur: 0.11, type: 'square', vol: 0.05 });
      this.noise({ dur: 0.07, vol: 0.05, type: 'lowpass', freq: 900, toFreq: 250 });
    }

    bossHorn() {
      if (!this.ctx || !this.sfxOn) return;
      for (let i = 0; i < 2; i++) {
        const base = i === 0 ? 98 : 130.81;
        this.tone({ freq: base, to: base * 1.06, delay: i * 0.46, dur: 0.5, type: 'sawtooth', vol: 0.1, lp: 760, attack: 0.04 });
        this.tone({ freq: base * 2, to: base * 2.1, delay: i * 0.46, dur: 0.5, type: 'sawtooth', vol: 0.05, lp: 1200, attack: 0.04 });
      }
    }

    wallHit() {
      if (!this.ctx || !this.sfxOn) return;
      this.noise({ dur: 0.18, vol: 0.14, type: 'lowpass', freq: 620, toFreq: 120 });
      this.tone({ freq: 150, to: 55, dur: 0.2, type: 'sawtooth', vol: 0.1, lp: 600 });
    }

    blessingOpen() {
      if (!this.ctx || !this.sfxOn) return;
      [523.25, 659.25, 783.99, 987.77, 1174.66].forEach((f, i) => {
        this.tone({ freq: f, delay: i * 0.06, dur: 0.4, type: 'triangle', vol: 0.09 });
      });
    }

    blessingPick() {
      if (!this.ctx || !this.sfxOn) return;
      [1046.5, 1318.51, 1567.98].forEach((f, i) => {
        this.tone({ freq: f, delay: i * 0.05, dur: 0.3, type: 'triangle', vol: 0.09 });
      });
    }

    waveClear() {
      if (!this.ctx || !this.sfxOn) return;
      [659.25, 880.0, 1046.5].forEach((f, i) => {
        this.tone({ freq: f, delay: i * 0.085, dur: 0.26, type: 'triangle', vol: 0.085 });
      });
    }

    ult() {
      if (!this.ctx || !this.sfxOn) return;
      this.tone({ freq: 180, to: 1500, dur: 0.45, type: 'sawtooth', vol: 0.05, lp: 3200, linear: true });
      this.noise({ delay: 0.42, dur: 0.5, vol: 0.2, type: 'lowpass', freq: 1800, toFreq: 120 });
      this.tone({ freq: 95, delay: 0.42, dur: 0.5, type: 'sine', vol: 0.2 });
      [261.63, 392.0, 523.25, 783.99].forEach((f, i) => {
        this.tone({ freq: f, delay: 0.44 + i * 0.03, dur: 0.8, type: 'triangle', vol: 0.1, attack: 0.02 });
      });
    }

    victory() {
      if (!this.ctx || !this.sfxOn) return;
      [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
        this.tone({ freq: f, delay: i * 0.11, dur: 0.42, type: 'triangle', vol: 0.11 });
        this.tone({ freq: f * 0.5, delay: i * 0.11, dur: 0.4, type: 'sine', vol: 0.06 });
      });
    }

    defeat() {
      if (!this.ctx || !this.sfxOn) return;
      [440, 392, 349.23, 293.66, 220, 164.81].forEach((f, i) => {
        this.tone({ freq: f, delay: 0.1 + i * 0.17, dur: 0.42, type: 'sawtooth', vol: 0.075, lp: 1100 });
      });
      this.tone({ freq: 73.42, delay: 1.0, dur: 0.9, type: 'sine', vol: 0.16 });
    }

    coin() {
      if (!this.ctx || !this.sfxOn) return;
      this.tone({ freq: 1318.51, dur: 0.07, type: 'triangle', vol: 0.05 });
      this.tone({ freq: 1760, delay: 0.05, dur: 0.1, type: 'triangle', vol: 0.05 });
    }

    deny() {
      if (!this.ctx || !this.sfxOn) return;
      this.tone({ freq: 170, to: 120, dur: 0.16, type: 'square', vol: 0.07, lp: 900 });
    }

    select() {
      if (!this.ctx || !this.sfxOn) return;
      this.tone({ freq: 740, to: 980, dur: 0.07, type: 'triangle', vol: 0.07 });
    }

    start() {
      if (!this.ctx || !this.sfxOn) return;
      [392, 523.25, 659.25, 783.99].forEach((f, i) => {
        this.tone({ freq: f, delay: i * 0.07, dur: 0.34, type: 'triangle', vol: 0.09 });
      });
    }

    /* ---------- v3.6 캡슐 머신 기계식 사운드 ---------- */
    // 찰칵! 드르르륵! — 톱니가 한 칸씩 걸리는 래칫(ratchet) 클릭 연타
    ratchet(ticks) {
      if (!this.ctx || !this.sfxOn) return;
      const n = ticks || 12;
      for (let i = 0; i < n; i++) {
        const dl = i * 0.062;
        this.noise({ delay: dl, dur: 0.028, type: 'bandpass', freq: 2600 + (i % 2) * 700, q: 2.2, vol: 0.075 });
        this.tone({ freq: 190 + (i % 4) * 46, to: 70, delay: dl, dur: 0.04, type: 'square', vol: 0.045, attack: 0.001 });
        this.tone({ freq: 900 + (i % 3) * 220, delay: dl, dur: 0.02, type: 'triangle', vol: 0.03 });
      }
      // 마지막 '찰칵' — 낮게 한 번 찍어 준다
      this.tone({ freq: 140, to: 60, delay: n * 0.062, dur: 0.09, type: 'square', vol: 0.06 });
      this.noise({ delay: n * 0.062, dur: 0.05, type: 'lowpass', freq: 900, vol: 0.09 });
    }

    // 통! 통! 데구르르 — 캡슐이 배출구에서 굴러 떨어지는 둔탁한 통 소리
    capsuleRoll() {
      if (!this.ctx || !this.sfxOn) return;
      const hits = [0, 0.22, 0.4, 0.53];
      hits.forEach((dl, i) => {
        const k = 1 - i * 0.16;
        this.tone({ freq: 240 * k + 60, to: 90, delay: dl, dur: 0.11, type: 'sine', vol: 0.16 * k });
        this.noise({ delay: dl, dur: 0.05, type: 'lowpass', freq: 700, vol: 0.09 * k });
      });
    }

    // 쩍! — 캡슐이 반으로 갈라지는 소리
    capsuleCrack() {
      if (!this.ctx || !this.sfxOn) return;
      this.noise({ dur: 0.09, type: 'highpass', freq: 1800, vol: 0.14 });
      this.tone({ freq: 1300, to: 320, dur: 0.16, type: 'triangle', vol: 0.12 });
      this.tone({ freq: 523.25, delay: 0.08, dur: 0.3, type: 'sine', vol: 0.08 });
      this.tone({ freq: 783.99, delay: 0.14, dur: 0.34, type: 'sine', vol: 0.07 });
    }

    /* ---------- BGM ---------- */
    setBgmEnabled(on) {
      this.bgmEnabled = !!on;
      if (!on) {
        this.bgmAutoPaused = false;
        this.bgm.pause();
      } else if (this.bgmPlaying && this.bgm.paused && !this.ducked) {
        this.bgmAutoPaused = false;
        const pr = this.bgm.play();
        if (pr && pr.catch) pr.catch(() => {});
      }
    }

    setSfxEnabled(on) { this.sfxOn = !!on; }

    startBgm() {
      this.bgmPlaying = true;
      this.bgmAutoPaused = false;
      if (!this.bgmEnabled) return;
      const pr = this.bgm.play();
      if (pr && pr.catch) pr.catch(() => {});
    }

    stopBgm() {
      this.bgmPlaying = false;
      this.bgm.pause();
    }

    duck(on) {
      this.ducked = !!on;
      if (!this.ducked && this.bgmAutoPaused && this.bgmPlaying && this.bgmEnabled) {
        this.bgmAutoPaused = false;
        const pr = this.bgm.play();
        if (pr && pr.catch) pr.catch(() => {});
      }
    }

    onHidden() {
      if (!this.bgm.paused) {
        this.bgmAutoPaused = true;
        this.bgm.pause();
      }
    }

    onVisible() {
      if (this.bgmAutoPaused && this.bgmPlaying && this.bgmEnabled && !this.ducked) {
        this.bgmAutoPaused = false;
        const pr = this.bgm.play();
        if (pr && pr.catch) pr.catch(() => {});
      }
    }

    update(dt) {
      const target = (this.bgmEnabled && this.bgmPlaying && !this.bgm.paused && !this.bgmAutoPaused)
        ? (this.ducked ? DUCK_VOL : BGM_VOL) : 0;
      const cur = this.bgm.volume;
      if (Math.abs(target - cur) > 0.002) {
        this.bgm.volume = Math.max(0, Math.min(1, cur + (target - cur) * Math.min(1, dt * 5)));
      }
    }

    snapshot() {
      return {
        bgmEnabled: this.bgmEnabled,
        bgmPlaying: !this.bgm.paused && this.bgmPlaying,
        bgmCurrentTime: Math.round(this.bgm.currentTime * 100) / 100,
        bgmVolume: Math.round(this.bgm.volume * 100) / 100,
        sfxOn: this.sfxOn,
        ctxState: this.ctx ? this.ctx.state : 'none'
      };
    }
  }

  window.SBAudio = SBAudio;
})();
