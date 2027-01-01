import { ENDESGA32 } from '../engine/palette';
import { drawUiFx } from '../engine/uiFxSprites';
import { audioManager } from '../audio/audioManager';
import { drawOverworldCharacter } from '../overworld/sprites';
import { MinigameResult, StageMode } from './types';

interface ChartNote {
  t: number;
  lane: number;
  dur: number;
  hit?: boolean;
  missed?: boolean;
}

interface ChartData {
  id: string;
  title: string;
  subtitle: string;
  bpm: number;
  durationSec: number;
  notes: ChartNote[];
}

const LANE_COLORS = [
  ENDESGA32.cyanGlow,
  ENDESGA32.amber,
  ENDESGA32.blossom,
  ENDESGA32.gold,
];
const PLAY_KEYS = ['D', 'F', 'J', 'K'];
const DANCE_KEYS = ['←', '↓', '↑', '→'];
const HIT_Y = 408;
const SCROLL_SPEED = 165; // px per second

const STAGE_BANDS: Record<string, Array<{ sprite: string; x: number; y: number }>> = {
  astra_garrafa_klein: [
    { sprite: 'alvaro_astra', x: 18, y: 100 },
    { sprite: 'isabela_astra', x: 66, y: 98 },
    { sprite: 'caetano_astra', x: 114, y: 100 },
    { sprite: 'astra_baterista', x: 162, y: 96 },
    { sprite: 'astra_guitarrista', x: 210, y: 100 },
  ],
  pier_jam_pelas_maos: [
    { sprite: 'alvaro_astra', x: 18, y: 100 },
    { sprite: 'isabela_astra', x: 66, y: 98 },
    { sprite: 'caetano_astra', x: 114, y: 100 },
    { sprite: 'astra_baterista', x: 162, y: 96 },
    { sprite: 'astra_guitarrista', x: 210, y: 100 },
  ],
  qeva_anjo_azul: [
    { sprite: 'milena_qeva', x: 54, y: 100 },
    { sprite: 'conrad_qeva', x: 122, y: 100 },
    { sprite: 'vitor_qeva', x: 190, y: 98 },
  ],
  qeva_tempo_maos: [
    { sprite: 'milena_qeva', x: 54, y: 100 },
    { sprite: 'conrad_qeva', x: 122, y: 100 },
    { sprite: 'vitor_qeva', x: 190, y: 98 },
  ],
  warpaint_undertow_blue: [
    { sprite: 'emily_kokal', x: 34, y: 100 },
    { sprite: 'jenny_lee', x: 94, y: 100 },
    { sprite: 'stella_mozgawa', x: 154, y: 96 },
    { sprite: 'theresa_wayman', x: 214, y: 100 },
  ],
  warpaint_undertow: [
    { sprite: 'emily_kokal', x: 34, y: 100 },
    { sprite: 'jenny_lee', x: 94, y: 100 },
    { sprite: 'stella_mozgawa', x: 154, y: 96 },
    { sprite: 'theresa_wayman', x: 214, y: 100 },
  ],
};

function buildFallbackNotes(bpm: number, durationSec: number): ChartNote[] {
  const step = 60 / Math.max(60, bpm);
  const notes: ChartNote[] = [];
  let idx = 0;
  for (let t = 1.8; t < Math.min(durationSec - 2, 75); t += step) {
    notes.push({ t: Number(t.toFixed(2)), lane: idx % 4, dur: idx % 5 === 0 ? 0.4 : 0 });
    idx++;
  }
  return notes;
}

export class GuitarHeroGame {
  public active = false;
  private trackId = 'astra_garrafa_klein';
  private mode: StageMode = 'play';
  private chart: ChartData | null = null;
  private notes: ChartNote[] = [];
  private lanePressed = [false, false, false, false];
  private laneFlash = [0, 0, 0, 0];
  private score = 0;
  private combo = 0;
  private maxCombo = 0;
  private hits = 0;
  private totalNotes = 1;
  private feedbackText = '';
  private feedbackTimer = 0;
  private elapsed = 0;
  private finished = false;
  private trackReady = false;
  private onDone: ((res: MinigameResult) => void) | null = null;

  public async start(
    trackId: string,
    modeOrOnDone: StageMode | ((res: MinigameResult) => void),
    maybeOnDone?: (res: MinigameResult) => void,
  ): Promise<void> {
    const mode: StageMode = typeof modeOrOnDone === 'string' ? modeOrOnDone : 'play';
    const onDone = typeof modeOrOnDone === 'function' ? modeOrOnDone : maybeOnDone!;

    this.trackId = trackId;
    this.mode = mode;
    this.active = true;
    this.finished = false;
    this.trackReady = false;
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.hits = 0;
    this.elapsed = 0;
    this.feedbackText = mode === 'dance' ? 'SIGA AS SETAS E DANCE!' : 'TOQUE NAS PISTAS!';
    this.feedbackTimer = 1400;
    this.lanePressed = [false, false, false, false];
    this.laneFlash = [0, 0, 0, 0];
    this.onDone = onDone;

    try {
      const res = await fetch('assets/audio/tracks.json');
      const json = await res.json();
      const chart = json.guitarHero?.[trackId] as ChartData | undefined;
      if (chart && Array.isArray(chart.notes) && chart.notes.length > 0) {
        this.chart = chart;
        this.notes = chart.notes.map((n) => ({ ...n, hit: false, missed: false }));
        this.totalNotes = Math.max(1, this.notes.length);
      } else {
        const meta = audioManager.getTrackMeta(trackId);
        this.chart = {
          id: trackId,
          title: `${meta.artist} — ${meta.title}`,
          subtitle: meta.artist,
          bpm: 92,
          durationSec: 60,
          notes: buildFallbackNotes(92, 60),
        };
        this.notes = this.chart.notes.map((n) => ({ ...n, hit: false, missed: false }));
        this.totalNotes = Math.max(1, this.notes.length);
      }
    } catch {
      const meta = audioManager.getTrackMeta(trackId);
      this.chart = {
        id: trackId,
        title: `${meta.artist} — ${meta.title}`,
        subtitle: meta.artist,
        bpm: 92,
        durationSec: 60,
        notes: buildFallbackNotes(92, 60),
      };
      this.notes = this.chart.notes.map((n) => ({ ...n, hit: false, missed: false }));
      this.totalNotes = Math.max(1, this.notes.length);
    }

    await audioManager.playBgm(
      this.trackId,
      false,
      () => {
        if (this.active && !this.finished) {
          this.finished = true;
        }
      },
      true,
    );
    this.trackReady = true;
  }

  public stop(): void {
    this.active = false;
    this.onDone = null;
  }

  public pressLane(lane: number): void {
    if (!this.active || lane < 0 || lane > 3) return;
    if (this.finished) return;
    this.lanePressed[lane] = true;

    const nowT = this.elapsed;
    let best: ChartNote | null = null;
    let bestDiff = 0.22; // generous 220ms mobile touch window
    for (const n of this.notes) {
      if (n.hit || n.missed || n.lane !== lane) continue;
      const diff = Math.abs(n.t - nowT);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = n;
      }
    }

    if (best) {
      best.hit = true;
      this.hits++;
      this.combo++;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      const mult = Math.min(4, 1 + Math.floor(this.combo / 8));
      const pts = bestDiff < 0.08 ? 100 : bestDiff < 0.14 ? 70 : 40;
      this.score += pts * mult;
      this.laneFlash[lane] = 180;
      this.feedbackText = bestDiff < 0.08 ? `PERFEITO! x${mult}` : bestDiff < 0.14 ? `ÓTIMO! x${mult}` : 'BOA!';
      this.feedbackTimer = 650;
      audioManager.playSfx(`guitar_hit_${lane}`);
      if (this.combo > 0 && this.combo % 10 === 0) audioManager.playSfx('combo_chime');
    } else {
      this.combo = 0;
      this.feedbackText = 'OPS!';
      this.feedbackTimer = 350;
      audioManager.playSfx('guitar_miss');
    }
  }

  public releaseLane(lane: number): void {
    if (lane >= 0 && lane <= 3) this.lanePressed[lane] = false;
  }

  public handlePointer(nx: number, ny: number, down: boolean): void {
    if (!this.active) return;
    if (this.finished && down) {
      if (ny >= 340 && ny <= 395) {
        void this.start(this.trackId, this.mode, this.onDone!);
      } else if (ny >= 275 && ny <= 332) {
        this.finishAndExit();
      }
      return;
    }
    if (!down) {
      this.lanePressed = [false, false, false, false];
      return;
    }
    if (ny >= 150) {
      const lane = Math.max(0, Math.min(3, Math.floor(nx / 67.5)));
      this.pressLane(lane);
    } else if (nx >= 210 && ny <= 32) {
      this.finished = true;
    }
  }

  public handleKey(key: string, down: boolean): void {
    if (!this.active) return;
    const map: Record<string, number> = {
      d: 0, '1': 0, arrowleft: 0,
      f: 1, '2': 1, arrowdown: 1,
      j: 2, '3': 2, arrowup: 2,
      k: 3, '4': 3, arrowright: 3,
    };
    const lane = map[key.toLowerCase()];
    if (lane !== undefined) {
      if (down) this.pressLane(lane);
      else this.releaseLane(lane);
    } else if (down && (key === 'Enter' || key === ' ') && this.finished) {
      this.finishAndExit();
    }
  }

  private getRank(): 'S' | 'A' | 'B' | 'C' {
    const acc = this.hits / this.totalNotes;
    if (acc >= 0.85) return 'S';
    if (acc >= 0.65) return 'A';
    if (acc >= 0.4) return 'B';
    return 'C';
  }

  private finishAndExit(): void {
    const cb = this.onDone;
    const rank = this.getRank();
    const score = this.score;
    const trackId = this.trackId;
    const mode = this.mode;
    this.stop();
    cb?.({ completed: true, score, rank, trackId, mode });
  }

  public update(dtMs: number): void {
    if (!this.active || this.finished || !this.trackReady) return;
    const audioT = audioManager.getTrackTime();
    this.elapsed = !audioManager.isPaused && audioT > 0.02 ? audioT : this.elapsed + (audioManager.isPaused ? 0 : dtMs / 1000);

    for (let i = 0; i < 4; i++) {
      if (this.laneFlash[i] > 0) this.laneFlash[i] = Math.max(0, this.laneFlash[i] - dtMs);
    }
    if (this.feedbackTimer > 0) this.feedbackTimer = Math.max(0, this.feedbackTimer - dtMs);

    for (const n of this.notes) {
      if (!n.hit && !n.missed && this.elapsed - n.t > 0.24) {
        n.missed = true;
        this.combo = 0;
      }
      if (n.hit && n.dur > 0 && this.lanePressed[n.lane] && this.elapsed >= n.t && this.elapsed <= n.t + n.dur) {
        this.score += Math.round(dtMs * 0.25);
      }
    }

    const dur = this.chart?.durationSec || 60;
    if (this.elapsed >= dur - 0.35) {
      this.finished = true;
    }
  }

  public render(ctx: CanvasRenderingContext2D, timeMs: number): void {
    if (!this.active) return;

    // 1. Top Live Band Stage (y: 0..146)
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(0, 0, 270, 480);

    const bpm = this.chart?.bpm || 84;
    const beatPulse = 0.1 + 0.12 * Math.max(0, Math.sin((this.elapsed * bpm * Math.PI) / 30));
    ctx.fillStyle = `rgba(181, 80, 136, ${beatPulse.toFixed(2)})`;
    ctx.fillRect(10, 18, 120, 128);
    ctx.fillStyle = `rgba(44, 232, 245, ${beatPulse.toFixed(2)})`;
    ctx.fillRect(140, 18, 120, 128);

    // Stage truss + lights + speaker stacks
    ctx.fillStyle = ENDESGA32.slate;
    ctx.fillRect(0, 36, 270, 2);
    for (let tx = 0; tx < 270; tx += 6) ctx.fillRect(tx, 38 + ((tx / 6) % 2), 1, 2);
    for (let lx = 20; lx < 270; lx += 46) {
      ctx.fillStyle = ENDESGA32.panel;
      ctx.fillRect(lx - 3, 40, 7, 4);
      ctx.fillStyle = beatPulse > 0.16 ? ENDESGA32.gold : ENDESGA32.amber;
      ctx.fillRect(lx - 1, 44, 3, 2);
    }
    for (const sx of [2, 250]) {
      ctx.fillStyle = ENDESGA32.panel;
      ctx.fillRect(sx, 76, 18, 42);
      ctx.fillStyle = ENDESGA32.slate;
      ctx.fillRect(sx + 1, 77, 16, 40);
      for (const cy of [86, 106]) {
        const r = beatPulse > 0.16 ? 6 : 5;
        ctx.fillStyle = ENDESGA32.bg;
        ctx.fillRect(sx + 9 - r, cy - r, r * 2, r * 2);
        ctx.fillStyle = ENDESGA32.mistDark;
        ctx.fillRect(sx + 7, cy - 2, 4, 4);
      }
    }

    // Stage floor
    ctx.fillStyle = ENDESGA32.bark;
    ctx.fillRect(0, 118, 270, 28);
    ctx.fillStyle = ENDESGA32.woodDark;
    ctx.fillRect(0, 118, 270, 3);
    ctx.fillStyle = ENDESGA32.bg;
    for (let px = 0; px < 270; px += 34) ctx.fillRect(px + ((px / 34) % 2) * 17, 124, 1, 22);
    ctx.fillStyle = ENDESGA32.woodDark;
    ctx.fillRect(0, 132, 270, 1);

    // Band sprites animated on stage without clipping
    const bandAnimMs = timeMs + this.combo * 12;
    const bandMembers = STAGE_BANDS[this.trackId] || STAGE_BANDS.astra_garrafa_klein;
    for (const member of bandMembers) {
      drawOverworldCharacter(
        ctx,
        member.sprite,
        member.x,
        this.mode === 'dance' ? member.y - 10 : member.y,
        bandAnimMs,
        { moving: true },
      );
    }

    // In dance mode, Nathália dances centered at x = 127
    if (this.mode === 'dance') {
      drawOverworldCharacter(ctx, 'nathalia_dance_down', 127, 108, bandAnimMs, { moving: true });
    }

    // Header HUD
    ctx.fillStyle = 'rgba(24,20,37,0.88)';
    ctx.fillRect(0, 0, 270, 34);
    ctx.fillStyle = ENDESGA32.gold;
    ctx.font = '8px PixelUI, monospace';
    ctx.fillText(this.chart?.title || 'Palco 12/01', 8, 13, 198);
    ctx.fillStyle = ENDESGA32.cyanGlow;
    ctx.fillText(
      `${this.mode === 'dance' ? '💃' : '🎸'} PTS: ${this.score}   COMBO: ${this.combo}x`,
      8,
      26,
    );

    // Pular button
    ctx.fillStyle = ENDESGA32.panel;
    ctx.fillRect(212, 6, 52, 20);
    ctx.strokeStyle = ENDESGA32.mistLight;
    ctx.lineWidth = 1;
    ctx.strokeRect(212.5, 6.5, 51, 19);
    ctx.fillStyle = ENDESGA32.white;
    ctx.fillText('PULAR', 222, 19);

    // 2. Highway Lanes (y: 146..480)
    ctx.fillStyle = ENDESGA32.panel;
    ctx.fillRect(0, 146, 270, 334);
    for (let l = 0; l < 4; l++) {
      const lx = l * 67.5;
      ctx.fillStyle = l % 2 === 0 ? 'rgba(24,20,37,0.5)' : 'rgba(24,20,37,0.35)';
      ctx.fillRect(lx, 146, 67, 334);
      ctx.fillStyle = ENDESGA32.slate;
      ctx.fillRect(lx, 146, 1, 334);
    }

    const secPerBeat = 60 / bpm;
    const firstBeat = Math.floor(this.elapsed / secPerBeat);
    for (let b = firstBeat; b < firstBeat + 8; b++) {
      const bt = b * secPerBeat;
      const ny = HIT_Y - (bt - this.elapsed) * SCROLL_SPEED;
      if (ny >= 146 && ny <= HIT_Y) {
        ctx.fillStyle = 'rgba(192,203,220,0.18)';
        ctx.fillRect(0, Math.round(ny), 270, 1);
      }
    }

    const labels = this.mode === 'dance' ? DANCE_KEYS : PLAY_KEYS;

    // Notes (or Dance Arrows in dance mode)
    for (const n of this.notes) {
      if (n.hit && n.dur <= 0) continue;
      const ny = HIT_Y - (n.t - this.elapsed) * SCROLL_SPEED;
      const tailY = HIT_Y - (n.t + n.dur - this.elapsed) * SCROLL_SPEED;
      if (tailY > 440 || ny < 140) continue;
      const cx = Math.round(n.lane * 67.5 + 33.75);
      const col = LANE_COLORS[n.lane];

      if (n.dur > 0) {
        const topY = Math.max(146, Math.round(tailY));
        const botY = Math.min(HIT_Y + 6, Math.round(ny));
        if (botY > topY) {
          ctx.fillStyle = col;
          ctx.fillRect(cx - 5, topY, 10, botY - topY);
          ctx.fillStyle = ENDESGA32.white;
          ctx.fillRect(cx - 2, topY, 4, botY - topY);
        }
      }
      if (!n.hit && ny >= 146 && ny <= 435) {
        const gemName = ['rhythm_gem_cyan', 'rhythm_gem_gold', 'rhythm_gem_plum', 'rhythm_gem_green'][n.lane];
        if (this.mode !== 'dance' && drawUiFx(ctx, gemName, cx - 16, Math.round(ny) - 8, 32, 16)) continue;
        ctx.fillStyle = ENDESGA32.bg;
        ctx.fillRect(cx - 17, Math.round(ny) - 8, 34, 16);
        ctx.fillStyle = col;
        ctx.fillRect(cx - 15, Math.round(ny) - 6, 30, 12);
        if (this.mode === 'dance') {
          ctx.fillStyle = ENDESGA32.bg;
          ctx.font = '10px PixelUI, monospace';
          ctx.fillText(labels[n.lane], cx - 5, Math.round(ny) + 4);
        } else {
          ctx.fillStyle = ENDESGA32.white;
          ctx.fillRect(cx - 11, Math.round(ny) - 3, 22, 4);
        }
      }
    }

    // Receptors & Touch Pads
    for (let l = 0; l < 4; l++) {
      const lx = Math.round(l * 67.5);
      const col = LANE_COLORS[l];
      const activePad = this.lanePressed[l] || this.laneFlash[l] > 0;
      ctx.fillStyle = activePad ? col : ENDESGA32.bg;
      ctx.fillRect(lx + 4, HIT_Y - 8, 59, 64);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.strokeRect(lx + 4, HIT_Y - 8, 59, 64);
      ctx.strokeStyle = activePad ? ENDESGA32.white : ENDESGA32.panel;
      ctx.lineWidth = 1;
      ctx.strokeRect(lx + 7.5, HIT_Y - 4.5, 52, 57);
      ctx.fillStyle = activePad ? ENDESGA32.bg : col;
      ctx.font = '11px PixelUI, monospace';
      ctx.fillText(labels[l], lx + 28, HIT_Y + 28);
    }

    if (this.feedbackTimer > 0) {
      ctx.fillStyle = ENDESGA32.gold;
      ctx.font = '10px PixelUI, monospace';
      ctx.fillText(this.feedbackText, 78, 174);
    }

    // 3. Result Modal Overlay
    if (this.finished) {
      ctx.fillStyle = 'rgba(24, 20, 37, 0.94)';
      ctx.fillRect(20, 140, 230, 270);
      ctx.strokeStyle = ENDESGA32.gold;
      ctx.lineWidth = 2;
      ctx.strokeRect(20, 140, 230, 270);

      const acc = Math.round((this.hits / this.totalNotes) * 100);
      const rank = this.getRank();
      ctx.fillStyle = ENDESGA32.gold;
      ctx.font = '11px PixelUI, monospace';
      ctx.fillText(this.mode === 'dance' ? 'DANÇA ENCERRADA!' : 'SHOW ENCERRADO!', 54, 168);
      ctx.fillStyle = ENDESGA32.white;
      ctx.font = '9px PixelUI, monospace';
      ctx.fillText(`Pontuação: ${this.score}`, 44, 200);
      ctx.fillText(`Precisão: ${acc}%`, 44, 220);
      ctx.fillText(`Maior Combo: ${this.maxCombo}x`, 44, 240);
      ctx.fillStyle = ENDESGA32.cyanGlow;
      ctx.font = '12px PixelUI, monospace';
      ctx.fillText(`RANK ${rank}`, 102, 265);

      ctx.fillStyle = ENDESGA32.seaDeep;
      ctx.fillRect(42, 282, 186, 44);
      ctx.strokeStyle = ENDESGA32.cyanGlow;
      ctx.strokeRect(42, 282, 186, 44);
      ctx.fillStyle = ENDESGA32.white;
      ctx.font = '10px PixelUI, monospace';
      ctx.fillText('CONTINUAR AVENTURA', 54, 309);

      ctx.fillStyle = ENDESGA32.panel;
      ctx.fillRect(42, 340, 186, 44);
      ctx.strokeStyle = ENDESGA32.amber;
      ctx.strokeRect(42, 340, 186, 44);
      ctx.fillStyle = ENDESGA32.amber;
      ctx.fillText(this.mode === 'dance' ? 'DANÇAR NOVAMENTE' : 'TOCAR NOVAMENTE', 56, 367);
    }
  }
}
