/**
 * PlayerStats – owns all player survival numbers.
 *
 * Health:  0–100. Drains from fall damage and starvation. Regens slowly after a delay.
 * Stamina: 0–100. Drained by sprinting; recharged when not sprinting.
 *          PlayerController calls drainStamina / regenStamina each frame.
 * Hunger:  0–100. Drains passively over time (~11 min to zero). Health drains when zero.
 */
export class PlayerStats {
  constructor() {
    this.maxHealth  = 100;
    this.maxStamina = 100;
    this.maxHunger  = 100;

    this.health  = 100;
    this.stamina = 100;
    this.hunger  = 100;

    // Delay before health regen kicks in after taking damage (seconds)
    this._regenDelay = 0;

    // Hysteresis flag: need ≥ 20 stamina to START sprinting, < 5 to STOP.
    // Prevents flickering at the boundary.
    this._canSprint = true;
  }

  // ── Health ─────────────────────────────────────────────────────────────────

  /** Apply damage and reset the regen timer. */
  takeDamage(amount) {
    this.health      = Math.max(0, this.health - amount);
    this._regenDelay = 5; // wait 5 s before health starts recovering
  }

  /** Restore health (food, rest, etc). */
  heal(amount) {
    this.health = Math.min(this.maxHealth, this.health + amount);
  }

  get isDead() { return this.health <= 0; }

  // ── Hunger ─────────────────────────────────────────────────────────────────

  /** Restore hunger (called by InteractionSystem when eating). */
  restoreHunger(amount) {
    this.hunger = Math.min(this.maxHunger, this.hunger + amount);
  }

  // ── Stamina (called by PlayerController) ──────────────────────────────────

  /** True when the player has enough stamina to sprint. */
  get canSprint() { return this._canSprint; }

  /** Call each frame while the player is actively sprinting + moving. */
  drainStamina(delta) {
    this.stamina = Math.max(0, this.stamina - 25 * delta);
  }

  /** Call each frame while the player is NOT sprinting. */
  regenStamina(delta) {
    this.stamina = Math.min(this.maxStamina, this.stamina + 12 * delta);
  }

  // ── Per-frame update ───────────────────────────────────────────────────────

  /** @param {number} delta */
  update(delta) {
    // Health regen: 3 HP / min = 0.05 HP/s, starts after _regenDelay
    if (this._regenDelay > 0) {
      this._regenDelay -= delta;
    } else if (this.health > 0 && this.health < this.maxHealth) {
      this.health = Math.min(this.maxHealth, this.health + 0.05 * delta);
    }

    // Hunger: drains 0.15 / s → 100 → 0 in ~11 real minutes
    this.hunger = Math.max(0, this.hunger - 0.15 * delta);

    // Starvation: drain 2 HP/s when hunger reaches zero
    if (this.hunger === 0) {
      this.takeDamage(2 * delta);
    }

    // Stamina hysteresis
    if (this.stamina < 5)   this._canSprint = false;
    if (this.stamina >= 20) this._canSprint = true;
  }
}
