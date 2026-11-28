import 'dotenv/config';
import path from 'node:path';

const root = path.resolve(__dirname, '..');

/**
 * Descobre o token do Vercel Blob. A Vercel pode criar a variável com um
 * prefixo personalizado (ex.: BLOB_READ_WRITE_TOKEN_READ_WRITE_TOKEN), então,
 * além do nome padrão, procuramos qualquer *_READ_WRITE_TOKEN cujo valor
 * tenha a cara de um token do Blob.
 */
function resolveBlobToken(): string {
  if (process.env.BLOB_READ_WRITE_TOKEN) return process.env.BLOB_READ_WRITE_TOKEN;
  for (const [key, val] of Object.entries(process.env)) {
    if (
      key.endsWith('READ_WRITE_TOKEN') &&
      typeof val === 'string' &&
      val.startsWith('vercel_blob_rw_')
    ) {
      return val;
    }
  }
  return '';
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isProd: (process.env.NODE_ENV ?? 'development') === 'production',
  adminPassword: process.env.ADMIN_PASSWORD ?? 'caiobruna2027',
  jwtSecret: process.env.JWT_SECRET ?? 'dev-insecure-secret-change-me',
  publicSiteUrl: process.env.PUBLIC_SITE_URL ?? 'http://localhost:5173',
  // Banco: se definido, usa Neon/Postgres; senão, PGlite local
  databaseUrl: process.env.DATABASE_URL ?? '',
  // Armazenamento de imagens: se definido, usa Vercel Blob; senão, disco local
  blobToken: resolveBlobToken(),
  // Caminhos em disco (uso local)
  dataDir: path.join(root, 'data'),
  uploadsDir: path.join(root, 'uploads'),
};

export const COOKIE_NAME = 'cha_admin';
