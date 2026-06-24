export default class Victory extends Phaser.Scene {
  constructor() {
    super("victory");
  }

  init(data) {
    this.candiesDestroyed =
      data.candiesDestroyed || 0;

    this.lives =
      data.lives || 0;
  }

  create() {
    this.cameras.main.setBackgroundColor("#0d3b0d");

    this.add.text(
      this.cameras.main.centerX,
      200,
      "¡GANASTE!",
      {
        fontSize: "64px",
        color: "#00ff00",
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
      "Presiona R para jugar otra vez",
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