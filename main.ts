// Lantern Brawl — make.fun entry program (Node 22, standard library only).
// Hands the game in: copies game/ and screenshots/ from beside this file
// into the output directory, then writes /output/dossier.json with the
// vendored make.fun library, which is the summary the judge reads.
// The output directory is the only place anything is written, and it is
// written first: the repository the grader runs is read-only.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

function main(): void {
  mkdirSync(outDir, { recursive: true });

  const gameDir = join(repoRoot, 'game');
  const shotsDir = join(repoRoot, 'screenshots');
  if (!existsSync(gameDir)) {
    console.error('main.ts: game/ is missing from the repository');
    process.exitCode = 1;
    return;
  }
  copyTree(gameDir, join(outDir, 'game'));
  if (existsSync(shotsDir)) copyTree(shotsDir, join(outDir, 'screenshots'));

  // The scorer's caps for this competition: the dossier text cap shapes
  // the bytes; the rest refuse an entry the scorer would refuse anyway.
  const caps: DossierCaps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };

  try {
    const dossier = buildDossier(outDir, caps);
    writeFileSync(join(outDir, 'dossier.json'), dossier);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: no dossier.json written: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }

  console.log(`main.ts: wrote ${outDir}/game, ${outDir}/screenshots and ${outDir}/dossier.json`);
}

main();
