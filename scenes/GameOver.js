export default class GameOver extends Phaser.Scene {
  constructor() {
    super("gameOver");
  }

  init(data) {
    this.candiesDestroyed =
      data.candiesDestroyed || 0;

    this.lives =
      data.lives || 0;
  }

  create() {
    this.cameras.main.setBackgroundColor("#1a0000");

    this.add.text(
      this.cameras.main.centerX,
      200,
      "GAME OVER",
      {
        fontSize: "64px",
        color: "#ff0000",
        fontStyle: "bold",
      }
    ).setOrigin(0.5);

    this.add.text(
      this.cameras.main.centerX,
      320,
      `Caramelos destruidos: ${this.candiesDestroyed}`,
      {
        fontSize: "28px",
        color: "#ffffff",
      }
    ).setOrigin(0.5);

    this.add.text(
      this.cameras.main.centerX,
      370,
      `Vidas restantes: ${this.lives}`,
      {
        fontSize: "28px",
        color: "#ffffff",
      }
    ).setOrigin(0.5);

    this.add.text(
      this.cameras.main.centerX,
      500,
      "Presiona R para volver a jugar",
      {
        fontSize: "24px",
        color: "#ffff00",
      }
    ).setOrigin(0.5);

    this.keyR = this.input.keyboard.addKey(
      Phaser.Input.Keyboard.KeyCodes.R
    );
  }

  update() {
    if (Phaser.Input.Keyboard.JustDown(this.keyR)) {
      this.scene.start("game");
    }
  }
}