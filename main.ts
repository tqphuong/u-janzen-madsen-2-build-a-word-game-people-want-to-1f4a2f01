// Hand-in for the Letterfall Chain word game.
//
// Copies the playable game (game/) and its screenshots (screenshots/) from
// this repository into the hand-in directory, then writes the dossier that
// describes them. Runs on Node 22 with the standard library only.
//
// The hand-in directory is /output in the grader. Outside the grader the
// MAKEFUN_OUTPUT_DIR environment variable stands in for it, so a local run
// looks like:
//
//   MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
//
// The dossier is built by the house library in vendor/makefun-game.ts, from
// the copies in the hand-in directory, so it always describes exactly what
// was handed in.

import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDossier } from './vendor/makefun-game.ts';

// The repository root is the directory this file lives in.
const repoRoot = dirname(fileURLToPath(import.meta.url));

// Where the hand-in goes: the grader's /output, or the local stand-in.
const handInDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The caps the bounty sets for the dossier (see RULES.txt): the text budget,
// at most four screenshots of at most 256 KiB each, and the game tree limits.
const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

// Replace one directory in the hand-in with a fresh copy from the repo.
function copyFresh(name: string): void {
  const from = join(repoRoot, name);
  const to = join(handInDir, name);
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
}

function run(): void {
  // Never hand the game in on top of the repository itself: the copy step
  // deletes the destination directories first.
  if (handInDir === repoRoot) {
    throw new Error('MAKEFUN_OUTPUT_DIR must not be the repository root');
  }

  mkdirSync(handInDir, { recursive: true });

  copyFresh('game');
  copyFresh('screenshots');

  const dossier = buildDossier(handInDir, dossierCaps);
  writeFileSync(join(handInDir, 'dossier.json'), dossier);
}

run();
