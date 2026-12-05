// The Vowel Thief: somebody keeps stealing the vowels out of ordinary words,
// and the player has to work out what each word was before the letters run dry.
// The game itself lives in game/ as plain static files (game/index.html plus its
// scripts and styles, no network needed), with a few PNG screenshots in
// screenshots/. This file is only the hand-in step: it copies those two folders
// into the output directory and asks the vendored make.fun helper to write
// dossier.json, the summary the judges read. Run it locally with
//   MAKEFUN_OUTPUT_DIR=out node main.ts
// and outside the grader MAKEFUN_OUTPUT_DIR stands in for /output.

import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

// Where this file lives, and where the hand-in goes.
const repoRoot = fileURLToPath(new URL('./', import.meta.url));
const destDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, matching its gate: only the text cap shapes the dossier
// bytes; the rest make this program refuse exactly where the scorer would
// (at most 4 screenshots, each at most 256 KiB; game/ at most 993 entries and
// 48 MiB in total, no path under it longer than 1000 bytes).
const dossierCaps: DossierCaps = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

/** A number with thousands separators, for readable refusal messages. */
function pretty(n: number): string {
  return n.toLocaleString('en-US');
}

/** True when `p` exists and is a directory; false for anything else. */
function isDir(p: string): boolean {
  try {
    return fs.lstatSync(p).isDirectory();
  } catch {
    return false;
  }
}

/** A directory listing, or an empty list plus a problem line when unreadable. */
function listEntries(p: string, label: string, problems: string[]): fs.Dirent[] {
  try {
    return fs.readdirSync(p, { withFileTypes: true });
  } catch {
    problems.push(`dossier: ${label} cannot be read`);
    return [];
  }
}

interface TreeFile {
  rel: string;
  size: number;
}

interface TreeScan {
  files: TreeFile[];
  dirs: string[];
  entries: number;
  bytes: number;
}

/**
 * Walk game/ depth-first and gather every file and directory, counting entries
 * and bytes as we go. Over-long paths and odd entries (links, special files)
 * are reported through `problems` instead of stopping the walk, so one run can
 * list everything wrong.
 */
function scanGameTree(gameRoot: string, problems: string[]): TreeScan {
  const files: TreeFile[] = [];
  const dirs: string[] = [];
  const overlong: string[] = [];
  const perTop = new Map<string, number>();
  let entries = 0;
  let bytes = 0;

  const maxEntries = dossierCaps.game_max_files ?? Infinity;
  const maxBytes = dossierCaps.game_max_bytes ?? Infinity;
  const maxPath = dossierCaps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES;

  if (!isDir(gameRoot)) {
    problems.push(
      'dossier: game/ is missing or not a directory (it is a directory of static files, its index.html at its root)',
    );
    return { files, dirs, entries, bytes };
  }

  // An explicit stack of directories still to visit, deepest first, instead of
  // recursion: each round pops one directory and files every entry inside it.
  const pending: string[] = [''];
  while (pending.length > 0) {
    const rel = pending.pop() as string;
    const abs = rel === '' ? gameRoot : path.join(gameRoot, rel);
    const label = rel === '' ? 'game/' : `game/${rel}/`;
    for (const entry of listEntries(abs, label, problems)) {
      const child = rel === '' ? entry.name : `${rel}/${entry.name}`;
      const childBytes = Buffer.byteLength(child);
      if (childBytes > maxPath) {
        overlong.push(
          `dossier cap: game/${child} is a path of ${pretty(childBytes)} bytes (max ${pretty(maxPath)})`,
        );
      }
      entries += 1;
      if (rel !== '') {
        const top = child.split('/')[0] as string;
        perTop.set(top, (perTop.get(top) ?? 0) + 1);
      }
      const st = fs.lstatSync(path.join(gameRoot, child));
      if (st.isDirectory()) {
        dirs.push(child);
        pending.push(child);
      } else if (st.isFile()) {
        files.push({ rel: child, size: st.size });
        bytes += st.size;
      } else {
        problems.push(
          `dossier: game/${child} is a symbolic link or special file (game/ holds plain files and directories only)`,
        );
      }
    }
  }


  for (const line of overlong.slice(0, 5)) problems.push(line);
  if (overlong.length > 5) {
    problems.push(
      `dossier cap: ... and ${pretty(overlong.length - 5)} more paths under game/ over ${pretty(maxPath)} bytes`,
    );
  }
  if (entries > maxEntries) {
    const biggest = [...perTop.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([top, count]) => `game/${top}/ (${pretty(count)})`);
    problems.push(
      `dossier cap: game/ has ${pretty(entries)} files and directories (max ${pretty(maxEntries)})` +
        (biggest.length > 0 ? `; the most in ${biggest.join(', ')}` : ''),
    );
  }
  if (bytes > maxBytes) {
    const largest = [...files]
      .sort((a, b) => b.size - a.size)
      .slice(0, 3)
      .map((f) => `game/${f.rel} (${pretty(f.size)} bytes)`);
    problems.push(
      `dossier cap: game/'s files come to ${pretty(bytes)} bytes (max ${pretty(maxBytes)}); the largest: ${largest.join(', ')}`,
    );
  }
  const index = files.find((f) => f.rel === 'index.html');
  if (dirs.includes('index.html')) {
    problems.push('dossier: game/index.html is a directory, not the page');
  } else if (index === undefined) {
    problems.push("dossier: game/index.html is missing (the page a browser opens, at game/'s root)");
  } else if (index.size > INDEX_HTML_MAX_BYTES) {
    problems.push(
      `dossier cap: game/index.html is ${pretty(index.size)} bytes (max ${pretty(INDEX_HTML_MAX_BYTES)})`,
    );
  }
  return { files, dirs, entries, bytes };
}

/**
 * Check screenshots/ the way buildDossier does: plain files whose names do not
 * start with '.', in name order, each a PNG or JPEG under the byte cap, and no
 * more than the count cap. Only the first 8 bytes of each file are read.
 */
function checkScreenshots(dest: string, problems: string[]): void {
  const shotsRoot = path.join(dest, 'screenshots');
  const capCount = Math.min(dossierCaps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const capBytes = Math.min(
    dossierCaps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES,
    DOSSIER_MAX_BYTES,
  );
  if (!isDir(shotsRoot)) {
    problems.push(
      'dossier: screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)',
    );
    return;
  }
  const names = listEntries(shotsRoot, 'screenshots/', problems)
    .filter((e) => e.isFile() && !e.name.startsWith('.'))
    .map((e) => e.name)
    .sort();
  if (names.length === 0) {
    problems.push('dossier: screenshots/ holds no image (the first by name is the cover)');
  }
  if (names.length > capCount) {
    problems.push(
      `dossier cap: screenshots/ has ${pretty(names.length)} files (max ${pretty(capCount)}): ${names.join(', ')}`,
    );
  }
  const pngHead = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  ]);
  for (const name of names) problems.push(...inspectShot(path.join(shotsRoot, name), name, capBytes, pngHead));
}

/**
 * One screenshot's own problems, if any: a bad name, over the byte cap, or
 * bytes that open as neither PNG nor JPEG.
 */
function inspectShot(shotPath: string, name: string, capBytes: number, pngHead: Buffer): string[] {
  const found: string[] = [];
  if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0, 127}$/.test(name)) {
    found.push(
      `dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`,
    );
  }
  const size = fs.lstatSync(shotPath).size;
  if (size > capBytes) {
    found.push(`dossier cap: screenshots/${name} is ${pretty(size)} bytes (max ${pretty(capBytes)})`);
  }
  const head = Buffer.alloc(8);
  const fd = fs.openSync(shotPath, 'r');
  try {
    fs.readSync(fd, head, 0, 8, 0);
  } finally {
    fs.closeSync(fd);
  }
  const looksPng = head.equals(pngHead);
  const looksJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  if (!looksPng && !looksJpeg) {
    found.push(
      `dossier: screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images: keep a file such as shots.json beside it)`,
    );
  }
  return found;
}

/** Every refusal buildDossier would make of the handed-in directory, one line each. */
function collectRefusals(dest: string): string[] {
  const problems: string[] = [];
  scanGameTree(path.join(dest, 'game'), problems);
  checkScreenshots(dest, problems);
  return problems;
}

/**
 * What lands on stderr when buildDossier refuses: each refusal found by an
 * independent re-check, then buildDossier's own words about the first one it hit.
 */
function explainRefusal(dest: string, err: Error): string {
  let problems: string[] = [];
  try {
    problems = collectRefusals(dest);
  } catch {
    // A file that vanished mid-walk: buildDossier's own words below still name it.
  }
  if (problems.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  const count = problems.length === 1 ? '1 reason' : `${problems.length} reasons`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${count}):`,
    ...problems.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}

/** Copy game/ and screenshots/ over, then write the dossier. */
function handIn(): void {
  fs.mkdirSync(destDir, { recursive: true });
  fs.cpSync(path.join(repoRoot, 'game'), path.join(destDir, 'game'), { recursive: true });
  const shotsDest = path.join(destDir, 'screenshots');
  fs.mkdirSync(shotsDest, { recursive: true });
  const shotsSrc = path.join(repoRoot, 'screenshots');
  if (fs.existsSync(shotsSrc)) {
    fs.cpSync(shotsSrc, shotsDest, { recursive: true });
  }
  try {
    const dossier = buildDossier(destDir, dossierCaps);
    fs.writeFileSync(path.join(destDir, 'dossier.json'), dossier);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    // buildDossier stops at its first refusal; print every one, each path with
    // the cap it is over, and exit 1. The grader keeps a run's output from you,
    // so a local run is where you read this before you submit.
    console.error(explainRefusal(destDir, err));
    process.exitCode = 1;
  }
}

handIn();
