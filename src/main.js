import { Game } from './Game.js';
import { World } from './world/World.js';
import { PlayerController } from './player/PlayerController.js';
import { DayNightCycle } from './systems/DayNightCycle.js';
import { NPCManager } from './npcs/NPCManager.js';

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
  startTime: 0.35,         // start at ~8 AM
  realSecondsPerDay: 3600, // 1 full day = 60 real minutes (30 min day, 30 min night)
});

// ── NPCs ──────────────────────────────────────────────────────────────────────

const npcs = new NPCManager(game.scene);
// PlayerController holds a reference to world.collisionMeshes, so pushing here
// means NPC hit-boxes are picked up automatically on the next raycast.
npcs.collisionMeshes.forEach(m => world.collisionMeshes.push(m));

// ── Register systems with the game loop ──────────────────────────────────────
// Systems are updated in this order every frame:

game.addSystem(player);   // player.update(delta, elapsed)
game.addSystem(dayNight); // dayNight.update(delta, elapsed)
game.addSystem(npcs);     // npcs.update(delta, elapsed)

// ── Start ────────────────────────────────────────────────────────────────────

game.start();
