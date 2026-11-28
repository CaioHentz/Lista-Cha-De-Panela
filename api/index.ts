import type { IncomingMessage, ServerResponse } from 'node:http';
import { buildApp } from '../server/src/app';

// Reaproveita a instância do Fastify entre invocações (cold start único).
let ready: Promise<Awaited<ReturnType<typeof buildApp>>> | null = null;
function getApp() {
  if (!ready) ready = buildApp().then(async (app) => {
    await app.ready();
    return app;
  });
  return ready;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  // Garante que o caminho comece com /api (as rotas do Fastify usam /api/...)
  if (req.url && !req.url.startsWith('/api')) {
    req.url = '/api' + (req.url.startsWith('/') ? req.url : '/' + req.url);
  }
  const app = await getApp();
  app.server.emit('request', req, res);
}

export const config = { api: { bodyParser: false } };
