import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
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

test('bantuan lokal menjawab 404 untuk jalur atau metode yang tidak ada', async () => {
  expect((await ambilLokal(dasar + '/tidak-ada')).status).toBe(404);
  expect((await ambilLokal(dasar + '/jam', { method: 'POST' })).status).toBe(404);
});
