import * as THREE from 'three';

/**
 * CityBlock – generates a placeholder tropical city block from box geometry.
 *
 * Produces:
 *   - A ground plane
 *   - 10–14 box buildings of varied height/color
 *   - A few low wall/ruin segments
 *
 * Returns collision meshes so PlayerController can raycast against them.
 */

// Tropical decay color palette
const BUILDING_COLORS = [
  0x9e8b6e, // worn ochre
  0x7a8b7e, // faded sage
  0x6b7d8a, // bleached blue-grey
  0x8a7060, // dusty terracotta
  0x5e7a6e, // muted teal
  0x8c8070, // pale sand
  0x6e6e6e, // concrete grey
];

const GROUND_COLOR  = 0x4a4a3e; // dark asphalt
const ROAD_COLOR    = 0x3a3a32;

/**
 * Seeded pseudo-random in [0, 1). Not cryptographic – just deterministic.
 * @param {number} seed
 */
function seededRand(seed) {
  const x = Math.sin(seed + 1) * 43758.5453123;
  return x - Math.floor(x);
}

export class CityBlock {
  /**
   * @param {THREE.Scene} scene
   */
  constructor(scene) {
    this.scene = scene;
    /** @type {THREE.Mesh[]} – all meshes that should be used for collision */
    this.collisionMeshes = [];

    this._build();
  }

  _build() {
    this._addGround();
    this._addBuildings();
    this._addRuins();
    this._addVegetation();
  }

  _addGround() {
    // Main ground plane: 250m × 200m, shifted south to z=–40 centre → covers z=–140 to z=+60
    const geo = new THREE.PlaneGeometry(250, 200);
    const mat = new THREE.MeshLambertMaterial({ color: GROUND_COLOR });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0, 0, -40);
    mesh.receiveShadow = true;
    mesh.name = 'ground';
    this.scene.add(mesh);
    this.collisionMeshes.push(mesh);

    // Road markings: two crossing roads (visual only, no collision needed)
    const roadMat = new THREE.MeshLambertMaterial({ color: ROAD_COLOR });
    const roadH = new THREE.Mesh(new THREE.PlaneGeometry(250, 10), roadMat);
    roadH.rotation.x = -Math.PI / 2;
    roadH.position.set(0, 0.01, -40);
    this.scene.add(roadH);

    const roadV = new THREE.Mesh(new THREE.PlaneGeometry(10, 200), roadMat);
    roadV.rotation.x = -Math.PI / 2;
    roadV.position.set(0, 0.01, -40);
    this.scene.add(roadV);
  }

  _addBuildings() {
    // Layout: buildings arranged around the perimeter, leaving the road crossing open.
    // Defined as [cx, cz, width, depth, height] with a seed offset for color.
    const layout = [
      // North block
      [-30,  40, 14, 10, 12],
      [-12,  42,  8, 10,  7],
      [  8,  40, 16, 12, 18],
      [ 28,  38, 10,  8,  9],

      // South block
      [-32, -38, 12, 10, 10],
      [-14, -42, 10,  8, 15],
      [  6, -40, 14, 10,  8],
      [ 28, -40, 10, 12, 20],

      // West block
      [-42, -16,  8, 12, 11],
      [-40,   4,  8, 14, 16],
      [-38,  22,  8, 10,  7],

      // East block
      [ 40, -20, 10, 12,  9],
      [ 42,   0, 10, 10, 14],
      [ 40,  20,  8, 12, 11],

      // South extension (z = –70 to –130)
      [-28,  -75, 12, 10, 14],
      [-10,  -80,  8, 12,  9],
      [ 12,  -78, 14,  8, 16],
      [ 30,  -72, 10, 10, 11],
      [-35, -110, 10, 14,  8],
      [ -8, -108, 12,  8, 20],
      [ 14, -112,  8, 10, 13],
      [ 34, -100,  8, 12,  7],
    ];

    layout.forEach(([cx, cz, w, d, h], i) => {
      // Seed offset of 20 for the south-extension buildings (indices 14–21)
      // keeps their colours varied relative to the original 14 buildings
      const seedIndex = i < 14 ? i : i + 20;
      const colorIndex = Math.floor(seededRand(seedIndex * 7.3) * BUILDING_COLORS.length);
      const color = BUILDING_COLORS[colorIndex];

      const geo = new THREE.BoxGeometry(w, h, d);
      const mat = new THREE.MeshLambertMaterial({ color });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(cx, h / 2, cz);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.name = `building_${i}`;
      this.scene.add(mesh);
      this.collisionMeshes.push(mesh);

      // Rooftop detail: small box (water tank / AC unit look)
      if (seededRand(seedIndex * 3.1) > 0.4) {
        const rw = 2 + seededRand(seedIndex * 5) * 3;
        const rh = 1.5 + seededRand(seedIndex * 6) * 2;
        const rd = 2 + seededRand(seedIndex * 4) * 2;
        const roofGeo = new THREE.BoxGeometry(rw, rh, rd);
        const roofMesh = new THREE.Mesh(roofGeo, mat);
        roofMesh.position.set(
          cx + (seededRand(seedIndex) - 0.5) * (w * 0.5),
          h + rh / 2,
          cz + (seededRand(seedIndex * 2) - 0.5) * (d * 0.5),
        );
        roofMesh.castShadow = true;
        this.scene.add(roofMesh);
        // Rooftop structures are too small to block walking – skip collision
      }
    });
  }

  _addRuins() {
    // Scattered low wall/ruin segments in the open areas
    const ruinPositions = [
      [-20, 15, 0],
      [ 16, -18, Math.PI / 4],
      [ -8,  28, Math.PI / 6],
      [ 22,  10, 0],
    ];

    const ruinMat = new THREE.MeshLambertMaterial({ color: 0x6b6258 });

    ruinPositions.forEach(([x, z, ry], i) => {
      const w = 4 + seededRand(i * 9) * 5;
      const h = 1.0 + seededRand(i * 11) * 1.5;
      const geo = new THREE.BoxGeometry(w, h, 0.4);
      const mesh = new THREE.Mesh(geo, ruinMat);
      mesh.position.set(x, h / 2, z);
      mesh.rotation.y = ry;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.name = `ruin_${i}`;
      this.scene.add(mesh);
      this.collisionMeshes.push(mesh);
    });
  }

  _addVegetation() {
    // Placeholder tropical trees: dark cylinder trunk + sphere canopy
    const trunkMat  = new THREE.MeshLambertMaterial({ color: 0x3d2b1f });
    const canopyMat = new THREE.MeshLambertMaterial({ color: 0x2d6e3a });

    const treeSpots = [
      [-20, -20],
      [ 18,  22],
      [-16,  30],
      [ -6, -30],
      [ 26, -14],
      [-28,   8],
    ];

    treeSpots.forEach(([x, z], i) => {
      const height = 5 + seededRand(i * 13) * 4;
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.35, height, 6),
        trunkMat,
      );
      trunk.position.set(x, height / 2, z);
      trunk.castShadow = true;
      this.scene.add(trunk);

      const radius = 2 + seededRand(i * 17) * 2;
      const canopy = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 8, 6),
        canopyMat,
      );
      canopy.position.set(x, height + radius * 0.5, z);
      canopy.castShadow = true;
      this.scene.add(canopy);

      // Trunk is thin but add as collision so player doesn't walk through trees
      this.collisionMeshes.push(trunk);
    });
  }
}
