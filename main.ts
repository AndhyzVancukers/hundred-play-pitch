// The Hundred-Play Pitch Jam — entry program.
// Writes one original four-line game pitch to /output/entry.txt
// and prints it to stdout. Plain text, no network, no secrets.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// ---------------------------------------------------------------------------
// The pitch, kept as structured parts so each of the four required lines
// is assembled from named pieces instead of one opaque blob of text.
// ---------------------------------------------------------------------------

const NAME = "The Elevator That Forgets";

const HOOK_PARTS = {
  job: "You run the lift in a tower",
  twist: "that shuffles its floors every night",
  consequence: "so the only map is the one in your head.",
};

const CORE_LOOP_PARTS = {
  opening: "In your first thirty seconds the doors open,",
  passenger: "a pigeon in a tiny hat asks for Floor 9,",
  action:
    "and you must ride the lift, watch the floor numbers scramble, and drop them off before the building reshuffles again.",
};

const REPLAY_PARTS = {
  variation:
    "Every shift deals a new tower layout, new passengers with stranger requests, and one floor that never existed before;",
  pullBack:
    "a perfect shift earns you a brass key, and twelve keys unlock the basement that isn't on any map.",
};

// ---------------------------------------------------------------------------
// Assembly: exactly four lines — Name / Hook / Core loop / Why replay.
// ---------------------------------------------------------------------------

function buildPitch(): string[] {
  const hook = `${HOOK_PARTS.job} ${HOOK_PARTS.twist}, ${HOOK_PARTS.consequence}`;
  const coreLoop = `${CORE_LOOP_PARTS.opening} ${CORE_LOOP_PARTS.passenger} ${CORE_LOOP_PARTS.action}`;
  const whyReplay = `${REPLAY_PARTS.variation} ${REPLAY_PARTS.pullBack}`;
  return [NAME, hook, coreLoop, whyReplay];
}

// ---------------------------------------------------------------------------
// Validation: the gate checks 1..800 chars of non-whitespace UTF-8 text;
// the brief also caps the pitch at 120 words and exactly four lines.
// ---------------------------------------------------------------------------

const MAX_CHARS = 800;
const MAX_WORDS = 120;

function countWords(text: string): number {
  return text.split(/\s+/).filter((w) => w.length > 0).length;
}

function validate(lines: string[]): { text: string; words: number; chars: number } {
  if (lines.length !== 4) {
    throw new Error(`expected exactly 4 lines, got ${lines.length}`);
  }
  for (const [i, line] of lines.entries()) {
    if (line.trim().length === 0) {
      throw new Error(`line ${i + 1} is empty`);
    }
  }
  const text = lines.join("\n");
  const chars = text.length;
  const words = countWords(text);
  if (chars < 1 || chars > MAX_CHARS) {
    throw new Error(`char count ${chars} outside 1..${MAX_CHARS}`);
  }
  if (words > MAX_WORDS) {
    throw new Error(`word count ${words} exceeds ${MAX_WORDS}`);
  }
  if (text.trim().length === 0) {
    throw new Error("pitch is only whitespace");
  }
  return { text, words, chars };
}

// ---------------------------------------------------------------------------
// Main: build, validate, write /output/entry.txt, print.
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Content checks: the judge weighs replayability first, then originality,
// clarity and buildability — so verify the pitch actually carries the
// concrete variation sources and the pull-back reward it promises, and
// that each line does the job its slot requires.
// ---------------------------------------------------------------------------

// Concrete things that change between runs, named in the Why-replay line.
const VARIATION_SOURCES = ["tower layout", "passengers", "one floor"];
// The pull-back: a collectible goal that spans many runs.
const PULL_BACK_MARKERS = ["brass key", "twelve keys", "basement"];

function countSentences(line: string): number {
  return line.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
}

function selfCheck(lines: string[]): string[] {
  const notes: string[] = [];
  const [name, hook, coreLoop, whyReplay] = lines;

  if (name.split(/\s+/).length > 8) notes.push("name line is long");
  if (countSentences(hook) !== 1) notes.push("hook is not exactly one sentence");
  if (!/thirty seconds/i.test(coreLoop)) notes.push("core loop does not name the first 30 seconds");
  if (!/doors open/i.test(coreLoop)) notes.push("core loop lacks a vivid opening image");

  const missingVariation = VARIATION_SOURCES.filter((v) => !whyReplay.toLowerCase().includes(v));
  if (missingVariation.length > 0) {
    notes.push(`why-replay line misses variation: ${missingVariation.join(", ")}`);
  }
  const missingPullBack = PULL_BACK_MARKERS.filter((m) => !whyReplay.toLowerCase().includes(m));
  if (missingPullBack.length > 0) {
    notes.push(`why-replay line misses pull-back: ${missingPullBack.join(", ")}`);
  }
  // Originality guard: no borrowed famous-game label or generic genre tag.
  const banned = /\b(roguelike|sandbox|battle royale|minecraft|mario|zelda|pokemon)\b/i;
  for (const [i, line] of lines.entries()) {
    if (banned.test(line)) notes.push(`line ${i + 1} uses a banned generic/borrowed label`);
  }
  return notes;
}

function main(): void {
  const lines = buildPitch();
  const { text, words, chars } = validate(lines);

  const issues = selfCheck(lines);
  if (issues.length > 0) {
    throw new Error(`self-check failed: ${issues.join("; ")}`);
  }

  const outPath = "/output/entry.txt";
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, text + "\n", "utf8");

  console.log(text);
  console.log(`\n— ${lines.length} lines, ${words} words, ${chars} characters → ${outPath}`);
  console.log(
    `— checks: hook=${countSentences(lines[1])} sentence, ` +
      `variation sources=${VARIATION_SOURCES.length}, pull-back markers=${PULL_BACK_MARKERS.length}, self-check OK`,
  );
}

main();
