import { ENDESGA32 } from '../engine/palette';
import { drawUiFx } from '../engine/uiFxSprites';
import { audioManager } from '../audio/audioManager';
import { MinigameResult } from './types';

export class GeckoPhotoGame {
  public active = false;
  private photoId = 'photo_3';
  private reticleX = 135;
  private reticleY = 152;
  private flashTimer = 0;
  private captured = false;
  private previewImg: HTMLImageElement | null = null;
  private onDone: ((res: MinigameResult) => void) | null = null;

  public start(photoId: string, onDone: (res: MinigameResult) => void): void {
    this.active = true;
    this.photoId = photoId;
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

  public handleTap(nx: number, ny: number): void {
    if (!this.active) return;

    if (this.captured) {
      if (ny >= 300) {
        const cb = this.onDone;
        const pid = this.photoId;
        this.stop();
        cb?.({ completed: true, score: 100, rank: 'S', photoId: pid });
      }
      return;
    }

    if (ny >= 300) {
      audioManager.playSfx('camera_shutter');
      this.flashTimer = 260;
      this.captured = true;
    } else if (ny >= 68 && ny <= 218) {
      this.reticleX = Math.max(40, Math.min(230, nx));
      this.reticleY = Math.max(90, Math.min(200, ny));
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

    // Camera body bezel
    ctx.fillStyle = ENDESGA32.panel;
    ctx.fillRect(9, 58, 252, 170);
    ctx.fillStyle = ENDESGA32.slate;
    ctx.fillRect(9, 58, 252, 2);

    if (this.previewImg && this.previewImg.complete && this.previewImg.naturalWidth > 0) {
      ctx.drawImage(this.previewImg, 15, 68, 240, 150);
    }

    ctx.strokeStyle = ENDESGA32.white;
    ctx.lineWidth = 2;
    ctx.strokeRect(15, 68, 240, 150);

    // Viewfinder HUD markers (outside subject centre)
    ctx.font = '8px PixelUI, monospace';
    ctx.fillStyle = Math.floor(Date.now() / 500) % 2 ? ENDESGA32.soulRed : ENDESGA32.crimsonDark;
    ctx.fillRect(22, 75, 4, 4);
    ctx.fillStyle = ENDESGA32.mistLight;
    ctx.fillText('REC', 29, 80);
    ctx.fillText('ISO 400', 206, 80);
    ctx.fillStyle = ENDESGA32.amber;
    ctx.fillText('12/01', 218, 212);
    ctx.fillStyle = 'rgba(192,203,220,0.35)';
    for (const gx of [95, 175]) for (let gy = 72; gy < 216; gy += 6) ctx.fillRect(gx, gy, 1, 2);
    for (const gy of [118, 168]) for (let gx = 19; gx < 252; gx += 6) ctx.fillRect(gx, gy, 2, 1);

    // Focus reticle: 4 L-brackets + centre cross
    const rx = Math.round(this.reticleX);
    const ry = Math.round(this.reticleY);
    ctx.fillStyle = ENDESGA32.cyanGlow;
    for (const [bx, by, sx, sy] of [[-26, -18, 1, 1], [26, -18, -1, 1], [-26, 18, 1, -1], [26, 18, -1, -1]]) {
      ctx.fillRect(rx + bx - (sx < 0 ? 2 : 0), ry + by - (sy < 0 ? 2 : 0), 8 * sx || 2, 2);
      ctx.fillRect(rx + bx - (sx < 0 ? 2 : 0), ry + by - (sy < 0 ? 2 : 0), 2, 8 * sy || 2);
    }
    ctx.fillStyle = ENDESGA32.white;
    ctx.fillRect(rx - 4, ry, 9, 1);
    ctx.fillRect(rx, ry - 4, 1, 9);

    if (this.captured) {
      ctx.fillStyle = ENDESGA32.healGreen;
      ctx.font = '10px PixelUI, monospace';
      ctx.fillText('FOTO SALVA NO ÁLBUM!', 52, 262);

      ctx.fillStyle = ENDESGA32.panel;
      ctx.fillRect(30, 316, 210, 64);
      ctx.strokeStyle = ENDESGA32.gold;
      ctx.lineWidth = 2;
      ctx.strokeRect(30, 316, 210, 64);
      ctx.fillStyle = ENDESGA32.white;
      ctx.font = '9px PixelUI, monospace';
      ctx.fillText('GUARDAR E CONTINUAR', 54, 353);
    } else {
      ctx.fillStyle = ENDESGA32.sandLight;
      ctx.font = '8px PixelUI, monospace';
      ctx.fillText('Toque no visor para focar a cena:', 24, 258);

      ctx.fillStyle = ENDESGA32.seaDeep;
      ctx.fillRect(30, 316, 210, 64);
      ctx.strokeStyle = ENDESGA32.gold;
      ctx.lineWidth = 2;
      ctx.strokeRect(30, 316, 210, 64);
      ctx.fillStyle = ENDESGA32.gold;
      ctx.font = '10px PixelUI, monospace';
      ctx.fillText('📷 BATER FOTO!', 76, 354);
      drawUiFx(ctx, 'badge_camera', 56, 340, 14, 14);
    }

    if (this.flashTimer > 0) {
      ctx.fillStyle = `rgba(255,255,255,${(this.flashTimer / 260).toFixed(2)})`;
      ctx.fillRect(0, 0, 270, 480);
    }
  }
}
