import { buildApp } from './app';
import { config } from './config';
import { runMigrations } from './db';
import { expireReservations } from './repo';

// Entrada para desenvolvimento/execução local (usa PGlite se não houver DATABASE_URL).
async function main() {
  await runMigrations();
  const app = await buildApp();

  // Job de expiração local (em produção serverless isso roda "na leitura" de /api/gifts).
  const timer = setInterval(() => {
    expireReservations().catch(() => {});
  }, 60_000);
  timer.unref();

  await app.listen({ port: config.port, host: '0.0.0.0' });
  // eslint-disable-next-line no-console
  console.log(`\n  🍃  Chá de Panela — API em http://localhost:${config.port}\n`);
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Falha ao iniciar o servidor:', err);
  process.exit(1);
});
