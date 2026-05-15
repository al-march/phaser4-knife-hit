import Phaser from 'phaser';

export class Knife extends Phaser.GameObjects.Image {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'knife');
    scene.add.existing(this);
  }

  throw() {
    this.scene.tweens.add({
      targets: this,
      y: this.y - 1000,
      duration: 300,
    });
  }
}