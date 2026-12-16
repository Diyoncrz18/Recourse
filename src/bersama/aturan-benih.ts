// 02-model-data.md bagian 6.1. Bila angkanya berubah, ubah dokumen itu dulu, lalu berkas ini dan ujinya.
import type { AturanKlaim } from '@/bersama/aturan';

// url_sumber hanya memuat satu alamat. Halaman plafon_dengan_asuransi: https://seller.shopee.co.id/edu/article/17345
const SUMBER_ASURANSI = 'batas asuransi dari Tentang Asuransi Pengiriman Shopee, 14 Desember 2026';

const SHOPEE_RESMI = {
  sumber: `Pusat Edukasi Penjual Shopee, Aturan & Prosedur Klaim Barang Rusak/Hilang, 15 Desember 2026; ${SUMBER_ASURANSI}`,
  url_sumber: 'https://seller.shopee.co.id/edu/article/17986',
  label_sumber: 'resmi',
  dicek_pada: '2026-12-16',
} satisfies Partial<AturanKlaim>;

// J&T Express dan Ninja Xpress tidak tercantum di halaman resmi, jadi labelnya asumsi.
const SHOPEE_ARTIKEL_LAMA = {
  sumber: `Shopee, cara ganti rugi paket rusak atau hilang, 2023 (diperbarui 2024); ${SUMBER_ASURANSI}`,
  url_sumber: 'https://shopee.co.id/inspirasi-shopee/cara-ganti-rugi-jasa-ekspedisi-yang-didukung-shopee-jika-paket-rusak-atau-hilang/',
  label_sumber: 'asumsi',
  dicek_pada: null,
} satisfies Partial<AturanKlaim>;

// Nilai bawaan semua baris paket_hilang. Baris yang berbeda menimpanya di ATURAN_BENIH.
const HILANG = {
  jenis: 'paket_hilang',
  tenggat_hari_berasuransi: null,
  pengali_ongkir: 10,
  plafon_tanpa_asuransi: 1_000_000,
  plafon_dengan_asuransi: 100_000_000,
  toleransi_berat_gram: null,
  bukti_wajib: ['resi', 'detail_pesanan', 'foto_paket'],
  bukti_pilihan: ['video_kemas'],
} satisfies Partial<AturanKlaim>;

export const ATURAN_BENIH: AturanKlaim[] = [
  { ...HILANG, ...SHOPEE_RESMI, jasa_kirim: 'bluebird', tenggat_hari: 3, ambang_macet_hari: 1 },
  { ...HILANG, ...SHOPEE_RESMI, jasa_kirim: 'grab_sameday', tenggat_hari: 3, ambang_macet_hari: 1 },
  {
    ...HILANG, ...SHOPEE_RESMI, jasa_kirim: 'gosend', tenggat_hari: 7, ambang_macet_hari: 3,
    pengali_ongkir: null, plafon_tanpa_asuransi: 10_000_000,
  },
  { ...HILANG, ...SHOPEE_ARTIKEL_LAMA, jasa_kirim: 'jnt', tenggat_hari: 7, ambang_macet_hari: 3 },
  { ...HILANG, ...SHOPEE_RESMI, jasa_kirim: 'sicepat', tenggat_hari: 14, ambang_macet_hari: 3 },
  { ...HILANG, ...SHOPEE_RESMI, jasa_kirim: 'anteraja', tenggat_hari: 14, ambang_macet_hari: 3 },
  { ...HILANG, ...SHOPEE_ARTIKEL_LAMA, jasa_kirim: 'ninja', tenggat_hari: 14, ambang_macet_hari: 5 },
  { ...HILANG, ...SHOPEE_RESMI, jasa_kirim: 'spx', tenggat_hari: 15, ambang_macet_hari: 3 },
  {
    ...HILANG, ...SHOPEE_RESMI, jasa_kirim: 'jnt_cargo', tenggat_hari: 15, ambang_macet_hari: 3,
    plafon_tanpa_asuransi: 2_000_000,
  },
  { ...HILANG, ...SHOPEE_RESMI, jasa_kirim: 'indopaket', tenggat_hari: 15, ambang_macet_hari: 5 },
  { ...HILANG, ...SHOPEE_RESMI, jasa_kirim: 'id_express', tenggat_hari: 15, ambang_macet_hari: 5 },
  { ...HILANG, ...SHOPEE_RESMI, jasa_kirim: 'sentral_cargo', tenggat_hari: 15, ambang_macet_hari: 5 },
  { ...HILANG, ...SHOPEE_RESMI, jasa_kirim: 'jne', tenggat_hari: 14, ambang_macet_hari: 5 },
  {
    ...HILANG, ...SHOPEE_RESMI, jasa_kirim: 'pos_aja', tenggat_hari: 90, ambang_macet_hari: 7,
    tenggat_hari_berasuransi: 45,
  },
  {
    jasa_kirim: '*',
    jenis: 'retur',
    tenggat_hari: 2,
    tenggat_hari_berasuransi: null,
    ambang_macet_hari: null,
    pengali_ongkir: null,
    plafon_tanpa_asuransi: null,
    plafon_dengan_asuransi: null,
    toleransi_berat_gram: null,
    bukti_wajib: [],
    bukti_pilihan: [],
    sumber: 'Seller Center TikTok Shop by Tokopedia, Pengembalian Barang dan Pengembalian Dana, 10 Desember 2026',
    url_sumber: 'https://seller-id.tokopedia.com/university/essay?knowledge_id=1683292773779217',
    label_sumber: 'resmi',
    dicek_pada: '2026-12-14',
  },
  // Dipotong lewat #22: barisnya tetap diisi, tetapi tidak ada kode yang membacanya.
  {
    jasa_kirim: '*',
    jenis: 'selisih_berat',
    tenggat_hari: 7,
    tenggat_hari_berasuransi: null,
    ambang_macet_hari: null,
    pengali_ongkir: null,
    plafon_tanpa_asuransi: null,
    plafon_dengan_asuransi: null,
    toleransi_berat_gram: 200,
    bukti_wajib: ['resi', 'detail_pesanan', 'foto_timbangan'],
    bukti_pilihan: [],
    sumber: 'Asumsi tim, 2026',
    url_sumber: null,
    label_sumber: 'asumsi',
    dicek_pada: null,
  },
];

// [asumsi] Tiga tarif tengah adalah buatan. Hanya ujung bawah dan ujung atas yang meniru angka berita Kontan.
export const TARIF_LOGISTIK: { sampai_gram: number; biaya: number }[] = [
  { sampai_gram: 500, biaya: 690 },
  { sampai_gram: 1_000, biaya: 1_150 },
  { sampai_gram: 2_000, biaya: 1_840 },
  { sampai_gram: 5_000, biaya: 3_220 },
  { sampai_gram: Infinity, biaya: 5_060 },
];
