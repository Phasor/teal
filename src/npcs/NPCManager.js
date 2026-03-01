import { NPC } from './NPC.js';

// ── Spawn definitions ─────────────────────────────────────────────────────────

/** Lone pedestrians: [x, z] in world space */
const LONE_SPAWNS = [
  [ -2,  14],
  [  6,  -8],
  [-12,   3],
  [  8,  26],
  [-20,  -5],
  [ 15, -22],
  [  3, -36],
  [ 22,   8],
];

/**
 * Pedestrian groups.
 * Members spawn evenly spaced in a 1.5 m ring around the centre.
 * { cx, cz, count }
 */
const GROUP_SPAWNS = [
  { cx:  -5, cz: -16, count: 3 },
  { cx:  18, cz:  30, count: 4 },
  { cx: -25, cz:  18, count: 2 },
];

/**
 * NPCManager – spawns and ticks all pedestrian NPCs.
 *
 * Usage:
 *   const npcs = new NPCManager(game.scene);
 *   game.addSystem(npcs);
 */
export class NPCManager {
  /** @param {THREE.Scene} scene */
  constructor(scene) {
    /** @type {NPC[]} */
    this._npcs = [];

    // Lone pedestrians
    LONE_SPAWNS.forEach(([x, z], i) => {
      this._npcs.push(new NPC(scene, x, z, i));
    });

    // Groups – members spawn in a wider ring and use a small wander radius
    // so they stay visually clustered together
    GROUP_SPAWNS.forEach(({ cx, cz, count }, gi) => {
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const r     = 2.5; // wider ring so individuals are clearly distinct
        this._npcs.push(new NPC(
          scene,
          cx + Math.cos(angle) * r,
          cz + Math.sin(angle) * r,
          gi * 10 + i + 50,
          4, // wanderRadius: stay within 4 m of spawn so the group holds together
        ));
      }
    });
  }

  /** All NPC collision hit-boxes – push into world.collisionMeshes after construction. */
  get collisionMeshes() {
    return this._npcs.map(n => n.collisionMesh);
  }

  /** @param {number} delta */
  update(delta) {
    for (const npc of this._npcs) npc.update(delta);
  }
}
