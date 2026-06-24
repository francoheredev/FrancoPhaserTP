import Game from "./scenes/Game.js";
import Victory from "./scenes/Victory.js";
import GameOver from "./scenes/GameOver.js";

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,

  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },

  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 0 },
      debug: true,
    },
  },

  scene: [Game, Victory, GameOver],
};

window.game = new Phaser.Game(config);