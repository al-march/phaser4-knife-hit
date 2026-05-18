import Phaser from 'phaser';
import { Knife } from "../knife/Knife";
import { StickKnifeResult } from "./model";
import { MIN_ANGLE_DISTANCE } from "./const";


export interface TargetConfig {
  texture: string;          // Главный спрайт мишени
  shardsTextures: string[]; // Осколки для анимации взрыва (например, ['t1', 't2', 't3'])
  health: number;           // Стартовое здоровье цели
}

export class Target extends Phaser.GameObjects.Container {
  public sprite: Phaser.GameObjects.Image;
  protected stuckAngles: number[] = [];
  protected health = 0;
  protected config: TargetConfig;

  private movementTween?: Phaser.Tweens.BaseTween;

  constructor(scene: Phaser.Scene, x: number, y: number, config: TargetConfig) {
    super(scene, x, y);

    this.config = config;
    this.health = config.health;
    this.sprite = scene.add.image(0, 0, this.config.texture);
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

    this.movementTween = this.initMovementTween();
  }

  /**
   * Запускаем анимацию движения цели (обычно, кручение вокруг оси)
   * Переопределим этот метод в наследниках для изменения характера кручения.
   */
  protected initMovementTween(): Phaser.Tweens.BaseTween {
    return this.scene.tweens.add({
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
   * Визуально "взрываем" цель, подсказывая игроку об успешном прохождении уровня
   */
  async explode(): Promise<void> {
    this.sprite.destroy();
    // Останавлием кручение цели
    this.movementTween?.destroy();

    // Заменяем спрайт цели на заранее нарезанные спрайты осколков
    const shards = this.config.shardsTextures.map(
      texture => this.scene.add.sprite(0, 0, texture)
    );
    this.add(shards);

    const promises = this.list.map((child: any) => new Promise(res => {
      const { height, width } = this.scene.scale;

      // Желаемые экранные координаты (без учета поворота)
      const screenX = Phaser.Math.Between(-width / 2, width / 2);
      const screenY = height / 2;

      // === КОМПЕНСАЦИЯ ПОВОРОТА КОНТЕЙНЕРА ===
      // Проблема: Мы добавляем осколки внутрь контейнера (this.add(child)).
      // Если мы просто скажем осколку лететь вниз (по оси Y), то из-за того, что
      // сам контейнер повернут на угол `this.rotation`, для игрока осколок полетит боком или вообще вверх.
      //
      // Решение: Нам нужно перевести желаемый вектор падения в мировых координатах (screenX, screenY)
      // в локальную систему координат повернутого контейнера. Для этого мы применяем формулу
      // поворота точки на угол обратно вращению контейнера.
      const angle = this.rotation;

      // Формула поворота вектора (X, Y) на угол `angle`:
      // targetX = X * cos(A) + Y * sin(A)
      // targetY = -X * sin(A) + Y * cos(A)
      // Это гарантирует, что куда бы ни была повернута мишень в момент взрыва,
      // относительно экрана осколки всегда будут разлетаться в стороны и падать строго вниз.
      const targetX = screenX * Math.cos(angle) + screenY * Math.sin(angle);
      const targetY = -screenX * Math.sin(angle) + screenY * Math.cos(angle);
      const duration = Phaser.Math.FloatBetween(600, 800);
      const direction = Phaser.Math.RND.sign();

      this.scene.tweens.add({
        targets: child,
        rotation: Phaser.Math.FloatBetween(1, 3) * direction,
        alpha: 0,
        ease: 'Back.easeIn',
        duration
      });

      if (child instanceof Knife) {
        child.throw(
          new Phaser.Math.Vector2(targetX, targetY * 2 * direction),
          duration
        ).then(res);
      } else {
        this.scene.tweens.add({
          targets: child,
          x: targetX,
          y: targetY,
          duration,
          ease: 'Back.easeIn',
          onComplete: () => {
            child.destroy();
            res(null);
          }
        });
      }

    }));

    await Promise.all(promises);
    this.destroy();
  }

  /**
   * Проверяем, не занят ли переданный угол на цели Target
   */
  private checkCollisions(currentAngle: number) {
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
}