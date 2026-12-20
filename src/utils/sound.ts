/** Subtle procedural Web Audio SFX for tactile social-AR feedback. */
class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private ensureCtx(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    endFreq?: number,
    delay = 0
  ) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  pop() {
    this.playTone(520, 0.09, 'sine', 0.07, 740);
  }

  switchZone() {
    this.playTone(360, 0.14, 'triangle', 0.06, 540);
    this.playTone(540, 0.22, 'sine', 0.05, 720, 0.08);
  }

  throw() {
    this.playTone(280, 0.18, 'sine', 0.08, 680);
    this.playTone(180, 0.14, 'triangle', 0.04, 90, 0.04);
  }

  catchSuccess() {
    this.playTone(523.25, 0.12, 'triangle', 0.08);
    this.playTone(659.25, 0.14, 'triangle', 0.08, undefined, 0.07);
    this.playTone(783.99, 0.22, 'sine', 0.09, undefined, 0.14);
    this.playTone(1046.5, 0.3, 'sine', 0.06, undefined, 0.22);
  }

  miss() {
    this.playTone(260, 0.18, 'sawtooth', 0.04, 150);
  }

  message() {
    this.playTone(640, 0.08, 'sine', 0.05, 860);
  }

  shutter() {
    this.playTone(1200, 0.04, 'square', 0.04, 420);
    this.playTone(880, 0.05, 'triangle', 0.05, 220, 0.03);
  }

  reveal() {
    this.playTone(440, 0.18, 'sine', 0.06);
    this.playTone(554.37, 0.2, 'sine', 0.06, undefined, 0.09);
    this.playTone(659.25, 0.28, 'sine', 0.07, undefined, 0.18);
    this.playTone(880, 0.42, 'sine', 0.06, undefined, 0.28);
  }

  ghostOn() {
    this.playTone(420, 0.26, 'sine', 0.07, 160);
  }

  ghostOff() {
    this.playTone(240, 0.22, 'sine', 0.06, 520);
  }
}

export const sound = new SoundEngine();
