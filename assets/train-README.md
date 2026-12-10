# Stellar Express (v2.7a)

Endgame: HELIOS → Navigation → **MARS → Stellar Express · Piratenüberfall** → difficulty/modifiers → board the train. Existing campaign progress and non-train expeditions are preserved.

Twelve connected cars, including new sleeping, workshop, freight and security cars: boarding/luggage, panorama, dining, medical, cargo, energy coupling, machinery and locomotive. Three seeded convoy variants change the enemy composition. Eleven gates enforce forward progress. Rescue all eight adult passengers, secure the ship systems, defeat Captain Voss and trigger the emergency brake before extracting at the front.

## Challenges

- Secure each car before opening its connecting gate or rescuing passengers.
- Dining-car boarding ambush.
- Restore medical backup power before rescuing the patients.
- Defuse two timed cargo charges. Expiry damages nearby player/freight and reduces unsecured scrap, but does not permanently block the mission.
- Timed electrical arcs and steam vents: move through the safe cycle or disable their system.
- Repairs take 2.5–4 seconds and require staying nearby in a cleared car.
- Captain Voss has three health phases, telegraphed pistol volleys, grenades and boarding reinforcements.
- Passengers secured with E remain safe in their cleared compartment. They are not combat targets.

## Enemies and sprites

`train-pirates-top-v27.png`: 1024×1536, RGBA, four columns × six rows. Columns: idle, movement A, movement B, attack. Rows: boarder, gunner, shield breacher, sniper, demolitionist, captain.

`train-npcs-top-v27.png`: 1774×887, RGBA, four columns × two rows. Eight adult civilian/crew variations. Loader derives fractional source cell dimensions from the image, so no assumption of 128px cells is made.

The current actor sheets use an overhead camera to match the player. Blood/oil VFX and PNG ground decals are documented in `presentation-README.md`.

Both sheets were generated for this mission and contain alpha transparency. The renderer has simple geometric fallbacks while images load. Pirate hits/deaths create blood pools, red particles, body fragments and corpses; robot effects remain unchanged.

## Verification

```sh
node tests/progression.cjs
node tests/drone-swarm.cjs
node tests/stellar-train.cjs
```

The train suite simulates the complete rescue/objective route, gate reachability, boss phase deaths, extraction persistence, bomb expiry, interrupted repairs and pirate attacks. No dependencies are required.

`tests/train-preview.html` is an isolated browser fixture: it uses in-memory storage, does not read/write the player's real profile, and allows jumping between cars for visual checks. It is not the normal mission entry point.

## Expanded train population and rewards (v2.7a)

The mission is a normal destination entry under MARS, rather than a separate navigation card. Its saved return location is Mars. The player starts in car 11 and fights towards car 0.

Each of the ten regular combat cars contains 5 + danger tier pirates (6–10). Clearing the first group schedules one wave of 2 + ceil(tier / 2) reinforcements (3–5). Gates require this wave to be defeated as well as the existing rescue/system objectives. A short announcement precedes arrival. Reserves are included in the mission's planned enemy total from the start, and the remaining wave count is shown by the standard HUD.

| Danger | Initial pirates incl. captain/guards | Planned incl. car reinforcements |
| --- | --- | --- |
| I | 63 | 93 |
| III | 83 | 123 |
| V | 103 | 153 |

The dining ambush and captain phase adds are additional encounters.

Stopping the train awards one additional guaranteed item, 40 base scrap and a material pack (4 alloy / 3 circuits multiplied by floor(material multiplier), minimum one). Ordinary guardian loot, kill drops, caches and extraction bonuses still apply. Loot remains unsecured until successful extraction. The completion pack is granted at most once.

Route reachability, all gates, waves, rescue/tasks, bomb expiry, scaled spawn positions at tiers I/III/V, one-time bonus, planet navigation and Mars return-location persistence are covered by the train suite. Longer manual balancing sessions are still needed.
