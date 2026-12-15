import { randomBytes, randomUUID } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { getTableName, is, sql } from 'drizzle-orm';
import { PgTable } from 'drizzle-orm/pg-core';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { isiAturan } from '@/db/aturan';
import * as skema from '@/db/skema';
import type { BarisToko, Db } from '@/db/tipe';

// PostgreSQL di memori, sudah dimigrasi dengan berkas yang sama seperti basis data produksi di Supabase,
// dan tabel aturan_klaim sudah terisi.
export async function dbUji(): Promise<Db> {
  const db = drizzle({ client: new PGlite(), schema: skema });
  await migrate(db, { migrationsFolder: './drizzle' });
  await isiAturan(db);
  return db;
}

export async function tokoUji(db: Db): Promise<BarisToko> {
  const [t] = await db.insert(skema.toko).values({
    nama: 'Toko Uji',
    jenis: 'pengunjung',
    token_sesi: randomBytes(32).toString('hex'),
    sim_toko_id: randomUUID(),
    sim_kunci_api: randomBytes(16).toString('hex'),
    sim_url_panel: '/pasarsim/masuk/uji',
  }).returning();
  return t;
}

// aturan_klaim dibiarkan karena isinya data benih yang dibaca semua uji.
export async function kosongkan(db: Db): Promise<void> {
  const tabel = Object.values(skema)
    .filter((t) => is(t, PgTable) && t !== skema.aturanKlaim)
    .map((t) => `"${getTableName(t as PgTable)}"`);
  await db.execute(sql.raw(`TRUNCATE ${tabel.join(', ')} RESTART IDENTITY CASCADE`));
}
