/**
 * Track metadata for Spotify-style "Now Playing" cards.
 * Use these keys when playing music and when showing the card.
 */
export interface NowPlayingTrack {
  key: string;
  title: string;
  artist: string;
  /** Phaser audio asset key */
  audioKey: string;
  /** Optional image key for album art; falls back to fatman-intro if missing */
  albumArtKey?: string;
}

export const NOW_PLAYING_TRACKS: Record<string, NowPlayingTrack> = {
  ciao: {
    key: 'music-ciao',
    title: 'Ciao',
    artist: 'Georgia Anne Muldrow',
    audioKey: 'music-ciao',
    albumArtKey: 'album-ciao',
  },
};

export function getTrack(audioKey: string): NowPlayingTrack | undefined {
  return Object.values(NOW_PLAYING_TRACKS).find((t) => t.audioKey === audioKey);
}
