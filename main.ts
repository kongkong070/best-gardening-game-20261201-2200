// Sunny Hollow Garden — the hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ into the output directory
// and writes /output/dossier.json with the kit's vendored make.fun library, so
// the judge can read the game. Outside the grader, MAKEFUN_OUTPUT_DIR stands
// in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The grader mounts /output as a bind mount, so this program never removes the
// output directory itself — it clears only the directory's children.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Refuse early, with a plain message, when the hand-in is incomplete. */
function validate(): void {
  const missing: string[] = [];
  if (!existsSync(join(repoRoot, 'game', 'index.html'))) missing.push('game/index.html');
  if (!existsSync(join(repoRoot, 'game', 'src', 'main.js'))) missing.push('game/src/main.js');
  if (!existsSync(join(repoRoot, 'vendor', 'makefun-game.ts'))) missing.push('vendor/makefun-game.ts');
  if (!existsSync(join(repoRoot, 'screenshots'))) missing.push('screenshots/');
  if (missing.length > 0) {
    console.error(`main.ts: cannot hand in: missing ${missing.join(', ')}`);
    process.exit(1);
  }
}

validate();

/** Empty a directory's children without removing the directory itself. */
function clearChildren(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

clearChildren(outDir);
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
