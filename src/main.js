import { Game } from './Game.js';
import { World } from './world/World.js';
import { PlayerController } from './player/PlayerController.js';
import { DayNightCycle } from './systems/DayNightCycle.js';
import { NPCManager } from './npcs/NPCManager.js';
import { PlayerStats } from './systems/PlayerStats.js';
import { Inventory } from './systems/Inventory.js';
import { InteractionSystem } from './systems/InteractionSystem.js';
import { FoodSpawner } from './world/FoodSpawner.js';
import { HUD } from './hud/HUD.js';

// ── Bootstrap ────────────────────────────────────────────────────────────────

const canvas = document.getElementById('game-canvas');
const game   = new Game(canvas);

// ── World (atmosphere + city geometry) ───────────────────────────────────────

const world = new World(game);

// ── Player stats (health, stamina, hunger) ───────────────────────────────────

const stats = new PlayerStats();

// ── Player ───────────────────────────────────────────────────────────────────

const player = new PlayerController(
  game.scene,
  game.camera,
  world.collisionMeshes,
  stats,
);

// ── Inventory + food items ────────────────────────────────────────────────────

const inventory = new Inventory();
const food      = new FoodSpawner(game.scene);

// ── Interaction (pickup + eat) ────────────────────────────────────────────────

const interaction = new InteractionSystem(
  player.playerBody,
  food,
  inventory,
  stats,
);

// ── HUD ───────────────────────────────────────────────────────────────────────

const hud = new HUD(stats, inventory);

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

game.addSystem(stats);        // stats.update(delta) – health regen, stamina hysteresis, hunger drain
game.addSystem(player);       // player.update(delta) – movement, fall damage, stamina drain
game.addSystem(dayNight);     // dayNight.update(delta)
game.addSystem(npcs);         // npcs.update(delta)
game.addSystem(interaction);  // interaction.update(delta) – proximity check for food
game.addSystem(hud);          // hud.update(delta) – DOM bars, inventory slots, death screen

// ── Start ────────────────────────────────────────────────────────────────────

game.start();
