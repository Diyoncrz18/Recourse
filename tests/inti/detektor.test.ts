import { expect, test } from 'vitest';
import { ATURAN_BENIH } from '@/bersama/aturan-benih';
import { deteksiPaketHilang } from '@/inti/detektor';
import { T0_BAWAAN, bangunDataBenih } from '@/sim/benih';
import { dataApi } from '../bantuan/benih';

const { pesanan, pencairan, retur } = dataApi(bangunDataBenih());
const jam = (h: number) => new Date(T0_BAWAAN.getTime() + h * 3_600_000);
const paket = (nomor: string) => pesanan.find((p) => p.nomor === nomor)!;
const temuan = deteksiPaketHilang(pesanan, pencairan, ATURAN_BENIH, T0_BAWAAN);

test('data uji memakai bentuk API seller tanpa penanda macet atau berkas foto', () => {
  expect(paket('A1128')).not.toHaveProperty('macet');
  expect(paket('A1128').dikirim_pada).toBe(jam(-120).toISOString());
  expect(pencairan.find((b) => b.nomor_pesanan === 'A1100')).toMatchObject({
    id: expect.any(Number), dicatat_pada: expect.any(String), id_klaim: null,
  });
  const r = retur.find((r) => r.nomor_pesanan === 'A1137')!;
  expect(r).toMatchObject({
    id: expect.any(String), jumlah_foto: 1, dibuat_pada: jam(-17).toISOString(),
    tenggat: jam(31).toISOString(), ditanggapi_pada: null, alasan_tanggapan: null,
  });
  expect(r).not.toHaveProperty('foto');
  expect(retur.find((r) => r.nomor_pesanan === 'A1059')?.ditanggapi_pada).toBe(jam(-22 * 24).toISOString());
});

test('data uji mengurutkan pesanan terbaru dulu lalu nomor terbesar saat waktunya sama', () => {
  expect([pesanan[0].nomor, pesanan.at(-1)?.nomor]).toEqual(['A1150', 'A1001']);
  const d = bangunDataBenih();
  const sama = { ...d.pesanan[0], nomor: 'A1002' };
  const dua = dataApi({ ...d, pesanan: [d.pesanan[0], sama] });
  expect(dua.pesanan.map((p) => p.nomor)).toEqual(['A1002', 'A1001']);
});

test('data uji mengurutkan pencairan dari yang terlama lalu menurut urutan pencatatan', () => {
  const waktu = pencairan.map((b) => b.dicatat_pada);
  expect(waktu).toEqual(waktu.toSorted());
  const d = bangunDataBenih();
  const dua = dataApi({ ...d, pencairan: [d.pencairan[0], d.pencairan[0]] });
  expect(dua.pencairan.map((b) => b.id)).toEqual([1, 2]);
});

test('menemukan tepat enam kebocoran tertanam beserta nilainya', () => {
  expect(temuan.map((t) => [t.nomor_pesanan[0], t.nilai_klaim, t.status_awal]).sort()).toEqual([
    ['A1086', 78_000, 'hangus'], ['A1094', 140_000, 'hangus'], ['A1104', 95_000, 'hangus'],
    ['A1124', 450_000, 'terbuka'], ['A1128', 120_000, 'terbuka'], ['A1131', 64_000, 'terbuka'],
  ]);
});

test('nilai awal yang ditemukan Rp947.000 termasuk Rp313.000 yang hangus', () => {
  const total = (daftar: typeof temuan) => daftar.reduce((sum, t) => sum + t.nilai_klaim!, 0);
  expect(total(temuan)).toBe(947_000);
  expect(total(temuan.filter((t) => t.status_awal === 'hangus'))).toBe(313_000);
});

test('A1128 memakai waktu kirim untuk tenggat dan pengali ongkir untuk nilai klaim', () => {
  expect(temuan.find((t) => t.nomor_pesanan[0] === 'A1128')).toMatchObject({
    kunci_sumber: 'paket_hilang:A1128', jenis: 'paket_hilang', nomor_pesanan: ['A1128'], jasa_kirim: 'jnt',
    waktu_acuan: jam(-120), tenggat: jam(48),
    rincian_nilai: { rumus: 'tanpa_asuransi', pembatas: 'pengali_ongkir', nilai: 120_000 },
  });
});

test('tepat di ambang macet sudah dihitung macet, satu milidetik sebelumnya belum', () => {
  const satu = [paket('A1142')];
  const ambang = jam(48);
  expect(deteksiPaketHilang(satu, [], ATURAN_BENIH, new Date(ambang.getTime() - 1))).toEqual([]);
  expect(deteksiPaketHilang(satu, [], ATURAN_BENIH, ambang)).toHaveLength(1);
});

test('tepat di tenggat masih terbuka, satu milidetik sesudahnya hangus', () => {
  const satu = [paket('A1128')];
  const status = (waktu: Date) => deteksiPaketHilang(satu, [], ATURAN_BENIH, waktu)[0].status_awal;
  expect(status(jam(48))).toBe('terbuka');
  expect(status(new Date(jam(48).getTime() + 1))).toBe('hangus');
});

test('yang sudah diganti, baru terlambat, dan sudah sampai tidak menjadi kasus', () => {
  const nomor = temuan.map((t) => t.nomor_pesanan[0]);
  for (const n of ['A1100', 'A1142', 'A1132']) expect(nomor).not.toContain(n);
});

test('status hilang langsung terdeteksi meskipun estimasi tiba belum lewat', () => {
  const hilang = { ...paket('A1131'), estimasi_tiba: jam(12).toISOString() };
  expect(deteksiPaketHilang([hilang], [], ATURAN_BENIH, T0_BAWAAN)).toHaveLength(1);
});

test('hanya ganti rugi untuk nomor yang sama menutup peluang klaim', () => {
  const ganti = pencairan.find((b) => b.jenis === 'ganti_rugi')!;
  const lain = { ...ganti, jenis: 'pengembalian_dana' as const };
  const tanpaNomor = { ...ganti, nomor_pesanan: null };
  const satu = [paket('A1100')];
  expect(deteksiPaketHilang(satu, [lain, tanpaNomor], ATURAN_BENIH, T0_BAWAAN)).toHaveLength(1);
  expect(deteksiPaketHilang(satu, [ganti], ATURAN_BENIH, T0_BAWAAN)).toEqual([]);
});

test('ongkir nol tanpa asuransi tidak membuka kasus bila ganti ruginya nol', () => {
  const nol = { ...paket('A1131'), ongkir: 0 };
  expect(deteksiPaketHilang([nol], [], ATURAN_BENIH, T0_BAWAAN)).toEqual([]);
});

test('jasa kirim tanpa baris aturan tidak membuka kasus', () => {
  const asing = { ...paket('A1131'), jasa_kirim: 'kurir_antah' };
  expect(deteksiPaketHilang([asing], [], ATURAN_BENIH, T0_BAWAAN)).toEqual([]);
});

test('ambang yang kosong tidak membuat kiriman biasa langsung macet', () => {
  const aturan = ATURAN_BENIH.map((a) => ({ ...a, ambang_macet_hari: null }));
  expect(deteksiPaketHilang([paket('A1142')], [], aturan, T0_BAWAAN)).toEqual([]);
});

test('aturan berasuransi Pos Aja memakai 45 hari sejak kirim walau ongkir nol', () => {
  const pos = { ...paket('A1131'), jasa_kirim: 'pos_aja', berasuransi: true, ongkir: 0 };
  expect(deteksiPaketHilang([pos], [], ATURAN_BENIH, T0_BAWAAN)).toMatchObject([{
    nilai_klaim: 64_000, tenggat: jam((45 - 11) * 24), rincian_nilai: { rumus: 'dengan_asuransi' },
  }]);
});
