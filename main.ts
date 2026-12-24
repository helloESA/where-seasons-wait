// Hand-in for WHERE SEASONS WAIT.
//
// The game itself is the static site in game/: four season isles
// around Hearthvale, Eira the keeper, Rowan the stag, a little
// boat, and a valley map that regains its colours as the seasons
// come home. It plays offline in a desktop browser; Three.js is
// vendored in the tree and the game never touches the network.
//
// This entry point does the handing in. It copies game/ and
// screenshots/ into the output directory and writes dossier.json
// next to them — the summary the judge reads, screenshots first,
// then an outline of the source.
//
// Local run, the way the grader runs it, with MAKEFUN_OUTPUT_DIR
// standing in for /output outside the grader container:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });

const shotsDir = join(here, 'screenshots');
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });
}

// Caps mirror the scorer: four screenshots of 256 KiB at most, a
// game tree under 993 entries and 48 MiB, paths under 1000 bytes,
// and 160 KiB of dossier text.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
// Say so in the log, plainly, when the hand-in is done: the game
// tree, the screenshots, and the dossier are all in the output.
console.log('WHERE SEASONS WAIT: handed in — game, screenshots, dossier.');
