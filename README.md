# WHERE SEASONS WAIT

[![Bounty badge](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
![Rank badge](https://make.fun/badge/best-open-world-game-20261224-0000/helloESA/where-seasons-wait/rank.svg)
![Reward badge](https://make.fun/badge/best-open-world-game-20261224-0000/helloESA/where-seasons-wait/reward.svg)

**Four seasons swapped. One valley waiting.**

An open-world exploration game entered in
[Make the best open world game](https://make.fun/bounty/best-open-world-game-20261224-0000)
on make.fun. The last Seasonkeeper comes home to a valley where the four
seasons have traded places: the orchard tower holds Winter, the river is
frozen in the wrong month, and everyone has been waiting too long. Carry
each season back to the biome where it belongs — every swap changes how
the world works and opens a new route. No combat: exploration, tasks, and
a great stag to ride.

- **4 seasons swapped · 4 biomes · 1 valley** — spring meadow, summer gold
  fields, autumn orchard and winter snow in a single frame
- **Season towers and stone beasts** as landmarks, a village of people
  waiting for their season, a river and bridge at the valley's heart
- **Light-route navigation**, valley minimap, compass and task card
- Third-person Three.js 3D, vendored locally, no build step, no network

> Status: playable build. The full season-swap chain works end to end:
> carry Autumn → Winter → Spring → Summer home to their exchange towers;
> each return melts the wrong season off its biome and opens a route
> (leaf bridge, frozen lake road, vine bridge, sun-stone ford).
> Controls: WASD move, Shift run, Space jump, E ride the stag,
> F return a season / talk, mouse-drag camera, M mute, Esc pause.

## Play it

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
python3 -m http.server 8080
```

Then open http://localhost:8080/game/ — plain static files under `game/`.
