import Phaser from 'phaser';

export class Knife extends Phaser.GameObjects.Sprite {
  private initTween?: Phaser.Tweens.Tween;
  // Воткнут ли нож в цель
  private stuck = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'knife');
    scene.add.existing(this);

    this.setY(y + this.height);

    this.initTween = scene.tweens.add({
      targets: this,
      duration: 200,
      ease: 'Back.easeOut',
      y,
    });
  }

  /**
   * Метание ножа.
   * Метод запускает нож в направление переданного вектора.
   */
  throw({ x, y }: Phaser.Math.Vector2, duration = 100): Promise<Phaser.Tweens.Tween> {
    this.initTween?.destroy();

    return new Promise(onComplete => {
      this.scene.tweens.add({
        targets: this,
        onUpdate: () => {
          if (!this.stuck) {
            this.createGhost();
          }
        },
        duration,
        x,
        y,
        onComplete
      });
    });
  }

  /**
   * Рекошет ножа.
   * Необходим для визуализации неудачного попадания игрока
   */
  ricochet({ x, y }: Phaser.Math.Vector2): Promise<Phaser.Tweens.Tween> {
    return new Promise(onComplete => {
      const direction = Phaser.Math.RND.sign();

      this.scene.tweens.add({
        targets: this,
        rotation: Phaser.Math.FloatBetween(Math.PI * direction, Math.PI * direction * 2),
        duration: 800,
        y,
        x,
        onComplete
      });
    });
  }

  setStuck(stuck: boolean) {
    this.stuck = stuck;
  }

  private createGhost() {
    const ghost = this.scene.add.sprite(this.x, this.y, 'knife');

    ghost.rotation = this.rotation;
    ghost.alpha = 0.2;
    ghost.setScale(0.7);
    ghost.setTint(0x000000);

    this.scene.tweens.add({
      targets: ghost,
      alpha: 0,
      duration: 100,
      onComplete: () => ghost.destroy()
    });
  }
}