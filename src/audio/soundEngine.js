// Procedural Web Audio API Sound Engine for Office Breakout

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.musicInterval = null;
    this.isRage = false;
    this.isDucked = false;
    this.step = 0;

    // Load settings from localStorage
    const saved = this.loadSettings();
    this.musicEnabled = saved.musicEnabled;
    this.sfxEnabled = saved.sfxEnabled;
    this.volume = saved.volume;
  }

  loadSettings() {
    try {
      const raw = localStorage.getItem('office_breakout_audio');
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return { musicEnabled: true, sfxEnabled: true, volume: 0.6 };
  }

  saveSettings() {
    try {
      localStorage.setItem(
        'office_breakout_audio',
        JSON.stringify({
          musicEnabled: this.musicEnabled,
          sfxEnabled: this.sfxEnabled,
          volume: this.volume,
        })
      );
    } catch {
      // ignore
    }
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMusicEnabled(val) {
    this.musicEnabled = val;
    this.saveSettings();
    if (!val) this.stopMusic();
    else this.startMusic();
  }

  setSfxEnabled(val) {
    this.sfxEnabled = val;
    this.saveSettings();
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    this.saveSettings();
  }

  setRageMode(val) {
    this.isRage = val;
  }

  setDialogueDuck(val) {
    this.isDucked = val;
  }

  playTone(freq, duration, type = 'sine', gainVal = 0.2, slideTo = null) {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    const finalGain = gainVal * this.volume;
    gain.gain.setValueAtTime(finalGain, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playNoise(duration, filterFreq = 1000, gainVal = 0.2) {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx) return;

    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;

    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(gainVal * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
  }

  playFootstep(isRunning) {
    this.playTone(isRunning ? 140 : 100, 0.05, 'triangle', 0.08, 60);
  }

  playDash() {
    this.playTone(250, 0.18, 'sawtooth', 0.15, 650);
    this.playNoise(0.12, 1800, 0.1);
  }

  playPickup() {
    this.playTone(440, 0.08, 'sine', 0.18, 660);
    setTimeout(() => this.playTone(660, 0.1, 'sine', 0.15, 880), 60);
  }

  playCrumple() {
    this.playNoise(0.18, 2800, 0.22);
    setTimeout(() => this.playNoise(0.12, 3400, 0.18), 80);
  }

  playThrow() {
    this.playTone(320, 0.14, 'sine', 0.16, 140);
    this.playNoise(0.1, 1400, 0.1);
  }

  playPaperBonk() {
    this.playTone(220, 0.12, 'triangle', 0.28, 90);
    this.playNoise(0.08, 900, 0.15);
  }

  playSlap() {
    this.playNoise(0.12, 2200, 0.4);
    this.playTone(480, 0.15, 'sawtooth', 0.22, 120);
    setTimeout(() => this.playTone(600, 0.18, 'sine', 0.15, 300), 70);
  }

  playBossShout() {
    this.playTone(180, 0.25, 'sawtooth', 0.25, 110);
    setTimeout(() => this.playTone(220, 0.2, 'square', 0.2, 140), 120);
  }

  playDeskSlam() {
    this.playTone(95, 0.25, 'triangle', 0.4, 35);
    this.playNoise(0.2, 500, 0.35);
  }

  playCoworkerLaugh() {
    [520, 620, 560, 680].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.08, 'sine', 0.15, f + 80), i * 85);
    });
  }

  playPrinter() {
    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        this.playTone(300 + (i % 2) * 80, 0.09, 'square', 0.12);
        this.playNoise(0.08, 2500, 0.12);
      }, i * 110);
    }
  }

  playCoffee() {
    [523, 659, 784, 1046].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.1, 'triangle', 0.18), i * 65);
    });
  }

  playSarcasticRoast() {
    this.playTone(440, 0.12, 'triangle', 0.2, 580);
    setTimeout(() => this.playTone(580, 0.18, 'triangle', 0.18, 400), 110);
  }

  playRudeRoast() {
    this.playTone(240, 0.15, 'sawtooth', 0.24, 160);
    setTimeout(() => this.playTone(180, 0.22, 'sawtooth', 0.24, 110), 130);
  }

  playKeyType() {
    this.playTone(800 + Math.random() * 200, 0.03, 'square', 0.06);
  }

  playSend() {
    this.playTone(520, 0.09, 'sine', 0.2, 880);
  }

  playAchievement() {
    [523, 659, 784, 1046].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.18, 'sine', 0.22), i * 95);
    });
  }

  playRageAlert() {
    for (let i = 0; i < 3; i++) {
      setTimeout(() => this.playTone(660, 0.16, 'sawtooth', 0.25, 440), i * 220);
    }
  }

  startMusic() {
    if (!this.musicEnabled || this.musicInterval) return;
    this.init();

    const normalNotes = [261.6, 329.6, 392.0, 329.6, 293.7, 349.2, 440.0, 349.2];
    const rageNotes = [220.0, 261.6, 311.1, 220.0, 246.9, 293.7, 349.2, 246.9];

    this.musicInterval = setInterval(() => {
      if (!this.musicEnabled || !this.ctx) return;
      if (this.ctx.state === 'suspended') return;

      const notes = this.isRage ? rageNotes : normalNotes;
      const freq = notes[this.step % notes.length];
      this.step++;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = this.isRage ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      const baseVol = this.isDucked ? 0.025 : this.isRage ? 0.08 : 0.055;
      const vol = baseVol * this.volume;
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    }, 240);
  }

  stopMusic() {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }
}

export const soundEngine = new SoundEngine();
