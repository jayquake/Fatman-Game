import type { PlayerAbilities } from '../entities/Player';

const SAVE_KEY = 'fatman-save';

export interface SaveData {
  roomId: string;
  spawnX: number;
  spawnY: number;
  hp: number;
  maxHP: number;
  abilities: PlayerAbilities;
  visitedRooms: string[];
  collectedItems: string[];
  defeatedBosses: string[];
  timestamp: number;
}

export class SaveManager {
  static save(data: SaveData): void {
    data.timestamp = Date.now();
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  }

  static load(): SaveData | null {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  static hasSave(): boolean {
    return localStorage.getItem(SAVE_KEY) !== null;
  }

  static deleteSave(): void {
    localStorage.removeItem(SAVE_KEY);
  }

  static createDefault(): SaveData {
    return {
      roomId: 'entrance',
      spawnX: 100,
      spawnY: 300,
      hp: 5,
      maxHP: 5,
      abilities: { wallJump: false, doubleJump: false, dash: false },
      visitedRooms: ['entrance'],
      collectedItems: [],
      defeatedBosses: [],
      timestamp: Date.now(),
    };
  }
}
