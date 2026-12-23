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
