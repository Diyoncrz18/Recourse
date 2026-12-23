import { and, eq, gte, isNotNull, sql } from 'drizzle-orm';
import type { SQL } from 'drizzle-orm';
import type { PgColumn } from 'drizzle-orm/pg-core';
import { HARI_MS } from '@/bersama/aturan';
import type { JenisKasus, JenisPersetujuan, JenisToko, StatusKasus, StatusRun } from '@/bersama/nilai';
import { kasus } from '@/db/skema';
import type { BarisToko, Db } from '@/db/tipe';
import type { Lingkungan } from '@/layanan/lingkungan';
import { daftarKasus } from '@/layanan/repo-kasus';
import { statusRunTerakhir } from '@/layanan/repo-run';

// 03-kontrak-api.md bagian A.4
export type RingkasKasus = {
  id: string; jenis: JenisKasus; nomor_pesanan: string[]; jasa_kirim: string;
  nilai_klaim: number | null; tenggat: string | null;
  status: StatusKasus; status_run: StatusRun | null;
};
export type Papan = {
  toko: { nama: string; jenis: JenisToko; url_panel: string };
  waktu_sim: string;
  uang: { ditemukan: number; diajukan: number; kembali: number; hangus: number };
  retur: { ditanggapi: number; lolos_otomatis: number };
  perlu_keputusan: { persetujuan_id: string; kasus_id: string; jenis: JenisPersetujuan; judul: string; tenggat: string | null }[];
  dikerjakan_sendiri: {
    kasus_id: string; aksi: string; ringkasan: string; mandat_nomor: number; waktu_sim: string; bisa_dibatalkan: boolean;
  }[];
  kasus: RingkasKasus[];
  ada_run_berjalan: boolean;
};

const jumlah = (kolom: PgColumn, syarat: SQL) =>
  sql`coalesce(sum(${kolom}) filter (where ${syarat}), 0)::bigint`.mapWith(Number);
const banyak = (status: StatusKasus) =>
  sql`count(*) filter (where ${and(eq(kasus.jenis, 'retur'), eq(kasus.status, status))})`.mapWith(Number);

// Enam angka di 02-model-data.md bagian 9, dari kasus yang dibuka dalam 30 hari simulasi terakhir.
async function hitungAngka(db: Db, tokoId: string, waktuSim: Date) {
  const [a] = await db.select({
    ditemukan: jumlah(kasus.nilai_klaim, eq(kasus.jenis, 'paket_hilang')),
    diajukan: jumlah(kasus.nilai_klaim, isNotNull(kasus.diajukan_pada)),
    kembali: jumlah(kasus.nilai_kembali, eq(kasus.status, 'dana_masuk')),
    hangus: jumlah(kasus.nilai_klaim, eq(kasus.status, 'hangus')),
    ditanggapi: banyak('ditanggapi'),
    lolos_otomatis: banyak('lolos_otomatis'),
  }).from(kasus).where(and(eq(kasus.toko_id, tokoId), gte(kasus.dibuka_pada, new Date(waktuSim.getTime() - 30 * HARI_MS))));
  const { ditanggapi, lolos_otomatis, ...uang } = a;
  return { uang, retur: { ditanggapi, lolos_otomatis } };
}

export async function hitungPapan(l: Lingkungan, toko: BarisToko): Promise<Papan> {
  const waktuSim = await l.pasar.jam();
  const [angka, daftar, statusRun] = await Promise.all([
    hitungAngka(l.db, toko.id, waktuSim), daftarKasus(l.db, toko.id), statusRunTerakhir(l.db, toko.id),
  ]);
  return {
    toko: { nama: toko.nama, jenis: toko.jenis, url_panel: toko.sim_url_panel },
    waktu_sim: waktuSim.toISOString(),
    ...angka,
    // Diisi di fase 2 (kartu persetujuan) dan fase 3 (mandat). Belum ada yang menulis tabelnya.
    perlu_keputusan: [],
    dikerjakan_sendiri: [],
    kasus: daftar.map((k) => ({
      id: k.id, jenis: k.jenis, nomor_pesanan: k.nomor_pesanan, jasa_kirim: k.jasa_kirim, nilai_klaim: k.nilai_klaim,
      tenggat: k.tenggat?.toISOString() ?? null, status: k.status, status_run: statusRun.get(k.id) ?? null,
    })),
    ada_run_berjalan: [...statusRun.values()].includes('berjalan'),
  };
}
