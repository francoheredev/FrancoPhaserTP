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

    this.titleText = this.add.text(
      16,
      16,
      "Sugar Protector",
      {
        fontSize: "32px",
        color: "#ffffff",
      }
    );

    this.titleText.setDepth(1000);

    // Configuración
    // Configuración
    this.maxCandies = 8;

    // Sistema de fases
    this.wave = 1;
    this.waveTime = 30;

    this.waveText = this.add.text(
      16,
      60,
      `Fase: ${this.wave}`,
      {
        fontSize: "24px",
        color: "#ffffff",
      }
    );
    this.waveText.setDepth(1000);
    this.timerText = this.add.text(
      16,
      90,
      `Tiempo: ${this.waveTime}`,
      {
        fontSize: "24px",
        color: "#ffffff",
      }
    );
    this.timerText.setDepth(1000);
    this.lives = 3;

    this.livesText = this.add.text(
      16,
      120,
      `Vidas: ${this.lives}`,
      {
        fontSize: "24px",
        color: "#ffffff",
      }
    );

    this.livesText.setDepth(1000);
    this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => {
        this.waveTime--;

        this.timerText.setText(
          `Tiempo: ${this.waveTime}`
        );

        if (this.waveTime <= 0) {
          this.nextWave();
        }
      },
    });

    // Grupo de caramelos
    this.candies = this.physics.add.group();

    // Grupo de NPCs
    this.npcs = this.physics.add.group();

    // Crear primer NPC
    this.spawnNPC();

    // Generar un caramelo cada 2 segundos
    this.time.addEvent({
      delay: 2000,
      callback: this.spawnCandy,
      callbackScope: this,
      loop: true,
    });
  }

  update() {
    const speed = 300;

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

    this.updateNPCs();

    if (Phaser.Input.Keyboard.JustDown(this.keyR)) {
      this.scene.restart();
    }
  }

  spawnCandy() {
    // No generar más caramelos si ya alcanzamos el límite
    if (this.candies.countActive(true) >= this.maxCandies) {
      return;
    }

    const margin = 20;

    const x = Phaser.Math.Between(
      margin,
      this.cameras.main.width - margin
    );

    const y = Phaser.Math.Between(
      margin,
      this.cameras.main.height - margin
    );

    const candy = this.add.circle(x, y, 12, 0xff69b4);
    candy.setDepth(1);
    this.physics.add.existing(candy);

    candy.body.setAllowGravity(false);
    candy.hits = 3;
    candy.targetedBy = null;
    
    this.candies.add(candy);
  }

  spawnNPC() {
    const npc = this.add.circle(
      Phaser.Math.Between(50, 750),
      Phaser.Math.Between(50, 550),
      16,
      0xff0000
    );

    this.physics.add.existing(npc);

    npc.body.setAllowGravity(false);
    npc.body.setCollideWorldBounds(true);

    // Azúcar acumulada
    npc.sugar = 0;
    npc.maxSugar = 100;

    // Fondo barra
    npc.barBg = this.add.rectangle(
      npc.x,
      npc.y - 25,
      40,
      6,
      0x222222
    );

    // Barra relleno
    npc.bar = this.add.rectangle(
      npc.x - 20,
      npc.y - 25,
      0,
      6,
      0xffff00
    );

    npc.bar.setOrigin(0, 0.5);
    npc.setDepth(1);
    npc.bar.setDepth(1);
    npc.barBg.setDepth(1);
    this.npcs.add(npc);
  }
    updateNPCs() {
    this.npcs.getChildren().forEach((npc) => {
      let closestCandy = null;
      let closestDistance = Infinity;

      this.candies.getChildren().forEach((candy) => {
        // Si otro NPC ya eligió este caramelo, lo ignoramos
        if (
          candy.targetedBy !== null &&
          candy.targetedBy !== npc
        ) {
          return;
        }

        const distance = Phaser.Math.Distance.Between(
          npc.x,
          npc.y,
          candy.x,
          candy.y
        );

        if (distance < closestDistance) {
          closestDistance = distance;
          closestCandy = candy;
        }
      });

      // Reservar el caramelo elegido
      if (closestCandy) {
        closestCandy.targetedBy = npc;
      }

      // Actualizar posición de las barras
      const BAR_OFFSET = 25;

      const barY = Phaser.Math.Clamp(
        npc.y - BAR_OFFSET,
        10,
        this.cameras.main.height - 10
      );

      npc.barBg.x = npc.x;
      npc.barBg.y = barY;

      npc.bar.x = npc.x - 20;
      npc.bar.y = barY;
      if (closestCandy) {
        const angle = Phaser.Math.Angle.Between(
          npc.x,
          npc.y,
          closestCandy.x,
          closestCandy.y
        );

        const speed = 80;

        npc.body.setVelocity(
          Math.cos(angle) * speed,
          Math.sin(angle) * speed
        );

        // Si está muy cerca del caramelo
        if (closestDistance < 25) {
          npc.sugar += 0.3;
        } else {
          npc.sugar -= 0.1;
        }
      } else {
        npc.body.setVelocity(0, 0);
        npc.sugar -= 0.1;
      }

      npc.sugar = Phaser.Math.Clamp(
        npc.sugar,
        0,
        npc.maxSugar
      );

      // Actualizar barra visual
      npc.bar.width =
        (npc.sugar / npc.maxSugar) * 40;

      // Color según nivel de azúcar
      if (npc.sugar < 40) {
        npc.bar.fillColor = 0x00ff00;
      } else if (npc.sugar < 75) {
        npc.bar.fillColor = 0xffff00;
      } else {
        npc.bar.fillColor = 0xff0000;
      }

      // Explosión
      if (npc.sugar >= npc.maxSugar) {
        if (closestCandy) {
          closestCandy.targetedBy = null;
        }

        npc.bar.destroy();
        npc.barBg.destroy();

        const explosion = this.add.circle(
          npc.x,
          npc.y,
          30,
          0xffaa00,
          0.8
        );

        this.tweens.add({
          targets: explosion,
          alpha: 0,
          scale: 2,
          duration: 300,
          onComplete: () => explosion.destroy(),
        });
        this.lives--;

        this.livesText.setText(
          `Vidas: ${this.lives}`
        );

        if (this.lives <= 0) {
          this.gameOver();
        }
        npc.destroy();

        this.spawnNPC();
      }
    });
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
            this.cameras.main.width - 12
          );

          const newY = Phaser.Math.Clamp(
            candy.y + (dirY / length) * moveDistance,
            12,
            this.cameras.main.height - 12
          );

          this.tweens.add({
            targets: candy,
            x: newX,
            y: newY,
            duration: 100,
            ease: "Power4",
          });
        }

        // Cambiar color según golpes restantes
        if (candy.hits === 2) {
          candy.fillColor = 0xffd700;
        }

        if (candy.hits === 1) {
          candy.fillColor = 0xff4500;
        }

        if (candy.hits <= 0) {
          candy.targetedBy = null;
          candy.destroy();
        }
      }
    });
  }
    nextWave() {
    this.wave++;

    if (this.wave > 3) {
      this.physics.pause();

      this.add.text(
        this.cameras.main.centerX,
        this.cameras.main.centerY,
        "¡GANASTE!",
        {
          fontSize: "64px",
          color: "#00ff00",
        }
      ).setOrigin(0.5);

      return;
    }

    this.waveTime = 30;

    this.waveText.setText(
      `Fase: ${this.wave}`
    );

    switch (this.wave) {
      case 2:
        this.maxCandies = 10;
        this.spawnNPC();
        break;

      case 3:
        this.maxCandies = 12;
        this.spawnNPC();
        break;
    }
  }
    gameOver() {
    this.physics.pause();

    this.player.body.setVelocity(0);

    this.add.rectangle(
      this.cameras.main.centerX,
      this.cameras.main.centerY,
      500,
      250,
      0x000000,
      0.8
    );

    this.add.text(
      this.cameras.main.centerX,
      this.cameras.main.centerY,
      "GAME OVER",
      {
        fontSize: "64px",
        color: "#ff0000",
      }
    ).setOrigin(0.5);
  }
}