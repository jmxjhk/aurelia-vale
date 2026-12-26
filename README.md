# Aurelia Vale — An Open World Adventure

[![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/jmxjhk/aurelia-vale/rank.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/jmxjhk/aurelia-vale/reward.svg)](https://make.fun/c/best-open-world-game-20261224-0000)

The Dawn Beacon has gone dark, and shadows creep from the ember ruins. Roam
five living lands — meadow, pinewood, mirror lake, sun-baked desert and the
frozen north — aid its people, and relight the flame.

A complete 2D open-world adventure in plain static files. No build step,
no network requests, no external assets: open `game/index.html` in a
desktop browser and play. The source is split by job under `game/js/`
(world layout, quests & combat, rendering, HUD & minimap, horse mount &
world map, input & flow) with styles in `game/css/`.

## The world

- A 3600×3600 open world with five regions — Eldergrove village and meadows,
  the pinewood, Mirror Lake, the sun-baked desert and the frozen north — plus
  the eastern Ember Ruins, all connected by roads you can walk end to end.
- 6 named NPCs with dialogue, a 3-chapter quest chain (gather the Dawn
  Crystals, clear the pinewood slimes, take the Frozen Sigil, defeat the
  Ember Warden, light the Dawn Beacon), 12 realm crystals and 8 treasure
  chests to find.
- 5 enemy kinds and a boss with its own health bar; health, experience,
  levels, gold and potions.
- A living day/night cycle with stars, moon, lamps and fireflies; rain, snow
  and sandstorm weather; a circular minimap with a quest guide arrow.
- Ride Bramble the horse (F) at nearly twice walking speed, and open the
  full world map (Tab): 14 named landmarks (Eldergrove Village, Dawn Beacon,
  Bram's Lodge, Thornwood Hollow, Windmill Meadow, Lake Pier, Mirror Lake,
  Sunken Shrine, Frostgate Hamlet, Glacier Watch, Oasis of Palms, the
  Sunbaked Desert, the Ember Ruins and the Pinewood), roads, region names,
  unopened-chest and crystal markers, a legend, and a golden dashed quest
  route. Click any landmark on the map to fast-travel there with Bramble
  for 10 gold.
- Synthesized sound effects and music, generated in code — no audio files.

## Controls

| Key | Action |
| --- | --- |
| WASD / arrow keys | Move |
| Space | Sword attack |
| E | Talk / open chest |
| Shift | Dash |
| Q | Drink potion |
| Esc | Quest journal & pause |
| F | Ride / dismount Bramble the horse |
| Tab | World map & quest route |
| M | Mute |

Touch controls (virtual joystick and buttons) appear on mobile.

## Run it

Open `game/index.html` directly, or serve the folder:

```sh
node serve.ts   # then open http://localhost:8080
```

## Entry hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` and writes `dossier.json` with `buildDossier` from
`vendor/makefun-game.ts`. Locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Entered in the make.fun bounty
[Make the best open world game](https://make.fun/c/best-open-world-game-20261224-0000).
