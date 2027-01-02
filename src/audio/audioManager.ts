import { setZzfxContext, SFX } from './zzfx';

export interface TrackMeta {
  id: string;
  title: string;
  artist: string;
  playable: boolean;
}

export const PLAYABLE_TRACK_IDS = [
  'astra_garrafa_klein',
  'pier_jam_pelas_maos',
  'qeva_anjo_azul',
  'qeva_tempo_maos',
  'warpaint_undertow_blue',
  'warpaint_undertow',
] as const;

export const TRACK_CATALOG: Record<string, TrackMeta> = {
  praia_12jan: {
    id: 'praia_12jan',
    title: 'Quando o Mar Acende',
    artist: 'Praia 12/01',
    playable: false,
  },
  gahoole_ventos: {
    id: 'gahoole_ventos',
    title: 'Flight Home',
    artist: 'David Hirschfelder',
    playable: false,
  },
  la_push_lullaby_rain: {
    id: 'la_push_lullaby_rain',
    title: "Bella's Lullaby",
    artist: 'Carter Burwell',
    playable: false,
  },
  astra_garrafa_klein: {
    id: 'astra_garrafa_klein',
    title: 'Garrafa de Klein',
    artist: 'Astra Centauri',
    playable: true,
  },
  pier_jam_pelas_maos: {
    id: 'pier_jam_pelas_maos',
    title: 'Pelas Minhas Mãos',
    artist: 'Astra Centauri',
    playable: true,
  },
  qeva_anjo_azul: {
    id: 'qeva_anjo_azul',
    title: 'Anjo Azul',
    artist: 'QEVA?',
    playable: true,
  },
  qeva_tempo_maos: {
    id: 'qeva_tempo_maos',
    title: 'O Tempo nas Minhas Mãos',
    artist: 'QEVA?',
    playable: true,
  },
  warpaint_undertow_blue: {
    id: 'warpaint_undertow_blue',
    title: 'Common Blue',
    artist: 'Warpaint',
    playable: true,
  },
  warpaint_undertow: {
    id: 'warpaint_undertow',
    title: 'Undertow',
    artist: 'Warpaint',
    playable: true,
  },
  lotr_valfenda_caminhos: {
    id: 'lotr_valfenda_caminhos',
    title: 'Concerning Hobbits',
    artist: 'Howard Shore',
    playable: false,
  },
  verona_belle_epoque: {
    id: 'verona_belle_epoque',
    title: 'A Time for Us',
    artist: 'Nino Rota',
    playable: false,
  },
  battle_quorum_groove: {
    id: 'battle_quorum_groove',
    title: 'Ritmo do Mar Acendendo',
    artist: 'Batalha 12/01',
    playable: false,
  },
  mare_respiro: {
    id: 'mare_respiro',
    title: 'Respiro do Mar',
    artist: 'Píer 12/01',
    playable: false,
  },
};

class AudioManager {
  private ctx: AudioContext | null = null;
  private currentSource: AudioBufferSourceNode | null = null;
  private currentGain: GainNode | null = null;
  private currentTrack = '';
  private currentLoop = true;
  private currentOnEnded: (() => void) | undefined;
  private trackStartCtxTime = 0;
  private currentDuration = 1;
  private bufferCache = new Map<string, AudioBuffer>();
  private listeners = new Set<() => void>();
  private catalogLoaded = false;
  private contextZoneId = 'zona1';
  private contextFestaLiberada = false;

  public pausedOffsetSec = 0;
  public isPaused = false;
  public isMuted = false;

  public onChange(cb: () => void): () => void {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  private emitChange(): void {
    for (const cb of this.listeners) cb();
  }

  public getCurrentTrackId(): string {
    return this.currentTrack;
  }

  public getTrackMeta(trackId = this.currentTrack): TrackMeta {
    return (
      TRACK_CATALOG[trackId] || {
        id: trackId,
        title: trackId || '—',
        artist: '12/01',
        playable: false,
      }
    );
  }

  public getPlayableTracks(): TrackMeta[] {
    return PLAYABLE_TRACK_IDS.map((id) => TRACK_CATALOG[id]);
  }

  public setChapterContext(zoneId: string, festaLiberada: boolean): void {
    if (this.contextZoneId === zoneId && this.contextFestaLiberada === festaLiberada) return;
    this.contextZoneId = zoneId;
    this.contextFestaLiberada = festaLiberada;
    this.emitChange();
  }

  public getContextTrackIds(): string[] {
    switch (this.contextZoneId) {
      case 'zona1':
        return ['praia_12jan'];
      case 'zona2':
        return ['gahoole_ventos'];
      case 'zona3':
        return ['la_push_lullaby_rain'];
      case 'zona4':
        return [
          'astra_garrafa_klein',
          'pier_jam_pelas_maos',
          'qeva_anjo_azul',
          'qeva_tempo_maos',
          'warpaint_undertow_blue',
          'warpaint_undertow',
        ];
      case 'zona_lotr':
        return ['lotr_valfenda_caminhos'];
      case 'zona5':
        return ['verona_belle_epoque'];
      case 'zona6':
        return this.contextFestaLiberada
          ? [
              'pier_jam_pelas_maos',
              'mare_respiro',
              'astra_garrafa_klein',
              'qeva_anjo_azul',
              'qeva_tempo_maos',
              'warpaint_undertow_blue',
              'warpaint_undertow',
            ]
          : ['pier_jam_pelas_maos'];
      default:
        return ['praia_12jan'];
    }
  }

  public getContextTracks(): TrackMeta[] {
    return this.getContextTrackIds().map((id) => this.getTrackMeta(id));
  }

  private async syncCatalogFromManifest(): Promise<void> {
    if (this.catalogLoaded) return;
    this.catalogLoaded = true;
    try {
      const res = await fetch('assets/audio/tracks.json');
      if (!res.ok) return;
      const json = (await res.json()) as {
        tracks?: Record<string, { title?: string; artist?: string; playable?: boolean }>;
      };
      if (!json.tracks) return;
      for (const [id, entry] of Object.entries(json.tracks)) {
        if (entry.title && entry.artist) {
          TRACK_CATALOG[id] = {
            id,
            title: entry.title,
            artist: entry.artist,
            playable: Boolean(entry.playable ?? TRACK_CATALOG[id]?.playable),
          };
        }
      }
      this.emitChange();
    } catch {
      // Keep built-in fallback catalog
    }
  }

  public async unlock(): Promise<void> {
    if ('audioSession' in navigator) {
      try {
        (navigator as unknown as { audioSession: { type: string } }).audioSession.type = 'playback';
      } catch {
        // Ignore on unsupported browsers
      }
    }
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    setZzfxContext(this.ctx);
    void this.syncCatalogFromManifest();
  }

  public playSfx(name: string): void {
    if (this.isMuted) return;
    const fn = SFX[name];
    if (fn) fn();
  }

  public getTrackTime(): number {
    if (this.isPaused) return this.pausedOffsetSec;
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

  private stopCurrentSource(fade = true): void {
    if (!this.currentSource) return;
    const oldSource = this.currentSource;
    const oldGain = this.currentGain;
    oldSource.onended = null;
    this.currentSource = null;
    this.currentGain = null;
    if (fade && oldGain && this.ctx) {
      try {
        oldGain.gain.cancelScheduledValues(this.ctx.currentTime);
        oldGain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.35);
      } catch {
        // ignore
      }
      setTimeout(() => {
        try {
          oldSource.stop();
        } catch {
          // ignore
        }
      }, 380);
    } else {
      try {
        oldSource.stop();
      } catch {
        // ignore
      }
    }
  }

  public async playBgm(trackName: string, loop = true, onEnded?: () => void, force = false): Promise<void> {
    if (!trackName) return;
    if (!force && loop && this.currentTrack === trackName && !this.isPaused) return;
    this.currentTrack = trackName;
    this.currentLoop = loop;
    this.currentOnEnded = onEnded;
    this.isPaused = false;
    this.pausedOffsetSec = 0;
    this.emitChange();

    if (!this.ctx) return;
    try {
      const buf = await this.loadBuffer(trackName);
      if (!buf || !this.ctx || this.isPaused || this.currentTrack !== trackName) return;
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
        if (!this.ctx || this.isPaused || this.currentTrack !== trackName) return;
      }
      this.stopCurrentSource(true);

      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = loop;
      const gain = this.ctx.createGain();
      const targetVol = this.isMuted ? 0 : 0.52;
      if (this.isMuted) {
        gain.gain.setValueAtTime(0, this.ctx.currentTime);
      } else {
        gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(targetVol, this.ctx.currentTime + 0.35);
      }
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
            this.emitChange();
            onEnded();
          }
        };
      }
    } catch {
      // Fail gracefully in headless test or muted environments
    }
  }

  public pause(): void {
    if (this.isPaused || !this.currentTrack) return;
    this.pausedOffsetSec = this.getTrackTime();
    this.stopCurrentSource(false);
    this.isPaused = true;
    this.emitChange();
  }

  public async resume(): Promise<void> {
    if (!this.isPaused || !this.currentTrack) return;
    if (!this.ctx) {
      this.isPaused = false;
      this.emitChange();
      return;
    }
    try {
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      const trackName = this.currentTrack;
      const buf = await this.loadBuffer(trackName);
      if (!this.ctx || this.currentTrack !== trackName) {
        this.isPaused = false;
        this.emitChange();
        return;
      }
      if (!this.isPaused) return;
      if (!buf) {
        this.isPaused = false;
        this.emitChange();
        return;
      }
      this.currentDuration = buf.duration || 1;
      const offset = this.currentDuration > 0 ? this.pausedOffsetSec % this.currentDuration : 0;

      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = this.currentLoop;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(this.isMuted ? 0 : 0.52, this.ctx.currentTime);
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0, offset);
      this.trackStartCtxTime = this.ctx.currentTime - offset;
      this.currentSource = src;
      this.currentGain = gain;
      this.isPaused = false;

      if (!this.currentLoop && this.currentOnEnded) {
        const onEnded = this.currentOnEnded;
        src.onended = () => {
          if (this.currentSource === src) {
            this.currentTrack = '';
            this.emitChange();
            onEnded();
          }
        };
      }
      this.emitChange();
    } catch {
      this.isPaused = false;
      this.emitChange();
    }
  }

  public togglePlayPause(): void {
    if (this.isPaused) {
      void this.resume();
    } else {
      this.pause();
    }
  }

  public toggleMute(): void {
    this.isMuted = !this.isMuted;
    if (this.ctx && this.currentGain) {
      try {
        this.currentGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.currentGain.gain.setValueAtTime(this.isMuted ? 0 : 0.52, this.ctx.currentTime);
      } catch {
        // ignore
      }
    }
    this.emitChange();
  }

  public nextPlayableTrack(): void {
    const ids = this.getContextTrackIds();
    if (ids.length <= 1) return;
    const idx = ids.indexOf(this.currentTrack);
    const nextIdx = idx === -1 ? 0 : (idx + 1) % ids.length;
    const nextId = ids[nextIdx];
    void this.playBgm(nextId, true, undefined, true);
  }
}

export const audioManager = new AudioManager();
