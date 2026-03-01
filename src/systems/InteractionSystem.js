import { FoodSpawner } from '../world/FoodSpawner.js';

/**
 * InteractionSystem – handles proximity-based food pickup and eating from inventory.
 *
 * Controls:
 *   E        – pick up the nearest food item (within 2.5 m)
 *   1 / 2 / 3 / 4 – eat the item in that inventory slot
 */

const PICKUP_RANGE = 2.5; // metres (XZ distance)
const ITEM_NAMES   = { mango: 'Mango', coconut: 'Coconut', bread: 'Bread' };
const PROMPT_EL    = 'hud-interact';

export class InteractionSystem {
  /**
   * @param {import('three').Object3D}                              playerBody
   * @param {import('../world/FoodSpawner.js').FoodSpawner}         foodSpawner
   * @param {import('./Inventory.js').Inventory}                    inventory
   * @param {import('./PlayerStats.js').PlayerStats}                stats
   */
  constructor(playerBody, foodSpawner, inventory, stats) {
    this._playerBody  = playerBody;
    this._food        = foodSpawner;
    this._inventory   = inventory;
    this._stats       = stats;
    this._nearest     = null;
    this._promptEl    = document.getElementById(PROMPT_EL);

    document.addEventListener('keydown', (e) => this._onKey(e));
  }

  // ── Per-frame update ───────────────────────────────────────────────────────

  /** @param {number} _delta */
  update(_delta) {
    const pos = this._playerBody.position;
    let   best     = null;
    let   bestDist = PICKUP_RANGE;

    for (const item of this._food.items) {
      if (item.collected) continue;
      const dx   = item.mesh.position.x - pos.x;
      const dz   = item.mesh.position.z - pos.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < bestDist) {
        bestDist = dist;
        best     = item;
      }
    }

    this._nearest = best;
    this._promptEl.textContent = best
      ? `[ E ]  Pick up ${ITEM_NAMES[best.type] ?? best.type}`
      : '';
  }

  // ── Input ──────────────────────────────────────────────────────────────────

  _onKey(e) {
    switch (e.code) {
      case 'KeyE':
        this._tryPickup();
        break;
      case 'Digit1': this._tryEat(0); break;
      case 'Digit2': this._tryEat(1); break;
      case 'Digit3': this._tryEat(2); break;
      case 'Digit4': this._tryEat(3); break;
    }
  }

  _tryPickup() {
    if (!this._nearest) return;
    if (this._inventory.isFull) return;
    this._inventory.add(this._nearest.type);
    this._nearest.collected       = true;
    this._nearest.mesh.visible    = false;
    this._nearest                 = null;
    this._promptEl.textContent    = '';
  }

  _tryEat(slotIndex) {
    const item = this._inventory.take(slotIndex);
    if (!item) return;
    this._stats.restoreHunger(FoodSpawner.hungerRestore(item.type));
  }
}
