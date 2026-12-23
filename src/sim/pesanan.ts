// 02-model-data.md bagian 6.2: katalog, ongkir, pelacakan, dan pencairan sebuah pesanan simulasi.
import { JAM_MS, biayaLogistik } from '@/bersama/aturan';
import type { DataBenih, PesananBenih } from '@/sim/benih';

export const KATALOG = [
  { nama_produk: 'Tatakan gelas rotan isi 6', harga_barang: 45_000, berat_produk_gram: 250 },
  { nama_produk: 'Keranjang rotan kecil', harga_barang: 64_000, berat_produk_gram: 300 },
  { nama_produk: 'Kotak tisu rotan', harga_barang: 78_000, berat_produk_gram: 350 },
  { nama_produk: 'Tas rotan bulat', harga_barang: 95_000, berat_produk_gram: 400 },
  { nama_produk: 'Nampan rotan', harga_barang: 120_000, berat_produk_gram: 600 },
  { nama_produk: 'Lampu gantung rotan', harga_barang: 185_000, berat_produk_gram: 900 },
  { nama_produk: 'Cermin bingkai rotan', harga_barang: 240_000, berat_produk_gram: 1_500 },
  { nama_produk: 'Keranjang cucian rotan', harga_barang: 275_000, berat_produk_gram: 1_800 },
  { nama_produk: 'Rak dinding rotan', harga_barang: 310_000, berat_produk_gram: 2_200 },
  { nama_produk: 'Kursi anak rotan', harga_barang: 450_000, berat_produk_gram: 4_500 },
];

// Tarif kilogram pertama. Jasa kirim di sini juga daftar pilihan untuk pesanan acak.
export const ONGKIR_DASAR: Record<string, number> = {
  jnt: 11_000, sicepat: 9_000, spx: 9_600, jne: 18_000, anteraja: 14_000, ninja: 13_000,
};
const ONGKIR_PER_KG = 3_000;

export const ISI_PELACAKAN = {
  dijemput: { lokasi: 'Gudang asal', keterangan: 'Paket diambil kurir dari penjual.' },
  transit: { lokasi: 'Dalam perjalanan', keterangan: 'Paket berangkat ke kota tujuan.' },
  tiba_di_gudang: { lokasi: 'Gudang Bekasi', keterangan: 'Paket tiba di gudang transit.' },
  diantar: { lokasi: 'Kota tujuan', keterangan: 'Paket dibawa kurir ke alamat pembeli.' },
  terkirim: { lokasi: 'Kota tujuan', keterangan: 'Paket diterima pembeli.' },
  hilang: { lokasi: 'Tidak diketahui', keterangan: 'Jasa kirim menyatakan paket hilang.' },
};
type KodePelacakan = keyof typeof ISI_PELACAKAN;

// Baris yang menutup perjalanan menurut status pesanan. Pesanan yang masih dikirim belum punya penutup.
const PENUTUP: Record<PesananBenih['status'], KodePelacakan[]> = {
  dikirim: [], terkirim: ['diantar', 'terkirim'], hilang: ['hilang'],
};

export function tambahJam(waktu: Date, jam: number): Date {
  return new Date(waktu.getTime() + jam * JAM_MS);
}

export function hitungOngkir(jasaKirim: string, beratGram: number): number {
  const dasar = ONGKIR_DASAR[jasaKirim];
  if (dasar === undefined) throw new Error(`Tidak ada tarif ongkir simulasi untuk ${jasaKirim}`);
  return dasar + ONGKIR_PER_KG * (Math.ceil(beratGram / 1_000) - 1);
}

// `akhir` adalah waktu kejadian terakhir: tiba, dinyatakan hilang, atau berhenti bergerak di gudang (macet).
export function pelacakanPesanan(
  p: PesananBenih, sekarang: Date, akhir = p.status === 'terkirim' ? p.estimasi_tiba : sekarang,
): DataBenih['pelacakan'] {
  const penutup: KodePelacakan[] = p.macet ? ['tiba_di_gudang'] : PENUTUP[p.status];
  const perjalanan: [KodePelacakan, Date][] = [
    ['dijemput', p.dikirim_pada],
    ['transit', tambahJam(p.dibuat_pada, 24)],
    ['tiba_di_gudang', tambahJam(p.dibuat_pada, 48)],
  ];
  const baris = perjalanan.filter(([kode, waktu]) => waktu <= akhir && !penutup.includes(kode));
  for (const kode of penutup) baris.push([kode, akhir]);
  return baris.map(([kode, waktu]) => ({ nomor_pesanan: p.nomor, waktu, kode, ...ISI_PELACAKAN[kode] }));
}

// Hanya pesanan terkirim yang dananya cair, 24 jam sesudah tiba.
export function pencairanPesanan(p: PesananBenih, tiba = p.estimasi_tiba): DataBenih['pencairan'] {
  if (p.status !== 'terkirim') return [];
  const umum = { nomor_pesanan: p.nomor, dicatat_pada: tambahJam(tiba, 24) };
  return [
    { ...umum, jenis: 'penjualan', jumlah: p.harga_barang, keterangan: `Penjualan ${p.nama_produk}` },
    { ...umum, jenis: 'biaya_admin', jumlah: -Math.round(p.harga_barang * 0.08), keterangan: 'Biaya admin 8%' },
    {
      ...umum, jenis: 'biaya_logistik', jumlah: -biayaLogistik(p.berat_ditagih_gram),
      keterangan: `Biaya layanan logistik, berat ditagih ${p.berat_ditagih_gram} g`,
    },
  ];
}
