export type NarrationMode = 'ride_voiceover' | 'cinematic_reading' | 'optional_lore';

export interface NarrationBlock {
  id: string;
  bookId: number;
  missionId?: string;
  mode: NarrationMode;
  title: string;
  speaker: string;
  paragraphs: string[];
  skippable: true;
}

export interface NarrationManifestChunk {
  index: number;
  file: string;
  hash: string;
  durationSec?: number;
}

export interface NarrationManifestEntry {
  id: string;
  chunks: NarrationManifestChunk[];
}

export interface NarrationManifest {
  entries: Record<string, NarrationManifestEntry>;
}

export interface NarrationState {
  activeBlock: NarrationBlock | null;
  paragraphIndex: number;
  status: 'idle' | 'playing' | 'paused' | 'ducked';
  unlockedIds: string[];
  completedIds: string[];
}
