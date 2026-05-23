import { Target } from "./Target";

export class Target2 extends Target {
  constructor(scene: Phaser.Scene, x: number, y: number, health: number) {
    super(scene, x, y, {
      texture: 'target2',
      shardsTextures: ['target2_1', 'target2_2', 'target2_3'],
      health
    });
  }

  protected override initMovementTween(): Phaser.Tweens.BaseTween {
    return this.scene.tweens.add({
      targets: this,
      rotation: -Math.PI * 2,
      duration: 6000,
      repeat: -1,
      ease: 'Linear'
    });
  }
}