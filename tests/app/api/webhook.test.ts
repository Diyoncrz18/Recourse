import { createHmac, randomUUID } from 'node:crypto';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { POST } from '@/app/api/webhook/pasarsim/route';
import { tandaTangani, verifikasiTandaTangan } from '@/bersama/tanda-tangan';
import type { KejadianWebhook } from '@/bersama/tipe-pasar';
import { db } from '@/db/klien';
import type { BarisToko } from '@/db/tipe';
import { daftarKasus } from '@/layanan/repo-kasus';
import { kirimSemua, kirimWebhook } from '@/sim/webhook-kirim';
import { afterTiruan } from '../../bantuan/after';
import { kosongkan } from '../../bantuan/db';
import { tokoDemoUji } from '../../bantuan/toko-demo';

vi.mock('@/db/klien', async () => ({ db: await (await import('../../bantuan/db')).dbUji() }));
vi.mock('next/server', () => ({ after: (kerja: () => unknown) => afterTiruan.jadwalkan(kerja) }));

const RAHASIA = 'rahasia-uji';
let toko: BarisToko;

beforeEach(async () => {
  vi.stubEnv('WEBHOOK_SECRET', RAHASIA);
  await kosongkan(db);
  // Toko dari tokoDemoUji belum disinkronkan, jadi kasus hanya muncul bila webhook memicunya.
  ({ toko } = await tokoDemoUji());
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const kirim = (badan: string, tandaTangan?: string) => POST(new Request('http://uji.local/api/webhook/pasarsim', {
  method: 'POST', body: badan,
  headers: { 'Content-Type': 'application/json', ...(tandaTangan && { 'X-PasarSim-Tanda-Tangan': tandaTangan }) },
}));
const kirimSah = (badan: string) => kirim(badan, tandaTangani(badan, RAHASIA));
const kejadian = (simTokoId: string): KejadianWebhook => ({
  id: randomUUID(), jenis: 'pesanan.hilang', sim_toko_id: simTokoId,
  waktu_sim: '2026-12-01T09:00:00+07:00', data: { nomor_pesanan: 'A1148' },
});
const teksKejadian = (simTokoId = toko.sim_toko_id) => JSON.stringify(kejadian(simTokoId));
const kodeGalat = async (r: Response) => [r.status, (await r.json()).galat.kode];
// Menunggu after() dulu, supaya sinkronisasi yang seharusnya tidak ada tetap ketahuan.
const jumlahKasus = async () => {
  await afterTiruan.selesai();
  return (await daftarKasus(db, toko.id)).length;
};
const bungkamGalat = () => vi.spyOn(console, 'error').mockImplementation(() => {});

test('tanpa tanda tangan dijawab 401 dan tidak ada sinkronisasi', async () => {
  expect(await kodeGalat(await kirim(teksKejadian()))).toEqual([401, 'TANDA_TANGAN_SALAH']);
  expect(await jumlahKasus()).toBe(0);
});

test('badan yang diubah setelah ditandatangani dijawab 401', async () => {
  const asli = teksKejadian();
  const r = await kirim(asli.replace('A1148', 'A1149'), tandaTangani(asli, RAHASIA));
  expect(await kodeGalat(r)).toEqual([401, 'TANDA_TANGAN_SALAH']);
  expect(await jumlahKasus()).toBe(0);
});

test('rahasia yang kosong di server menolak tanda tangan berkunci kosong', async () => {
  const galat = bungkamGalat();
  const badan = teksKejadian();
  const palsu = 'sha256=' + createHmac('sha256', '').update(badan).digest('hex');
  for (const kosong of ['', undefined]) {
    vi.stubEnv('WEBHOOK_SECRET', kosong);
    expect(await kodeGalat(await kirim(badan, palsu))).toEqual([500, 'GALAT_SERVER']);
  }
  expect(galat).toHaveBeenCalledTimes(2);
  expect(await jumlahKasus()).toBe(0);
});

test('kejadian yang sah dijawab 200 dan menyinkronkan toko pemiliknya', async () => {
  const r = await kirimSah(teksKejadian());
  expect([r.status, await r.json()]).toEqual([200, { diterima: true }]);
  expect(await jumlahKasus()).toBe(6);
});

test('kejadian yang sama dua kali tidak membuat kasus ganda', async () => {
  const badan = teksKejadian();
  await kirimSah(badan);
  await kirimSah(badan);
  expect(await jumlahKasus()).toBe(6);
});

test('badan sah tetapi bukan bentuk kejadian dijawab 422', async () => {
  for (const badan of ['{"halo":1}', 'bukan json'])
    expect(await kodeGalat(await kirimSah(badan))).toEqual([422, 'BADAN_TIDAK_SAH']);
  expect(await jumlahKasus()).toBe(0);
});

test('toko simulasi yang tidak dikenal tetap dijawab 200 tanpa sinkronisasi', async () => {
  const r = await kirimSah(teksKejadian(randomUUID()));
  expect([r.status, await r.json()]).toEqual([200, { diterima: true }]);
  expect(await jumlahKasus()).toBe(0);
});

test('PasarSim yang gagal saat sinkronisasi dicatat beserta kodenya, jawaban tetap 200', async () => {
  const galat = bungkamGalat();
  vi.stubGlobal('fetch', async () => Response.json({ galat: { kode: 'KUNCI_SALAH', pesan: 'x' } }, { status: 401 }));
  expect((await kirimSah(teksKejadian())).status).toBe(200);
  expect(await jumlahKasus()).toBe(0);
  expect(galat.mock.calls).toEqual([[expect.stringMatching(/^Sinkronisasi dari webhook pesanan\.hilang .+ gagal: KUNCI_SALAH$/)]]);
});

test('galat basis data saat sinkronisasi dicatat tanpa parameter kueri, kunci, dan token', async () => {
  const galat = bungkamGalat();
  const bocor = `Failed query: insert params: ${toko.id},${toko.sim_kunci_api},${toko.token_sesi}`;
  vi.spyOn(db, 'transaction').mockRejectedValueOnce(new Error(bocor));
  expect((await kirimSah(teksKejadian())).status).toBe(200);
  expect(await jumlahKasus()).toBe(0);
  expect(galat).toHaveBeenCalledTimes(1);
  const catatan = galat.mock.calls.flat().map((b) => b instanceof Error ? `${b.message}${b.stack}` : String(b)).join(' ');
  // Dibandingkan sebagai boolean supaya uji yang gagal tidak mencetak kuncinya.
  for (const rahasia of [toko.id, toko.sim_kunci_api, toko.token_sesi, 'Failed query'])
    expect(catatan.includes(rahasia)).toBe(false);
});

test('kirimWebhook mengirim badan bertanda tangan dengan batas 10 detik', async () => {
  const batas = vi.spyOn(AbortSignal, 'timeout');
  const tangkap = vi.fn<(url: string, opsi: RequestInit) => Promise<Response>>(async () => new Response('{}'));
  vi.stubGlobal('fetch', tangkap);
  const k = kejadian(toko.sim_toko_id);
  expect(await kirimWebhook('http://uji.local/hook', k, RAHASIA)).toBe(true);
  const [url, opsi] = tangkap.mock.calls[0];
  const header = new Headers(opsi.headers);
  expect([url, opsi.method, header.get('Content-Type')]).toEqual(['http://uji.local/hook', 'POST', 'application/json']);
  expect(JSON.parse(String(opsi.body))).toEqual(k);
  expect(verifikasiTandaTangan(String(opsi.body), header.get('X-PasarSim-Tanda-Tangan'), RAHASIA)).toBe(true);
  expect(batas).toHaveBeenCalledWith(10_000);
  expect(opsi.signal).toBe(batas.mock.results[0].value);
});

test('kirimWebhook mengembalikan false dan mencatat kegagalan tanpa melempar', async () => {
  const galat = bungkamGalat();
  const k = kejadian(toko.sim_toko_id);
  const ambil = vi.fn(async () => new Response('{}'));
  vi.stubGlobal('fetch', ambil);
  expect(await kirimWebhook('http://uji.local/hook', k, '')).toBe(false);
  expect(ambil).not.toHaveBeenCalled();
  ambil.mockRejectedValueOnce(new TypeError('fetch failed'));
  expect(await kirimWebhook('http://uji.local/hook', k, RAHASIA)).toBe(false);
  ambil.mockResolvedValueOnce(new Response('{}', { status: 500 }));
  expect(await kirimWebhook('http://uji.local/hook', k, RAHASIA)).toBe(false);
  expect(galat).toHaveBeenCalledTimes(3);
});

test('kirimSemua berurutan, sekali per kejadian, dan lanjut sesudah satu kegagalan', async () => {
  bungkamGalat();
  const daftar = [1, 2, 3].map(() => kejadian(toko.sim_toko_id));
  const catatan: string[] = [];
  vi.stubGlobal('fetch', async (_url: string, opsi: RequestInit) => {
    const { id } = JSON.parse(String(opsi.body));
    catatan.push(`mulai ${id}`);
    await new Promise((lanjut) => setTimeout(lanjut, 1));
    catatan.push(`selesai ${id}`);
    if (id === daftar[0].id) throw new TypeError('fetch failed');
    return new Response('{}');
  });
  await kirimSemua('http://uji.local/hook', daftar, RAHASIA);
  expect(catatan).toEqual(daftar.flatMap((k) => [`mulai ${k.id}`, `selesai ${k.id}`]));
});
