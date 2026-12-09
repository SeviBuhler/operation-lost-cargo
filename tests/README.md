# Progression checks

Run from the repository root with Node.js 18 or newer:

```sh
node tests/progression.cjs
node tests/drone-swarm.cjs
```

No packages are required. The suite executes the actual inline game script in an isolated VM with in-memory storage and a minimal DOM/canvas stub.

Covered: game boot and syntax, successful extraction, defeat, atomic save retry, duplicate completion, shared crafting materials, missing/maxed ability goals, unique module unlocks, legendary drone/module stacking, workshop batch costs and pagination handler, core rarity thresholds, difficulty scaling and training exclusion.

These are logic checks, not browser rendering or full combat/playthrough tests.

## Current research core pacing

Drop rates were audited and left unchanged. The printed estimate assumes **60 normal enemies, 8 elites and 1 sector guardian**, all defeated, all dropped cores collected and a successful extraction. It is an illustrative encounter mix, not measured average run telemetry. Longer runs, deaths, missed loot and runs without guardians change the result.

| Material multiplier | Resonance: average runs/core | Prism: average runs/core | Singularity: average runs/core |
| --- | --- | --- | --- |
| 1 (tier I, no modifiers) | 2.1 | 8.9 | 42.4 |
| 2.4 (tier V, no modifiers) | 0.9 | 3.7 | 17.7 |
| 3 (core drop scaling cap) | 0.7 | 3.0 | 14.1 |

These are expected values, not guarantees or a pity system. A core upgrades one ability by one rarity step; materials are shared across abilities.

## Remaining manual checks

- Finish successful and failed expeditions on desktop and a narrow/mobile viewport; check report scrolling, equipment disclosure and all navigation buttons.
- Visually inspect the seven combat atlases in combat.
- Play consecutive runs with different loadouts to measure actual duration and progression before changing drop rates.

The drone suite also simulates stationary/walking formations of 1–15 drones at 30/60/120 FPS, recall, collision clearance, corner separation, simultaneous casts and unaffected stationary devices. Visual confirmation in live combat remains a manual check.
