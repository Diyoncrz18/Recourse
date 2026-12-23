import { createHash, randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { POST as demo } from '@/app/api/demo/route';
import { POST as keluar } from '@/app/api/keluar/route';
import { db } from '@/db/klien';
import { simToko, toko } from '@/db/skema';
import { daftarKasus } from '@/layanan/repo-kasus';
import { NAMA_KUKI, buatTokoDemo, tokoDariSesi, wajibToko } from '@/layanan/sesi';
import { ambilLokal } from '../../bantuan/ambil-lokal';
import { kosongkan } from '../../bantuan/db';
import { tokoSim } from '../../bantuan/klaim-sim';
import { kukiTiruan } from '../../bantuan/kuki';

vi.mock('@/db/klien', async () => ({ db: await (await import('../../bantuan/db')).dbUji() }));
vi.mock('next/headers', () => ({ cookies: async () => kukiTiruan }));

const jumlahToko = async () => Promise.all([db.$count(toko), db.$count(simToko)]);
const pengunjung = { toko: { nama: 'Toko Rotan Jaya', jenis: 'pengunjung' }, arahkan: '/dasbor' };
const belumMasuk = { status: 401, kode: 'BELUM_MASUK' };

function jawabDenganToko(sim: Awaited<ReturnType<typeof tokoSim>>) {
  const hapus = vi.fn();
  // Hanya jawaban API admin yang ditiru. Sinkronisasi sesudahnya tetap membaca PasarSim lokal.
  vi.stubGlobal('fetch', async (masukan: string, opsi?: RequestInit) => {
    if (!masukan.includes('/toko')) return ambilLokal(masukan, opsi);
    if (opsi?.method === 'DELETE') hapus();
    return Response.json(sim, { status: 201 });
  });
  return hapus;
}

async function ulangiIdToko() {
  const lama = await buatTokoDemo(db, 'pengunjung');
  return jawabDenganToko({ sim_toko_id: lama.sim_toko_id, kunci_api: lama.sim_kunci_api, url_panel: lama.sim_url_panel });
}

beforeEach(async () => {
  vi.stubEnv('APP_URL', 'http://uji.local');
  vi.stubEnv('PASARSIM_URL', 'http://uji.local/sim/api/v1');
  vi.stubEnv('PASARSIM_ADMIN_KEY', randomUUID());
  vi.stubGlobal('fetch', ambilLokal);
  kukiTiruan.kosongkan();
  await kosongkan(db);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test('demo membuat pasangan toko, webhook dan sesi 24 jam tanpa mengirim kunci ke pemanggil', async () => {
  const r = await demo();
  expect(r.status).toBe(201);
  expect(await r.json()).toEqual(pengunjung);
  expect(kukiTiruan.terakhir?.nama).toBe('recourse_sesi');
  expect(kukiTiruan.terakhir?.opsi).toMatchObject({ httpOnly: true, sameSite: 'lax', secure: false, path: '/' });
  const [t] = await db.select().from(toko);
  expect(/^[a-f0-9]{64}$/.test(t.token_sesi)).toBe(true);
  expect(t.token_sesi === kukiTiruan.get(NAMA_KUKI)?.value).toBe(true);
  expect(t.sim_url_panel.includes('/pasarsim/masuk?token=')).toBe(true);
  expect(t.kedaluwarsa_pada!.getTime() - t.dibuat_pada.getTime()).toBe(86_400_000);
  expect(t.kode_akses_hash).toBeNull();
  const [pasar] = await db.select().from(simToko).where(eq(simToko.id, t.sim_toko_id));
  expect(pasar.url_webhook).toBe('http://uji.local/api/webhook/pasarsim');
  expect(pasar.kunci_api_hash === createHash('sha256').update(t.sim_kunci_api).digest('hex')).toBe(true);
});

test('cookie produksi memakai Secure, alamat bawaan PasarSim mengikuti APP_URL', async () => {
  vi.stubEnv('NODE_ENV', 'production');
  vi.stubEnv('PASARSIM_URL', undefined);
  expect((await demo()).status).toBe(201);
  expect(kukiTiruan.terakhir?.opsi).toMatchObject({ secure: true });
});

test('sesi yang masih sah mengembalikan 200 tanpa memanggil PasarSim lagi', async () => {
  await demo();
  const pertama = await wajibToko();
  const kirim = vi.fn();
  vi.stubGlobal('fetch', kirim);
  const r = await demo();
  expect(r.status).toBe(200);
  expect(await r.json()).toEqual(pengunjung);
  expect((await wajibToko()).id).toBe(pertama.id);
  expect(kirim).not.toHaveBeenCalled();
  expect(await jumlahToko()).toEqual([1, 1]);
});

test('dua cookie mengakses toko masing-masing, keluar hanya menghapus cookie aktif', async () => {
  await demo();
  const a = await wajibToko();
  kukiTiruan.kosongkan();
  await demo();
  const b = await wajibToko();
  expect(a.id).not.toBe(b.id);
  expect(a.sim_toko_id).not.toBe(b.sim_toko_id);
  expect(await (await keluar()).json()).toEqual({ ok: true });
  expect(kukiTiruan.get(NAMA_KUKI)).toBeUndefined();
  await expect(wajibToko()).rejects.toMatchObject(belumMasuk);
  kukiTiruan.set(NAMA_KUKI, a.token_sesi);
  expect((await wajibToko()).id).toBe(a.id);
  expect(await jumlahToko()).toEqual([2, 2]);
});

test('tanpa cookie, token rusak dan token tidak dikenal, keluar dijawab 401', async () => {
  for (const nilai of [undefined, 'rusak', '0'.repeat(64)]) {
    if (nilai) kukiTiruan.set(NAMA_KUKI, nilai);
    expect(await tokoDariSesi()).toBeNull();
    const r = await keluar();
    expect([r.status, (await r.json()).galat.kode]).toEqual([401, 'BELUM_MASUK']);
  }
});

test('tepat 24 jam masih sah, satu milidetik sesudahnya harus membuat sesi baru', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-12-22T01:00:00Z'));
  await demo();
  const awal = await wajibToko();
  vi.setSystemTime(new Date('2026-12-23T01:00:00Z'));
  expect((await demo()).status).toBe(200);
  vi.setSystemTime(new Date('2026-12-23T01:00:00.001Z'));
  await expect(wajibToko()).rejects.toMatchObject(belumMasuk);
  expect((await demo()).status).toBe(201);
  expect((await wajibToko()).id).not.toBe(awal.id);
});

test('toko tetap menyimpan hash kode tanpa kedaluwarsa dan bisa memakai sesi yang ada', async () => {
  const kodeAkses = randomUUID();
  const t = await buatTokoDemo(db, 'tetap', { nama: 'Toko Juri', kodeAkses });
  expect(t.kode_akses_hash === createHash('sha256').update(kodeAkses).digest('hex')).toBe(true);
  expect(t.kedaluwarsa_pada).toBeNull();
  kukiTiruan.set(NAMA_KUKI, t.token_sesi);
  const r = await demo();
  expect(r.status).toBe(200);
  expect(await r.json()).toEqual({ toko: { nama: 'Toko Juri', jenis: 'tetap' }, arahkan: '/dasbor' });
});

test('toko pengunjung tidak pernah menyimpan kode akses akun tetap', async () => {
  const t = await buatTokoDemo(db, 'pengunjung', { kodeAkses: randomUUID() });
  expect(t.kode_akses_hash).toBeNull();
});

test('galat PasarSim dijawab 502 tanpa memasang sesi atau meninggalkan toko', async () => {
  for (const status of [401, 500, 200]) {
    vi.stubGlobal('fetch', async () => Response.json({}, { status }));
    const r = await demo();
    expect([r.status, (await r.json()).galat.kode]).toEqual([502, 'PASAR_TIDAK_MENJAWAB']);
    expect(kukiTiruan.terakhir).toBeUndefined();
    expect(await jumlahToko()).toEqual([0, 0]);
  }
});

test('konfigurasi tanpa alamat aplikasi gagal sebelum membuat toko', async () => {
  vi.stubEnv('APP_URL', undefined);
  const kirim = vi.fn();
  vi.stubGlobal('fetch', kirim);
  await expect(buatTokoDemo(db, 'pengunjung')).rejects.toThrow('APP_URL');
  expect(kirim).not.toHaveBeenCalled();
});

test('kegagalan pembersihan dicatat tanpa menyalin kunci atau galat penyimpanan', async () => {
  const kodeAkses = randomUUID();
  await buatTokoDemo(db, 'tetap', { kodeAkses });
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.stubGlobal('fetch', async (masukan: RequestInfo | URL, opsi?: RequestInit) => {
    if (opsi?.method === 'DELETE') throw new Error('isi-galat-uji');
    return ambilLokal(masukan, opsi);
  });
  await expect(buatTokoDemo(db, 'tetap', { kodeAkses })).rejects.toThrow('Gagal menyimpan toko demo.');
  expect(log.mock.calls).toEqual([['Gagal membersihkan toko simulasi yang belum terpasang.']]);
});

test('ketika penyimpanan gagal, hanya toko simulasi baru yang dihapus', async () => {
  const kodeAkses = randomUUID();
  const lama = await buatTokoDemo(db, 'tetap', { kodeAkses });
  await expect(buatTokoDemo(db, 'tetap', { kodeAkses })).rejects.toThrow();
  expect(await jumlahToko()).toEqual([1, 1]);
  expect(await db.select({ id: simToko.id }).from(simToko)).toEqual([{ id: lama.sim_toko_id }]);
});

test('id simulasi yang sudah terpasang tidak boleh menghapus toko pemilik sebelumnya', async () => {
  const hapus = await ulangiIdToko();
  await expect(buatTokoDemo(db, 'pengunjung')).rejects.toThrow();
  expect(hapus).not.toHaveBeenCalled();
  expect(await jumlahToko()).toEqual([1, 1]);
});

test('ketika konfirmasi commit terlambat, pasangan yang telah tersimpan tetap bisa dipakai', async () => {
  const sim = await tokoSim(db);
  const hapus = jawabDenganToko(sim);
  const jalankan = db.transaction.bind(db);
  const transaksi = vi.spyOn(db, 'transaction').mockImplementationOnce(async (aksi) => {
    await jalankan(aksi);
    throw new Error('Query read timeout');
  });
  expect((await demo()).status).toBe(201);
  // Satu untuk pemasangan yang tidak diulang, satu untuk sinkronisasi.
  expect(transaksi).toHaveBeenCalledTimes(2);
  expect((await wajibToko()).sim_toko_id).toBe(sim.sim_toko_id);
  expect(hapus).not.toHaveBeenCalled();
});

test.each([true, false])('galat penyimpanan tidak menghapus pasangan lama, basis dapat dibaca = %s', async (bisaBaca) => {
  const hapus = await ulangiIdToko();
  const gagal = () => { throw new Error('Query read timeout'); };
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(db, 'transaction').mockImplementationOnce(gagal);
  if (!bisaBaca) vi.spyOn(db, 'select').mockImplementationOnce(gagal);
  await expect(buatTokoDemo(db, 'pengunjung')).rejects.toThrow();
  expect(hapus).not.toHaveBeenCalled();
});

test('pemulihan tidak mengambil alih toko ketika token sesinya sudah berubah', async () => {
  const sim = await tokoSim(db);
  const hapus = jawabDenganToko(sim);
  const jalankan = db.transaction.bind(db);
  vi.spyOn(db, 'transaction').mockImplementationOnce(async (aksi) => {
    await jalankan(aksi);
    await db.update(toko).set({ token_sesi: '2'.repeat(64) }).where(eq(toko.sim_toko_id, sim.sim_toko_id));
    throw new Error('Query read timeout');
  });
  await expect(buatTokoDemo(db, 'pengunjung')).rejects.toThrow();
  expect(hapus).not.toHaveBeenCalled();
});

test('galat kueri sesi tidak menyalin parameter basis data ke log atau jawaban', async () => {
  const penanda = 'parameter-rahasia-uji';
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  kukiTiruan.set(NAMA_KUKI, '1'.repeat(64));
  vi.spyOn(db, 'select').mockImplementationOnce(() => { throw new Error(penanda); });
  const r = await demo();
  expect(r.status).toBe(500);
  expect(await r.text()).not.toContain(penanda);
  expect(log.mock.calls.flat().map(String).join()).not.toContain(penanda);
});

test('demo dan keluar menolak badan tanpa mengubah toko atau sesi', async () => {
  const permintaan = () => new Request('http://uji.local', { method: 'POST', body: '\ufeff' });
  expect((await demo(permintaan())).status).toBe(422);
  expect(await jumlahToko()).toEqual([0, 0]);
  await demo();
  const t = await wajibToko();
  expect((await keluar(permintaan())).status).toBe(422);
  expect((await wajibToko()).id).toBe(t.id);
});

test('toko demo baru langsung berisi enam kasus', async () => {
  await demo();
  expect(await daftarKasus(db, (await wajibToko()).id)).toHaveLength(6);
});

test('sinkronisasi yang gagal menghapus toko di kedua sisi dan tidak memasang sesi', async () => {
  vi.stubGlobal('fetch', async (masukan: string, opsi?: RequestInit) =>
    masukan.endsWith('/pesanan') ? Response.json({}, { status: 500 }) : ambilLokal(masukan, opsi));
  const r = await demo();
  expect([r.status, (await r.json()).galat.kode]).toEqual([502, 'PASAR_TIDAK_MENJAWAB']);
  expect(kukiTiruan.terakhir).toBeUndefined();
  expect(await jumlahToko()).toEqual([0, 0]);
});

test('toko simulasi yang gagal dihapus tidak menutupi galat sinkronisasi', async () => {
  const catat = vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.stubGlobal('fetch', async (masukan: string, opsi?: RequestInit) =>
    masukan.endsWith('/pesanan') || opsi?.method === 'DELETE'
      ? Response.json({}, { status: 500 }) : ambilLokal(masukan, opsi));
  const r = await demo();
  expect([r.status, (await r.json()).galat.kode]).toEqual([502, 'PASAR_TIDAK_MENJAWAB']);
  expect(await jumlahToko()).toEqual([0, 1]);
  expect(catat).toHaveBeenCalledOnce();
});
