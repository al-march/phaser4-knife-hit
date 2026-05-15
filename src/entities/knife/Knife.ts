import Phaser from 'phaser';

export class Knife extends Phaser.GameObjects.Sprite {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'knife');
    scene.add.existing(this);
  }

  throw(to: number, onComplete: () => void): void {
    this.scene.tweens.add({
      targets: this,
      y: to,
      duration: 100,
      onComplete
    });
  }
}