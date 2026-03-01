/**
 * HUD – updates DOM-based overlay elements from PlayerStats and Inventory each frame.
 *
 * Elements managed:
 *   #hud-health-fill   – width% + colour for health bar
 *   #hud-stamina-fill  – width% for stamina bar
 *   #hud-hunger-fill   – width% + colour for hunger bar
 *   #hud-inv-0..3      – inventory slot labels
 *   #death-screen      – shown when health reaches 0
 */

const LABELS = { mango: 'MG', coconut: 'CO', bread: 'BR' };

export class HUD {
  /**
   * @param {import('../systems/PlayerStats.js').PlayerStats} stats
   * @param {import('../systems/Inventory.js').Inventory}     inventory
   */
  constructor(stats, inventory) {
    this._stats       = stats;
    this._inv         = inventory;
    this._healthFill  = document.getElementById('hud-health-fill');
    this._staminaFill = document.getElementById('hud-stamina-fill');
    this._hungerFill  = document.getElementById('hud-hunger-fill');
    this._invSlots    = [0, 1, 2, 3].map(i => document.getElementById(`hud-inv-${i}`));
    this._deathScreen = document.getElementById('death-screen');
    this._dead        = false;
  }

  /** @param {number} _delta */
  update(_delta) {
    const s  = this._stats;
    const hp = s.health  / s.maxHealth;
    const st = s.stamina / s.maxStamina;
    const hu = s.hunger  / s.maxHunger;

    // Health bar – colour shifts green → amber → red
    this._healthFill.style.width = `${hp * 100}%`;
    this._healthFill.style.backgroundColor =
      hp > 0.6 ? '#3dba6e'
    : hp > 0.3 ? '#e0a020'
    :             '#d94040';

    // Stamina bar
    this._staminaFill.style.width = `${st * 100}%`;

    // Hunger bar – colour shifts orange → red when low
    this._hungerFill.style.width = `${hu * 100}%`;
    this._hungerFill.style.backgroundColor = hu > 0.4 ? '#e09020' : '#d94040';

    // Inventory slots
    this._invSlots.forEach((el, i) => {
      const slot = this._inv.slots[i];
      el.textContent = slot ? (LABELS[slot.type] ?? '?') : '';
      el.classList.toggle('filled', !!slot);
    });

    // Death – show overlay once, release pointer lock
    if (s.isDead && !this._dead) {
      this._dead = true;
      this._deathScreen.classList.remove('hidden');
      document.exitPointerLock();
    }
  }
}
