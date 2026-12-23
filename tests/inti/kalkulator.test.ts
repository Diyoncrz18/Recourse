import { expect, test } from 'vitest';
import { cariAturan, gantiRugiPaketHilang } from '@/bersama/aturan';
import { ATURAN_BENIH } from '@/bersama/aturan-benih';
import { hitungNilaiPaketHilang, nilaiMasihDikejar, sisaJam, sudahLewat } from '@/inti/kalkulator';

const aturan = (jasaKirim: string) => cariAturan(ATURAN_BENIH, jasaKirim, 'paket_hilang')!;
const jnt = aturan('jnt');

test.each([
  [185000, 12000, false, 120000, 'tanpa_asuransi', 'pengali_ongkir'],
  [64000, 9000, false, 64000, 'tanpa_asuransi', 'harga_barang'],
  [120000, 12000, false, 120000, 'tanpa_asuransi', 'pengali_ongkir'],   // seri: pengali disebut lebih dulu
  [2000000, 150000, false, 1000000, 'tanpa_asuransi', 'plafon'],
  [450000, 18000, true, 450000, 'dengan_asuransi', 'harga_barang'],
  [2000000, 9000, true, 2000000, 'dengan_asuransi', 'harga_barang'],    // ongkir dan plafon biasa tidak ikut membatasi
  [100000000, 18000, true, 100000000, 'dengan_asuransi', 'harga_barang'],
  [100000001, 18000, true, 100000000, 'dengan_asuransi', 'plafon'],
  [78000, 0, false, 0, 'tanpa_asuransi', 'pengali_ongkir'],
])('harga %i, ongkir %i, asuransi %s', (harga_barang, ongkir, berasuransi, nilai, rumus, pembatas) => {
  expect(gantiRugiPaketHilang(jnt, { harga_barang, ongkir, berasuransi })).toEqual({ nilai, rumus, pembatas });
});

// 02-model-data.md bagian 6.3, masing-masing dengan aturan jasa kirimnya sendiri.
test.each([
  ['A1128', 'jnt', false, 185000, 12000, 120000],
  ['A1124', 'jne', true, 450000, 18000, 450000],
  ['A1131', 'sicepat', false, 64000, 9000, 64000],
  ['A1104', 'jnt', false, 95000, 11000, 95000],
  ['A1094', 'anteraja', false, 310000, 14000, 140000],
  ['A1086', 'grab_sameday', false, 78000, 20000, 78000],
  ['A1100', 'spx', false, 240000, 9600, 96000],
  ['A1148', 'jnt', false, 185000, 12000, 120000],
  ['A1149', 'spx', false, 240000, 9600, 96000],
  ['A1150', 'jne', true, 450000, 18000, 450000],
])('nilai klaim skenario %s (%s)', (_nomor, jasa, berasuransi, harga_barang, ongkir, nilai) => {
  expect(gantiRugiPaketHilang(aturan(jasa), { harga_barang, ongkir, berasuransi }).nilai).toBe(nilai);
});

test('tanpa pengali ongkir (GoSend): senilai harga barang sampai plafon', () => {
  const gosend = aturan('gosend');
  expect(gantiRugiPaketHilang(gosend, { harga_barang: 450000, ongkir: 20000, berasuransi: false }))
    .toEqual({ nilai: 450000, rumus: 'tanpa_asuransi', pembatas: 'harga_barang' });
  expect(gantiRugiPaketHilang(gosend, { harga_barang: 12000000, ongkir: 20000, berasuransi: false }))
    .toEqual({ nilai: 10000000, rumus: 'tanpa_asuransi', pembatas: 'plafon' });
});

test('plafon mengikuti jasa kirimnya: J&T Cargo sampai Rp2.000.000', () => {
  expect(gantiRugiPaketHilang(aturan('jnt_cargo'), { harga_barang: 5000000, ongkir: 300000, berasuransi: false }))
    .toEqual({ nilai: 2000000, rumus: 'tanpa_asuransi', pembatas: 'plafon' });
});

test('aturan tanpa plafon ditolak, bukan dianggap tanpa batas', () => {
  const retur = cariAturan(ATURAN_BENIH, 'jnt', 'retur')!;
  expect(() => gantiRugiPaketHilang(retur, { harga_barang: 185000, ongkir: 12000, berasuransi: false })).toThrow('plafon');
});

test('rincian nilai memuat semua masukan rumus', () => {
  expect(hitungNilaiPaketHilang(jnt, { harga_barang: 185000, ongkir: 12000, berasuransi: false })).toEqual({
    rumus: 'tanpa_asuransi', nilai: 120000, ongkir: 12000, harga_barang: 185000,
    pengali_ongkir: 10, plafon: 1000000, pembatas: 'pengali_ongkir',
  });
});

// toStrictEqual: kunci pengali_ongkir harus benar-benar tidak ada, bukan berisi undefined.
test('rincian tidak memuat pengali ongkir bila rumusnya tidak memakainya', () => {
  expect(hitungNilaiPaketHilang(aturan('gosend'), { harga_barang: 450000, ongkir: 20000, berasuransi: false })).toStrictEqual({
    rumus: 'tanpa_asuransi', nilai: 450000, ongkir: 20000, harga_barang: 450000,
    plafon: 10000000, pembatas: 'harga_barang',
  });
  expect(hitungNilaiPaketHilang(aturan('jne'), { harga_barang: 450000, ongkir: 18000, berasuransi: true })).toStrictEqual({
    rumus: 'dengan_asuransi', nilai: 450000, ongkir: 18000, harga_barang: 450000,
    plafon: 100000000, pembatas: 'harga_barang',
  });
});

test('tepat di tenggat masih boleh, satu milidetik sesudahnya lewat', () => {
  const t = new Date('2026-12-03T09:00:00+07:00');
  expect(sudahLewat(t, t)).toBe(false);
  expect(sudahLewat(t, new Date(t.getTime() + 1))).toBe(true);
  expect(sudahLewat(null, t)).toBe(false);
});

test('sisa jam dibulatkan ke bawah, dan negatif begitu tenggat lewat', () => {
  const t = new Date('2026-12-03T09:00:00+07:00');
  expect(sisaJam(t, new Date('2026-12-01T09:00:00+07:00'))).toBe(48);
  expect(sisaJam(t, new Date('2026-12-01T09:00:01+07:00'))).toBe(47);
  expect(sisaJam(t, t)).toBe(0);
  expect(sisaJam(t, new Date(t.getTime() + 1))).toBe(-1);
});

// 02-model-data.md bagian 9: tiga kasus terbuka toko demo, Rp120.000 + Rp64.000 + Rp450.000.
test('yang masih dikejar adalah nilai klaim kasus yang belum selesai, termasuk yang sudah diajukan', () => {
  expect(nilaiMasihDikejar([
    { status: 'terbuka', nilai_klaim: 120000 }, { status: 'diajukan', nilai_klaim: 64000 }, { status: 'terbuka', nilai_klaim: 450000 },
    { status: 'hangus', nilai_klaim: 78000 }, { status: 'dana_masuk', nilai_klaim: 95000 }, { status: 'terbuka', nilai_klaim: null },
  ])).toBe(634000);
  expect(nilaiMasihDikejar([])).toBe(0);
});
