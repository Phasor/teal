import * as THREE from 'three';

/**
 * PlayerController – first-person character movement.
 *
 * Architecture:
 *   scene
 *   └─ playerBody  (Object3D – holds position, yaw rotation)
 *      └─ cameraPivot (Object3D – holds pitch rotation)
 *         └─ camera  (PerspectiveCamera)
 *
 * Controls:
 *   WASD         – move
 *   Shift        – sprint
 *   Ctrl / C     – crouch
 *   Mouse        – look (requires pointer lock)
 */
export class PlayerController {
  /**
   * @param {THREE.Scene}               scene
   * @param {THREE.PerspectiveCamera}   camera
   * @param {THREE.Mesh[]}              collisionMeshes
   */
  constructor(scene, camera, collisionMeshes) {
    this.camera = camera;
    this.collisionMeshes = collisionMeshes;

    // ── Heights ───────────────────────────────────────────────────────────────
    this.STAND_HEIGHT  = 1.7;   // eye level when standing (metres)
    this.CROUCH_HEIGHT = 0.9;   // eye level when crouching
    this.PLAYER_RADIUS = 0.35;  // for wall collision probe distance

    // ── Speed ─────────────────────────────────────────────────────────────────
    this.WALK_SPEED   = 2.8;    // m/s  (cautious / sneaky)
    this.RUN_SPEED    = 5.5;    // m/s  (default jogging pace)
    this.SPRINT_SPEED = 9.0;    // m/s  (Shift – full sprint)
    this.CROUCH_SPEED = 1.5;    // m/s

    // ── Physics ───────────────────────────────────────────────────────────────
    this.GRAVITY       = -18;   // m/s²
    this.JUMP_VELOCITY =  7.5;  // m/s  → reaches ~2.3 m apex
    this._velocityY    = 0;
    this._onGround     = false;

    // ── Scene hierarchy ───────────────────────────────────────────────────────
    this.playerBody = new THREE.Object3D();
    this.playerBody.position.set(0, this.STAND_HEIGHT, 0);
    scene.add(this.playerBody);

    this.cameraPivot = new THREE.Object3D();
    this.playerBody.add(this.cameraPivot);
    this.cameraPivot.add(camera);
    camera.position.set(0, 0, 0); // camera is AT the pivot, pivot is at eye height

    // ── Look state ────────────────────────────────────────────────────────────
    this._yaw   = 0;  // radians – stored here, applied to playerBody.rotation.y
    this._pitch = 0;  // radians – stored here, applied to cameraPivot.rotation.x
    this.PITCH_LIMIT = THREE.MathUtils.degToRad(85);

    // ── Input state ───────────────────────────────────────────────────────────
    this._keys = {
      forward: false, back: false, left: false, right: false,
      sprint: false, crouch: false, walk: false,
    };
    this._mouseSensitivity = 0.0018; // radians per pixel

    // ── Raycasters ────────────────────────────────────────────────────────────
    this._groundRay = new THREE.Raycaster();
    this._groundRay.far = 20; // long enough to handle spawn above ground or steep slopes

    // Wall rays: 4 cardinal directions in XZ plane
    this._wallRays = [
      new THREE.Raycaster(), // forward
      new THREE.Raycaster(), // back
      new THREE.Raycaster(), // left
      new THREE.Raycaster(), // right
    ];
    for (const r of this._wallRays) {
      r.far = this.PLAYER_RADIUS + 0.1;
    }

    // Reusable vectors (avoid GC pressure)
    this._moveDir    = new THREE.Vector3();
    this._flatFwd    = new THREE.Vector3();
    this._flatRight  = new THREE.Vector3();
    this._worldUp    = new THREE.Vector3(0, 1, 0);
    this._rayOriginV = new THREE.Vector3();
    this._rayDownV   = new THREE.Vector3(0, -1, 0);

    // ── Pointer lock ──────────────────────────────────────────────────────────
    this._locked = false;
    this._bindEvents();
  }

  // ── Public API ───────────────────────────────────────────────────────────────

  get isLocked() { return this._locked; }

  requestLock() {
    document.body.requestPointerLock();
  }

  // ── Per-frame update ─────────────────────────────────────────────────────────

  update(delta) {
    this._updateGravity(delta);
    this._updateMovement(delta);
    this._updateCrouchHeight(delta);
  }

  // ── Private: gravity + ground detection ──────────────────────────────────────

  _updateGravity(delta) {
    if (!this._onGround) {
      this._velocityY += this.GRAVITY * delta;
    }

    this.playerBody.position.y += this._velocityY * delta;

    // Ground ray: shoot downward from the player's current position
    const pos = this.playerBody.position;
    this._rayOriginV.set(pos.x, pos.y + 0.1, pos.z);
    this._groundRay.set(this._rayOriginV, this._rayDownV);
    const hits = this._groundRay.intersectObjects(this.collisionMeshes, false);

    if (hits.length > 0) {
      const groundY = hits[0].point.y;
      const eyeHeight = this._keys.crouch ? this.CROUCH_HEIGHT : this.STAND_HEIGHT;
      const targetY = groundY + eyeHeight;

      if (this.playerBody.position.y <= targetY) {
        this.playerBody.position.y = targetY;
        this._velocityY = 0;
        this._onGround = true;
      } else {
        this._onGround = false;
      }
    } else {
      this._onGround = false;
      // Safety net: prevent falling to infinity if raycaster misses ground edge
      if (this.playerBody.position.y < -5) {
        this.playerBody.position.y = this.STAND_HEIGHT;
        this._velocityY = 0;
        this._onGround = true;
      }
    }
  }

  // ── Private: horizontal movement + wall collision ────────────────────────────

  _updateMovement(delta) {
    if (!this._locked) return;

    const k = this._keys;
    const speed = k.crouch ? this.CROUCH_SPEED
                : k.sprint  ? this.SPRINT_SPEED
                : k.walk    ? this.WALK_SPEED
                :             this.RUN_SPEED;

    // Flat forward = camera forward projected to XZ plane
    this.camera.getWorldDirection(this._flatFwd);
    this._flatFwd.y = 0;
    this._flatFwd.normalize();

    // Flat right = cross of flat-forward and world-up
    this._flatRight.crossVectors(this._flatFwd, this._worldUp);

    this._moveDir.set(0, 0, 0);
    if (k.forward) this._moveDir.add(this._flatFwd);
    if (k.back)    this._moveDir.sub(this._flatFwd);
    if (k.right)   this._moveDir.add(this._flatRight);
    if (k.left)    this._moveDir.sub(this._flatRight);

    if (this._moveDir.lengthSq() === 0) return;

    this._moveDir.normalize().multiplyScalar(speed * delta);

    // Apply wall collision: probe each axis independently
    const pos = this.playerBody.position;
    const eyeH = this._keys.crouch ? this.CROUCH_HEIGHT : this.STAND_HEIGHT;
    this._rayOriginV.set(pos.x, pos.y - eyeH * 0.5, pos.z); // mid-body height
    const probeOrigin = this._rayOriginV;

    // ── X axis ────────────────────────────────────────────────────────────────
    const moveX = new THREE.Vector3(this._moveDir.x, 0, 0);
    if (!this._hitsWall(probeOrigin, moveX)) {
      pos.x += moveX.x;
    }

    // ── Z axis ────────────────────────────────────────────────────────────────
    const moveZ = new THREE.Vector3(0, 0, this._moveDir.z);
    if (!this._hitsWall(probeOrigin, moveZ)) {
      pos.z += moveZ.z;
    }
  }

  /**
   * Returns true if moving `moveVec` from `origin` would collide with a wall.
   * Uses a short raycast in the move direction.
   */
  _hitsWall(origin, moveVec) {
    const length = moveVec.length();
    if (length < 0.0001) return false;

    const dir = moveVec.clone().normalize();
    const ray = new THREE.Raycaster(origin, dir, 0, this.PLAYER_RADIUS);
    const hits = ray.intersectObjects(this.collisionMeshes, false);

    // Filter out the ground (we only want vertical surfaces)
    const wallHits = hits.filter(h => {
      const normal = h.face?.normal;
      if (!normal) return false;
      // If the face normal is mostly horizontal, it's a wall
      return Math.abs(normal.y) < 0.5;
    });

    return wallHits.length > 0;
  }

  // ── Private: crouch camera lerp ───────────────────────────────────────────────

  _updateCrouchHeight(delta) {
    const targetEyeY = this._keys.crouch ? this.CROUCH_HEIGHT : this.STAND_HEIGHT;
    // Lerp the stored eye height for smooth transition.
    // playerBody.position.y is already set by gravity; we adjust camera pivot instead.
    const currentLocalY = this.cameraPivot.position.y;
    // For standing height we store camera at y=0 relative to playerBody.
    // So we drive a local offset on the cameraPivot to simulate crouch.
    // (playerBody.position.y already equals eyeHeight from ground detection)
    // No additional transform needed — ground detection already places the body
    // at the correct eye height. If you want a smooth camera dip on crouch,
    // we could add it here later.
  }

  // ── Private: input binding ───────────────────────────────────────────────────

  _bindEvents() {
    // Keyboard
    document.addEventListener('keydown', (e) => this._onKey(e, true));
    document.addEventListener('keyup',   (e) => this._onKey(e, false));

    // Mouse look (only active when locked)
    document.addEventListener('mousemove', (e) => {
      if (!this._locked) return;
      this._yaw   -= e.movementX * this._mouseSensitivity;
      this._pitch -= e.movementY * this._mouseSensitivity;
      this._pitch  = THREE.MathUtils.clamp(this._pitch, -this.PITCH_LIMIT, this.PITCH_LIMIT);

      this.playerBody.rotation.y  = this._yaw;
      this.cameraPivot.rotation.x = this._pitch;
    });

    // Pointer lock state
    document.addEventListener('pointerlockchange', () => {
      this._locked = document.pointerLockElement === document.body;
      document.getElementById('overlay').classList.toggle('hidden', this._locked);
    });

    document.addEventListener('pointerlockerror', () => {
      console.warn('Pointer lock failed. This can happen if the page is not focused.');
    });

    // Click on overlay or canvas to request lock
    document.addEventListener('click', () => {
      if (!this._locked) this.requestLock();
    });
  }

  _onKey(e, down) {
    // Prevent browser scroll and other default behaviours during play
    if (this._locked && ['Space','ArrowUp','ArrowDown'].includes(e.code)) {
      e.preventDefault();
    }
    switch (e.code) {
      case 'KeyW': case 'ArrowUp':    this._keys.forward = down; break;
      case 'KeyS': case 'ArrowDown':  this._keys.back    = down; break;
      case 'KeyA': case 'ArrowLeft':  this._keys.left    = down; break;
      case 'KeyD': case 'ArrowRight': this._keys.right   = down; break;
      case 'ShiftLeft': case 'ShiftRight': this._keys.sprint = down; break;
      case 'ControlLeft': case 'KeyC':     this._keys.crouch = down; break;
      case 'AltLeft':  case 'AltRight':    this._keys.walk   = down; break;
      case 'Space':
        if (down && this._onGround && !this._keys.crouch) {
          this._velocityY = this.JUMP_VELOCITY;
          this._onGround  = false;
        }
        break;
    }
  }
}
