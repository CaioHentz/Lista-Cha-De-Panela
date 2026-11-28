import { customAlphabet } from 'nanoid';
import { getDb, nowIso } from './db';
import type { AdminGift, EventConfig, PublicGift, Reservation } from './types';

export const makeId = customAlphabet('0123456789abcdefghijklmnopqrstuvwxyz', 16);
export const makeToken = customAlphabet(
  '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
  32,
);

export class ReservationError extends Error {
  code: 'not_found' | 'unavailable';
  constructor(code: 'not_found' | 'unavailable', message: string) {
    super(message);
    this.code = code;
  }
}

const PUBLIC_COLS =
  'id, name, description, category, image_url, link, note, price, status, sort_order';

// ─── Evento ──────────────────────────────────────────────────
export async function getEvent(): Promise<EventConfig> {
  const db = await getDb();
  const { rows } = await db.query<EventConfig>('SELECT * FROM event WHERE id = 1');
  return rows[0];
}

// ─── Presentes (público) ─────────────────────────────────────
export async function listPublicGifts(): Promise<PublicGift[]> {
  const db = await getDb();
  const { rows } = await db.query<PublicGift>(
    `SELECT ${PUBLIC_COLS} FROM gifts ORDER BY sort_order ASC, lower(name) ASC`,
  );
  return rows;
}

export async function getPublicGift(id: string): Promise<PublicGift | undefined> {
  const db = await getDb();
  const { rows } = await db.query<PublicGift>(
    `SELECT ${PUBLIC_COLS} FROM gifts WHERE id = $1`,
    [id],
  );
  return rows[0];
}

// ─── Presentes (admin) ───────────────────────────────────────
export async function listAdminGifts(): Promise<AdminGift[]> {
  const db = await getDb();
  const { rows } = await db.query<AdminGift>(
    `SELECT g.*,
            r.guest_name  AS reserved_by_name,
            r.guest_phone AS reserved_by_phone,
            r.reserved_at AS reserved_at,
            r.expires_at  AS expires_at
     FROM gifts g
     LEFT JOIN reservations r
       ON r.gift_id = g.id AND r.state IN ('reserved','purchased')
     ORDER BY g.sort_order ASC, lower(g.name) ASC`,
  );
  return rows;
}

// ─── RESERVA ATÔMICA (uma única instrução) ───────────────────
export interface ReserveResult {
  token: string;
  expiresAt: string | null;
}

export async function reserveGift(
  giftId: string,
  name: string,
  phone: string | null,
): Promise<ReserveResult> {
  const db = await getDb();
  const exists = await db.query('SELECT 1 FROM gifts WHERE id = $1', [giftId]);
  if (!exists.rows.length) {
    throw new ReservationError('not_found', 'Presente não encontrado.');
  }

  const event = await getEvent();
  const now = nowIso();
  let expiresAt: string | null = null;
  if (event.reservation_expiry_enabled && event.reservation_hours > 0) {
    expiresAt = new Date(Date.now() + event.reservation_hours * 3600_000).toISOString();
  }
  const token = makeToken();

  try {
    // O UPDATE condicional só afeta a linha se ainda estiver 'available';
    // o INSERT só acontece se o UPDATE afetou a linha. Atômico e à prova de corrida.
    const { rows } = await db.query<{ token: string }>(
      `WITH upd AS (
         UPDATE gifts SET status='reserved', updated_at=$2
         WHERE id=$1 AND status='available'
         RETURNING id
       )
       INSERT INTO reservations
         (id, gift_id, guest_name, guest_phone, token, state, reserved_at, expires_at)
       SELECT $3, id, $4, $5, $6, 'reserved', $2, $7 FROM upd
       RETURNING token`,
      [giftId, now, makeId(), name, phone, token, expiresAt],
    );
    if (!rows.length) {
      throw new ReservationError(
        'unavailable',
        'Este presente já foi reservado por outra pessoa.',
      );
    }
    return { token: rows[0].token, expiresAt };
  } catch (err) {
    if (err instanceof ReservationError) throw err;
    const msg = String((err as Error)?.message ?? '');
    if (msg.includes('uniq_active_reservation') || msg.toLowerCase().includes('unique')) {
      throw new ReservationError(
        'unavailable',
        'Este presente já foi reservado por outra pessoa.',
      );
    }
    throw err;
  }
}

export async function getReservationByToken(
  token: string,
): Promise<Reservation | undefined> {
  const db = await getDb();
  const { rows } = await db.query<Reservation>(
    'SELECT * FROM reservations WHERE token = $1',
    [token],
  );
  return rows[0];
}

export async function markPurchased(token: string): Promise<string> {
  const db = await getDb();
  const now = nowIso();
  const { rows } = await db.query<{ id: string }>(
    `WITH r AS (
       UPDATE reservations SET state='purchased', purchased_at=$2
       WHERE token=$1 AND state IN ('reserved','purchased')
       RETURNING gift_id
     )
     UPDATE gifts SET status='purchased', updated_at=$2
     WHERE id IN (SELECT gift_id FROM r)
     RETURNING id`,
    [token, now],
  );
  if (!rows.length) {
    const res = await getReservationByToken(token);
    if (!res) throw new ReservationError('not_found', 'Reserva não encontrada.');
    throw new ReservationError('unavailable', 'Esta reserva não está mais ativa.');
  }
  return rows[0].id;
}

export async function cancelReservation(token: string): Promise<string> {
  const db = await getDb();
  const res = await getReservationByToken(token);
  if (!res) throw new ReservationError('not_found', 'Reserva não encontrada.');
  const now = nowIso();
  if (res.state === 'cancelled' || res.state === 'expired') return res.gift_id;
  await db.query(
    `UPDATE reservations SET state='cancelled', cancelled_at=$2 WHERE id=$1`,
    [res.id, now],
  );
  await db.query(`UPDATE gifts SET status='available', updated_at=$2 WHERE id=$1`, [
    res.gift_id,
    now,
  ]);
  return res.gift_id;
}

export async function adminRelease(giftId: string): Promise<void> {
  const db = await getDb();
  const now = nowIso();
  await db.query(
    `UPDATE reservations SET state='cancelled', cancelled_at=$2
     WHERE gift_id=$1 AND state IN ('reserved','purchased')`,
    [giftId, now],
  );
  await db.query(`UPDATE gifts SET status='available', updated_at=$2 WHERE id=$1`, [
    giftId,
    now,
  ]);
}

/** Expira reservas vencidas; retorna os ids de presentes liberados. */
export async function expireReservations(): Promise<string[]> {
  const db = await getDb();
  const now = nowIso();
  const { rows } = await db.query<{ id: string }>(
    `WITH exp AS (
       UPDATE reservations SET state='expired', cancelled_at=$1
       WHERE state='reserved' AND expires_at IS NOT NULL AND expires_at < $1
       RETURNING gift_id
     )
     UPDATE gifts SET status='available', updated_at=$1
     WHERE id IN (SELECT gift_id FROM exp) AND status='reserved'
     RETURNING id`,
    [now],
  );
  return rows.map((r) => r.id);
}
