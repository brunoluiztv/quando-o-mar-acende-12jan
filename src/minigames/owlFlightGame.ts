import { ENDESGA32 } from '../engine/palette';
import { drawUiFx } from '../engine/uiFxSprites';
import { audioManager } from '../audio/audioManager';
import { drawOverworldCharacter } from '../overworld/sprites';
import { MinigameResult } from './types';

interface SkyItem {
  x: number;
  y: number;
  kind: 'ring' | 'gust' | 'metal_feather';
  vx?: number;
  collected?: boolean;
}

export class OwlFlightGame {
  public active = false;
  private act: 'act1' | 'act2' = 'act1';
  private owlY = 210;
  private targetY = 210;
  private progress = 0; // Act 1: 0..100%
  private score = 0;
  private items: SkyItem[] = [];

  // Act 2: Bico de Metal ambush
  private bossY = 200;
  private bossDir = 1;
  private hitsRemaining = 3;
  private openWindowMs = 0;
  private windowCooldownMs = 1500;
  private dashMs = 0;
  private dashCooldownMs = 0;
  private dashHitConsumed = false;
  private stunMs = 0;

  private finished = false;
  private onDone: ((res: MinigameResult) => void) | null = null;

  public start(onDone: (res: MinigameResult) => void): void {
    this.active = true;
    this.act = 'act1';
    this.owlY = 210;
    this.targetY = 210;
    this.progress = 0;
    this.score = 0;
    this.items = [];
    this.bossY = 200;
    this.bossDir = 1;
    this.hitsRemaining = 3;
    this.openWindowMs = 0;
    this.windowCooldownMs = 1400;
    this.dashMs = 0;
    this.dashCooldownMs = 0;
    this.dashHitConsumed = false;
    this.stunMs = 0;
    this.finished = false;
    this.onDone = onDone;
  }

  public stop(): void {
    this.active = false;
    this.onDone = null;
  }

  public triggerInvestida(): void {
    if (!this.active || this.finished) return;
    if (this.dashCooldownMs > 0 || this.dashMs > 0) return;
    this.dashMs = 320;
    this.dashCooldownMs = 1100;
    this.dashHitConsumed = false;
    audioManager.playSfx('wing_gust');
  }

  public handlePointer(nxOrLy: number, nyOrDown: number | boolean, maybeDown?: boolean): void {
    if (!this.active) return;
    const hasCoords = typeof nyOrDown === 'number' && typeof maybeDown === 'boolean';
    const nx = hasCoords ? nxOrLy : 135;
    const ny = hasCoords ? nyOrDown : nxOrLy;
    const down = hasCoords ? maybeDown : Boolean(nyOrDown);

    if (this.finished && down) {
      const cb = this.onDone;
      const score = this.score;
      this.stop();
      cb?.({ completed: true, score, rank: score >= 350 ? 'S' : 'A' });
      return;
    }

    if (!down) return;

    // Dedicated mobile button bar (y = 408..472)
    if (ny >= 404) {
      if (nx < 92) {
        this.targetY = Math.max(76, this.targetY - 38);
      } else if (nx < 178) {
        this.targetY = Math.min(372, this.targetY + 38);
      } else {
        this.triggerInvestida();
      }
      return;
    }

    this.targetY = Math.max(76, Math.min(372, ny));
  }

  public handleKey(key: string): void {
    if (!this.active) return;
    const k = key.toLowerCase();
    if (k === 'arrowup' || k === 'w') this.targetY = Math.max(76, this.targetY - 30);
    if (k === 'arrowdown' || k === 's') this.targetY = Math.min(372, this.targetY + 30);
    if (k === ' ' || k === 'enter') {
      if (this.finished) {
        this.handlePointer(135, 240, true);
      } else {
        this.triggerInvestida();
      }
    }
  }

  public update(dtMs: number): void {
    if (!this.active || this.finished) return;

    this.owlY += (this.targetY - this.owlY) * Math.min(1, dtMs / 100);
    if (this.dashMs > 0) this.dashMs = Math.max(0, this.dashMs - dtMs);
    if (this.dashCooldownMs > 0) this.dashCooldownMs = Math.max(0, this.dashCooldownMs - dtMs);
    if (this.stunMs > 0) this.stunMs = Math.max(0, this.stunMs - dtMs);

    const sorenX = this.dashMs > 0 ? 128 : 66;

    if (this.act === 'act1') {
      this.progress = Math.min(100, this.progress + dtMs * 0.0085); // ~12s Act 1

      if (Math.random() < 0.05) {
        this.items.push({
          x: 280,
          y: 84 + Math.random() * 276,
          kind: Math.random() < 0.68 ? 'ring' : 'gust',
        });
      }

      for (let i = this.items.length - 1; i >= 0; i--) {
        const it = this.items[i];
        it.x -= dtMs * (this.dashMs > 0 ? 0.2 : 0.14);
        if (!it.collected && Math.abs(it.x - sorenX) < 22 && Math.abs(it.y - this.owlY) < 24) {
          it.collected = true;
          if (it.kind === 'ring') {
            this.score += 50;
            audioManager.playSfx('quorum_chime');
          } else if (this.dashMs <= 0) {
            audioManager.playSfx('wing_gust');
          }
          this.items.splice(i, 1);
          continue;
        }
        if (it.x < -30) this.items.splice(i, 1);
      }

      if (this.progress >= 100) {
        this.act = 'act2';
        this.items = [];
        this.openWindowMs = 0;
        this.windowCooldownMs = 900;
        audioManager.playSfx('metal_clink');
      }
      return;
    }

    // Act 2: Bico de Metal aerial ambush!
    this.bossY += this.bossDir * dtMs * 0.075;
    if (this.bossY >= 340) {
      this.bossY = 340;
      this.bossDir = -1;
    } else if (this.bossY <= 92) {
      this.bossY = 92;
      this.bossDir = 1;
    }

    if (this.openWindowMs > 0) {
      this.openWindowMs = Math.max(0, this.openWindowMs - dtMs);
      if (this.dashMs > 0 && !this.dashHitConsumed && Math.abs(this.owlY - this.bossY) < 82) {
        this.dashHitConsumed = true;
        this.openWindowMs = 0;
        this.windowCooldownMs = 1400;
        this.hitsRemaining = Math.max(0, this.hitsRemaining - 1);
        this.score += 120;
        audioManager.playSfx('metal_clink');
        audioManager.playSfx('quorum_chime');
        if (this.hitsRemaining <= 0) {
          this.finished = true;
          audioManager.playSfx('owl_hoot');
          return;
        }
      }
    } else {
      this.windowCooldownMs -= dtMs;
      if (this.windowCooldownMs <= 0) {
        this.openWindowMs = 2100;
        this.windowCooldownMs = 1800;
      } else if (Math.random() < 0.036) {
        this.items.push({
          x: 204,
          y: this.bossY + (Math.random() - 0.5) * 32,
          kind: 'metal_feather',
          vx: 0.165,
        });
      }
    }

    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.x -= dtMs * (it.vx || 0.16);
      if (!it.collected && Math.abs(it.x - sorenX) < 18 && Math.abs(it.y - this.owlY) < 20) {
        it.collected = true;
        if (this.dashMs <= 0) {
          this.score = Math.max(0, this.score - 15);
          this.stunMs = 350;
          audioManager.playSfx('metal_clink');
        }
        this.items.splice(i, 1);
        continue;
      }
      if (it.x < -24) this.items.splice(i, 1);
    }
  }

  public render(ctx: CanvasRenderingContext2D, timeMs: number): void {
    if (!this.active) return;
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(0, 0, 270, 480);

    // Parallax stars & moon
    if (!drawUiFx(ctx, 'moon_crescent', 200, 48, 28, 28)) {
      ctx.fillStyle = ENDESGA32.sandLight;
      ctx.fillRect(204, 52, 22, 22);
    }
    for (let i = 0; i < 16; i++) {
      const sx = 270 - ((Math.floor(timeMs * 0.03) + i * 47) % 270);
      const sy = 50 + ((i * 29) % 300);
      ctx.fillStyle = i % 3 === 0 ? ENDESGA32.gold : ENDESGA32.mistLight;
      ctx.fillRect(sx, sy, 2, 2);
    }

    // Distant pine cliffs & sea
    const cliffOff = Math.floor(timeMs * 0.02) % 40;
    ctx.fillStyle = ENDESGA32.panel;
    ctx.fillRect(0, 378, 270, 8);
    ctx.fillStyle = ENDESGA32.pineDark;
    for (let x = -40; x < 290; x += 20) {
      const bx = x - cliffOff;
      const h = 8 + ((x * 3 + 400) % 12);
      for (let k = 0; k < h; k++) {
        const w = Math.max(1, Math.round((k / h) * 6));
        ctx.fillRect(bx + 7 - w, 386 - h + k, w * 2, 1);
      }
    }
    ctx.fillStyle = ENDESGA32.seaDeep;
    ctx.fillRect(0, 386, 270, 22);
    ctx.fillStyle = ENDESGA32.cyanGlow;
    for (let x = 0; x < 270; x += 24) {
      ctx.fillRect((x - Math.floor(timeMs * 0.08) + 270) % 270, 394 + (x % 2) * 4, 12, 2);
    }
    const boatBob = Math.round(Math.sin(timeMs / 280));
    drawOverworldCharacter(ctx, 'barco_travessia', 44, 392 + boatBob, timeMs, { noShadow: true });

    // Items / projectiles
    for (const it of this.items) {
      const ix = Math.round(it.x);
      const iy = Math.round(it.y);
      if (it.kind === 'ring') {
        if (drawUiFx(ctx, 'wind_ring', ix - 8, iy - 14, 16, 28)) continue;
        ctx.strokeStyle = ENDESGA32.gold;
        ctx.lineWidth = 2;
        ctx.strokeRect(ix - 8, iy - 14, 16, 28);
      } else if (it.kind === 'metal_feather') {
        if (drawUiFx(ctx, 'proj_feather', ix - 8, iy - 8, 16, 16)) continue;
        ctx.fillStyle = ENDESGA32.mistLight;
        ctx.fillRect(ix - 7, iy - 2, 14, 4);
        ctx.fillStyle = ENDESGA32.soulRed;
        ctx.fillRect(ix - 7, iy - 1, 4, 2);
      } else {
        if (drawUiFx(ctx, 'wind_gust', ix - 11, iy - 4, 22, 8)) continue;
        ctx.fillStyle = ENDESGA32.mistLight;
        ctx.fillRect(ix - 12, iy - 4, 24, 8);
      }
    }

    // Dash trail
    const sorenDrawX = this.dashMs > 0 ? 116 : 58;
    if (this.dashMs > 0) {
      ctx.fillStyle = 'rgba(44, 232, 245, 0.45)';
      ctx.fillRect(sorenDrawX - 36, Math.round(this.owlY) - 6, 36, 12);
      ctx.fillStyle = ENDESGA32.gold;
      ctx.fillRect(sorenDrawX - 20, Math.round(this.owlY) - 2, 20, 4);
    }

    // Soren flying solo (moving: true uses soren_fly_right)
    const blinkSkip = this.stunMs > 0 && Math.floor(this.stunMs / 70) % 2 === 0;
    if (!blinkSkip) {
      drawOverworldCharacter(ctx, 'soren', sorenDrawX, Math.round(this.owlY) - 10, timeMs, { moving: true, dir: 'right' });
    }

    // Act 2 Boss: Bico de Metal
    if (this.act === 'act2' && !this.finished) {
      const bx = 212;
      const by = Math.round(this.bossY) - 10;
      if (this.openWindowMs > 0) {
        ctx.strokeStyle = Math.floor(timeMs / 100) % 2 === 0 ? ENDESGA32.gold : ENDESGA32.cyanGlow;
        ctx.lineWidth = 2;
        ctx.strokeRect(bx - 14, by - 14, 44, 44);
      }
      drawOverworldCharacter(ctx, 'bico_metal', bx, by, timeMs, { moving: true });
    }

    // Top HUD
    ctx.fillStyle = 'rgba(24,20,37,0.9)';
    ctx.fillRect(0, 0, 270, 50);
    ctx.fillStyle = ENDESGA32.gold;
    ctx.font = '8px PixelUI, monospace';
    if (this.act === 'act1') {
      ctx.fillText("ATO 1: CORRENTES DE HOOLEMEERE", 10, 16);
      ctx.fillStyle = ENDESGA32.cyanGlow;
      ctx.fillText(`Rumo a La Push: ${Math.floor(this.progress)}%  |  ${this.score} pts`, 10, 34);
    } else {
      ctx.fillText('ATO 2: EMBOSCADA DE BICO DE METAL!', 10, 16);
      ctx.fillStyle = this.openWindowMs > 0 ? ENDESGA32.gold : ENDESGA32.cyanGlow;
      ctx.fillText(
        this.openWindowMs > 0
          ? 'BRECHA! USE ⚡ INVESTIDA AGORA!'
          : `Guarda do Bico de Metal: ${this.hitsRemaining}/3  |  ${this.score} pts`,
        10,
        34,
      );
    }

    // 3 Dedicated Mobile Controls Bar (y = 408..472)
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(0, 404, 270, 76);

    const drawBtn = (x: number, w: number, label: string, border: string, bg: string, fg: string) => {
      ctx.fillStyle = bg;
      ctx.fillRect(x, 410, w, 62);
      ctx.strokeStyle = border;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, 410, w, 62);
      ctx.fillStyle = fg;
      ctx.font = '9px PixelUI, monospace';
      ctx.fillText(label, x + 8, 445, w - 14);
    };

    drawBtn(8, 80, '▲ Subir', ENDESGA32.mistLight, ENDESGA32.panel, ENDESGA32.white);
    drawBtn(94, 82, '▼ Mergulhar', ENDESGA32.mistLight, ENDESGA32.panel, ENDESGA32.white);
    const dashReady = this.dashCooldownMs <= 0;
    drawBtn(
      182,
      80,
      dashReady ? '⚡ Investida' : '⚡ Recarg.',
      this.openWindowMs > 0 && dashReady ? ENDESGA32.gold : ENDESGA32.cyanGlow,
      dashReady ? ENDESGA32.seaDeep : ENDESGA32.panel,
      dashReady ? ENDESGA32.gold : ENDESGA32.mistMid,
    );

    if (this.finished) {
      ctx.fillStyle = 'rgba(24,20,37,0.94)';
      ctx.fillRect(20, 162, 230, 146);
      ctx.strokeStyle = ENDESGA32.gold;
      ctx.lineWidth = 2;
      ctx.strokeRect(20, 162, 230, 146);
      ctx.fillStyle = ENDESGA32.gold;
      ctx.font = '10px PixelUI, monospace';
      ctx.fillText('BICO DE METAL DERROTADO!', 36, 194);
      ctx.fillStyle = ENDESGA32.white;
      ctx.font = '9px PixelUI, monospace';
      ctx.fillText(`Pouso seguro em La Push • ${this.score} pts`, 32, 224, 206);
      ctx.fillStyle = ENDESGA32.cyanGlow;
      ctx.fillText('TOQUE PARA POUSAR', 66, 276);
    }
  }
}
