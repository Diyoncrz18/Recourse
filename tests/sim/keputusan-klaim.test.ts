import { expect, test } from 'vitest';
import { ATURAN_BENIH } from '@/bersama/aturan-benih';
import { T0_BAWAAN, bangunDataBenih } from '@/sim/benih';
import { putuskanKlaim } from '@/sim/keputusan-klaim';

const d = bangunDataBenih();
const lengkap = [{ jenis: 'resi' }, { jenis: 'detail_pesanan' }, { jenis: 'foto_paket' }];
type Masukan = Parameters<typeof putuskanKlaim>[0];
const klaim = (nomor: string, ubah: Partial<Masukan> = {}): Masukan => ({
  jenis: 'paket_hilang', nomor_pesanan: [nomor], nilai_diminta: 120_000,
  bukti: lengkap, diajukan_pada: T0_BAWAAN, ...ubah,
});
const putus = (k: Masukan) => putuskanKlaim(k, d.pesanan, d.pencairan, ATURAN_BENIH);

test.each([
  ['A1128', 120_000, 120_000],
  ['A1128', 500_000, 120_000],
  ['A1128', 70_000, 70_000],
  ['A1124', 450_000, 450_000],
  ['A1131', 120_000, 64_000],
] as const)('%s dengan permintaan Rp%i dibayar Rp%i sesuai batasnya', (nomor, diminta, disetujui) => {
  expect(putus(klaim(nomor, { nilai_diminta: diminta }))).toEqual({
    status: 'disetujui', nilai_disetujui: disetujui, alasan: null,
  });
});

test.each([
  ['A1100', 'Pesanan ini sudah menerima ganti rugi.'],
  ['A1132', 'Paket tercatat sudah terkirim.'],
  ['A1142', 'Paket masih dalam pengiriman.'],
  ['A1104', 'Klaim diajukan setelah tenggat.'],
])('%s ditolak sesuai keadaan pesanan', (nomor, alasan) => {
  expect(putus(klaim(nomor))).toEqual({ status: 'ditolak', nilai_disetujui: null, alasan });
});

test('alasan pertama menang meskipun pesanan lain dalam klaim tidak memenuhi syarat', () => {
  const k = klaim('A1132', { nomor_pesanan: ['A1132', 'A1100'], bukti: [] });
  expect(putus(k).alasan).toBe('Pesanan ini sudah menerima ganti rugi.');
});

test('tanpa foto ditolak, daftar kekurangan mengikuti aturan sebelum cek tenggat', () => {
  expect(putus(klaim('A1128', { bukti: lengkap.slice(0, 2) }))).toEqual({
    status: 'ditolak', nilai_disetujui: null, alasan: 'Bukti wajib tidak lengkap: foto_paket',
  });
  expect(putus(klaim('A1104', { bukti: [] })).alasan)
    .toBe('Bukti wajib tidak lengkap: resi, detail_pesanan, foto_paket');
});

test('tepat di tenggat masih boleh, satu milidetik sesudahnya ditolak', () => {
  const batas = new Date('2026-12-03T09:00:00+07:00');
  expect(putus(klaim('A1128', { diajukan_pada: batas })).status).toBe('disetujui');
  expect(putus(klaim('A1128', { diajukan_pada: new Date(batas.getTime() + 1) }))).toMatchObject({
    status: 'ditolak', alasan: 'Klaim diajukan setelah tenggat.',
  });
});

test('nomor pesanan dan aturan yang hilang tidak pernah meloloskan klaim', () => {
  expect(() => putus(klaim('Z9999'))).toThrow(/Z9999/);
  expect(() => putuskanKlaim(klaim('A1128'), d.pesanan, d.pencairan, [])).toThrow(/jnt/);
});
