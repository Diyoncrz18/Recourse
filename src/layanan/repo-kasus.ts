import { and, eq, inArray } from 'drizzle-orm';
import * as z from 'zod';
import { GalatApi } from '@/bersama/galat';
import { STATUS_KASUS_AKHIR } from '@/bersama/nilai';
import type { StatusKasus } from '@/bersama/nilai';
import { kasus } from '@/db/skema';
import type { BarisKasus, Db } from '@/db/tipe';
import type { TemuanKasus } from '@/inti/detektor';

// null berarti kasus itu sudah ada, misalnya karena sinkronisasi lain lebih dulu.
export async function simpanTemuan(db: Db, tokoId: string, t: TemuanKasus, dibukaPada: Date): Promise<BarisKasus | null> {
  const { status_awal, ...isi } = t;
  const [baru] = await db.insert(kasus).values({
    ...isi, toko_id: tokoId, status: status_awal, dibuka_pada: dibukaPada,
    ditutup_pada: status_awal === 'terbuka' ? null : dibukaPada,
  }).onConflictDoNothing({ target: [kasus.toko_id, kasus.kunci_sumber] }).returning();
  return baru ?? null;
}

// 02-model-data.md bagian 8.1. false berarti pihak lain sudah lebih dulu mengubah statusnya.
export async function ubahStatusKasus(
  db: Db, id: string, dari: StatusKasus[], ke: StatusKasus, isi: Partial<BarisKasus> = {},
): Promise<boolean> {
  const berubah = await db.update(kasus).set({ ...isi, status: ke })
    .where(and(eq(kasus.id, id), inArray(kasus.status, dari))).returning({ id: kasus.id });
  return berubah.length > 0;
}

// Kasus yang belum selesai lebih dulu, lalu tenggat terdekat.
export function daftarKasus(db: Db, tokoId: string): Promise<BarisKasus[]> {
  return db.select().from(kasus).where(eq(kasus.toko_id, tokoId))
    .orderBy(inArray(kasus.status, [...STATUS_KASUS_AKHIR]), kasus.tenggat, kasus.kunci_sumber);
}

export async function kasusMilik(db: Db, tokoId: string, id: string): Promise<BarisKasus> {
  const [k] = z.uuid().safeParse(id).success
    ? await db.select().from(kasus).where(and(eq(kasus.id, id), eq(kasus.toko_id, tokoId))) : [];
  if (!k) throw new GalatApi(404, 'TIDAK_DITEMUKAN', 'Kasus tidak ditemukan.');
  return k;
}
