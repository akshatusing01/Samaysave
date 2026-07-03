export class SoundEngine {
  private ctx: AudioContext | null = null;
  private volume: number = 0.5;
  private muted: boolean = false;
  private style: 'zen' | 'retro' | 'sitar' = 'zen';

  setVolume(vol: number) {
    this.volume = vol;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  setStyle(style: 'zen' | 'retro' | 'sitar') {
    this.style = style;
  }

  private initCtx() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch((e) => console.log('Audio resume failed', e));
    }
  }

  playClick() {
    if (this.muted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      const now = this.ctx.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(this.volume * 0.2, now + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

      if (this.style === 'retro') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.setValueAtTime(900, now + 0.015);
      } else if (this.style === 'sitar') {
        osc.type = 'sawtooth';
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(900, now);
        filter.Q.setValueAtTime(4, now);
        osc.disconnect(gain);
        osc.connect(filter);
        filter.connect(gain);
        osc.frequency.setValueAtTime(587.33, now); // D5 sitar note
      } else {
        // 'zen'
        osc.type = 'sine';
        osc.frequency.setValueAtTime(659.25, now); // E5
      }

      osc.start(now);
      osc.stop(now + 0.08);
    } catch (e) {
      console.warn('Click audio error:', e);
    }
  }

  playSuccess() {
    if (this.muted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      const playTone = (freq: number, start: number, duration: number, type: OscillatorType) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, start);
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(this.volume * 0.3, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

        osc.start(start);
        osc.stop(start + duration + 0.05);
      };

      if (this.style === 'retro') {
        playTone(523.25, now, 0.12, 'square'); // C5
        playTone(659.25, now + 0.08, 0.12, 'square'); // E5
        playTone(783.99, now + 0.16, 0.12, 'square'); // G5
        playTone(1046.50, now + 0.24, 0.25, 'square'); // C6
      } else if (this.style === 'sitar') {
        playTone(293.66, now, 0.4, 'sawtooth'); // D4
        playTone(440.00, now + 0.12, 0.4, 'sawtooth'); // A4
        playTone(587.33, now + 0.24, 0.6, 'sawtooth'); // D5
      } else {
        // Zen Bowl
        playTone(329.63, now, 1.0, 'sine'); // E4
        playTone(493.88, now + 0.08, 1.0, 'sine'); // B4
      }
    } catch (e) {
      console.warn('Success audio error:', e);
    }
  }

  playWarning() {
    if (this.muted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      const now = this.ctx.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(this.volume * 0.3, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

      if (this.style === 'retro') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now); // A3
        osc.frequency.linearRampToValueAtTime(110, now + 0.3);
      } else if (this.style === 'sitar') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(196.00, now); // G3
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(164.81, now); // E3 low hum
      }

      osc.start(now);
      osc.stop(now + 0.7);
    } catch (e) {
      console.warn('Warning audio error:', e);
    }
  }

  playNotification() {
    if (this.muted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      const playTone = (freq: number, start: number, duration: number, type: OscillatorType) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, start);
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(this.volume * 0.2, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

        osc.start(start);
        osc.stop(start + duration + 0.05);
      };

      if (this.style === 'retro') {
        playTone(600, now, 0.08, 'sine');
        playTone(900, now + 0.06, 0.12, 'sine');
      } else if (this.style === 'sitar') {
        playTone(349.23, now, 0.25, 'sawtooth'); // F4
        playTone(523.25, now + 0.1, 0.35, 'sawtooth'); // C5
      } else {
        // Zen chime
        playTone(523.25, now, 0.6, 'sine'); // C5
        playTone(659.25, now + 0.12, 0.6, 'sine'); // E5
      }
    } catch (e) {
      console.warn('Notification audio error:', e);
    }
  }
}

export const soundEngine = new SoundEngine();
