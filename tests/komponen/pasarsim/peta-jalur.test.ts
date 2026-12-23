import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import { GAMBAR } from '@/komponen/pasarsim/gambar-produk';
import { PetaJalur, keteranganPaket, stasiunPaket, teksPutusan } from '@/komponen/pasarsim/peta-jalur';
import { PutusanKlaim, nilaiSebagianTerbesar } from '@/komponen/pasarsim/tombol-panel';
import { KATALOG } from '@/sim/pesanan';
import type { IsiPanel } from '@/sim/repo-sim';

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: () => {} }) }));

const T0 = new Date('2026-12-01T09:00:00+07:00');
type Paket = IsiPanel['paket'][number];
type Klaim = IsiPanel['klaim'][number];
const paket = (nomor: string, isi: Partial<Paket> = {}): Paket => ({
  nomor, nama_produk: 'Lampu gantung rotan', jasa_kirim: 'jnt', status: 'dikirim',
  estimasi_tiba: new Date('2026-12-02T09:00:00+07:00'), kode: 'transit', ...isi,
});
const terlambat = (nomor: string) => paket(nomor, { estimasi_tiba: new Date('2026-11-30T09:00:00+07:00') });
const klaim = (isi: Partial<Klaim> = {}): Klaim => ({
  id: 'k1', nomor_pesanan: ['A1128'], nama_produk: 'Lampu gantung rotan', nilai_diminta: 120_000,
  bukti: [{ jenis: 'resi', nama: 'resi.json' }], status: 'menunggu', nilai_disetujui: null, status_banding: 'tidak_ada', ...isi,
});
const tampil = (isi: Partial<IsiPanel>) =>
  renderToStaticMarkup(createElement(PetaJalur, { sekarang: T0, paket: [], jumlahSampai: 137, klaim: [], ...isi }));
const bilah = (html: string) => html.slice(html.indexOf('aria-label="Pilihan"'));
const stasiun = (html: string, nama: string) => html.split('<section').find((s) => s.includes(`aria-label="${nama}"`)) ?? '';

test('stasiun ditentukan kode pelacakan terakhir, tanpa pelacakan berarti masih di gudang', () => {
  expect([null, 'dijemput', 'transit', 'tiba_di_gudang', 'terkirim', 'hilang'].map(stasiunPaket))
    .toEqual(['Gudang', 'Gudang', 'Di jalan', 'Bekasi', 'Sampai', 'Hilang']);
});

test('keterangan paket mengikuti estimasi tiba di WIB, dan terlambat sesudah estimasinya lewat', () => {
  const ket = (tiba: string) => keteranganPaket(paket('A1', { estimasi_tiba: new Date(tiba) }), T0);
  expect(ket('2026-12-01T08:59:59.999+07:00')).toBe('Terlambat');
  expect(ket('2026-12-01T09:00:00+07:00')).toBe('Hari ini');
  expect(ket('2026-12-01T23:59:00+07:00')).toBe('Hari ini');
  expect(ket('2026-12-02T00:00:00+07:00')).toBe('Besok');
  expect(ket('2026-12-03T09:00:00+07:00')).toBe('2 hari');
  expect(keteranganPaket(paket('A1', { status: 'hilang' }), T0)).toBe('Hilang');
});

test('pilihan awal adalah paket yang belum terlambat, supaya tombolnya memunculkan kasus baru', () => {
  const isi = bilah(tampil({ paket: [terlambat('A1128'), paket('A1131', { status: 'hilang', kode: 'hilang' }), paket('A1148')] }));
  expect(isi).toContain('A1148');
  expect(isi).toContain('Lampu gantung rotan, J&amp;T');
  expect(isi).toContain('Hilangkan paket');
});

test('tanpa paket yang bisa dipilih, bilahnya memberi tahu langkah berikutnya', () => {
  const isi = bilah(tampil({ paket: [terlambat('A1128')] }));
  expect(isi).not.toContain('Hilangkan paket');
  expect(isi).toContain('Maju 1 hari');
});

test('paket yang punya klaim hanya tampil di Klaim, lalu pindah ke Diputuskan beserta hasilnya', () => {
  const semua = [paket('A1128', { kode: 'tiba_di_gudang' }), paket('A1148')];
  const menunggu = tampil({ paket: semua, klaim: [klaim()] });
  expect(stasiun(menunggu, 'Klaim')).toContain('A1128');
  expect(stasiun(menunggu, 'Bekasi')).not.toContain('A1128');
  const putus = tampil({ paket: semua, klaim: [klaim({ status: 'disetujui', nilai_disetujui: 120_000 })] });
  expect(stasiun(putus, 'Klaim')).not.toContain('A1128');
  expect(stasiun(putus, 'Diputuskan')).toContain('Dibayar Rp120.000');
});

test('paket yang sampai hanya berupa jumlah, dan retur serta kolom macet tidak disebut', () => {
  const html = tampil({ paket: [terlambat('A1128')] });
  expect(stasiun(html, 'Sampai')).toContain('137');
  expect(html).not.toMatch(/retur|macet/i);
});

test('hasil putusan menyebut uangnya, dan banding dibedakan dari klaim', () => {
  expect(teksPutusan(klaim({ status: 'disetujui', nilai_disetujui: 60_000 }))).toBe('Dibayar Rp60.000');
  expect(teksPutusan(klaim({ status: 'ditawar_sebagian', nilai_disetujui: 60_000 }))).toBe('Ditawar Rp60.000');
  expect(teksPutusan(klaim({ status: 'ditolak' }))).toBe('Ditolak');
  expect(teksPutusan(klaim({ status: 'ditolak', status_banding: 'ditolak' }))).toBe('Banding ditolak');
});

test('bayar sebagian selalu kelipatan Rp5.000 di bawah nilai yang diminta', () => {
  expect([120_000, 96_000, 5_001, 5_000, 1].map(nilaiSebagianTerbesar)).toEqual([115_000, 95_000, 5_000, 0, 0]);
});

test('bayar sebagian disembunyikan untuk banding dan klaim yang terlalu kecil', () => {
  const tombol = (k: Klaim) => renderToStaticMarkup(createElement(PutusanKlaim, { klaim: k, sibuk: false, jalankan: () => {} }));
  expect(tombol(klaim())).toContain('Sebagian');
  for (const k of [klaim({ status: 'ditolak', status_banding: 'menunggu' }), klaim({ nilai_diminta: 5_000 })]) {
    expect(tombol(k)).not.toContain('Sebagian');
    expect(tombol(k)).toContain('Setujui');
    expect(tombol(k)).toContain('Tolak');
  }
});

test('setiap produk di katalog punya gambar', () => {
  expect(Object.keys(GAMBAR).sort()).toEqual(KATALOG.map((k) => k.nama_produk).sort());
});
