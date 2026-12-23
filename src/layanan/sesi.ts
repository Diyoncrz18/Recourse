import { createHash, randomBytes } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { HARI_MS } from '@/bersama/aturan';
import { GalatApi } from '@/bersama/galat';
import type { JenisToko } from '@/bersama/nilai';
import { db } from '@/db/klien';
import { toko } from '@/db/skema';
import type { BarisToko, Db } from '@/db/tipe';
import { alamatAplikasi } from '@/layanan/lingkungan';
import { adminBuatToko, adminHapusToko } from '@/layanan/pasar-klien';

export const NAMA_KUKI = 'recourse_sesi';

export async function tokoDariSesi(): Promise<BarisToko | null> {
  const token = (await cookies()).get(NAMA_KUKI)?.value;
  if (!token || !/^[0-9a-f]{64}$/.test(token)) return null;
  try {
    const [t] = await db.select().from(toko).where(eq(toko.token_sesi, token));
    if (!t) return null;
    if (t.jenis === 'pengunjung' && (!t.kedaluwarsa_pada || Date.now() > t.kedaluwarsa_pada.getTime())) return null;
    return t;
  } catch {
    // Drizzle menyertakan parameter kueri, termasuk token sesi, di pesan galat.
    throw new Error('Gagal membaca sesi toko.');
  }
}

export async function wajibToko(): Promise<BarisToko> {
  const t = await tokoDariSesi();
  if (!t) throw new GalatApi(401, 'BELUM_MASUK', 'Sesi tidak ditemukan atau sudah berakhir. Silakan masuk lagi.');
  return t;
}

export async function tokoDariSim(basis: Db, idSim: string): Promise<BarisToko | undefined> {
  const [t] = await basis.select().from(toko).where(eq(toko.sim_toko_id, idSim));
  return t;
}

async function bersihkanTokoSim(idSim: string): Promise<void> {
  try {
    await adminHapusToko(idSim);
  } catch {
    console.error('Gagal membersihkan toko simulasi yang belum terpasang.');
  }
}

// Untuk pemasangan yang gagal sesudah tokonya tersimpan, supaya tidak ada toko yatim di kedua sisi.
export async function hapusTokoDemo(basis: Db, t: BarisToko): Promise<void> {
  await basis.delete(toko).where(eq(toko.id, t.id));
  await bersihkanTokoSim(t.sim_toko_id);
}

async function periksaPemasangan(basis: Db, idSim: string, calon?: BarisToko): Promise<BarisToko> {
  let terpasang: BarisToko | undefined;
  try {
    terpasang = await tokoDariSim(basis, idSim);
  } catch {
    throw new Error('Status pemasangan belum diketahui. Toko simulasi tidak dihapus.');
  }

  // Konfirmasi COMMIT bisa hilang. Hanya sesi yang dibuat permintaan ini boleh dipulihkan.
  if (terpasang && terpasang.token_sesi === calon?.token_sesi) return terpasang;
  if (!terpasang && !calon) await bersihkanTokoSim(idSim);
  throw new Error('Gagal menyimpan toko demo.');
}

export async function buatTokoDemo(
  basis: Db, jenis: JenisToko, opsi: { nama?: string; kodeAkses?: string } = {},
): Promise<BarisToko> {
  const nama = opsi.nama ?? 'Toko Rotan Jaya';
  const kode = jenis === 'tetap' && opsi.kodeAkses ? createHash('sha256').update(opsi.kodeAkses).digest('hex') : null;
  const sim = await adminBuatToko({ nama, url_webhook: alamatAplikasi() + '/api/webhook/pasarsim' });
  const dibuat = new Date();
  let baru: BarisToko | undefined;
  try {
    // Transaksi menahan COMMIT sampai INSERT mengembalikan calon pemilik sesi.
    await basis.transaction(async (tx) => {
      [baru] = await tx.insert(toko).values({
        nama, jenis, kode_akses_hash: kode, token_sesi: randomBytes(32).toString('hex'),
        sim_toko_id: sim.sim_toko_id, sim_kunci_api: sim.kunci_api, sim_url_panel: sim.url_panel,
        dibuat_pada: dibuat, kedaluwarsa_pada: jenis === 'pengunjung' ? new Date(dibuat.getTime() + HARI_MS) : null,
      }).onConflictDoNothing({ target: toko.sim_toko_id }).returning();
    });
  } catch {
    return periksaPemasangan(basis, sim.sim_toko_id, baru);
  }
  // Jangan menghapus toko simulasi yang sudah terpasang bila PasarSim mengulang ID.
  if (!baru) throw new Error('Toko simulasi sudah terpasang.');
  return baru;
}
