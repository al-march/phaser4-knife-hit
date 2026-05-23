import { Target } from "./Target";

export class Target3 extends Target {
  constructor(scene: Phaser.Scene, x: number, y: number, health: number) {
    super(scene, x, y, {
      texture: 'target3',
      shardsTextures: ['target3_1', 'target3_2', 'target3_3'],
      health
    });
  }

  protected override initMovementTween(): Phaser.Tweens.BaseTween {
    const turns = 2; // Количество оборотов
    const fullCircle = Math.PI * 2; // Один полный оборот в радианах (360 градусов)
    const totalRotation = fullCircle * turns; // Общий угол поворота для анимации

    return this.scene.tweens.chain({
      targets: this,
      loop: -1, // Бесконечно повторять всю цепочку анимаций
      tweens: [
        {
          // Шаг 1: Крутимся ПО часовой стрелке на 2 полных оборота
          rotation: `+=${totalRotation}`,
          duration: 3000,
          ease: 'Quad.easeInOut' // Плавное замедление перед остановкой
        },
        {
          // Шаг 2: Крутимся ПРОТИВ часовой стрелки на 2 полных оборота
          rotation: `-=${totalRotation}`,
          duration: 3000,
          ease: 'Quad.easeInOut'
        }
      ]
    });
  }
}