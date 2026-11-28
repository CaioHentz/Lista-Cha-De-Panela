import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { COOKIE_NAME, config } from './config';

/** Emite o cookie de sessão do admin. */
export function issueSession(app: FastifyInstance, reply: FastifyReply) {
  const token = app.jwt.sign({ role: 'admin' }, { expiresIn: '7d' });
  reply.setCookie(COOKIE_NAME, token, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProd,
    maxAge: 7 * 24 * 3600,
  });
}

export function clearSession(reply: FastifyReply) {
  reply.clearCookie(COOKIE_NAME, { path: '/' });
}

/** preHandler que exige um admin autenticado. */
export async function requireAdmin(req: FastifyRequest, reply: FastifyReply) {
  try {
    const raw = req.cookies?.[COOKIE_NAME];
    if (!raw) throw new Error('no cookie');
    const payload = req.server.jwt.verify<{ role?: string }>(raw);
    if (payload.role !== 'admin') throw new Error('bad role');
  } catch {
    return reply.code(401).send({ error: 'Não autenticado.' });
  }
}
