import * as THREE from 'three';

// ── Appearance palettes ───────────────────────────────────────────────────────

const SKIN_TONES = [
  0xc68642, // medium brown
  0xf1c27d, // light
  0x8d5524, // darker brown
  0xe0ac69, // tan
  0xd4956a, // warm mid
];

const SHIRT_COLORS = [
  0x2244aa, // blue
  0xaa3322, // red
  0x228844, // green
  0xbbaa44, // khaki
  0x888888, // grey
  0x994422, // orange-brown
  0x226688, // teal
];

const PANTS_COLORS = [
  0x333333, // near-black
  0x444455, // dark blue-grey
  0x222222, // black
  0x333322, // dark olive
  0x445566, // slate
  0x554433, // dark tan
];

const WALK_SPEED  = 1.2;  // m/s  (pedestrian pace)
const IDLE_MIN    = 2.0;  // s
const IDLE_MAX    = 6.0;  // s
const CITY_BOUND  = 48;   // abs clamp so NPCs stay inside the city block

/**
 * NPC – a single pedestrian character.
 *
 * Scene hierarchy:
 *   scene
 *   └─ root  (Object3D, positioned at ground level y=0)
 *      └─ visualRoot  (Group)
 *            placeholder boxes  ← removed and replaced by SkinnedMesh in future
 *
 * To swap in a real skinned GLTF model:
 *   npc.applySkinnedMesh(gltf.scene, new THREE.AnimationMixer(gltf.scene));
 */
export class NPC {
  /**
   * @param {THREE.Scene} scene
   * @param {number}      x             – world X spawn position
   * @param {number}      z             – world Z spawn position
   * @param {number}      [seed]        – integer controlling deterministic appearance
   * @param {number}      [wanderRadius=15] – how far from spawn anchor the NPC roams
   */
  constructor(scene, x, z, seed = 0, wanderRadius = 15) {
    /** Wander anchor – NPC stays within wanderRadius of this point */
    this._home        = new THREE.Vector2(x, z);
    this._wanderRadius = wanderRadius;

    // ── State machine ─────────────────────────────────────────────────────
    this._state     = 'idle';
    this._idleTimer = Math.random() * IDLE_MAX;  // stagger startup
    this._target    = new THREE.Vector3();
    this._dir       = new THREE.Vector3();

    // ── AnimationMixer slot – null until a real skin is applied ───────────
    this._mixer = null;

    // ── Scene graph ───────────────────────────────────────────────────────
    /** @type {THREE.Object3D} root – move/rotate this to position the NPC */
    this.root = new THREE.Object3D();
    this.root.position.set(x, 0, z);
    scene.add(this.root);

    this._buildPlaceholder(seed);
  }

  // ── Visual ───────────────────────────────────────────────────────────────

  _buildPlaceholder(seed) {
    // Deterministic picker based on seed
    const r = (n) => {
      const v = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453;
      return v - Math.floor(v);
    };

    const skinColor  = SKIN_TONES  [Math.floor(r(0) * SKIN_TONES.length)];
    const shirtColor = SHIRT_COLORS[Math.floor(r(1) * SHIRT_COLORS.length)];
    const pantsColor = PANTS_COLORS[Math.floor(r(2) * PANTS_COLORS.length)];

    const mSkin  = new THREE.MeshLambertMaterial({ color: skinColor });
    const mShirt = new THREE.MeshLambertMaterial({ color: shirtColor });
    const mPants = new THREE.MeshLambertMaterial({ color: pantsColor });

    // Proportions (Y measured from ground = 0):
    //   Legs:  0.00 → 0.82  (centre 0.41)
    //   Torso: 0.82 → 1.34  (centre 1.08)
    //   Head:  1.36 → 1.63  (centre 1.49)
    //   Arms:  0.82 → 1.28  (centre 1.05)
    const legs  = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.82, 0.20), mPants);
    legs.position.y = 0.41;

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.52, 0.20), mShirt);
    torso.position.y = 1.08;

    const head  = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.27, 0.22), mSkin);
    head.position.y = 1.49;

    const armGeo = new THREE.BoxGeometry(0.12, 0.46, 0.14);
    const lArm   = new THREE.Mesh(armGeo, mShirt);
    lArm.position.set(-0.25, 1.05, 0);
    const rArm   = new THREE.Mesh(armGeo, mShirt);
    rArm.position.set( 0.25, 1.05, 0);

    /**
     * @type {THREE.Group} visualRoot
     * Replace this subtree with a SkinnedMesh when applying real skins.
     */
    this.visualRoot = new THREE.Group();
    this.visualRoot.add(legs, torso, head, lArm, rArm);
    this.root.add(this.visualRoot);

    // Invisible hit-box covering the full body (0 → 1.7 m).
    // transparent + opacity:0 keeps it invisible while visible:true (default)
    // ensures the Raycaster still tests it.
    const hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 1.7, 0.5),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    );
    hitBox.position.y = 0.85;
    this.root.add(hitBox);
    /** @type {THREE.Mesh} collisionMesh – passed to PlayerController for raycasting */
    this.collisionMesh = hitBox;
  }

  /**
   * Swap the placeholder for a real skinned GLTF model.
   * The gltfScene should already have its scale/offset corrected so that
   * the character's feet sit at y=0 relative to the group root.
   *
   * @param {THREE.Group}          gltfScene – gltf.scene from GLTFLoader
   * @param {THREE.AnimationMixer} mixer
   */
  applySkinnedMesh(gltfScene, mixer) {
    this.root.remove(this.visualRoot);
    this.visualRoot = gltfScene;
    this.root.add(this.visualRoot);
    this._mixer = mixer;
  }

  // ── Behaviour ────────────────────────────────────────────────────────────

  _pickTarget() {
    const angle = Math.random() * Math.PI * 2;
    const dist  = 1 + Math.random() * this._wanderRadius;
    this._target.set(
      THREE.MathUtils.clamp(this._home.x + Math.cos(angle) * dist, -CITY_BOUND, CITY_BOUND),
      0,
      THREE.MathUtils.clamp(this._home.y + Math.sin(angle) * dist, -CITY_BOUND, CITY_BOUND),
    );
    this._state = 'walking';
  }

  _goIdle() {
    this._state     = 'idle';
    this._idleTimer = IDLE_MIN + Math.random() * (IDLE_MAX - IDLE_MIN);
  }

  /** @param {number} delta – seconds since last frame */
  update(delta) {
    if (this._mixer) this._mixer.update(delta);

    if (this._state === 'idle') {
      this._idleTimer -= delta;
      if (this._idleTimer <= 0) this._pickTarget();
      return;
    }

    // Walking: move toward _target
    this._dir.subVectors(this._target, this.root.position);
    this._dir.y = 0;
    const remaining = this._dir.length();

    if (remaining < 0.3) {
      this._goIdle();
      return;
    }

    // Face the direction of travel
    this.root.rotation.y = Math.atan2(this._dir.x, this._dir.z);

    // Step forward
    const step = Math.min(WALK_SPEED * delta, remaining);
    this._dir.normalize().multiplyScalar(step);
    this.root.position.add(this._dir);
    this.root.position.y = 0; // stay on ground plane
  }
}
