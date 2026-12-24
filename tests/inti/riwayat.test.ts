import { expect, test } from 'vitest';
import { alatDitolakPemilik, bangunRiwayat, panggilanTertunda, pertanyaanTerbuka, type LangkahRingkas } from '@/inti/riwayat';

const dasar = { isi: null, indeks_panggilan: null, id_panggilan: null, nama_alat: null, hasil: null, status_hasil: null, meta: null };
const panggil = (id: string, name: string, args: unknown) => ({ id, type: 'function', function: { name, arguments: JSON.stringify(args) } });
const pengantar: LangkahRingkas = { ...dasar, nomor: 1, jenis: 'pengantar', giliran: 0, isi: { role: 'user', content: 'KASUS' } };
const model1: LangkahRingkas = { ...dasar, nomor: 2, jenis: 'model', giliran: 1, meta: { model: 'utama' }, isi: {
  role: 'assistant', content: null, reasoning_details: [{ id: 'r1' }],
  tool_calls: [panggil('a', 'ambil_detail_pesanan', { nomor_pesanan: 'A1128' }), panggil('b', 'lacak_resi', { nomor_pesanan: 'A1128' })] } };
const jawab = (nomor: number, giliran: number, indeks: number, id: string, nama: string, hasil: Record<string, unknown>, status = 'ok'): LangkahRingkas =>
  ({ ...dasar, nomor, jenis: 'hasil_alat', giliran, indeks_panggilan: indeks, id_panggilan: id, nama_alat: nama, hasil, status_hasil: status as never });

test('belum ada yang dijawab: dua pemanggilan tertunda, urut indeks', () => {
  expect(panggilanTertunda([pengantar, model1])).toEqual([
    { giliran: 1, indeks: 0, id: 'a', nama: 'ambil_detail_pesanan', argumen: { nomor_pesanan: 'A1128' } },
    { giliran: 1, indeks: 1, id: 'b', nama: 'lacak_resi', argumen: { nomor_pesanan: 'A1128' } }]);
});

test('satu dijawab: sisa satu', () => {
  expect(panggilanTertunda([pengantar, model1, jawab(3, 1, 0, 'a', 'ambil_detail_pesanan', { x: 1 })]).map((p) => p.indeks)).toEqual([1]);
});

test('hanya pengantar: tidak ada yang tertunda', () => {
  expect(panggilanTertunda([pengantar])).toEqual([]);
});

test('riwayat: pesan asisten dikirim balik utuh, dan tiap jawaban alat menjadi satu pesan urut indeks', () => {
  const r = bangunRiwayat([pengantar, model1, jawab(4, 1, 1, 'b', 'lacak_resi', { y: 2 }), jawab(3, 1, 0, 'a', 'ambil_detail_pesanan', { x: 1 })]);
  expect(r).toEqual([pengantar.isi, model1.isi,
    { role: 'tool', tool_call_id: 'a', content: '{"x":1}' },
    { role: 'tool', tool_call_id: 'b', content: '{"y":2}' }]);
});

test('dua giliran: jawaban dipasangkan per giliran, dan teks asisten tidak dihitung sebagai pemanggilan', () => {
  const model2: LangkahRingkas = { ...dasar, nomor: 5, jenis: 'model', giliran: 2, isi: {
    role: 'assistant', content: 'Cek pencairan dulu.', tool_calls: [panggil('c', 'ambil_pencairan', {})] } };
  const giliran1 = [jawab(3, 1, 0, 'a', 'ambil_detail_pesanan', { x: 1 }), jawab(4, 1, 1, 'b', 'lacak_resi', { y: 2 })];
  expect(panggilanTertunda([model2, ...giliran1, model1, pengantar])).toEqual(
    [{ giliran: 2, indeks: 0, id: 'c', nama: 'ambil_pencairan', argumen: {} }]);
  const r = bangunRiwayat([jawab(6, 2, 0, 'c', 'ambil_pencairan', { z: 3 }), model2, ...giliran1, model1, pengantar]);
  expect(r.map((p) => p.role)).toEqual(['user', 'assistant', 'tool', 'tool', 'assistant', 'tool']);
  expect(r[5]).toEqual({ role: 'tool', tool_call_id: 'c', content: '{"z":3}' });
});

test('id jawaban diambil dari pesan asisten, dan jawaban tanpa hasil menjadi objek kosong', () => {
  const giliran1 = [jawab(3, 1, 0, 'lain', 'ambil_detail_pesanan', { x: 1 }), { ...jawab(4, 1, 1, 'b', 'lacak_resi', {}), hasil: null }];
  expect(bangunRiwayat([pengantar, model1, ...giliran1]).slice(2)).toEqual([
    { role: 'tool', tool_call_id: 'a', content: '{"x":1}' },
    { role: 'tool', tool_call_id: 'b', content: '{}' }]);
});

test('catatan tidak masuk riwayat', () => {
  const catatan: LangkahRingkas = { ...dasar, nomor: 3, jenis: 'catatan', giliran: 1 };
  expect(bangunRiwayat([pengantar, catatan])).toEqual([pengantar.isi]);
});

test('membangun riwayat saat masih ada yang tertunda melempar galat', () => {
  expect(() => bangunRiwayat([pengantar, model1])).toThrow();
});

test('pertanyaan pemilik terbuka sampai dijawab dengan jawab_pemilik', () => {
  const tanya = jawab(3, 1, 0, 'a', 'ajukan_klaim', { status: 'pertanyaan_pemilik', pertanyaan: 'Kenapa segini?' }, 'pertanyaan_pemilik');
  expect(pertanyaanTerbuka([pengantar, tanya])).toBe('Kenapa segini?');
  const gagal = jawab(5, 2, 0, 'c', 'jawab_pemilik', { galat: { kode: 'ARGUMEN_TIDAK_SAH' } }, 'galat');
  expect(pertanyaanTerbuka([pengantar, tanya, gagal])).toBe('Kenapa segini?');
  expect(pertanyaanTerbuka([pengantar, tanya, jawab(5, 2, 0, 'c', 'jawab_pemilik', { ok: true })])).toBeNull();
});

test('alat yang pernah ditolak pemilik tercatat', () => {
  const tolak = jawab(3, 1, 0, 'a', 'ajukan_klaim', { status: 'ditolak_pemilik' }, 'ditolak_pemilik');
  expect(alatDitolakPemilik([pengantar, tolak])).toEqual(['ajukan_klaim']);
  expect(alatDitolakPemilik([pengantar])).toEqual([]);
  const lain = jawab(4, 1, 1, 'b', 'lacak_resi', { ok: true });
  expect(alatDitolakPemilik([pengantar, tolak, lain, { ...tolak, nomor: 6, giliran: 2 }])).toEqual(['ajukan_klaim']);
});
