// 02-model-data.md bagian 2. Nilai disimpan sebagai text, jadi menambah nilai tidak butuh migrasi.

export const JENIS_KASUS = ['paket_hilang', 'retur', 'selisih_berat'] as const;
export type JenisKasus = (typeof JENIS_KASUS)[number];

export const STATUS_KASUS = [
  'terbuka', 'diajukan', 'ditawar_sebagian', 'ditolak', 'banding', 'disetujui',
  'dana_masuk', 'ditutup', 'diabaikan', 'hangus', 'ditanggapi', 'lolos_otomatis',
] as const;
export type StatusKasus = (typeof STATUS_KASUS)[number];

export const STATUS_KASUS_AKHIR = [
  'dana_masuk', 'ditutup', 'diabaikan', 'hangus', 'ditanggapi', 'lolos_otomatis',
] as const satisfies readonly StatusKasus[];
export type StatusKasusAkhir = (typeof STATUS_KASUS_AKHIR)[number];

export const STATUS_RUN = ['berjalan', 'menunggu_manusia', 'menunggu_pihak_luar', 'selesai', 'gagal'] as const;
export type StatusRun = (typeof STATUS_RUN)[number];

export const JENIS_LANGKAH = ['pengantar', 'model', 'hasil_alat', 'catatan'] as const;
export type JenisLangkah = (typeof JENIS_LANGKAH)[number];

export const STATUS_HASIL = ['ok', 'galat', 'ditolak_pelaksana', 'ditolak_pemilik', 'pertanyaan_pemilik'] as const;
export type StatusHasil = (typeof STATUS_HASIL)[number];

export const JENIS_PERSETUJUAN = ['izin', 'permintaan_bukti'] as const;
export type JenisPersetujuan = (typeof JENIS_PERSETUJUAN)[number];

export const STATUS_PERSETUJUAN = [
  'menunggu', 'disetujui', 'diubah', 'ditolak', 'ditanyakan', 'dipenuhi', 'tidak_tersedia', 'kedaluwarsa',
] as const;
export type StatusPersetujuan = (typeof STATUS_PERSETUJUAN)[number];

export const AKSI_MANDAT = ['ajukan_klaim', 'terima_kompensasi_sebagian', 'tutup_kasus_tanpa_hasil'] as const;
export type AksiMandat = (typeof AKSI_MANDAT)[number];

export const KEPUTUSAN_MANDAT = ['jalankan_sendiri', 'wajib_izin', 'abaikan'] as const;
export type KeputusanMandat = (typeof KEPUTUSAN_MANDAT)[number];

export const STATUS_MANDAT = ['draf', 'aktif', 'nonaktif'] as const;
export type StatusMandat = (typeof STATUS_MANDAT)[number];

export const JENIS_BUKTI = [
  'resi', 'detail_pesanan', 'foto_paket', 'video_kemas', 'foto_timbangan', 'foto_pembeli',
] as const;
export type JenisBukti = (typeof JENIS_BUKTI)[number];

export const SUMBER_BUKTI = ['unggahan', 'contoh', 'benih', 'sistem', 'pasarsim'] as const;
export type SumberBukti = (typeof SUMBER_BUKTI)[number];

export const JENIS_TOKO = ['tetap', 'pengunjung'] as const;
export type JenisToko = (typeof JENIS_TOKO)[number];

export const JASA_KIRIM = [
  'bluebird', 'grab_sameday', 'jnt', 'jnt_cargo', 'sicepat', 'anteraja', 'gosend',
  'spx', 'jne', 'ninja', 'indopaket', 'id_express', 'sentral_cargo', 'pos_aja',
] as const;
export type JasaKirim = (typeof JASA_KIRIM)[number];

export const LABEL_SUMBER = ['resmi', 'sekunder', 'asumsi'] as const;
export type LabelSumber = (typeof LABEL_SUMBER)[number];
