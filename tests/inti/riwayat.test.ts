import { expect, test } from 'vitest';
import { alatDitolakPemilik, bangunRiwayat, panggilanTertunda, pertanyaanTerbuka, type LangkahRingkas } from '@/inti/riwayat';

const dasar = { isi: null, indeks_panggilan: null, id_panggilan: null, nama_alat: null, hasil: null, status_hasil: null, meta: null };
const pengantar: LangkahRingkas = { ...dasar, nomor: 1, jenis: 'pengantar', giliran: 0, isi: { role: 'user', parts: [{ text: 'KASUS' }] } };
const model1: LangkahRingkas = { ...dasar, nomor: 2, jenis: 'model', giliran: 1, meta: { model: 'utama' }, isi: { role: 'model', parts: [
  { functionCall: { id: 'a', name: 'ambil_detail_pesanan', args: { nomor_pesanan: 'A1128' } }, thoughtSignature: 'ttd-1' },
  { functionCall: { id: 'b', name: 'lacak_resi', args: { nomor_pesanan: 'A1128' } } }] } };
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

test('riwayat berselang-seling, dan jawaban satu giliran digabung dalam satu Content', () => {
  const r = bangunRiwayat([pengantar, model1, jawab(4, 1, 1, 'b', 'lacak_resi', { y: 2 }), jawab(3, 1, 0, 'a', 'ambil_detail_pesanan', { x: 1 })]);
  expect(r).toEqual([pengantar.isi, model1.isi, { role: 'user', parts: [
    { functionResponse: { id: 'a', name: 'ambil_detail_pesanan', response: { x: 1 } } },
    { functionResponse: { id: 'b', name: 'lacak_resi', response: { y: 2 } } }] }]);
});

test('dua giliran: jawaban dipasangkan per giliran, dan indeks hanya menghitung functionCall', () => {
  const model2: LangkahRingkas = { ...dasar, nomor: 5, jenis: 'model', giliran: 2, isi: { role: 'model', parts: [
    { text: 'Cek pencairan dulu.' }, { functionCall: { id: 'c', name: 'ambil_pencairan', args: {} } }] } };
  const giliran1 = [jawab(3, 1, 0, 'a', 'ambil_detail_pesanan', { x: 1 }), jawab(4, 1, 1, 'b', 'lacak_resi', { y: 2 })];
  expect(panggilanTertunda([model2, ...giliran1, model1, pengantar])).toEqual(
    [{ giliran: 2, indeks: 0, id: 'c', nama: 'ambil_pencairan', argumen: {} }]);
  const r = bangunRiwayat([jawab(6, 2, 0, 'c', 'ambil_pencairan', { z: 3 }), model2, ...giliran1, model1, pengantar]);
  expect(r.map((k) => k.role)).toEqual(['user', 'model', 'user', 'model', 'user']);
  expect(r[4]).toEqual({ role: 'user', parts: [{ functionResponse: { id: 'c', name: 'ambil_pencairan', response: { z: 3 } } }] });
});

test('catatan tidak masuk riwayat', () => {
  const catatan: LangkahRingkas = { ...dasar, nomor: 3, jenis: 'catatan', giliran: 1 };
  expect(bangunRiwayat([pengantar, catatan])).toEqual([pengantar.isi]);
});

test('membangun riwayat saat masih ada yang tertunda melempar galat', () => {
  expect(() => bangunRiwayat([pengantar, model1])).toThrow();
});

test('gantiTandaTangan mengganti tanda tangan pada functionCall tanpa mengubah langkah aslinya', () => {
  const lengkap = [pengantar, model1, jawab(3, 1, 0, 'a', 'x', {}), jawab(4, 1, 1, 'b', 'y', {})];
  const r = bangunRiwayat(lengkap, { gantiTandaTangan: true });
  expect((r[1].parts![0] as { thoughtSignature: string }).thoughtSignature).toBe('skip_thought_signature_validator');
  expect(r[1].parts![1]).not.toHaveProperty('thoughtSignature');
  expect((model1.isi as { parts: { thoughtSignature: string }[] }).parts[0].thoughtSignature).toBe('ttd-1');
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

test('pemanggilan tanpa id: tertunda dengan id null, dan jawabannya tanpa id', () => {
  const tanpaId: LangkahRingkas = { ...dasar, nomor: 2, jenis: 'model', giliran: 1, isi: { role: 'model', parts: [
    { functionCall: { name: 'lacak_resi', args: {} } }] } };
  expect(panggilanTertunda([pengantar, tanpaId])[0].id).toBeNull();
  const hasil: LangkahRingkas = { ...jawab(3, 1, 0, 'x', 'lacak_resi', { y: 2 }), id_panggilan: null };
  expect(bangunRiwayat([pengantar, tanpaId, hasil])[2]).toEqual(
    { role: 'user', parts: [{ functionResponse: { name: 'lacak_resi', response: { y: 2 } } }] });
});
