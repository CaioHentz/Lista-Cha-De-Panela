import path from 'node:path';
import fs from 'node:fs';
import { config } from './config';

// ─────────────────────────────────────────────────────────────
// Camada de banco agnóstica: Postgres (Neon) em produção,
// PGlite (Postgres em processo) no desenvolvimento/local.
// Ambos expõem query(sql,params) -> { rows, rowCount }.
// ─────────────────────────────────────────────────────────────

export interface QueryResult<T = any> {
  rows: T[];
  rowCount: number;
}

export interface Db {
  query<T = any>(sql: string, params?: unknown[]): Promise<QueryResult<T>>;
}

let dbImpl: Db | null = null;

async function createDb(): Promise<Db> {
  if (config.databaseUrl) {
    // Produção / Neon (driver serverless, API compatível com node-postgres)
    const { Pool, neonConfig } = await import('@neondatabase/serverless');
    // Node (< 22) não tem WebSocket global; o Pool do Neon precisa de um.
    if (!(globalThis as any).WebSocket) {
      const ws = (await import('ws')).default;
      (neonConfig as any).webSocketConstructor = ws;
    }
    const pool = new Pool({ connectionString: config.databaseUrl });
    return {
      async query(text, params = []) {
        const r: any = await pool.query(text, params);
        return { rows: r.rows as any[], rowCount: r.rowCount ?? r.rows.length };
      },
    };
  }
  // Local / testes — PGlite (persistente em disco)
  const { PGlite } = await import('@electric-sql/pglite');
  fs.mkdirSync(config.dataDir, { recursive: true });
  const pg = new PGlite(path.join(config.dataDir, 'pg'));
  return {
    async query(text, params = []) {
      const r: any = await pg.query(text, params);
      return { rows: r.rows as any[], rowCount: r.affectedRows ?? r.rows.length };
    },
  };
}

export async function getDb(): Promise<Db> {
  if (!dbImpl) dbImpl = await createDb();
  return dbImpl;
}

export function nowIso(): string {
  return new Date().toISOString();
}

// ─── Schema (Postgres) ───────────────────────────────────────
const DDL: string[] = [
  `CREATE TABLE IF NOT EXISTS event (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    couple TEXT NOT NULL,
    event_date TEXT NOT NULL,
    event_time TEXT,
    venue_name TEXT,
    address TEXT,
    maps_url TEXT,
    hero_title TEXT,
    hero_text TEXT,
    invite_text TEXT,
    reservation_hours INTEGER NOT NULL DEFAULT 72,
    reservation_expiry_enabled INTEGER NOT NULL DEFAULT 1,
    allow_companions INTEGER NOT NULL DEFAULT 1,
    max_companions INTEGER NOT NULL DEFAULT 5,
    feature_rsvp INTEGER NOT NULL DEFAULT 1,
    feature_gifts INTEGER NOT NULL DEFAULT 1,
    feature_messages INTEGER NOT NULL DEFAULT 1,
    feature_gallery INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS gifts (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL DEFAULT 'Outros',
    image_url TEXT,
    link TEXT,
    note TEXT,
    price DOUBLE PRECISION,
    status TEXT NOT NULL DEFAULT 'available',
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_gifts_category ON gifts(category)`,
  `CREATE INDEX IF NOT EXISTS idx_gifts_status ON gifts(status)`,
  `CREATE TABLE IF NOT EXISTS reservations (
    id TEXT PRIMARY KEY,
    gift_id TEXT NOT NULL REFERENCES gifts(id) ON DELETE CASCADE,
    guest_name TEXT NOT NULL,
    guest_phone TEXT,
    token TEXT NOT NULL UNIQUE,
    state TEXT NOT NULL DEFAULT 'reserved',
    reserved_at TEXT NOT NULL,
    expires_at TEXT,
    purchased_at TEXT,
    cancelled_at TEXT
  )`,
  // Garantia no banco: no máximo UMA reserva ativa por presente.
  `CREATE UNIQUE INDEX IF NOT EXISTS uniq_active_reservation
     ON reservations(gift_id) WHERE state IN ('reserved','purchased')`,
  `CREATE INDEX IF NOT EXISTS idx_res_state_expires ON reservations(state, expires_at)`,
  `CREATE TABLE IF NOT EXISTS guests (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT,
    attending INTEGER NOT NULL,
    companions INTEGER NOT NULL DEFAULT 0,
    message TEXT,
    token TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    body TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_messages_status ON messages(status)`,
  `CREATE TABLE IF NOT EXISTS photos (
    id TEXT PRIMARY KEY,
    url TEXT NOT NULL,
    caption TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  )`,
];

export async function runMigrations(): Promise<void> {
  const db = await getDb();
  for (const stmt of DDL) await db.query(stmt);
  await seedEventDefaults();
}

async function seedEventDefaults(): Promise<void> {
  const db = await getDb();
  const { rows } = await db.query('SELECT id FROM event WHERE id = 1');
  if (rows.length) return;
  await db.query(
    `INSERT INTO event (
      id, couple, event_date, event_time, venue_name, address, maps_url,
      hero_title, hero_text, invite_text, updated_at
    ) VALUES (1,$1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
    [
      'Caio & Bruna',
      '2027-01-31',
      null,
      'Espaço Menegol',
      'R. Nestor de Moraes, 500 - Lomba da Palmeira, Sapucaia do Sul - RS, 93224-710',
      'https://www.google.com/maps/search/?api=1&query=' +
        encodeURIComponent(
          'Espaço Menegol, R. Nestor de Moraes, 500 - Lomba da Palmeira, Sapucaia do Sul - RS, 93224-710',
        ),
      'Uma nova casa, uma nova história.',
      'Estamos preparando nosso cantinho e queremos celebrar essa nova fase ao lado de pessoas especiais. Uma nova casa, uma nova história e muitos momentos para compartilhar.',
      'Com muito carinho, convidamos você para celebrar um momento especial com a gente!',
      nowIso(),
    ],
  );
}
