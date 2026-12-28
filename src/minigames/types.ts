export type PhotoFilterId = 'natural' | 'twilight2008' | 'mar_brilhante';

export type StageMode = 'play' | 'dance';

export type MinigameId =
  | 'guitar_astra'
  | 'guitar_pelas_maos'
  | 'guitar_qeva_anjo'
  | 'guitar_qeva_tempo'
  | 'guitar_warpaint_common'
  | 'guitar_warpaint_undertow'
  | 'guitar_warpaint'
  | 'guitar_pier'
  | 'dance_astra'
  | 'dance_pelas_maos'
  | 'dance_qeva_anjo'
  | 'dance_qeva_tempo'
  | 'dance_warpaint_common'
  | 'dance_warpaint_undertow'
  | 'biotech_lab'
  | 'owl_flight'
  | 'gecko_photo';

export interface MinigameResult {
  completed: boolean;
  score: number;
  rank: 'S' | 'A' | 'B' | 'C';
  photoId?: string;
  filter?: PhotoFilterId;
  trackId?: string;
  mode?: StageMode;
}
