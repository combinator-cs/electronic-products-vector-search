import type { FastifyPluginAsync } from 'fastify';
import { embedText } from '../lib/embeddings.js';
import { rpcMatchProducts } from '../lib/supabase.js';
import { config } from '../lib/config.js';
import { supabaseError, validationError } from '../lib/errors.js';

type SearchBody = {
  query: string;
  limit?: number;
};

type SearchQuery = {
  q?: string;
  k?: string;
  brand?: string;
  main_cat?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
};

function parsePositiveInt(value: unknown, field: string): { value?: number; error?: string } {
  if (value === undefined) {
    return {};
  }
  if (typeof value !== 'string' || value.trim() === '') {
    return { error: `${field}_invalid` };
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return { error: `${field}_invalid` };
  }

  return { value: parsed };
}

function parseNumber(value: unknown, field: string): { value?: number; error?: string } {
  if (value === undefined) {
    return {};
  }
  if (typeof value !== 'string' || value.trim() === '') {
    return { error: `${field}_invalid` };
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return { error: `${field}_invalid` };
  }

  return { value: parsed };
}

const searchRoute: FastifyPluginAsync = async (fastify) => {
  fastify.post<{ Body: SearchBody }>(
    '/search',
    {
      schema: {
        body: {
          type: 'object',
          required: ['query'],
          properties: {
            query: { type: 'string', minLength: 1 },
            limit: { type: 'integer', minimum: 1, maximum: 50 }
          },
          additionalProperties: false
        }
      }
    },
    async (request) => {
      const query = request.body.query.trim();
      if (!query) {
        throw validationError('query_required');
      }

      const { limit } = request.body;
      const embedding = await embedText(query);
      const matchCount = limit ?? config.topK;

      const { data, error } = await rpcMatchProducts({
        query_embedding: embedding,
        match_count: matchCount
      });

      if (error) {
        throw supabaseError('vector_search_failed', error);
      }

      return {
        query,
        count: data?.length ?? 0,
        results: data ?? []
      };
    }
  );

  fastify.get<{ Querystring: SearchQuery }>('/search', async (request) => {
    const qRaw = request.query.q;
    const query = typeof qRaw === 'string' ? qRaw.trim() : '';
    if (!query) {
      throw validationError('query_required');
    }

    const kResult = parsePositiveInt(request.query.k, 'k');
    if (kResult.error) {
      throw validationError(kResult.error);
    }

    const minPriceResult = parseNumber(request.query.minPrice, 'minPrice');
    if (minPriceResult.error) {
      throw validationError(minPriceResult.error);
    }

    const maxPriceResult = parseNumber(request.query.maxPrice, 'maxPrice');
    if (maxPriceResult.error) {
      throw validationError(maxPriceResult.error);
    }

    const brandRaw = request.query.brand;
    if (brandRaw !== undefined && typeof brandRaw !== 'string') {
      throw validationError('brand_invalid');
    }
    const mainCatRaw = request.query.main_cat;
    if (mainCatRaw !== undefined && typeof mainCatRaw !== 'string') {
      throw validationError('main_cat_invalid');
    }
    const categoryRaw = request.query.category;
    if (categoryRaw !== undefined && typeof categoryRaw !== 'string') {
      throw validationError('category_invalid');
    }

    const brand = brandRaw?.trim() || undefined;
    const main_cat = mainCatRaw?.trim() || undefined;
    const category = categoryRaw?.trim() || undefined;
    const k = kResult.value ?? config.topK;

    const embedding = await embedText(query);
    const { data, error } = await rpcMatchProducts({
      query_embedding: embedding,
      match_count: k,
      filter_brand: brand ?? null,
      filter_main_cat: main_cat ?? null,
      filter_category: category ?? null,
      filter_price_min: minPriceResult.value ?? null,
      filter_price_max: maxPriceResult.value ?? null
    });

    if (error) {
      throw supabaseError('vector_search_failed', error);
    }

    const filters = {
      ...(brand ? { brand } : {}),
      ...(main_cat ? { main_cat } : {}),
      ...(category ? { category } : {}),
      ...(minPriceResult.value !== undefined ? { minPrice: minPriceResult.value } : {}),
      ...(maxPriceResult.value !== undefined ? { maxPrice: maxPriceResult.value } : {})
    };

    return {
      query,
      k,
      filters,
      results: data ?? []
    };
  });
};

export default searchRoute;
