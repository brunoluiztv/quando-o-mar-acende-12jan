import { ENDESGA32 } from '../engine/palette';
import { audioManager } from '../audio/audioManager';
import { MinigameResult } from './types';

export class BiotechLabGame {
  public active = false;
  private phase: 'calibrate' | 'dispense' | 'done' = 'calibrate';
  private volumeUl = 80;
  private wellStates = [false, false, false];
  private cursorX = 50;
  private cursorDir = 1;
  private onDone: ((res: MinigameResult) => void) | null = null;

  public start(onDone: (res: MinigameResult) => void): void {
    this.active = true;
    this.phase = 'calibrate';
    this.volumeUl = 80;
    this.wellStates = [false, false, false];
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

    if (this.phase === 'calibrate') {
      if (nx < 135 && ny >= 240 && ny <= 340) {
        this.volumeUl = Math.max(20, this.volumeUl - 20);
        audioManager.playSfx('pipette_click');
      } else if (nx >= 135 && ny >= 240 && ny <= 340) {
        this.volumeUl = Math.min(260, this.volumeUl + 20);
        audioManager.playSfx('pipette_click');
      } else if (ny >= 360) {
        if (this.volumeUl === 200) {
          audioManager.playSfx('quorum_chime');
          this.phase = 'dispense';
        } else {
          audioManager.playSfx('guitar_miss');
        }
      }
      return;
    }

    if (this.phase === 'dispense') {
      if (ny >= 260) {
        // Check alignment with the 3 wells at x = 68, 135, 202
        const wellsX = [68, 135, 202];
        let hitAny = false;
        for (let i = 0; i < 3; i++) {
          if (!this.wellStates[i] && Math.abs(this.cursorX - wellsX[i]) <= 22) {
            this.wellStates[i] = true;
            hitAny = true;
            audioManager.playSfx('pipette_click');
          }
        }
        if (!hitAny) audioManager.playSfx('guitar_miss');
        if (this.wellStates.every(Boolean)) {
          audioManager.playSfx('quorum_chime');
          this.phase = 'done';
        }
      }
      return;
    }

    if (this.phase === 'done' && ny >= 340) {
      const cb = this.onDone;
      this.stop();
      cb?.({ completed: true, score: 100, rank: 'S' });
    }
  }

  public update(dtMs: number): void {
    if (!this.active || this.phase !== 'dispense') return;
    this.cursorX += this.cursorDir * (dtMs * 0.13);
    if (this.cursorX >= 224) {
      this.cursorX = 224;
      this.cursorDir = -1;
    } else if (this.cursorX <= 46) {
      this.cursorX = 46;
      this.cursorDir = 1;
    }
  }

  public render(ctx: CanvasRenderingContext2D, timeMs: number): void {
    if (!this.active) return;
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(0, 0, 270, 480);

    // Lab Bench Header
    ctx.fillStyle = ENDESGA32.panel;
    ctx.fillRect(14, 18, 242, 62);
    ctx.strokeStyle = ENDESGA32.cyanGlow;
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 18, 242, 62);

    ctx.fillStyle = ENDESGA32.gold;
    ctx.font = '9px PixelUI, monospace';
    ctx.fillText('BANCADA DE BIOPROCESSOS', 24, 38, 222);
    ctx.fillStyle = ENDESGA32.white;
    ctx.font = '8px PixelUI, monospace';
    ctx.fillText('Meio Marinho 20 g/L NaCl + AHL', 24, 56, 222);
    ctx.fillStyle = ENDESGA32.cyanGlow;
    ctx.fillText('Meta: Aliivibrio fischeri (450–490 nm)', 24, 70, 222);

    if (this.phase === 'calibrate') {
      ctx.fillStyle = ENDESGA32.sandLight;
      ctx.font = '9px PixelUI, monospace';
      ctx.fillText('PASSO 1: Ajuste a P200 para 200 uL', 24, 120);

      // Volume display box
      ctx.fillStyle = ENDESGA32.panel;
      ctx.fillRect(72, 145, 126, 66);
      ctx.strokeStyle = this.volumeUl === 200 ? ENDESGA32.healGreen : ENDESGA32.amber;
      ctx.strokeRect(72, 145, 126, 66);

      ctx.fillStyle = this.volumeUl === 200 ? ENDESGA32.healGreen : ENDESGA32.gold;
      ctx.font = '16px PixelUI, monospace';
      ctx.fillText(`${this.volumeUl} uL`, 100, 186);

      // -20 and +20 buttons
      ctx.fillStyle = ENDESGA32.slate;
      ctx.fillRect(24, 245, 102, 76);
      ctx.strokeStyle = ENDESGA32.mistLight;
      ctx.strokeRect(24, 245, 102, 76);
      ctx.fillStyle = ENDESGA32.white;
      ctx.font = '12px PixelUI, monospace';
      ctx.fillText('- 20 uL', 45, 290);

      ctx.fillStyle = ENDESGA32.slate;
      ctx.fillRect(144, 245, 102, 76);
      ctx.strokeRect(144, 245, 102, 76);
      ctx.fillStyle = ENDESGA32.white;
      ctx.fillText('+ 20 uL', 165, 290);

      // Confirm button
      ctx.fillStyle = this.volumeUl === 200 ? ENDESGA32.seaDeep : ENDESGA32.panel;
      ctx.fillRect(24, 365, 222, 58);
      ctx.strokeStyle = this.volumeUl === 200 ? ENDESGA32.cyanGlow : ENDESGA32.slate;
      ctx.strokeRect(24, 365, 222, 58);
      ctx.fillStyle = ENDESGA32.white;
      ctx.font = '10px PixelUI, monospace';
      ctx.fillText('ASPIRAR 200 uL DE AHL', 46, 399);
    } else {
      ctx.fillStyle = ENDESGA32.sandLight;
      ctx.font = '9px PixelUI, monospace';
      ctx.fillText(
        this.phase === 'done'
          ? 'OPERON luxCDABEG ACESO! (450–490 nm)'
          : 'PASSO 2: Pipete nos 3 poços!',
        20,
        118,
        232,
      );

      // Moving micropipette tip
      const px = Math.round(this.cursorX);
      ctx.fillStyle = ENDESGA32.seaBright;
      ctx.fillRect(px - 6, 140, 12, 30);
      ctx.fillStyle = ENDESGA32.white;
      ctx.fillRect(px - 3, 170, 6, 18);
      ctx.fillStyle = ENDESGA32.cyanGlow;
      ctx.fillRect(px - 1, 188, 2, 6);

      // 3 Culture Wells
      const wellsX = [68, 135, 202];
      const pulse = Math.sin(timeMs / 180) > 0;
      for (let i = 0; i < 3; i++) {
        const wx = wellsX[i];
        const lit = this.wellStates[i];
        ctx.fillStyle = lit ? (pulse ? ENDESGA32.cyanGlow : ENDESGA32.seaBright) : ENDESGA32.panel;
        ctx.fillRect(wx - 22, 220, 44, 48);
        ctx.strokeStyle = lit ? ENDESGA32.white : ENDESGA32.mistLight;
        ctx.strokeRect(wx - 22, 220, 44, 48);
        ctx.fillStyle = lit ? ENDESGA32.bg : ENDESGA32.mistLight;
        ctx.font = '8px PixelUI, monospace';
        ctx.fillText(lit ? 'ACESO!' : `POÇO ${i + 1}`, wx - 16, 248);
      }

      ctx.fillStyle = this.phase === 'done' ? ENDESGA32.seaDeep : ENDESGA32.panel;
      ctx.fillRect(24, 345, 222, 74);
      ctx.strokeStyle = this.phase === 'done' ? ENDESGA32.gold : ENDESGA32.cyanGlow;
      ctx.strokeRect(24, 345, 222, 74);
      ctx.fillStyle = ENDESGA32.white;
      ctx.font = '10px PixelUI, monospace';
      ctx.fillText(
        this.phase === 'done' ? 'LEVAR KIT PARA O SOREN' : 'TOQUE AQUI P/ DISPENSAR',
        42,
        388,
      );
    }
  }
}
