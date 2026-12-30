/**
 * Checks that nothing of the five arts got lost while the wording was made simpler.
 * These must be the same as in the original version: names, artwork titles, motif names and their
 * places, pictures, colours and the quiz. Every other text may have new words, but may not be empty.
 * Allowed in the quiz: the order and length of the wrong options, and correctIndex.
 * Run with: npx tsx scripts/checkOriginalContent.mjs
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ORIGINAL = '28c557e';
const frontend = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'kalakatha-check-'));
const originalFile = path.join(folder, 'original.ts');
fs.writeFileSync(
  originalFile,
  execFileSync('git', ['show', `${ORIGINAL}:frontend/src/data/traditionsData.ts`], { cwd: frontend })
);
const load = async (file) => (await import(pathToFileURL(file).href)).TRADITIONS;
const original = await load(originalFile);
const current = await load(path.join(frontend, 'src/data/traditionsData.ts'));
fs.rmSync(folder, { recursive: true });

const problems = [];
let compared = 0;
let reworded = 0;
/** Texts that may have new words. The motif lists were corrected to match the pictures, and names and one quiz answer to match the sources. */
const MAY_CHANGE =
  /\.(summary|giStatus|cooperativeName|cooperativeUrl|periodOrStyle|medium|description|symbolism|cosmology)$|\.(sacredPurpose|oralHeritage|materialCraft)\.|\.motifs(\.|$)/;
/** The first Warli question named Purusha and Prakriti. No source on Warli does, so its answer was corrected in December 2026. */
const CORRECTED_QUESTION = 'warli 1';
const compare = (before, after, where) => {
  if (before && typeof before === 'object' && after && typeof after === 'object') {
    if (/\.motifs$/.test(where)) {
      if (after.length === 0) problems.push(`${where}: no motifs`);
      return;
    }
    for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
      if (/\.quiz\.\d+$/.test(where) && (key === 'options' || key === 'correctIndex')) continue;
      compare(before[key], after[key], `${where}.${key}`);
    }
    return;
  }
  compared += 1;
  if (before === after) return;
  // The colours were measured in the pictures, and two Phad pictures without a known source were replaced
  if (/\.gallery\.\d\.palette\.\d+$/.test(where) && typeof after === 'string' && /^#[0-9A-F]{6}$/.test(after)) return;
  if (/^TRADITIONS\.phad\.gallery\.[03]\.imageUrl$/.test(where)) return;
  if (
    (MAY_CHANGE.test(where) ||
      where === 'TRADITIONS.warli.quiz.0.explanation' ||
      where === 'TRADITIONS.gond.quiz.1.explanation') &&
    typeof after === 'string' &&
    after.trim()
  ) {
    reworded += 1;
    return;
  }
  problems.push(`${where}\n  was: ${before}\n  now: ${after}`);
};
compare(original, current, 'TRADITIONS');

const letters = {};
const TYPO_FIXED_ANSWERS = {
  'gond 2': (text) => text.replace('artists’ signature', 'artists signature'),
};
for (const [art, { quiz }] of Object.entries(current)) {
  quiz.forEach((question, i) => {
    const before = original[art].quiz[i];
    const normalizedAnswer = (TYPO_FIXED_ANSWERS[`${art} ${question.id}`] ?? ((t) => t))(
      question.options[question.correctIndex]
    );
    if (
      `${art} ${question.id}` !== CORRECTED_QUESTION &&
      normalizedAnswer !== before.options[before.correctIndex]
    ) {
      problems.push(`${art} question ${question.id}: the right answer has other words than in the original`);
    }
    if (question.options.length !== before.options.length) problems.push(`${art} question ${question.id}: options missing`);
    const letter = 'ABCD'[question.correctIndex];
    letters[letter] = (letters[letter] ?? 0) + 1;
  });
  const pictures = JSON.stringify(current[art]).match(/\/images\/[\w/-]+\.jpg/g);
  for (const picture of new Set(pictures)) {
    const light = picture.replace('/images/', '/images/light/card/').replace('.jpg', '.webp');
    for (const file of [picture, light, light.replace('/card/', '/page/')]) {
      if (!fs.existsSync(path.join(frontend, 'public', file))) problems.push(`Missing picture: ${file}`);
    }
  }
}

console.log(`${compared} values compared with ${ORIGINAL}, ${reworded} of them have new words. Right answers: ${JSON.stringify(letters)}`);
if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('Nothing is missing.');
