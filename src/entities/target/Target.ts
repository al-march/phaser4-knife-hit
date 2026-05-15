import Phaser from 'phaser';
import type { Knife } from "../knife/Knife";

const MIN_ANGLE_DISTANCE = Phaser.Math.DegToRad(12);

export class Target extends Phaser.GameObjects.Container {
  public sprite: Phaser.GameObjects.Image;
  private stuckAngles: number[] = [];

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    this.sprite = scene.add.image(0, 0, 'target');
    this.sprite.setOrigin(0.5);
    this.add(this.sprite);
    scene.add.existing(this);

    this.setScale(0);

    scene.tweens.add({
      targets: this,
      scale: [0, 1],
      ease: 'Back.easeOut',
      duration: 400,
    });

    scene.tweens.add({
      targets: this,
      rotation: Math.PI * 2,
      duration: 4000,
      repeat: -1,
      ease: 'Linear'
    });
  }

  /**
   * Втыкаем нож в цель.
   * Вернет true если все ОК, в противном случае переданный нож попал в другой нож
   */
  stickKnife(knife: Knife): boolean {
    const worldX = knife.x;
    const worldY = knife.y;

    // Переводим мировые координаты ножа в локальные координаты контейнера
    const localPos = this.getLocalPoint(worldX, worldY);
    // Считаем локальный угол ножа относительно центра мишени (0, 0)
    // Phaser.Math.Angle.Normalize Angle возвращает угол от 0 до 2*PI
    const localAngle = Phaser.Math.Angle.Normalize(
      Phaser.Math.Angle.Between(0, 0, localPos.x, localPos.y)
    );

    if (this.checkCollisions(localAngle)) {
      return false;
    }

    // Если место свободно, сохраняем угол и прикрепляем нож
    this.stuckAngles.push(localAngle);

    // Поворачиваем нож остриём к центру (в локальных координатах контейнера)
    const angleToCenter = Phaser.Math.Angle.Between(
      localPos.x,
      localPos.y,
      0,
      0
    );
    // Корректируем на Math.PI / 2, так как спрайт ножа изначально смотрит вверх
    knife.setRotation(angleToCenter + Math.PI / 2);

    // Добавляем в контейнер и позиционируем
    this.add(knife);
    knife.setPosition(localPos.x, localPos.y);
    // Выставляем спрайт цели над всеми ножами
    this.bringToTop(this.sprite);
    return true;
  }

  // Проверяем, нет ли ножей под углом knifeAngle
  checkCollisions(knifeAngle: number) {
    for (const stuckAngle of this.stuckAngles) {
      // Находим кратчайшее расстояние между двумя углами на окружности
      const angleDiff = Phaser.Math.Angle.ShortestBetween(
        Phaser.Math.RadToDeg(knifeAngle),
        Phaser.Math.RadToDeg(stuckAngle)
      );

      const radDiff = Math.abs(Phaser.Math.DegToRad(angleDiff));

      if (radDiff < MIN_ANGLE_DISTANCE) {
        // Рядом уже есть нож, возвращаем false (нож должен отскочить)
        return true;
      }
    }
    return false;
  }
}