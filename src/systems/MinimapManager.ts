import Phaser from 'phaser';
import type { RoomDef } from './RoomManager';

export class MinimapManager {
  private scene: Phaser.Scene;
  private graphics: Phaser.GameObjects.Graphics;
  private visitedRooms: Set<string> = new Set();
  private currentRoom = '';
  private rooms: Map<string, RoomDef> = new Map();
  private visible = true;

  private readonly mapX: number;
  private readonly mapY: number;
  private readonly cellSize = 14;
  private readonly padding = 4;

  constructor(scene: Phaser.Scene, rooms: RoomDef[]) {
    this.scene = scene;
    this.mapX = scene.cameras.main.width - 120;
    this.mapY = 10;

    for (const room of rooms) {
      this.rooms.set(room.id, room);
    }

    this.graphics = scene.add.graphics();
    this.graphics.setScrollFactor(0);
    this.graphics.setDepth(1000);
  }

  setCurrentRoom(roomId: string): void {
    this.currentRoom = roomId;
    this.visitedRooms.add(roomId);
    this.draw();
  }

  loadVisited(rooms: string[]): void {
    for (const r of rooms) this.visitedRooms.add(r);
    this.draw();
  }

  toggle(): void {
    this.visible = !this.visible;
    this.graphics.setVisible(this.visible);
  }

  getVisitedRooms(): string[] {
    return Array.from(this.visitedRooms);
  }

  private draw(): void {
    this.graphics.clear();
    if (!this.visible) return;

    this.graphics.fillStyle(0x000000, 0.6);
    this.graphics.fillRoundedRect(
      this.mapX - this.padding,
      this.mapY - this.padding,
      110,
      90,
      4
    );

    for (const [id, room] of this.rooms) {
      if (!this.visitedRooms.has(id)) continue;

      const x = this.mapX + (room.gridX ?? 0) * (this.cellSize + 2);
      const y = this.mapY + (room.gridY ?? 0) * (this.cellSize + 2);

      if (id === this.currentRoom) {
        this.graphics.fillStyle(0xffcc00, 1);
      } else {
        this.graphics.fillStyle(0x6666aa, 0.8);
      }

      this.graphics.fillRect(x, y, this.cellSize, this.cellSize);
      this.graphics.lineStyle(1, 0xaaaacc, 0.5);
      this.graphics.strokeRect(x, y, this.cellSize, this.cellSize);
    }
  }

  destroy(): void {
    this.graphics.destroy();
  }
}
