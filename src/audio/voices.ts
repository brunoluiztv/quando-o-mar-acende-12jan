import { zzfx } from './zzfx';

const VOICE_PROFILES: Record<string, { freq: number; shape: number }> = {
  nathalia: { freq: 440, shape: 0 },
  soren: { freq: 290, shape: 1 },
  ezylryb: { freq: 185, shape: 2 },
  bruno: { freq: 245, shape: 1 },
  molly: { freq: 640, shape: 0 },
  astra: { freq: 340, shape: 1 },
  warpaint: { freq: 390, shape: 0 },
  romeu: { freq: 330, shape: 1 },
  julieta: { freq: 470, shape: 0 },
  lapush: { freq: 310, shape: 1 },
  narrador: { freq: 260, shape: 3 },
};

export function playVoiceBlip(voiceId: string): void {
  const prof = VOICE_PROFILES[voiceId] || VOICE_PROFILES.narrador;
  zzfx(0.11, 0.09, prof.freq, 0.002, 0.015, 0.03, prof.shape, 0);
}
