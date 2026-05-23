import Phaser from 'phaser';
import { Target } from "../entities/target/Target";
import { Knife } from "../entities/knife/Knife";
import { Target1 } from "../entities/target/Target1";
import { Target2 } from "../entities/target/Target2";
import { Target3 } from "../entities/target/Target3";
import { useGameStore } from "../store/game.store";

const TARGETS = [
  Target1,
  Target2,
  Target3,
] as const;

type AvailableTarget = typeof TARGETS[number];

type LevelConfig = {
  Target: AvailableTarget;
  knifes: number;
}

const LEVELS: LevelConfig[] = [
  {
    Target: Target1,
    knifes: 5,
  },
  {
    Target: Target2,
    knifes: 7,
  },
  {
    Target: Target3,
    knifes: 10
  }
];

export class GameScene extends Phaser.Scene {
  target!: Target;
  knife!: Knife;

  level = 0;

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
    // Явно выставляем значения по умолчанию,
    // т.к. при рестарте сцены значение может остаться старым
    this.canThrow = true;
    this.level = 0;
    this.start();

    useGameStore.getState().setTotalLevels(LEVELS.length)
    this.input.on('pointerdown', () => this.throw());
  }

  throw() {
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
  }

  /**
   * Втыкаем нож
   * Вернет true если все ОК, в противном случае нож попал на другой нож
   */
  async stickKnife(): Promise<boolean> {
    useGameStore.getState().useKnife();
    const result = await this.target.stickKnife(this.knife);

    switch (result) {
      case "STICK":
        this.cameras.main.shake(50, 0.02);
        return true;
      case "EXPLODE":
        this.nextLevel();
        return true;
      case "RICOCHET":
        this.level = 0;
        await this.ricochetKnife();
        return false;
    }
  }

  async ricochetKnife() {
    // Нож попал в другой нож, показываем рекошет
    const { width, height } = this.scale;
    // Рассчитываем точные границы в пикселях
    const minX = width * 0.2; // 20% от ширины
    const maxX = width * 0.8; // 80% от ширины

    const point = new Phaser.Math.Vector2(
      Phaser.Math.FloatBetween(minX, maxX),
      height + this.knife.height * 2
    );
    await this.knife.ricochet(point);
  }

  /**
   * Создаем новую цель
   */
  prepareTarget(Target: AvailableTarget, knifes: number) {
    const { width, height } = this.scale;
    // target в центре, чуть выше к верхней части экрана
    this.target = new Target(this, width * 0.5, height * 0.35, knifes);
  }

  /**
   * Создаем новый нож, готовый к броску
   */
  prepareKnife() {
    const { width, height } = this.scale;
    // knife по центру снизу
    this.knife = new Knife(this, width * 0.5, height - 100);
  }

  nextLevel() {
    this.level += 1;
    if (this.level > TARGETS.length - 1) {
      this.level = 0;
    }
    this.start();
  }

  start() {
    const { Target, knifes } = LEVELS[this.level];
    this.prepareKnife();
    this.prepareTarget(Target, knifes);
    useGameStore.getState().startLevel(this.level, knifes);
  }
}