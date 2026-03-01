import * as THREE from 'three';

/**
 * Game – owns the Three.js renderer, scene, camera, and main loop.
 * Other systems (World, PlayerController, etc.) are passed in and updated
 * each frame via their own .update(delta) methods.
 */
export class Game {
  constructor(canvas) {
    this.canvas = canvas;

    // ── Renderer ──────────────────────────────────────────────────────────────
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;

    // ── Scene ─────────────────────────────────────────────────────────────────
    this.scene = new THREE.Scene();

    // ── Camera ────────────────────────────────────────────────────────────────
    // The camera is a child of the player Object3D managed by PlayerController.
    // We create it here so it can be passed to PlayerController.
    this.camera = new THREE.PerspectiveCamera(
      75,                                          // fov
      window.innerWidth / window.innerHeight,      // aspect
      0.05,                                        // near (small for tight interiors)
      600,                                         // far
    );

    // ── Systems registered for update ─────────────────────────────────────────
    this._systems = [];

    // ── Clock ─────────────────────────────────────────────────────────────────
    this.clock = new THREE.Clock();

    // ── Resize ────────────────────────────────────────────────────────────────
    window.addEventListener('resize', this._onResize.bind(this));
  }

  /**
   * Register an object with an .update(delta, elapsed) method to be called
   * each frame, in registration order.
   */
  addSystem(system) {
    this._systems.push(system);
  }

  /**
   * Start the render loop.
   */
  start() {
    this.renderer.setAnimationLoop(this._tick.bind(this));
  }

  _tick() {
    const delta = this.clock.getDelta();       // seconds since last frame, capped
    const elapsed = this.clock.getElapsedTime();

    // Safety cap: if tab was in background, delta spikes. Ignore huge deltas.
    const safeDelta = Math.min(delta, 0.1);

    for (const system of this._systems) {
      system.update(safeDelta, elapsed);
    }

    this.renderer.render(this.scene, this.camera);
  }

  _onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }
}
