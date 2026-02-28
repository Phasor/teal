import { Game } from './Game.js';
import { World } from './world/World.js';
import { PlayerController } from './player/PlayerController.js';
import { DayNightCycle } from './systems/DayNightCycle.js';

// ── Bootstrap ────────────────────────────────────────────────────────────────

const canvas = document.getElementById('game-canvas');
const game   = new Game(canvas);

// ── World (atmosphere + city geometry) ───────────────────────────────────────

const world = new World(game);

// ── Player ───────────────────────────────────────────────────────────────────

const player = new PlayerController(
  game.scene,
  game.camera,
  world.collisionMeshes,
);

// ── Day / Night ───────────────────────────────────────────────────────────────

const dayNight = new DayNightCycle(world.atmosphere, {
  startTime: 0.35,       // start at ~8 AM
  realSecondsPerDay: 120, // 1 full day = 2 real minutes (fast for testing; raise to 1440 for realism)
});

// ── Register systems with the game loop ──────────────────────────────────────
// Systems are updated in this order every frame:

game.addSystem(player);   // player.update(delta, elapsed)
game.addSystem(dayNight); // dayNight.update(delta, elapsed)

// ── Start ────────────────────────────────────────────────────────────────────

game.start();
