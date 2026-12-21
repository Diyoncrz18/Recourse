import { randomUUID } from 'node:crypto';
import { sql } from 'drizzle-orm';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Klaim } from '@/bersama/tipe-pasar';
import { db } from '@/db/klien';
import { GalatPasar, adminBuatToko, adminHapusToko, adminResetToko, buatKlienPasar } from '@/layanan/pasar-klien';
import { terapkanPutusan } from '@/sim/repo-sim';
import { ambilLokal } from '../bantuan/ambil-lokal';
import { badanKlaim } from '../bantuan/klaim-sim';

vi.mock('@/db/klien', async () => ({ db: await (await import('../bantuan/db')).dbUji() }));

const dasar = 'http://uji.local/sim/api/v1';
const badan = { nama: 'Toko Uji', url_webhook: 'http://uji.local/api/webhook/pasarsim' };
const gagal = { status: 502, kode: 'PASAR_TIDAK_MENJAWAB' };
const buat = async () => {
  const t = await adminBuatToko(badan);
  return { id: t.sim_toko_id, klien: buatKlienPasar(dasar + '/', t.kunci_api) };
};

beforeEach(() => {
  vi.stubEnv('APP_URL', 'http://uji.local');
  vi.stubEnv('PASARSIM_URL', dasar);
  vi.stubEnv('PASARSIM_ADMIN_KEY', randomUUID());
  vi.stubGlobal('fetch', ambilLokal);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

test('klien membaca jam, pesanan, pelacakan dan pencairan melalui HTTP', async () => {
  const { klien } = await buat();
  expect(await klien.jam()).toEqual(new Date('2026-12-01T09:00:00+07:00'));
  expect(await klien.daftarPesanan()).toHaveLength(150);
  expect((await klien.pesanan('A1128'))?.harga_barang).toBe(185_000);
  expect((await klien.pelacakan('A1128')).at(-1)?.lokasi).toContain('Bekasi');
  expect(await klien.pencairan('A1100')).toMatchObject([{ jenis: 'ganti_rugi', jumlah: 96_000 }]);
  expect((await klien.pencairan()).length).toBeGreaterThan(1);
});

test('hanya pesanan dan klaim yang tidak ditemukan menjadi null', async () => {
  const { klien } = await buat();
  expect(await klien.pesanan('Z9999')).toBeNull();
  expect(await klien.klaim(randomUUID())).toBeNull();
  await expect(klien.pelacakan('Z9999')).rejects.toMatchObject({ status: 404, kode: 'PESANAN_TIDAK_DITEMUKAN' });
  await expect(klien.batalkanKlaim(randomUUID())).rejects.toMatchObject({ status: 404, kode: 'KLAIM_TIDAK_DITEMUKAN' });
});

test('kunci salah melempar GalatPasar 401 termasuk pada metode yang bisa menghasilkan null', async () => {
  const klien = buatKlienPasar(dasar, 'ps_' + '0'.repeat(48));
  for (const r of [() => klien.daftarPesanan(), () => klien.klaim('id'), () => klien.pesanan('A1128')]) {
    await expect(r()).rejects.toMatchObject({ name: 'GalatPasar', status: 401, kode: 'KUNCI_SALAH' });
  }
});

test('klaim hanya bisa dibaca pemiliknya dan pembatalan bisa diulang', async () => {
  const { klien } = await buat();
  const lain = await buat();
  const k = await klien.ajukanKlaim(badanKlaim);
  expect(await klien.klaim(k.id)).toEqual(k);
  expect(await lain.klien.klaim(k.id)).toBeNull();
  expect((await klien.batalkanKlaim(k.id)).status).toBe('dibatalkan');
  expect((await klien.batalkanKlaim(k.id)).status).toBe('dibatalkan');
});

test('huruf kapital pada UUID klaim tetap menunjuk klaim yang sama saat dibatalkan', async () => {
  const { klien } = await buat();
  const k = await klien.ajukanKlaim(badanKlaim);
  const hasil = await klien.batalkanKlaim(k.id.toUpperCase());
  expect(hasil).toMatchObject({ id: k.id, status: 'dibatalkan' });
});

test('huruf kapital pada UUID toko tidak mengubah identitas saat reset', async () => {
  const id = 'afab1a72-b2ba-4cfd-84b1-72a658b6ba2c';
  vi.stubGlobal('fetch', async () => Response.json({ sim_toko_id: id }));
  await expect(adminResetToko(id.toUpperCase())).resolves.toBeUndefined();
});

test('klien meneruskan penolakan tindakan, lalu menerima tawaran tanpa mengirim badan', async () => {
  const { klien, id } = await buat();
  const k = await klien.ajukanKlaim(badanKlaim);
  await expect(klien.terimaSebagian(k.id)).rejects.toMatchObject({ status: 409, kode: 'TIDAK_ADA_TAWARAN' });
  await terapkanPutusan(db, id, k.id, { hasil: 'sebagian', nilai: 60_000 });
  expect(await klien.terimaSebagian(k.id)).toMatchObject({ status: 'disetujui', nilai_disetujui: 60_000 });
  expect(await klien.pencairan('A1128')).toMatchObject([{ id_klaim: k.id, jumlah: 60_000 }]);
});

test('banding mengirim teks dan bukti pengganti', async () => {
  const { klien, id } = await buat();
  const k = await klien.ajukanKlaim({ ...badanKlaim, bukti: [] });
  await terapkanPutusan(db, id, k.id, { hasil: 'tolak', alasan: 'Bukti kurang' });
  const hasil = await klien.ajukanBanding(k.id, { teks: 'Mohon periksa lagi.', bukti: badanKlaim.bukti });
  expect(hasil).toMatchObject({ status_banding: 'menunggu', bukti: badanKlaim.bukti });
});

test('reset mempertahankan kunci dan menghapus klaim, hapus toko membatalkan kuncinya', async () => {
  const { klien, id } = await buat();
  const k = await klien.ajukanKlaim(badanKlaim);
  await adminResetToko(id);
  expect(await klien.klaim(k.id)).toBeNull();
  expect(await klien.daftarPesanan()).toHaveLength(150);
  await adminHapusToko(id);
  await expect(klien.jam()).rejects.toMatchObject({ status: 401 });
});

test('semua pembacaan dan tindakan memeriksa kontrak jawaban', async () => {
  const k = buatKlienPasar(dasar, 'uji');
  const id = randomUUID();
  vi.stubGlobal('fetch', async () => Response.json({ data: [{ nomor: 1 }] }));
  const panggil = [
    () => k.jam(), () => k.daftarPesanan(), () => k.pesanan('A1100'), () => k.pelacakan('A1100'),
    () => k.pencairan(), () => k.ajukanKlaim(badanKlaim), () => k.klaim(id), () => k.batalkanKlaim(id),
    () => k.terimaSebagian(id), () => k.ajukanBanding(id, { teks: 'Ulang', bukti: [] }),
    () => adminBuatToko(badan), () => adminResetToko(id), () => adminHapusToko(id),
  ];
  for (const jalankan of panggil) await expect(jalankan()).rejects.toMatchObject(gagal);
});

test('reset tidak mengaku berhasil untuk id toko yang berbeda', async () => {
  vi.stubGlobal('fetch', async () => Response.json({ sim_toko_id: randomUUID() }));
  await expect(adminResetToko(randomUUID())).rejects.toMatchObject(gagal);
});

test('jaringan putus, batas waktu dan JSON rusak menjadi GalatPasar 502', async () => {
  const k = buatKlienPasar(dasar, 'uji');
  for (const masalah of [new TypeError('fetch failed'), new DOMException('Terlalu lama', 'TimeoutError')]) {
    vi.stubGlobal('fetch', async () => { throw masalah; });
    await expect(k.jam()).rejects.toBeInstanceOf(GalatPasar);
    await expect(k.jam()).rejects.toMatchObject(gagal);
  }
  vi.stubGlobal('fetch', async () => new Response('<html>'));
  await expect(k.jam()).rejects.toMatchObject(gagal);
});

test('permintaan memakai waktu 10 detik, menolak pengalihan dan memisahkan kedua kunci', async () => {
  const waktu = vi.spyOn(AbortSignal, 'timeout');
  const catatan: Request[] = [];
  vi.stubGlobal('fetch', async (alamat: RequestInfo | URL, opsi?: RequestInit) => {
    const req = new Request(alamat, opsi);
    catatan.push(req);
    return ambilLokal(req);
  });
  const { klien } = await buat();
  await klien.jam();
  expect(catatan.map((r) => [r.headers.has('authorization'), r.headers.has('x-pasarsim-admin')]))
    .toEqual([[false, true], [true, false]]);
  expect(catatan.every((r) => r.redirect === 'error' && r.cache === 'no-store')).toBe(true);
  expect(waktu.mock.calls).toEqual([[10_000], [10_000]]);
});

test('nomor dan id adalah satu segmen jalur atau satu nilai kueri', async () => {
  const k = buatKlienPasar(dasar, 'uji');
  const jalur: string[] = [];
  vi.stubGlobal('fetch', async (masukan: RequestInfo | URL) => {
    jalur.push(new Request(masukan).url);
    return Response.json({ galat: { kode: 'TIDAK_DITEMUKAN', pesan: 'Tidak ada.' } }, { status: 404 });
  });
  await k.pesanan('A/1?#');
  await k.klaim('K/2');
  await expect(k.pencairan('A&x=1')).rejects.toMatchObject({ status: 404 });
  expect(jalur).toEqual([dasar + '/pesanan/A%2F1%3F%23', dasar + '/klaim/K%2F2',
    dasar + '/pencairan?nomor_pesanan=A%26x%3D1']);
});

test('tanpa kunci admin, permintaan tidak dikirim', async () => {
  vi.stubEnv('PASARSIM_ADMIN_KEY', undefined);
  const kirim = vi.fn();
  vi.stubGlobal('fetch', kirim);
  await expect(adminBuatToko(badan)).rejects.toMatchObject(gagal);
  expect(kirim).not.toHaveBeenCalled();
});

test('jawaban 404 tanpa JSON hanya menjadi null untuk pembacaan pesanan dan klaim', async () => {
  vi.stubGlobal('fetch', async () => new Response(null, { status: 404 }));
  const k = buatKlienPasar(dasar, 'uji');
  expect(await k.pesanan('Z9999')).toBeNull();
  expect(await k.klaim('id')).toBeNull();
  await expect(k.pelacakan('Z9999')).rejects.toMatchObject({ name: 'GalatPasar', status: 404 });
});

test('bita UTF-8 rusak pada jawaban pelacakan tidak menjadi karakter pengganti', async () => {
  const data = [{ waktu: '2026-12-01T02:00:00Z', kode: 'dikirim', lokasi: 'Bekasi', keterangan: 'Tiba!' }];
  const bita = new TextEncoder().encode(JSON.stringify({ data }));
  bita[bita.indexOf('!'.charCodeAt(0))] = 0xff;
  vi.stubGlobal('fetch', async () => new Response(bita));
  await expect(buatKlienPasar(dasar, 'uji').pelacakan('A1128')).rejects.toMatchObject(gagal);
});

test('jawaban admin harus memuat satu token pada jalur masuk panel', async () => {
  const jawaban = await adminBuatToko(badan);
  for (const jalur of ['/selain-panel?token=uji', '/pasarsim/masuk', '/pasarsim/masuk?token=',
    '/pasarsim/masuk?token=satu&token=dua']) {
    vi.stubGlobal('fetch', async () => Response.json({ ...jawaban, url_panel: 'http://uji.local' + jalur }, { status: 201 }));
    await expect(adminBuatToko(badan)).rejects.toMatchObject(gagal);
  }
});

test('alamat aplikasi dengan garis miring di akhir menghasilkan jalur masuk panel yang sama', async () => {
  vi.stubEnv('APP_URL', 'http://uji.local/');
  const t = await adminBuatToko(badan);
  expect(new URL(t.url_panel).pathname).toBe('/pasarsim/masuk');
});

test.each([
  ['https://lain.local', 'a'.repeat(64)], ['http://uji.local', 'token-pendek'],
  ['http://uji.local', 'z'.repeat(64)], ['http://tamu@uji.local', 'a'.repeat(64)],
])('tolak asal atau bentuk token panel yang tidak sah dari %s', async (asal, token) => {
  const toko = await adminBuatToko(badan);
  const url_panel = asal + '/pasarsim/masuk?token=' + token;
  vi.stubGlobal('fetch', async () => Response.json({ ...toko, url_panel }, { status: 201 }));
  await expect(adminBuatToko(badan)).rejects.toMatchObject(gagal);
});

test('penolakan penyimpanan toko simulasi tidak membocorkan parameter kueri ke log', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  await db.execute(sql`ALTER TABLE sim_toko ADD CONSTRAINT tolak_uji CHECK (nama <> 'Tolak Uji')`);
  try {
    await expect(adminBuatToko({ ...badan, nama: 'Tolak Uji' })).rejects.toMatchObject({ status: 500 });
    expect(log).toHaveBeenCalledOnce();
    const pesan = log.mock.calls.flat().map(String).join();
    expect(/Tolak Uji|[0-9a-f]{64}/.test(pesan)).toBe(false);
  } finally {
    await db.execute(sql`ALTER TABLE sim_toko DROP CONSTRAINT tolak_uji`);
  }
});

test('jawaban dengan nomor pesanan atau id klaim lain tidak diterima', async () => {
  const { klien } = await buat();
  const [pesanan, data, klaim] = await Promise.all([
    klien.pesanan('A1124'), klien.pencairan('A1100'), klien.ajukanKlaim(badanKlaim),
  ]);
  vi.stubGlobal('fetch', async () => Response.json(pesanan));
  await expect(klien.pesanan('A1128')).rejects.toMatchObject(gagal);
  vi.stubGlobal('fetch', async () => Response.json({ data }));
  await expect(klien.pencairan('A1128')).rejects.toMatchObject(gagal);
  vi.stubGlobal('fetch', async () => Response.json(klaim));
  const id = randomUUID();
  await expect(klien.klaim(id)).rejects.toMatchObject(gagal);
  await expect(klien.batalkanKlaim(id)).rejects.toMatchObject(gagal);
  await expect(klien.terimaSebagian(id)).rejects.toMatchObject(gagal);
  await expect(klien.ajukanBanding(id, { teks: 'Ulang', bukti: [] })).rejects.toMatchObject(gagal);
});

const diajukan: Klaim = {
  id: randomUUID(), jenis: 'paket_hilang', nomor_pesanan: ['A1128'], nilai_diminta: 120_000,
  teks: badanKlaim.teks, bukti: badanKlaim.bukti, diajukan_pada: '2026-12-01T02:00:00Z',
  status: 'menunggu', nilai_disetujui: null, alasan_keputusan: null, diputuskan_pada: null, status_banding: 'tidak_ada',
};

test.each([
  { nomor_pesanan: ['A1124'] }, { nomor_pesanan: [] }, { nomor_pesanan: ['A1128', 'A1128'] },
  { status: 'dibatalkan' }, { status_banding: 'menunggu' }, { nilai_diminta: 1 },
  { id: 'bukan-uuid' }, { nilai_disetujui: 120_000 }, { diputuskan_pada: diajukan.diajukan_pada },
  { alasan_keputusan: 'Klaim ditolak.' },
])('jawaban 201 harus sesuai pengajuan baru, tolak %j', async (perubahan) => {
  vi.stubGlobal('fetch', async () => Response.json({ ...diajukan, ...perubahan }, { status: 201 }));
  await expect(buatKlienPasar(dasar, 'uji').ajukanKlaim(badanKlaim)).rejects.toMatchObject(gagal);
});

test('semua nomor pengajuan baru harus sama, urutannya boleh berbeda', async () => {
  const klien = buatKlienPasar(dasar, 'uji');
  const banyak = { ...badanKlaim, nomor_pesanan: ['A1128', 'A1124'] };
  const jawaban = (nomor_pesanan: string[]) => Response.json({ ...diajukan, nomor_pesanan }, { status: 201 });
  vi.stubGlobal('fetch', async () => jawaban(['A1124', 'A1128']));
  await expect(klien.ajukanKlaim(banyak)).resolves.toMatchObject({ id: diajukan.id });
  vi.stubGlobal('fetch', async () => jawaban(['A1128', 'A1128']));
  await expect(klien.ajukanKlaim(banyak)).rejects.toMatchObject(gagal);
});

test('jawaban 200 untuk kunci yang sama tetap mengembalikan klaim lama setelah pembatalan', async () => {
  const { klien } = await buat();
  const k = await klien.ajukanKlaim(badanKlaim);
  const lama = await klien.batalkanKlaim(k.id);
  expect(await klien.ajukanKlaim({ ...badanKlaim, nomor_pesanan: ['A1124'] })).toEqual(lama);
});

test.each(['batalkanKlaim', 'terimaSebagian'] as const)('%s menolak jawaban yang masih menunggu', async (aksi) => {
  vi.stubGlobal('fetch', async () => Response.json(diajukan));
  await expect(buatKlienPasar(dasar, 'uji')[aksi](diajukan.id)).rejects.toMatchObject(gagal);
});

test('penerimaan harus menyertakan nilai ganti rugi positif', async () => {
  const klien = buatKlienPasar(dasar, 'uji');
  for (const nilai_disetujui of [null, 0]) {
    vi.stubGlobal('fetch', async () => Response.json({ ...diajukan, status: 'disetujui', nilai_disetujui }));
    await expect(klien.terimaSebagian(diajukan.id)).rejects.toMatchObject(gagal);
  }
});

test('banding hanya berhasil jika berstatus menunggu pada klaim yang ditolak', async () => {
  const klien = buatKlienPasar(dasar, 'uji');
  for (const keadaan of [{ status: 'ditolak' }, { status_banding: 'menunggu' }]) {
    vi.stubGlobal('fetch', async () => Response.json({ ...diajukan, ...keadaan }));
    await expect(klien.ajukanBanding(diajukan.id, { teks: 'Ulang', bukti: [] })).rejects.toMatchObject(gagal);
  }
});

test('status sukses lain tidak berarti pengajuan atau pembuatan toko sudah selesai', async () => {
  const toko = await adminBuatToko(badan);
  vi.stubGlobal('fetch', async () => Response.json(toko, { status: 202 }));
  await expect(adminBuatToko(badan)).rejects.toMatchObject(gagal);
  vi.stubGlobal('fetch', async () => Response.json(diajukan, { status: 202 }));
  await expect(buatKlienPasar(dasar, 'uji').ajukanKlaim(badanKlaim)).rejects.toMatchObject(gagal);
});

test('bantuan lokal menjawab 404 untuk jalur atau metode yang tidak ada', async () => {
  expect((await ambilLokal(dasar + '/tidak-ada')).status).toBe(404);
  expect((await ambilLokal(dasar + '/jam', { method: 'POST' })).status).toBe(404);
});
