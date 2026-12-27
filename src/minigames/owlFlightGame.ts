import { ENDESGA32 } from '../engine/palette';
import { audioManager } from '../audio/audioManager';
import { drawOverworldCharacter } from '../overworld/sprites';
import { MinigameResult } from './types';

interface SkyItem {
  x: number;
  y: number;
  kind: 'ring' | 'gust';
  collected?: boolean;
}

export class OwlFlightGame {
  public active = false;
  private owlY = 220;
  private targetY = 220;
  private progress = 0; // 0..100%
  private score = 0;
  private items: SkyItem[] = [];
  private finished = false;
  private onDone: ((res: MinigameResult) => void) | null = null;

  public start(onDone: (res: MinigameResult) => void): void {
    this.active = true;
    this.owlY = 220;
    this.targetY = 220;
    this.progress = 0;
    this.score = 0;
    this.items = [];
    this.finished = false;
    this.onDone = onDone;
  }

  public stop(): void {
    this.active = false;
    this.onDone = null;
  }

  public handlePointer(ny: number, down: boolean): void {
    if (!this.active) return;
    if (this.finished && down) {
      const cb = this.onDone;
      const score = this.score;
      this.stop();
      cb?.({ completed: true, score, rank: score >= 300 ? 'S' : 'A' });
      return;
    }
    this.targetY = Math.max(80, Math.min(390, ny));
  }

  public handleKey(key: string): void {
    if (!this.active) return;
    const k = key.toLowerCase();
    if (k === 'arrowup' || k === 'w') this.targetY = Math.max(80, this.targetY - 28);
    if (k === 'arrowdown' || k === 's') this.targetY = Math.min(390, this.targetY + 28);
    if ((k === 'enter' || k === ' ') && this.finished) {
      this.handlePointer(240, true);
    }
  }

  public update(dtMs: number): void {
    if (!this.active || this.finished) return;
    this.owlY += (this.targetY - this.owlY) * Math.min(1, dtMs / 110);
    this.progress = Math.min(100, this.progress + dtMs * 0.0052); // ~19s flight

    if (Math.random() < 0.045) {
      this.items.push({
        x: 280,
        y: 85 + Math.random() * 290,
        kind: Math.random() < 0.65 ? 'ring' : 'gust',
      });
    }

    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.x -= dtMs * 0.14;
      if (!it.collected && Math.abs(it.x - 66) < 20 && Math.abs(it.y - this.owlY) < 22) {
        it.collected = true;
        if (it.kind === 'ring') {
          this.score += 50;
          audioManager.playSfx('quorum_chime');
        } else {
          audioManager.playSfx('wing_gust');
        }
        this.items.splice(i, 1);
        continue;
      }
      if (it.x < -30) this.items.splice(i, 1);
    }

    if (this.progress >= 100) {
      this.finished = true;
      audioManager.playSfx('owl_hoot');
    }
  }

  public render(ctx: CanvasRenderingContext2D, timeMs: number): void {
    if (!this.active) return;
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(0, 0, 270, 480);

    // Parallax stars & moon
    ctx.fillStyle = ENDESGA32.sandLight;
    ctx.fillRect(200, 48, 24, 24);
    for (let i = 0; i < 16; i++) {
      const sx = (270 - ((Math.floor(timeMs * 0.03) + i * 47) % 270));
      const sy = 40 + ((i * 29) % 300);
      ctx.fillStyle = i % 3 === 0 ? ENDESGA32.gold : ENDESGA32.mistLight;
      ctx.fillRect(sx, sy, 2, 2);
    }

    // Distant sea below
    ctx.fillStyle = ENDESGA32.seaDeep;
    ctx.fillRect(0, 412, 270, 68);
    ctx.fillStyle = ENDESGA32.cyanGlow;
    for (let x = 0; x < 270; x += 24) {
      ctx.fillRect((x - Math.floor(timeMs * 0.08) + 270) % 270, 424 + (x % 3) * 6, 12, 2);
    }

    // Items
    for (const it of this.items) {
      const ix = Math.round(it.x);
      const iy = Math.round(it.y);
      if (it.kind === 'ring') {
        ctx.strokeStyle = ENDESGA32.gold;
        ctx.lineWidth = 2;
        ctx.strokeRect(ix - 8, iy - 14, 16, 28);
      } else {
        ctx.fillStyle = ENDESGA32.mistLight;
        ctx.fillRect(ix - 12, iy - 4, 24, 8);
      }
    }

    // Soren & Gylfie flying
    drawOverworldCharacter(ctx, 'soren', 58, Math.round(this.owlY) - 10, timeMs, { moving: true });
    drawOverworldCharacter(ctx, 'gylfie', 26, Math.round(this.owlY) - 24, timeMs);

    // HUD
    ctx.fillStyle = 'rgba(24,20,37,0.85)';
    ctx.fillRect(0, 0, 270, 46);
    ctx.fillStyle = ENDESGA32.gold;
    ctx.font = '9px PixelUI, monospace';
    ctx.fillText("VOO NOTURNO DE GA'HOOLE", 12, 16);
    ctx.fillStyle = ENDESGA32.cyanGlow;
    ctx.fillText(`Rumo a La Push: ${Math.floor(this.progress)}%  |  ${this.score} pts`, 12, 34);

    if (this.finished) {
      ctx.fillStyle = 'rgba(24,20,37,0.92)';
      ctx.fillRect(24, 175, 222, 130);
      ctx.strokeStyle = ENDESGA32.gold;
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 175, 222, 130);
      ctx.fillStyle = ENDESGA32.gold;
      ctx.font = '10px PixelUI, monospace';
      ctx.fillText('POUSO EM LA PUSH!', 64, 206);
      ctx.fillStyle = ENDESGA32.white;
      ctx.font = '9px PixelUI, monospace';
      ctx.fillText(`Estrelas: ${this.score} pts`, 44, 234, 185);
      ctx.fillStyle = ENDESGA32.cyanGlow;
      ctx.fillText('TOQUE PARA POUSAR', 66, 278);
    }
  }
}
