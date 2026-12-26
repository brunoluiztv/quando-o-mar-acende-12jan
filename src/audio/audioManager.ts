import { setZzfxContext, SFX } from './zzfx';

class AudioManager {
  private ctx: AudioContext | null = null;
  private currentSource: AudioBufferSourceNode | null = null;
  private currentGain: GainNode | null = null;
  private currentTrack = '';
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

  public async playBgm(trackName: string): Promise<void> {
    if (!this.ctx || !trackName || this.currentTrack === trackName) return;
    this.currentTrack = trackName;
    try {
      let buf = this.bufferCache.get(trackName);
      if (!buf) {
        const res = await fetch(`assets/audio/${trackName}.m4a`);
        if (!res.ok) return;
        const arr = await res.arrayBuffer();
        buf = await this.ctx.decodeAudioData(arr);
        this.bufferCache.set(trackName, buf);
      }
      if (this.currentSource && this.currentGain) {
        const oldGain = this.currentGain;
        const oldSource = this.currentSource;
        oldGain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.45);
        setTimeout(() => {
          try { oldSource.stop(); } catch { /* ignore */ }
        }, 500);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.45, this.ctx.currentTime + 0.6);
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
      this.currentSource = src;
      this.currentGain = gain;
    } catch {
      // Fail gracefully in headless test or muted environments
    }
  }
}

export const audioManager = new AudioManager();
