import { eq } from 'drizzle-orm';
import { beforeAll, beforeEach, expect, test } from 'vitest';
import { isiAturan } from '@/db/aturan';
import { aturanKlaim, simRetur } from '@/db/skema';
import type { Db } from '@/db/tipe';
import { SkemaKejadianWebhook } from '@/bersama/tipe-pasar';
import { T0_BAWAAN } from '@/sim/benih';
import { majukanJam } from '@/sim/jam';
import {
  ajukanBanding, ambilKlaim, ambilPesanan, buatKlaim, daftarPelacakan, daftarPencairan, daftarPesanan,
  jamToko, resetToko, terapkanPutusan,
} from '@/sim/repo-sim';
import { dbUji } from '../bantuan/db';
import { badanKlaim, tokoSim } from '../bantuan/klaim-sim';

let db: Db;
let id: string;
beforeAll(async () => { db = await dbUji(); }, 20_000);
beforeEach(async () => { id = (await tokoSim(db)).sim_toko_id; });
const jam = (h: number) => new Date(T0_BAWAAN.getTime() + h * 3_600_000);
const gantiRugi = async (nomor = 'A1128') =>
  (await daftarPencairan(db, id, nomor)).filter((b) => b.jenis === 'ganti_rugi');

test('maju 24 jam menyelesaikan pengiriman biasa dan menambah tiga pesanan', async () => {
  const lain = await tokoSim(db);
  const kejadian = await majukanJam(db, id);
  expect(await jamToko(db, id)).toEqual(jam(24));
  expect(kejadian).toMatchObject([{ jenis: 'jam.maju', sim_toko_id: id, waktu_sim: jam(24).toISOString() }]);
  expect((await ambilPesanan(db, id, 'A1142'))?.status).toBe('terkirim');
  expect((await ambilPesanan(db, id, 'A1128'))?.status).toBe('dikirim');
  expect((await ambilPesanan(db, id, 'A1149'))?.status).toBe('terkirim');
  expect((await ambilPesanan(db, id, 'A1150'))?.status).toBe('dikirim');
  expect((await daftarPelacakan(db, id, 'A1142'))?.slice(-2).map((b) => b.kode)).toEqual(['diantar', 'terkirim']);
  expect((await daftarPencairan(db, id, 'A1142')).map((b) => b.jenis))
    .toEqual(['penjualan', 'biaya_admin', 'biaya_logistik']);
  const daftar = await daftarPesanan(db, id);
  expect(daftar).toHaveLength(153);
  expect(daftar.slice(0, 3).map((p) => [p.nomor, p.status])).toEqual([
    ['A1153', 'dikirim'], ['A1152', 'dikirim'], ['A1151', 'dikirim'],
  ]);
  expect(await jamToko(db, lain.sim_toko_id)).toEqual(T0_BAWAAN);
  expect(await daftarPesanan(db, lain.sim_toko_id)).toHaveLength(150);
});

test('pesanan baru mendapat pelacakan berurutan dan hanya satu pencairan saat tiba', async () => {
  await majukanJam(db, id);
  const awal = await ambilPesanan(db, id, 'A1151');
  for (let hari = 0; hari < 4; hari++) await majukanJam(db, id);
  expect((await daftarPelacakan(db, id, 'A1151'))?.map((b) => b.kode))
    .toEqual(['dijemput', 'transit', 'tiba_di_gudang', 'diantar', 'terkirim']);
  expect(await daftarPencairan(db, id, 'A1151')).toHaveLength(3);
  expect(await daftarPencairan(db, id, 'A1128')).toHaveLength(0);
  await resetToko(db, id);
  await majukanJam(db, id);
  expect(await ambilPesanan(db, id, 'A1151')).toEqual(awal);
});

test('nilai menurut aturan dibayar sekali, terkait ke klaim, dan jam.maju paling akhir', async () => {
  const { klaim } = await buatKlaim(db, id, { ...badanKlaim, nilai_diminta: 500_000 });
  const kejadian = await majukanJam(db, id, 72);
  for (const k of kejadian) SkemaKejadianWebhook.parse(k);
  expect(kejadian.map((k) => k.jenis)).toEqual(['klaim.diputuskan', 'retur.diterima_otomatis', 'jam.maju']);
  expect(kejadian[0].data).toEqual({ id_klaim: klaim.id });
  expect(await ambilKlaim(db, id, klaim.id)).toMatchObject({
    status: 'disetujui', nilai_disetujui: 120_000, diputuskan_pada: jam(72).toISOString(),
  });
  await majukanJam(db, id);
  expect(await gantiRugi()).toMatchObject([{ jumlah: 120_000, id_klaim: klaim.id, dicatat_pada: jam(72).toISOString() }]);
});

test('dua pemajuan serentak membayar sekali dan memakai nomor pesanan lanjutan', async () => {
  await buatKlaim(db, id, badanKlaim);
  const kejadian = (await Promise.all([majukanJam(db, id), majukanJam(db, id)])).flat();
  expect(kejadian.filter((k) => k.jenis === 'klaim.diputuskan')).toHaveLength(1);
  expect(await gantiRugi()).toHaveLength(1);
  expect(await jamToko(db, id)).toEqual(jam(48));
  expect(await daftarPesanan(db, id)).toHaveLength(156);
});

test.each([
  [150_000, 86_000, 64_000],
  [120_000, 60_000, 60_000],
  [200_000, 120_000, 64_000],
  [2, 1, 1],
])('klaim Rp%i dibagi ke semua nomor tanpa melampaui plafon tiap paket', async (nilai, jnt, sicepat) => {
  const { klaim } = await buatKlaim(db, id, {
    ...badanKlaim, nomor_pesanan: ['A1128', 'A1131'], nilai_diminta: nilai,
  });
  await majukanJam(db, id);
  expect((await ambilKlaim(db, id, klaim.id))?.nilai_disetujui).toBe(jnt + sicepat);
  expect(await gantiRugi()).toMatchObject([{ jumlah: jnt, id_klaim: klaim.id }]);
  expect(await gantiRugi('A1131')).toMatchObject([{ jumlah: sicepat, id_klaim: klaim.id }]);
});

test('jam tidak bisa dimundurkan atau dimajukan dengan pecahan', async () => {
  for (const jam of [-1, 0, 1.5]) await expect(majukanJam(db, id, jam)).rejects.toThrow(/jam/);
  expect(await jamToko(db, id)).toEqual(T0_BAWAAN);
});

test('jumlah pesanan mengikuti hari simulasi, terlepas dari ukuran langkah jam', async () => {
  const lain = await tokoSim(db);
  await majukanJam(db, id, 1);
  expect(await daftarPesanan(db, id)).toHaveLength(150);
  await majukanJam(db, id, 23);
  for (let i = 0; i < 4; i++) await majukanJam(db, id);
  await majukanJam(db, lain.sim_toko_id, 120);
  const daftar = await daftarPesanan(db, id);
  expect(daftar).toHaveLength(165);
  expect(await daftarPesanan(db, lain.sim_toko_id)).toEqual(daftar);
  expect(await daftarPelacakan(db, lain.sim_toko_id, 'A1151')).toEqual(await daftarPelacakan(db, id, 'A1151'));
  expect(await daftarPencairan(db, lain.sim_toko_id, 'A1151')).toHaveLength(3);
});

test('retur lewat tenggat pada hari kedua mengembalikan harga barang tepat sekali', async () => {
  const p = await ambilPesanan(db, id, 'A1137');
  expect((await majukanJam(db, id)).map((k) => k.jenis)).not.toContain('retur.diterima_otomatis');
  expect((await majukanJam(db, id)).map((k) => k.jenis)).toContain('retur.diterima_otomatis');
  expect((await majukanJam(db, id)).map((k) => k.jenis)).not.toContain('retur.diterima_otomatis');
  const refund = (await daftarPencairan(db, id, 'A1137')).filter((b) => b.jenis === 'pengembalian_dana');
  expect(refund).toMatchObject([{ jumlah: -p!.harga_barang }]);
  expect(await db.select().from(simRetur).where(eq(simRetur.sim_toko_id, id)))
    .toContainEqual(expect.objectContaining({ nomor_pesanan: 'A1137', status: 'diterima_otomatis' }));
});

test('tepat di 31 jam tenggat retur masih terbuka', async () => {
  expect((await majukanJam(db, id, 31)).map((k) => k.jenis)).toEqual(['jam.maju']);
  expect((await majukanJam(db, id, 1)).map((k) => k.jenis)).toContain('retur.diterima_otomatis');
});

test.each([true, false])('banding memakai tanggal asli dan bukti pengganti, lengkap = %s', async (lengkap) => {
  const { klaim } = await buatKlaim(db, id, { ...badanKlaim, bukti: [] });
  await majukanJam(db, id, 72);
  expect(await ambilKlaim(db, id, klaim.id)).toMatchObject({ status: 'ditolak', status_banding: 'tidak_ada' });
  await ajukanBanding(db, id, klaim.id, { teks: 'Tinjau lagi', bukti: lengkap ? badanKlaim.bukti : [] });
  const kejadian = await majukanJam(db, id);
  expect(kejadian.map((k) => k.jenis)).toEqual(['banding.diputuskan', 'jam.maju']);
  expect(await ambilKlaim(db, id, klaim.id)).toMatchObject({
    status: lengkap ? 'disetujui' : 'ditolak', status_banding: lengkap ? 'dikabulkan' : 'ditolak',
    diajukan_pada: T0_BAWAAN.toISOString(),
  });
  expect(await gantiRugi()).toHaveLength(lengkap ? 1 : 0);
});

test('satu toko memutuskan semua klaim tanpa menyentuh klaim toko lain', async () => {
  const lain = await tokoSim(db);
  const { klaim } = await buatKlaim(db, lain.sim_toko_id, badanKlaim);
  await buatKlaim(db, id, badanKlaim);
  await buatKlaim(db, id, { ...badanKlaim, nomor_pesanan: ['A1100'], kunci_idempotensi: 'lain' });
  expect((await majukanJam(db, id)).filter((k) => k.jenis === 'klaim.diputuskan')).toHaveLength(2);
  expect(await gantiRugi('A1100')).toMatchObject([{ jumlah: 96_000 }]);
  expect((await ambilKlaim(db, lain.sim_toko_id, klaim.id))?.status).toBe('menunggu');
});

test('galat aturan membatalkan seluruh pemajuan termasuk perubahan jam', async () => {
  await buatKlaim(db, id, badanKlaim);
  await db.delete(aturanKlaim).where(eq(aturanKlaim.jasa_kirim, 'jnt'));
  try {
    await expect(majukanJam(db, id)).rejects.toThrow(/jnt/);
    expect(await jamToko(db, id)).toEqual(T0_BAWAAN);
    expect(await gantiRugi()).toHaveLength(0);
  } finally {
    await isiAturan(db);
  }
});

test('keputusan panel dan pemajuan tidak bisa membayar klaim yang sama dua kali', async () => {
  const { klaim } = await buatKlaim(db, id, badanKlaim);
  await terapkanPutusan(db, id, klaim.id, { hasil: 'setujui' });
  expect((await majukanJam(db, id)).map((k) => k.jenis)).toEqual(['jam.maju']);
  expect(await gantiRugi()).toHaveLength(1);
});
