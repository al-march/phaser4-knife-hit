import Phaser from 'phaser';
import { Knife } from "../knife/Knife";

const MIN_ANGLE_DISTANCE = Phaser.Math.DegToRad(12);

export const StickKnifeResult = {
  // Нож воткнулся
  STICK: 'STICK',
  // Рекошет ножа
  RICOCHET: 'RICOCHET',
  // Взрыв цели
  EXPLODE: 'EXPLODE',
} as const;

export type StickKnifeResult = keyof typeof StickKnifeResult;

export class Target extends Phaser.GameObjects.Container {
  public sprite: Phaser.GameObjects.Image;
  protected stuckAngles: number[] = [];
  protected health = 4;
  protected movementTween?: Phaser.Tweens.Tween;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    this.sprite = scene.add.image(0, 0, 'target');
    this.sprite.setOrigin(0.5);
    this.add(this.sprite);
    scene.add.existing(this);

    this.setScale(0);

    // Анимируем появление цели
    scene.tweens.add({
      targets: this,
      scale: [0, 1],
      ease: 'Back.easeOut',
      duration: 400,
    });

    this.initMovementTween();
  }

  /**
   * Втыкаем нож в цель.
   * Вернет true если все ОК, в противном случае переданный нож попал в другой нож
   */
  async stickKnife(knife: Knife): Promise<StickKnifeResult> {
    // Переводим мировые координаты ножа в локальные координаты контейнера
    const localPos = this.getLocalPoint(knife.x, knife.y);
    // Считаем локальный угол ножа относительно центра мишени (0, 0) - в контейнере центр мишени всегда будет координата (0, 0)
    // Phaser.Math.Angle.Normalize Angle возвращает угол от 0 до 2*PI (или от 0 до 360 градусов.
    // Нормализация необходима чтобы угол всегда был положителен: так проще считать столкновения с другими ножами.
    const localAngle = Phaser.Math.Angle.Normalize(
      Phaser.Math.Angle.Between(0, 0, localPos.x, localPos.y)
    );

    if (this.checkCollisions(localAngle)) {
      return StickKnifeResult.RICOCHET;
    }

    this.health -= 1;
    if (this.health <= 0) {
      await Promise.all([
        // Запускаем нож дальше
        knife.throw(new Phaser.Math.Vector2(knife.x, 0 - knife.height)),
        this.explode()
      ]);
      // Не забываем освободить ресурсы, иначе память на нож будет занята до конца сессии
      knife.destroy();
      return StickKnifeResult.EXPLODE;
    }

    // Если место свободно, сохраняем угол и прикрепляем нож
    this.stuckAngles.push(localAngle);

    // Добавляем в контейнер и позиционируем
    this.add(knife);
    knife.setPosition(localPos.x, localPos.y);
    knife.setRotation(localAngle - Math.PI / 2);
    // Выставляем спрайт цели над всеми ножами
    this.bringToTop(this.sprite);
    return StickKnifeResult.STICK;
  }

  /**
   * Проверяем, не занят ли переданный угол на цели Target
   */
  checkCollisions(currentAngle: number) {
    for (const stuckAngle of this.stuckAngles) {
      // Находим кратчайшее расстояние между двумя углами на окружности
      const angleDiff = Phaser.Math.Angle.ShortestBetween(
        Phaser.Math.RadToDeg(currentAngle),
        Phaser.Math.RadToDeg(stuckAngle)
      );

      const radDiff = Math.abs(Phaser.Math.DegToRad(angleDiff));

      if (radDiff < MIN_ANGLE_DISTANCE) {
        // Попали ножом в уже занятый угол, нож должен отскочить
        return true;
      }
    }
    return false;
  }

  /**
   * Визуально "взрываем" цель, подсказывая игроку об успешном прохождении уровня
   */
  async explode(): Promise<void> {
    this.sprite.destroy();
    // Останавлием
    this.movementTween?.destroy();

    // Заменяем спрайт цели на 3 заранее нарезанных спрайта
    this.add([
      this.scene.add.sprite(0, 0, 'target1'),
      this.scene.add.sprite(0, 0, 'target2'),
      this.scene.add.sprite(0, 0, 'target3'),
    ]);

    const promises = this.list.map((child: any) => new Promise(res => {
      const { height, width } = this.scene.scale;

      // Желаемые экранные координаты (без учета поворота)
      const screenX = Phaser.Math.Between(-width / 2, width / 2);
      const screenY = height / 2;

      // Магическая компенсация поворота контейнера (this)
      const angle = this.rotation;
      const targetX = screenX * Math.cos(angle) + screenY * Math.sin(angle);
      const fallY = -screenX * Math.sin(angle) + screenY * Math.cos(angle);
      const duration = Phaser.Math.FloatBetween(600, 800);
      const direction = Phaser.Math.RND.sign();

      this.scene.tweens.add({
        targets: child,
        rotation: Phaser.Math.FloatBetween(1, 3) * direction,
        alpha: 0,
        duration
      });

      this.scene.tweens.add({
        targets: child,
        x: targetX,
        y: fallY,
        duration: Phaser.Math.FloatBetween(600, 800),
        ease: 'Back.easeIn', // Ускорение при падении
        onComplete: () => {
          child.destroy();
          res(null);
        }
      });
    }));

    await Promise.all(promises);
    this.destroy();
  }

  /**
   * Запускаем анимацию движения цели (обычно, кручение вокруг оси)
   */
  protected initMovementTween(): void {
    this.movementTween = this.scene.tweens.add({
      targets: this,
      rotation: Math.PI * 2,
      duration: 4000,
      repeat: -1,
      ease: 'Linear'
    });
  }
}