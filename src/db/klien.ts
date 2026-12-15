import { attachDatabasePool } from '@vercel/functions';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as skema from '@/db/skema';
import type { Db } from '@/db/tipe';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
// Vercel menutup koneksi menganggur sebelum fungsi dibekukan, supaya pool tidak bocor.
attachDatabasePool(pool);
export const db: Db = drizzle({ client: pool, schema: skema });
