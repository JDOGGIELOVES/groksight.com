export const BACKGROUND_MUSIC_STREAM =
  'https://stream.laut.fm/yourtranceradio';

export const MUSIC_VOLUME_KEY = 'gs-volume';
export const MUSIC_ENABLED_KEY = 'gs-sound-enabled';

export const DEFAULT_MUSIC_VOLUME = 0.75;

export const MUSIC_STATION_NAME = 'Your Trance Radio';
export const MUSIC_STATION_TAGLINE = 'Trance · progressive · uplifting · 24/7';

export function readMusicVolume(): number {
  if (typeof window === 'undefined') return DEFAULT_MUSIC_VOLUME;
  const stored = parseFloat(localStorage.getItem(MUSIC_VOLUME_KEY) ?? '');
  return Number.isFinite(stored) ? Math.max(0, Math.min(1, stored)) : DEFAULT_MUSIC_VOLUME;
}

export function readMusicEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  const stored = localStorage.getItem(MUSIC_ENABLED_KEY);
  return stored === null ? true : stored === 'true';
}

export function writeMusicVolume(volume: number): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(MUSIC_VOLUME_KEY, String(Math.max(0, Math.min(1, volume))));
}

export function writeMusicEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(MUSIC_ENABLED_KEY, String(enabled));
}

/** Cache-bust reconnects so the live stream resumes cleanly */
export function streamUrlWithBust(): string {
  return `${BACKGROUND_MUSIC_STREAM}?_=${Date.now()}`;
}