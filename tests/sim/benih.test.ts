import { expect, test } from 'vitest';
import { HARI_MS, JAM_MS, biayaLogistik, cariAturan, tenggatKlaim } from '@/bersama/aturan';
import { ATURAN_BENIH } from '@/bersama/aturan-benih';
import { BENIH_BAWAAN, T0_BAWAAN, bangunDataBenih, mulberry32, pesananAcak } from '@/sim/benih';
import type { PesananBenih } from '@/sim/benih';

const d = bangunDataBenih();
const p = (n: string) => d.pesanan.find((x) => x.nomor === n)!;
const jam = (h: number) => new Date(T0_BAWAAN.getTime() + h * 3_600_000);
const hari = (n: number) => jam(n * 24);
const lacak = (n: string) => d.pelacakan.filter((b) => b.nomor_pesanan === n);
const cair = (n: string, jenis: string) => d.pencairan.filter((b) => b.nomor_pesanan === n && b.jenis === jenis);
const aturan = (jasaKirim: string) => cariAturan(ATURAN_BENIH, jasaKirim, 'paket_hilang')!;

// Rumus 02-model-data.md bagian 6.1. Ditulis ulang di sini karena gantiRugiPaketHilang baru ada sesudah #9.
const nilaiKlaim = (x: PesananBenih) => {
  const a = aturan(x.jasa_kirim);
  return x.berasuransi
    ? Math.min(x.harga_barang, a.plafon_dengan_asuransi!)
    : Math.min(a.pengali_ongkir! * x.ongkir, x.harga_barang, a.plafon_tanpa_asuransi!);
};

// Pesanan yang harga dan ongkirnya tertulis di bagian 6.3, lalu pesanan skenario yang produk atau ongkirnya tidak ditulis.
const BERHARGA = ['A1128', 'A1124', 'A1131', 'A1104', 'A1094', 'A1086', 'A1100', 'A1148', 'A1149', 'A1150'];
const SKENARIO = [...BERHARGA, 'A1142', 'A1132', 'A1134', 'A1135', 'A1136', 'A1138', 'A1139'];

// ---------- Uji dari rencana fase 1 Task 5 ----------

test('150 pesanan A1001 sampai A1150, dan hasilnya selalu sama', () => {
  expect(d.pesanan).toHaveLength(150);
  expect([d.pesanan[0].nomor, d.pesanan[149].nomor]).toEqual(['A1001', 'A1150']);
  expect(bangunDataBenih()).toEqual(d);
});

test('hanya pesanan skenario yang hilang atau macet', () => {
  expect(d.pesanan.filter((x) => x.status === 'hilang').map((x) => x.nomor).sort())
    .toEqual(['A1086', 'A1100', 'A1104', 'A1131']);
  expect(d.pesanan.filter((x) => x.macet).map((x) => x.nomor).sort()).toEqual(['A1094', 'A1124', 'A1128']);
});

test('A1128 sesuai tabel skenario', () => {
  expect(p('A1128')).toMatchObject({ jasa_kirim: 'jnt', berasuransi: false, harga_barang: 185000,
                                     ongkir: 12000, status: 'dikirim', macet: true });
  expect([p('A1128').dibuat_pada, p('A1128').dikirim_pada, p('A1128').estimasi_tiba]).toEqual([jam(-124), jam(-120), jam(-96)]);
  expect(p('A1124')).toMatchObject({ jasa_kirim: 'jne', berasuransi: true, harga_barang: 450000 });
});

test('pesanan acak tidak pernah salah timbang', () => {
  const skenario = ['A1134', 'A1135', 'A1136', 'A1138', 'A1139'];
  for (const x of d.pesanan.filter((x) => !skenario.includes(x.nomor)))
    expect(x.berat_ditagih_gram, x.nomor).toBe(x.berat_produk_gram);
});

test('A1100 sudah diganti rugi Rp96.000', () => {
  expect(d.pencairan.filter((b) => b.nomor_pesanan === 'A1100' && b.jenis === 'ganti_rugi').map((b) => b.jumlah))
    .toEqual([96000]);
});

test('pencairan pesanan terkirim: penjualan, admin 8 persen, logistik menurut berat ditagih', () => {
  for (const x of d.pesanan.filter((x) => x.status === 'terkirim')) {
    const b = d.pencairan.filter((y) => y.nomor_pesanan === x.nomor);
    expect(b.find((y) => y.jenis === 'penjualan')!.jumlah, x.nomor).toBe(x.harga_barang);
    expect(b.find((y) => y.jenis === 'biaya_admin')!.jumlah, x.nomor).toBe(-Math.round(x.harga_barang * 0.08));
  }
  const logistik = d.pencairan.find((y) => y.nomor_pesanan === 'A1134' && y.jenis === 'biaya_logistik')!;
  expect([logistik.jumlah, logistik.dicatat_pada]).toEqual([-3220, jam(-48)]);
});

test('retur benih: satu menunggu dengan sisa 31 jam', () => {
  const r = d.retur.find((x) => x.nomor_pesanan === 'A1137')!;
  expect([r.status, r.dibuat_pada, r.tenggat]).toEqual(['menunggu', jam(-17), jam(31)]);
  expect(d.retur.map((x) => [x.nomor_pesanan, x.status]).sort()).toEqual(
    [['A1048', 'ditolak'], ['A1059', 'diterima'], ['A1068', 'diterima_otomatis'], ['A1137', 'menunggu']]);
});

test('tiga pesanan untuk tombol panel masih dalam pengiriman', () => {
  for (const n of ['A1148', 'A1149', 'A1150']) expect([p(n).status, p(n).macet]).toEqual(['dikirim', false]);
  expect(p('A1148').estimasi_tiba).toEqual(jam(24));
  expect(p('A1148').dikirim_pada.getTime() - p('A1148').dibuat_pada.getTime()).toBe(4 * 3_600_000);
  expect(p('A1149')).toMatchObject({ jasa_kirim: 'spx', harga_barang: 240000, ongkir: 9600 });
});

// ---------- 02-model-data.md bagian 6.3, baris demi baris. Waktu dalam hari terhadap T0. ----------

test.each([
  ['A1128', 'jnt', false, 185000, 12000, 'macet', -5, -4, 120000, 2, 'terbuka'],
  ['A1124', 'jne', true, 450000, 18000, 'macet', -9, -6, 450000, 5, 'terbuka'],
  ['A1131', 'sicepat', false, 64000, 9000, 'hilang', -11, -9, 64000, 3, 'terbuka'],
  ['A1104', 'jnt', false, 95000, 11000, 'hilang', -12, -10, 95000, -5, 'hangus'],
  ['A1094', 'anteraja', false, 310000, 14000, 'macet', -22, -19, 140000, -8, 'hangus'],
  ['A1086', 'grab_sameday', false, 78000, 20000, 'hilang', -20, -20, 78000, -17, 'hangus'],
] as const)('paket hilang %s (%s) sesuai setiap kolom tabelnya',
  (nomor, jasa_kirim, berasuransi, harga_barang, ongkir, pemicu, dikirim, estimasi, nilai, tenggat, statusAwal) => {
    const x = p(nomor);
    expect(x).toMatchObject({
      jasa_kirim, berasuransi, harga_barang, ongkir,
      macet: pemicu === 'macet', status: pemicu === 'macet' ? 'dikirim' : 'hilang',
      dibuat_pada: jam(dikirim * 24 - 4), dikirim_pada: hari(dikirim), estimasi_tiba: hari(estimasi),
    });
    expect(nilaiKlaim(x)).toBe(nilai);
    const batas = tenggatKlaim(aturan(jasa_kirim), x.dikirim_pada, berasuransi);
    expect(batas).toEqual(hari(tenggat));
    expect(T0_BAWAAN > batas ? 'hangus' : 'terbuka').toBe(statusAwal);
    expect(d.pencairan.filter((b) => b.nomor_pesanan === nomor)).toEqual([]);
  });

test('kejadian terakhir tiap paket macet dan hilang sesuai dokumen, dan A1128 berhenti di gudang Bekasi', () => {
  const akhir = { A1128: -4, A1124: -7, A1094: -20, A1131: -1, A1104: -9, A1086: -19, A1100: -12 };
  for (const [nomor, n] of Object.entries(akhir)) expect(lacak(nomor).at(-1)!.waktu, nomor).toEqual(hari(n));
  expect(lacak('A1128').at(-1)).toMatchObject({ kode: 'tiba_di_gudang', lokasi: 'Gudang Bekasi' });
});

test('pesanan hilang punya satu baris hilang di akhir, pesanan macet berhenti di gudang', () => {
  for (const x of d.pesanan) {
    const kode = lacak(x.nomor).map((b) => b.kode);
    expect(kode.filter((k) => k === 'hilang'), x.nomor).toHaveLength(x.status === 'hilang' ? 1 : 0);
    if (x.status === 'hilang') expect(kode.at(-1), x.nomor).toBe('hilang');
    if (x.macet) expect(kode, x.nomor).toEqual(['dijemput', 'transit', 'tiba_di_gudang']);
  }
});

test('pembanding A1100: hilang, tetapi ganti ruginya tercatat T0-9 hari', () => {
  expect(p('A1100')).toMatchObject({ jasa_kirim: 'spx', status: 'hilang', harga_barang: 240000, ongkir: 9600 });
  expect(nilaiKlaim(p('A1100'))).toBe(96000);
  expect(d.pencairan.filter((b) => b.nomor_pesanan === 'A1100')).toMatchObject(
    [{ jenis: 'ganti_rugi', jumlah: 96000, dicatat_pada: hari(-9) }]);
  expect(lacak('A1100').at(-1)!.waktu < hari(-9)).toBe(true);
});

test('pembanding A1142: terlambat satu hari dan tidak macet', () => {
  expect(p('A1142')).toMatchObject({ jasa_kirim: 'jnt', status: 'dikirim', macet: false, estimasi_tiba: hari(-1) });
});

test('pembanding A1132: terlambat, sampai pada T0-2 hari, dan pencairannya 24 jam sesudah tiba', () => {
  expect(p('A1132')).toMatchObject({ jasa_kirim: 'sicepat', status: 'terkirim', estimasi_tiba: hari(-4) });
  expect(lacak('A1132').at(-1)).toMatchObject({ kode: 'terkirim', waktu: hari(-2) });
  expect(cair('A1132', 'penjualan').map((b) => b.dicatat_pada)).toEqual([hari(-1)]);
});

test.each([
  ['A1134', 'sicepat', 400, 2400, 3220, 690],
  ['A1135', 'sicepat', 300, 1200, 1840, 690],
  ['A1136', 'sicepat', 350, 900, 1150, 690],
  ['A1138', 'sicepat', 400, 550, 1150, 690],
  ['A1139', 'jnt', 1500, 1900, 1840, 1840],
])('salah timbang %s (%s): %i g ditagih %i g', (nomor, jasa_kirim, berat_produk_gram, berat_ditagih_gram, ditagih, seharusnya) => {
  expect(p(nomor)).toMatchObject({ jasa_kirim, berat_produk_gram, berat_ditagih_gram, status: 'terkirim' });
  expect(cair(nomor, 'biaya_logistik').map((b) => b.jumlah)).toEqual([-ditagih]);
  expect(biayaLogistik(p(nomor).berat_produk_gram)).toBe(seharusnya);
});

test('biaya logistik ketiga pesanan salah timbang utama dicatat pada T0-2 hari', () => {
  for (const n of ['A1134', 'A1135', 'A1136'])
    expect(cair(n, 'biaya_logistik').map((b) => b.dicatat_pada), n).toEqual([hari(-2)]);
});

test('retur: waktu tiap baris sesuai tabel, dan A1137 membawa alasan serta satu foto', () => {
  const r = (n: string) => d.retur.find((x) => x.nomor_pesanan === n)!;
  expect(r('A1137')).toMatchObject({
    alasan: 'Barang yang datang penyok di bagian pegangan, saya minta uang kembali.',
    foto: ['retur-rusak-1.jpg'], ditanggapi_pada: null,
  });
  expect([r('A1068').tenggat, r('A1068').ditanggapi_pada]).toEqual([hari(-18), null]);
  expect(r('A1059').ditanggapi_pada).toEqual(hari(-22));
  expect(r('A1048').ditanggapi_pada).toEqual(hari(-25));
});

test('setiap retur berfoto contoh, diajukan sesudah pesanan sampai, dan bertenggat menurut aturan retur', () => {
  const aturanRetur = cariAturan(ATURAN_BENIH, '*', 'retur')!;
  for (const r of d.retur) {
    expect(['retur-rusak-1.jpg', 'retur-warna-1.jpg'], r.nomor_pesanan).toContain(r.foto[0]);
    expect(p(r.nomor_pesanan).status, r.nomor_pesanan).toBe('terkirim');
    expect(r.dibuat_pada > lacak(r.nomor_pesanan).at(-1)!.waktu, r.nomor_pesanan).toBe(true);
    expect(r.tenggat, r.nomor_pesanan).toEqual(tenggatKlaim(aturanRetur, r.dibuat_pada, false));
    if (r.ditanggapi_pada) expect(r.ditanggapi_pada <= r.tenggat, r.nomor_pesanan).toBe(true);
  }
});

test('retur yang diterima mengembalikan dana pembeli, yang ditolak atau menunggu tidak', () => {
  const kembali = (n: string) => cair(n, 'pengembalian_dana').map((b) => [b.jumlah, b.dicatat_pada]);
  expect(kembali('A1068')).toEqual([[-p('A1068').harga_barang, hari(-18)]]);
  expect(kembali('A1059')).toEqual([[-p('A1059').harga_barang, hari(-22)]]);
  expect([kembali('A1048'), kembali('A1137')]).toEqual([[], []]);
});

test.each([
  ['A1148', 'jnt', false, 185000, 12000, 1, 120000],
  ['A1149', 'spx', false, 240000, 9600, 1, 96000],
  ['A1150', 'jne', true, 450000, 18000, 2, 450000],
])('pesanan panel %s (%s) sesuai tabel', (nomor, jasa_kirim, berasuransi, harga_barang, ongkir, estimasi, nilai) => {
  expect(p(nomor)).toMatchObject({ jasa_kirim, berasuransi, harga_barang, ongkir, estimasi_tiba: hari(estimasi) });
  expect(nilaiKlaim(p(nomor))).toBe(nilai);
});

// JNE berubah dari 30 menjadi 14 hari pada 16 Desember. A1150 dikirim T0-33 jam: -1080 + 7 x 149 + 4.
test('tenggat A1150 memakai aturan JNE 14 hari, dan ambang macetnya jatuh sebelum tenggat', () => {
  expect(p('A1150').dikirim_pada).toEqual(jam(-33));
  const batas = tenggatKlaim(aturan('jne'), p('A1150').dikirim_pada, true);
  expect(batas).toEqual(jam(-33 + 14 * 24));
  expect(p('A1150').estimasi_tiba.getTime() + aturan('jne').ambang_macet_hari! * HARI_MS).toBeLessThan(batas.getTime());
});

// ---------- 02-model-data.md bagian 6.4. Syarat kasus dari 04-spesifikasi-agen.md bagian 12. ----------

test('tepat enam paket hilang belum diganti, senilai Rp947.000 dengan Rp313.000 hangus', () => {
  const bocor = d.pesanan.filter((x) => {
    const lewatAmbang = x.status !== 'terkirim'
      && T0_BAWAAN.getTime() >= x.estimasi_tiba.getTime() + aturan(x.jasa_kirim).ambang_macet_hari! * HARI_MS;
    return cair(x.nomor, 'ganti_rugi').length === 0 && (x.status === 'hilang' || lewatAmbang);
  });
  const hangus = bocor.filter((x) => T0_BAWAAN > tenggatKlaim(aturan(x.jasa_kirim), x.dikirim_pada, x.berasuransi));
  const jumlah = (daftar: PesananBenih[]) => daftar.reduce((n, x) => n + nilaiKlaim(x), 0);
  expect(bocor.map((x) => x.nomor).sort()).toEqual(['A1086', 'A1094', 'A1104', 'A1124', 'A1128', 'A1131']);
  expect([jumlah(bocor), jumlah(hangus)]).toEqual([947000, 313000]);
});

// ---------- 02-model-data.md bagian 6.2 ----------

test('T0, benih, dan pembangkit acak sesuai dokumen', () => {
  expect(T0_BAWAAN.toISOString()).toBe('2026-12-01T02:00:00.000Z');
  expect(BENIH_BAWAAN).toBe(20261209);
  // Dihitung terpisah di Python dari versi C mulberry32, bukan disalin dari kode ini.
  const acak = mulberry32(BENIH_BAWAAN);
  expect([acak(), acak(), acak()]).toEqual([0.019491394516080618, 0.49587134132161736, 0.4658929107245058]);
});

test('setiap pesanan memakai produk katalog dengan harga dan berat yang berpasangan', () => {
  const katalog: Record<string, [number, number]> = {
    'Tatakan gelas rotan isi 6': [45000, 250], 'Keranjang rotan kecil': [64000, 300], 'Kotak tisu rotan': [78000, 350],
    'Tas rotan bulat': [95000, 400], 'Nampan rotan': [120000, 600], 'Lampu gantung rotan': [185000, 900],
    'Cermin bingkai rotan': [240000, 1500], 'Keranjang cucian rotan': [275000, 1800],
    'Rak dinding rotan': [310000, 2200], 'Kursi anak rotan': [450000, 4500],
  };
  for (const x of d.pesanan) expect([x.harga_barang, x.berat_produk_gram], x.nomor).toEqual(katalog[x.nama_produk]);
  expect(new Set(d.pesanan.map((x) => x.nama_produk)).size).toBe(10);
});

test('waktu dan status pesanan acak mengikuti nomornya', () => {
  for (const [k, x] of d.pesanan.entries()) {
    if (SKENARIO.includes(x.nomor)) continue;
    const dibuat = -1080 + 7 * k;
    expect([x.dibuat_pada, x.dikirim_pada, x.estimasi_tiba], x.nomor).toEqual([jam(dibuat), jam(dibuat + 4), jam(dibuat + 72)]);
    expect(x.status, x.nomor).toBe(dibuat + 72 <= 0 ? 'terkirim' : 'dikirim');
  }
});

test('ongkir yang tidak tertulis di tabel skenario: tarif dasar ditambah Rp3.000 per kilogram sesudah yang pertama', () => {
  const dasar: Record<string, number> = { jnt: 11000, sicepat: 9000, spx: 9600, jne: 18000, anteraja: 14000, ninja: 13000 };
  const lain = d.pesanan.filter((x) => !BERHARGA.includes(x.nomor));
  const kiloTambahan = (gram: number) => gram <= 1000 ? 0 : gram <= 2000 ? 1 : gram <= 3000 ? 2 : 4;   // berat katalog: 2.200 g, lalu 4.500 g
  for (const x of lain) expect(x.ongkir, x.nomor).toBe(dasar[x.jasa_kirim] + 3000 * kiloTambahan(x.berat_produk_gram));
  expect(new Set(lain.map((x) => x.jasa_kirim))).toEqual(new Set(Object.keys(dasar)));
});

test('sekitar 10 persen pesanan acak berasuransi', () => {
  const acak = mulberry32(BENIH_BAWAAN);
  const banyak = Array.from({ length: 5000 }, () => pesananAcak(acak, 'A2000', jam(-200), T0_BAWAAN));
  const bagian = banyak.filter((x) => x.berasuransi).length / banyak.length;
  expect(bagian).toBeGreaterThan(0.08);
  expect(bagian).toBeLessThan(0.12);
});

test('estimasi tiba tepat sekarang sudah terkirim, satu milidetik sesudahnya masih dikirim', () => {
  const pada = (dibuat: Date) => pesananAcak(mulberry32(1), 'A1151', dibuat, T0_BAWAAN).status;
  expect(pada(jam(-72))).toBe('terkirim');
  expect(pada(new Date(jam(-72).getTime() + 1))).toBe('dikirim');
});

test('pelacakan pesanan terkirim: jam ke-4, 24, 48, lalu diantar dan terkirim saat tiba', () => {
  const dibuat = -1080;
  expect(lacak('A1001').map((b) => [b.kode, b.waktu])).toEqual([
    ['dijemput', jam(dibuat + 4)], ['transit', jam(dibuat + 24)], ['tiba_di_gudang', jam(dibuat + 48)],
    ['diantar', jam(dibuat + 72)], ['terkirim', jam(dibuat + 72)],
  ]);
});

test('pelacakan dimulai saat dikirim, urut waktu, dan tidak pernah melewati T0', () => {
  for (const x of d.pesanan) {
    const waktu = lacak(x.nomor).map((b) => b.waktu.getTime());
    expect(lacak(x.nomor)[0], x.nomor).toMatchObject({ kode: 'dijemput', waktu: x.dikirim_pada });
    expect(waktu, x.nomor).toEqual([...waktu].sort((a, b) => a - b));
    expect(Math.max(...waktu), x.nomor).toBeLessThanOrEqual(T0_BAWAAN.getTime());
  }
  expect(lacak('A1150').map((b) => b.kode)).toEqual(['dijemput', 'transit']);   // dibuat T0-37 jam, jam ke-48 belum tiba
});

test('hanya pesanan terkirim yang punya penjualan, sekali saja, 24 jam sesudah tiba', () => {
  for (const x of d.pesanan) {
    const tiba = lacak(x.nomor).find((b) => b.kode === 'terkirim')?.waktu;
    const harapan = tiba ? [new Date(tiba.getTime() + 24 * JAM_MS)] : [];
    for (const jenis of ['penjualan', 'biaya_admin', 'biaya_logistik'])
      expect(cair(x.nomor, jenis).map((b) => b.dicatat_pada), `${x.nomor} ${jenis}`).toEqual(harapan);
    if (tiba) expect(cair(x.nomor, 'biaya_logistik')[0].jumlah, x.nomor).toBe(-biayaLogistik(x.berat_ditagih_gram));
  }
});

test('nomor resi tidak ada yang kembar', () => {
  expect(new Set(d.pesanan.map((x) => x.resi)).size).toBe(150);
});

test('benih lain mengubah pesanan acak, tetapi tidak mengubah pesanan yang harganya tertulis di tabel', () => {
  const lain = bangunDataBenih(T0_BAWAAN, 1);
  const ambil = (data: typeof d, berharga: boolean) => data.pesanan.filter((x) => BERHARGA.includes(x.nomor) === berharga);
  expect(ambil(lain, true)).toEqual(ambil(d, true));
  expect(ambil(lain, false)).not.toEqual(ambil(d, false));
});

test('T0 lain menggeser semua waktu sebesar selisihnya', () => {
  const geser = (w: Date) => new Date(w.getTime() + HARI_MS);
  const besok = bangunDataBenih(hari(1));
  expect(besok.pesanan.map((x) => x.estimasi_tiba)).toEqual(d.pesanan.map((x) => geser(x.estimasi_tiba)));
  expect(besok.pelacakan.map((x) => x.waktu)).toEqual(d.pelacakan.map((x) => geser(x.waktu)));
  expect(besok.pencairan.map((x) => x.dicatat_pada)).toEqual(d.pencairan.map((x) => geser(x.dicatat_pada)));
  expect(besok.retur.map((x) => x.tenggat)).toEqual(d.retur.map((x) => geser(x.tenggat)));
});
