import Phaser from 'phaser';
import { PreloadScene } from "./scenes/PreloadScene";
import { GameScene } from "./scenes/GameScene";
import './style.css';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'app',
  width: 480,
  height: 800,
  backgroundColor: '#1a1a1a',
  scene: [PreloadScene, GameScene],
  physics: {
    default: 'arcade'
  }
};

new Phaser.Game(config);