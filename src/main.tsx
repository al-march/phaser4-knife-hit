import Phaser from 'phaser';
import ReactDOM from 'react-dom/client';
import { PreloadScene } from "./scenes/PreloadScene";
import { GameScene } from "./scenes/GameScene";
import './style.css';
import { HUD } from "./ui/HUD";

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'app',
  width: 640,
  height: 1280,
  transparent: true,
  scale: {
    mode: Phaser.Scale.FIT,
  },
  scene: [PreloadScene, GameScene],
};

new Phaser.Game(config);


ReactDOM.createRoot(
  document.getElementById('ui')!
).render(<HUD />);