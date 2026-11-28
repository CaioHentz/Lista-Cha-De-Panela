import 'dotenv/config';
import path from 'node:path';

const root = path.resolve(__dirname, '..');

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
  blobToken: process.env.BLOB_READ_WRITE_TOKEN ?? '',
  // Caminhos em disco (uso local)
  dataDir: path.join(root, 'data'),
  uploadsDir: path.join(root, 'uploads'),
};

export const COOKIE_NAME = 'cha_admin';
