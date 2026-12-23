import { expect, test } from 'vitest';
import { bangunPengantar } from '@/agen/prompt';
import type { BarisKasus } from '@/db/tipe';

const kasus: BarisKasus = {
  id: 'k1', toko_id: 't1', jenis: 'paket_hilang', kunci_sumber: 'paket_hilang:A1128', nomor_pesanan: ['A1128'],
  jasa_kirim: 'jnt', nilai_klaim: 120000, rincian_nilai: null, waktu_acuan: new Date('2026-11-18T02:00:00Z'),
  tenggat: new Date('2026-12-03T02:00:00Z'), status: 'terbuka', id_retur_sim: null, id_klaim_sim: null, draf_klaim: null,
  diajukan_pada: null, nilai_ditawarkan: null, ditolak_pada: null, nilai_kembali: null, hasil_retur: null,
  alasan_tutup: null, dibuka_pada: new Date('2026-12-01T02:00:00Z'), ditutup_pada: null, dibuat_pada: new Date(0),
};

test('pengantar paket hilang sama dengan contoh di 04 bagian 9.2', () => {
  expect(bangunPengantar(kasus, 'Toko Rotan Jaya', new Date('2026-12-01T02:00:00Z'))).toBe(`KASUS paket_hilang, toko Toko Rotan Jaya.
Nomor pesanan: A1128. Jasa kirim: jnt.
Status kasus: terbuka.
Nilai klaim menurut sistem: Rp120.000.
Tenggat pengajuan: 2026-12-03T09:00:00+07:00, sisa 48 jam.
Kerjakan kasus ini sampai selesai dengan alat yang tersedia.`);
});

test('kasus tanpa nilai dan tenggat tidak menulis angka karangan', () => {
  const teks = bangunPengantar({ ...kasus, nilai_klaim: null, tenggat: null }, 'Toko Rotan Jaya', new Date(0));
  expect(teks).not.toMatch(/Rp|Tenggat|null/);
});
