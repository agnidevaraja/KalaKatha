import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { pipeline, env } from '@huggingface/transformers';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDir = path.resolve(__dirname, '..');
const publicDir = path.join(frontendDir, 'public');

const MODEL_ID = 'Xenova/all-MiniLM-L6-v2';
const DTYPE = 'q8';
const QUANT_SCALE = 127;
const BATCH_SIZE = 32;

function toPlainText(markdownText, maxLen = 280) {
  return String(markdownText || '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function buildEntryDocument(entry) {
  const triggers = Array.isArray(entry.canonicalTriggers)
    ? entry.canonicalTriggers.slice(0, 8).join('; ')
    : '';
  const summary = toPlainText(entry.answer, 280);
  const actionPart = entry.actionLabel ? ` | Action: ${entry.actionLabel}` : '';
  const routePart = entry.route ? ` (${entry.route})` : '';
  return `[${entry.category}] ${triggers}. ${summary}${actionPart}${routePart}`.trim();
}

async function main() {
  console.log('[buildCuratorEmbeddings] Loading LOCAL_CURATOR_MATRIX via Vite SSR loader...');
  const viteServer = await createServer({
    root: frontendDir,
    server: { middlewareMode: true, watch: null, hmr: false },
    appType: 'custom',
    logLevel: 'error',
    optimizeDeps: { noDiscovery: true },
  });

  let entries;
  try {
    const mod = await viteServer.ssrLoadModule('/src/data/localCuratorMatrix.ts');
    entries = mod.LOCAL_CURATOR_MATRIX;
  } finally {
    await viteServer.close();
  }

  if (!Array.isArray(entries) || entries.length === 0) {
    throw new Error('Failed to load non-empty LOCAL_CURATOR_MATRIX');
  }
  console.log(`[buildCuratorEmbeddings] Loaded ${entries.length} entries.`);

  env.allowLocalModels = false;
  console.log(`[buildCuratorEmbeddings] Initializing ${MODEL_ID} (${DTYPE})...`);
  const extractor = await pipeline('feature-extraction', MODEL_ID, { dtype: DTYPE });

  const docs = entries.map(buildEntryDocument);
  let dims = 0;
  let int8Buffer = null;

  const t0 = Date.now();
  for (let start = 0; start < docs.length; start += BATCH_SIZE) {
    const batchDocs = docs.slice(start, start + BATCH_SIZE);
    const output = await extractor(batchDocs, { pooling: 'mean', normalize: true });
    const data = output.data;
    const rowDims = output.dims[output.dims.length - 1];

    if (dims === 0) {
      dims = rowDims;
      int8Buffer = new Int8Array(docs.length * dims);
    }

    for (let b = 0; b < batchDocs.length; b += 1) {
      const targetOffset = (start + b) * dims;
      const srcOffset = b * dims;
      for (let d = 0; d < dims; d += 1) {
        const qVal = Math.round(data[srcOffset + d] * QUANT_SCALE);
        int8Buffer[targetOffset + d] = Math.max(-127, Math.min(127, qVal));
      }
    }

    if ((start / BATCH_SIZE) % 10 === 0 || start + batchDocs.length >= docs.length) {
      console.log(
        `[buildCuratorEmbeddings] Embedded ${Math.min(start + batchDocs.length, docs.length)} / ${docs.length}`
      );
    }
  }

  const binPath = path.join(publicDir, 'curator-embeddings.bin');
  const metaPath = path.join(publicDir, 'curator-embeddings.meta.json');

  await fs.mkdir(publicDir, { recursive: true });
  await fs.writeFile(binPath, Buffer.from(int8Buffer.buffer));
  await fs.writeFile(
    metaPath,
    JSON.stringify(
      {
        count: docs.length,
        dims,
        model: MODEL_ID,
        dtype: DTYPE,
        quantScale: QUANT_SCALE,
        version: 1,
      },
      null,
      2
    ) + '\n',
    'utf8'
  );

  const elapsedSec = ((Date.now() - t0) / 1000).toFixed(2);
  console.log(
    `[buildCuratorEmbeddings] Done in ${elapsedSec}s! Wrote ${binPath} (${int8Buffer.byteLength} bytes) and ${metaPath}.`
  );
}

main().catch((err) => {
  console.error('[buildCuratorEmbeddings] Failed:', err);
  process.exit(1);
});
