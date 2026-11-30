AFRAME.registerComponent('collision-detector', {

  schema: {
    distance: { type: 'number', default: 0.6  }, // min metres from wall
    xLimit:   { type: 'number', default: 3.8  }, // hard X boundary ± 
    zLimit:   { type: 'number', default: 19.0 }  // hard Z boundary ±
  },

  // ── init() — runs once when component attaches ──────
  init() {
    const position = this.el.object3D.position;

    // 1. Save starting position as the first safe point
    this.lastPosition = position.clone();

    // 2. Reusable helper vectors (avoids allocations in tick)
    this.origin = new THREE.Vector3();
    this.yAxis  = new THREE.Vector3(0, 1, 0);

    // 3. One raycaster per direction
    this.raycasters = {
      forward:  new THREE.Raycaster(),
      backward: new THREE.Raycaster(),
      left:     new THREE.Raycaster(),
      right:    new THREE.Raycaster()
    };

    // 4. Collect wall objects — only elements with class="wall"
    const collectWalls = () => {
      this.wallObjects = Array.from(
        document.querySelectorAll('.wall')
      ).map(w => w.object3D).filter(Boolean);

      document.getElementById('debug').textContent =
        `Walls collected: ${this.wallObjects.length}`;
    };

    if (this.el.sceneEl.hasLoaded) {
      collectWalls();
    } else {
      this.el.sceneEl.addEventListener('loaded', collectWalls);
    }
  },

  // ── tock() — runs AFTER all tick() handlers each frame ──
  // Using tock() instead of tick() ensures wasd-controls has
  // already moved the camera before we test and correct it.
  tock() {
    if (!this.wallObjects || this.wallObjects.length === 0) return;

    const position = this.el.object3D.position;
    const rotation = this.el.object3D.rotation;

    // ── Step 1: Calculate direction vectors ─────────────
    // applyAxisAngle rotates by camera's current Y-rotation
    // so "forward" always matches where the camera faces
    const forward = new THREE.Vector3(0, 0, -1)
      .applyAxisAngle(this.yAxis, rotation.y);
    const right = new THREE.Vector3(1, 0, 0)
      .applyAxisAngle(this.yAxis, rotation.y);

    const directions = [
      forward,                              // forward
      forward.clone().multiplyScalar(-1),   // backward
      right.clone().multiplyScalar(-1),     // left
      right                                 // right
    ];

    // ── Step 2: Fire rays in 4 directions ───────────────
    this.origin.copy(position);
    let collision = false;

    for (const dir of directions) {
      const rc = new THREE.Raycaster();
      rc.set(this.origin, dir.normalize());
      const hits = rc.intersectObjects(this.wallObjects, true);
      if (hits.length > 0 && hits[0].distance < this.data.distance) {
        collision = true;
        break; // one collision is enough — stop early
      }
    }

    // ── Step 3: Snap back or save safe position ──────────
    if (collision) {
      // Snap camera back to last known safe position
      position.copy(this.lastPosition);
    } else {
      // No collision — record this as the new safe position
      this.lastPosition.copy(position);
    }

    // ── Step 4: Hard-clamp as a final safety net ─────────
    // Defence-in-depth: even if raycasting misses something
    // (e.g. very fast movement through thin wall) the clamp
    // keeps the camera inside the scene rectangle.
    position.x = THREE.MathUtils.clamp(
      position.x, -this.data.xLimit, this.data.xLimit
    );
    position.z = THREE.MathUtils.clamp(
      position.z, -this.data.zLimit, this.data.zLimit
    );

    // Update debug HUD
    document.getElementById('debug').textContent =
      `Walls: ${this.wallObjects.length}  |  ` +
      `X: ${position.x.toFixed(2)}  Z: ${position.z.toFixed(2)}  |  ` +
      (collision ? '🔴 COLLISION' : '🟢 clear');
  }
});