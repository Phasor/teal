import * as THREE from 'three';

/**
 * Atmosphere – manages the sky color, fog, sun (DirectionalLight), and ambient light.
 * DayNightCycle calls atmosphere.setDayTime(t) each frame to update colors.
 *
 * t = 0.0  → midnight
 * t = 0.25 → dawn
 * t = 0.5  → noon
 * t = 0.75 → dusk
 * t = 1.0  → midnight (wraps)
 */
export class Atmosphere {
  constructor(scene, renderer) {
    this.scene = scene;
    this.renderer = renderer;

    // ── Fog ───────────────────────────────────────────────────────────────────
    // FogExp2: exponential falloff. Gives that tropical haze feel.
    this.fog = new THREE.FogExp2(0x88b4cc, 0.018);
    scene.fog = this.fog;

    // ── Sun / directional light ────────────────────────────────────────────
    this.sun = new THREE.DirectionalLight(0xfff4e0, 1.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.near = 0.5;
    this.sun.shadow.camera.far = 200;
    this.sun.shadow.camera.left = -80;
    this.sun.shadow.camera.right = 80;
    this.sun.shadow.camera.top = 80;
    this.sun.shadow.camera.bottom = -80;
    this.sun.shadow.bias = -0.001;
    scene.add(this.sun);
    scene.add(this.sun.target); // target stays at origin

    // ── Ambient light ─────────────────────────────────────────────────────────
    this.ambient = new THREE.AmbientLight(0x4466aa, 0.6);
    scene.add(this.ambient);

    // Scratch color objects (avoid GC pressure each frame)
    this._skyColor = new THREE.Color();
    this._fogColor = new THREE.Color();
    this._sunColor = new THREE.Color();
    this._ambColor = new THREE.Color();

    // Apply initial noon state
    this.setDayTime(0.5);
  }

  /**
   * Called by DayNightCycle each frame.
   * @param {number} t – normalised day time [0, 1)
   */
  setDayTime(t) {
    // Elevation: +1 at noon (t=0.5), 0 at dawn/dusk (t=0.25/0.75), -1 at midnight.
    // Shift by -0.25 so that t=0.25 (6AM) is sunrise, t=0.5 (noon) is zenith.
    const elevation = Math.sin((t - 0.25) * Math.PI * 2); // +1 noon, -1 midnight
    const azimuth   = Math.cos((t - 0.25) * Math.PI * 2); // east→west sweep
    this.sun.position.set(azimuth * 80, elevation * 80, 30);

    // dayFactor: 0 at/below horizon, 1 at noon
    const dayFactor = Math.max(0, elevation);

    // ── Sun color: orange dawn → white noon → orange dusk ─────────────────
    const dawnDusk = 1 - dayFactor;                  // 0 at noon, 1 at horizon
    this._sunColor.setRGB(
      1.0,
      0.7 + 0.3 * dayFactor,
      0.4 + 0.6 * dayFactor,
    );
    this.sun.color.copy(this._sunColor);
    this.sun.intensity = dayFactor * 1.8 + 0.05;

    // ── Sky color ─────────────────────────────────────────────────────────────
    // Night: deep blue-purple. Dawn/dusk: warm orange-pink. Noon: tropical cyan-blue.
    const r = dayFactor * 0.44 + dawnDusk * 0.70 * dayFactor;
    const g = dayFactor * 0.68 + dawnDusk * 0.30 * dayFactor;
    const b = dayFactor * 0.80 + (1 - dayFactor) * 0.12;
    this._skyColor.setRGB(
      Math.min(1, r + 0.01),
      Math.min(1, g + 0.01),
      Math.min(1, b + 0.03),
    );
    this.renderer.setClearColor(this._skyColor, 1);

    // ── Fog matches sky roughly ────────────────────────────────────────────────
    this.fog.color.copy(this._skyColor);

    // ── Ambient: cool blue at night, warm at day ───────────────────────────────
    this._ambColor.setRGB(
      0.08 + dayFactor * 0.30,
      0.10 + dayFactor * 0.38,
      0.20 + dayFactor * 0.30,
    );
    this.ambient.color.copy(this._ambColor);
    this.ambient.intensity = 0.08 + dayFactor * 0.55;
  }
}
