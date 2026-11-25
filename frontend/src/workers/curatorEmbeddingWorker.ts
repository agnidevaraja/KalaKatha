import { pipeline, env } from '@huggingface/transformers';

const MODEL_ID = 'Xenova/all-MiniLM-L6-v2';

type FeatureExtractor = (
  text: string | string[],
  options: { pooling: 'mean'; normalize: true }
) => Promise<{ data: Float32Array; dims: number[] }>;

interface CuratorMeta {
  count: number;
  dims: number;
  model: string;
  quantScale: number;
}

type WorkerInMessage =
  | { type: 'warmup' }
  | { type: 'search'; id: number; query: string; topK?: number };

export interface NeuralCandidateMatch {
  index: number;
  score: number;
}

type WorkerOutMessage =
  | { type: 'ready'; count: number; dims: number }
  | { type: 'results'; id: number; matches: NeuralCandidateMatch[]; inferenceMs: number }
  | { type: 'error'; id?: number; error: string };

const workerScope = self as unknown as {
  postMessage: (msg: WorkerOutMessage) => void;
  onmessage: ((ev: MessageEvent<WorkerInMessage>) => void) | null;
};

let extractor: FeatureExtractor | null = null;
let embeddings: Int8Array | null = null;
let meta: CuratorMeta | null = null;
let initPromise: Promise<void> | null = null;

async function ensureReady(): Promise<void> {
  if (extractor && embeddings && meta) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    env.allowLocalModels = false;
    env.useBrowserCache = true;

    const [loadedExtractor, metaRes, binRes] = await Promise.all([
      pipeline('feature-extraction', MODEL_ID, { dtype: 'q8' }) as Promise<unknown>,
      fetch('/curator-embeddings.meta.json'),
      fetch('/curator-embeddings.bin'),
    ]);

    if (!metaRes.ok || !binRes.ok) {
      throw new Error(
        `Failed to load curator embeddings (meta=${metaRes.status}, bin=${binRes.status})`
      );
    }

    const parsedMeta = (await metaRes.json()) as CuratorMeta;
    const binBuffer = await binRes.arrayBuffer();
    const loadedEmbeddings = new Int8Array(binBuffer);

    if (loadedEmbeddings.length !== parsedMeta.count * parsedMeta.dims) {
      throw new Error(
        `Curator embedding size mismatch: expected ${parsedMeta.count * parsedMeta.dims}, got ${loadedEmbeddings.length}`
      );
    }

    extractor = loadedExtractor as FeatureExtractor;
    meta = parsedMeta;
    embeddings = loadedEmbeddings;
  })();

  try {
    await initPromise;
  } catch (err) {
    initPromise = null;
    throw err;
  }
}

function searchInt8Embeddings(
  queryVec: Float32Array,
  matrix: Int8Array,
  count: number,
  dims: number,
  quantScale: number,
  topK: number
): NeuralCandidateMatch[] {
  const k = Math.max(1, Math.min(topK, count));
  const best: NeuralCandidateMatch[] = [];
  const invScale = 1 / (quantScale || 127);

  for (let i = 0; i < count; i += 1) {
    const offset = i * dims;
    let dot = 0;
    for (let d = 0; d < dims; d += 1) {
      dot += queryVec[d] * matrix[offset + d];
    }
    const score = dot * invScale;

    if (best.length < k) {
      best.push({ index: i, score });
      if (best.length === k) {
        best.sort((a, b) => b.score - a.score);
      }
    } else if (score > best[k - 1].score) {
      best[k - 1] = { index: i, score };
      for (let j = k - 1; j > 0 && best[j].score > best[j - 1].score; j -= 1) {
        const tmp = best[j];
        best[j] = best[j - 1];
        best[j - 1] = tmp;
      }
    }
  }

  if (best.length < k) {
    best.sort((a, b) => b.score - a.score);
  }
  return best;
}

workerScope.onmessage = async (event: MessageEvent<WorkerInMessage>) => {
  const msg = event.data;
  if (!msg || typeof msg !== 'object') return;

  if (msg.type === 'warmup') {
    try {
      await ensureReady();
      if (meta) {
        workerScope.postMessage({ type: 'ready', count: meta.count, dims: meta.dims });
      }
    } catch (err) {
      workerScope.postMessage({
        type: 'error',
        error: err instanceof Error ? err.message : String(err),
      });
    }
    return;
  }

  if (msg.type === 'search') {
    try {
      const start = performance.now();
      await ensureReady();
      if (!extractor || !embeddings || !meta) {
        throw new Error('Neural curator embeddings unavailable');
      }

      const out = await extractor(msg.query, { pooling: 'mean', normalize: true });
      const matches = searchInt8Embeddings(
        out.data,
        embeddings,
        meta.count,
        meta.dims,
        meta.quantScale,
        msg.topK ?? 8
      );
      const inferenceMs = Number((performance.now() - start).toFixed(2));
      workerScope.postMessage({
        type: 'results',
        id: msg.id,
        matches,
        inferenceMs,
      });
    } catch (err) {
      workerScope.postMessage({
        type: 'error',
        id: msg.id,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }
};
