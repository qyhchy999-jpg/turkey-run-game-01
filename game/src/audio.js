// All of the game's sounds, synthesized with the Web Audio API — no audio
// files, no network. The context is created lazily on the first user gesture
// (a click or a key press), because browsers will not let audio start before
// one. M toggles mute.

export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  unlock() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
    }
    if (this.context.state === 'suspended') void this.context.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone({ frequency, to = null, seconds = 0.12, type = 'sine', volume = 0.16, when = 0 }) {
    if (!this.context || this.muted) return;
    const start = this.context.currentTime + when;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (to !== null) oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, to), start + seconds);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    oscillator.connect(gain);
    gain.connect(this.context.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.02);
  }

  thud() {
    if (!this.context || this.muted) return;
    const start = this.context.currentTime;
    const buffer = this.context.createBuffer(1, Math.floor(this.context.sampleRate * 0.18), this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0.25, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.context.destination);
    source.start(start);
  }

  jump() {
    this.tone({ frequency: 320, to: 620, seconds: 0.14, type: 'square', volume: 0.07 });
  }

  flap() {
    this.tone({ frequency: 480, to: 760, seconds: 0.1, type: 'triangle', volume: 0.08 });
  }

  dash() {
    this.tone({ frequency: 220, to: 880, seconds: 0.16, type: 'sawtooth', volume: 0.06 });
  }

  corn() {
    this.tone({ frequency: 880, to: 1320, seconds: 0.09, type: 'sine', volume: 0.12 });
  }

  feather() {
    [660, 880, 1100].forEach((frequency, i) => {
      this.tone({ frequency, seconds: 0.12, type: 'sine', volume: 0.1, when: i * 0.07 });
    });
  }

  hit() {
    this.thud();
    this.tone({ frequency: 180, to: 70, seconds: 0.25, type: 'sawtooth', volume: 0.12 });
  }

  gobble() {
    [300, 240, 300, 200].forEach((frequency, i) => {
      this.tone({ frequency, to: frequency * 0.8, seconds: 0.09, type: 'square', volume: 0.09, when: i * 0.09 });
    });
  }

  stage() {
    this.tone({ frequency: 523, seconds: 0.12, type: 'triangle', volume: 0.12 });
    this.tone({ frequency: 784, seconds: 0.18, type: 'triangle', volume: 0.12, when: 0.12 });
  }

  win() {
    [523, 659, 784, 1047].forEach((frequency, i) => {
      this.tone({ frequency, seconds: 0.22, type: 'triangle', volume: 0.13, when: i * 0.13 });
    });
  }

  lose() {
    [392, 330, 262, 196].forEach((frequency, i) => {
      this.tone({ frequency, seconds: 0.24, type: 'sawtooth', volume: 0.08, when: i * 0.16 });
    });
  }
}
