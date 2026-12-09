# Combat presentation (v2.6b)

## Actor perspective

Pirates and passengers use new PNG atlases drawn from directly overhead. Living pirates use the same camera convention as the player; only the corpse renderer compresses/darkens the sprite. Pirate sheet: four columns × six rows (idle / walk A / walk B / attack, six pirate roles). NPC sheet: four columns × two rows, eight standing adult civilian/crew appearances.

- `train-pirates-top-v27.png`: 1024×1536 RGBA.
- `train-npcs-top-v27.png`: 1774×887 RGBA.

## Transient effects: flipbooks

`combat-fx-v27.png` is an 8×8 atlas with eight sequential frames per row: blood, oil, metallic impact sparks, muzzle flash, dust, smoke, shockwave, gore impact. The source image is 1254×1254; the renderer derives cell dimensions from the loaded image rather than assuming integer 128px cells.

The existing elemental/explosion atlases remain in use for fire, energy, cryo, acid and explosions. Procedural burst squares and circle fallbacks have been replaced by texture animations. Debris presentation uses timed atlas frames while its physics coordinates remain unchanged. Gameplay telegraphs, crosshairs, projectiles and directed attack paths continue to represent their exact geometry.

Animations use elapsed time, are bounded in number, and respect reduced-motion mode. Immune boss phases emit no blood.

## Persistent floor marks: PNG decals

`ground-decals-v27.png` is a 4×4 static PNG atlas: four blood variants, four oil variants, four scorch variants and four acid-residue variants. These are not animation frames. Each placed decal retains its world position, variant, rotation and dimensions for the current map. They render beneath corpses, pickups and living actors; cameras do not move the marks within the world. Starting another map clears its marks through the existing map-reset logic.

## Verification

```sh
node tests/presentation.cjs
node tests/drone-swarm.cjs
```

The presentation suite also runs the existing progression and train-route tests. It covers animation frame selection, duplicate impact suppression, material-specific stains, invulnerable phases, decal stability/culling, texture source cells, reduced motion and bounded decal memory.

The final source passed 24 isolated JavaScript-runtime checks after the workstation disconnected. PNG dimensions/transparency had already been checked locally. A final browser inspection of the new overhead sprites and flipbook appearance remains outstanding.

`tests/train-preview.html` offers an isolated in-memory profile, carriage jumps and a **Blut/Öl testen** button for this visual inspection; it does not use the player's saved profile.
