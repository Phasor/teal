import * as THREE from 'three';

/**
 * Beach – the coastal district north of the city (z > +60).
 *
 * Layout:
 *   z = +60  → +120  : sand strip  (60 m wide)
 *   z = +120 → +540  : ocean       (fades into fog)
 *
 * Produces collision meshes for the sand (so the player can walk on it).
 * The ocean plane is not in collisionMeshes – the player wades in at y=0.
 */
export class Beach {
  /** @param {THREE.Scene} scene */
  constructor(scene) {
    this.scene = scene;
    /** @type {THREE.Mesh[]} */
    this.collisionMeshes = [];

    this._addSand();
    this._addOcean();
    this._addPalms();
  }

  // ── Sand ────────────────────────────────────────────────────────────────────

  _addSand() {
    // 250 m wide × 60 m deep strip, z = +60 to +120, centre at z = +90
    const geo = new THREE.PlaneGeometry(250, 60);
    const mat = new THREE.MeshLambertMaterial({ color: 0xd4b896 }); // warm sand
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0, 0.005, 90); // just above asphalt to avoid z-fight at seam
    mesh.receiveShadow = true;
    mesh.name = 'beach_sand';
    this.scene.add(mesh);
    this.collisionMeshes.push(mesh); // player must be able to walk on it
  }

  // ── Ocean ───────────────────────────────────────────────────────────────────

  _addOcean() {
    // Shallow surface layer – tropical teal-blue
    const surfaceMat = new THREE.MeshLambertMaterial({ color: 0x1a8a9a });
    const surfaceMesh = new THREE.Mesh(new THREE.PlaneGeometry(600, 420), surfaceMat);
    surfaceMesh.rotation.x = -Math.PI / 2;
    surfaceMesh.position.set(0, -0.06, 330); // z = 120 to 540
    surfaceMesh.name = 'ocean_surface';
    this.scene.add(surfaceMesh);

    // Deep underlayer – darker, gives the waterline visual depth
    const deepMat = new THREE.MeshLambertMaterial({ color: 0x0e5f70 });
    const deepMesh = new THREE.Mesh(new THREE.PlaneGeometry(600, 420), deepMat);
    deepMesh.rotation.x = -Math.PI / 2;
    deepMesh.position.set(0, -0.18, 330);
    deepMesh.name = 'ocean_deep';
    this.scene.add(deepMesh);
  }

  // ── Palm trees ──────────────────────────────────────────────────────────────

  _addPalms() {
    const trunkMat  = new THREE.MeshLambertMaterial({ color: 0x5c3d1e }); // warm brown
    const canopyMat = new THREE.MeshLambertMaterial({ color: 0x1d6b30 }); // deep lush green

    // [x, z, tiltDir (±1), heightMult]  – tiltDir controls which way the trunk leans
    const spots = [
      [ -88,  70,  1, 1.0],
      [ -60,  75, -1, 1.2],
      [ -38,  68,  1, 0.9],
      [ -14,  72, -1, 1.1],
      [   8,  69,  1, 1.3],
      [  32,  74, -1, 1.0],
      [  58,  71,  1, 1.2],
      [  82,  67, -1, 0.9],
      [ -72,  95,  1, 1.1],
      [ -44, 100, -1, 1.3],
      [  -8,  92,  1, 1.0],
      [  20, 105, -1, 1.2],
      [  50,  98,  1, 0.9],
      [  76,  88, -1, 1.1],
      [   0, 112,  1, 1.4],
    ];

    spots.forEach(([x, z, tiltDir, hMult], i) => {
      const height = (7 + _sr(i * 13) * 5) * hMult; // 7–12 m base

      // Trunk: slightly tilted for a windswept look
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.32, height, 6),
        trunkMat,
      );
      trunk.position.set(x, height / 2, z);
      trunk.rotation.z = tiltDir * (0.06 + _sr(i * 7) * 0.10); // 0.06–0.16 rad lean
      trunk.castShadow = true;
      this.scene.add(trunk);
      this.collisionMeshes.push(trunk);

      // Canopy: large sphere at the top of the trunk
      const radius = 2.5 + _sr(i * 17) * 2; // 2.5–4.5 m
      const canopy = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 8, 6),
        canopyMat,
      );
      // Place canopy at the trunk tip (approximate, ignoring tilt for simplicity)
      canopy.position.set(x, height + radius * 0.5, z);
      canopy.castShadow = true;
      this.scene.add(canopy);
    });
  }
}

// Seeded pseudo-random – same approach as CityBlock for deterministic layout
function _sr(seed) {
  const x = Math.sin(seed + 1) * 43758.5453123;
  return x - Math.floor(x);
}
