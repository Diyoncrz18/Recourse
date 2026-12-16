import { attachDatabasePool } from '@vercel/functions';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as skema from '@/db/skema';
import type { Db } from '@/db/tipe';

// Batas waktu supaya basis data yang diam berujung galat (503 di /api/kesehatan), bukan menggantung.
// connectionTimeoutMillis untuk menyambung, query_timeout untuk kueri di koneksi yang sudah terbuka.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 5000,
  query_timeout: 10_000,
});
// Tanpa ini, koneksi menganggur yang putus menjadi uncaughtException.
// Catat pesannya saja: pg-pool menempelkan objek klien (host, pengguna) ke galat ini.
pool.on('error', (e) => console.error('Koneksi basis data menganggur putus:', e.message));
// Vercel menutup koneksi menganggur sebelum fungsi dibekukan, supaya pool tidak bocor.
attachDatabasePool(pool);
export const db: Db = drizzle({ client: pool, schema: skema });
