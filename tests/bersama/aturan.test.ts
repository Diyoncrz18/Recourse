import { eq } from 'drizzle-orm';
import { expect, test } from 'vitest';
import { HARI_MS, biayaLogistik, cariAturan, tenggatKlaim } from '@/bersama/aturan';
import { ATURAN_BENIH } from '@/bersama/aturan-benih';
import { JASA_KIRIM } from '@/bersama/nilai';
import { isiAturan, muatAturan } from '@/db/aturan';
import { aturanKlaim } from '@/db/skema';
import { dbUji } from '../bantuan/db';

test('tabel benih berisi 16 baris dan ambang selalu di bawah tenggat', () => {
  expect(ATURAN_BENIH).toHaveLength(16);
  const hilang = ATURAN_BENIH.filter((a) => a.jenis === 'paket_hilang');
  expect(hilang).toHaveLength(14);
  const bedaRumus: Record<string, (number | null)[]> = { gosend: [null, 10000000], jnt_cargo: [10, 2000000] };
  for (const a of hilang) {
    expect(a.ambang_macet_hari!).toBeLessThan(a.tenggat_hari);
    expect(a.bukti_wajib).toEqual(['resi', 'detail_pesanan', 'foto_paket']);
    expect(a.plafon_dengan_asuransi).toBe(100000000);
    expect([a.pengali_ongkir, a.plafon_tanpa_asuransi], a.jasa_kirim).toEqual(bedaRumus[a.jasa_kirim] ?? [10, 1000000]);
  }
  expect(hilang.filter((a) => a.label_sumber === 'asumsi').map((a) => a.jasa_kirim).sort()).toEqual(['jnt', 'ninja']);
});

test('setiap jasa kirim punya tepat satu baris paket hilang', () => {
  const hilang = ATURAN_BENIH.filter((a) => a.jenis === 'paket_hilang').map((a) => a.jasa_kirim);
  expect(hilang.sort()).toEqual([...JASA_KIRIM].sort());
});

test('baris resmi punya URL dan tanggal cek, baris asumsi tidak bertanggal', () => {
  for (const a of ATURAN_BENIH) {
    const resmi = a.label_sumber === 'resmi';
    const dicek = a.jenis === 'retur' ? '2026-12-14' : '2026-12-16';
    expect(a.dicek_pada, a.jasa_kirim).toBe(resmi ? dicek : null);
    if (resmi) expect(a.url_sumber, a.jasa_kirim).toMatch(/^https:\/\/seller(-id)?\./);
  }
});

test('baris dengan plafon asuransi menyebut halaman asuransinya', () => {
  const berplafon = ATURAN_BENIH.filter((a) => a.plafon_dengan_asuransi !== null);
  expect(berplafon).toHaveLength(14);
  for (const a of berplafon) expect(a.sumber, a.jasa_kirim).toContain('Asuransi Pengiriman Shopee');
});

test.each([
  ['bluebird', 3, 1], ['grab_sameday', 3, 1], ['gosend', 7, 3], ['jnt', 7, 3], ['sicepat', 14, 3],
  ['anteraja', 14, 3], ['ninja', 14, 5], ['spx', 15, 3], ['jnt_cargo', 15, 3], ['indopaket', 15, 5],
  ['id_express', 15, 5], ['sentral_cargo', 15, 5], ['jne', 14, 5], ['pos_aja', 90, 7],
])('tenggat dan ambang %s', (jasa, tenggat, ambang) => {
  const a = cariAturan(ATURAN_BENIH, jasa, 'paket_hilang')!;
  expect([a.tenggat_hari, a.ambang_macet_hari]).toEqual([tenggat, ambang]);
});

test('cariAturan jatuh ke baris bintang, lalu null', () => {
  expect(cariAturan(ATURAN_BENIH, 'jnt', 'retur')!.tenggat_hari).toBe(2);
  expect(cariAturan(ATURAN_BENIH, 'sicepat', 'selisih_berat')!.toleransi_berat_gram).toBe(200);
  expect(cariAturan(ATURAN_BENIH, 'kurir_antah', 'paket_hilang')).toBeNull();
});

test('baris jasa kirim yang persis menang atas baris bintang', () => {
  const umum = cariAturan(ATURAN_BENIH, '*', 'retur')!;
  const khusus = { ...umum, jasa_kirim: 'jnt', tenggat_hari: 5 };
  expect(cariAturan([umum, khusus], 'jnt', 'retur')).toBe(khusus);
});

test('tenggat adalah waktu acuan ditambah hari kali 24 jam', () => {
  const acuan = new Date('2026-11-26T09:00:00+07:00');
  const jnt = cariAturan(ATURAN_BENIH, 'jnt', 'paket_hilang')!;
  expect(tenggatKlaim(jnt, acuan, false)).toEqual(new Date('2026-12-03T09:00:00+07:00'));
  const pos = cariAturan(ATURAN_BENIH, 'pos_aja', 'paket_hilang')!;
  expect(tenggatKlaim(pos, acuan, true).getTime() - acuan.getTime()).toBe(45 * HARI_MS);
  expect(tenggatKlaim(pos, acuan, false).getTime() - acuan.getTime()).toBe(90 * HARI_MS);
});

test('pesanan berasuransi tanpa tenggat khusus memakai tenggat biasa', () => {
  const acuan = new Date('2026-11-26T09:00:00+07:00');
  const jnt = cariAturan(ATURAN_BENIH, 'jnt', 'paket_hilang')!;
  expect(tenggatKlaim(jnt, acuan, true)).toEqual(new Date('2026-12-03T09:00:00+07:00'));
});

test.each([[1, 690], [500, 690], [501, 1150], [1000, 1150], [2000, 1840], [2001, 3220], [5000, 3220], [5001, 5060]])(
  'biaya logistik %i gram adalah Rp%i', (gram, biaya) => expect(biayaLogistik(gram)).toBe(biaya));

test('berat yang bukan angka ditolak, bukan diberi tarif', () => {
  expect(() => biayaLogistik(NaN)).toThrow('NaN');
});

test('isiAturan boleh dijalankan berulang dan memulihkan baris yang berubah', async () => {
  const db = await dbUji();
  await isiAturan(db);
  await db.update(aturanKlaim).set({ tenggat_hari: 99, dicek_pada: null }).where(eq(aturanKlaim.jasa_kirim, 'spx'));
  await isiAturan(db);
  const isi = await muatAturan(db);
  expect(isi).toHaveLength(16);
  expect(isi).toEqual(expect.arrayContaining(ATURAN_BENIH));
});

test('dbUji sudah berisi tabel aturan', async () => {
  expect(await muatAturan(await dbUji())).toHaveLength(16);
});
