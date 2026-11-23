/**
 * Procedural Web Audio API Sound Engine
 * Provides authentic, zero-dependency carnival waltz ambience and interactive sound effects.
 * Muted by default per requirements.
 */

class CarnivalAudioEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = true;
    this.isPlaying = false;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.waltzInterval = null;
    this.stepIndex = 0;
    this.listeners = new Set();

    // Whimsical antique carnival music box notes (frequencies in Hz)
    // 3/4 waltz arpeggios in A Major / F# Minor whimsical modes
    this.melodyScale = [
      440.00, // A4
      493.88, // B4
      554.37, // C#5
      587.33, // D5
      659.25, // E5
      739.99, // F#5
      830.61, // G#5
      880.00, // A5
      987.77, // B5
      1108.73 // C#6
    ];

    this.waltzSequence = [
      { bass: 220.00, chord: [554.37, 659.25], lead: 880.00 }, // A maj
      { bass: null,   chord: [554.37, 659.25], lead: 739.99 },
      { bass: null,   chord: [554.37, 659.25], lead: 830.61 },

      { bass: 185.00, chord: [440.00, 554.37], lead: 659.25 }, // F# min
      { bass: null,   chord: [440.00, 554.37], lead: 554.37 },
      { bass: null,   chord: [440.00, 554.37], lead: 739.99 },

      { bass: 146.83, chord: [440.00, 587.33], lead: 880.00 }, // D maj
      { bass: null,   chord: [440.00, 587.33], lead: 987.77 },
      { bass: null,   chord: [440.00, 587.33], lead: 1108.73 },

      { bass: 164.81, chord: [493.88, 659.25], lead: 987.77 }, // E maj
      { bass: null,   chord: [493.88, 659.25], lead: 830.61 },
      { bass: null,   chord: [493.88, 659.25], lead: 659.25 }
    ];
  }

  init() {
    if (this.ctx) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    this.ctx = new AudioContext();
    this.masterGain = this.ctx.createGain();
    this.musicGain = this.ctx.createGain();
    this.sfxGain = this.ctx.createGain();

    this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.6, this.ctx.currentTime);
    this.musicGain.gain.setValueAtTime(0.4, this.ctx.currentTime);
    this.sfxGain.gain.setValueAtTime(0.7, this.ctx.currentTime);

    this.musicGain.connect(this.masterGain);
    this.sfxGain.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);
  }

  toggleMute() {
    this.init();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    this.isMuted = !this.isMuted;
    const now = this.ctx.currentTime;

    if (this.isMuted) {
      this.masterGain.gain.setTargetAtTime(0, now, 0.1);
      this.stopMusic();
    } else {
      this.masterGain.gain.setTargetAtTime(0.6, now, 0.1);
      this.startMusic();
      this.playChime();
    }

    this.notify();
    return !this.isMuted;
  }

  startMusic() {
    if (this.isPlaying || this.isMuted) return;
    this.init();
    this.isPlaying = true;

    // Start 3/4 carnival tempo (~135 BPM, ~444ms per beat)
    const beatInterval = 430;
    this.waltzInterval = setInterval(() => {
      this.playWaltzStep();
    }, beatInterval);
  }

  stopMusic() {
    if (this.waltzInterval) {
      clearInterval(this.waltzInterval);
      this.waltzInterval = null;
    }
    this.isPlaying = false;
  }

  playWaltzStep() {
    if (!this.ctx || this.isMuted) return;
    const current = this.waltzSequence[this.stepIndex % this.waltzSequence.length];
    this.stepIndex++;

    const now = this.ctx.currentTime;

    // 1. Play warm bass on beat 1
    if (current.bass) {
      this.playNote(current.bass, 0.7, 'triangle', 0.5, 0.04);
    }

    // 2. Play music box chords
    if (current.chord) {
      current.chord.forEach((freq, idx) => {
        this.playNote(freq, 0.35, 'sine', 0.4, 0.02 + idx * 0.01);
      });
    }

    // 3. Play whimsical bell lead
    if (current.lead) {
      this.playMusicBoxBell(current.lead, 0.28, 0.6);
    }
  }

  playNote(frequency, duration, type = 'sine', volume = 0.4, attack = 0.02) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.value = frequency;

    filter.type = 'lowpass';
    filter.frequency.value = 1800;

    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  playMusicBoxBell(frequency, duration, volume = 0.3) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const oscHarmonic = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.value = frequency;

    // Harmonic for silver bell glisten
    oscHarmonic.type = 'triangle';
    oscHarmonic.frequency.value = frequency * 2.01;

    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.00001, now + duration);

    osc.connect(gain);
    oscHarmonic.connect(gain);
    gain.connect(this.musicGain);

    osc.start(now);
    oscHarmonic.start(now);
    osc.stop(now + duration);
    oscHarmonic.stop(now + duration);
  }

  // Interactive Sound Effect: Button Hover Crystal Ping
  playHover() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1046.50, now); // C6
    osc.frequency.exponentialRampToValueAtTime(1318.51, now + 0.08); // E6

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.2);
  }

  // Interactive Sound Effect: Grand Fanfare when START CARNIVAL is clicked
  playStartCarnivalFanfare() {
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (this.isMuted) return;

    const chords = [
      { f: 554.37, d: 0.3 }, // C#
      { f: 659.25, d: 0.3 }, // E
      { f: 880.00, d: 0.4 }, // A
      { f: 1108.73, d: 0.7 } // C#6 grand burst
    ];

    chords.forEach((note, i) => {
      setTimeout(() => {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(note.f, now);

        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.35, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + note.d);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now);
        osc.stop(now + note.d + 0.05);
      }, i * 110);
    });
  }

  playChime() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1760, now + 0.15);

    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.25);
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  notify() {
    this.listeners.forEach(cb => cb({ isMuted: this.isMuted, isPlaying: this.isPlaying }));
  }
}

export const audioEngine = new CarnivalAudioEngine();
