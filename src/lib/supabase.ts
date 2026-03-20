import { createClient } from '@supabase/supabase-js';
import { config } from './config.js';

export type SupabaseRpcError = {
  message: string;
  details: string | null;
  hint: string | null;
  code: string | null;
};

export type MatchProductsParams = {
  query_embedding: number[];
  match_count: number;
  filter_brand?: string | null;
  filter_main_cat?: string | null;
  filter_category?: string | null;
  filter_price_min?: number | null;
  filter_price_max?: number | null;
};

export const supabase = createClient(config.supabaseUrl, config.supabaseServiceRoleKey, {
  auth: {
    persistSession: false
  }
});

export async function rpcMatchProducts<T = unknown>(
  params: MatchProductsParams
): Promise<{ data: T[] | null; error: SupabaseRpcError | null }> {
  const { data, error } = await supabase.rpc<T>('match_products', params);

  if (!error) {
    return { data, error: null };
  }

  return {
    data: null,
    error: {
      message: error.message,
      details: error.details ?? null,
      hint: error.hint ?? null,
      code: error.code ?? null
    }
  };
}
