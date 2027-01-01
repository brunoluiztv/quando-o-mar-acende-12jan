import { ENDESGA32 } from '../engine/palette';
import { drawUiFx } from '../engine/uiFxSprites';
import { audioManager } from '../audio/audioManager';
import { MinigameResult } from './types';

interface Ingredient {
  id: string;
  label: string;
  color: string;
  added: boolean;
}

export class BiotechLabGame {
  public active = false;
  private phase: 'mix' | 'agitate' | 'done' = 'mix';
  private ingredients: Ingredient[] = [];
  private waveProgress = 0; // 0..3
  private cursorX = 50;
  private cursorDir = 1;
  private onDone: ((res: MinigameResult) => void) | null = null;

  public start(onDone: (res: MinigameResult) => void): void {
    this.active = true;
    this.phase = 'mix';
    this.ingredients = [
      { id: 'mar', label: 'Água do Mar', color: ENDESGA32.seaBright, added: false },
      { id: 'cultura', label: 'Cultura Azul', color: ENDESGA32.cyanGlow, added: false },
      { id: 'brisa', label: 'Brisa do Mar', color: ENDESGA32.gold, added: false },
    ];
    this.waveProgress = 0;
    this.cursorX = 50;
    this.cursorDir = 1;
    this.onDone = onDone;
  }

  public stop(): void {
    this.active = false;
    this.onDone = null;
  }

  public handleTap(nx: number, ny: number): void {
    if (!this.active) return;

    if (this.phase === 'mix') {
      // 3 ingredient cards across x: 14..256, y: 245..345
      if (ny >= 240 && ny <= 355) {
        const idx = Math.max(0, Math.min(2, Math.floor((nx - 14) / 81)));
        const ing = this.ingredients[idx];
        if (ing && !ing.added) {
          ing.added = true;
          audioManager.playSfx('pipette_click');
          if (this.ingredients.every((item) => item.added)) {
            audioManager.playSfx('quorum_chime');
            this.phase = 'agitate';
          }
        }
        return;
      }
      // Or allow tapping any unadded ingredient via confirm area
      if (ny >= 365) {
        const next = this.ingredients.find((item) => !item.added);
        if (next) {
          next.added = true;
          audioManager.playSfx('pipette_click');
          if (this.ingredients.every((item) => item.added)) {
            audioManager.playSfx('quorum_chime');
            this.phase = 'agitate';
          }
        }
      }
      return;
    }

    if (this.phase === 'agitate') {
      if (ny >= 260) {
        if (Math.abs(this.cursorX - 135) <= 42) {
          this.waveProgress = Math.min(3, this.waveProgress + 1);
          audioManager.playSfx('quorum_chime');
          if (this.waveProgress >= 3) {
            this.phase = 'done';
          }
        } else {
          audioManager.playSfx('guitar_miss');
        }
      }
      return;
    }

    if (this.phase === 'done' && ny >= 320) {
      const cb = this.onDone;
      this.stop();
      cb?.({ completed: true, score: 100, rank: 'S' });
    }
  }

  public update(dtMs: number): void {
    if (!this.active || this.phase !== 'agitate') return;
    this.cursorX += this.cursorDir * (dtMs * 0.125);
    if (this.cursorX >= 232) {
      this.cursorX = 232;
      this.cursorDir = -1;
    } else if (this.cursorX <= 38) {
      this.cursorX = 38;
      this.cursorDir = 1;
    }
  }

  public render(ctx: CanvasRenderingContext2D, timeMs: number): void {
    if (!this.active) return;

    // Night beach backdrop
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(0, 0, 270, 480);

    // Moonlit sea band
    ctx.fillStyle = ENDESGA32.seaDeep;
    ctx.fillRect(0, 72, 270, 56);
    const waveOffset = Math.floor(timeMs / 240) % 16;
    ctx.fillStyle = ENDESGA32.cyanGlow;
    for (let x = -16; x < 270; x += 28) {
      ctx.fillRect(x + waveOffset, 96, 14, 2);
      ctx.fillRect(x + 10 - waveOffset, 112, 10, 2);
    }

    // Wooden beach table
    ctx.fillStyle = ENDESGA32.sandLight;
    ctx.fillRect(0, 128, 270, 352);
    ctx.fillStyle = ENDESGA32.woodDark;
    ctx.fillRect(0, 140, 270, 340);
    ctx.fillStyle = ENDESGA32.bark;
    ctx.fillRect(0, 140, 270, 4);
    ctx.fillRect(0, 224, 270, 3);
    ctx.fillRect(0, 356, 270, 3);

    // Header
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(10, 10, 250, 54);
    ctx.strokeStyle = ENDESGA32.cyanGlow;
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, 250, 54);
    ctx.fillStyle = ENDESGA32.gold;
    ctx.font = '9px PixelUI, monospace';
    ctx.fillText('MESA DE PRAIA — MAR BRILHANTE', 20, 29, 230);
    ctx.fillStyle = ENDESGA32.white;
    ctx.font = '8px PixelUI, monospace';
    ctx.fillText('Prepare o frasco azul para iluminar a costa!', 20, 49, 230);

    // Central Glowing Flask
    const addedCount = this.ingredients.filter((i) => i.added).length;
    const fx = 109;
    const fy = 152;
    // Night-sea backdrop + wooden beach bench
    ctx.fillStyle = ENDESGA32.panel;
    ctx.fillRect(10, 72, 250, 100);
    ctx.fillStyle = ENDESGA32.seaDeep;
    ctx.fillRect(10, 150, 250, 22);
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = i % 3 === 0 ? ENDESGA32.white : ENDESGA32.cyanGlow;
      ctx.fillRect((i * 29 + Math.floor(timeMs / 60)) % 246 + 12, 154 + (i % 3) * 5, 5, 1);
    }
    ctx.fillStyle = ENDESGA32.bark;
    ctx.fillRect(10, 172, 250, 48);
    ctx.fillStyle = ENDESGA32.woodDark;
    for (const by of [174, 190, 206]) {
      ctx.fillRect(10, by, 250, 12);
      ctx.fillStyle = ENDESGA32.sandShadow;
      ctx.fillRect(16 + (by % 40), by + 3, 38, 1);
      ctx.fillRect(150 - (by % 30), by + 7, 46, 1);
      ctx.fillStyle = ENDESGA32.woodDark;
    }
    const flaskDrawn = drawUiFx(ctx, 'erlenmeyer_flask', fx - 6, fy + 4, 64, 64);
    if (flaskDrawn) {
      const lvl = addedCount === 0 ? 0 : addedCount === 1 ? 10 : addedCount === 2 ? 20 : 30;
      if (lvl > 0) {
        const glow = addedCount >= 3 && (this.phase === 'done' || Math.sin(timeMs / 180) > 0);
        ctx.fillStyle = addedCount >= 3 ? (glow ? ENDESGA32.cyanGlow : ENDESGA32.seaBright) : addedCount === 2 ? ENDESGA32.seaBright : ENDESGA32.seaDeep;
        for (let k = 0; k < lvl; k++) {
          const y = fy + 60 - k;
          const half = Math.round(18 - k * 0.35);
          ctx.fillRect(fx + 26 - half, y, half * 2, 1);
        }
        for (let b = 0; b < addedCount + 1; b++) {
          const by = fy + 58 - ((timeMs / 30 + b * 11) % lvl);
          ctx.fillStyle = b % 2 ? ENDESGA32.white : ENDESGA32.cyanGlow;
          ctx.fillRect(fx + 18 + b * 5, Math.round(by), 2, 2);
        }
      }
    }
    if (!flaskDrawn) {
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(fx + 18, fy, 16, 18);
    ctx.fillRect(fx + 10, fy + 16, 32, 10);
    ctx.fillRect(fx + 4, fy + 26, 44, 42);
    ctx.fillStyle = ENDESGA32.mistLight;
    ctx.fillRect(fx + 20, fy + 2, 12, 16);
    ctx.fillRect(fx + 12, fy + 18, 28, 8);
    ctx.fillRect(fx + 6, fy + 28, 40, 38);

    // Liquid layers inside flask
    if (addedCount >= 1) {
      ctx.fillStyle = ENDESGA32.seaDeep;
      ctx.fillRect(fx + 8, fy + 52, 36, 12);
    }
    if (addedCount >= 2) {
      ctx.fillStyle = ENDESGA32.seaBright;
      ctx.fillRect(fx + 8, fy + 40, 36, 14);
    }
    if (addedCount >= 3) {
      const glow = this.phase === 'done' || Math.sin(timeMs / 180) > 0;
      ctx.fillStyle = glow ? ENDESGA32.cyanGlow : ENDESGA32.seaBright;
      ctx.fillRect(fx + 8, fy + 30, 36, 34);
      ctx.fillStyle = ENDESGA32.white;
      ctx.fillRect(fx + 14, fy + 36, 4, 4);
      ctx.fillRect(fx + 32, fy + 44, 3, 3);
    }
    }

    if (this.phase === 'mix') {
      ctx.fillStyle = ENDESGA32.bg;
      ctx.fillRect(14, 224, 242, 20);
      ctx.fillStyle = ENDESGA32.gold;
      ctx.font = '8px PixelUI, monospace';
      ctx.fillText('PASSO 1: Toque nos 3 ingredientes da mesa!', 22, 237, 228);

      for (let i = 0; i < this.ingredients.length; i++) {
        const ing = this.ingredients[i];
        const cx = 14 + i * 82;
        const cy = 252;
        ctx.fillStyle = ing.added ? ENDESGA32.pineDark : ENDESGA32.panel;
        ctx.fillRect(cx, cy, 78, 92);
        ctx.strokeStyle = ing.added ? ENDESGA32.healGreen : ENDESGA32.gold;
        ctx.lineWidth = 2;
        ctx.strokeRect(cx, cy, 78, 92);

        // Ingredient icon (PixelLab 2x HD)
        const icon = i === 0 ? 'ing_seawater' : i === 1 ? 'ing_shell' : 'ing_ipomoea';
        if (!drawUiFx(ctx, icon, cx + 23, cy + 12, 32, 32)) {
          ctx.fillStyle = ing.color;
          ctx.fillRect(cx + 26, cy + 16, 26, 28);
        }

        ctx.fillStyle = ENDESGA32.white;
        ctx.font = '8px PixelUI, monospace';
        ctx.fillText(ing.label, cx + 6, cy + 64, 66);
        ctx.fillStyle = ing.added ? ENDESGA32.healGreen : ENDESGA32.cyanGlow;
        ctx.fillText(ing.added ? 'NO FRASCO!' : 'TOCAR', cx + 12, cy + 80, 56);
      }

      ctx.fillStyle = ENDESGA32.panel;
      ctx.fillRect(20, 372, 230, 56);
      ctx.strokeStyle = ENDESGA32.cyanGlow;
      ctx.strokeRect(20, 372, 230, 56);
      ctx.fillStyle = ENDESGA32.white;
      ctx.font = '9px PixelUI, monospace';
      ctx.fillText(`Ingredientes no frasco: ${addedCount}/3`, 48, 405);
    } else {
      ctx.fillStyle = ENDESGA32.bg;
      ctx.fillRect(14, 224, 242, 20);
      ctx.fillStyle = this.phase === 'done' ? ENDESGA32.cyanGlow : ENDESGA32.gold;
      ctx.font = '8px PixelUI, monospace';
      ctx.fillText(
        this.phase === 'done'
          ? 'MAR BRILHANTE ACESO! Pronto pro Soren!'
          : `PASSO 2: Agite no brilho central! (${this.waveProgress}/3)`,
        20,
        237,
        230,
      );

      // Wave rhythm bar
      ctx.fillStyle = ENDESGA32.bg;
      ctx.fillRect(26, 260, 218, 28);
      ctx.fillStyle = ENDESGA32.seaDeep;
      ctx.fillRect(93, 262, 84, 24);
      ctx.strokeStyle = ENDESGA32.cyanGlow;
      ctx.strokeRect(93, 262, 84, 24);

      const px = Math.round(this.cursorX);
      ctx.fillStyle = ENDESGA32.gold;
      ctx.fillRect(px - 4, 256, 8, 36);
      ctx.fillStyle = ENDESGA32.white;
      ctx.fillRect(px - 1, 258, 2, 32);

      // 3 Glowing Shell indicators
      for (let i = 0; i < 3; i++) {
        const sx = 54 + i * 70;
        const lit = i < this.waveProgress;
        ctx.fillStyle = lit ? ENDESGA32.seaDeep : ENDESGA32.panel;
        ctx.fillRect(sx, 300, 24, 20);
        ctx.strokeStyle = lit ? ENDESGA32.cyanGlow : ENDESGA32.mistLight;
        ctx.strokeRect(sx, 300, 24, 20);
        ctx.globalAlpha = lit ? 1 : 0.4;
        drawUiFx(ctx, 'ing_shell', sx + 2, 300, 20, 20);
        ctx.globalAlpha = 1;
      }

      ctx.fillStyle = this.phase === 'done' ? ENDESGA32.seaDeep : ENDESGA32.panel;
      ctx.fillRect(20, 344, 230, 74);
      ctx.strokeStyle = this.phase === 'done' ? ENDESGA32.gold : ENDESGA32.cyanGlow;
      ctx.lineWidth = 2;
      ctx.strokeRect(20, 344, 230, 74);
      ctx.fillStyle = ENDESGA32.white;
      ctx.font = '10px PixelUI, monospace';
      ctx.fillText(
        this.phase === 'done' ? 'LEVAR FRASCO AO SOREN' : 'TOQUE P/ AGITAR NA ONDA!',
        38,
        386,
      );
    }
  }
}
