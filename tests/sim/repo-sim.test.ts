import { eq } from 'drizzle-orm';
import { beforeAll, beforeEach, expect, test } from 'vitest';
import { simJam } from '@/db/skema';
import type { Db } from '@/db/tipe';
import { hilangkanPaket } from '@/sim/kejadian';
import { batalkanKlaim, buatKlaim, daftarPelacakan, isiPanel } from '@/sim/repo-sim';
import { dbUji } from '../bantuan/db';
import { badanKlaim, tokoSim } from '../bantuan/klaim-sim';

let db: Db;
let toko: string;
beforeAll(async () => { db = await dbUji(); }, 20_000);
beforeEach(async () => {
  toko = (await tokoSim(db)).sim_toko_id;
  await tokoSim(db);
});

const kodePaket = async () => Object.fromEntries((await isiPanel(db, toko)).paket.map((p) => [p.nomor, p.kode]));

test('isi panel di T0: paket yang belum sampai beserta kode pelacakan terakhirnya, sisanya hanya jumlah', async () => {
  const isi = await isiPanel(db, toko);
  expect([isi.sekarang, isi.jumlahSampai, isi.klaim]).toEqual([new Date('2026-12-01T09:00:00+07:00'), 137, []]);
  expect(isi.paket.map((p) => p.nomor)).toEqual([
    'A1086', 'A1094', 'A1100', 'A1104', 'A1124', 'A1128', 'A1131', 'A1142', 'A1146', 'A1147', 'A1148', 'A1149', 'A1150',
  ]);
  expect(isi.paket.find((p) => p.nomor === 'A1128')).toEqual({
    nomor: 'A1128', nama_produk: 'Lampu gantung rotan', jasa_kirim: 'jnt', status: 'dikirim',
    estimasi_tiba: new Date('2026-11-27T09:00:00+07:00'), kode: 'tiba_di_gudang',
  });
  expect(isi.paket.find((p) => p.nomor === 'A1131')).toMatchObject({ status: 'hilang', kode: 'hilang' });
});

test('paket yang dihilangkan memakai kode hilang walau waktunya sama dengan baris sebelumnya', async () => {
  expect((await kodePaket()).A1150).toBe('transit');
  const transit = (await daftarPelacakan(db, toko, 'A1150'))!.at(-1)!.waktu;
  await db.update(simJam).set({ sekarang: new Date(transit) }).where(eq(simJam.sim_toko_id, toko));
  await hilangkanPaket(db, toko, 'A1150');
  expect((await kodePaket()).A1150).toBe('hilang');
});

test('klaim tampil beserta nama produknya, kecuali yang dibatalkan', async () => {
  const { klaim } = await buatKlaim(db, toko, badanKlaim);
  expect((await isiPanel(db, toko)).klaim).toEqual([{
    id: klaim.id, nomor_pesanan: ['A1128'], nama_produk: 'Lampu gantung rotan', nilai_diminta: 120_000,
    bukti: badanKlaim.bukti, status: 'menunggu', nilai_disetujui: null, status_banding: 'tidak_ada',
  }]);
  await batalkanKlaim(db, toko, klaim.id);
  expect((await isiPanel(db, toko)).klaim).toEqual([]);
});
