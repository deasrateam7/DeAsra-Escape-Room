/**
 * The Last Bell - Web Audio Synthesizer & Sound FX Engine
 * Pure Web Audio API: Zero external audio file dependencies.
 * Creates rich lo-fi ambient focus chords, chimes, and interactive tactile SFX.
 */

import { gameState } from '../state/gameState.js';

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.isBgmPlaying = false;
    this.bgmGain = null;
    this.sfxGain = null;
    this.masterGain = null;
    this.timerId = null;

    // Listen to state settings
    gameState.subscribe(state => {
      this.syncSettings(state.settings);
    });
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(gameState.state.settings.volume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.setValueAtTime(gameState.state.settings.bgmEnabled ? 0.35 : 0, this.ctx.currentTime);
      this.bgmGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(gameState.state.settings.sfxEnabled ? 0.7 : 0, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);

      if (gameState.state.settings.bgmEnabled) {
        this.startBgm();
      }
    } catch (e) {
      console.warn('Web Audio initialization error:', e);
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  syncSettings(settings) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(settings.volume, now, 0.05);
    }
    if (this.bgmGain) {
      const targetBgm = settings.bgmEnabled ? 0.35 : 0;
      this.bgmGain.gain.setTargetAtTime(targetBgm, now, 0.05);
    }
    if (this.sfxGain) {
      const targetSfx = settings.sfxEnabled ? 0.7 : 0;
      this.sfxGain.gain.setTargetAtTime(targetSfx, now, 0.05);
    }

    if (settings.bgmEnabled && !this.isBgmPlaying) {
      this.startBgm();
    } else if (!settings.bgmEnabled && this.isBgmPlaying) {
      this.stopBgm();
    }
  }

  // --- AMBIENT LO-FI STUDY SYNTH BGM ---
  startBgm() {
    if (this.isBgmPlaying || !this.ctx) return;
    this.isBgmPlaying = true;

    // Peaceful meditative progression in C Major / A Minor:
    // Chords: Am9 -> Fmaj7 -> Cmaj7 -> Gsus4
    const chords = [
      [220, 261.63, 329.63, 392.00, 493.88], // Am9
      [174.61, 220, 261.63, 329.63, 392.00], // Fmaj7
      [261.63, 329.63, 392.00, 493.88, 587.33], // Cmaj9
      [196.00, 246.94, 293.66, 392.00, 440.00]  // G6
    ];

    let chordIdx = 0;
    const playNextChord = () => {
      if (!this.isBgmPlaying || !this.ctx) return;
      const chord = chords[chordIdx % chords.length];
      chordIdx++;

      const now = this.ctx.currentTime;
      const duration = 4.5;

      chord.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const noteGain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(650 + idx * 80, now);

        // Gentle swelling envelope
        noteGain.gain.setValueAtTime(0.0001, now);
        noteGain.gain.exponentialRampToValueAtTime(0.08 / chord.length, now + 1.2);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(filter);
        filter.connect(noteGain);
        noteGain.connect(this.bgmGain);

        osc.start(now);
        osc.stop(now + duration);
      });

      this.timerId = setTimeout(playNextChord, 4200);
    };

    playNextChord();
  }

  stopBgm() {
    this.isBgmPlaying = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  // --- SOUND EFFECTS ---
  playClick() {
    if (!this.ctx || !gameState.state.settings.sfxEnabled) return;
    this.resume();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.04);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.04);
  }

  playInspect() {
    if (!this.ctx || !gameState.state.settings.sfxEnabled) return;
    this.resume();
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.05);

      gain.gain.setValueAtTime(0.001, now + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.18, now + i * 0.05 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.05 + 0.35);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + i * 0.05);
      osc.stop(now + i * 0.05 + 0.35);
    });
  }

  playSuccess() {
    if (!this.ctx || !gameState.state.settings.sfxEnabled) return;
    this.resume();
    const now = this.ctx.currentTime;
    // Ascending celebratory fanfare: C5 -> G5 -> C6
    const arpeggio = [523.25, 659.25, 783.99, 1046.50];
    arpeggio.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.1);

      gain.gain.setValueAtTime(0.001, now + idx * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.25, now + idx * 0.1 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.1 + 0.6);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + idx * 0.1);
      osc.stop(now + idx * 0.1 + 0.6);
    });
  }

  playUnlock() {
    if (!this.ctx || !gameState.state.settings.sfxEnabled) return;
    this.resume();
    const now = this.ctx.currentTime;
    // Heavy metallic key turn and lock tumbler release
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.15);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.25);

    setTimeout(() => {
      this.playSuccess();
    }, 200);
  }

  playDialTick() {
    if (!this.ctx || !gameState.state.settings.sfxEnabled) return;
    this.resume();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1200, now);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.02);
  }

  playError() {
    if (!this.ctx || !gameState.state.settings.sfxEnabled) return;
    this.resume();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(135, now + 0.18);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  // --- THE LAST BELL: GRAND RESONANT ACADEMY BELL TOLL ---
  playBell() {
    if (!this.ctx || !gameState.state.settings.sfxEnabled) return;
    this.resume();

    // 3 rhythmic resonant bell tolls
    const tolls = [0, 0.9, 1.8];
    const partials = [
      { ratio: 1.0, gain: 0.35, decay: 2.8 },
      { ratio: 2.02, gain: 0.25, decay: 2.4 },
      { ratio: 3.01, gain: 0.18, decay: 1.8 },
      { ratio: 4.25, gain: 0.12, decay: 1.2 },
      { ratio: 5.43, gain: 0.08, decay: 0.9 }
    ];
    const fundamental = 587.33; // D5 resonant bell

    tolls.forEach(delay => {
      const strikeTime = this.ctx.currentTime + delay;
      partials.forEach(p => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(fundamental * p.ratio, strikeTime);

        // Immediate strike attack, exponential ring decay
        gain.gain.setValueAtTime(0.0001, strikeTime);
        gain.gain.exponentialRampToValueAtTime(p.gain, strikeTime + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, strikeTime + p.decay);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(strikeTime);
        osc.stop(strikeTime + p.decay);
      });
    });
  }
}

export const audioEngine = new AudioEngine();
