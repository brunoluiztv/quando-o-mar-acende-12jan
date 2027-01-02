import { audioManager } from '../audio/audioManager';

export class NowPlayingBar {
  private bar = document.getElementById('now-playing-bar')!;
  private compactBtn = document.getElementById('np-compact-btn')!;
  private compactText = document.getElementById('np-compact-text')!;
  private drawer = document.getElementById('np-drawer')!;
  private playPauseBtn = document.getElementById('np-play-pause') as HTMLButtonElement;
  private nextBtn = document.getElementById('np-next') as HTMLButtonElement;
  private muteBtn = document.getElementById('np-mute') as HTMLButtonElement;
  private trackListEl = document.getElementById('np-track-list')!;

  private expanded = false;
  private locked = false;
  private lastTrackId = '';
  private renderedSignature = '';
  private slideTimer: number | null = null;

  constructor() {
    this.compactBtn.addEventListener('click', () => {
      this.expanded = !this.expanded;
      this.drawer.classList.toggle('hidden', !this.expanded);
      this.bar.classList.toggle('np-expanded', this.expanded);
      this.compactBtn.setAttribute('aria-expanded', String(this.expanded));
    });

    this.playPauseBtn.addEventListener('click', () => {
      audioManager.togglePlayPause();
    });

    this.nextBtn.addEventListener('click', () => {
      if (this.locked) return;
      audioManager.nextPlayableTrack();
    });

    this.muteBtn.addEventListener('click', () => {
      audioManager.toggleMute();
    });

    audioManager.onChange(() => this.sync());
    this.renderTrackList();
  }

  public setLocked(locked: boolean): void {
    if (this.locked === locked) return;
    this.locked = locked;
    this.sync();
  }

  private renderTrackList(): void {
    this.trackListEl.innerHTML = '';
    const currentId = audioManager.getCurrentTrackId();
    const tracks = audioManager.getContextTracks();
    this.renderedSignature = tracks.map((t) => t.id).join(',');
    for (const track of tracks) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'np-track-item';
      btn.dataset.trackId = track.id;
      btn.textContent = `${track.title} — ${track.artist}`;
      btn.classList.toggle('active', track.id === currentId);
      btn.disabled = this.locked;
      btn.addEventListener('click', () => {
        if (this.locked) return;
        void audioManager.playBgm(track.id, true, undefined, true);
      });
      this.trackListEl.appendChild(btn);
    }
  }

  public sync(): void {
    const trackId = audioManager.getCurrentTrackId();
    if (!trackId) {
      this.bar.classList.add('hidden');
      return;
    }

    const tracks = audioManager.getContextTracks();
    const sig = tracks.map((t) => t.id).join(',');
    if (sig !== this.renderedSignature) {
      this.renderTrackList();
    }

    this.bar.classList.remove('hidden');
    const meta = audioManager.getTrackMeta(trackId);
    this.compactText.textContent = `🎵 Tocando agora: ${meta.title} - ${meta.artist}`;

    if (trackId !== this.lastTrackId) {
      this.lastTrackId = trackId;
      this.bar.classList.add('np-slide-active');
      if (this.slideTimer !== null) window.clearTimeout(this.slideTimer);
      this.slideTimer = window.setTimeout(() => {
        this.bar.classList.remove('np-slide-active');
        this.slideTimer = null;
      }, 4000);
    }

    this.playPauseBtn.textContent = audioManager.isPaused ? '▶ Retomar' : '⏸ Pausar';
    this.muteBtn.textContent = audioManager.isMuted ? '🔇 Mudo' : '🔊 Som';
    this.nextBtn.classList.toggle('hidden', tracks.length <= 1);
    this.nextBtn.disabled = this.locked || tracks.length <= 1;

    this.trackListEl.querySelectorAll<HTMLButtonElement>('.np-track-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.trackId === trackId);
      btn.disabled = this.locked;
    });
  }
}
