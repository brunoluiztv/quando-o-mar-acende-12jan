import { zzfx } from './zzfx';

const VOICE_PROFILES: Record<string, { freq: number; shape: number }> = {
  nathalia: { freq: 440, shape: 0 },
  soren: { freq: 295, shape: 1 },
  ezylryb: { freq: 175, shape: 2 },
  gylfie: { freq: 580, shape: 0 },
  rowlet: { freq: 510, shape: 0 },
  bella: { freq: 410, shape: 1 },
  edward: { freq: 270, shape: 1 },
  jacob: { freq: 235, shape: 1 },
  alice: { freq: 520, shape: 0 },
  charlie: { freq: 195, shape: 2 },
  bruno: { freq: 245, shape: 1 },
  molly: { freq: 640, shape: 0 },
  astra: { freq: 340, shape: 1 },
  caetano_astra: { freq: 265, shape: 1 },
  milena_qeva: { freq: 455, shape: 0 },
  conrad_qeva: { freq: 290, shape: 1 },
  vitor_qeva: { freq: 255, shape: 2 },
  warpaint_emily: { freq: 395, shape: 0 },
  warpaint_jenny: { freq: 315, shape: 1 },
  romeu: { freq: 330, shape: 1 },
  julieta: { freq: 470, shape: 0 },
  mercuccio: { freq: 370, shape: 2 },
  twilight_coruja: { freq: 210, shape: 1 },
  warpaint_theresa: { freq: 350, shape: 1 },
  warpaint_stella: { freq: 280, shape: 2 },
  alvaro_astra: { freq: 305, shape: 1 },
  isabela_astra: { freq: 430, shape: 0 },
  lagartixa: { freq: 540, shape: 2 },
  pikachu: { freq: 620, shape: 0 },
  eevee: { freq: 560, shape: 0 },
  gandalf: { freq: 165, shape: 2 },
  frodo: { freq: 375, shape: 0 },
  sam: { freq: 325, shape: 1 },
  aragorn: { freq: 225, shape: 1 },
  legolas: { freq: 425, shape: 0 },
  gimli: { freq: 185, shape: 2 },
  futuro_amigo: { freq: 360, shape: 0 },
  narrador: { freq: 260, shape: 3 },
};

export function playVoiceBlip(voiceId: string): void {
  const prof = VOICE_PROFILES[voiceId] || VOICE_PROFILES.narrador;
  zzfx(0.11, 0.09, prof.freq, 0.002, 0.015, 0.03, prof.shape, 0);
}
