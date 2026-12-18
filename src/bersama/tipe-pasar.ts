// 03-kontrak-api.md bagian B dan D. Dipakai Route Handler PasarSim dan klien sisi Recourse, jadi ditulis satu kali.
import * as z from 'zod';

// Waktu di JSON berupa teks ISO 8601 dengan zona: "Z" atau "+07:00".
const waktu = z.iso.datetime({ offset: true });
const rupiah = z.number().int();

export const SkemaPesanan = z.object({
  nomor: z.string(),
  dibuat_pada: waktu,
  nama_produk: z.string(),
  harga_barang: rupiah,
  ongkir: rupiah,
  jasa_kirim: z.string(),
  berasuransi: z.boolean(),
  resi: z.string(),
  status: z.enum(['dikirim', 'terkirim', 'hilang']),
  dikirim_pada: waktu,
  estimasi_tiba: waktu,
  berat_produk_gram: z.number().int(),
  berat_ditagih_gram: z.number().int(),
});
export type Pesanan = z.infer<typeof SkemaPesanan>;

export const SkemaBarisPelacakan = z.object({
  waktu, kode: z.string(), lokasi: z.string(), keterangan: z.string(),
});
export type BarisPelacakan = z.infer<typeof SkemaBarisPelacakan>;

export const SkemaBarisPencairan = z.object({
  id: z.number().int(),
  nomor_pesanan: z.string().nullable(),
  jenis: z.enum(['penjualan', 'biaya_admin', 'biaya_logistik', 'ganti_rugi', 'pengembalian_dana']),
  jumlah: rupiah,
  keterangan: z.string(),
  dicatat_pada: waktu,
  id_klaim: z.string().nullable(),
});
export type BarisPencairan = z.infer<typeof SkemaBarisPencairan>;

export const SkemaRetur = z.object({
  id: z.string(),
  nomor_pesanan: z.string(),
  alasan: z.string(),
  jumlah_foto: z.number().int(),
  status: z.enum(['menunggu', 'diterima', 'ditolak', 'diterima_otomatis']),
  dibuat_pada: waktu,
  tenggat: waktu,
  ditanggapi_pada: waktu.nullable(),
  alasan_tanggapan: z.string().nullable(),
});
export type Retur = z.infer<typeof SkemaRetur>;

export const SkemaKlaim = z.object({
  id: z.string(),
  jenis: z.literal('paket_hilang'),
  nomor_pesanan: z.array(z.string()),
  nilai_diminta: rupiah,
  teks: z.string(),
  bukti: z.array(z.object({ jenis: z.string(), nama: z.string() })),
  diajukan_pada: waktu,
  status: z.enum(['menunggu', 'disetujui', 'ditawar_sebagian', 'ditolak', 'dibatalkan']),
  nilai_disetujui: rupiah.nullable(),
  alasan_keputusan: z.string().nullable(),
  diputuskan_pada: waktu.nullable(),
  status_banding: z.enum(['tidak_ada', 'menunggu', 'dikabulkan', 'ditolak']),
});
export type Klaim = z.infer<typeof SkemaKlaim>;

// Badan permintaan memakai strictObject: kunci yang tidak dikenal dijawab 422 (03-kontrak-api.md bagian 0).
export const SkemaBadanKlaim = z.strictObject({
  kunci_idempotensi: z.string().min(1),
  jenis: z.literal('paket_hilang'),
  nomor_pesanan: z.array(z.string()).min(1),
  nilai_diminta: rupiah.positive(),
  teks: z.string().min(50).max(1_500),
  bukti: z.array(z.strictObject({ jenis: z.string(), nama: z.string() })),
});
export type BadanKlaim = z.infer<typeof SkemaBadanKlaim>;

// B.4: badan POST /toko di API admin.
export const SkemaBadanToko = z.strictObject({
  nama: z.string().min(1),
  url_webhook: z.url({ protocol: /^https?$/ }),
});

export const SkemaKejadianWebhook = z.strictObject({
  id: z.uuid(),
  jenis: z.enum([
    'pesanan.hilang', 'retur.dibuat', 'klaim.diputuskan', 'banding.diputuskan', 'retur.diterima_otomatis', 'jam.maju',
  ]),
  sim_toko_id: z.uuid(),
  waktu_sim: waktu,
  data: z.record(z.string(), z.union([z.string(), z.number()])),
});
export type KejadianWebhook = z.infer<typeof SkemaKejadianWebhook>;
