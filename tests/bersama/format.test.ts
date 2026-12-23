import { expect, test } from 'vitest';
import { hariTanggal, namaJasaKirim, rupiah, sisaWaktu, tanggalPendek, waktuWib } from '@/bersama/format';
import { JASA_KIRIM } from '@/bersama/nilai';

test('uang ditulis dalam rupiah dengan titik ribuan', () => {
  expect(rupiah(120000)).toBe('Rp120.000');
  expect(rupiah(1240000)).toBe('Rp1.240.000');
  expect(rupiah(0)).toBe('Rp0');
});

test('kode jasa kirim menjadi nama, kode tak dikenal dibiarkan', () => {
  expect(namaJasaKirim('jnt')).toBe('J&T');
  expect(namaJasaKirim('kurir_antah')).toBe('kurir_antah');
  for (const kode of JASA_KIRIM) expect(namaJasaKirim(kode)).not.toBe(kode);
});

test('sisa waktu: 48 jam ke atas dalam hari, kurang dari itu dalam jam, sesudah tenggat lewat', () => {
  const t = new Date('2026-12-03T09:00:00+07:00');
  expect(sisaWaktu(new Date('2026-12-01T09:00:00+07:00'), t)).toBe('sisa 2 hari');
  expect(sisaWaktu(new Date('2026-12-01T09:00:00.001+07:00'), t)).toBe('sisa 47 jam');
  expect(sisaWaktu(new Date('2026-12-02T02:00:00+07:00'), t)).toBe('sisa 31 jam');
  expect(sisaWaktu(t, t)).toBe('sisa 0 jam');
  expect(sisaWaktu(new Date(t.getTime() + 1), t)).toBe('lewat');
});

test('waktu ditampilkan dalam WIB walau server memakai UTC', () => {
  expect(waktuWib(new Date('2026-12-01T18:30:00Z'))).toBe('2 Desember 2026, 01.30 WIB');
});

test('tanggal pendek mengikuti hari di WIB', () => {
  expect(tanggalPendek(new Date('2026-11-13T18:30:00Z'))).toBe('14 Nov');
});

test('hari dan tanggal mengikuti WIB', () => {
  expect(hariTanggal(new Date('2026-12-01T09:00:00+07:00'))).toBe('Selasa, 1 Des');
  expect(hariTanggal(new Date('2026-12-01T18:30:00Z'))).toBe('Rabu, 2 Des');
});
