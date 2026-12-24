
"use client";

import { useEffect, useRef } from "react";

export default function GameCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let game: any;
    let cancelled = false;

    async function startGame() {
      const PhaserModule = await import("phaser");

      if (cancelled || !containerRef.current) return;

      const Phaser = PhaserModule.default;

      class CampusScene extends Phaser.Scene {
        player: any;
        keys: any;
        buildings: any[] = [];
        message: any;
        prompt: any;

        constructor() {
          super("CampusScene");
        }

        create() {
          const width = 960;
          const height = 600;

          this.add.rectangle(
            width / 2, height / 2,
            width, height, 0x83b879
          );

          this.add.rectangle(
            width / 2, height / 2,
            180, height, 0xd9c99d
          );

          this.add.rectangle(
            width / 2, height / 2,
            width, 100, 0xd9c99d
          );

          for (let i = 0; i < 12; i++) {
            const x = 35 + (i % 6) * 175;
            const y = 40 + Math.floor(i / 6) * 510;

            this.add.circle(x, y, 17, 0x326b40);
            this.add.circle(x, y - 5, 12, 0x4c934c);
          }

          const locations = [
            { name: "ACADEMIC BLOCK", x: 150, y: 160, color: 0xd69b64 },
            { name: "LIBRARY", x: 780, y: 160, color: 0x829fc4 },
            { name: "CANTEEN", x: 150, y: 450, color: 0xe4ae55 },
            { name: "COMPUTER LAB", x: 780, y: 450, color: 0x9b82bd }
          ];

          locations.forEach((b) => {
            this.add.rectangle(
              b.x, b.y, 190, 110, b.color
            ).setStrokeStyle(5, 0x594b3d);

            this.add.rectangle(
              b.x, b.y - 10, 35, 35, 0x8bd0df
            );

            this.add.text(
              b.x, b.y + 53, b.name,
              {
                fontSize: "13px",
                color: "#ffffff",
                fontStyle: "bold",
                backgroundColor: "#333333",
                padding: { x: 5, y: 4 }
              }
            ).setOrigin(0.5);

            this.buildings.push(b);
          });

          this.player = this.add.container(480, 300);

          const body = this.add.rectangle(0, 5, 25, 30, 0x3278ce);
          const head = this.add.circle(0, -15, 11, 0xf0bd91);
          const hair = this.add.rectangle(0, -25, 17, 6, 0x35251c);
          const bag = this.add.rectangle(-15, 5, 8, 19, 0xb35d37);

          this.player.add([bag, body, head, hair]);

          this.keys = this.input.keyboard!.addKeys(
            "W,A,S,D,E,UP,DOWN,LEFT,RIGHT"
          );

          this.add.text(
            20, 20,
            "IIT BACHUPALLY RPG | CAMPUS EXPLORATION",
            {
              fontSize: "17px",
              color: "#ffffff",
              backgroundColor: "#244c32",
              padding: 10
            }
          );

          this.prompt = this.add.text(
            480, 550, "",
            {
              fontSize: "16px",
              color: "#ffffff",
              backgroundColor: "#222222",
              padding: 10
            }
          ).setOrigin(0.5);

          this.message = this.add.text(
            480, 70,
            "Welcome to IIT Bachupally RPG!",
            {
              fontSize: "16px",
              color: "#ffffff",
              backgroundColor: "#244c32",
              padding: 10
            }
          ).setOrigin(0.5);
        }

        update(_: number, delta: number) {
          const speed = 190;
          let dx = 0;
          let dy = 0;

          if (this.keys.A.isDown || this.keys.LEFT.isDown) dx--;
          if (this.keys.D.isDown || this.keys.RIGHT.isDown) dx++;
          if (this.keys.W.isDown || this.keys.UP.isDown) dy--;
          if (this.keys.S.isDown || this.keys.DOWN.isDown) dy++;

          const length = Math.hypot(dx, dy) || 1;

          this.player.x += dx / length * speed * delta / 1000;
          this.player.y += dy / length * speed * delta / 1000;

          this.player.x = Phaser.Math.Clamp(this.player.x, 20, 940);
          this.player.y = Phaser.Math.Clamp(this.player.y, 110, 570);

          let nearest: any = null;
          let nearestDistance = 100;

          for (const b of this.buildings) {
            const distance = Phaser.Math.Distance.Between(
              this.player.x, this.player.y, b.x, b.y
            );

            if (distance < nearestDistance) {
              nearest = b;
              nearestDistance = distance;
            }
          }

          this.prompt.setText(
            nearest
              ? `Press E to explore ${nearest.name}`
              : "Move using WASD or arrow keys"
          );

          if (nearest && Phaser.Input.Keyboard.JustDown(this.keys.E)) {
            this.message.setText(`You discovered: ${nearest.name}!`);
          }
        }
      }

      game = new Phaser.Game({
        type: Phaser.AUTO,
        width: 960,
        height: 600,
        parent: containerRef.current,
        backgroundColor: "#83b879",
        scale: {
          mode: Phaser.Scale.FIT,
          autoCenter: Phaser.Scale.CENTER_BOTH
        },
        scene: CampusScene
      });
    }

    startGame();

    return () => {
      cancelled = true;
      game?.destroy(true);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        aspectRatio: "16 / 10",
        overflow: "hidden",
        background: "#83b879",
        borderRadius: "12px"
      }}
    />
  );
}
