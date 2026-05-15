import Phaser from 'phaser';
import type { Knife } from "../knife/Knife";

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
    });
  }

  stickKnife(knife: Knife) {
    // Сохраняем текущую мировую позицию ножа
    const worldX = knife.x;
    const worldY = knife.y;

    // Поворачиваем нож остриём к центру цели
    const angle = Phaser.Math.Angle.Between(
      worldX,
      worldY,
      this.x,
      this.y
    );
    // Нормализуем угол относительно поворота контейнера
    knife.setRotation(angle - this.rotation + Math.PI / 2);

    // Добавляем в контейнер
    this.add(knife);
    knife.setDepth(-10);

    // Переводим мировые координаты в локальные
    const localPos = this.getLocalPoint(worldX, worldY);
    knife.setPosition(localPos.x, localPos.y);
    this.bringToTop(this.sprite);
  }
}