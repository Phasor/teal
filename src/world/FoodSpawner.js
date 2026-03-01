import * as THREE from 'three';

/**
 * FoodSpawner – places pickupable food items and a market stall in the world.
 *
 * Food types:
 *   mango   – orange sphere near city tree trunks
 *   coconut – brown sphere near beach palm bases
 *   bread   – tan box on the market stall counter
 *
 * Each item: { mesh, type, collected }
 * On collection: collected = true, mesh.visible = false
 */

const ITEM_CONFIGS = {
  mango:   { color: 0xff8c00, restore: 25 },
  coconut: { color: 0x5c3d1e, restore: 20 },
  bread:   { color: 0xc8a96e, restore: 35 },
};

export class FoodSpawner {
  /** @param {THREE.Scene} scene */
  constructor(scene) {
    /** @type {Array<{mesh: THREE.Mesh, type: string, collected: boolean}>} */
    this.items = [];

    this._addMarketStall(scene);
    this._spawnMangoes(scene);
    this._spawnCoconuts(scene);
    this._spawnBread(scene);
  }

  /** Hunger restored when this item type is eaten. */
  static hungerRestore(type) {
    return ITEM_CONFIGS[type]?.restore ?? 0;
  }

  // ── Market stall ────────────────────────────────────────────────────────────

  _addMarketStall(scene) {
    const stallMat  = new THREE.MeshLambertMaterial({ color: 0x8a7060 });
    const roofMat   = new THREE.MeshLambertMaterial({ color: 0x5e4e3c });
    const postMat   = new THREE.MeshLambertMaterial({ color: 0x6b5a4a });

    // Counter
    const counter = new THREE.Mesh(new THREE.BoxGeometry(3, 1, 1.2), stallMat);
    counter.position.set(18, 0.5, -8);
    counter.castShadow = true;
    counter.receiveShadow = true;
    scene.add(counter);

    // Roof canopy
    const roof = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.15, 1.6), roofMat);
    roof.position.set(18, 2.5, -8);
    roof.castShadow = true;
    scene.add(roof);

    // Support posts
    const postGeo = new THREE.CylinderGeometry(0.08, 0.08, 2.5, 6);
    [-1.4, 1.4].forEach(dx => {
      const post = new THREE.Mesh(postGeo, postMat);
      post.position.set(18 + dx, 1.25, -8);
      post.castShadow = true;
      scene.add(post);
    });
  }

  // ── Mangoes near city trees ──────────────────────────────────────────────

  _spawnMangoes(scene) {
    // Mirror CityBlock treeSpots: [x, z]
    const treeSpots = [
      [-20, -20], [18, 22], [-16, 30],
      [-6, -30],  [26, -14], [-28, 8],
    ];
    const mat = new THREE.MeshLambertMaterial({ color: ITEM_CONFIGS.mango.color });
    const geo = new THREE.SphereGeometry(0.22, 7, 5);

    treeSpots.forEach(([x, z]) => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x + 0.4, 0.22, z + 0.4);
      mesh.castShadow = true;
      scene.add(mesh);
      this.items.push({ mesh, type: 'mango', collected: false });
    });
  }

  // ── Coconuts near beach palms ──────────────────────────────────────────────

  _spawnCoconuts(scene) {
    // Subset of Beach palm spots: [x, z]
    const palmSpots = [
      [-88, 70], [-38, 68], [8, 69], [58, 71], [20, 105],
    ];
    const mat = new THREE.MeshLambertMaterial({ color: ITEM_CONFIGS.coconut.color });
    const geo = new THREE.SphereGeometry(0.18, 7, 5);

    palmSpots.forEach(([x, z]) => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x + 0.3, 0.18, z + 0.3);
      mesh.castShadow = true;
      scene.add(mesh);
      this.items.push({ mesh, type: 'coconut', collected: false });
    });
  }

  // ── Bread on the market stall counter ─────────────────────────────────────

  _spawnBread(scene) {
    const mat = new THREE.MeshLambertMaterial({ color: ITEM_CONFIGS.bread.color });
    const geo = new THREE.BoxGeometry(0.3, 0.15, 0.2);

    // Three loaves spread along the counter (y = counter top + half height)
    [16.8, 18, 19.2].forEach(bx => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(bx, 1.075, -8);
      mesh.castShadow = true;
      scene.add(mesh);
      this.items.push({ mesh, type: 'bread', collected: false });
    });
  }
}
