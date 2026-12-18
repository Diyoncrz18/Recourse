// 02-model-data.md bagian 5 dan 6, 03-kontrak-api.md bagian B. Setiap kueri disaring dengan toko simulasinya.
import { randomBytes } from 'node:crypto';
import { and, asc, desc, eq } from 'drizzle-orm';
import { SkemaBarisPelacakan, SkemaBarisPencairan, SkemaPesanan } from '@/bersama/tipe-pasar';
import type { BarisPelacakan, BarisPencairan, Pesanan } from '@/bersama/tipe-pasar';
import { simJam, simKlaim, simPelacakan, simPencairan, simPesanan, simRetur, simToko } from '@/db/skema';
import type { Db } from '@/db/tipe';
import { BENIH_BAWAAN, T0_BAWAAN, bangunDataBenih } from '@/sim/benih';
import { hashKunci } from '@/sim/otentikasi';

// Baris tabel ke bentuk API: waktu menjadi teks ISO, lalu parse membuang kolom di luar kontrak (id, sim_toko_id, macet).
const keIso = (baris: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(baris).map(([k, v]) => [k, v instanceof Date ? v.toISOString() : v]));

async function isiBenih(db: Db, simTokoId: string): Promise<void> {
  const d = bangunDataBenih(T0_BAWAAN, BENIH_BAWAAN);
  const tersimpan = await db.insert(simPesanan).values(d.pesanan.map((p) => ({ ...p, sim_toko_id: simTokoId })))
    .returning({ id: simPesanan.id, nomor: simPesanan.nomor });
  const idPesanan = new Map(tersimpan.map((p) => [p.nomor, p.id]));
  const idDari = (nomor: string) => {
    const id = idPesanan.get(nomor);
    if (!id) throw new Error(`Pelacakan benih menunjuk pesanan ${nomor} yang tidak ada`);
    return id;
  };
  await db.insert(simPelacakan).values(d.pelacakan.map(({ nomor_pesanan, ...b }) => ({ ...b, sim_pesanan_id: idDari(nomor_pesanan) })));
  await db.insert(simPencairan).values(d.pencairan.map((b) => ({ ...b, sim_toko_id: simTokoId })));
  await db.insert(simRetur).values(d.retur.map((r) => ({ ...r, sim_toko_id: simTokoId })));
}

export async function buatToko(
  db: Db, b: { nama: string; url_webhook: string }, appUrl: string,
): Promise<{ sim_toko_id: string; kunci_api: string; url_panel: string }> {
  const kunciApi = `ps_${randomBytes(24).toString('hex')}`;
  const tokenPanel = randomBytes(32).toString('hex');
  const simTokoId = await db.transaction(async (tx) => {
    const [t] = await tx.insert(simToko)
      .values({ ...b, kunci_api_hash: hashKunci(kunciApi), token_panel: tokenPanel, benih: BENIH_BAWAAN })
      .returning({ id: simToko.id });
    await tx.insert(simJam).values({ sim_toko_id: t.id, sekarang: T0_BAWAAN });
    await isiBenih(tx, t.id);
    return t.id;
  });
  return { sim_toko_id: simTokoId, kunci_api: kunciApi, url_panel: `${appUrl}/pasarsim/masuk?token=${tokenPanel}` };
}

// Kunci API dan token panel tidak diganti, jadi Recourse tetap tersambung sesudah reset.
export async function resetToko(db: Db, simTokoId: string): Promise<void> {
  await db.transaction(async (tx) => {
    // sim_pelacakan ikut terhapus lewat pesanannya.
    await tx.delete(simPesanan).where(eq(simPesanan.sim_toko_id, simTokoId));
    await tx.delete(simPencairan).where(eq(simPencairan.sim_toko_id, simTokoId));
    await tx.delete(simRetur).where(eq(simRetur.sim_toko_id, simTokoId));
    await tx.delete(simKlaim).where(eq(simKlaim.sim_toko_id, simTokoId));
    await tx.update(simJam).set({ sekarang: T0_BAWAAN }).where(eq(simJam.sim_toko_id, simTokoId));
    await isiBenih(tx, simTokoId);
  });
}

// Tabel sim_ lain ikut terhapus lewat ON DELETE CASCADE.
export async function hapusToko(db: Db, simTokoId: string): Promise<void> {
  await db.delete(simToko).where(eq(simToko.id, simTokoId));
}

export async function jamToko(db: Db, simTokoId: string): Promise<Date> {
  const [j] = await db.select({ sekarang: simJam.sekarang }).from(simJam).where(eq(simJam.sim_toko_id, simTokoId));
  if (!j) throw new Error(`Toko simulasi ${simTokoId} tidak punya jam`);
  return j.sekarang;
}

export async function daftarPesanan(db: Db, simTokoId: string): Promise<Pesanan[]> {
  const baris = await db.select().from(simPesanan).where(eq(simPesanan.sim_toko_id, simTokoId))
    .orderBy(desc(simPesanan.dibuat_pada), desc(simPesanan.nomor));
  return baris.map((b) => SkemaPesanan.parse(keIso(b)));
}

export async function ambilPesanan(db: Db, simTokoId: string, nomor: string): Promise<Pesanan | null> {
  const [b] = await db.select().from(simPesanan)
    .where(and(eq(simPesanan.sim_toko_id, simTokoId), eq(simPesanan.nomor, nomor)));
  return b ? SkemaPesanan.parse(keIso(b)) : null;
}

// null berarti pesanannya tidak ada. Pesanan yang belum dijemput kurir menghasilkan daftar kosong.
export async function daftarPelacakan(db: Db, simTokoId: string, nomor: string): Promise<BarisPelacakan[] | null> {
  const [p] = await db.select({ id: simPesanan.id }).from(simPesanan)
    .where(and(eq(simPesanan.sim_toko_id, simTokoId), eq(simPesanan.nomor, nomor)));
  if (!p) return null;
  // diantar dan terkirim bisa berwaktu sama, jadi id menjaga urutan sisipnya.
  const baris = await db.select({
    waktu: simPelacakan.waktu, kode: simPelacakan.kode, lokasi: simPelacakan.lokasi, keterangan: simPelacakan.keterangan,
  }).from(simPelacakan).where(eq(simPelacakan.sim_pesanan_id, p.id)).orderBy(asc(simPelacakan.waktu), asc(simPelacakan.id));
  return baris.map((b) => SkemaBarisPelacakan.parse(keIso(b)));
}

export async function daftarPencairan(db: Db, simTokoId: string, nomorPesanan?: string): Promise<BarisPencairan[]> {
  const baris = await db.select().from(simPencairan)
    .where(and(
      eq(simPencairan.sim_toko_id, simTokoId),
      nomorPesanan === undefined ? undefined : eq(simPencairan.nomor_pesanan, nomorPesanan),
    ))
    .orderBy(asc(simPencairan.dicatat_pada), asc(simPencairan.id));
  return baris.map((b) => SkemaBarisPencairan.parse(keIso(b)));
}
