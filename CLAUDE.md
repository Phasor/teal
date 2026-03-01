# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server at http://localhost:3000 (opens browser automatically)
npm run build    # Production build to dist/
npm run preview  # Preview production build locally
```

There are no tests or linters configured.

## Architecture

**Project Teal** is a first-person browser survival game set in a fictional tropical city. Built with Three.js r168 and Vite 5.4, no TypeScript, no external physics engine.

### System registration pattern

`main.js` is the composition root. Every runtime system must implement `update(delta, elapsed)` and be registered with `game.addSystem(system)`. Systems run in registration order each frame. `delta` is capped at 0.1s to prevent physics spikes when the tab loses focus.

### Scene hierarchy for the player

```
scene
└─ playerBody  (Object3D – position + yaw)
   └─ cameraPivot  (Object3D – pitch only)
      └─ camera  (PerspectiveCamera)
```

`playerBody.position.y` always equals the eye height above the ground surface (`STAND_HEIGHT = 1.7` or `CROUCH_HEIGHT = 0.9`). The camera sits at the pivot with no local offset.

### Collision system

`CityBlock` exposes `collisionMeshes: THREE.Mesh[]`. `PlayerController` receives this array and performs two types of raycasts against it every frame:

- **Ground**: downward ray from `pos + (0, 0.1, 0)`, `far = 20`. Snaps `playerBody.position.y` to `groundHit.y + eyeHeight`.
- **Wall**: per-axis (X then Z) ray in the move direction, `far = PLAYER_RADIUS (0.35) + 0.1`. A hit is classified as a wall if `Math.abs(face.normal.y) < 0.5`. Blocking X and Z independently gives wall-sliding.

Any new solid geometry added to the world must be pushed into `collisionMeshes` to participate in collision.

### Day/night system

`DayNightCycle` owns `t ∈ [0, 1)`: `0 = midnight`, `0.25 = 6 AM dawn`, `0.5 = noon`, `0.75 = 6 PM dusk`. It advances `t` by `delta / realSecondsPerDay` each frame and calls `atmosphere.setDayTime(t)`.

`Atmosphere.setDayTime(t)` is the single point of truth for all lighting: sun position/intensity/color, sky clear color, FogExp2 color, and ambient light. It uses scratch `THREE.Color` objects to avoid per-frame GC.

The day speed is configured in `main.js`:
```js
const dayNight = new DayNightCycle(world.atmosphere, {
  startTime: 0.35,        // ~8 AM
  realSecondsPerDay: 120, // raise to 1440 for realistic pacing
});
```

### World assembly

`World` composes `Atmosphere` and `CityBlock`, then re-exports `cityBlock.collisionMeshes` as `world.collisionMeshes`. Adding a new world section means creating a class similar to `CityBlock`, instantiating it in `World`, and merging its collision meshes into the exposed array.

### Key constants (PlayerController)

| Constant | Value | Notes |
|---|---|---|
| `STAND_HEIGHT` | 1.7 m | Eye height standing |
| `CROUCH_HEIGHT` | 0.9 m | Eye height crouching |
| `PLAYER_RADIUS` | 0.35 m | Wall probe distance |
| `WALK_SPEED` | 2.8 m/s | Alt held (cautious) |
| `RUN_SPEED` | 5.5 m/s | Default movement |
| `SPRINT_SPEED` | 9.0 m/s | Shift held |
| `CROUCH_SPEED` | 1.5 m/s | Ctrl or C held |
| `JUMP_VELOCITY` | 7.5 m/s | Space (on ground only) |
| `GRAVITY` | −18 m/s² | |
| `_mouseSensitivity` | 0.0018 rad/px | |

## Game design reference

`PRD.md` is the authoritative design document. Consult it when implementing any gameplay system. It specifies:

- **5 city districts** with names, visual vibes, landmarks, risk levels, and environmental storytelling
- **Core game loops** (minute-to-minute and 30-minute survival loop)
- **Gameplay systems**: movement, light combat, 6+ job types, gang territories, illness/mosquito mechanic
- **Weather states**: Sunny / Overcast / Heavy rain / Storm — each with effects on visibility, NPCs, and mosquito risk
- **Audio plan**: ambient layers by district, weather-driven changes, danger cues
- **Technical constraints**: target 60 FPS in browser, glTF assets, Web Audio API, `localStorage` saves

## Planned next milestones

- **M2**: Real textures (glTF assets), Web Audio API ambience, first interior space
- **M3**: Day/night danger escalation, first job mechanic, NPC archetypes
- **M4**: Weather states, illness/mosquito system, full district 1

Assets will come from Kenney, Polyhaven (textures/HDRIs), and Freesound (audio) — all free.
Save system will use `localStorage`.
