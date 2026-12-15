import { attachDatabasePool } from '@vercel/functions';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as skema from '@/db/skema';
import type { Db } from '@/db/tipe';

// Batas waktu supaya basis data yang diam berujung galat (503 di /api/kesehatan), bukan menggantung.
const pool = new Pool({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 5000 });
// Tanpa ini, koneksi menganggur yang putus menjadi uncaughtException.
pool.on('error', (e) => console.error(e));
// Vercel menutup koneksi menganggur sebelum fungsi dibekukan, supaya pool tidak bocor.
attachDatabasePool(pool);
export const db: Db = drizzle({ client: pool, schema: skema });
