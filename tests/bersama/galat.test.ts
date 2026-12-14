import { expect, test } from 'vitest';
import { GalatApi, jawabGalat, jawabJson } from '@/bersama/galat';

test('GalatApi menjadi jawaban berbentuk tunggal', async () => {
  const r = jawabGalat(new GalatApi(404, 'TIDAK_DITEMUKAN', 'Kasus tidak ditemukan.'));
  expect(r.status).toBe(404);
  expect(await r.json()).toEqual({ galat: { kode: 'TIDAK_DITEMUKAN', pesan: 'Kasus tidak ditemukan.' } });
});

test('galat tak dikenal menjadi 500 tanpa membocorkan pesan aslinya', async () => {
  const r = jawabGalat(new Error('koneksi ke postgres://rahasia gagal'));
  expect(r.status).toBe(500);
  expect(await r.json()).toEqual({ galat: { kode: 'GALAT_SERVER', pesan: 'Terjadi galat di server.' } });
});

test('jawabJson mengirim data apa adanya', async () => {
  const r = jawabJson({ ok: true }, 201);
  expect(r.status).toBe(201);
  expect(await r.json()).toEqual({ ok: true });
});
