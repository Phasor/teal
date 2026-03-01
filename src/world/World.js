import { Atmosphere } from './Atmosphere.js';
import { CityBlock } from './CityBlock.js';
import { Beach } from './Beach.js';

/**
 * World – assembles Atmosphere, CityBlock, and Beach, and exposes the combined
 * collision mesh list for PlayerController.
 */
export class World {
  /**
   * @param {import('../Game.js').Game} game
   */
  constructor(game) {
    this.atmosphere = new Atmosphere(game.scene, game.renderer);
    this.cityBlock  = new CityBlock(game.scene);
    this.beach      = new Beach(game.scene);

    /** @type {THREE.Mesh[]} – passed to PlayerController for raycasting */
    this.collisionMeshes = [
      ...this.cityBlock.collisionMeshes,
      ...this.beach.collisionMeshes,
    ];
  }

  // World is static for now; no per-frame update needed.
  // DayNightCycle calls atmosphere.setDayTime() directly.
}
