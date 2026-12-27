import { setZzfxContext, SFX } from './zzfx';

class AudioManager {
  private ctx: AudioContext | null = null;
  private currentSource: AudioBufferSourceNode | null = null;
  private currentGain: GainNode | null = null;
  private currentTrack = '';
  private trackStartCtxTime = 0;
  private currentDuration = 1;
  private bufferCache = new Map<string, AudioBuffer>();

  public async unlock(): Promise<void> {
    if ('audioSession' in navigator) {
      try {
        (navigator as unknown as { audioSession: { type: string } }).audioSession.type = 'playback';
      } catch {
        // Ignore on unsupported browsers
      }
    }
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    setZzfxContext(this.ctx);
  }

  public playSfx(name: string): void {
    const fn = SFX[name];
    if (fn) fn();
  }

  public getTrackTime(): number {
    if (!this.ctx || !this.currentSource) return 0;
    const elapsed = Math.max(0, this.ctx.currentTime - this.trackStartCtxTime);
    return this.currentDuration > 0 ? elapsed % this.currentDuration : elapsed;
  }

  public async loadBuffer(trackName: string): Promise<AudioBuffer | null> {
    if (!this.ctx) return null;
    let buf = this.bufferCache.get(trackName);
    if (!buf) {
      const res = await fetch(`assets/audio/${trackName}.m4a`);
      if (!res.ok) return null;
      const arr = await res.arrayBuffer();
      buf = await this.ctx.decodeAudioData(arr);
      this.bufferCache.set(trackName, buf);
    }
    return buf;
  }

  public async playBgm(trackName: string, loop = true, onEnded?: () => void): Promise<void> {
    if (!this.ctx || !trackName) return;
    if (loop && this.currentTrack === trackName) return;
    this.currentTrack = trackName;
    try {
      const buf = await this.loadBuffer(trackName);
      if (!buf || !this.ctx) return;
      if (this.currentSource && this.currentGain) {
        const oldGain = this.currentGain;
        const oldSource = this.currentSource;
        oldGain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.35);
        setTimeout(() => {
          try { oldSource.stop(); } catch { /* ignore */ }
        }, 380);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = loop;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.52, this.ctx.currentTime + 0.35);
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
      this.trackStartCtxTime = this.ctx.currentTime;
      this.currentDuration = buf.duration || 1;
      this.currentSource = src;
      this.currentGain = gain;
      if (!loop && onEnded) {
        src.onended = () => {
          if (this.currentSource === src) {
            this.currentTrack = '';
            onEnded();
          }
        };
      }
    } catch {
      // Fail gracefully in headless test or muted environments
    }
  }
}

export const audioManager = new AudioManager();
