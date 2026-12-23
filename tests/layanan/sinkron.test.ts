import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { HARI_MS } from '@/bersama/aturan';
import type { KabarPeriksa } from '@/bersama/kabar-periksa';
import { db } from '@/db/klien';
import { kasus, langkah, run } from '@/db/skema';
import type { Lingkungan } from '@/layanan/lingkungan';
import { hitungPapan } from '@/layanan/papan';
import { daftarKasus, kasusMilik, ubahStatusKasus } from '@/layanan/repo-kasus';
import { runHidup, tulisLangkah } from '@/layanan/repo-run';
import { sinkronkanToko } from '@/layanan/sinkron';
import { majukanJam } from '@/sim/jam';
import { kosongkan } from '../bantuan/db';
import { tokoDemoUji } from '../bantuan/toko-demo';

vi.mock('@/db/klien', async () => ({ db: await (await import('../bantuan/db')).dbUji() }));

beforeEach(() => kosongkan(db));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const padaJam = (l: Lingkungan, waktu: Date): Lingkungan => ({ ...l, pasar: { ...l.pasar, jam: async () => waktu } });

test('sinkronisasi pertama membuka enam kasus dan membuat tiga run', async () => {
  const { toko, l } = await tokoDemoUji();
  expect(await sinkronkanToko(l, toko.id)).toEqual({
    waktu_sim: '2026-12-01T02:00:00.000Z', kasus_baru: 6, kasus_berubah: 0,
  });
  const semua = await daftarKasus(l.db, toko.id);
  expect(semua.filter((k) => k.status === 'terbuka')).toHaveLength(3);
  expect(semua.filter((k) => k.status === 'hangus')).toHaveLength(3);
  const daftarRun = await l.db.select().from(run);
  expect(daftarRun.map((r) => r.status)).toEqual(['berjalan', 'berjalan', 'berjalan']);
  const pengantar = await l.db.select().from(langkah);
  expect(pengantar.map((x) => [x.jenis, x.giliran, x.nomor])).toEqual([['pengantar', 0, 1], ['pengantar', 0, 1], ['pengantar', 0, 1]]);
});

test('kasus yang ditemukan sudah hangus langsung ditutup pada jam simulasi, yang terbuka belum', async () => {
  const { toko, l } = await tokoDemoUji();
  await sinkronkanToko(l, toko.id);
  const jam = await l.pasar.jam();
  for (const k of await daftarKasus(l.db, toko.id)) {
    expect(k.dibuka_pada).toEqual(jam);
    expect(k.ditutup_pada).toEqual(k.status === 'hangus' ? jam : null);
  }
});

test('sinkronisasi kedua tidak mengubah apa pun', async () => {
  const { toko, l } = await tokoDemoUji();
  await sinkronkanToko(l, toko.id);
  const sebelum = [await db.select().from(kasus), await db.select().from(run), await db.select().from(langkah)];
  expect(await sinkronkanToko(l, toko.id)).toMatchObject({ kasus_baru: 0, kasus_berubah: 0 });
  expect([await db.select().from(kasus), await db.select().from(run), await db.select().from(langkah)]).toEqual(sebelum);
});

test('dua sinkronisasi bersamaan tidak membuat kasus atau run ganda', async () => {
  const { toko, l } = await tokoDemoUji();
  const hasil = await Promise.all([sinkronkanToko(l, toko.id), sinkronkanToko(l, toko.id)]);
  expect(hasil[0].kasus_baru + hasil[1].kasus_baru).toBe(6);
  expect(await daftarKasus(l.db, toko.id)).toHaveLength(6);
  expect(await l.db.select().from(run)).toHaveLength(3);
});

// Membaca kasus lebih dulu, tetapi baru menulis sesudah sinkronisasi lain selesai.
async function balapan(l: Lingkungan, tokoId: string) {
  const jam = await l.pasar.jam();
  let lepas = () => {};
  const giliran = new Promise<void>((r) => { lepas = r; });
  const telat = sinkronkanToko({ ...l, pasar: { ...l.pasar, jam: async () => { await giliran; return jam; } } }, tokoId);
  await db.select().from(kasus);
  const lebihDulu = await sinkronkanToko(l, tokoId);
  lepas();
  return { lebihDulu, telat: await telat };
}

test('sinkronisasi yang kalah cepat tidak membuka kasus dan run kedua', async () => {
  const { toko, l } = await tokoDemoUji();
  const h = await balapan(l, toko.id);
  expect([h.lebihDulu.kasus_baru, h.telat.kasus_baru]).toEqual([6, 0]);
  expect(await daftarKasus(db, toko.id)).toHaveLength(6);
  expect(await db.select().from(run)).toHaveLength(3);
});

test('sinkronisasi yang kalah cepat tidak menghanguskan kasus dua kali', async () => {
  const { toko, l, simTokoId } = await tokoDemoUji();
  await sinkronkanToko(l, toko.id);
  for (let i = 0; i < 3; i++) await majukanJam(db, simTokoId);
  const h = await balapan(l, toko.id);
  expect([h.lebihDulu.kasus_berubah, h.telat.kasus_berubah]).toEqual([1, 0]);
  expect(await db.select().from(langkah).where(eq(langkah.jenis, 'catatan'))).toHaveLength(1);
});

test('galat di tengah penulisan tidak meninggalkan kasus tanpa run', async () => {
  const { toko, l } = await tokoDemoUji();
  // Menolak baris run terakhir, sesudah beberapa kasus dan run tersisip.
  await db.execute(`CREATE FUNCTION tolak() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN IF (SELECT count(*) FROM run) >= 2 THEN RAISE EXCEPTION 'uji'; END IF; RETURN NEW; END $$`);
  await db.execute('CREATE TRIGGER tolak BEFORE INSERT ON run FOR EACH ROW EXECUTE FUNCTION tolak()');
  try {
    await expect(sinkronkanToko(l, toko.id)).rejects.toThrow();
  } finally {
    await db.execute('DROP FUNCTION tolak CASCADE');
  }
  expect(await daftarKasus(db, toko.id)).toEqual([]);
  expect(await sinkronkanToko(l, toko.id)).toMatchObject({ kasus_baru: 6 });
  expect(await db.select().from(run)).toHaveLength(3);
});

test('papan toko baru: ditemukan Rp947.000, hangus Rp313.000', async () => {
  const { toko, l } = await tokoDemoUji();
  await sinkronkanToko(l, toko.id);
  const papan = await hitungPapan(l, toko);
  expect(papan.uang).toEqual({ ditemukan: 947000, diajukan: 0, kembali: 0, hangus: 313000 });
  expect(papan).toMatchObject({
    toko: { nama: 'Toko Rotan Jaya', jenis: 'pengunjung', url_panel: toko.sim_url_panel },
    waktu_sim: '2026-12-01T02:00:00.000Z', retur: { ditanggapi: 0, lolos_otomatis: 0 },
    perlu_keputusan: [], dikerjakan_sendiri: [], ada_run_berjalan: true,
  });
});

test('daftar kasus di papan: yang masih berjalan dulu, tenggat terdekat di atas', async () => {
  const { toko, l } = await tokoDemoUji();
  await sinkronkanToko(l, toko.id);
  const { kasus: baris } = await hitungPapan(l, toko);
  expect(baris.map((k) => [k.nomor_pesanan[0], k.status, k.status_run])).toEqual([
    ['A1128', 'terbuka', 'berjalan'], ['A1131', 'terbuka', 'berjalan'], ['A1124', 'terbuka', 'berjalan'],
    ['A1086', 'hangus', null], ['A1094', 'hangus', null], ['A1104', 'hangus', null],
  ]);
  expect(baris[0]).toMatchObject({ jenis: 'paket_hilang', jasa_kirim: 'jnt', nilai_klaim: 120000, tenggat: '2026-12-03T02:00:00.000Z' });
});

test('papan toko yang belum disinkronkan kosong', async () => {
  const { toko, l } = await tokoDemoUji();
  expect(await hitungPapan(l, toko)).toMatchObject({
    uang: { ditemukan: 0, diajukan: 0, kembali: 0, hangus: 0 }, kasus: [], ada_run_berjalan: false,
  });
});

test('kasus tepat 30 hari masih dihitung papan uang, satu milidetik sesudahnya tidak', async () => {
  const { toko, l } = await tokoDemoUji();
  await sinkronkanToko(l, toko.id);
  const batas = (await l.pasar.jam()).getTime() + 30 * HARI_MS;
  expect((await hitungPapan(padaJam(l, new Date(batas)), toko)).uang.ditemukan).toBe(947000);
  expect((await hitungPapan(padaJam(l, new Date(batas + 1)), toko)).uang.ditemukan).toBe(0);
});

test('diajukan dan kembali dihitung dari kasus yang diajukan dan dananya masuk', async () => {
  const { toko, l } = await tokoDemoUji();
  await sinkronkanToko(l, toko.id);
  const [a, b] = await daftarKasus(db, toko.id);
  const diajukan_pada = await l.pasar.jam();
  await ubahStatusKasus(db, a.id, ['terbuka'], 'dana_masuk', { diajukan_pada, nilai_kembali: 100_000 });
  await ubahStatusKasus(db, b.id, ['terbuka'], 'diajukan', { diajukan_pada });
  expect((await hitungPapan(l, toko)).uang).toEqual({ ditemukan: 947000, diajukan: 184000, kembali: 100000, hangus: 313000 });
});

test('setelah tiga hari A1128 hangus, tetapi A1131 yang tepat di tenggat masih terbuka', async () => {
  const { toko, l, simTokoId } = await tokoDemoUji();
  await sinkronkanToko(l, toko.id);
  for (let i = 0; i < 3; i++) await majukanJam(l.db, simTokoId);
  expect((await sinkronkanToko(l, toko.id)).kasus_berubah).toBe(1);
  const semua = await daftarKasus(l.db, toko.id);
  const status = Object.fromEntries(semua.map((k) => [k.nomor_pesanan[0], k.status]));
  expect([status.A1128, status.A1131, status.A1124]).toEqual(['hangus', 'terbuka', 'terbuka']);
  const [r] = await l.db.select().from(run).where(eq(run.status, 'selesai'));
  expect(r.alasan_akhir).toBe('TENGGAT_LEWAT');
  expect((await hitungPapan(l, toko)).uang.hangus).toBe(433000);

  const a1128 = semua.find((k) => k.nomor_pesanan[0] === 'A1128')!;
  expect(a1128.ditutup_pada).toEqual(await l.pasar.jam());
  expect(await runHidup(db, a1128.id)).toBeNull();
  const jejak = await db.select().from(langkah).where(eq(langkah.run_id, r.id)).orderBy(langkah.nomor);
  expect(jejak.map((x) => [x.nomor, x.jenis])).toEqual([[1, 'pengantar'], [2, 'catatan']]);
  expect(jejak[1].hasil).toEqual({ pesan: expect.stringContaining('Tenggat') });
});

test('pengantar memuat nomor pesanan, nilai, dan tenggat dari kode', async () => {
  const { toko, l } = await tokoDemoUji();
  await sinkronkanToko(l, toko.id);
  const teks = (await l.db.select().from(langkah)).map((x) => (x.isi as { parts: { text: string }[] }).parts[0].text);
  expect(teks.find((t) => t.includes('A1128'))).toContain('Rp120.000');
});

test('perubahan status dari status yang sudah lewat tidak mengubah baris', async () => {
  const { toko, l } = await tokoDemoUji();
  await sinkronkanToko(l, toko.id);
  const [k] = await daftarKasus(db, toko.id);
  expect(await ubahStatusKasus(db, k.id, ['terbuka'], 'diajukan')).toBe(true);
  expect(await ubahStatusKasus(db, k.id, ['terbuka'], 'hangus')).toBe(false);
  expect((await kasusMilik(db, toko.id, k.id)).status).toBe('diajukan');
});

test('kasus toko lain, id yang tidak ada, dan id rusak sama-sama 404', async () => {
  const a = await tokoDemoUji();
  const b = await tokoDemoUji();
  await sinkronkanToko(b.l, b.toko.id);
  const [milikB] = await daftarKasus(db, b.toko.id);
  for (const id of [milikB.id, randomUUID(), 'bukan-uuid'])
    await expect(kasusMilik(db, a.toko.id, id)).rejects.toMatchObject({ status: 404, kode: 'TIDAK_DITEMUKAN' });
});

test('langkah yang ditulis bersamaan mendapat nomor berurutan', async () => {
  const { toko, l } = await tokoDemoUji();
  await sinkronkanToko(l, toko.id);
  const [r] = await db.select().from(run).limit(1);
  const catatan = { jenis: 'catatan', giliran: 0 } as const;
  await Promise.all([1, 2, 3].map(() => tulisLangkah(db, r.id, catatan)));
  const nomor = await db.select({ nomor: langkah.nomor }).from(langkah).where(eq(langkah.run_id, r.id)).orderBy(langkah.nomor);
  expect(nomor.map((x) => x.nomor)).toEqual([1, 2, 3, 4]);
});

test('sinkronisasi mengabarkan setiap langkah menurut urutannya', async () => {
  const { toko, l, simTokoId } = await tokoDemoUji();
  const pertama: KabarPeriksa[] = [];
  await sinkronkanToko(l, toko.id, (k) => pertama.push(k));
  const [pesanan, pencairan] = [(await l.pasar.daftarPesanan()).length, (await l.pasar.pencairan()).length];
  expect(pertama).toEqual([
    { langkah: 'ambil_data', pesanan, pencairan },
    { langkah: 'cari_paket', ditemukan: 6, baru: 6 },
    { langkah: 'cek_tenggat', lewat: 0 },
    { langkah: 'simpan', waktu_sim: '2026-12-01T02:00:00.000Z', kasus_baru: 6, kasus_berubah: 0 },
  ]);
  for (let i = 0; i < 3; i++) await majukanJam(l.db, simTokoId);
  const kedua: KabarPeriksa[] = [];
  await sinkronkanToko(l, toko.id, (k) => kedua.push(k));
  expect(kedua.slice(2)).toEqual([
    { langkah: 'cek_tenggat', lewat: 1 }, expect.objectContaining({ langkah: 'simpan', kasus_berubah: 1 }),
  ]);
});
