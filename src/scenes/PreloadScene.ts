import Phaser from 'phaser';

import knife from '../assets/knife1.png';
import apple from '../assets/apple1.png';
import target from '../assets/target1.png';
import target1 from '../assets/target1_1.png';
import target2 from '../assets/target1_2.png';
import target3 from '../assets/target1_3.png';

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

    this.load.image('target1', target1);
    this.load.image('target2', target2);
    this.load.image('target3', target3);
  }
}