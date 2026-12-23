import { randomUUID } from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { beforeEach, expect, test, vi } from 'vitest';
import { POST as buat } from '@/app/sim/api/v1/klaim/route';
import { GET as baca } from '@/app/sim/api/v1/klaim/[id]/route';
import { POST as banding } from '@/app/sim/api/v1/klaim/[id]/banding/route';
import { POST as batal } from '@/app/sim/api/v1/klaim/[id]/pembatalan/route';
import { POST as terima } from '@/app/sim/api/v1/klaim/[id]/penerimaan/route';
import { SkemaKlaim } from '@/bersama/tipe-pasar';
import { db } from '@/db/klien';
import { simPesanan } from '@/db/skema';
import { buatKlaim, daftarPencairan, hapusToko, terapkanPutusan } from '@/sim/repo-sim';
import { badanKlaim, tokoSim } from '../../bantuan/klaim-sim';

vi.mock('@/db/klien', async () => ({ db: await (await import('../../bantuan/db')).dbUji() }));
let toko: Awaited<ReturnType<typeof tokoSim>>;
beforeEach(async () => { toko = await tokoSim(db); });

const konteks = (id: string) => ({ params: Promise.resolve({ id }) });
function permintaan(badan?: unknown, kunci = toko.kunci_api, method = 'POST') {
  return new Request('http://uji.local/sim/api/v1/klaim', {
    method, headers: { Authorization: 'Bearer ' + kunci, 'Content-Type': 'application/json' },
    body: typeof badan === 'string' || badan instanceof ArrayBuffer ? badan : JSON.stringify(badan),
  });
}
const kirim = (badan: unknown = badanKlaim) => buat(permintaan(badan));
const baru = async () => SkemaKlaim.parse(await (await kirim()).json());
const bandingBaru = { teks: 'Mohon tinjau ulang.', bukti: [{ jenis: 'resi', nama: 'baru.json' }] };
const tolak = (id: string) => terapkanPutusan(db, toko.sim_toko_id, id, { hasil: 'tolak', alasan: 'Kurang bukti' });
const tawar = (id: string) => terapkanPutusan(db, toko.sim_toko_id, id, { hasil: 'sebagian', nilai: 60_000 });
const cair = (nomor = 'A1128') => daftarPencairan(db, toko.sim_toko_id, nomor);
async function galat(jawaban: Promise<Response>, status: number, kode: string) {
  const r = await jawaban;
  expect([r.status, (await r.json()).galat?.kode]).toEqual([status, kode]);
}

test('permintaan ulang dengan kunci yang sama mengembalikan klaim semula tanpa kolom internal', async () => {
  const r1 = await kirim();
  const r2 = await kirim({ ...badanKlaim, nilai_diminta: 12_000 });
  const k = await r1.json();
  expect([r1.status, r2.status]).toEqual([201, 200]);
  expect(k).toEqual(SkemaKlaim.parse(k));
  expect(k).toMatchObject({ status: 'menunggu', nilai_diminta: 120_000, status_banding: 'tidak_ada' });
  expect(await r2.json()).toEqual(k);
  const r = await baca(permintaan(undefined, toko.kunci_api, 'GET'), konteks(k.id));
  expect(await r.json()).toEqual(k);
  expect(await cair()).toEqual([]);
});

test('kunci berbeda untuk pesanan yang menunggu atau disetujui ditolak', async () => {
  const k = await baru();
  const ulang = { ...badanKlaim, kunci_idempotensi: 'kedua' };
  await galat(kirim(ulang), 409, 'KLAIM_SUDAH_ADA');
  await terapkanPutusan(db, toko.sim_toko_id, k.id, { hasil: 'setujui' });
  await galat(kirim(ulang), 409, 'KLAIM_SUDAH_ADA');
  expect((await (await kirim()).json()).status).toBe('disetujui');
});

test('kunci yang sama pada dua toko independen, semua nomor harus milik toko sendiri', async () => {
  const lain = await tokoSim(db);
  const k = await baru();
  const r = await buat(permintaan(badanKlaim, lain.kunci_api));
  expect(r.status).toBe(201);
  expect((await r.json()).id).not.toBe(k.id);
  await db.delete(simPesanan).where(and(eq(simPesanan.sim_toko_id, toko.sim_toko_id), eq(simPesanan.nomor, 'A1124')));
  await galat(kirim({ ...badanKlaim, kunci_idempotensi: 'baru', nomor_pesanan: ['A1131', 'A1124'] }),
    404, 'PESANAN_TIDAK_DITEMUKAN');
});

test('klaim milik toko lain dan id tidak sah dijawab 404 di seluruh tindakan', async () => {
  const k = await baru();
  const lain = await tokoSim(db);
  for (const id of [k.id, 'bukan-uuid', randomUUID()]) {
    for (const aksi of [baca, batal, terima, banding]) {
      await galat(aksi(permintaan(aksi === banding ? bandingBaru : undefined, lain.kunci_api), konteks(id)),
        404, 'KLAIM_TIDAK_DITEMUKAN');
    }
  }
  expect((await (await kirim()).json()).status).toBe('menunggu');
});

test('semua rute memeriksa kunci sebelum badan atau id', async () => {
  for (const aksi of [buat, baca, batal, terima, banding]) {
    await galat(aksi(permintaan('{', 'salah'), konteks('salah')), 401, 'KUNCI_SALAH');
  }
});

test('badan cacat, kolom tambahan, teks pendek, nomor ganda dan rupiah di luar rentang ditolak', async () => {
  for (const badan of ['{', { ...badanKlaim, status: 'disetujui' }, { ...badanKlaim, teks: 'x'.repeat(49) },
    { ...badanKlaim, nomor_pesanan: ['A1128', 'A1128'] }, { ...badanKlaim, nilai_diminta: 2_147_483_648 },
    { ...badanKlaim, bukti: [{ jenis: 'resi', nama: 'r', tambahan: true }] }]) {
    await galat(kirim(badan), 422, 'BADAN_TIDAK_SAH');
  }
  for (const badan of ['{', { ...bandingBaru, tambahan: true }, { teks: '', bukti: [] }]) {
    await galat(banding(permintaan(badan), konteks(randomUUID())), 422, 'BADAN_TIDAK_SAH');
  }
});

test('dua pembatalan sama-sama berhasil, setelah itu boleh mengajukan klaim baru', async () => {
  const { id } = await baru();
  for (let i = 0; i < 2; i++) {
    const r = await batal(permintaan(), konteks(id));
    expect([r.status, (await r.json()).status]).toEqual([200, 'dibatalkan']);
  }
  expect((await kirim({ ...badanKlaim, kunci_idempotensi: 'baru' })).status).toBe(201);
});

test('kunci idempotensi dibatasi agar muat di indeks unik', async () => {
  await galat(kirim({ ...badanKlaim, kunci_idempotensi: 'a'.repeat(257) }), 422, 'BADAN_TIDAK_SAH');
  expect((await kirim({ ...badanKlaim, kunci_idempotensi: 'a'.repeat(256) })).status).toBe(201);
});

test('toko yang terhapus sesudah otentikasi membuat kunci tidak berlaku saat menulis', async () => {
  await hapusToko(db, toko.sim_toko_id);
  await expect(buatKlaim(db, toko.sim_toko_id, badanKlaim)).rejects.toMatchObject({ status: 401, kode: 'KUNCI_SALAH' });
});

test('karakter nol pada teks dan bukti ditolak sebelum ditulis ke PostgreSQL', async () => {
  await galat(kirim({ ...badanKlaim, teks: badanKlaim.teks + '\0' }), 422, 'BADAN_TIDAK_SAH');
  await galat(kirim({ ...badanKlaim, bukti: [{ jenis: 'resi', nama: '\ud800' }] }), 422, 'BADAN_TIDAK_SAH');
  const { id } = await baru();
  await tolak(id);
  await galat(banding(permintaan({ ...bandingBaru, bukti: [{ jenis: 'resi', nama: 'a\0b' }] }),
    konteks(id)), 422, 'BADAN_TIDAK_SAH');
});

function utf8Rusak(badan: unknown) {
  const bita = new TextEncoder().encode(JSON.stringify(badan));
  bita[bita.indexOf('!'.charCodeAt(0))] = 0xff;
  return bita.buffer;
}

test('bita UTF-8 yang rusak tidak boleh mengambil kunci idempotensi milik karakter pengganti', async () => {
  await galat(kirim(utf8Rusak({ ...badanKlaim, kunci_idempotensi: 'k!1' })), 422, 'BADAN_TIDAK_SAH');
  expect((await kirim({ ...badanKlaim, kunci_idempotensi: 'k\ufffd1' })).status).toBe(201);
});

test('banding dengan bita UTF-8 yang rusak tidak mengubah klaim', async () => {
  const { id } = await baru();
  await tolak(id);
  const badan = utf8Rusak({ ...bandingBaru, teks: 'Tinjau!' });
  await galat(banding(permintaan(badan), konteks(id)), 422, 'BADAN_TIDAK_SAH');
  expect((await (await baca(permintaan(), konteks(id))).json()).status_banding).toBe('tidak_ada');
});

test.each(['pembatalan', 'penerimaan'])('%s menolak badan yang hanya berisi BOM', async (aksi) => {
  const { id } = await baru();
  const menerima = aksi === 'penerimaan';
  if (menerima) await tawar(id);
  const jalankan = menerima ? terima : batal;
  await galat(jalankan(permintaan('\ufeff'), konteks(id)), 422, 'BADAN_TIDAK_SAH');
  expect(await cair()).toHaveLength(0);
  expect((await (await baca(permintaan(), konteks(id))).json()).status)
    .toBe(menerima ? 'ditawar_sebagian' : 'menunggu');
});

test('badan tak terduga tidak boleh membatalkan klaim atau menerima tawaran', async () => {
  const { id } = await baru();
  await galat(batal(permintaan('{'), konteks(id)), 422, 'BADAN_TIDAK_SAH');
  await tawar(id);
  await galat(terima(permintaan({ nilai: 1 }), konteks(id)), 422, 'BADAN_TIDAK_SAH');
  expect(await cair()).toHaveLength(0);
  expect((await terima(permintaan(''), konteks(id))).status).toBe(200);
});

test('klaim yang diputuskan tidak bisa dibatalkan atau diputuskan ulang', async () => {
  const { id } = await baru();
  await tolak(id);
  await galat(batal(permintaan(), konteks(id)), 409, 'KLAIM_SUDAH_DIPUTUSKAN');
  await expect(tolak(id)).rejects.toMatchObject({ status: 409, kode: 'TIDAK_ADA_YANG_DIPUTUSKAN' });
  await expect(tolak(randomUUID())).rejects.toMatchObject({ status: 404 });
});

test('tawaran sebagian dibayar saat diterima, dua penerimaan tidak menggandakan dana', async () => {
  const k = await baru();
  await galat(terima(permintaan(), konteks(k.id)), 409, 'TIDAK_ADA_TAWARAN');
  await tawar(k.id);
  expect(await cair()).toHaveLength(0);
  const rs = await Promise.all([terima(permintaan(), konteks(k.id)), terima(permintaan(), konteks(k.id))]);
  for (const r of rs) {
    expect(r.status).toBe(200);
    expect(await r.json()).toMatchObject({ status: 'disetujui', nilai_disetujui: 60_000 });
  }
  expect(await cair()).toMatchObject([{ jumlah: 60_000, id_klaim: k.id }]);
});

test('menyetujui lewat panel tidak dapat membayar pesanan yang telah diganti lagi', async () => {
  const k = await (await kirim({ ...badanKlaim, nomor_pesanan: ['A1100'] })).json();
  await expect(terapkanPutusan(db, toko.sim_toko_id, k.id, { hasil: 'setujui' }))
    .rejects.toMatchObject({ status: 409, kode: 'KLAIM_SUDAH_ADA' });
  expect(await cair('A1100')).toMatchObject([{ jumlah: 96_000 }]);
});

test('tawaran yang didahului pembayaran klaim lain tidak bisa dicairkan lagi', async () => {
  const { id } = await baru();
  await tawar(id);
  const lain = await (await kirim({ ...badanKlaim, kunci_idempotensi: 'lain' })).json();
  await terapkanPutusan(db, toko.sim_toko_id, lain.id, { hasil: 'setujui' });
  await galat(terima(permintaan(), konteks(id)), 409, 'KLAIM_SUDAH_ADA');
  expect(await cair()).toHaveLength(1);
});

test('banding lama tidak boleh menyalip klaim baru yang masih menunggu atau sudah dibayar', async () => {
  const { id } = await baru();
  await tolak(id);
  const lain = await (await kirim({ ...badanKlaim, kunci_idempotensi: 'lain' })).json();
  await galat(banding(permintaan(bandingBaru), konteks(id)), 409, 'KLAIM_SUDAH_ADA');
  await terapkanPutusan(db, toko.sim_toko_id, lain.id, { hasil: 'setujui' });
  await galat(banding(permintaan(bandingBaru), konteks(id)), 409, 'KLAIM_SUDAH_ADA');
});

test('klaim dan tawaran beberapa paket harus menyisakan minimal satu rupiah per nomor', async () => {
  const b = { ...badanKlaim, nomor_pesanan: ['A1128', 'A1131'] };
  await galat(kirim({ ...b, nilai_diminta: 1 }), 422, 'BADAN_TIDAK_SAH');
  const { id } = await (await kirim(b)).json();
  await expect(terapkanPutusan(db, toko.sim_toko_id, id, { hasil: 'sebagian', nilai: 1 }))
    .rejects.toMatchObject({ status: 422, kode: 'BADAN_TIDAK_SAH' });
});

test('panel memvalidasi nilai tawaran dan panjang alasan sebelum mengubah klaim', async () => {
  const { id } = await baru();
  for (const nilai of [0, 120_000, 1.5, undefined]) {
    await expect(terapkanPutusan(db, toko.sim_toko_id, id, { hasil: 'sebagian', nilai }))
      .rejects.toMatchObject({ status: 422 });
  }
  for (const alasan of [undefined, 'abcd', 'a'.repeat(301), 'abcde\0', 'abcde\ud800']) {
    await expect(terapkanPutusan(db, toko.sim_toko_id, id, { hasil: 'tolak', alasan }))
      .rejects.toMatchObject({ status: 422 });
  }
  expect((await (await kirim()).json()).status).toBe('menunggu');
});

test.each(['setujui', 'tolak'] as const)('banding mengganti bukti sekali, lalu panel memilih %s', async (hasil) => {
  const { id } = await baru();
  const ajukan = (b = bandingBaru) => banding(permintaan(b), konteks(id));
  await galat(ajukan(), 409, 'BANDING_TIDAK_BERLAKU');
  await tolak(id);
  expect(await (await ajukan()).json()).toMatchObject({ status_banding: 'menunggu', bukti: bandingBaru.bukti });
  const r = await ajukan({ ...bandingBaru, bukti: [] });
  expect(r.status).toBe(200);
  expect((await r.json()).bukti).toEqual(bandingBaru.bukti);
  await expect(tawar(id)).rejects.toMatchObject({ status: 422 });
  const kejadian = await terapkanPutusan(db, toko.sim_toko_id, id, { hasil, alasan: 'Bukti belum cukup' });
  expect(kejadian.jenis).toBe('banding.diputuskan');
  const k = await (await baca(permintaan(), konteks(id))).json();
  expect(k.status_banding).toBe(hasil === 'setujui' ? 'dikabulkan' : 'ditolak');
  expect(await cair()).toHaveLength(hasil === 'setujui' ? 1 : 0);
  await galat(ajukan(), 409, 'BANDING_TIDAK_BERLAKU');
});
