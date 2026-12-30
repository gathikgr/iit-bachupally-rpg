
import Phaser from "phaser";

export default class InteriorScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private keys: any;
  private obstacles!: Phaser.Physics.Arcade.StaticGroup;
  private buildingName = "";
  private returnX = 800;
  private returnY = 500;
  private prompt!: Phaser.GameObjects.Text;

  constructor() {
    super("InteriorScene");
  }

  init(data: {
    buildingName?: string;
    returnX?: number;
    returnY?: number;
  }) {
    this.buildingName = data.buildingName ?? "CAMPUS ROOM";
    this.returnX = data.returnX ?? 800;
    this.returnY = data.returnY ?? 500;
  }

  create() {
    this.createRoom();
    this.createFurniture();
    this.createPlayer();
    this.createUI();

    this.physics.add.collider(
      this.player,
      this.obstacles
    );
  }

  private createRoom() {
    // Floor
    this.add.rectangle(
      480, 300, 960, 600, 0xc9b58b
    );

    // Floor tile details
    const graphics = this.add.graphics();

    graphics.lineStyle(1, 0xb8a47d, 0.6);

    for (let x = 0; x < 960; x += 48) {
      graphics.lineBetween(x, 0, x, 600);
    }

    for (let y = 0; y < 600; y += 48) {
      graphics.lineBetween(0, y, 960, y);
    }

    // Walls
    this.add.rectangle(480, 18, 960, 36, 0x76533b);
    this.add.rectangle(480, 582, 960, 36, 0x76533b);
    this.add.rectangle(18, 300, 36, 600, 0x76533b);
    this.add.rectangle(942, 300, 36, 600, 0x76533b);

    this.add.text(
      480, 65, this.buildingName,
      {
        fontSize: "24px",
        fontFamily: "monospace",
        color: "#ffffff",
        backgroundColor: "#344b35",
        padding: { x: 14, y: 10 }
      }
    ).setOrigin(0.5);
  }

  private createFurniture() {
    this.obstacles = this.physics.add.staticGroup();

    const addFurniture = (
      x: number,
      y: number,
      width: number,
      height: number,
      color: number,
      label?: string
    ) => {
      const furniture = this.add.rectangle(
        x, y, width, height, color
      );

      furniture.setStrokeStyle(3, 0x60452f);

      this.obstacles.add(furniture);

      if (label) {
        this.add.text(
          x, y, label,
          {
            fontSize: "11px",
            color: "#ffffff",
            fontFamily: "monospace",
            align: "center"
          }
        ).setOrigin(0.5);
      }
    };

    if (this.buildingName.includes("LIBRARY")) {
      addFurniture(200, 170, 170, 45, 0x704a35, "BOOKS");
      addFurniture(760, 170, 170, 45, 0x704a35, "BOOKS");
      addFurniture(300, 330, 120, 60, 0x986a42, "READING");
      addFurniture(650, 330, 120, 60, 0x986a42, "READING");
      addFurniture(480, 450, 220, 55, 0x986a42, "STUDY TABLE");
    }

    else if (this.buildingName.includes("CANTEEN")) {
      addFurniture(200, 180, 150, 55, 0x9b6039, "COUNTER");
      addFurniture(430, 280, 110, 60, 0x986a42, "TABLE");
      addFurniture(680, 280, 110, 60, 0x986a42, "TABLE");
      addFurniture(430, 440, 110, 60, 0x986a42, "TABLE");
      addFurniture(680, 440, 110, 60, 0x986a42, "TABLE");
    }

    else if (this.buildingName.includes("LAB")) {
      addFurniture(220, 200, 130, 65, 0x536d83, "PC");
      addFurniture(480, 200, 130, 65, 0x536d83, "PC");
      addFurniture(740, 200, 130, 65, 0x536d83, "PC");
      addFurniture(220, 390, 130, 65, 0x536d83, "PC");
      addFurniture(480, 390, 130, 65, 0x536d83, "PC");
      addFurniture(740, 390, 130, 65, 0x536d83, "PC");
    }

    else {
      addFurniture(250, 180, 110, 55, 0x986a42, "DESK");
      addFurniture(480, 180, 110, 55, 0x986a42, "DESK");
      addFurniture(710, 180, 110, 55, 0x986a42, "DESK");
      addFurniture(250, 330, 110, 55, 0x986a42, "DESK");
      addFurniture(480, 330, 110, 55, 0x986a42, "DESK");
      addFurniture(710, 330, 110, 55, 0x986a42, "DESK");

      addFurniture(480, 105, 220, 25, 0x315b3e, "BOARD");
    }
  }

  private createPlayer() {
    this.player = this.physics.add.sprite(480, 510, "player-down");
  
    this.player.setDepth(10);
    this.player.setCollideWorldBounds(true);
  
    const body = this.player.body as Phaser.Physics.Arcade.Body;
  
    body.setSize(18, 19);
    body.setOffset(7, 11);
  
    this.keys = this.input.keyboard!.addKeys("W,A,S,D,E");
  }

  private createUI() {
    this.add.rectangle(
      480, 24, 960, 48, 0x1c3425, 0.95
    ).setScrollFactor(0).setDepth(100);

    this.add.text(
      18, 13, "IIT BACHUPALLY RPG",
      {
        fontSize: "18px",
        fontFamily: "monospace",
        color: "#ffffff"
      }
    ).setScrollFactor(0).setDepth(101);

    this.prompt = this.add.text(
      480, 555, "PRESS E TO EXIT",
      {
        fontSize: "14px",
        fontFamily: "monospace",
        color: "#ffffff",
        backgroundColor: "#203629",
        padding: { x: 12, y: 8 }
      }
    ).setOrigin(0.5).setScrollFactor(0).setDepth(101);

    this.input.keyboard!.on("keydown-ESC", () => {
      this.exitBuilding();
    });
  }

  private exitBuilding() {
    this.scene.start("CampusScene", {
      x: this.returnX,
      y: this.returnY
    });
  }

  update() {
    const speed = 160;

    let dx = 0;
    let dy = 0;

    if (this.keys.A.isDown) dx--;
    if (this.keys.D.isDown) dx++;
    if (this.keys.W.isDown) dy--;
    if (this.keys.S.isDown) dy++;

    const length = Math.hypot(dx, dy) || 1;

    this.player.setVelocity(
      dx / length * speed,
      dy / length * speed
    );

    if (dx < 0) {
      this.player.setTexture("player-left");
    } else if (dx > 0) {
      this.player.setTexture("player-right");
    } else if (dy < 0) {
      this.player.setTexture("player-up");
    } else if (dy > 0) {
      this.player.setTexture("player-down");
    }

    this.prompt.setText("PRESS E OR ESC TO EXIT");

    if (Phaser.Input.Keyboard.JustDown(this.keys.E)) {
      this.exitBuilding();
    }
  }
}
