import 'dotenv/config';

export type Config = {
  port: number;
  topK: number;
  supabaseUrl: string;
  supabaseServiceRoleKey: string;
  warmupEmbeddings: boolean;
};

function readRequired(name: string, missing: string[]): string {
  const value = process.env[name];
  if (!value || value.trim() === '') {
    missing.push(name);
    return '';
  }
  return value;
}

function readPositiveInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw || raw.trim() === '') {
    return fallback;
  }

  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0) {
    const message = `Invalid ${name} value: ${raw}`;
    console.error(message);
    throw new Error(message);
  }

  return value;
}

function readBoolean(name: string, fallback: boolean): boolean {
  const raw = process.env[name];
  if (!raw || raw.trim() === '') {
    return fallback;
  }

  const normalized = raw.trim().toLowerCase();
  if (['1', 'true', 'yes', 'on'].includes(normalized)) {
    return true;
  }
  if (['0', 'false', 'no', 'off'].includes(normalized)) {
    return false;
  }

  const message = `Invalid ${name} value: ${raw}`;
  console.error(message);
  throw new Error(message);
}

export function loadConfig(): Config {
  const missing: string[] = [];
  const supabaseUrl = readRequired('SUPABASE_URL', missing);
  const supabaseServiceRoleKey = readRequired('SUPABASE_SERVICE_ROLE_KEY', missing);

  if (missing.length > 0) {
    const message = `Missing required env vars: ${missing.join(', ')}`;
    console.error(message);
    throw new Error(message);
  }

  const port = readPositiveInt('PORT', 3000);
  const topK = readPositiveInt('TOP_K', 10);
  const warmupEmbeddings = readBoolean('WARMUP_EMBEDDINGS', true);

  return {
    port,
    topK,
    supabaseUrl,
    supabaseServiceRoleKey,
    warmupEmbeddings
  };
}

export const config = loadConfig();
