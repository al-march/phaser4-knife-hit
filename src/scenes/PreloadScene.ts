import Phaser from 'phaser';

import knife from '../assets/knife1.png';
import target1 from '../assets/target1.png';
import target1_1 from '../assets/target1_1.png';
import target1_2 from '../assets/target1_2.png';
import target1_3 from '../assets/target1_3.png';

import target2 from '../assets/target2.png';
import target2_1 from '../assets/target2_1.png';
import target2_2 from '../assets/target2_2.png';
import target2_3 from '../assets/target2_3.png';

import target3 from '../assets/target3.png';
import target3_1 from '../assets/target3_1.png';
import target3_2 from '../assets/target3_2.png';
import target3_3 from '../assets/target3_3.png';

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

    this.load.image('target1', target1);
    this.load.image('target1_1', target1_1);
    this.load.image('target1_2', target1_2);
    this.load.image('target1_3', target1_3);

    this.load.image('target2', target2);
    this.load.image('target2_1', target2_1);
    this.load.image('target2_2', target2_2);
    this.load.image('target2_3', target2_3);

    this.load.image('target3', target3);
    this.load.image('target3_1', target3_1);
    this.load.image('target3_2', target3_2);
    this.load.image('target3_3', target3_3);
  }
}