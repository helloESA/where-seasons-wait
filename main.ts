// WHERE SEASONS WAIT hands itself in here.
//
// The playable game is the static site under game/: four season isles
// around Hearthvale, a keeper, a stag, a boat, and a map that fills
// with colour as each season comes home. It runs offline in a desktop
// browser; Three.js is vendored locally and nothing calls the network.
//
// This program copies game/ and screenshots/ to the output directory
// and writes dossier.json beside them, which is the summary the judge
// reads: the screenshots first, then an outline of the source.
//
// Run it the way the grader does, with MAKEFUN_OUTPUT_DIR standing in
// for /output outside the grader container:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(output, { recursive: true });
cpSync(join(root, 'game'), join(output, 'game'), { recursive: true });

const shots = join(root, 'screenshots');
if (existsSync(shots)) {
  cpSync(shots, join(output, 'screenshots'), { recursive: true });
}

// The caps mirror the scorer: at most four screenshots of 256 KiB,
// a game tree under 993 entries and 48 MiB, paths under 1000 bytes,
// and a dossier text budget of 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

writeFileSync(join(output, 'dossier.json'), buildDossier(output, caps));
// One line for the log, so a local run says plainly that it finished.
console.log('WHERE SEASONS WAIT: game, screenshots, and dossier handed in.');
