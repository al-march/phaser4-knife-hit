import Phaser from 'phaser';
import { Target } from "../entities/target/Target";
import { Knife } from "../entities/knife/Knife";

export class GameScene extends Phaser.Scene {
  target!: Target;
  knife!: Knife;

  private canThrow = true;

  constructor() {
    super('GameScene');
  }

  get throwTarget(): Phaser.Math.Vector2 {
    if (!this.target) {
      return new Phaser.Math.Vector2(0, 0);
    }
    const offset = Phaser.Math.FloatBetween(20, 55);

    return new Phaser.Math.Vector2(
      this.target.x,
      this.target.y + (this.target.sprite.height / 2) + offset
    );
  }

  create(): void {
    // Явно выставляем true, т.к. при рестарте сцены значение может остаться старым
    this.canThrow = true;

    const { width, height } = this.scale;

    // target в центре, чуть выше к верхней части экрана
    this.target = new Target(this, width * 0.5, height * 0.35);

    this.prepareKnife();

    this.input.on('pointerdown', () => {
      if (this.canThrow) {
        this.canThrow = false;

        this.knife.throw(this.throwTarget)
          .then(() => this.stickKnife())
          .then((success) => {
            if (success) {
              this.canThrow = true;
              this.prepareKnife();
            } else {
              this.scene.restart();
            }
          });
      }
    });
  }

  /**
   * Втыкаем нож
   * Вернет true если все ОК, в противном случае нож попал на другой нож
   */
  stickKnife(): Promise<boolean> {
    return new Promise(resolve => {
      // Нож воткнулся, играем дальше
      if (this.target.stickKnife(this.knife)) {
        this.cameras.main.shake(50, 0.01);
        resolve(true);
        return;
      }

      // Нож попал в другой нож, показываем рекошет
      const { width, height } = this.scale;
      // Рассчитываем точные границы в пикселях
      const minX = width * 0.2; // 20% от ширины
      const maxX = width * 0.8; // 80% от ширины

      const point = new Phaser.Math.Vector2(
        Phaser.Math.FloatBetween(minX, maxX),
        height + this.knife.height * 2
      );
      this.knife.ricochet(point)
        .then(() => {
          resolve(false);
        });
    });
  }

  // Создаем новый нож, готовый к броску
  prepareKnife() {
    const { width, height } = this.scale;
    // knife по центру снизу
    this.knife = new Knife(this, width * 0.5, height - 100);
  }
}