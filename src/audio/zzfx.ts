// Lightweight ZzFX procedural SFX engine (MIT-inspired zero-dependency Web Audio)
let sharedCtx: AudioContext | null = null;

export function setZzfxContext(ctx: AudioContext): void {
  sharedCtx = ctx;
}

export function zzfx(
  volume = 0.5,
  randomness = 0.05,
  frequency = 220,
  attack = 0,
  sustain = 0,
  release = 0.1,
  shape = 0,
  slide = 0,
): void {
  if (!sharedCtx || sharedCtx.state !== 'running') return;
  const ctx = sharedCtx;
  const now = ctx.currentTime;
  const dur = Math.max(0.02, attack + sustain + release);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const types: OscillatorType[] = ['sine', 'triangle', 'sawtooth', 'square'];
  osc.type = types[shape % 4];
  const f = frequency * (1 + (Math.random() * 2 - 1) * randomness);
  osc.frequency.setValueAtTime(Math.max(40, f), now);
  if (slide !== 0) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide * 100), now + dur);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + Math.max(0.005, attack));
  gain.gain.setValueAtTime(volume, now + attack + sustain);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

export const SFX: Record<string, () => void> = {
  menu: () => zzfx(0.25, 0.03, 520, 0.005, 0.02, 0.05, 1, 0),
  save_12jan: () => {
    zzfx(0.3, 0.02, 523, 0.01, 0.05, 0.18, 1, 2);
    setTimeout(() => zzfx(0.28, 0.02, 784, 0.01, 0.06, 0.22, 0, 0), 90);
  },
  pokemon_flash: () => {
    zzfx(0.32, 0.02, 440, 0.01, 0.04, 0.08, 3, 4);
    setTimeout(() => zzfx(0.3, 0.02, 880, 0.01, 0.05, 0.14, 3, 0), 80);
  },
  pipette_click: () => zzfx(0.26, 0.02, 1100, 0.002, 0.01, 0.05, 1, -2),
  quorum_chime: () => {
    zzfx(0.28, 0.02, 587, 0.01, 0.04, 0.22, 0, 0);
    setTimeout(() => zzfx(0.26, 0.02, 880, 0.01, 0.04, 0.25, 0, 0), 85);
    setTimeout(() => zzfx(0.24, 0.02, 1174, 0.01, 0.06, 0.3, 0, 0), 170);
  },
  metal_clink: () => zzfx(0.3, 0.03, 980, 0.002, 0.02, 0.15, 2, -4),
  doom_chord: () => zzfx(0.35, 0.02, 146, 0.02, 0.15, 0.35, 2, -0.5),
  tape_rewind: () => zzfx(0.26, 0.04, 320, 0.01, 0.12, 0.2, 2, 6),
  wax_crack: () => zzfx(0.38, 0.08, 190, 0.005, 0.03, 0.18, 3, -1.5),
  candle_blow: () => zzfx(0.24, 0.1, 260, 0.04, 0.15, 0.35, 0, -1.2),
  molly_purr: () => {
    zzfx(0.22, 0.04, 115, 0.04, 0.12, 0.16, 1, 0.2);
    setTimeout(() => zzfx(0.2, 0.04, 128, 0.04, 0.12, 0.18, 1, -0.1), 160);
  },
  guitar_hit_0: () => zzfx(0.22, 0.01, 330, 0.003, 0.02, 0.09, 1, 0),
  guitar_hit_1: () => zzfx(0.22, 0.01, 392, 0.003, 0.02, 0.09, 1, 0),
  guitar_hit_2: () => zzfx(0.22, 0.01, 494, 0.003, 0.02, 0.09, 1, 0),
  guitar_hit_3: () => zzfx(0.22, 0.01, 587, 0.003, 0.02, 0.09, 1, 0),
  guitar_miss: () => zzfx(0.18, 0.06, 110, 0.002, 0.02, 0.08, 2, -2),
  combo_chime: () => zzfx(0.24, 0.01, 880, 0.005, 0.03, 0.18, 0, 2),
  camera_shutter: () => {
    zzfx(0.32, 0.08, 1400, 0.001, 0.01, 0.04, 3, -6);
    setTimeout(() => zzfx(0.25, 0.05, 720, 0.001, 0.01, 0.04, 2, 0), 45);
  },
  owl_hoot: () => {
    zzfx(0.22, 0.03, 415, 0.03, 0.08, 0.15, 0, -0.6);
    setTimeout(() => zzfx(0.20, 0.03, 349, 0.03, 0.10, 0.22, 0, -0.4), 190);
  },
  wing_gust: () => zzfx(0.20, 0.12, 220, 0.04, 0.12, 0.25, 0, 2.5),
  firework_pop: () => {
    zzfx(0.32, 0.08, 180, 0.005, 0.02, 0.08, 3, 6.5);
    setTimeout(() => zzfx(0.25, 0.04, 920, 0.005, 0.04, 0.18, 0, -2.5), 70);
    setTimeout(() => zzfx(0.22, 0.05, 1280, 0.005, 0.04, 0.22, 0, 1.5), 140);
  },
  staff_chime: () => {
    zzfx(0.26, 0.02, 440, 0.01, 0.05, 0.24, 0, 0);
    setTimeout(() => zzfx(0.24, 0.02, 659, 0.01, 0.05, 0.26, 0, 0), 90);
    setTimeout(() => zzfx(0.24, 0.02, 880, 0.01, 0.07, 0.32, 0, 0.5), 180);
  },
};
