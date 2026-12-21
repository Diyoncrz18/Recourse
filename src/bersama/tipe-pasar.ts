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
  id: z.uuid(),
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

// PostgreSQL menolak karakter nol di text dan jsonb, juga Unicode yang tidak sah di jsonb.
const teksKlaim = z.string().refine((s) => !s.includes('\0') && s.isWellFormed());

// Badan permintaan memakai strictObject: kunci yang tidak dikenal dijawab 422 (03-kontrak-api.md bagian 0).
export const SkemaBadanKlaim = z.strictObject({
  kunci_idempotensi: teksKlaim.min(1).max(256),
  jenis: z.literal('paket_hilang'),
  nomor_pesanan: z.array(teksKlaim.min(1)).min(1).refine((daftar) => new Set(daftar).size === daftar.length),
  nilai_diminta: rupiah.positive().max(2_147_483_647),
  teks: teksKlaim.min(50).max(1_500),
  bukti: z.array(z.strictObject({ jenis: teksKlaim, nama: teksKlaim })),
}).refine((b) => b.nilai_diminta >= b.nomor_pesanan.length);
export type BadanKlaim = z.infer<typeof SkemaBadanKlaim>;

// B.3. Hanya jawaban 201 terikat pada isi pengajuan baru. Kunci lama mengembalikan klaim yang pernah disimpan.
export function buatSkemaKlaimBaru(b: BadanKlaim) {
  return SkemaKlaim.refine((k) => {
    const nomor = new Set(k.nomor_pesanan);
    return k.status === 'menunggu' && k.status_banding === 'tidak_ada' && k.nilai_diminta === b.nilai_diminta
      && k.diputuskan_pada === null && k.nilai_disetujui === null && k.alasan_keputusan === null
      && nomor.size === k.nomor_pesanan.length && nomor.size === b.nomor_pesanan.length
      && b.nomor_pesanan.every((n) => nomor.has(n));
  });
}

export const SkemaKlaimDibatalkan = SkemaKlaim.refine((k) => k.status === 'dibatalkan');
export const SkemaKlaimDisetujui = SkemaKlaim.refine((k) =>
  k.status === 'disetujui' && k.nilai_disetujui !== null && k.nilai_disetujui > 0);
export const SkemaBandingDiajukan = SkemaKlaim.refine((k) => k.status === 'ditolak' && k.status_banding === 'menunggu');

export const SkemaBadanBanding = z.strictObject({
  teks: teksKlaim.trim().min(1),
  bukti: SkemaBadanKlaim.shape.bukti,
});
export type BadanBanding = z.infer<typeof SkemaBadanBanding>;

export const SkemaAlasanPenolakan = teksKlaim.trim().min(5).max(300);

// B.3: jawaban yang dibungkus oleh API seller.
export const SkemaJam = z.object({ sekarang: waktu });
export const SkemaDaftarPesanan = z.object({ data: z.array(SkemaPesanan) });
export const SkemaDaftarPelacakan = z.object({ data: z.array(SkemaBarisPelacakan) });
export const SkemaDaftarPencairan = z.object({ data: z.array(SkemaBarisPencairan) });
export const SkemaGalatPasar = z.object({ galat: z.object({ kode: z.string(), pesan: z.string() }) });

// B.4: badan POST /toko di API admin.
export const SkemaBadanToko = z.strictObject({
  nama: z.string().min(1),
  url_webhook: z.url({ protocol: /^https?$/ }),
});

export type BadanToko = z.infer<typeof SkemaBadanToko>;
export const SkemaResetToko = z.object({ sim_toko_id: z.uuid() });
export const SkemaTokoBaru = SkemaResetToko.extend({
  kunci_api: z.string().regex(/^ps_[0-9a-f]{48}$/),
  url_panel: z.url({ protocol: /^https?$/ }).refine((alamat) => {
    const url = URL.parse(alamat);
    if (!url || url.username || url.password || url.hash) return false;
    return url.pathname === '/pasarsim/masuk' && /^\?token=[0-9a-f]{64}$/.test(url.search);
  }),
});
export const SkemaTanpaIsi = z.undefined();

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
