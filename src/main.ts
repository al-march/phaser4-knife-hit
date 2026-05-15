import Phaser from 'phaser';
import { PreloadScene } from "./scenes/PreloadScene";
import { GameScene } from "./scenes/GameScene";
import './style.css';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'app',
  width: 640,
  height: 1280,
  backgroundColor: '#1a1a1a',
  scale: {
    mode: Phaser.Scale.FIT,
  },
  scene: [PreloadScene, GameScene],
  physics: {
    default: 'arcade'
  }
};

new Phaser.Game(config);