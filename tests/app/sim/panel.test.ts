import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { GET as masuk } from '@/app/(pasarsim)/pasarsim/masuk/route';
import { POST as jamMaju } from '@/app/sim/panel/jam/maju/route';
import { POST as kejadianPanel } from '@/app/sim/panel/kejadian/route';
import { POST as keputusan } from '@/app/sim/panel/klaim/[id]/keputusan/route';
import { verifikasiTandaTangan } from '@/bersama/tanda-tangan';
import { SkemaKejadianWebhook } from '@/bersama/tipe-pasar';
import { db } from '@/db/klien';
import { ajukanBanding, ambilKlaim, ambilPesanan, buatKlaim, daftarPelacakan } from '@/sim/repo-sim';
import { badanKlaim, tokoSim } from '../../bantuan/klaim-sim';
import { kukiTiruan } from '../../bantuan/kuki';

vi.mock('@/db/klien', async () => ({ db: await (await import('../../bantuan/db')).dbUji() }));
vi.mock('next/headers', () => ({ cookies: async () => kukiTiruan }));

const tangkapWebhook = vi.fn<(url: string, opsi: RequestInit) => Promise<Response>>();
let toko: Awaited<ReturnType<typeof tokoSim>>;
let simTokoId: string;

beforeEach(async () => {
  vi.stubEnv('WEBHOOK_SECRET', 'rahasia-uji');
  tangkapWebhook.mockReset().mockImplementation(async () => new Response('{}'));
  vi.stubGlobal('fetch', tangkapWebhook);
  toko = await tokoSim(db);
  simTokoId = toko.sim_toko_id;
  kukiTiruan.kosongkan();
  await masuk(new Request(toko.url_panel));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const permintaan = (badan?: unknown) => new Request('http://uji.local/sim/panel', {
  method: 'POST', body: badan === undefined ? undefined : JSON.stringify(badan),
});
const kejadian = (badan: unknown) => kejadianPanel(permintaan(badan));
const hilangkan = (nomor: string) => kejadian({ jenis: 'hilangkan_paket', nomor_pesanan: nomor });
const putuskan = (id: string, badan: unknown) => keputusan(permintaan(badan), { params: Promise.resolve({ id }) });
const klaimBaru = async (idToko = simTokoId) => (await buatKlaim(db, idToko, badanKlaim)).klaim.id;
const statusPesanan = async (nomor: string, idToko = simTokoId) => (await ambilPesanan(db, idToko, nomor))?.status;
const kodeGalat = async (r: Response) => [r.status, (await r.json()).galat?.kode];
const terkirim = () => tangkapWebhook.mock.calls.map(([, opsi]) => SkemaKejadianWebhook.parse(JSON.parse(String(opsi.body))));
const bungkamGalat = () => vi.spyOn(console, 'error').mockImplementation(() => {});

test('tanpa cookie panel dijawab 401 di ketiga tombol, dan tidak ada yang berubah', async () => {
  const id = await klaimBaru();
  kukiTiruan.kosongkan();
  for (const jawaban of [hilangkan('A1148'), putuskan(id, { hasil: 'setujui' }), jamMaju(permintaan())])
    expect(await kodeGalat(await jawaban)).toEqual([401, 'PANEL_BELUM_MASUK']);
  expect(await statusPesanan('A1148')).toBe('dikirim');
  expect(tangkapWebhook).not.toHaveBeenCalled();
});

test('tautan masuk memasang cookie panel dan mengalihkan tanpa membawa token', async () => {
  kukiTiruan.kosongkan();
  const r = await masuk(new Request(toko.url_panel));
  expect([r.status, r.headers.get('location')]).toEqual([307, 'http://uji.local/pasarsim']);
  expect(kukiTiruan.terakhir).toEqual({
    nama: 'pasarsim_panel', nilai: new URL(toko.url_panel).searchParams.get('token'),
    opsi: { httpOnly: true, sameSite: 'lax', secure: false, path: '/' },
  });
});

test('di produksi cookie panel hanya dikirim lewat HTTPS', async () => {
  vi.stubEnv('NODE_ENV', 'production');
  await masuk(new Request(toko.url_panel));
  expect(kukiTiruan.terakhir?.opsi).toMatchObject({ httpOnly: true, secure: true });
});

test('token yang tidak dikenal tetap dialihkan tanpa memasang cookie', async () => {
  kukiTiruan.kosongkan();
  for (const cari of [`?token=${'a'.repeat(64)}`, '?token=bukan-token', '']) {
    const r = await masuk(new Request('http://uji.local/pasarsim/masuk' + cari));
    expect([r.status, r.headers.get('location')]).toEqual([307, 'http://uji.local/pasarsim']);
  }
  expect(kukiTiruan.terakhir).toBeUndefined();
});

test('galat basis data saat membaca cookie dicatat tanpa token panel', async () => {
  const galat = bungkamGalat();
  const token = kukiTiruan.get('pasarsim_panel')!.value;
  vi.spyOn(db, 'select').mockImplementationOnce(() => { throw new Error(`Failed query: params: ${token}`); });
  expect((await hilangkan('A1148')).status).toBe(500);
  const catatan = galat.mock.calls.flat().map((b) => b instanceof Error ? `${b.message}${b.stack}` : String(b)).join(' ');
  // Dibandingkan sebagai boolean supaya uji yang gagal tidak mencetak tokennya.
  expect(catatan.includes(token)).toBe(false);
});

test('hilangkan paket mengubah status, menambah pelacakan, dan mengirim webhook bertanda tangan', async () => {
  const lain = await tokoSim(db);
  const r = await hilangkan('A1148');
  expect([r.status, await r.json()]).toEqual([200, { ok: true }]);
  expect(await statusPesanan('A1148')).toBe('hilang');
  expect(await statusPesanan('A1148', lain.sim_toko_id)).toBe('dikirim');
  expect((await daftarPelacakan(db, simTokoId, 'A1148'))!.at(-1)).toMatchObject({
    kode: 'hilang', waktu: '2026-12-01T02:00:00.000Z', keterangan: 'Jasa kirim menyatakan paket hilang.',
  });
  expect(tangkapWebhook).toHaveBeenCalledTimes(1);
  const [url, opsi] = tangkapWebhook.mock.calls[0];
  expect(url).toBe('http://uji.local/hook');
  expect(terkirim()[0]).toMatchObject({ jenis: 'pesanan.hilang', sim_toko_id: simTokoId, data: { nomor_pesanan: 'A1148' } });
  const tandaTangan = new Headers(opsi.headers).get('X-PasarSim-Tanda-Tangan');
  expect(verifikasiTandaTangan(String(opsi.body), tandaTangan, 'rahasia-uji')).toBe(true);
});

test('paket yang sudah terkirim, sudah hilang, atau tidak ada dijawab 409', async () => {
  for (const nomor of ['A1001', 'A1131', 'A9999'])
    expect(await kodeGalat(await hilangkan(nomor))).toEqual([409, 'KEJADIAN_TIDAK_BERLAKU']);
  expect((await hilangkan('A1148')).status).toBe(200);
  expect(await kodeGalat(await hilangkan('A1148'))).toEqual([409, 'KEJADIAN_TIDAK_BERLAKU']);
  expect(tangkapWebhook).toHaveBeenCalledTimes(1);
});

test('ajukan_retur belum dipasang, jadi dijawab 422 seperti jenis yang tidak dikenal', async () => {
  const badan = [
    { jenis: 'ajukan_retur', nomor_pesanan: 'A1001', prasetel: 'rusak' }, { jenis: 'bakar_gudang', nomor_pesanan: 'A1148' },
    { jenis: 'hilangkan_paket' }, { jenis: 'hilangkan_paket', nomor_pesanan: 'A1148\0' }, undefined,
  ];
  for (const b of badan) expect(await kodeGalat(await kejadian(b))).toEqual([422, 'BADAN_TIDAK_SAH']);
  expect(tangkapWebhook).not.toHaveBeenCalled();
});

test('tiga putusan panel mengubah klaim dan mengirim klaim.diputuskan', async () => {
  const putusan = [
    [{ hasil: 'setujui' }, { status: 'disetujui', nilai_disetujui: 120_000 }],
    [{ hasil: 'sebagian', nilai: 60_000 }, { status: 'ditawar_sebagian', nilai_disetujui: 60_000 }],
    [{ hasil: 'tolak', alasan: 'Foto buram' }, { status: 'ditolak', alasan_keputusan: 'Foto buram' }],
  ];
  for (const [badan, hasil] of putusan) {
    const { sim_toko_id, url_panel } = await tokoSim(db);
    await masuk(new Request(url_panel));
    const id = await klaimBaru(sim_toko_id);
    const r = await putuskan(id, badan);
    expect([r.status, await r.json()]).toEqual([200, { ok: true }]);
    expect(await ambilKlaim(db, sim_toko_id, id)).toMatchObject(hasil);
    expect(terkirim().at(-1)).toMatchObject({ jenis: 'klaim.diputuskan', data: { id_klaim: id } });
  }
});

test('putusan "sebagian" tanpa nilai dan "tolak" tanpa alasan dijawab 422', async () => {
  const id = await klaimBaru();
  for (const badan of [{ hasil: 'sebagian' }, { hasil: 'tolak' }, { hasil: 'entah' }])
    expect(await kodeGalat(await putuskan(id, badan))).toEqual([422, 'BADAN_TIDAK_SAH']);
  expect((await ambilKlaim(db, simTokoId, id))!.status).toBe('menunggu');
});

test('putusan untuk klaim yang sudah diputuskan dijawab 409', async () => {
  const id = await klaimBaru();
  await putuskan(id, { hasil: 'setujui' });
  const r = await putuskan(id, { hasil: 'tolak', alasan: 'Sudah diputuskan.' });
  expect(await kodeGalat(r)).toEqual([409, 'TIDAK_ADA_YANG_DIPUTUSKAN']);
});

test('klaim milik toko lain dan id yang tidak sah dijawab 404', async () => {
  const lain = (await tokoSim(db)).sim_toko_id;
  const id = await klaimBaru(lain);
  for (const asing of [id, randomUUID(), 'bukan-uuid'])
    expect(await kodeGalat(await putuskan(asing, { hasil: 'setujui' }))).toEqual([404, 'KLAIM_TIDAK_DITEMUKAN']);
  expect((await ambilKlaim(db, lain, id))!.status).toBe('menunggu');
  expect(tangkapWebhook).not.toHaveBeenCalled();
});

test('banding bisa dikabulkan tetapi tidak bisa dibayar sebagian', async () => {
  const id = await klaimBaru();
  await putuskan(id, { hasil: 'tolak', alasan: 'Bukti kurang' });
  await ajukanBanding(db, simTokoId, id, { teks: 'Mohon tinjau ulang.', bukti: [{ jenis: 'resi', nama: 'baru.json' }] });
  expect(await kodeGalat(await putuskan(id, { hasil: 'sebagian', nilai: 60_000 }))).toEqual([422, 'BADAN_TIDAK_SAH']);
  expect((await putuskan(id, { hasil: 'setujui' })).status).toBe(200);
  expect(await ambilKlaim(db, simTokoId, id)).toMatchObject({ status: 'disetujui', status_banding: 'dikabulkan' });
  expect(terkirim().at(-1)!.jenis).toBe('banding.diputuskan');
});

test('maju jam memutuskan klaim lebih dulu dan mengirim jam.maju sebagai kejadian terakhir', async () => {
  await klaimBaru();
  const r = await jamMaju(permintaan());
  expect([r.status, await r.json()]).toEqual([200, { sekarang: '2026-12-02T02:00:00.000Z' }]);
  expect(terkirim().map((k) => k.jenis)).toEqual(['klaim.diputuskan', 'jam.maju']);
});

test('maju jam dengan badan dijawab 422 dan jamnya tetap', async () => {
  expect(await kodeGalat(await jamMaju(permintaan({ jam: 48 })))).toEqual([422, 'BADAN_TIDAK_SAH']);
  expect(tangkapWebhook).not.toHaveBeenCalled();
});

test('webhook yang gagal terkirim tidak menggagalkan tombol', async () => {
  const galat = bungkamGalat();
  const id = await klaimBaru();
  tangkapWebhook.mockRejectedValue(new TypeError('fetch failed'));
  expect((await hilangkan('A1149')).status).toBe(200);
  expect((await putuskan(id, { hasil: 'setujui' })).status).toBe(200);
  expect((await jamMaju(permintaan())).status).toBe(200);
  expect(await statusPesanan('A1149')).toBe('hilang');
  expect(galat).toHaveBeenCalledTimes(3);
});

test('rahasia webhook yang kosong tidak menggagalkan tombol, dan tidak ada yang dikirim', async () => {
  bungkamGalat();
  for (const [nomor, kosong] of [['A1148', ''], ['A1149', undefined]] as const) {
    vi.stubEnv('WEBHOOK_SECRET', kosong);
    expect((await hilangkan(nomor)).status).toBe(200);
    expect(await statusPesanan(nomor)).toBe('hilang');
  }
  expect(tangkapWebhook).not.toHaveBeenCalled();
});
