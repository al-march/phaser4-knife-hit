import Phaser from 'phaser';

import knife from '../assets/knife1.png';
import apple from '../assets/apple1.png';
import target from '../assets/target1.png';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }

  preload(): void {
    this.loadAssets();
  }

  create(): void {
    this.scene.start('GameScene');
  }

  private loadAssets(): void {
    this.load.image('knife', knife);
    this.load.image('apple', apple);
    this.load.image('target', target);
  }
}