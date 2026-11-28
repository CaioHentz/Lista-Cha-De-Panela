import { getDb, nowIso, runMigrations } from './db';
import seedGifts from './seed-gifts-full.json';

interface SeedGift {
  id: string;
  name: string;
  description: string | null;
  category: string;
  image_url: string | null;
  link: string | null;
  note: string | null;
  price: number | null;
  status: string;
  sort_order: number;
}

async function seed() {
  await runMigrations();
  const db = await getDb();
  const force = process.argv.includes('--force');

  const count = Number(
    (await db.query<{ c: number }>('SELECT COUNT(*) AS c FROM gifts')).rows[0].c,
  );
  if (count > 0 && !force) {
    console.log(
      `Já existem ${count} presentes. Use "npm run db:setup" (ou seed -- --force) para recriar.`,
    );
    return;
  }
  if (force) {
    await db.query('DELETE FROM reservations');
    await db.query('DELETE FROM gifts');
    console.log('Presentes e reservas anteriores removidos (--force).');
  }

  const now = nowIso();
  const gifts = seedGifts as SeedGift[];
  for (const g of gifts) {
    await db.query(
      `INSERT INTO gifts (id, name, description, category, image_url, link, note, price, status, sort_order, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [g.id, g.name, g.description, g.category, g.image_url, g.link, g.note, g.price, g.status, g.sort_order, now, now],
    );
  }

  const { rows } = await db.query<{ category: string; c: number }>(
    'SELECT category, COUNT(*) AS c FROM gifts GROUP BY category ORDER BY COUNT(*) DESC',
  );
  console.log(`✓ ${gifts.length} presentes importados.`);
  for (const r of rows) console.log(`   - ${r.category}: ${r.c}`);
  const withImg = Number(
    (await db.query<{ c: number }>('SELECT COUNT(*) AS c FROM gifts WHERE image_url IS NOT NULL')).rows[0].c,
  );
  const withPrice = Number(
    (await db.query<{ c: number }>('SELECT COUNT(*) AS c FROM gifts WHERE price IS NOT NULL')).rows[0].c,
  );
  console.log(`   imagens: ${withImg} · preços: ${withPrice}`);
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Falha no seed:', err);
    process.exit(1);
  });
