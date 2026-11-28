import Fastify, { type FastifyInstance } from 'fastify';
import fs from 'node:fs';
import cookie from '@fastify/cookie';
import jwt from '@fastify/jwt';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import multipart from '@fastify/multipart';
import { config } from './config';
import { publicRoutes } from './routes/public';
import { adminRoutes } from './routes/admin';

/**
 * Monta a instância do Fastify com todos os plugins e rotas.
 * Usada tanto pelo servidor local (server.ts) quanto pela função
 * serverless da Vercel (api/[...path].ts). Não chama listen().
 */
export async function buildApp(): Promise<FastifyInstance> {
  const local = !config.databaseUrl; // sem DATABASE_URL => ambiente local (PGlite)

  const app = Fastify({
    logger: false,
    bodyLimit: 4 * 1024 * 1024,
    trustProxy: true,
  });

  await app.register(cookie);
  await app.register(jwt, { secret: config.jwtSecret });
  await app.register(rateLimit, { global: true, max: 300, timeWindow: '1 minute' });
  await app.register(multipart, { limits: { fileSize: 4 * 1024 * 1024, files: 1 } });

  if (local) {
    // CORS só é necessário no dev (front :5173 -> api :3000)
    await app.register(cors, {
      origin: ['http://localhost:5173'],
      credentials: true,
    });
    // Servir uploads locais (em produção as imagens vão para o Vercel Blob)
    const fastifyStatic = (await import('@fastify/static')).default;
    fs.mkdirSync(config.uploadsDir, { recursive: true });
    await app.register(fastifyStatic, {
      root: config.uploadsDir,
      prefix: '/uploads/',
      decorateReply: false,
    });
  }

  app.get('/api/health', async () => ({ ok: true, time: new Date().toISOString() }));

  await app.register(publicRoutes);
  await app.register(adminRoutes);

  return app;
}
