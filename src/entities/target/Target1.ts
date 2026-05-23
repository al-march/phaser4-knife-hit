import { Target } from "./Target";

export class Target1 extends Target {
  constructor(scene: Phaser.Scene, x: number, y: number, health: number) {
    super(scene, x, y, {
      texture: 'target1',
      shardsTextures: ['target1_1', 'target1_2', 'target1_3'],
      health
    });
  }
}