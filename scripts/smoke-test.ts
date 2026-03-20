const baseUrl = process.env.BASE_URL?.trim() || 'http://localhost:3000';
const query = process.env.QUERY?.trim() || 'wireless mouse';

type SearchResponse = {
  query?: string;
  k?: number;
  results?: Array<{ title?: string; similarity?: number }>;
};

async function fetchJson(url: string): Promise<unknown> {
  const response = await fetch(url);
  const text = await response.text();

  let data: unknown;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (error) {
    throw new Error(`Invalid JSON from ${url}: ${String(error)}`);
  }

  if (!response.ok) {
    throw new Error(`Request failed ${response.status} ${response.statusText}: ${JSON.stringify(data)}`);
  }

  return data;
}

async function main() {
  console.log(`Smoke test -> ${baseUrl}`);

  const health = await fetchJson(`${baseUrl}/health`);
  console.log('/health:', health);

  const searchUrl = new URL('/search', baseUrl);
  searchUrl.searchParams.set('q', query);
  searchUrl.searchParams.set('k', '3');

  const search = (await fetchJson(searchUrl.toString())) as SearchResponse;
  const results = Array.isArray(search.results) ? search.results : [];

  console.log(`/search: ${search.query ?? query}`);
  if (results.length === 0) {
    console.log('No results returned.');
    return;
  }

  results.slice(0, 3).forEach((result, index) => {
    const title = result.title ?? '(missing title)';
    const similarity =
      typeof result.similarity === 'number' ? result.similarity.toFixed(4) : 'n/a';
    console.log(`${index + 1}. ${title} (${similarity})`);
  });
}

main().catch((error) => {
  console.error('Smoke test failed:', error);
  process.exit(1);
});
