/**
 * DayNightCycle – advances in-game time and drives Atmosphere updates.
 *
 * t = 0.0  → midnight
 * t = 0.25 → 6 AM (dawn)
 * t = 0.5  → noon
 * t = 0.75 → 6 PM (dusk)
 * t = 1.0  → midnight (wraps to 0)
 *
 * Real-time mapping (default):
 *   1 real second = REAL_TO_GAME_MINUTES in-game minutes
 *   Default: 1 real second = 1 game minute  →  1 full day = 24 real minutes
 *   For testing, set timeScale higher (e.g. 10) to see day/night rapidly.
 */
export class DayNightCycle {
  /**
   * @param {import('../world/Atmosphere.js').Atmosphere} atmosphere
   * @param {object} options
   * @param {number} [options.startTime=0.35]         – Starting t (0.35 ≈ 8 AM)
   * @param {number} [options.realSecondsPerDay=120]  – How many real seconds = 1 full game day
   */
  constructor(atmosphere, { startTime = 0.35, realSecondsPerDay = 120 } = {}) {
    this.atmosphere = atmosphere;
    this._t = startTime;
    this._rate = 1 / realSecondsPerDay; // fraction of day per real second
  }

  /** Current normalised day time [0, 1). */
  get dayTime() { return this._t; }

  /** Approximate in-game hour [0, 24). Useful for other systems. */
  get hour() { return this._t * 24; }

  /** True if it's considered night (roughly 8 PM – 5 AM). */
  get isNight() {
    const h = this.hour;
    return h >= 20 || h < 5;
  }

  update(delta) {
    this._t = (this._t + delta * this._rate) % 1;
    this.atmosphere.setDayTime(this._t);
  }
}
