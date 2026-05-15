import Phaser from 'phaser';
import { Target } from "../entities/target/Target";

export class GameScene extends Phaser.Scene {
  target!: Target;

  constructor() {
    super('GameScene');
  }

  create(): void {
    const { width, height } = this.scale;

    // target в центре, чуть выше к верхней части экрана
    this.target = new Target(this, width * 0.5, height * 0.25)

    // knife по центру снизу
    this.add
      .image(width * 0.5, height - 80, 'knife')
      .setOrigin(0.5);
  }

  update(_time: number, delta: number) {
    this.target.update(delta)
  }
}