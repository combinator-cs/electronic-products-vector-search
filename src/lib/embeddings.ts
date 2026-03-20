import { pipeline } from '@xenova/transformers';
import type { FeatureExtractionPipeline } from '@xenova/transformers';
import { ApiError, embeddingError } from './errors.js';

const MODEL_ID = 'Xenova/all-MiniLM-L6-v2';
const EXPECTED_DIMENSION = 384;

let embedderPromise: Promise<FeatureExtractionPipeline> | null = null;

function getEmbedder(): Promise<FeatureExtractionPipeline> {
  if (!embedderPromise) {
    embedderPromise = pipeline('feature-extraction', MODEL_ID) as Promise<FeatureExtractionPipeline>;
  }
  return embedderPromise;
}

export async function warmupEmbeddings(): Promise<void> {
  try {
    await getEmbedder();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw embeddingError('embedding_warmup_failed', error);
  }
}

export async function embedText(text: string): Promise<number[]> {
  try {
    const embedder = await getEmbedder();
    const output = await embedder(text, { pooling: 'mean', normalize: true });
    const data = Array.from((output as { data: Iterable<number> }).data);
    const dims = (output as { dims?: number[] }).dims ?? [];
    const dimension = dims.length > 0 ? dims[dims.length - 1] : data.length;

    if (dimension !== EXPECTED_DIMENSION) {
      throw new Error(`Unexpected embedding dimension ${dimension}, expected ${EXPECTED_DIMENSION}`);
    }
    if (data.length !== EXPECTED_DIMENSION) {
      throw new Error(`Unexpected embedding length ${data.length}, expected ${EXPECTED_DIMENSION}`);
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw embeddingError('embedding_failed', error);
  }
}
