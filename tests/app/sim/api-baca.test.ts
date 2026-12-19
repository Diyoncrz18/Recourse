import { and, eq } from 'drizzle-orm';
import { expect, test, vi } from 'vitest';
import { SkemaPesanan } from '@/bersama/tipe-pasar';
import { db } from '@/db/klien';
import { simJam, simPencairan, simPesanan } from '@/db/skema';

vi.mock('@/db/klien', async () => ({ db: await (await import('../../bantuan/db')).dbUji() }));
process.env.PASARSIM_ADMIN_KEY = 'kunci-admin-uji';
process.env.APP_URL = 'http://uji.local';

const DASAR = 'http://uji.local/sim/api/v1';
const seller = (jalur: string, kunci: string) => new Request(DASAR + jalur, { headers: { Authorization: `Bearer ${kunci}` } });
const admin = (jalur: string, kunci = 'kunci-admin-uji', badan?: unknown, method = 'POST') => new Request(DASAR + jalur, {
  method, headers: { 'X-PasarSim-Admin': kunci, 'Content-Type': 'application/json' },
  body: badan ? JSON.stringify(badan) : undefined });
const buatToko = async () => (await (await import('@/app/sim/api/v1/toko/route')).POST(
  admin('/toko', undefined, { nama: 'Toko Rotan Jaya', url_webhook: 'http://uji.local/api/webhook/pasarsim' }))).json();
const pesanan = async (kunci: string) => (await import('@/app/sim/api/v1/pesanan/route')).GET(seller('/pesanan', kunci));
const satuPesanan = async (kunci: string, nomor: string) => (await import('@/app/sim/api/v1/pesanan/[nomor]/route')).GET(
  seller(`/pesanan/${nomor}`, kunci), { params: Promise.resolve({ nomor }) });
const pelacakan = async (kunci: string, nomor: string) => (await import('@/app/sim/api/v1/pesanan/[nomor]/pelacakan/route')).GET(
  seller(`/pesanan/${nomor}/pelacakan`, kunci), { params: Promise.resolve({ nomor }) });
const jam = async (kunci: string) => (await (await import('@/app/sim/api/v1/jam/route')).GET(seller('/jam', kunci))).json();
const cair = async (kunci: string, kueri = '') => (await (await import('@/app/sim/api/v1/pencairan/route')).GET(
  seller('/pencairan' + kueri, kunci))).json();
const T0 = new Date('2026-12-01T09:00:00+07:00');

// ---------- Uji dari rencana fase 1 Task 6 ----------

test('membuat toko mengisi 150 pesanan dan memasang jam di T0', async () => {
  const t = await buatToko();
  expect(t.kunci_api).toMatch(/^ps_[0-9a-f]{48}$/);
  expect(t.url_panel).toMatch(/^http:\/\/uji\.local\/pasarsim\/masuk\?token=[0-9a-f]+$/);
  expect((await (await pesanan(t.kunci_api)).json()).data).toHaveLength(150);
  expect(new Date((await jam(t.kunci_api)).sekarang)).toEqual(T0);
});

test('tanpa kunci admin yang benar, toko tidak dibuat', async () => {
  const r = await (await import('@/app/sim/api/v1/toko/route')).POST(admin('/toko', 'salah', { nama: 'x', url_webhook: 'http://x' }));
  expect([r.status, (await r.json()).galat.kode]).toEqual([401, 'KUNCI_ADMIN_SALAH']);
});

test('kunci seller yang salah ditolak', async () => {
  const r = await pesanan('ps_' + '0'.repeat(48));
  expect([r.status, (await r.json()).galat.kode]).toEqual([401, 'KUNCI_SALAH']);
});

test('kunci toko A hanya melihat pesanan toko A', async () => {
  const a = await buatToko();
  await buatToko();
  expect((await (await pesanan(a.kunci_api)).json()).data).toHaveLength(150);
});

test('pesanan lolos skema kontrak dan tidak memuat kolom macet', async () => {
  const t = await buatToko();
  const [satu] = (await (await pesanan(t.kunci_api)).json()).data;
  expect(() => SkemaPesanan.parse(satu)).not.toThrow();
  expect(satu).not.toHaveProperty('macet');
});

test('pesanan yang tidak ada dijawab 404', async () => {
  const t = await buatToko();
  const r = await satuPesanan(t.kunci_api, 'Z9999');
  expect([r.status, (await r.json()).galat.kode]).toEqual([404, 'PESANAN_TIDAK_DITEMUKAN']);
});

test('pencairan bisa disaring per pesanan', async () => {
  const t = await buatToko();
  expect((await cair(t.kunci_api, '?nomor_pesanan=A1100')).data.map((b: { jenis: string }) => b.jenis)).toContain('ganti_rugi');
});

// ---------- Uji tambahan: endpoint yang tidak disentuh uji rencana ----------

test('pesanan diurutkan terbaru dulu', async () => {
  const t = await buatToko();
  const nomor = (await (await pesanan(t.kunci_api)).json()).data.map((p: { nomor: string }) => p.nomor);
  expect([nomor[0], nomor[149]]).toEqual(['A1150', 'A1001']);
});

test('pesanan milik toko lain dijawab 404 walau nomornya sama', async () => {
  const a = await buatToko();
  const b = await buatToko();
  await db.delete(simPesanan).where(and(eq(simPesanan.sim_toko_id, a.sim_toko_id), eq(simPesanan.nomor, 'A1128')));
  expect((await satuPesanan(a.kunci_api, 'A1128')).status).toBe(404);
  expect((await (await satuPesanan(b.kunci_api, 'A1128')).json()).nomor).toBe('A1128');
});

test('pelacakan A1128 berhenti di gudang pada T0-4 hari', async () => {
  const t = await buatToko();
  const data = (await (await pelacakan(t.kunci_api, 'A1128')).json()).data;
  expect(data.map((b: { kode: string }) => b.kode)).toEqual(['dijemput', 'transit', 'tiba_di_gudang']);
  expect(new Date(data[2].waktu)).toEqual(new Date(T0.getTime() - 4 * 86_400_000));
});

test('pelacakan berwaktu sama tetap berurutan: diantar sebelum terkirim', async () => {
  const t = await buatToko();
  const data = (await (await pelacakan(t.kunci_api, 'A1001')).json()).data;
  expect(data.map((b: { kode: string }) => b.kode)).toEqual(['dijemput', 'transit', 'tiba_di_gudang', 'diantar', 'terkirim']);
});

test('pelacakan pesanan yang tidak ada dijawab 404', async () => {
  const t = await buatToko();
  const r = await pelacakan(t.kunci_api, 'Z9999');
  expect([r.status, (await r.json()).galat.kode]).toEqual([404, 'PESANAN_TIDAK_DITEMUKAN']);
});

// Data benih tiap toko sama, jadi data toko A diubah dulu supaya kebocoran dari toko lain terlihat.
test('jam, pelacakan, dan pencairan hanya diambil dari toko pemilik kunci', async () => {
  const a = await buatToko();
  const b = await buatToko();
  const jamA = new Date(T0.getTime() + 3 * 3_600_000);
  await db.update(simJam).set({ sekarang: jamA }).where(eq(simJam.sim_toko_id, a.sim_toko_id));
  await db.delete(simPesanan).where(and(eq(simPesanan.sim_toko_id, a.sim_toko_id), eq(simPesanan.nomor, 'A1128')));
  await db.delete(simPencairan).where(and(eq(simPencairan.sim_toko_id, a.sim_toko_id), eq(simPencairan.nomor_pesanan, 'A1100')));
  expect([new Date((await jam(a.kunci_api)).sekarang), new Date((await jam(b.kunci_api)).sekarang)]).toEqual([jamA, T0]);
  expect([(await pelacakan(a.kunci_api, 'A1128')).status, (await pelacakan(b.kunci_api, 'A1128')).status]).toEqual([404, 200]);
  expect((await cair(a.kunci_api, '?nomor_pesanan=A1100')).data).toEqual([]);
  expect((await cair(b.kunci_api, '?nomor_pesanan=A1100')).data).not.toEqual([]);
});

test('nomor_pesanan kosong berarti tanpa saringan', async () => {
  const t = await buatToko();
  expect((await cair(t.kunci_api, '?nomor_pesanan=')).data).toHaveLength((await cair(t.kunci_api)).data.length);
});

test('badan toko yang tidak sah dijawab 422', async () => {
  const r = await (await import('@/app/sim/api/v1/toko/route')).POST(admin('/toko', undefined, { nama: 'x', lain: 1 }));
  expect([r.status, (await r.json()).galat.kode]).toEqual([422, 'BADAN_TIDAK_SAH']);
});

test('reset mengembalikan pesanan dan jam tanpa mengganti kunci', async () => {
  const t = await buatToko();
  await db.delete(simPesanan).where(eq(simPesanan.sim_toko_id, t.sim_toko_id));
  await db.update(simJam).set({ sekarang: new Date(T0.getTime() + 86_400_000) }).where(eq(simJam.sim_toko_id, t.sim_toko_id));
  const r = await (await import('@/app/sim/api/v1/toko/[id]/reset/route')).POST(
    admin(`/toko/${t.sim_toko_id}/reset`), { params: Promise.resolve({ id: t.sim_toko_id }) });
  expect(await r.json()).toEqual({ sim_toko_id: t.sim_toko_id });
  expect((await (await pesanan(t.kunci_api)).json()).data).toHaveLength(150);
  expect(new Date((await jam(t.kunci_api)).sekarang)).toEqual(T0);
});

test('reset tanpa kunci admin yang benar ditolak', async () => {
  const t = await buatToko();
  const r = await (await import('@/app/sim/api/v1/toko/[id]/reset/route')).POST(
    admin(`/toko/${t.sim_toko_id}/reset`, 'salah'), { params: Promise.resolve({ id: t.sim_toko_id }) });
  expect([r.status, (await r.json()).galat.kode]).toEqual([401, 'KUNCI_ADMIN_SALAH']);
});

test('menghapus toko mematikan kuncinya', async () => {
  const t = await buatToko();
  const r = await (await import('@/app/sim/api/v1/toko/[id]/route')).DELETE(
    admin(`/toko/${t.sim_toko_id}`, undefined, undefined, 'DELETE'), { params: Promise.resolve({ id: t.sim_toko_id }) });
  expect(r.status).toBe(204);
  expect((await pesanan(t.kunci_api)).status).toBe(401);
});

test('hapus tanpa kunci admin yang benar ditolak', async () => {
  const t = await buatToko();
  const r = await (await import('@/app/sim/api/v1/toko/[id]/route')).DELETE(
    admin(`/toko/${t.sim_toko_id}`, 'salah', undefined, 'DELETE'), { params: Promise.resolve({ id: t.sim_toko_id }) });
  expect([r.status, (await r.json()).galat.kode]).toEqual([401, 'KUNCI_ADMIN_SALAH']);
  expect((await pesanan(t.kunci_api)).status).toBe(200);
});
