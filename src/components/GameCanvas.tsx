
"use client";

import { useEffect, useRef } from "react";

export default function GameCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let game: any;
    let cancelled = false;

    async function initialize() {
      const [PhaserModule, CampusModule, InteriorModule] =
        await Promise.all([
          import("phaser"),
          import("../game/scenes/CampusScene"),
          import("../game/scenes/InteriorScene")
        ]);

      if (cancelled || !containerRef.current) return;

      const Phaser = PhaserModule.default;
      const CampusScene = CampusModule.default;
      const InteriorScene = InteriorModule.default;

      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: containerRef.current,
        width: 960,
        height: 600,
        backgroundColor: "#78ad68",

        pixelArt: true,
        antialias: false,
        roundPixels: true,

        physics: {
          default: "arcade",
          arcade: {
            debug: false
          }
        },

        scale: {
          mode: Phaser.Scale.FIT,
          autoCenter: Phaser.Scale.CENTER_BOTH
        },

        scene: [CampusScene, InteriorScene]
      });
    }

    initialize();

    return () => {
      cancelled = true;
      game?.destroy(true);
    };
  }, []);

  return <div ref={containerRef} className="game-container" />;
}

