export default class Game extends Phaser.Scene {
  constructor() {
    super("game");
  }

  init() {
    this.score = 0;
  }

  preload() {}

  create() {
    // Fondo verde
    this.cameras.main.setBackgroundColor("#4CAF50");

    // Jugador (cuadrado azul)
    this.player = this.add.rectangle(400, 300, 32, 32, 0x0000ff);

    // Física
    this.physics.add.existing(this.player);

    this.player.body.setAllowGravity(false);
    this.player.body.setCollideWorldBounds(true);

    // Teclas WASD
    this.keys = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
    });

    // Tecla espacio
    this.keySpace = this.input.keyboard.addKey(
      Phaser.Input.Keyboard.KeyCodes.SPACE
    );

    // Reiniciar escena con R
    this.keyR = this.input.keyboard.addKey(
      Phaser.Input.Keyboard.KeyCodes.R
    );

    this.add.text(16, 16, "Sugar Protector", {
      fontSize: "32px",
      color: "#ffffff",
    });
    // Configuración
    this.maxCandies = 8;
    // Grupo de caramelos
    this.candies = this.physics.add.group();

    // Generar un caramelo cada 2 segundos
    this.time.addEvent({
      delay: 2000,
      callback: this.spawnCandy,
      callbackScope: this,
      loop: true,
    });
  }

  update() {
    const speed = 250;

    this.player.body.setVelocity(0);

    if (this.keys.left.isDown) {
      this.player.body.setVelocityX(-speed);
    }

    if (this.keys.right.isDown) {
      this.player.body.setVelocityX(speed);
    }

    if (this.keys.up.isDown) {
      this.player.body.setVelocityY(-speed);
    }

    if (this.keys.down.isDown) {
      this.player.body.setVelocityY(speed);
    }

    if (Phaser.Input.Keyboard.JustDown(this.keySpace)) {
      this.hitCandy();
    }

    if (Phaser.Input.Keyboard.JustDown(this.keyR)) {
      this.scene.restart();
    }
  }

  spawnCandy() {
    const x = Phaser.Math.Between(30, 770);
    const y = Phaser.Math.Between(30, 570);

    const candy = this.add.circle(x, y, 12, 0xff69b4);

    this.physics.add.existing(candy);

    candy.body.setAllowGravity(false);
    candy.body.setCollideWorldBounds(true);
    candy.hits = 3;

    this.candies.add(candy);
  }

  hitCandy() {
    this.candies.getChildren().forEach((candy) => {
      const distance = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        candy.x,
        candy.y
      );

      // Alcance del golpe
      if (distance < 60) {
        candy.hits--;

        const dirX = candy.x - this.player.x;
        const dirY = candy.y - this.player.y;

        const length = Math.sqrt(dirX * dirX + dirY * dirY);

        if (length > 0) {
          const moveDistance = 200;

          const newX = Phaser.Math.Clamp(
            candy.x + (dirX / length) * moveDistance,
            12,
            800 - 12
          );

          const newY = Phaser.Math.Clamp(
            candy.y + (dirY / length) * moveDistance,
            12,
            600 - 12
          );

          this.tweens.add({
            targets: candy,
            x: newX,
            y: newY,
            duration: 100,
            ease: "Power4",
          });
        }
        // Cambiar color según golpes restantes, posiblemente lo cambie por un contador
        if (candy.hits === 2) {
          candy.fillColor = 0xffd700;
        }

        if (candy.hits === 1) {
          candy.fillColor = 0xff4500;
        }

        if (candy.hits <= 0) {
          candy.destroy();
        }
      }
    });
  }
}