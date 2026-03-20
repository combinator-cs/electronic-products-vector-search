import Fastify from 'fastify';
import { randomUUID } from 'node:crypto';
import searchRoute from './routes/search.js';
import { warmupEmbeddings } from './lib/embeddings.js';
import { ApiError, serviceUnavailableError } from './lib/errors.js';

export function buildServer() {
  const app = Fastify({
    logger: true,
    requestIdHeader: 'x-request-id',
    genReqId: (req) => {
      const header = req.headers['x-request-id'];
      if (Array.isArray(header)) {
        return header[0] ?? randomUUID();
      }
      if (typeof header === 'string' && header.trim() !== '') {
        return header;
      }
      return randomUUID();
    }
  });

  app.addHook('onRequest', (request, reply, done) => {
    reply.header('x-request-id', request.id);
    done();
  });

  app.setErrorHandler((error, request, reply) => {
    const url = request.url;
    const method = request.method;

    if (error instanceof ApiError) {
      if (error.statusCode >= 500) {
        const logContext = 'cause' in error ? { err: error, cause: error.cause, url, method } : { err: error, url, method };
        request.log.error(logContext, 'request failed');
      } else {
        request.log.info({ url, method }, 'request rejected');
      }
      return reply.code(error.statusCode).send({
        error: {
          message: error.message,
          code: error.code
        }
      });
    }

    const statusCode = typeof (error as { statusCode?: number }).statusCode === 'number'
      ? (error as { statusCode?: number }).statusCode
      : undefined;
    const isValidationError =
      typeof error === 'object' &&
      error !== null &&
      ('validation' in error ||
        (error as { code?: string }).code === 'FST_ERR_VALIDATION' ||
        statusCode === 400);

    if (isValidationError) {
      request.log.info({ url, method }, 'request rejected');
      return reply.code(400).send({
        error: {
          message: 'validation_error',
          code: 'VALIDATION_ERROR'
        }
      });
    }

    request.log.error({ err: error, url, method }, 'request failed');
    return reply.code(500).send({
      error: {
        message: 'internal_server_error',
        code: 'INTERNAL_ERROR'
      }
    });
  });

  app.get('/ready', async () => {
    if (!hasSupabaseCredentials()) {
      throw serviceUnavailableError('supabase_credentials_missing');
    }

    await warmupEmbeddings();
    return { ok: true };
  });

  app.get('/health', async () => ({ ok: true }));
  app.register(searchRoute);

  return app;
}

function hasSupabaseCredentials(): boolean {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return Boolean(url && url.trim() !== '' && key && key.trim() !== '');
}
