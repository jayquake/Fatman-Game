import Phaser from 'phaser';
import { NOW_PLAYING_TRACKS } from '../config/NowPlayingTracks';
import { SaveManager } from '../systems/SaveManager';

// Toast-style compact popup (top-right)
const CARD_WIDTH = 200;
const CARD_HEIGHT = 72;
const CARD_RADIUS = 10;
const ART_SIZE = 44;
const DARK_PURPLE = 0x1a0a2e;
const CARD_GLOW = 0x6b21a8;
const NEON_GREEN = 0x22c55e;

export class TitleScene extends Phaser.Scene {
  private nowPlayingCard?: Phaser.GameObjects.Container;
  private progressBarFill?: Phaser.GameObjects.Rectangle;
  private themeMusic?: Phaser.Sound.BaseSound;

  constructor() {
    super({ key: 'TitleScene' });
  }

  create(): void {
    const { width, height } = this.cameras.main;

    if (this.game.renderer.type === Phaser.WEBGL) {
      this.cameras.main.setPostPipeline('VintageFilm');
    }

    // Full-screen Fatman Intro — whole image visible (scale to fit, no crop)
    const intro = this.add.image(width / 2, height / 2, 'fatman-intro');
    const scaleX = width / (intro.width || 1);
    const scaleY = height / (intro.height || 1);
    const scale = Math.min(scaleX, scaleY);
    intro.setScale(scale).setScrollFactor(0);

    const hasSave = SaveManager.hasSave();

    const menuItems: Phaser.GameObjects.Text[] = [];
    let selectedIndex = 0;

    if (hasSave) {
      const continueText = this.add.text(width / 2, height * 0.78, 'CONTINUE', {
        fontSize: '18px',
        fontFamily: 'monospace',
        color: '#eee8ff',
        stroke: '#2e106b',
        strokeThickness: 3,
      }).setOrigin(0.5).setScrollFactor(0);
      menuItems.push(continueText);
    }

    const newGameText = this.add.text(width / 2, height * (hasSave ? 0.85 : 0.82), 'NEW GAME', {
      fontSize: '18px',
      fontFamily: 'monospace',
      color: '#eee8ff',
      stroke: '#2e106b',
      strokeThickness: 3,
    }).setOrigin(0.5).setScrollFactor(0);
    menuItems.push(newGameText);

    const updateSelection = () => {
      menuItems.forEach((item, i) => {
        item.setColor(i === selectedIndex ? '#ffcc00' : '#eee8ff');
      });
    };
    updateSelection();

    this.tweens.add({
      targets: menuItems[selectedIndex],
      alpha: { from: 1, to: 0.5 },
      duration: 800,
      yoyo: true,
      repeat: -1,
    });

    const track = NOW_PLAYING_TRACKS.ciao;
    if (this.cache.audio.exists(track.audioKey)) {
      this.themeMusic = this.sound.add(track.audioKey, { loop: true, volume: 0.7 });
      this.themeMusic.play();
    }

    this.showNowPlayingCard(track);

    const startGame = (isNew: boolean) => {
      if (isNew) SaveManager.deleteSave();
      this.themeMusic?.stop();
      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.time.delayedCall(500, () => {
        this.scene.start('GameScene');
      });
    };

    this.input.keyboard!.on('keydown-UP', () => {
      if (menuItems.length <= 1) return;
      selectedIndex = (selectedIndex - 1 + menuItems.length) % menuItems.length;
      updateSelection();
    });
    this.input.keyboard!.on('keydown-DOWN', () => {
      if (menuItems.length <= 1) return;
      selectedIndex = (selectedIndex + 1) % menuItems.length;
      updateSelection();
    });
    this.input.keyboard!.once('keydown-ENTER', () => {
      if (hasSave && selectedIndex === 0) {
        startGame(false);
      } else {
        startGame(true);
      }
    });

    this.cameras.main.fadeIn(500, 0, 0, 0);
  }

  private showNowPlayingCard(track: { title: string; artist: string; albumArtKey?: string }): void {
    const { width } = this.cameras.main;
    const margin = 12;
    const cardLeft = width - CARD_WIDTH - margin;
    const cardTop = margin;

    const container = this.add.container(0, 0);

    // Subtle glow
    const glow = this.add.graphics();
    glow.fillStyle(CARD_GLOW, 0.15);
    glow.fillRoundedRect(cardLeft - 2, cardTop - 2, CARD_WIDTH + 4, CARD_HEIGHT + 4, CARD_RADIUS + 2);
    glow.setScrollFactor(0);
    container.add(glow);
    glow.setDepth(-1);

    // Card background
    const cardBg = this.add.graphics();
    cardBg.fillStyle(DARK_PURPLE, 0.92);
    cardBg.fillRoundedRect(cardLeft, cardTop, CARD_WIDTH, CARD_HEIGHT, CARD_RADIUS);
    cardBg.lineStyle(1, CARD_GLOW, 0.7);
    cardBg.strokeRoundedRect(cardLeft, cardTop, CARD_WIDTH, CARD_HEIGHT, CARD_RADIUS);
    cardBg.setScrollFactor(0);
    container.add(cardBg);

    // Left: small album art
    const artKey = track.albumArtKey && this.textures.exists(track.albumArtKey) ? track.albumArtKey : 'fatman-intro';
    const artX = cardLeft + 8 + ART_SIZE / 2;
    const artY = cardTop + CARD_HEIGHT / 2;
    const albumArt = this.add.image(artX, artY, artKey);
    albumArt.setDisplaySize(ART_SIZE, ART_SIZE);
    albumArt.setScrollFactor(0);
    container.add(albumArt);

    // Right: label + title + artist (compact)
    const textLeft = cardLeft + 8 + ART_SIZE + 8;
    const nowLabel = this.add.text(textLeft, cardTop + 10, '♪ Now Playing', {
      fontSize: '9px',
      fontFamily: 'monospace',
      color: '#a78bfa',
    }).setScrollFactor(0);
    container.add(nowLabel);

    const titleText = this.add.text(textLeft, cardTop + 24, track.title, {
      fontSize: '13px',
      fontFamily: 'Impact, sans-serif',
      color: '#f5f3ff',
    }).setScrollFactor(0);
    container.add(titleText);

    const artistText = this.add.text(textLeft, cardTop + 40, track.artist, {
      fontSize: '10px',
      fontFamily: 'monospace',
      color: '#c4b5fd',
    }).setScrollFactor(0);
    container.add(artistText);

    // Thin progress bar along bottom of toast
    const barW = CARD_WIDTH - 16;
    const barH = 3;
    const barX = cardLeft + 8;
    const barY = cardTop + CARD_HEIGHT - 8;
    const progressBg = this.add.rectangle(barX + barW / 2, barY, barW, barH, 0x2e106b, 0.8);
    progressBg.setScrollFactor(0);
    container.add(progressBg);

    const progressFill = this.add.rectangle(barX, barY, 0, barH, NEON_GREEN, 1);
    progressFill.setOrigin(0, 0.5);
    progressFill.setScrollFactor(0);
    container.add(progressFill);
    this.progressBarFill = progressFill;

    this.nowPlayingCard = container;

    container.setAlpha(0);
    this.tweens.add({
      targets: container,
      alpha: 1,
      duration: 250,
      ease: 'Cubic.easeOut',
    });

    this.time.delayedCall(300, () => {
      this.tweens.add({
        targets: this.progressBarFill!,
        width: (barW - 2) * 0.3,
        duration: 1200,
        ease: 'Linear',
      });
    });

    this.time.delayedCall(2500, () => {
      this.tweens.add({
        targets: container,
        alpha: 0,
        duration: 400,
        ease: 'Cubic.easeIn',
        onComplete: () => {
          container.destroy();
          this.nowPlayingCard = undefined;
        },
      });
    });
  }

}
