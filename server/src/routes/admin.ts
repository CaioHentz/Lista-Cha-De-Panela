import type { FastifyInstance } from 'fastify';
import path from 'node:path';
import fs from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { config } from '../config';
import { getDb, nowIso } from '../db';
import { clearSession, issueSession, requireAdmin } from '../auth';
import { adminRelease, getPublicGift, listAdminGifts, makeId } from '../repo';
import { eventUpdateSchema, giftUpsertSchema, loginSchema, photoSchema } from '../validation';
import type { Guest, Message, Photo } from '../types';

export async function adminRoutes(app: FastifyInstance) {
  // ─── Autenticação ──────────────────────────────────────────
  app.post(
    '/api/admin/login',
    { config: { rateLimit: { max: 8, timeWindow: '5 minutes' } } },
    async (req, reply) => {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) return reply.code(400).send({ error: 'Dados inválidos.' });
      if (parsed.data.password !== config.adminPassword) {
        return reply.code(401).send({ error: 'Senha incorreta.' });
      }
      issueSession(app, reply);
      return { ok: true };
    },
  );

  app.post('/api/admin/logout', async (_req, reply) => {
    clearSession(reply);
    return { ok: true };
  });

  app.get('/api/admin/me', { preHandler: requireAdmin }, async () => ({ ok: true }));

  // Diagnóstico: indica se o armazenamento de imagens (Blob) está configurado.
  app.get('/api/admin/config-check', { preHandler: requireAdmin }, async () => ({
    blobConfigured: !!config.blobToken,
    dbConfigured: !!config.databaseUrl,
  }));

  // ─── Dashboard ─────────────────────────────────────────────
  app.get('/api/admin/dashboard', { preHandler: requireAdmin }, async () => {
    const db = await getDb();
    const g = (
      await db.query<Record<string, number>>(
        `SELECT
           COUNT(*) AS total,
           SUM(CASE WHEN status='available' THEN 1 ELSE 0 END) AS available,
           SUM(CASE WHEN status='reserved'  THEN 1 ELSE 0 END) AS reserved,
           SUM(CASE WHEN status='purchased' THEN 1 ELSE 0 END) AS purchased
         FROM gifts`,
      )
    ).rows[0];
    const gu = (
      await db.query<Record<string, number>>(
        `SELECT
           COUNT(*) AS total_responses,
           SUM(CASE WHEN attending=1 THEN 1 ELSE 0 END) AS attending,
           SUM(CASE WHEN attending=0 THEN 1 ELSE 0 END) AS declined,
           COALESCE(SUM(CASE WHEN attending=1 THEN 1 + companions ELSE 0 END),0) AS total_people
         FROM guests`,
      )
    ).rows[0];
    const expired = (
      await db.query<{ c: number }>(`SELECT COUNT(*) AS c FROM reservations WHERE state='expired'`)
    ).rows[0];
    const pend = (
      await db.query<{ c: number }>(`SELECT COUNT(*) AS c FROM messages WHERE status='pending'`)
    ).rows[0];
    const n = (v: unknown) => Number(v ?? 0);
    return {
      gifts: { total: n(g.total), available: n(g.available), reserved: n(g.reserved), purchased: n(g.purchased) },
      guests: { responses: n(gu.total_responses), attending: n(gu.attending), declined: n(gu.declined), people: n(gu.total_people) },
      reservationsExpired: n(expired.c),
      messagesPending: n(pend.c),
    };
  });

  // ─── Presentes ─────────────────────────────────────────────
  app.get('/api/admin/gifts', { preHandler: requireAdmin }, async () => ({
    gifts: await listAdminGifts(),
  }));

  app.post('/api/admin/gifts', { preHandler: requireAdmin }, async (req, reply) => {
    const parsed = giftUpsertSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: 'Dados inválidos.' });
    const db = await getDb();
    const d = parsed.data;
    const id = makeId();
    const now = nowIso();
    const maxOrder = Number(
      (await db.query<{ m: number | null }>('SELECT MAX(sort_order) AS m FROM gifts')).rows[0].m ?? 0,
    );
    await db.query(
      `INSERT INTO gifts (id, name, description, category, image_url, link, note, price, status, sort_order, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [id, d.name, d.description, d.category, d.image_url, d.link, d.note, d.price ?? null,
       d.status ?? 'available', d.sort_order ?? maxOrder + 1, now, now],
    );
    return { ok: true, gift: await getPublicGift(id) };
  });

  app.put<{ Params: { id: string } }>(
    '/api/admin/gifts/:id',
    { preHandler: requireAdmin },
    async (req, reply) => {
      const parsed = giftUpsertSchema.partial().safeParse(req.body);
      if (!parsed.success) return reply.code(400).send({ error: 'Dados inválidos.' });
      const existing = await getPublicGift(req.params.id);
      if (!existing) return reply.code(404).send({ error: 'Presente não encontrado.' });
      const db = await getDb();
      const d = parsed.data;
      await db.query(
        `UPDATE gifts SET
           name=COALESCE($2,name), description=COALESCE($3,description),
           category=COALESCE($4,category), image_url=COALESCE($5,image_url),
           link=COALESCE($6,link), note=COALESCE($7,note),
           price=CASE WHEN $8=1 THEN $9 ELSE price END,
           status=COALESCE($10,status), sort_order=COALESCE($11,sort_order),
           updated_at=$12
         WHERE id=$1`,
        [
          req.params.id, d.name ?? null, d.description ?? null, d.category ?? null,
          d.image_url ?? null, d.link ?? null, d.note ?? null,
          'price' in d ? 1 : 0, d.price ?? null,
          d.status ?? null, d.sort_order ?? null, nowIso(),
        ],
      );
      return { ok: true, gift: await getPublicGift(req.params.id) };
    },
  );

  app.delete<{ Params: { id: string } }>(
    '/api/admin/gifts/:id',
    { preHandler: requireAdmin },
    async (req) => {
      const db = await getDb();
      await db.query('DELETE FROM gifts WHERE id = $1', [req.params.id]);
      return { ok: true };
    },
  );

  app.post<{ Params: { id: string } }>(
    '/api/admin/gifts/:id/release',
    { preHandler: requireAdmin },
    async (req, reply) => {
      const existing = await getPublicGift(req.params.id);
      if (!existing) return reply.code(404).send({ error: 'Presente não encontrado.' });
      await adminRelease(req.params.id);
      return { ok: true, gift: await getPublicGift(req.params.id) };
    },
  );

  // ─── Convidados ────────────────────────────────────────────
  app.get<{ Querystring: { q?: string } }>(
    '/api/admin/guests',
    { preHandler: requireAdmin },
    async (req) => {
      const db = await getDb();
      const q = (req.query.q ?? '').trim();
      const { rows } = q
        ? await db.query<Guest>(
            `SELECT * FROM guests WHERE name ILIKE $1 OR phone ILIKE $1 ORDER BY created_at DESC`,
            [`%${q}%`],
          )
        : await db.query<Guest>('SELECT * FROM guests ORDER BY created_at DESC');
      return { guests: rows };
    },
  );

  app.put<{ Params: { id: string } }>(
    '/api/admin/guests/:id',
    { preHandler: requireAdmin },
    async (req, reply) => {
      const db = await getDb();
      const body = req.body as Partial<Guest>;
      const { rows } = await db.query<Guest>('SELECT * FROM guests WHERE id = $1', [req.params.id]);
      if (!rows.length) return reply.code(404).send({ error: 'Convidado não encontrado.' });
      const e = rows[0];
      await db.query(
        `UPDATE guests SET name=$1, phone=$2, attending=$3, companions=$4, message=$5, updated_at=$6 WHERE id=$7`,
        [
          (body.name ?? e.name).toString().slice(0, 120),
          body.phone != null ? String(body.phone).slice(0, 30) : e.phone,
          body.attending != null ? (body.attending ? 1 : 0) : e.attending,
          body.companions != null ? Math.max(0, Math.min(20, Number(body.companions))) : e.companions,
          body.message != null ? String(body.message).slice(0, 500) : e.message,
          nowIso(),
          req.params.id,
        ],
      );
      return { ok: true };
    },
  );

  app.delete<{ Params: { id: string } }>(
    '/api/admin/guests/:id',
    { preHandler: requireAdmin },
    async (req) => {
      const db = await getDb();
      await db.query('DELETE FROM guests WHERE id = $1', [req.params.id]);
      return { ok: true };
    },
  );

  app.get('/api/admin/guests/export.csv', { preHandler: requireAdmin }, async (_req, reply) => {
    const db = await getDb();
    const { rows: guests } = await db.query<Guest>('SELECT * FROM guests ORDER BY created_at DESC');
    const esc = (v: unknown) => `"${(v == null ? '' : String(v)).replace(/"/g, '""')}"`;
    const lines = [['Nome', 'Telefone', 'Comparece', 'Acompanhantes', 'Mensagem', 'Data'].join(',')];
    for (const g of guests) {
      lines.push(
        [esc(g.name), esc(g.phone), esc(g.attending ? 'Sim' : 'Não'), esc(g.companions), esc(g.message), esc(g.created_at)].join(','),
      );
    }
    reply
      .header('Content-Type', 'text/csv; charset=utf-8')
      .header('Content-Disposition', 'attachment; filename="convidados.csv"')
      .send('﻿' + lines.join('\r\n'));
  });

  // ─── Mensagens ─────────────────────────────────────────────
  app.get('/api/admin/messages', { preHandler: requireAdmin }, async () => {
    const db = await getDb();
    const { rows } = await db.query<Message>('SELECT * FROM messages ORDER BY created_at DESC');
    return { messages: rows };
  });

  app.post<{ Params: { id: string } }>(
    '/api/admin/messages/:id/approve',
    { preHandler: requireAdmin },
    async (req) => {
      const db = await getDb();
      await db.query(`UPDATE messages SET status='approved' WHERE id=$1`, [req.params.id]);
      return { ok: true };
    },
  );

  app.post<{ Params: { id: string } }>(
    '/api/admin/messages/:id/reject',
    { preHandler: requireAdmin },
    async (req) => {
      const db = await getDb();
      await db.query(`UPDATE messages SET status='rejected' WHERE id=$1`, [req.params.id]);
      return { ok: true };
    },
  );

  app.delete<{ Params: { id: string } }>(
    '/api/admin/messages/:id',
    { preHandler: requireAdmin },
    async (req) => {
      const db = await getDb();
      await db.query('DELETE FROM messages WHERE id=$1', [req.params.id]);
      return { ok: true };
    },
  );

  // ─── Configurações do evento ───────────────────────────────
  app.put('/api/admin/event', { preHandler: requireAdmin }, async (req, reply) => {
    const parsed = eventUpdateSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: 'Dados inválidos.' });
    const d = parsed.data as Record<string, unknown>;
    const keys = Object.keys(d).filter((k) => d[k] !== undefined);
    if (!keys.length) return { ok: true };
    const db = await getDb();
    const set = keys.map((k, i) => `${k}=$${i + 1}`).join(', ');
    const params = keys.map((k) => d[k]);
    params.push(nowIso());
    await db.query(`UPDATE event SET ${set}, updated_at=$${keys.length + 1} WHERE id=1`, params);
    return { ok: true };
  });

  // ─── Galeria ───────────────────────────────────────────────
  app.post('/api/admin/photos', { preHandler: requireAdmin }, async (req, reply) => {
    const parsed = photoSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: 'Dados inválidos.' });
    const db = await getDb();
    const maxOrder = Number(
      (await db.query<{ m: number | null }>('SELECT MAX(sort_order) AS m FROM photos')).rows[0].m ?? 0,
    );
    await db.query(
      `INSERT INTO photos (id, url, caption, sort_order, created_at) VALUES ($1,$2,$3,$4,$5)`,
      [makeId(), parsed.data.url, parsed.data.caption, maxOrder + 1, nowIso()],
    );
    return { ok: true };
  });

  app.put<{ Params: { id: string }; Body: { sort_order?: number; caption?: string } }>(
    '/api/admin/photos/:id',
    { preHandler: requireAdmin },
    async (req) => {
      const db = await getDb();
      const { sort_order, caption } = req.body ?? {};
      await db.query(
        `UPDATE photos SET sort_order=COALESCE($1,sort_order), caption=COALESCE($2,caption) WHERE id=$3`,
        [sort_order ?? null, caption != null ? String(caption).slice(0, 200) : null, req.params.id],
      );
      return { ok: true };
    },
  );

  app.delete<{ Params: { id: string } }>(
    '/api/admin/photos/:id',
    { preHandler: requireAdmin },
    async (req) => {
      const db = await getDb();
      const { rows } = await db.query<Photo>('SELECT * FROM photos WHERE id=$1', [req.params.id]);
      await db.query('DELETE FROM photos WHERE id=$1', [req.params.id]);
      const url = rows[0]?.url;
      if (url?.startsWith('/uploads/')) {
        fs.promises.unlink(path.join(config.uploadsDir, path.basename(url))).catch(() => {});
      } else if (config.blobToken && url?.includes('blob.vercel-storage.com')) {
        import('@vercel/blob').then(({ del }) => del(url, { token: config.blobToken })).catch(() => {});
      }
      return { ok: true };
    },
  );

  // ─── Upload de imagens (Vercel Blob em produção; disco no local) ──
  app.post('/api/admin/upload', { preHandler: requireAdmin }, async (req, reply) => {
    const data = await req.file();
    if (!data) return reply.code(400).send({ error: 'Nenhum arquivo enviado.' });
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
    if (!allowed.includes(data.mimetype)) {
      return reply.code(400).send({ error: 'Formato de imagem não suportado.' });
    }
    const ext = (data.filename.split('.').pop() ?? 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'jpg';
    const fname = `${makeId()}.${ext}`;

    if (config.blobToken) {
      const buf = await data.toBuffer();
      const { put } = await import('@vercel/blob');
      const blob = await put(`gifts/${fname}`, buf, {
        access: 'public',
        contentType: data.mimetype,
        token: config.blobToken,
      });
      return { ok: true, url: blob.url };
    }

    // Em produção (serverless) sem Blob configurado: não há disco gravável.
    if (config.databaseUrl) {
      return reply.code(503).send({
        error:
          'Armazenamento de imagens ainda não configurado. Ative o Vercel Blob no projeto (Storage → Blob) e refaça o deploy.',
      });
    }

    fs.mkdirSync(config.uploadsDir, { recursive: true });
    const dest = path.join(config.uploadsDir, fname);
    await pipeline(data.file, fs.createWriteStream(dest));
    if (data.file.truncated) {
      await fs.promises.unlink(dest).catch(() => {});
      return reply.code(413).send({ error: 'Arquivo muito grande (máx. 4MB).' });
    }
    return { ok: true, url: `/uploads/${fname}` };
  });
}
