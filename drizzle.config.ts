import { existsSync } from 'node:fs';
import { defineConfig } from 'drizzle-kit';

// drizzle-kit tidak membaca .env.local sendiri, padahal db:migrasi butuh DATABASE_URL_UNPOOLED dari sana.
if (existsSync('.env.local')) process.loadEnvFile('.env.local');

export default defineConfig({
  out: './drizzle',
  schema: './src/db/skema.ts',
  dialect: 'postgresql',
  dbCredentials: { url: process.env.DATABASE_URL_UNPOOLED! },
});
