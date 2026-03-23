import Phaser from 'phaser';
import type { RoomDef } from './RoomManager';

export class MinimapManager {
  private scene: Phaser.Scene;
  private graphics: Phaser.GameObjects.Graphics;
  private visitedRooms: Set<string> = new Set();
  private currentRoom = '';
  private rooms: Map<string, RoomDef> = new Map();
  private visible = true;
  private pulseAlpha = 1;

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

    scene.tweens.addCounter({
      from: 1,
      to: 0.5,
      duration: 800,
      yoyo: true,
      repeat: -1,
      onUpdate: (tween) => {
        this.pulseAlpha = tween.getValue() ?? 1;
        if (this.visible) this.draw();
      },
    });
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

  private isAlley(id: string): boolean {
    return id.startsWith('alley-');
  }

  private hasSavePoint(id: string): boolean {
    const room = this.rooms.get(id);
    return room?.savePoint !== undefined;
  }

  private getRoomColor(id: string, isCurrent: boolean): { color: number; alpha: number } {
    if (isCurrent) {
      return { color: 0xffcc00, alpha: this.pulseAlpha };
    }
    if (this.isAlley(id)) {
      return { color: 0x7788bb, alpha: 0.8 };
    }
    if (id === 'boss') {
      return { color: 0xaa4444, alpha: 0.8 };
    }
    return { color: 0x6666aa, alpha: 0.8 };
  }

  private getCellPos(room: RoomDef): { x: number; y: number } {
    return {
      x: this.mapX + (room.gridX ?? 0) * (this.cellSize + 2),
      y: this.mapY + (room.gridY ?? 0) * (this.cellSize + 2),
    };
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

    // Draw connection lines between visited neighboring rooms
    for (const [id, room] of this.rooms) {
      if (!this.visitedRooms.has(id)) continue;
      const pos = this.getCellPos(room);
      const cx = pos.x + this.cellSize / 2;
      const cy = pos.y + this.cellSize / 2;

      for (const door of room.doors) {
        if (!this.visitedRooms.has(door.targetRoom)) continue;
        const target = this.rooms.get(door.targetRoom);
        if (!target) continue;
        const tPos = this.getCellPos(target);
        const tx = tPos.x + this.cellSize / 2;
        const ty = tPos.y + this.cellSize / 2;

        this.graphics.lineStyle(1, 0x555577, 0.4);
        this.graphics.lineBetween(cx, cy, tx, ty);
      }
    }

    for (const [id, room] of this.rooms) {
      if (!this.visitedRooms.has(id)) continue;

      const pos = this.getCellPos(room);
      const { color, alpha } = this.getRoomColor(id, id === this.currentRoom);

      this.graphics.fillStyle(color, alpha);
      this.graphics.fillRect(pos.x, pos.y, this.cellSize, this.cellSize);

      this.graphics.lineStyle(1, 0xaaaacc, 0.5);
      this.graphics.strokeRect(pos.x, pos.y, this.cellSize, this.cellSize);

      if (this.hasSavePoint(id)) {
        const dotX = pos.x + this.cellSize - 3;
        const dotY = pos.y + 3;
        this.graphics.fillStyle(0x44ff44, 0.9);
        this.graphics.fillCircle(dotX, dotY, 2);
      }
    }
  }

  destroy(): void {
    this.graphics.destroy();
  }
}
