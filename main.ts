// main.ts — hands SALTBOUND in: copies game/ and screenshots/ from beside
// this file into the output directory and writes dossier.json with the
// kit's buildDossier. The output directory itself is never deleted;
// MAKEFUN_OUTPUT_DIR stands in for /output outside the grader.

import {
  chmodSync,
  copyFileSync,
  mkdirSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Recursive copy with pinned modes (dirs 0755, files 0644) so two runs
// over the same entry produce byte-identical output trees.
function copyTree(src: string, dst: string): void {
  mkdirSync(dst, { recursive: true, mode: 0o755 });
  chmodSync(dst, 0o755); // mkdir's mode is masked by umask; pin it
  for (const name of readdirSync(src).sort()) {
    const from = join(src, name);
    const to = join(dst, name);
    if (statSync(from).isDirectory()) {
      copyTree(from, to);
    } else {
      copyFileSync(from, to);
      chmodSync(to, 0o644);
    }
  }
}

copyTree(join(here, 'game'), join(outDir, 'game'));
copyTree(join(here, 'screenshots'), join(outDir, 'screenshots'));

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier, { mode: 0o644 });
chmodSync(join(outDir, 'dossier.json'), 0o644);

console.log(`SALTBOUND handed in: game/, screenshots/, dossier.json (${dossier.length} bytes) -> ${outDir}`);
