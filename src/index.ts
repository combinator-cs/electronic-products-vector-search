import { buildServer } from './server.js';
import { config } from './lib/config.js';
import { warmupEmbeddings } from './lib/embeddings.js';

async function start() {
  const app = buildServer();
  if (config.warmupEmbeddings) {
    await warmupEmbeddings();
  }
  const address = await app.listen({ port: config.port, host: '0.0.0.0' });
  app.log.info(`listening on ${address}`);
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
