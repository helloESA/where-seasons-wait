# WHERE SEASONS WAIT

[![Bounty badge](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
![Rank badge](https://make.fun/badge/best-open-world-game-20261224-0000/helloESA/where-seasons-wait/rank.svg)
![Reward badge](https://make.fun/badge/best-open-world-game-20261224-0000/helloESA/where-seasons-wait/reward.svg)

**The seasons traded places. Carry each one home.**

WHERE SEASONS WAIT is an open-world exploration game built for
[Make the best open world game](https://make.fun/bounty/best-open-world-game-20261224-0000)
on make.fun. Eira, last Keeper of the Seasons, returns to a valley of
isles after years away and finds spring, summer, autumn and winter
living on the wrong land. There is no combat here. The work is
crossing water, reading a fogged map, listening to islanders, and
bringing every season back to the shore where it belongs. Each return
changes what the land can do and opens a route that was closed before.
One full journey takes about ten minutes.

What is in the valley:

- Four season isles around Hearthvale, the home isle: a spring meadow,
  golden summer fields, an autumn orchard and a winter shore, each
  with its own weather, music and landmark statue.
- A full-screen isle map that starts grey. An isle takes colour on
  the map only once its season has come home; locked places stay "??".
- Rowan, a great stag Eira can ride on land. He swims the channels on
  his own and waits on the far shore, and a whistle calls him back.
- A boat for sailing between docks when the water is the only road.
- Four story chapters in order — Autumn, Winter, Spring, Summer —
  plus four islander side quests, ten collectible Memories, lore
  entries and a journal menu that tracks all of it.
- Music synthesised locally for every region: kalimba, flute, strings,
  wooden percussion and wind bells, rearranged per isle.
- Third-person Three.js 3D with the library vendored in the repo.
  Static files only, no build step, no network requests, works offline.

Controls:

- WASD — move on foot, ride Rowan, or sail the boat
- Shift — run or sail faster; Space — jump
- E — ride Rowan or board the boat
- F — return a season, talk to an islander, collect an item
- C — whistle for Rowan
- M or Tab — full isle map; Q — journal with the quest list
- H — photo mode; N — mute; Esc or P — pause
- Mouse drag — camera; mouse wheel — zoom

Status: complete and playable from the opening to the ending back home
in Hearthvale, with the heart-tree in bloom. Progress saves locally,
so a journey can be left and resumed.

## Play it

Open `game/index.html` in a desktop browser, or serve this folder:

```sh
python3 -m http.server 8080
```

Then visit http://localhost:8080/game/ — everything under `game/` is
plain static files.
