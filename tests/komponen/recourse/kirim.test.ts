import { afterEach, expect, test, vi } from 'vitest';
import { kirim, pesanGalat } from '@/komponen/recourse/kirim';

afterEach(() => vi.unstubAllGlobals());

const pesanDari = (jawab: () => Promise<Response>) => {
  vi.stubGlobal('fetch', jawab);
  return kirim('/api/periksa').then(() => 'sukses', pesanGalat);
};

test('pesan galat dari server diteruskan, selain itu diganti kalimat yang bisa ditindaklanjuti', async () => {
  expect(await pesanDari(async () => Response.json({}))).toBe('sukses');
  expect(await pesanDari(async () => Response.json({ galat: { kode: 'BELUM_MASUK', pesan: 'Sesi berakhir.' } }, { status: 401 })))
    .toBe('Sesi berakhir.');
  expect(await pesanDari(async () => new Response('<html>', { status: 504 }))).toBe('Permintaan gagal. Coba lagi.');
  expect(await pesanDari(async () => { throw new TypeError('fetch failed'); })).toContain('Server tidak bisa dihubungi');
});

test('badan dikirim sebagai JSON, dan permintaan tanpa badan tetap kosong', async () => {
  const ambil = vi.fn<(jalur: string, opsi: RequestInit) => Promise<Response>>(async () => Response.json({}));
  vi.stubGlobal('fetch', ambil);
  await kirim('/sim/panel/kejadian', { badan: { jenis: 'hilangkan_paket' } });
  await kirim('/api/periksa', { accept: 'application/x-ndjson' });
  const [[, dengan], [, tanpa]] = ambil.mock.calls;
  expect([dengan.body, new Headers(dengan.headers).get('Content-Type')]).toEqual(['{"jenis":"hilangkan_paket"}', 'application/json']);
  expect([tanpa.body, new Headers(tanpa.headers).get('Accept')]).toEqual([undefined, 'application/x-ndjson']);
});
