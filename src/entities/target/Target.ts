import Phaser from 'phaser'

export class Target extends Phaser.GameObjects.Container {
  public sprite: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    this.sprite = scene.add.image(0, 0, 'target');
    this.sprite.setOrigin(0.5);
    this.add(this.sprite);

    scene.add.existing(this);

    this.scene.tweens.add({
      targets: this,
      rotation: Math.PI * 2,
      duration: 4000,
      repeat: -1,
      ease: 'Linear'
    })
  }
}