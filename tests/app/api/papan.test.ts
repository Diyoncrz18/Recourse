import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { GET } from '@/app/api/papan/route';
import { POST } from '@/app/api/periksa/route';
import { bacaKabar, TIPE_KABAR } from '@/bersama/kabar-periksa';
import { db } from '@/db/klien';
import { daftarKasus } from '@/layanan/repo-kasus';
import { NAMA_KUKI } from '@/layanan/sesi';
import { sinkronkanToko } from '@/layanan/sinkron';
import { kosongkan } from '../../bantuan/db';
import { kukiTiruan } from '../../bantuan/kuki';
import { tokoDemoUji } from '../../bantuan/toko-demo';

vi.mock('@/db/klien', async () => ({ db: await (await import('../../bantuan/db')).dbUji() }));
vi.mock('next/headers', () => ({ cookies: async () => kukiTiruan }));

beforeEach(async () => {
  kukiTiruan.kosongkan();
  await kosongkan(db);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const minta = (accept?: string) =>
  new Request('http://localhost/api/periksa', { method: 'POST', headers: accept ? { Accept: accept } : {} });
const semuaKabar = async (r: Response) => {
  const kabar = [];
  for await (const k of bacaKabar(r)) kabar.push(k);
  return kabar;
};

async function masukTokoTersinkron() {
  const { toko, l } = await tokoDemoUji();
  await sinkronkanToko(l, toko.id);
  kukiTiruan.set(NAMA_KUKI, toko.token_sesi);
  return toko;
}

test('papan dan periksa tanpa sesi dijawab 401', async () => {
  for (const r of [await GET(), await POST(minta())])
    expect([r.status, (await r.json()).galat.kode]).toEqual([401, 'BELUM_MASUK']);
});

test('papan toko A hanya memuat kasus toko A', async () => {
  const tokoB = await masukTokoTersinkron();
  await masukTokoTersinkron();
  const r = await GET();
  const badan = await r.json();
  expect(r.status).toBe(200);
  expect(badan.kasus).toHaveLength(6);
  expect(badan.uang.ditemukan).toBe(947000);
  const milikB = (await daftarKasus(db, tokoB.id)).map((k) => k.id);
  for (const k of badan.kasus) expect(milikB).not.toContain(k.id);
});

test('papan tidak membocorkan kunci API dan token sesi toko', async () => {
  const toko = await masukTokoTersinkron();
  const teks = await (await GET()).text();
  expect(teks.includes(toko.sim_kunci_api)).toBe(false);
  expect(teks.includes(toko.token_sesi)).toBe(false);
});

test('POST /api/periksa mengembalikan ringkasan sinkronisasi', async () => {
  await masukTokoTersinkron();
  const r = await POST(minta());
  expect(r.status).toBe(200);
  expect(await r.json()).toEqual({ waktu_sim: '2026-12-01T02:00:00.000Z', kasus_baru: 0, kasus_berubah: 0 });
});

test('PasarSim yang tidak menjawab menghasilkan 502', async () => {
  await masukTokoTersinkron();
  vi.stubGlobal('fetch', async () => { throw new TypeError('fetch failed'); });
  for (const r of [await GET(), await POST(minta())])
    expect([r.status, (await r.json()).galat.kode]).toEqual([502, 'PASAR_TIDAK_MENJAWAB']);
});

test('POST /api/periksa yang meminta kabar mengirim satu baris tiap langkah selesai', async () => {
  await masukTokoTersinkron();
  const r = await POST(minta(TIPE_KABAR));
  expect([r.status, r.headers.get('content-type')]).toEqual([200, TIPE_KABAR]);
  expect(await semuaKabar(r)).toEqual([
    { langkah: 'ambil_data', pesanan: expect.any(Number), pencairan: expect.any(Number) },
    { langkah: 'cari_paket', ditemukan: 6, baru: 0 },
    { langkah: 'cek_tenggat', lewat: 0 },
    { langkah: 'simpan', waktu_sim: '2026-12-01T02:00:00.000Z', kasus_baru: 0, kasus_berubah: 0 },
  ]);
});

test('kabar diakhiri galat bila PasarSim tidak menjawab, dan tanpa sesi tetap dijawab 401', async () => {
  expect((await POST(minta(TIPE_KABAR))).status).toBe(401);
  await masukTokoTersinkron();
  vi.stubGlobal('fetch', async () => { throw new TypeError('fetch failed'); });
  expect(await semuaKabar(await POST(minta(TIPE_KABAR)))).toEqual([
    { galat: { kode: 'PASAR_TIDAK_MENJAWAB', pesan: 'PasarSim tidak menjawab. Coba lagi.' } },
  ]);
});

test('pemeriksaan tetap tersimpan walau halaman ditutup di tengah jalan', async () => {
  const { toko } = await tokoDemoUji();
  kukiTiruan.set(NAMA_KUKI, toko.token_sesi);
  const r = await POST(minta(TIPE_KABAR));
  await r.body!.cancel();
  await vi.waitFor(async () => expect(await daftarKasus(db, toko.id)).toHaveLength(6), { timeout: 10_000 });
});
