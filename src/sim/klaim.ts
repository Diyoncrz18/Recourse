import { randomUUID } from 'node:crypto';
import { and, eq, inArray, sql } from 'drizzle-orm';
import { gantiRugiPaketHilang } from '@/bersama/aturan';
import { GalatApi } from '@/bersama/galat';
import { SkemaAlasanPenolakan } from '@/bersama/tipe-pasar';
import type { KejadianWebhook, Klaim } from '@/bersama/tipe-pasar';
import { muatAturan } from '@/db/aturan';
import { simJam, simKlaim, simPencairan, simPesanan, simToko } from '@/db/skema';
import type { Db } from '@/db/tipe';
import { aturanPesanan } from '@/sim/keputusan-klaim';

export type BarisKlaim = typeof simKlaim.$inferSelect;
export type PilihanPanel = { hasil: 'setujui' | 'sebagian' | 'tolak'; nilai?: number; alasan?: string };
export type Putusan = {
  status: Extract<Klaim['status'], 'disetujui' | 'ditolak' | 'ditawar_sebagian'>;
  nilai_disetujui: number | null;
  alasan: string | null;
};
export type PerubahanKlaim = { klaim: BarisKlaim; putusan: Putusan };

// Kunci induk lebih dulu seperti DELETE CASCADE. Baris ini juga ada sebelum klaim pertama.
export async function kunciToko(tx: Db, simTokoId: string) {
  const [toko] = await tx.select({ id: simToko.id }).from(simToko).where(eq(simToko.id, simTokoId)).for('no key update');
  return toko;
}

export function ikutJamToko<T>(
  db: Db, simTokoId: string, kerja: (tx: Db, sekarang: Date) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    if (!await kunciToko(tx, simTokoId)) {
      throw new GalatApi(401, 'KUNCI_SALAH', 'Toko sudah dihapus. Kunci tidak berlaku lagi.');
    }
    // Baca jam sesudah menunggu transaksi sebelumnya agar tidak memakai waktu lama.
    const [jam] = await tx.select().from(simJam).where(eq(simJam.sim_toko_id, simTokoId));
    if (!jam) throw new Error('Jam toko simulasi tidak ditemukan.');
    return kerja(tx, jam.sekarang);
  });
}

type KejadianToko = Pick<KejadianWebhook, 'jenis' | 'data'> & { toko: string; sekarang: Date };

export function kejadian({ toko, sekarang, jenis, data }: KejadianToko): KejadianWebhook {
  return { id: randomUUID(), sim_toko_id: toko, waktu_sim: sekarang.toISOString(), jenis, data };
}

// Panel boleh memaksakan hasil. Keputusan otomatis tetap tunduk pada plafon di 03 bagian C.3.
export function putusanPanel(k: BarisKlaim, p: PilihanPanel): Putusan {
  const banding = k.status_banding === 'menunggu';
  if (k.status !== 'menunggu' && !banding) {
    throw new GalatApi(409, 'TIDAK_ADA_YANG_DIPUTUSKAN', 'Klaim atau banding sudah diputuskan.');
  }
  if (p.hasil === 'setujui') return { status: 'disetujui', nilai_disetujui: k.nilai_diminta, alasan: null };
  if (p.hasil === 'tolak') {
    const alasan = SkemaAlasanPenolakan.safeParse(p.alasan);
    if (!alasan.success) {
      throw new GalatApi(422, 'BADAN_TIDAK_SAH', 'Isi alasan penolakan sepanjang 5 sampai 300 karakter.');
    }
    return { status: 'ditolak', nilai_disetujui: null, alasan: alasan.data };
  }
  if (banding || !p.nilai || !Number.isInteger(p.nilai) || p.nilai < k.nomor_pesanan.length || p.nilai >= k.nilai_diminta) {
    throw new GalatApi(422, 'BADAN_TIDAK_SAH', 'Nilai tawaran tidak berlaku untuk klaim ini.');
  }
  return { status: 'ditawar_sebagian', nilai_disetujui: p.nilai, alasan: null };
}

function hasilAkhir({ klaim, putusan }: PerubahanKlaim, sekarang: Date): BarisKlaim {
  const hasilBanding = putusan.status === 'disetujui' ? 'dikabulkan' : 'ditolak';
  return {
    ...klaim, status: putusan.status, nilai_disetujui: putusan.nilai_disetujui,
    alasan_keputusan: putusan.alasan, diputuskan_pada: sekarang,
    status_banding: klaim.status_banding === 'menunggu' ? hasilBanding : klaim.status_banding,
  };
}

const sudahDibayar = () => new GalatApi(409, 'KLAIM_SUDAH_ADA', 'Pesanan sudah menerima ganti rugi.');

// Plafon terkecil dipenuhi dulu supaya setiap nomor mendapat bagian, termasuk saat nilai diminta kecil.
function bagiPembayaran(k: BarisKlaim, batas: Map<string, number>) {
  if (!k.nilai_disetujui || !k.diputuskan_pada) throw new Error('Nilai atau waktu keputusan klaim kosong.');
  const dicatatPada = k.diputuskan_pada;
  let sisa = k.nilai_disetujui;
  const paket = k.nomor_pesanan.map((nomor) => ({ nomor, plafon: batas.get(nomor) ?? sisa }));
  paket.sort((a, b) => a.plafon - b.plafon);
  return paket.map(({ nomor, plafon }, indeks) => {
    const tersisa = paket.length - indeks;
    const jumlah = tersisa === 1 ? sisa : Math.min(plafon, Math.floor(sisa / tersisa));
    sisa -= jumlah;
    return {
      sim_toko_id: k.sim_toko_id, id_klaim: k.id, nomor_pesanan: nomor, jenis: 'ganti_rugi', jumlah,
      keterangan: 'Ganti rugi paket hilang', dicatat_pada: dicatatPada,
    };
  });
}

async function bayarKlaim(db: Db, simTokoId: string, daftar: BarisKlaim[]) {
  const nomor = daftar.flatMap((k) => k.nomor_pesanan);
  const [ada] = await db.select({ id: simPencairan.id }).from(simPencairan).where(and(
    eq(simPencairan.sim_toko_id, simTokoId), eq(simPencairan.jenis, 'ganti_rugi'),
    inArray(simPencairan.nomor_pesanan, nomor),
  )).limit(1);
  if (ada || new Set(nomor).size !== nomor.length) throw sudahDibayar();

  const batas = new Map<string, number>();
  if (daftar.some((k) => k.nomor_pesanan.length > 1)) {
    const aturan = await muatAturan(db);
    const pesanan = await db.select().from(simPesanan).where(and(
      eq(simPesanan.sim_toko_id, simTokoId), inArray(simPesanan.nomor, nomor),
    ));
    for (const p of pesanan) batas.set(p.nomor, gantiRugiPaketHilang(aturanPesanan(p, aturan), p).nilai);
  }
  await db.insert(simPencairan).values(daftar.flatMap((k) => bagiPembayaran(k, batas)));
}

// Semua pemanggil mengunci baris toko sampai perubahan status dan pencairan selesai bersama.
export async function catatPutusan({ tx, toko, sekarang, daftar }: {
  tx: Db; toko: string; sekarang: Date; daftar: PerubahanKlaim[];
}): Promise<BarisKlaim[]> {
  if (!daftar.length) return [];
  const hasil = daftar.map((p) => hasilAkhir(p, sekarang));
  const bayar = hasil.filter((k) => k.status === 'disetujui');
  if (bayar.length) await bayarKlaim(tx, toko, bayar);
  // Satu kueri untuk seluruh keputusan toko, tanpa menimpa data pengajuan dan bukti.
  const nilai = hasil.map((k) => sql`(${k.id}::uuid, ${k.status}::text, ${k.nilai_disetujui}::integer,
    ${k.alasan_keputusan}::text, ${k.status_banding}::text)`);
  await tx.update(simKlaim).set({
    status: sql`hasil.status`, nilai_disetujui: sql`hasil.nilai`, alasan_keputusan: sql`hasil.alasan`,
    status_banding: sql`hasil.banding`, diputuskan_pada: sekarang,
  }).from(sql`(values ${sql.join(nilai, sql`, `)}) as hasil(id, status, nilai, alasan, banding)`)
    .where(and(eq(simKlaim.sim_toko_id, toko), eq(simKlaim.id, sql`hasil.id`)));
  return hasil;
}
