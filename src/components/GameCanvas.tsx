
"use client";

import { useEffect, useRef } from "react";

export default function GameCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let game: any;
    let cancelled = false;

    async function initialize() {
      const module = await import("phaser");

      if (cancelled || !containerRef.current) return;

      const Phaser = module.default;

      class CampusScene extends Phaser.Scene {
        player: any;
        keys: any;
        buildings: any[] = [];
        prompt: any;
        announcement: any;

        constructor() {
          super("CampusScene");
        }

        create() {
          // Campus ground
          this.add.rectangle(480, 350, 1200, 800, 0x79ad70);

          // Main pathways
          this.add.rectangle(480, 300, 130, 600, 0xd9c99d);
          this.add.rectangle(480, 300, 960, 100, 0xd9c99d);

          // Campus decorations
          for (let i = 0; i < 30; i++) {
            const x = 30 + Math.random() * 900;
            const y = 30 + Math.random() * 540;

            if (x > 380 && x < 580) continue;

            this.add.circle(x, y, 14, 0x315d38);
            this.add.circle(x - 4, y - 5, 10, 0x4e914c);
          }

          // Campus buildings
          const locations = [
            {
              name: "ACADEMIC BLOCK",
              x: 170,
              y: 150,
              color: 0xc58c5c
            },
            {
              name: "CENTRAL LIBRARY",
              x: 790,
              y: 150,
              color: 0x7899c2
            },
            {
              name: "CANTEEN",
              x: 170,
              y: 450,
              color: 0xd7a14e
            },
            {
              name: "COMPUTER LAB",
              x: 790,
              y: 450,
              color: 0x9778b5
            }
          ];

          locations.forEach((building) => {
            const graphic = this.add.rectangle(
              building.x,
              building.y,
              170,
              100,
              building.color
            );

            graphic.setStrokeStyle(5, 0x493b32);

            this.add.rectangle(
              building.x,
              building.y - 10,
              38,
              35,
              0x8fd0df
            );

            this.add.rectangle(
              building.x,
              building.y + 34,
              25,
              32,
              0x68452f
            );

            this.add.text(
              building.x,
              building.y + 60,
              building.name,
              {
                fontSize: "12px",
                color: "#ffffff",
                fontStyle: "bold",
                backgroundColor: "#253c2a",
                padding: { x: 5, y: 4 }
              }
            ).setOrigin(0.5);

            this.buildings.push(building);
          });

          // Player character
          this.player = this.add.container(480, 300);

          const shadow = this.add.ellipse(
            0, 16, 28, 10, 0x000000, 0.2
          );

          const backpack = this.add.rectangle(
            -15, 3, 9, 20, 0xa64d32
          );

          const body = this.add.rectangle(
            0, 5, 24, 28, 0x347bc7
          );

          const head = this.add.circle(
            0, -15, 11, 0xf1bd94
          );

          const hair = this.add.rectangle(
            0, -25, 18, 6, 0x39251c
          );

          this.player.add([
            shadow,
            backpack,
            body,
            head,
            hair
          ]);

          // Keyboard controls
          this.keys = this.input.keyboard!.addKeys(
            "W,A,S,D,E,UP,DOWN,LEFT,RIGHT"
          );

          // Game HUD
          this.add.rectangle(
            480, 25, 960, 50, 0x1e3828, 0.95
          );

          this.add.text(
            20, 13,
            "IIT BACHUPALLY RPG",
            {
              fontSize: "19px",
              color: "#ffffff",
              fontStyle: "bold"
            }
          );

          this.add.text(
            940, 16,
            "CAMPUS EXPLORATION",
            {
              fontSize: "12px",
              color: "#cce7d0"
            }
          ).setOrigin(1, 0);

          this.prompt = this.add.text(
            480, 560,
            "WASD / ARROWS TO MOVE",
            {
              fontSize: "15px",
              color: "#ffffff",
              backgroundColor: "#203629",
              padding: { x: 12, y: 8 }
            }
          ).setOrigin(0.5);

          this.announcement = this.add.text(
            480, 85,
            "Welcome to Bachupally! Explore your campus.",
            {
              fontSize: "15px",
              color: "#ffffff",
              backgroundColor: "#203629",
              padding: { x: 10, y: 7 }
            }
          ).setOrigin(0.5);

          this.time.delayedCall(3500, () => {
            this.announcement.setText("");
          });
        }

        update(_: number, delta: number) {
          const speed = 190;

          let dx = 0;
          let dy = 0;

          if (this.keys.A.isDown || this.keys.LEFT.isDown) dx--;
          if (this.keys.D.isDown || this.keys.RIGHT.isDown) dx++;
          if (this.keys.W.isDown || this.keys.UP.isDown) dy--;
          if (this.keys.S.isDown || this.keys.DOWN.isDown) dy++;

          const distance = Math.hypot(dx, dy) || 1;

          this.player.x += dx / distance * speed * delta / 1000;
          this.player.y += dy / distance * speed * delta / 1000;

          // Keep player inside the campus.
          this.player.x = Phaser.Math.Clamp(
            this.player.x, 25, 935
          );

          this.player.y = Phaser.Math.Clamp(
            this.player.y, 65, 550
          );

          // Find nearest building.
          let nearest: any = null;
          let minDistance = 100;

          for (const building of this.buildings) {
            const distance = Phaser.Math.Distance.Between(
              this.player.x,
              this.player.y,
              building.x,
              building.y
            );

            if (distance < minDistance) {
              minDistance = distance;
              nearest = building;
            }
          }

          this.prompt.setText(
            nearest
              ? `PRESS E TO EXPLORE ${nearest.name}`
              : "EXPLORE THE CAMPUS | WASD / ARROWS"
          );

          if (
            nearest &&
            Phaser.Input.Keyboard.JustDown(this.keys.E)
          ) {
            this.announcement.setText(
              `You discovered ${nearest.name}!`
            );

            this.time.delayedCall(2500, () => {
              this.announcement.setText("");
            });
          }
        }
      }

      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: containerRef.current,
        width: 960,
        height: 600,
        backgroundColor: "#79ad70",
        scale: {
          mode: Phaser.Scale.FIT,
          autoCenter: Phaser.Scale.CENTER_BOTH
        },
        scene: CampusScene
      });
    }

    initialize();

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
        background: "#79ad70",
        borderRadius: "12px"
      }}
    />
  );
}

