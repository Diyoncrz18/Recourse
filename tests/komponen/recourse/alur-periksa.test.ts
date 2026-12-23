import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { LangkahSelesai } from '@/bersama/kabar-periksa';
import { AlurPeriksa } from '@/komponen/recourse/alur-periksa';

const SEMUA: LangkahSelesai[] = [
  { langkah: 'ambil_data', pesanan: 12, pencairan: 7 },
  { langkah: 'cari_paket', ditemukan: 6, baru: 1 },
  { langkah: 'cek_tenggat', lewat: 0 },
  { langkah: 'simpan', waktu_sim: '2026-12-01T02:00:00.000Z', kasus_baru: 1, kasus_berubah: 0 },
];
const tampil = (selesai: LangkahSelesai[], lain: { galat?: string; papanBaru?: boolean } = {}) =>
  renderToStaticMarkup(createElement(AlurPeriksa, { selesai, galat: '', papanBaru: false, ...lain }));
const status = (html: string) => [...html.matchAll(/data-status="(\w+)"/g)].map((m) => m[1]);

test('langkah sesudah yang terakhir selesai adalah yang sedang berjalan', () => {
  expect(status(tampil([]))).toEqual(['berjalan', 'menunggu', 'menunggu', 'menunggu', 'menunggu']);
  const html = tampil(SEMUA.slice(0, 2));
  expect(status(html)).toEqual(['selesai', 'selesai', 'berjalan', 'menunggu', 'menunggu']);
  expect(html).toContain('12 pesanan, 7 pencairan');
  expect(html).toContain('6 paket, 1 baru');
});

test('papan ditandai selesai hanya sesudah halaman dimuat ulang', () => {
  expect(status(tampil(SEMUA)).at(-1)).toBe('berjalan');
  expect(status(tampil(SEMUA, { papanBaru: true })).at(-1)).toBe('selesai');
});

test('galat menghentikan langkah yang sedang berjalan dan menampilkan pesannya', () => {
  const html = tampil(SEMUA.slice(0, 1), { galat: 'PasarSim tidak menjawab. Coba lagi.' });
  expect(status(html)).toEqual(['selesai', 'gagal', 'menunggu', 'menunggu', 'menunggu']);
  expect(html).toContain('PasarSim tidak menjawab. Coba lagi.');
  expect(html).toContain('Belum dijalankan');
  expect(html).not.toContain('Menunggu');
});
