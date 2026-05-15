import Phaser from 'phaser';
import { Target } from "../entities/target/Target";
import { Knife } from "../entities/knife/Knife";

export class GameScene extends Phaser.Scene {
  target!: Target;
  knife!: Knife;

  constructor() {
    super('GameScene');
  }

  get knifeTargetY() {
    if (!this.target) {
      return 0;
    }
    const offset = Phaser.Math.FloatBetween(0, 5);
    return this.target.getBounds().bottom + offset;
  }

  create(): void {
    const { width, height } = this.scale;

    // target в центре, чуть выше к верхней части экрана
    this.target = new Target(this, width * 0.5, height * 0.35);
    // knife по центру снизу
    this.knife = new Knife(this, width * 0.5, height - 100);

    this.input.on('pointerdown', () => {
      this.knife.throw(this.knifeTargetY, () => {
        this.throwKnife();
      });
    });
  }

  throwKnife() {
    this.target.stickKnife(this.knife);
    this.cameras.main.shake(50, 0.01);
  }
}