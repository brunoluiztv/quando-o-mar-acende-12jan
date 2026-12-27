export type MinigameId =
  | 'guitar_astra'
  | 'guitar_warpaint'
  | 'guitar_pier'
  | 'biotech_lab'
  | 'owl_flight'
  | 'gecko_photo';

export interface MinigameResult {
  completed: boolean;
  score: number;
  rank: 'S' | 'A' | 'B' | 'C';
  photoId?: string;
  trackId?: string;
}
