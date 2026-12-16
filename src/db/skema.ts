// 02-model-data.md bagian 3 dan 5. Nama kunci objek sama dengan nama kolom di basis data.
import { sql } from 'drizzle-orm';
import {
  bigint, boolean, check, customType, date, index, integer, jsonb, pgTable, text, timestamp, unique,
  uniqueIndex, uuid,
} from 'drizzle-orm/pg-core';
import type {
  AksiMandat, JenisBukti, JenisKasus, JenisLangkah, JenisPersetujuan, JenisToko, KeputusanMandat,
  LabelSumber, StatusHasil, StatusKasus, StatusMandat, StatusPersetujuan, StatusRun, SumberBukti,
} from '@/bersama/nilai';
import type {
  CatatanGerbang, CatatanPeriksa, HasilUjiMandat, Kartu, MetaLangkah, Rencana, RincianNilai, Syarat,
} from '@/db/tipe';

// Drizzle 0.45 belum mengekspor kolom bytea (01-keputusan-teknis.md K-01).
const bytea = customType<{ data: Uint8Array; driverData: Uint8Array }>({ dataType: () => 'bytea' });

const waktu = () => timestamp({ withTimezone: true });
const dibuatPada = () => waktu().notNull().defaultNow();
const idUuid = () => uuid().primaryKey().defaultRandom();
const idUrut = () => bigint({ mode: 'number' }).primaryKey().generatedAlwaysAsIdentity();
type Objek = Record<string, unknown>;

// ---------- Sisi Recourse ----------

export const toko = pgTable('toko', {
  id: idUuid(),
  nama: text().notNull(),
  jenis: text().$type<JenisToko>().notNull(),
  token_sesi: text().notNull().unique(),
  kode_akses_hash: text().unique(),
  sim_toko_id: uuid().notNull().unique(),
  sim_kunci_api: text().notNull(),
  sim_url_panel: text().notNull(),
  dibuat_pada: dibuatPada(),
  kedaluwarsa_pada: waktu(),
});

const milikToko = () => uuid().notNull().references(() => toko.id, { onDelete: 'cascade' });

export const aturanKlaim = pgTable('aturan_klaim', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  jasa_kirim: text().notNull(),
  jenis: text().$type<JenisKasus>().notNull(),
  tenggat_hari: integer().notNull(),
  tenggat_hari_berasuransi: integer(),
  ambang_macet_hari: integer(),
  pengali_ongkir: integer(),
  plafon_tanpa_asuransi: integer(),
  plafon_dengan_asuransi: integer(),
  toleransi_berat_gram: integer(),
  bukti_wajib: text().array().$type<JenisBukti[]>().notNull().default(sql`'{}'`),
  bukti_pilihan: text().array().$type<JenisBukti[]>().notNull().default(sql`'{}'`),
  sumber: text().notNull(),
  url_sumber: text(),
  label_sumber: text().$type<LabelSumber>().notNull(),
  dicek_pada: date(),
}, (t) => [
  unique().on(t.jasa_kirim, t.jenis),
  check('tenggat_positif', sql`${t.tenggat_hari} > 0`),
  check('ambang_sebelum_tenggat', sql`${t.ambang_macet_hari} IS NULL OR ${t.ambang_macet_hari} < ${t.tenggat_hari}`),
  check('ambang_sebelum_tenggat_berasuransi', sql`${t.tenggat_hari_berasuransi} IS NULL OR ${t.ambang_macet_hari} IS NULL OR ${t.ambang_macet_hari} < ${t.tenggat_hari_berasuransi}`),
]);

export const kasus = pgTable('kasus', {
  id: idUuid(),
  toko_id: milikToko(),
  jenis: text().$type<JenisKasus>().notNull(),
  kunci_sumber: text().notNull(),
  nomor_pesanan: text().array().notNull(),
  jasa_kirim: text().notNull(),
  nilai_klaim: integer(),
  rincian_nilai: jsonb().$type<RincianNilai>(),
  waktu_acuan: waktu().notNull(),
  tenggat: waktu(),
  status: text().$type<StatusKasus>().notNull(),
  id_retur_sim: text(),
  id_klaim_sim: text(),
  draf_klaim: text(),
  diajukan_pada: waktu(),
  nilai_ditawarkan: integer(),
  ditolak_pada: waktu(),
  nilai_kembali: integer(),
  hasil_retur: text().$type<'terima' | 'tolak'>(),
  alasan_tutup: text(),
  dibuka_pada: waktu().notNull(),
  ditutup_pada: waktu(),
  dibuat_pada: dibuatPada(),
}, (t) => [
  unique().on(t.toko_id, t.kunci_sumber),
  index().on(t.toko_id, t.status),
]);

const milikKasus = () => uuid().notNull().references(() => kasus.id, { onDelete: 'cascade' });

export const run = pgTable('run', {
  id: idUuid(),
  kasus_id: milikKasus(),
  toko_id: milikToko(),
  status: text().$type<StatusRun>().notNull(),
  alasan_akhir: text(),
  model: text().notNull(),
  jumlah_giliran: integer().notNull().default(0),
  galat_beruntun: integer().notNull().default(0),
  rencana: jsonb().$type<Rencana>(),
  dikunci_sampai: waktu(),
  dikunci_oleh: text(),
  dibuat_pada: dibuatPada(),
  diperbarui_pada: dibuatPada().$onUpdate(() => new Date()),
}, (t) => [
  uniqueIndex('run_hidup_per_kasus').on(t.kasus_id)
    .where(sql`${t.status} IN ('berjalan', 'menunggu_manusia', 'menunggu_pihak_luar')`),
  index().on(t.toko_id, t.status, t.dibuat_pada),
]);

// langkah tidak punya toko_id, jadi ikut terhapus lewat run.
const milikRun = () => uuid().notNull().references(() => run.id, { onDelete: 'cascade' });

export const langkah = pgTable('langkah', {
  id: idUrut(),
  run_id: milikRun(),
  nomor: integer().notNull(),
  jenis: text().$type<JenisLangkah>().notNull(),
  giliran: integer().notNull(),
  isi: jsonb().$type<unknown>(),
  indeks_panggilan: integer(),
  id_panggilan: text(),
  nama_alat: text(),
  argumen: jsonb().$type<Objek>(),
  status_hasil: text().$type<StatusHasil>(),
  hasil: jsonb().$type<Objek>(),
  gerbang: jsonb().$type<CatatanGerbang>(),
  meta: jsonb().$type<MetaLangkah>(),
  dibuat_pada: dibuatPada(),
}, (t) => [
  unique().on(t.run_id, t.nomor),
  uniqueIndex('satu_jawaban_per_panggilan').on(t.run_id, t.giliran, t.indeks_panggilan)
    .where(sql`${t.jenis} = 'hasil_alat'`),
  index().on(t.jenis, t.dibuat_pada),
]);

export const persetujuan = pgTable('persetujuan', {
  id: idUuid(),
  toko_id: milikToko(),
  kasus_id: milikKasus(),
  run_id: milikRun(),
  giliran: integer().notNull(),
  indeks_panggilan: integer().notNull(),
  jenis: text().$type<JenisPersetujuan>().notNull(),
  aksi: text().notNull(),
  argumen: jsonb().$type<Objek>().notNull(),
  kartu: jsonb().$type<Kartu>().notNull(),
  alasan_gerbang: text().notNull(),
  status: text().$type<StatusPersetujuan>().notNull(),
  argumen_akhir: jsonb().$type<Objek>(),
  alasan_pemilik: text(),
  pertanyaan: text(),
  dibuat_pada: dibuatPada(),
  diputuskan_pada: waktu(),
}, (t) => [
  uniqueIndex('satu_kartu_menunggu_per_run').on(t.run_id).where(sql`${t.status} = 'menunggu'`),
  index().on(t.toko_id, t.status),
]);

export const mandat = pgTable('mandat', {
  id: idUuid(),
  toko_id: milikToko(),
  nomor: integer().notNull(),
  teks_asli: text().notNull(),
  jenis_kasus: text().array().$type<JenisKasus[]>().notNull(),
  aksi_agen: text().$type<AksiMandat>().notNull(),
  syarat: jsonb().$type<Syarat>().notNull(),
  keputusan: text().$type<KeputusanMandat>().notNull(),
  status: text().$type<StatusMandat>().notNull(),
  hasil_uji: jsonb().$type<HasilUjiMandat>().notNull(),
  asal: text().$type<'pemilik' | 'koreksi'>().notNull(),
  asal_persetujuan_id: uuid(),
  dibuat_pada: dibuatPada(),
  diaktifkan_pada: waktu(),
  dinonaktifkan_pada: waktu(),
}, (t) => [
  unique().on(t.toko_id, t.nomor),
  index().on(t.toko_id, t.status),
]);

export const catatanAksi = pgTable('catatan_aksi', {
  id: idUrut(),
  toko_id: milikToko(),
  kasus_id: milikKasus(),
  run_id: milikRun(),
  aksi: text().notNull(),
  argumen_akhir: jsonb().$type<Objek>().notNull(),
  keputusan: text().$type<'dijalankan' | 'ditolak_pemilik' | 'diabaikan_mandat'>().notNull(),
  diputuskan_oleh: text().$type<'pemilik' | 'mandat'>().notNull(),
  mandat_id: uuid(),
  persetujuan_id: uuid(),
  hasil: jsonb().$type<Objek>(),
  waktu: dibuatPada(),
  waktu_sim: waktu().notNull(),
});

export const bukti = pgTable('bukti', {
  id: idUuid(),
  toko_id: milikToko(),
  nomor_pesanan: text().notNull(),
  jenis: text().$type<JenisBukti>().notNull(),
  nama_berkas: text().notNull(),
  tipe_mime: text().notNull(),
  ukuran_byte: integer().notNull(),
  isi: bytea(),
  aset_statis: text(),
  sumber: text().$type<SumberBukti>().notNull(),
  catatan_periksa: jsonb().$type<CatatanPeriksa>(),
  dibuat_pada: dibuatPada(),
}, (t) => [
  check('tepat_satu_sumber_isi', sql`(${t.isi} IS NULL) <> (${t.aset_statis} IS NULL)`),
  index().on(t.toko_id, t.nomor_pesanan),
]);

// ---------- Sisi PasarSim ----------

export const simToko = pgTable('sim_toko', {
  id: idUuid(),
  nama: text().notNull(),
  kunci_api_hash: text().notNull().unique(),
  token_panel: text().notNull().unique(),
  url_webhook: text().notNull(),
  benih: integer().notNull(),
  dibuat_pada: dibuatPada(),
});

const milikSimToko = () => uuid().notNull().references(() => simToko.id, { onDelete: 'cascade' });

export const simJam = pgTable('sim_jam', {
  sim_toko_id: uuid().primaryKey().references(() => simToko.id, { onDelete: 'cascade' }),
  sekarang: waktu().notNull(),
});

export const simPesanan = pgTable('sim_pesanan', {
  id: idUuid(),
  sim_toko_id: milikSimToko(),
  nomor: text().notNull(),
  dibuat_pada: waktu().notNull(),
  nama_produk: text().notNull(),
  harga_barang: integer().notNull(),
  ongkir: integer().notNull(),
  jasa_kirim: text().notNull(),
  berasuransi: boolean().notNull(),
  resi: text().notNull(),
  status: text().notNull(),
  dikirim_pada: waktu().notNull(),
  estimasi_tiba: waktu().notNull(),
  macet: boolean().notNull().default(false),
  berat_produk_gram: integer().notNull(),
  berat_ditagih_gram: integer().notNull(),
}, (t) => [unique().on(t.sim_toko_id, t.nomor)]);

// sim_pelacakan tidak punya sim_toko_id, jadi ikut terhapus lewat pesanannya.
export const simPelacakan = pgTable('sim_pelacakan', {
  id: idUrut(),
  sim_pesanan_id: uuid().notNull().references(() => simPesanan.id, { onDelete: 'cascade' }),
  waktu: waktu().notNull(),
  kode: text().notNull(),
  lokasi: text().notNull(),
  keterangan: text().notNull(),
}, (t) => [index().on(t.sim_pesanan_id, t.waktu)]);

export const simPencairan = pgTable('sim_pencairan', {
  id: idUrut(),
  sim_toko_id: milikSimToko(),
  nomor_pesanan: text(),
  jenis: text().notNull(),
  jumlah: integer().notNull(),
  keterangan: text().notNull(),
  dicatat_pada: waktu().notNull(),
  id_klaim: uuid(),
}, (t) => [index().on(t.sim_toko_id, t.nomor_pesanan)]);

export const simRetur = pgTable('sim_retur', {
  id: idUuid(),
  sim_toko_id: milikSimToko(),
  nomor_pesanan: text().notNull(),
  alasan: text().notNull(),
  foto: text().array().notNull(),
  status: text().notNull(),
  dibuat_pada: waktu().notNull(),
  tenggat: waktu().notNull(),
  ditanggapi_pada: waktu(),
  alasan_tanggapan: text(),
});

export const simKlaim = pgTable('sim_klaim', {
  id: idUuid(),
  sim_toko_id: milikSimToko(),
  kunci_idempotensi: text().notNull(),
  jenis: text().notNull(),
  nomor_pesanan: text().array().notNull(),
  nilai_diminta: integer().notNull(),
  teks: text().notNull(),
  bukti: jsonb().$type<{ jenis: string; nama: string }[]>().notNull(),
  diajukan_pada: waktu().notNull(),
  status: text().notNull(),
  nilai_disetujui: integer(),
  alasan_keputusan: text(),
  diputuskan_pada: waktu(),
  status_banding: text().notNull().default('tidak_ada'),
  teks_banding: text(),
}, (t) => [unique().on(t.sim_toko_id, t.kunci_idempotensi)]);
