/**
 * Web Audio API acoustic wood-piece synthesizer for natural chess sounds.
 * Uses short filtered noise transients + warm low-mid body resonance instead of synthetic tones.
 */
export type ChessSoundType =
  | 'move'
  | 'capture'
  | 'castle'
  | 'check'
  | 'illegal'
  | 'success';

class SoundService {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private noiseBuffer: AudioBuffer | null = null;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 0.12);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  public play(type: ChessSoundType): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    switch (type) {
      case 'move':
        this.woodTap(ctx, now, 165, 820, 0.042, 0.36);
        break;
      case 'capture':
        this.woodTap(ctx, now, 210, 1350, 0.032, 0.34);
        this.woodTap(ctx, now + 0.022, 150, 920, 0.052, 0.42);
        break;
      case 'castle':
        this.woodTap(ctx, now, 175, 860, 0.04, 0.34);
        this.woodTap(ctx, now + 0.095, 160, 780, 0.044, 0.32);
        break;
      case 'check':
        this.woodTap(ctx, now, 180, 900, 0.042, 0.34);
        this.chime(ctx, now + 0.015, 660, 0.16, 0.1);
        this.chime(ctx, now + 0.015, 990, 0.14, 0.05);
        break;
      case 'illegal':
        this.woodTap(ctx, now, 95, 280, 0.065, 0.24);
        break;
      case 'success':
        this.chime(ctx, now, 523.25, 0.14, 0.09);
        this.chime(ctx, now + 0.075, 659.25, 0.16, 0.09);
        this.chime(ctx, now + 0.15, 783.99, 0.24, 0.1);
        break;
    }
  }

  private woodTap(
    ctx: AudioContext,
    startTime: number,
    bodyFreq: number,
    clickFreq: number,
    duration: number,
    volume: number
  ): void {
    try {
      const osc = ctx.createOscillator();
      const bodyGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(bodyFreq * 1.35, startTime);
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(45, bodyFreq * 0.55),
        startTime + duration
      );
      bodyGain.gain.setValueAtTime(0.001, startTime);
      bodyGain.gain.linearRampToValueAtTime(volume, startTime + 0.003);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.connect(bodyGain);
      bodyGain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.01);

      const noise = ctx.createBufferSource();
      noise.buffer = this.getNoiseBuffer(ctx);

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(clickFreq, startTime);
      filter.Q.setValueAtTime(2.2, startTime);

      const clickGain = ctx.createGain();
      clickGain.gain.setValueAtTime(volume * 0.65, startTime);
      clickGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.022);

      noise.connect(filter);
      filter.connect(clickGain);
      clickGain.connect(ctx.destination);
      noise.start(startTime);
      noise.stop(startTime + 0.028);
    } catch {
      // Ignore audio errors
    }
  }

  private chime(
    ctx: AudioContext,
    startTime: number,
    freq: number,
    duration: number,
    volume: number
  ): void {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.01);
    } catch {
      // Ignore audio errors
    }
  }
}

export const soundService = new SoundService();
