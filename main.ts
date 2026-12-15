// SECOND LOOK — entry program (Node 22, standard library only).
// The game itself is the static site under game/ (canvas 2D, no build
// step, no network). This program hands it in: it copies game/ and
// screenshots/ beside this file into the output directory (/output in
// the grader, MAKEFUN_OUTPUT_DIR elsewhere) and writes dossier.json
// with the vendored make.fun library, under the scorer's own caps.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The caps the scorer itself passes to buildDossier: the text cap shapes
// the dossier bytes, the rest refuse an entry the gate would refuse
// (more than 4 screenshots, one over 256 KiB, game/ over its file, byte
// or path limits).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('SECOND LOOK: game/ + screenshots/ copied, dossier.json written to ' + out);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('SECOND LOOK: dossier refused — ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
