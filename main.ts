// Emberfall hand-in program (Node 22, standard library only).
//
// The game itself is the static site under game/ — open game/index.html from
// any static file server and it plays offline, no network requests. This
// program copies game/ and screenshots/ beside it into the output directory
// (/output in the grader, or MAKEFUN_OUTPUT_DIR locally) and writes
// dossier.json there with the vendored make.fun library, which is the
// summary the judge reads.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this bounty: at most 4 screenshots of 256 KiB each,
// a game tree of at most 993 entries / 48 MiB, paths up to 1000 bytes, and
// the dossier text capped at 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`Emberfall: game/, screenshots/ and dossier.json written to ${out}`);
}

try {
  handIn();
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`Emberfall: dossier refused — ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
