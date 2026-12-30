/**
 * Procedural Web Audio API soundscape for THE COMMAND CARRIER.
 * - Muted by default (100% browser autoplay-policy compliant).
 * - Zero external audio downloads, zero licensing risks.
 * - Deep filtered ambient reactor hum + crisp tactile UI chimes.
 */
class CarrierAudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private droneOscs: OscillatorNode[] = [];
  private enabled = false;

  isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.0001;
      this.master.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  toggle(): boolean {
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return false;

    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    this.enabled = !this.enabled;
    const now = ctx.currentTime;

    if (this.enabled) {
      this.startAmbientBed(ctx, this.master);
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.linearRampToValueAtTime(0.28, now + 0.9);
      this.playConfirm();
    } else {
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.linearRampToValueAtTime(0.0001, now + 0.45);
    }

    return this.enabled;
  }

  private startAmbientBed(ctx: AudioContext, master: GainNode) {
    if (this.droneOscs.length > 0) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 135;
    filter.Q.value = 1.4;
    filter.connect(master);

    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.32;
    droneGain.connect(filter);

    // Subtle harmonic fifth reactor hum
    const freqs = [44, 66, 88.2];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? 'sawtooth' : 'sine';
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = i === 0 ? 0.16 : 0.09;
      osc.connect(g);
      g.connect(droneGain);
      osc.start();
      this.droneOscs.push(osc);
    });
  }

  /** Restrained metallic tactile chime on hover/focus */
  playTick() {
    if (!this.enabled || !this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.055);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  /** Warm dual-tone confirmation when entering exploration or a station */
  playConfirm() {
    if (!this.enabled || !this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    [330, 495].forEach((f, idx) => {
      if (!this.ctx || !this.master) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.065;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  dispose() {
    this.droneOscs.forEach((o) => {
      try {
        o.stop();
        o.disconnect();
      } catch {
        // already stopped
      }
    });
    this.droneOscs = [];
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.master = null;
    }
    this.enabled = false;
  }
}

export const carrierAudio = new CarrierAudioEngine();
