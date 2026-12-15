import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import type * as skema from '@/db/skema';

// Klien pg (produksi) dan klien PGlite (uji) sama-sama cocok dengan tipe ini.
export type Db = PgDatabase<PgQueryResultHKT, typeof skema>;

export type BarisToko = typeof skema.toko.$inferSelect;
export type BarisKasus = typeof skema.kasus.$inferSelect;
export type BarisRun = typeof skema.run.$inferSelect;
export type BarisLangkah = typeof skema.langkah.$inferSelect;
export type BarisPersetujuan = typeof skema.persetujuan.$inferSelect;
export type BarisMandat = typeof skema.mandat.$inferSelect;
export type BarisBukti = typeof skema.bukti.$inferSelect;

// Bentuk kolom jsonb: 02-model-data.md bagian 4.

export type RincianNilai = {
  rumus: 'tanpa_asuransi' | 'dengan_asuransi' | 'selisih_berat';
  nilai: number;
  ongkir?: number; harga_barang?: number; pengali_ongkir?: number; plafon?: number;
  pembatas?: 'pengali_ongkir' | 'harga_barang' | 'plafon';
  per_pesanan?: { nomor: string; berat_produk_gram: number; berat_ditagih_gram: number;
                  biaya_ditagih: number; biaya_seharusnya: number; selisih: number }[];
};

export type Rencana = { teks: string; selesai: boolean }[];

export type CatatanGerbang = { hasil: 'jalankan' | 'minta_izin' | 'tolak' | 'abaikan'; alasan?: string; mandat_id?: string };

export type MetaLangkah = { model?: string; token_masuk?: number; token_keluar?: number; durasi_ms?: number };

export type Kartu = {
  judul: string;
  sekarang: string[];
  jika_disetujui: string[];
  rumus?: string;
  bukti: { jenis: string; wajib: boolean; ada: boolean; meragukan: boolean; catatan?: string }[];
  teks_klaim?: string;
  alasan_agen: string;
};

export type Syarat = { nilai_min?: number; nilai_maks?: number; persen_min?: number };
export type HasilUjiMandat = { jendela_hari: 30; jumlah_kasus: number; jumlah_cocok: number; nilai_cocok: number };

export type CatatanPeriksa = { pertanyaan: string; jawaban: string; meragukan: boolean;
                               alasan_ragu: string | null; model: string; diperiksa_pada: string };
