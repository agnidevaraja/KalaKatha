/**
 * Checks that the text and picture paths of the five arts are the same as in the original version.
 * Allowed differences: the order and length of the wrong quiz options, and correctIndex.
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
const compare = (before, after, where) => {
  if (before && typeof before === 'object' && after && typeof after === 'object') {
    for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
      if (/\.quiz\.\d+$/.test(where) && (key === 'options' || key === 'correctIndex')) continue;
      compare(before[key], after[key], `${where}.${key}`);
    }
    return;
  }
  compared += 1;
  if (before !== after) problems.push(`${where}\n  was: ${before}\n  now: ${after}`);
};
compare(original, current, 'TRADITIONS');

const letters = {};
for (const [art, { quiz }] of Object.entries(current)) {
  quiz.forEach((question, i) => {
    const before = original[art].quiz[i];
    if (question.options[question.correctIndex] !== before.options[before.correctIndex]) {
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

console.log(`${compared} values compared with ${ORIGINAL}. Right answers: ${JSON.stringify(letters)}`);
if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('Everything matches the original.');
