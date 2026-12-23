import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import type { StatusRun } from '@/bersama/nilai';
import { langkah, run } from '@/db/skema';
import type { BarisKasus, BarisLangkah, BarisRun, Db } from '@/db/tipe';

const STATUS_HIDUP: StatusRun[] = ['berjalan', 'menunggu_manusia', 'menunggu_pihak_luar'];

export function tulisLangkah(
  db: Db, runId: string, isi: Omit<typeof langkah.$inferInsert, 'run_id' | 'nomor'>,
): Promise<BarisLangkah> {
  return db.transaction(async (tx) => {
    // Baris run dikunci supaya dua penulis bersamaan tidak mengambil nomor yang sama.
    await tx.select({ id: run.id }).from(run).where(eq(run.id, runId)).for('update');
    const [{ nomor }] = await tx.select({ nomor: sql<number>`coalesce(max(${langkah.nomor}), 0) + 1` })
      .from(langkah).where(eq(langkah.run_id, runId));
    const [baru] = await tx.insert(langkah).values({ ...isi, run_id: runId, nomor }).returning();
    return baru;
  });
}

export function buatRun(db: Db, k: BarisKasus, model: string, pengantar: string): Promise<BarisRun> {
  return db.transaction(async (tx) => {
    const [baru] = await tx.insert(run).values({ kasus_id: k.id, toko_id: k.toko_id, status: 'berjalan', model }).returning();
    await tulisLangkah(tx, baru.id, { jenis: 'pengantar', giliran: 0, isi: { role: 'user', parts: [{ text: pengantar }] } });
    return baru;
  });
}

// Run yang sudah berakhir dibiarkan, jadi alasan akhir yang pertama tidak tertimpa.
export async function akhiriRun(
  db: Db, runId: string, status: 'selesai' | 'gagal', alasan: string | null, catatan: string,
): Promise<void> {
  await db.transaction(async (tx) => {
    const [akhir] = await tx.update(run).set({ status, alasan_akhir: alasan })
      .where(and(eq(run.id, runId), inArray(run.status, STATUS_HIDUP))).returning({ giliran: run.jumlah_giliran });
    if (akhir) await tulisLangkah(tx, runId, { jenis: 'catatan', giliran: akhir.giliran, hasil: { pesan: catatan } });
  });
}

export async function runHidup(db: Db, kasusId: string): Promise<BarisRun | null> {
  const [r] = await db.select().from(run).where(and(eq(run.kasus_id, kasusId), inArray(run.status, STATUS_HIDUP)));
  return r ?? null;
}

export async function statusRunTerakhir(db: Db, tokoId: string): Promise<Map<string, StatusRun>> {
  const baris = await db.selectDistinctOn([run.kasus_id], { kasus_id: run.kasus_id, status: run.status })
    .from(run).where(eq(run.toko_id, tokoId)).orderBy(run.kasus_id, desc(run.dibuat_pada));
  return new Map(baris.map((r) => [r.kasus_id, r.status]));
}
