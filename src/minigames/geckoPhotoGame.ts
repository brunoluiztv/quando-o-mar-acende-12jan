import { ENDESGA32 } from '../engine/palette';
import { audioManager } from '../audio/audioManager';
import { MinigameResult, PhotoFilterId } from './types';

const FILTERS: Array<{ id: PhotoFilterId; label: string }> = [
  { id: 'natural', label: 'Natural' },
  { id: 'twilight2008', label: 'Crepúsculo 2008' },
  { id: 'mar_brilhante', label: 'Mar Brilhante' },
];

export class GeckoPhotoGame {
  public active = false;
  private photoId = 'photo_3';
  private filterIndex = 0;
  private reticleX = 135;
  private reticleY = 175;
  private flashTimer = 0;
  private captured = false;
  private previewImg: HTMLImageElement | null = null;
  private onDone: ((res: MinigameResult) => void) | null = null;

  public start(photoId: string, onDone: (res: MinigameResult) => void): void {
    this.active = true;
    this.photoId = photoId;
    this.filterIndex = photoId === 'photo_3' ? 1 : photoId === 'photo_6' ? 2 : 0;
    this.reticleX = 135;
    this.reticleY = 152;
    this.flashTimer = 0;
    this.captured = false;
    const img = new Image();
    img.src = `assets/keepsakes/${photoId}.webp`;
    this.previewImg = img;
    this.onDone = onDone;
  }

  public stop(): void {
    this.active = false;
    this.onDone = null;
  }

  private getCurrentFilter(): { id: PhotoFilterId; label: string } {
    return FILTERS[this.filterIndex] || FILTERS[0];
  }

  public handleTap(nx: number, ny: number): void {
    if (!this.active) return;

    if (this.captured) {
      const cb = this.onDone;
      const pid = this.photoId;
      const filter = this.getCurrentFilter().id;
      this.stop();
      cb?.({ completed: true, score: 100, rank: 'S', photoId: pid, filter });
      return;
    }

    // 3 direct filter pills at y: 274..314
    if (ny >= 270 && ny <= 320) {
      const idx = Math.max(0, Math.min(2, Math.floor((nx - 15) / 82)));
      this.filterIndex = idx;
      audioManager.playSfx('menu');
      return;
    }

    if (ny >= 340 && nx < 135) {
      this.filterIndex = (this.filterIndex + 1) % FILTERS.length;
      audioManager.playSfx('menu');
    } else if (ny >= 340 && nx >= 135) {
      audioManager.playSfx('camera_shutter');
      this.flashTimer = 260;
      this.captured = true;
    } else if (ny >= 64 && ny <= 250) {
      this.reticleX = Math.max(40, Math.min(230, nx));
      this.reticleY = Math.max(90, Math.min(215, ny));
    }
  }

  public update(dtMs: number): void {
    if (this.flashTimer > 0) this.flashTimer = Math.max(0, this.flashTimer - dtMs);
  }

  public render(ctx: CanvasRenderingContext2D): void {
    if (!this.active) return;
    const activeFilter = this.getCurrentFilter();

    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(0, 0, 270, 480);

    ctx.fillStyle = ENDESGA32.gold;
    ctx.font = '9px PixelUI, monospace';
    ctx.fillText('VISOR — LAGARTIXA FILMES', 24, 34);

    // Viewfinder frame
    if (this.previewImg && this.previewImg.complete && this.previewImg.naturalWidth > 0) {
      ctx.drawImage(this.previewImg, 15, 68, 240, 150);
    }

    if (activeFilter.id === 'twilight2008') {
      ctx.fillStyle = 'rgba(25, 95, 102, 0.36)';
      ctx.fillRect(15, 68, 240, 150);
      ctx.strokeStyle = 'rgba(18, 30, 32, 0.72)';
      ctx.lineWidth = 6;
      ctx.strokeRect(18, 71, 234, 144);
    } else if (activeFilter.id === 'mar_brilhante') {
      ctx.fillStyle = 'rgba(18, 78, 137, 0.28)';
      ctx.fillRect(15, 68, 240, 150);
      ctx.fillStyle = ENDESGA32.cyanGlow;
      for (let i = 0; i < 12; i++) {
        const lx = 26 + ((i * 37) % 218);
        const ly = 80 + ((i * 23) % 126);
        ctx.fillRect(lx, ly, 2, 2);
      }
    }

    ctx.strokeStyle = ENDESGA32.white;
    ctx.lineWidth = 2;
    ctx.strokeRect(15, 68, 240, 150);

    // Focus reticle
    const rx = Math.round(this.reticleX);
    const ry = Math.round(this.reticleY);
    ctx.strokeStyle = ENDESGA32.cyanGlow;
    ctx.strokeRect(rx - 26, ry - 18, 52, 36);

    if (this.captured) {
      ctx.fillStyle = ENDESGA32.healGreen;
      ctx.font = '10px PixelUI, monospace';
      ctx.fillText('FOTO SALVA NO ÁLBUM!', 52, 256);
      ctx.fillStyle = ENDESGA32.cyanGlow;
      ctx.font = '8px PixelUI, monospace';
      ctx.fillText(`Filtro aplicado: ${activeFilter.label}`, 64, 278);

      ctx.fillStyle = ENDESGA32.panel;
      ctx.fillRect(30, 340, 210, 62);
      ctx.strokeStyle = ENDESGA32.gold;
      ctx.strokeRect(30, 340, 210, 62);
      ctx.fillStyle = ENDESGA32.white;
      ctx.font = '9px PixelUI, monospace';
      ctx.fillText('GUARDAR E CONTINUAR', 54, 376);
    } else {
      ctx.fillStyle = ENDESGA32.sandLight;
      ctx.font = '8px PixelUI, monospace';
      ctx.fillText('Escolha o filtro da cena:', 18, 256);

      // 3 Filter selector buttons
      for (let i = 0; i < FILTERS.length; i++) {
        const f = FILTERS[i];
        const bx = 15 + i * 82;
        const selected = i === this.filterIndex;
        ctx.fillStyle = selected ? ENDESGA32.seaDeep : ENDESGA32.panel;
        ctx.fillRect(bx, 272, 76, 42);
        ctx.strokeStyle = selected ? ENDESGA32.cyanGlow : ENDESGA32.slate;
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, 272, 76, 42);
        ctx.fillStyle = selected ? ENDESGA32.gold : ENDESGA32.white;
        ctx.font = '7px PixelUI, monospace';
        ctx.fillText(f.label, bx + 5, 297, 66);
      }

      ctx.fillStyle = ENDESGA32.panel;
      ctx.fillRect(15, 340, 114, 62);
      ctx.strokeStyle = ENDESGA32.cyanGlow;
      ctx.strokeRect(15, 340, 114, 62);
      ctx.fillStyle = ENDESGA32.white;
      ctx.font = '8px PixelUI, monospace';
      ctx.fillText('TROCAR FILTRO', 24, 375);

      ctx.fillStyle = ENDESGA32.seaDeep;
      ctx.fillRect(140, 340, 115, 62);
      ctx.strokeStyle = ENDESGA32.gold;
      ctx.strokeRect(140, 340, 115, 62);
      ctx.fillStyle = ENDESGA32.gold;
      ctx.font = '9px PixelUI, monospace';
      ctx.fillText('BATER FOTO!', 160, 375);
    }

    if (this.flashTimer > 0) {
      ctx.fillStyle = `rgba(255,255,255,${(this.flashTimer / 260).toFixed(2)})`;
      ctx.fillRect(0, 0, 270, 480);
    }
  }
}
