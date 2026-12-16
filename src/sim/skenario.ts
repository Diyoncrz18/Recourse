// 02-model-data.md bagian 6.3, satu konstanta per tabel. Bila angkanya berubah, ubah dokumen itu dulu.
import type { DataBenih, PesananBenih } from '@/sim/benih';
import { KATALOG, hitungOngkir, pelacakanPesanan, pencairanPesanan, tambahJam } from '@/sim/pesanan';

// Kolom yang tidak ditulis tetap memakai isi pesanan acaknya. `hari` dihitung terhadap T0, dan `terakhir` adalah
// kejadian terakhir di pelacakan: tiba, dinyatakan hilang, atau berhenti bergerak.
type Skenario = Partial<PesananBenih> & {
  nomor: string;
  hari?: { dikirim?: number; estimasi?: number; terakhir?: number };
};

const PAKET_HILANG: Skenario[] = [
  {
    nomor: 'A1128', jasa_kirim: 'jnt', berasuransi: false, harga_barang: 185_000, ongkir: 12_000,
    status: 'dikirim', macet: true, hari: { dikirim: -5, estimasi: -4, terakhir: -4 },
  },
  {
    nomor: 'A1124', jasa_kirim: 'jne', berasuransi: true, harga_barang: 450_000, ongkir: 18_000,
    status: 'dikirim', macet: true, hari: { dikirim: -9, estimasi: -6, terakhir: -7 },
  },
  {
    nomor: 'A1131', jasa_kirim: 'sicepat', berasuransi: false, harga_barang: 64_000, ongkir: 9_000,
    status: 'hilang', hari: { dikirim: -11, estimasi: -9, terakhir: -1 },
  },
  {
    nomor: 'A1104', jasa_kirim: 'jnt', berasuransi: false, harga_barang: 95_000, ongkir: 11_000,
    status: 'hilang', hari: { dikirim: -12, estimasi: -10, terakhir: -9 },
  },
  {
    nomor: 'A1094', jasa_kirim: 'anteraja', berasuransi: false, harga_barang: 310_000, ongkir: 14_000,
    status: 'dikirim', macet: true, hari: { dikirim: -22, estimasi: -19, terakhir: -20 },
  },
  {
    nomor: 'A1086', jasa_kirim: 'grab_sameday', berasuransi: false, harga_barang: 78_000, ongkir: 20_000,
    status: 'hilang', hari: { dikirim: -20, estimasi: -20, terakhir: -19 },
  },
];

// Mirip paket hilang, tetapi tidak boleh ditangkap detektor.
const PEMBANDING: Skenario[] = [
  {
    nomor: 'A1100', jasa_kirim: 'spx', berasuransi: false, harga_barang: 240_000, ongkir: 9_600,
    status: 'hilang', hari: { terakhir: -12 },
  },
  { nomor: 'A1142', jasa_kirim: 'jnt', status: 'dikirim', hari: { estimasi: -1 } },
  { nomor: 'A1132', jasa_kirim: 'sicepat', hari: { estimasi: -4, terakhir: -2 } },
];
const GANTI_RUGI = { nomor: 'A1100', jumlah: 96_000, hari: -9 };

// Detektornya dipotong lewat #22. Tiba pada T0-3 hari membuat biaya logistiknya tercatat pada T0-2 hari.
const SALAH_TIMBANG: Skenario[] = [
  { nomor: 'A1134', jasa_kirim: 'sicepat', berat_produk_gram: 400, berat_ditagih_gram: 2_400, hari: { estimasi: -3 } },
  { nomor: 'A1135', jasa_kirim: 'sicepat', berat_produk_gram: 300, berat_ditagih_gram: 1_200, hari: { estimasi: -3 } },
  { nomor: 'A1136', jasa_kirim: 'sicepat', berat_produk_gram: 350, berat_ditagih_gram: 900, hari: { estimasi: -3 } },
  { nomor: 'A1138', jasa_kirim: 'sicepat', berat_produk_gram: 400, berat_ditagih_gram: 550 },
  { nomor: 'A1139', jasa_kirim: 'jnt', berat_produk_gram: 1_500, berat_ditagih_gram: 1_900 },
];

const UNTUK_PANEL: Skenario[] = [
  {
    nomor: 'A1148', jasa_kirim: 'jnt', berasuransi: false, harga_barang: 185_000, ongkir: 12_000,
    hari: { estimasi: 1 },
  },
  {
    nomor: 'A1149', jasa_kirim: 'spx', berasuransi: false, harga_barang: 240_000, ongkir: 9_600,
    hari: { estimasi: 1 },
  },
  {
    nomor: 'A1150', jasa_kirim: 'jne', berasuransi: true, harga_barang: 450_000, ongkir: 18_000,
    hari: { estimasi: 2 },
  },
];

// Waktu retur dalam jam terhadap T0, karena A1137 dibuat T0-17 jam.
const RETUR = [
  {
    nomor: 'A1137', status: 'menunggu', dibuat: -17, ditanggapi: null, foto: 'retur-rusak-1.jpg',
    alasan: 'Barang yang datang penyok di bagian pegangan, saya minta uang kembali.',
  },
  {
    nomor: 'A1068', status: 'diterima_otomatis', dibuat: -20 * 24, ditanggapi: null, foto: 'retur-warna-1.jpg',
    alasan: 'Warnanya lebih gelap dari foto di toko, saya mau kembalikan.',
  },
  {
    nomor: 'A1059', status: 'diterima', dibuat: -23 * 24, ditanggapi: -22 * 24, foto: 'retur-rusak-1.jpg',
    alasan: 'Anyamannya lepas di satu sisi, saya minta uang kembali.',
  },
  {
    nomor: 'A1048', status: 'ditolak', dibuat: -26 * 24, ditanggapi: -25 * 24, foto: 'retur-warna-1.jpg',
    alasan: 'Warnanya tidak cocok dengan ruang tamu saya, mau saya kembalikan.',
  },
];
const TENGGAT_RETUR_JAM = 48;

const hariKe = (t0: Date, hari: number | undefined) => hari === undefined ? undefined : tambahJam(t0, hari * 24);

function timpaPesanan(lama: PesananBenih, { hari, ...kolom }: Skenario, t0: Date): PesananBenih {
  // Harga dan berat di katalog tidak ada yang kembar, jadi salah satunya cukup untuk menemukan produknya.
  const produk = KATALOG.find((k) =>
    k.harga_barang === kolom.harga_barang || k.berat_produk_gram === kolom.berat_produk_gram);
  const p = { ...lama, ...produk, ...kolom };
  const dikirimPada = hariKe(t0, hari?.dikirim) ?? p.dikirim_pada;
  return {
    ...p,
    ongkir: kolom.ongkir ?? hitungOngkir(p.jasa_kirim, p.berat_produk_gram),
    berat_ditagih_gram: kolom.berat_ditagih_gram ?? p.berat_produk_gram,
    dibuat_pada: tambahJam(dikirimPada, -4),
    dikirim_pada: dikirimPada,
    estimasi_tiba: hariKe(t0, hari?.estimasi) ?? p.estimasi_tiba,
  };
}

export function terapkanSkenario(data: DataBenih, t0: Date): DataBenih {
  const skenario = new Map([...PAKET_HILANG, ...PEMBANDING, ...SALAH_TIMBANG, ...UNTUK_PANEL].map((s) => [s.nomor, s]));
  const pesanan = data.pesanan.map((lama) => {
    const s = skenario.get(lama.nomor);
    return s ? timpaPesanan(lama, s, t0) : lama;
  });

  // Riwayat pesanan yang ditimpa dibuang, lalu dibuat ulang dari isi barunya.
  const pelacakan = data.pelacakan.filter((b) => !skenario.has(b.nomor_pesanan));
  const pencairan = data.pencairan.filter((b) => !skenario.has(b.nomor_pesanan));
  for (const p of pesanan.filter((x) => skenario.has(x.nomor))) {
    const akhir = hariKe(t0, skenario.get(p.nomor)?.hari?.terakhir);
    pelacakan.push(...pelacakanPesanan(p, t0, akhir));
    pencairan.push(...pencairanPesanan(p, akhir));
  }
  pencairan.push({
    nomor_pesanan: GANTI_RUGI.nomor, jenis: 'ganti_rugi', jumlah: GANTI_RUGI.jumlah,
    keterangan: 'Ganti rugi paket hilang', dicatat_pada: tambahJam(t0, GANTI_RUGI.hari * 24),
  });

  const retur = RETUR.map((r) => ({
    nomor_pesanan: r.nomor, alasan: r.alasan, foto: [r.foto], status: r.status,
    dibuat_pada: tambahJam(t0, r.dibuat), tenggat: tambahJam(t0, r.dibuat + TENGGAT_RETUR_JAM),
    ditanggapi_pada: r.ditanggapi === null ? null : tambahJam(t0, r.ditanggapi),
  }));
  // Retur yang diterima mengembalikan dana pembeli, sama seperti saat simulator berjalan (03-kontrak-api.md bagian B.3).
  for (const r of retur) {
    const p = pesanan.find((x) => x.nomor === r.nomor_pesanan);
    if (!p || !['diterima', 'diterima_otomatis'].includes(r.status)) continue;
    pencairan.push({
      nomor_pesanan: p.nomor, jenis: 'pengembalian_dana', jumlah: -p.harga_barang,
      keterangan: 'Pengembalian dana retur', dicatat_pada: r.ditanggapi_pada ?? r.tenggat,
    });
  }

  return { pesanan, pelacakan, pencairan, retur };
}
