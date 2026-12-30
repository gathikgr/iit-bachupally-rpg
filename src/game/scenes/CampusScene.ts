
import Phaser from "phaser";

type CampusBuilding = {
  name: string;
  x: number;
  y: number;
  entranceX: number;
  entranceY: number;
};

export default class CampusScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: any;

  private buildings: CampusBuilding[] = [];
  private obstacles!: Phaser.Physics.Arcade.StaticGroup;

  private prompt!: Phaser.GameObjects.Text;
  private announcement!: Phaser.GameObjects.Text;

  private readonly worldWidth = 1600;
  private readonly worldHeight = 1000;
  private spawnX = 800;
  private spawnY = 500;

  constructor() {
    super("CampusScene");
  }
  init(data: { x?: number; y?: number } = {}) {
    this.spawnX = data.x ?? 800;
    this.spawnY = data.y ?? 500;
  }

  create() {
    this.physics.world.setBounds(
      0,
      0,
      this.worldWidth,
      this.worldHeight
    );

    this.cameras.main.setBounds(
      0,
      0,
      this.worldWidth,
      this.worldHeight
    );

    this.createTextures();

this.obstacles = this.physics.add.staticGroup();

this.createCampus();
this.createBuildings();
this.createTrees();
    this.createPlayer();
    this.createInterface();

    this.physics.add.collider(
      this.player,
      this.obstacles
    );

    this.cameras.main.startFollow(
      this.player,
      true,
      0.08,
      0.08
    );

    this.cameras.main.setRoundPixels(true);
  }

  private createTextures() {
    // Grass texture
    const grass = this.make.graphics({ x: 0, y: 0 });

    grass.fillStyle(0x78ad68);
    grass.fillRect(0, 0, 32, 32);

    grass.fillStyle(0x6c9e5e);
    grass.fillRect(4, 5, 3, 3);
    grass.fillRect(20, 18, 4, 3);

    grass.fillStyle(0x8abd74);
    grass.fillRect(13, 9, 3, 3);
    grass.fillRect(27, 4, 2, 2);

    grass.generateTexture("grass", 32, 32);
    grass.destroy();

    // Path texture
    const path = this.make.graphics({ x: 0, y: 0 });

    path.fillStyle(0xd7c49b);
    path.fillRect(0, 0, 32, 32);

    path.fillStyle(0xc7b38b);
    path.fillRect(5, 8, 5, 3);
    path.fillRect(22, 23, 4, 3);

    path.fillStyle(0xe5d5ae);
    path.fillRect(16, 3, 4, 3);

    path.generateTexture("path", 32, 32);
    path.destroy();

    // Tree texture
    const tree = this.make.graphics({ x: 0, y: 0 });

    tree.fillStyle(0x60452f);
    tree.fillRect(14, 23, 8, 15);

    tree.fillStyle(0x285c35);
    tree.fillRect(3, 9, 26, 19);

    tree.fillStyle(0x3d8748);
    tree.fillRect(7, 3, 19, 18);

    tree.fillStyle(0x5a9d57);
    tree.fillRect(10, 6, 7, 5);

    tree.generateTexture("tree", 32, 40);
    tree.destroy();

    // Four-direction player textures
    const directions = [
      { key: "player-down", skin: 0xf0bd91, shirt: 0x3678c8 },
      { key: "player-up", skin: 0xe7ad83, shirt: 0x3678c8 },
      { key: "player-left", skin: 0xf0bd91, shirt: 0x3678c8 },
      { key: "player-right", skin: 0xf0bd91, shirt: 0x3678c8 }
    ];

    directions.forEach((direction) => {
      const g = this.make.graphics({ x: 0, y: 0 });

      // Shadow
      g.fillStyle(0x35442f);
      g.fillRect(5, 27, 22, 4);

      // Legs
      g.fillStyle(0x343e58);
      g.fillRect(9, 22, 6, 8);
      g.fillRect(18, 22, 6, 8);

      // Shoes
      g.fillStyle(0x302a28);
      g.fillRect(7, 28, 8, 3);
      g.fillRect(17, 28, 8, 3);

      // Backpack
      g.fillStyle(0xa65337);
      g.fillRect(5, 13, 6, 12);

      // Body
      g.fillStyle(direction.shirt);
      g.fillRect(9, 13, 16, 13);

      // Head
      g.fillStyle(direction.skin);
      g.fillRect(11, 3, 13, 12);

      // Hair
      g.fillStyle(0x35241d);
      g.fillRect(10, 2, 15, 5);

      g.fillRect(10, 5, 3, 5);

      // Face details
      if (direction.key === "player-down") {
        g.fillStyle(0x292321);
        g.fillRect(14, 9, 2, 2);
        g.fillRect(20, 9, 2, 2);
      }

      if (direction.key === "player-left") {
        g.fillStyle(0x292321);
        g.fillRect(12, 9, 2, 2);
      }

      if (direction.key === "player-right") {
        g.fillStyle(0x292321);
        g.fillRect(21, 9, 2, 2);
      }

      g.generateTexture(direction.key, 32, 32);
      g.destroy();
    });

    // Building textures
    const buildingColors = [
      { key: "academic", wall: 0xc58c5c },
      { key: "library", wall: 0x7899c2 },
      { key: "canteen", wall: 0xd7a14e },
      { key: "lab", wall: 0x9778b5 }
    ];

    buildingColors.forEach((item) => {
      const g = this.make.graphics({ x: 0, y: 0 });

      // Building shadow
      g.fillStyle(0x35432f);
      g.fillRect(5, 14, 150, 94);

      // Main wall
      g.fillStyle(item.wall);
      g.fillRect(0, 5, 150, 90);

      // Roof
      g.fillStyle(0x62483a);
      g.fillRect(0, 0, 150, 12);

      // Windows
      g.fillStyle(0x8fd3df);
      g.fillRect(15, 24, 23, 24);
      g.fillRect(112, 24, 23, 24);

      g.fillStyle(0x4b5260);
      g.fillRect(25, 24, 3, 24);
      g.fillRect(122, 24, 3, 24);

      // Entrance
      g.fillStyle(0x573b2b);
      g.fillRect(62, 55, 27, 40);

      g.fillStyle(0xd6bd81);
      g.fillRect(84, 72, 3, 3);

      g.generateTexture(item.key, 160, 112);
      g.destroy();
    });
  }

  private createCampus() {
    // Entire campus grass
    this.add.tileSprite(
      0,
      0,
      this.worldWidth,
      this.worldHeight,
      "grass"
    )
      .setOrigin(0)
      .setDepth(0);

    // Main horizontal road
    this.add.tileSprite(
      0,
      450,
      this.worldWidth,
      100,
      "path"
    )
      .setOrigin(0)
      .setDepth(1);

    // Main vertical road
    this.add.tileSprite(
      750,
      0,
      100,
      this.worldHeight,
      "path"
    )
      .setOrigin(0)
      .setDepth(1);

    // Small decorative pavement
    this.add.tileSprite(
      0,
      780,
      this.worldWidth,
      50,
      "path"
    )
      .setOrigin(0)
      .setDepth(1);
  }

  private createBuildings() {
    const locations = [
      {
        name: "ACADEMIC BLOCK",
        x: 300,
        y: 250,
        entranceX: 300,
        entranceY: 325,
        texture: "academic"
      },
      {
        name: "CENTRAL LIBRARY",
        x: 1250,
        y: 250,
        entranceX: 1250,
        entranceY: 325,
        texture: "library"
      },
      {
        name: "CANTEEN",
        x: 300,
        y: 700,
        entranceX: 300,
        entranceY: 775,
        texture: "canteen"
      },
      {
        name: "COMPUTER LAB",
        x: 1250,
        y: 700,
        entranceX: 1250,
        entranceY: 775,
        texture: "lab"
      }
    ];

    locations.forEach((building) => {
        const image = this.obstacles.create(
            building.x,
            building.y,
            building.texture
          ) as Phaser.Physics.Arcade.Image;

      image.refreshBody();

      image.setDepth(3);

      this.add.text(
        building.x,
        building.y + 67,
        building.name,
        {
          fontSize: "12px",
          fontFamily: "monospace",
          color: "#ffffff",
          backgroundColor: "#253c2a",
          padding: { x: 6, y: 5 }
        }
      )
        .setOrigin(0.5)
        .setDepth(4);

      this.buildings.push({
        name: building.name,
        x: building.x,
        y: building.y,
        entranceX: building.entranceX,
        entranceY: building.entranceY
      });
    });
  }

  private createTrees() {

    const positions = [
      [100, 130],
      [200, 110],
      [450, 140],
      [580, 150],
      [950, 130],
      [1100, 130],
      [1450, 120],
      [100, 600],
      [200, 900],
      [500, 900],
      [950, 900],
      [1100, 900],
      [1450, 900],
      [500, 620],
      [950, 620]
    ];

    positions.forEach(([x, y]) => {
      const tree = this.obstacles.create(
        x,
        y,
        "tree"
      ) as Phaser.Physics.Arcade.Image;

      tree.setDepth(5);
      tree.refreshBody();
    });
  }

  private createPlayer() {
    this.player = this.physics.add.sprite(
        this.spawnX,
        this.spawnY,
        "player-down"
      );

    this.player.setDepth(10);

    this.player.setCollideWorldBounds(true);

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setSize(18, 19);
    body.setOffset(7, 11);

    this.player.setMaxVelocity(170);

    this.cursors = this.input.keyboard!.createCursorKeys();

    this.keys = this.input.keyboard!.addKeys(
      "W,A,S,D,E"
    );
  }

  private createInterface() {
    const camera = this.cameras.main;

    this.add.rectangle(
      480,
      24,
      960,
      48,
      0x1c3425,
      0.95
    )
      .setScrollFactor(0)
      .setDepth(100);

    this.add.text(
      18,
      13,
      "IIT BACHUPALLY RPG",
      {
        fontSize: "18px",
        fontFamily: "monospace",
        color: "#ffffff"
      }
    )
      .setScrollFactor(0)
      .setDepth(101);

    this.prompt = this.add.text(
      camera.width / 2,
      camera.height - 35,
      "EXPLORE THE CAMPUS",
      {
        fontSize: "13px",
        fontFamily: "monospace",
        color: "#ffffff",
        backgroundColor: "#203629",
        padding: { x: 12, y: 8 }
      }
    )
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(101);

    this.announcement = this.add.text(
      camera.width / 2,
      75,
      "",
      {
        fontSize: "14px",
        fontFamily: "monospace",
        color: "#ffffff",
        backgroundColor: "#203629",
        padding: { x: 12, y: 8 }
      }
    )
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(101);
  }

  update() {
    const speed = 165;

    let dx = 0;
    let dy = 0;

    if (this.keys.A.isDown || this.cursors.left.isDown) dx--;
    if (this.keys.D.isDown || this.cursors.right.isDown) dx++;
    if (this.keys.W.isDown || this.cursors.up.isDown) dy--;
    if (this.keys.S.isDown || this.cursors.down.isDown) dy++;

    const length = Math.hypot(dx, dy) || 1;

    this.player.setVelocity(
      dx / length * speed,
      dy / length * speed
    );

    // Change player facing direction.
    if (dx < 0) {
      this.player.setTexture("player-left");
    } else if (dx > 0) {
      this.player.setTexture("player-right");
    } else if (dy < 0) {
      this.player.setTexture("player-up");
    } else if (dy > 0) {
      this.player.setTexture("player-down");
    }

    // Check nearby building entrance.
    let nearest: CampusBuilding | null = null;
    let minDistance = 75;

    for (const building of this.buildings) {
      const distance = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        building.entranceX,
        building.entranceY
      );

      if (distance < minDistance) {
        nearest = building;
        minDistance = distance;
      }
    }

    this.prompt.setText(
      nearest
        ? `PRESS E TO ENTER ${nearest.name}`
        : "WASD / ARROWS TO MOVE"
    );

    if (
        nearest &&
        Phaser.Input.Keyboard.JustDown(this.keys.E)
      ) {
        this.scene.start("InteriorScene", {
            buildingName: nearest.name,
            returnX: nearest.entranceX,
            returnY: nearest.entranceY + 45
          });
        }
      }
    }
