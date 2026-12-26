import { ENDESGA32 } from '../engine/palette';
import { audioManager } from '../audio/audioManager';

interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  heal: boolean;
  color: string;
}

export class BattleScene {
  private ui = document.getElementById('battle-ui')!;
  private trackpad = document.getElementById('battle-trackpad')!;
  private fightBtn = this.ui.querySelector('[data-act="FIGHT"]') as HTMLButtonElement;

  public active = false;
  public hp = 20;
  public maxHp = 20;
  private soulX = 120;
  private soulY = 215;
  private box = { x: 40, y: 165, w: 160, h: 100 };
  private projectiles: Projectile[] = [];
  private timerMs = 0;
  private kind: 'soren' | 'balcony' | 'cake' = 'soren';
  private spriteImg: HTMLImageElement | null = null;
  private lastTouch: { x: number; y: number } | null = null;
  private onChoice: ((act: string) => void) | null = null;

  constructor() {
    this.ui.querySelectorAll<HTMLButtonElement>('.b-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        audioManager.playSfx('menu');
        const act = btn.dataset.act || 'ACT';
        this.onChoice?.(act);
      });
    });

    this.trackpad.addEventListener('pointerdown', (e) => {
      this.trackpad.setPointerCapture(e.pointerId);
      this.lastTouch = { x: e.clientX, y: e.clientY };
    });

    this.trackpad.addEventListener('pointermove', (e) => {
      if (!this.lastTouch || !this.active) return;
      const dx = (e.clientX - this.lastTouch.x) * 1.15;
      const dy = (e.clientY - this.lastTouch.y) * 1.15;
      this.lastTouch = { x: e.clientX, y: e.clientY };
      this.moveSoul(dx * 0.75, dy * 0.75);
    });

    this.trackpad.addEventListener('pointerup', () => {
      this.lastTouch = null;
    });
  }

  public start(
    kind: 'soren' | 'balcony' | 'cake',
    fightRenamed: boolean,
    onChoice: (act: string) => void,
  ): void {
    this.kind = kind;
    this.active = true;
    this.hp = 20;
    this.soulX = 120;
    this.soulY = 215;
    this.projectiles = [];
    this.timerMs = 0;
    this.onChoice = onChoice;
    this.fightBtn.textContent = fightRenamed ? 'SÓ OLHANDO' : 'FIGHT';

    const img = new Image();
    img.src =
      kind === 'soren'
        ? 'assets/sprites/battle_soren.webp'
        : kind === 'balcony'
          ? 'assets/sprites/battle_balcony.webp'
          : 'assets/sprites/battle_cake.webp';
    this.spriteImg = img;
    this.ui.classList.remove('hidden');
  }

  public stop(): void {
    this.active = false;
    this.ui.classList.add('hidden');
    this.onChoice = null;
  }

  public moveSoul(dx: number, dy: number): void {
    this.soulX = Math.max(this.box.x + 6, Math.min(this.box.x + this.box.w - 6, this.soulX + dx));
    this.soulY = Math.max(this.box.y + 6, Math.min(this.box.y + this.box.h - 6, this.soulY + dy));
  }

  public update(dtMs: number, bioluminescent: boolean): void {
    if (!this.active) return;
    this.timerMs += dtMs;

    if (Math.random() < 0.085) {
      const side = Math.random() < 0.5 ? this.box.x : this.box.x + this.box.w;
      const vx = side === this.box.x ? 0.85 : -0.85;
      const heal = bioluminescent || this.hp <= 4 || Math.random() < 0.25;
      this.projectiles.push({
        x: side,
        y: this.box.y + 10 + Math.random() * (this.box.h - 20),
        vx,
        vy: (Math.random() - 0.5) * 0.4,
        heal,
        color: heal ? ENDESGA32.healGreen : this.kind === 'soren' ? ENDESGA32.gold : this.kind === 'balcony' ? ENDESGA32.blossom : ENDESGA32.amber,
      });
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.x += p.vx * (dtMs / 16);
      p.y += p.vy * (dtMs / 16);
      if (Math.hypot(p.x - this.soulX, p.y - this.soulY) < 7) {
        if (p.heal) {
          this.hp = Math.min(this.maxHp, this.hp + 2);
          audioManager.playSfx('quorum_chime');
        } else {
          this.hp = Math.max(1, this.hp - 1);
        }
        this.projectiles.splice(i, 1);
        continue;
      }
      if (p.x < this.box.x - 10 || p.x > this.box.x + this.box.w + 10) {
        this.projectiles.splice(i, 1);
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    if (!this.active) return;
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(0, 0, 240, 426);

    if (this.spriteImg && this.spriteImg.complete) {
      ctx.drawImage(this.spriteImg, 72, 24, 96, 96);
    }

    const beat = Math.sin((this.timerMs / 1000) * ((78 / 60) * Math.PI * 2));
    ctx.strokeStyle = beat > 0.6 ? ENDESGA32.cyanGlow : ENDESGA32.white;
    ctx.lineWidth = 2;
    ctx.strokeRect(this.box.x, this.box.y, this.box.w, this.box.h);

    ctx.fillStyle = ENDESGA32.white;
    ctx.font = '8px PixelUI, monospace';
    ctx.fillText(`NATHÁLIA  HP ${this.hp}/${this.maxHp}`, 40, 156);
    ctx.fillStyle = ENDESGA32.crimsonDark;
    ctx.fillRect(156, 149, 44, 7);
    ctx.fillStyle = ENDESGA32.gold;
    ctx.fillRect(156, 149, Math.round((this.hp / this.maxHp) * 44), 7);

    // Detailed pixel-art projectiles (no generic squares!)
    for (const p of this.projectiles) {
      const px = Math.round(p.x);
      const py = Math.round(p.y);
      ctx.fillStyle = p.color;
      if (p.heal) {
        // Bioluminescent healing droplet
        ctx.fillRect(px - 1, py - 3, 2, 2);
        ctx.fillRect(px - 2, py - 1, 4, 3);
        ctx.fillStyle = ENDESGA32.white;
        ctx.fillRect(px - 1, py, 1, 1);
      } else if (this.kind === 'soren') {
        // Golden owl feather
        ctx.fillRect(px - 3, py - 1, 6, 2);
        ctx.fillStyle = ENDESGA32.white;
        ctx.fillRect(px - 4, py, 2, 1);
      } else if (this.kind === 'balcony') {
        // Rose petal / musical note
        ctx.fillRect(px - 2, py - 2, 4, 3);
        ctx.fillRect(px + 1, py - 4, 1, 4);
      } else {
        // Candle spark
        ctx.fillRect(px - 1, py - 3, 2, 5);
        ctx.fillStyle = ENDESGA32.gold;
        ctx.fillRect(px, py - 2, 1, 2);
      }
    }

    const sx = Math.round(this.soulX);
    const sy = Math.round(this.soulY);
    ctx.fillStyle = ENDESGA32.soulRed;
    ctx.fillRect(sx - 4, sy - 3, 3, 3);
    ctx.fillRect(sx + 1, sy - 3, 3, 3);
    ctx.fillRect(sx - 4, sy, 8, 3);
    ctx.fillRect(sx - 2, sy + 3, 4, 2);
  }
}
