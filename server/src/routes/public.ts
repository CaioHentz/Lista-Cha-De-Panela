import type { FastifyInstance } from 'fastify';
import { getDb, nowIso } from '../db';
import {
  ReservationError,
  cancelReservation,
  expireReservations,
  getEvent,
  getPublicGift,
  getReservationByToken,
  listPublicGifts,
  makeId,
  makeToken,
  markPurchased,
  reserveGift,
} from '../repo';
import { messageSchema, reserveSchema, rsvpSchema } from '../validation';
import type { Guest, Message, Photo } from '../types';

export async function publicRoutes(app: FastifyInstance) {
  app.get('/api/event', async () => {
    return { event: await getEvent() };
  });

  // Lista de presentes (expira reservas vencidas antes de ler)
  app.get('/api/gifts', async () => {
    await expireReservations().catch(() => {});
    const gifts = await listPublicGifts();
    const categories = [...new Set(gifts.map((g) => g.category))].sort((a, b) =>
      a.localeCompare(b, 'pt-BR'),
    );
    return { gifts, categories };
  });

  // Reservar presente (atômico no banco)
  app.post<{ Params: { id: string } }>(
    '/api/gifts/:id/reserve',
    { config: { rateLimit: { max: 20, timeWindow: '1 minute' } } },
    async (req, reply) => {
      const parsed = reserveSchema.safeParse(req.body);
      if (!parsed.success) return reply.code(400).send({ error: 'Dados inválidos.' });
      try {
        const result = await reserveGift(req.params.id, parsed.data.name, parsed.data.phone);
        return {
          ok: true,
          token: result.token,
          expiresAt: result.expiresAt,
          gift: await getPublicGift(req.params.id),
        };
      } catch (err) {
        if (err instanceof ReservationError) {
          return reply
            .code(err.code === 'not_found' ? 404 : 409)
            .send({ error: err.message, gift: await getPublicGift(req.params.id) });
        }
        throw err;
      }
    },
  );

  app.get<{ Params: { token: string } }>('/api/reservations/:token', async (req, reply) => {
    const res = await getReservationByToken(req.params.token);
    if (!res) return reply.code(404).send({ error: 'Reserva não encontrada.' });
    return {
      reservation: {
        id: res.id,
        state: res.state,
        guest_name: res.guest_name,
        reserved_at: res.reserved_at,
        expires_at: res.expires_at,
        purchased_at: res.purchased_at,
      },
      gift: await getPublicGift(res.gift_id),
    };
  });

  app.post<{ Params: { token: string } }>(
    '/api/reservations/:token/purchase',
    { config: { rateLimit: { max: 20, timeWindow: '1 minute' } } },
    async (req, reply) => {
      try {
        const giftId = await markPurchased(req.params.token);
        return { ok: true, gift: await getPublicGift(giftId) };
      } catch (err) {
        if (err instanceof ReservationError) {
          return reply.code(err.code === 'not_found' ? 404 : 409).send({ error: err.message });
        }
        throw err;
      }
    },
  );

  app.post<{ Params: { token: string } }>(
    '/api/reservations/:token/cancel',
    { config: { rateLimit: { max: 20, timeWindow: '1 minute' } } },
    async (req, reply) => {
      try {
        const giftId = await cancelReservation(req.params.token);
        return { ok: true, gift: await getPublicGift(giftId) };
      } catch (err) {
        if (err instanceof ReservationError) {
          return reply.code(err.code === 'not_found' ? 404 : 409).send({ error: err.message });
        }
        throw err;
      }
    },
  );

  // ─── RSVP ──────────────────────────────────────────────────
  app.post(
    '/api/rsvp',
    { config: { rateLimit: { max: 15, timeWindow: '1 minute' } } },
    async (req, reply) => {
      const parsed = rsvpSchema.safeParse(req.body);
      if (!parsed.success) return reply.code(400).send({ error: 'Dados inválidos.' });
      const db = await getDb();
      const event = await getEvent();
      const d = parsed.data;
      const companions =
        event.allow_companions && d.attending
          ? Math.min(d.companions ?? 0, event.max_companions)
          : 0;
      const token = makeToken();
      const now = nowIso();
      await db.query(
        `INSERT INTO guests (id, name, phone, attending, companions, message, token, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [makeId(), d.name, d.phone, d.attending ? 1 : 0, companions, d.message, token, now, now],
      );
      return { ok: true, token, attending: d.attending };
    },
  );

  app.get<{ Params: { token: string } }>('/api/rsvp/:token', async (req, reply) => {
    const db = await getDb();
    const { rows } = await db.query<Guest>('SELECT * FROM guests WHERE token = $1', [
      req.params.token,
    ]);
    if (!rows.length) return reply.code(404).send({ error: 'Confirmação não encontrada.' });
    const g = rows[0];
    return {
      guest: {
        name: g.name,
        phone: g.phone,
        attending: g.attending,
        companions: g.companions,
        message: g.message,
      },
    };
  });

  app.put<{ Params: { token: string } }>(
    '/api/rsvp/:token',
    { config: { rateLimit: { max: 15, timeWindow: '1 minute' } } },
    async (req, reply) => {
      const parsed = rsvpSchema.safeParse(req.body);
      if (!parsed.success) return reply.code(400).send({ error: 'Dados inválidos.' });
      const db = await getDb();
      const { rows } = await db.query<Guest>('SELECT * FROM guests WHERE token = $1', [
        req.params.token,
      ]);
      if (!rows.length) return reply.code(404).send({ error: 'Confirmação não encontrada.' });
      const event = await getEvent();
      const d = parsed.data;
      const companions =
        event.allow_companions && d.attending
          ? Math.min(d.companions ?? 0, event.max_companions)
          : 0;
      await db.query(
        `UPDATE guests SET name=$1, phone=$2, attending=$3, companions=$4, message=$5, updated_at=$6
         WHERE id=$7`,
        [d.name, d.phone, d.attending ? 1 : 0, companions, d.message, nowIso(), rows[0].id],
      );
      return { ok: true };
    },
  );

  // ─── Mural ─────────────────────────────────────────────────
  app.post(
    '/api/messages',
    { config: { rateLimit: { max: 10, timeWindow: '1 minute' } } },
    async (req, reply) => {
      const parsed = messageSchema.safeParse(req.body);
      if (!parsed.success) return reply.code(400).send({ error: 'Dados inválidos.' });
      const db = await getDb();
      await db.query(
        `INSERT INTO messages (id, name, body, status, created_at) VALUES ($1,$2,$3,'pending',$4)`,
        [makeId(), parsed.data.name, parsed.data.body, nowIso()],
      );
      return { ok: true };
    },
  );

  app.get('/api/messages', async () => {
    const db = await getDb();
    const { rows } = await db.query<Message>(
      `SELECT id, name, body, created_at FROM messages WHERE status='approved' ORDER BY created_at DESC`,
    );
    return { messages: rows };
  });

  app.get('/api/photos', async () => {
    const db = await getDb();
    const { rows } = await db.query<Photo>(
      'SELECT * FROM photos ORDER BY sort_order ASC, created_at ASC',
    );
    return { photos: rows };
  });
}
