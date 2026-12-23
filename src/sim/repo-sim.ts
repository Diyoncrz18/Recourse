// 02-model-data.md bagian 5 dan 6, 03-kontrak-api.md bagian B. Setiap kueri disaring dengan toko simulasinya.
import { randomBytes } from 'node:crypto';
import { and, arrayOverlaps, asc, desc, eq, inArray, ne, or, sql } from 'drizzle-orm';
import * as z from 'zod';
import { GalatApi } from '@/bersama/galat';
import { SkemaBarisPelacakan, SkemaBarisPencairan, SkemaKlaim, SkemaPesanan } from '@/bersama/tipe-pasar';
import type { BadanBanding, BadanKlaim, BarisPelacakan, BarisPencairan, KejadianWebhook, Klaim, Pesanan } from '@/bersama/tipe-pasar';
import { simJam, simKlaim, simPelacakan, simPencairan, simPesanan, simRetur, simToko } from '@/db/skema';
import type { Db } from '@/db/tipe';
import { BENIH_BAWAAN, T0_BAWAAN, bangunDataBenih } from '@/sim/benih';
import { hashKunci } from '@/sim/otentikasi';
import { catatPutusan, ikutJamToko, kejadian, kunciToko, putusanPanel } from '@/sim/klaim';
import type { BarisKlaim, PilihanPanel } from '@/sim/klaim';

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
  }).catch(() => {
    // Galat Drizzle memuat parameter INSERT, termasuk hash kunci dan token panel.
    throw new Error('Gagal menyimpan toko simulasi dan data benih.');
  });
  const urlPanel = appUrl.replace(/\/+$/, '') + '/pasarsim/masuk?token=' + tokenPanel;
  return { sim_toko_id: simTokoId, kunci_api: kunciApi, url_panel: urlPanel };
}

// Kunci API dan token panel tidak diganti, jadi Recourse tetap tersambung sesudah reset.
export async function resetToko(db: Db, simTokoId: string): Promise<void> {
  await db.transaction(async (tx) => {
    await kunciToko(tx, simTokoId);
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

export type IsiPanel = Awaited<ReturnType<typeof isiPanel>>;

// Paket yang sudah sampai hanya dihitung, karena panel tidak menampilkannya satu per satu.
export async function isiPanel(db: Db, simTokoId: string) {
  const [sekarang, paket, jumlahSampai, klaim] = await Promise.all([
    jamToko(db, simTokoId),
    // DISTINCT ON mengambil baris pelacakan terakhir tiap pesanan dalam satu kueri.
    db.selectDistinctOn([simPesanan.nomor], {
      nomor: simPesanan.nomor, nama_produk: simPesanan.nama_produk, jasa_kirim: simPesanan.jasa_kirim,
      status: simPesanan.status, estimasi_tiba: simPesanan.estimasi_tiba, kode: simPelacakan.kode,
    }).from(simPesanan).leftJoin(simPelacakan, eq(simPelacakan.sim_pesanan_id, simPesanan.id))
      .where(and(eq(simPesanan.sim_toko_id, simTokoId), ne(simPesanan.status, 'terkirim')))
      .orderBy(asc(simPesanan.nomor), desc(simPelacakan.waktu), desc(simPelacakan.id)),
    db.$count(simPesanan, and(eq(simPesanan.sim_toko_id, simTokoId), eq(simPesanan.status, 'terkirim'))),
    // Klaim bisa memuat beberapa nomor. Gambarnya memakai produk dari nomor pertama.
    db.select({
      id: simKlaim.id, nomor_pesanan: simKlaim.nomor_pesanan, nama_produk: simPesanan.nama_produk,
      nilai_diminta: simKlaim.nilai_diminta, bukti: simKlaim.bukti, status: simKlaim.status,
      nilai_disetujui: simKlaim.nilai_disetujui, status_banding: simKlaim.status_banding,
    }).from(simKlaim).innerJoin(simPesanan, and(
      eq(simPesanan.sim_toko_id, simKlaim.sim_toko_id), eq(simPesanan.nomor, sql`${simKlaim.nomor_pesanan}[1]`),
    )).where(and(eq(simKlaim.sim_toko_id, simTokoId), ne(simKlaim.status, 'dibatalkan')))
      .orderBy(asc(simKlaim.diajukan_pada), asc(simKlaim.id)),
  ]);
  return { sekarang, paket, jumlahSampai, klaim };
}

const keKlaim = (k: BarisKlaim) => SkemaKlaim.parse(keIso(k));
const milikToko = (toko: string, id: string) => and(eq(simKlaim.sim_toko_id, toko), eq(simKlaim.id, id));
export const klaimTidakDitemukan = () =>
  new GalatApi(404, 'KLAIM_TIDAK_DITEMUKAN', 'Klaim tidak ditemukan di toko ini.');

async function barisKlaim(db: Db, toko: string, id: string) {
  if (!z.uuid().safeParse(id).success) return null;
  const [k] = await db.select().from(simKlaim).where(milikToko(toko, id));
  return k ?? null;
}

export async function ambilKlaim(db: Db, toko: string, id: string): Promise<Klaim | null> {
  const k = await barisKlaim(db, toko, id);
  return k ? keKlaim(k) : null;
}

async function pastikanTanpaKlaimAktif(tx: Db, toko: string, nomor: string[]) {
  const [aktif] = await tx.select({ id: simKlaim.id }).from(simKlaim).where(and(
    eq(simKlaim.sim_toko_id, toko), arrayOverlaps(simKlaim.nomor_pesanan, nomor),
    or(inArray(simKlaim.status, ['menunggu', 'disetujui']), eq(simKlaim.status_banding, 'menunggu')),
  )).limit(1);
  if (aktif) throw new GalatApi(409, 'KLAIM_SUDAH_ADA', 'Pesanan sudah memiliki klaim aktif.');
}

export function buatKlaim(db: Db, toko: string, b: BadanKlaim): Promise<{ klaim: Klaim; baru: boolean }> {
  return ikutJamToko(db, toko, async (tx, sekarang) => {
    const [lama] = await tx.select().from(simKlaim).where(and(
      eq(simKlaim.sim_toko_id, toko), eq(simKlaim.kunci_idempotensi, b.kunci_idempotensi),
    ));
    if (lama) return { klaim: keKlaim(lama), baru: false };
    const pesanan = await tx.select({ nomor: simPesanan.nomor }).from(simPesanan).where(and(
      eq(simPesanan.sim_toko_id, toko), inArray(simPesanan.nomor, b.nomor_pesanan),
    ));
    if (pesanan.length !== b.nomor_pesanan.length) {
      throw new GalatApi(404, 'PESANAN_TIDAK_DITEMUKAN', 'Pesanan tidak ditemukan di toko ini.');
    }
    await pastikanTanpaKlaimAktif(tx, toko, b.nomor_pesanan);
    const [k] = await tx.insert(simKlaim).values({
      ...b, sim_toko_id: toko, status: 'menunggu', diajukan_pada: sekarang,
    }).returning();
    return { klaim: keKlaim(k), baru: true };
  });
}

function denganKlaim<T>(
  { db, toko, id }: { db: Db; toko: string; id: string },
  aksi: (tx: Db, k: BarisKlaim, sekarang: Date) => Promise<T>,
): Promise<T> {
  return ikutJamToko(db, toko, async (tx, sekarang) => {
    const k = await barisKlaim(tx, toko, id);
    if (!k) throw klaimTidakDitemukan();
    return aksi(tx, k, sekarang);
  });
}

export function batalkanKlaim(db: Db, toko: string, id: string): Promise<Klaim> {
  return denganKlaim({ db, toko, id }, async (tx, k) => {
    if (k.status === 'dibatalkan') return keKlaim(k);
    if (k.status !== 'menunggu') {
      throw new GalatApi(409, 'KLAIM_SUDAH_DIPUTUSKAN', 'Klaim sudah diputuskan dan tidak bisa dibatalkan.');
    }
    const [hasil] = await tx.update(simKlaim).set({ status: 'dibatalkan' }).where(milikToko(toko, id)).returning();
    return keKlaim(hasil);
  });
}

export function terimaTawaran(db: Db, toko: string, id: string): Promise<Klaim> {
  return denganKlaim({ db, toko, id }, async (tx, k, sekarang) => {
    if (k.status === 'disetujui') return keKlaim(k);
    if (k.status !== 'ditawar_sebagian') {
      throw new GalatApi(409, 'TIDAK_ADA_TAWARAN', 'Tidak ada tawaran sebagian untuk diterima.');
    }
    const putusan = { status: 'disetujui' as const, nilai_disetujui: k.nilai_disetujui, alasan: null };
    const [hasil] = await catatPutusan({ tx, toko, sekarang, daftar: [{ klaim: k, putusan }] });
    return keKlaim(hasil);
  });
}

export function ajukanBanding(db: Db, toko: string, id: string, b: BadanBanding): Promise<Klaim> {
  return denganKlaim({ db, toko, id }, async (tx, k) => {
    if (k.status_banding === 'menunggu') return keKlaim(k);
    if (k.status !== 'ditolak' || k.status_banding !== 'tidak_ada') {
      throw new GalatApi(409, 'BANDING_TIDAK_BERLAKU', 'Banding hanya berlaku sekali untuk klaim yang ditolak.');
    }
    await pastikanTanpaKlaimAktif(tx, toko, k.nomor_pesanan);
    const [hasil] = await tx.update(simKlaim).set({
      status_banding: 'menunggu', bukti: b.bukti, teks_banding: b.teks,
    }).where(milikToko(toko, id)).returning();
    return keKlaim(hasil);
  });
}

export function terapkanPutusan(db: Db, toko: string, id: string, p: PilihanPanel): Promise<KejadianWebhook> {
  return denganKlaim({ db, toko, id }, async (tx, k, sekarang) => {
    await catatPutusan({ tx, toko, sekarang, daftar: [{ klaim: k, putusan: putusanPanel(k, p) }] });
    const jenis = k.status_banding === 'menunggu' ? 'banding.diputuskan' : 'klaim.diputuskan';
    return kejadian({ toko, sekarang, jenis, data: { id_klaim: id } });
  });
}
