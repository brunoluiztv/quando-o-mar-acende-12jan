import { ENDESGA32 } from '../engine/palette';
import { audioManager } from '../audio/audioManager';
import { MinigameResult } from './types';

export class GeckoPhotoGame {
  public active = false;
  private photoId = 'photo_3';
  private filter2008 = false;
  private reticleX = 135;
  private reticleY = 200;
  private flashTimer = 0;
  private captured = false;
  private previewImg: HTMLImageElement | null = null;
  private onDone: ((res: MinigameResult) => void) | null = null;

  public start(photoId: string, onDone: (res: MinigameResult) => void): void {
    this.active = true;
    this.photoId = photoId;
    this.filter2008 = photoId === 'photo_3';
    this.reticleX = 135;
    this.reticleY = 185;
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

  public handleTap(nx: number, ny: number): void {
    if (!this.active) return;

    if (this.captured) {
      const cb = this.onDone;
      const pid = this.photoId;
      this.stop();
      cb?.({ completed: true, score: 100, rank: 'S', photoId: pid });
      return;
    }

    if (ny >= 340 && nx < 135) {
      this.filter2008 = !this.filter2008;
      audioManager.playSfx('menu');
    } else if (ny >= 340 && nx >= 135) {
      audioManager.playSfx('camera_shutter');
      this.flashTimer = 260;
      this.captured = true;
    } else if (ny >= 70 && ny <= 320) {
      this.reticleX = Math.max(40, Math.min(230, nx));
      this.reticleY = Math.max(95, Math.min(280, ny));
    }
  }

  public update(dtMs: number): void {
    if (this.flashTimer > 0) this.flashTimer = Math.max(0, this.flashTimer - dtMs);
  }

  public render(ctx: CanvasRenderingContext2D): void {
    if (!this.active) return;
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(0, 0, 270, 480);

    ctx.fillStyle = ENDESGA32.gold;
    ctx.font = '9px PixelUI, monospace';
    ctx.fillText('VISOR — LAGARTIXA FILMES', 24, 34);

    // Viewfinder frame
    if (this.previewImg && this.previewImg.complete) {
      ctx.drawImage(this.previewImg, 15, 72, 240, 150);
    }
    if (this.filter2008) {
      ctx.fillStyle = 'rgba(25, 95, 102, 0.36)';
      ctx.fillRect(15, 72, 240, 150);
    }

    ctx.strokeStyle = ENDESGA32.white;
    ctx.lineWidth = 2;
    ctx.strokeRect(15, 72, 240, 150);

    // Focus reticle
    const rx = Math.round(this.reticleX);
    const ry = Math.round(this.reticleY);
    ctx.strokeStyle = ENDESGA32.cyanGlow;
    ctx.strokeRect(rx - 26, ry - 18, 52, 36);

    if (this.captured) {
      ctx.fillStyle = ENDESGA32.healGreen;
      ctx.font = '10px PixelUI, monospace';
      ctx.fillText('FOTO SALVA NO ÁLBUM!', 52, 268);
      ctx.fillStyle = ENDESGA32.panel;
      ctx.fillRect(30, 340, 210, 62);
      ctx.strokeStyle = ENDESGA32.gold;
      ctx.strokeRect(30, 340, 210, 62);
      ctx.fillStyle = ENDESGA32.white;
      ctx.fillText('GUARDAR E CONTINUAR', 54, 376);
    } else {
      ctx.fillStyle = this.filter2008 ? ENDESGA32.pineMid : ENDESGA32.panel;
      ctx.fillRect(15, 340, 114, 62);
      ctx.strokeStyle = ENDESGA32.cyanGlow;
      ctx.strokeRect(15, 340, 114, 62);
      ctx.fillStyle = ENDESGA32.white;
      ctx.font = '8px PixelUI, monospace';
      ctx.fillText(this.filter2008 ? 'FILTRO 2008: ON' : 'FILTRO 2008: OFF', 24, 375);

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
