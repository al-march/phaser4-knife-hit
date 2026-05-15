import Phaser from 'phaser';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create(): void {
    const { width, height } = this.scale;

    // target в центре
    this.add
      .image(width * 0.5, height * 0.35, 'target')
      .setOrigin(0.5);

    // knife по центру снизу
    this.add
      .image(width * 0.5, height - 120, 'knife')
      .setOrigin(0.5);
  }
}