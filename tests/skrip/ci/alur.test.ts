import { expect, test } from 'vitest';
import { barisBaruDariDiff, berkasDariNameStatus, nomorIssueDariCabang, periksaAlur } from '../../../skrip/ci/alur';
import type { DataPr, KodeAlur } from '../../../skrip/ci/alur';

const definisi = (centang: boolean[]) =>
  '## Definisi selesai\n' + centang.map((c, i) => `- [${c ? 'x' : ' '}] butir ${i + 1}`).join('\n');
const lengkap = definisi(Array(9).fill(true));
const paket = { dependencies: { zod: '4.6.7' }, devDependencies: { vitest: '5.1.2' } };
const prSah = (ubah: Partial<DataPr> = {}): DataPr => ({
  judul: 'feat(sim): api baca seller', badan: `Closes #11\n\n${lengkap}`,
  dasar: 'development', kepala: 'issue-11-pasarsim-baca', label: [],
  pesanCommit: ['feat(sim): api baca seller'],
  berkas: [{ jalur: 'src/sim/repo-sim.ts', status: 'A' }, { jalur: 'tests/app/sim/api-baca.test.ts', status: 'A' },
    { jalur: 'docs/progres-pengerjaan.md', status: 'M' }],
  barisBaru: [{ jalur: 'src/sim/repo-sim.ts', isi: 'export const x = 1;' }],
  paket, paketDasar: paket, ...ubah,
});
const kode = (ubah: Partial<DataPr>) => periksaAlur(prSah(ubah)).map((p) => p.kode);
const srcSaja = (lain: string) => [{ jalur: 'src/sim/repo-sim.ts', status: 'M' as const }, { jalur: lain, status: 'M' as const }];
const coverage = { ...paket, devDependencies: { vitest: '5.1.2', '@vitest/coverage-v8': '5.1.2' } };

test('PR yang mengikuti semua aturan tidak punya pelanggaran', () => expect(kode({})).toEqual([]));

test.each<[string, Partial<DataPr>, KodeAlur]>([
  ['cabang kerja tanpa pola issue-nomor ditolak', { kepala: 'fitur-baru' }, 'CABANG'],
  ['PR ke main dari selain development ditolak', { dasar: 'main', judul: 'rilis: api baca' }, 'CABANG'],
  ['cabang dok- yang mengubah kode ditolak', { kepala: 'dok-perbaiki-typo', judul: 'docs: perbaiki typo' }, 'CABANG'],
  ['judul tanpa jenis conventional commit ditolak', { judul: 'Tambah API baca' }, 'JUDUL'],
  ['judul dengan ruang di luar daftar ditolak', { judul: 'feat(ci): api baca' }, 'JUDUL'],
  ['ringkasan judul 73 karakter ditolak', { judul: `docs: ${'a'.repeat(73)}` }, 'JUDUL'],
  ['judul berakhir titik ditolak', { judul: 'feat(sim): api baca seller.' }, 'JUDUL'],
  ['Closes dengan nomor lain dari nomor cabang ditolak', { badan: `Closes #12\n\n${lengkap}` }, 'ISSUE'],
  ['badan tanpa Closes ditolak', { badan: lengkap }, 'ISSUE'],
  ['satu kotak definisi selesai belum dicentang ditolak', { badan: `Closes #11\n\n${definisi([...Array(8).fill(true), false])}` }, 'DEFINISI_SELESAI'],
  ['definisi selesai dengan 8 butir ditolak', { badan: `Closes #11\n\n${definisi(Array(8).fill(true))}` }, 'DEFINISI_SELESAI'],
  ['commit dengan trailer Co-authored-by alat AI ditolak', { pesanCommit: ['feat(sim): x\n\nCo-Authored-By: Claude <noreply@anthropic.com>'] }, 'COMMIT'],
  ['commit tanpa format conventional commit ditolak', { pesanCommit: ['wip'] }, 'COMMIT'],
  ['tanda pisah panjang di baris baru ditolak', { barisBaru: [{ jalur: 'docs/a.md', isi: 'a \u2014 b' }] }, 'TANDA_PISAH'],
  ['tanda pisah sedang di badan PR ditolak', { badan: `Closes #11 \u2013 api\n\n${lengkap}` }, 'TANDA_PISAH'],
  ['perubahan src tanpa catatan progres ditolak', { berkas: srcSaja('tests/app/sim/api-baca.test.ts') }, 'PROGRES'],
  ['perubahan berkas ts di src tanpa uji ditolak', { berkas: srcSaja('docs/progres-pengerjaan.md') }, 'UJI'],
  ['migrasi lama yang diubah ditolak', { berkas: [...prSah().berkas, { jalur: 'drizzle/0000_moaning_magus.sql', status: 'M' }] }, 'MIGRASI'],
  ['berkas .env.local ditolak', { berkas: [...prSah().berkas, { jalur: '.env.local', status: 'A' }] }, 'BERKAS_RAHASIA'],
  ['versi dependensi dengan tanda ^ ditolak', { paket: { ...paket, dependencies: { zod: '^4.6.7' } } }, 'VERSI_DEPENDENSI'],
  ['dependensi baru tanpa bagian Dependensi baru ditolak', { paket: coverage }, 'ALASAN_DEPENDENSI'],
  ['TODO tanpa nomor issue di berkas ts ditolak', { barisBaru: [{ jalur: 'src/inti/x.ts', isi: '// TODO: nanti' }] }, 'TODO'],
])('%s', (_nama, ubah, k) => expect(kode(ubah)).toContain(k));

test.each<[string, Partial<DataPr>]>([
  ['PR rilis development ke main berjudul rilis lolos', { dasar: 'main', kepala: 'development', judul: 'rilis: api baca PasarSim', badan: '' }],
  ['ringkasan judul tepat 72 karakter lolos', { judul: `docs: ${'a'.repeat(72)}` }],
  ['commit merge dari development lolos', { pesanCommit: ["Merge branch 'development' into issue-11-pasarsim-baca"] }],
  ['kotak kosong di luar bagian definisi selesai tidak dihitung', { badan: `Closes #11\n\n${lengkap}\n\n## Untuk peninjau\n- [ ] dibaca` }],
  ['perubahan src tanpa uji lolos bila berlabel tanpa-uji', { label: ['tanpa-uji'], berkas: srcSaja('docs/progres-pengerjaan.md') }],
  ['PR cabang dok- yang hanya mengubah dokumen lolos tanpa issue', { kepala: 'dok-perbaiki-typo', judul: 'docs: perbaiki typo', badan: '',
    pesanCommit: ['docs: perbaiki typo'], berkas: [{ jalur: 'docs/a.md', status: 'M' }], barisBaru: [{ jalur: 'docs/a.md', isi: 'teks' }] }],
  ['migrasi baru beserta jurnalnya lolos', { berkas: [...prSah().berkas, { jalur: 'drizzle/0001_baru.sql', status: 'A' },
    { jalur: 'drizzle/meta/_journal.json', status: 'M' }, { jalur: 'drizzle/meta/0001_snapshot.json', status: 'A' }] }],
  ['.env.example boleh berubah', { berkas: [...prSah().berkas, { jalur: '.env.example', status: 'M' }] }],
  ['dependensi baru yang disebut di bagian Dependensi baru lolos', { paket: coverage,
    badan: `Closes #11\n\n## Dependensi baru\n- \`@vitest/coverage-v8\`: ambang cakupan\n\n${lengkap}` }],
  ['TODO bernomor issue lolos', { barisBaru: [{ jalur: 'src/inti/x.ts', isi: '// TODO(#27): nanti' }] }],
])('%s', (_nama, ubah) => expect(kode(ubah)).toEqual([]));

test('nomor issue diambil dari nama cabang kerja', () => {
  expect([nomorIssueDariCabang('issue-11-pasarsim-baca'), nomorIssueDariCabang('development')]).toEqual([11, null]);
});

test('name-status membaca berkas berganti nama beserta jalur lamanya', () => {
  expect(berkasDariNameStatus('M\tsrc/a.ts\nR100\tdocs/lama.md\tdocs/baru.md\n')).toEqual([
    { jalur: 'src/a.ts', status: 'M' }, { jalur: 'docs/baru.md', status: 'R', jalurLama: 'docs/lama.md' }]);
});

test('baris baru diambil dari diff beserta jalurnya, berkas biner dan berkas terhapus dilewati', () => {
  const diff = [
    'diff --git a/src/a.ts b/src/a.ts', '--- a/src/a.ts', '+++ b/src/a.ts', '@@ -1,0 +2 @@', '+const x = 1;',
    'diff --git a/public/f.jpg b/public/f.jpg', 'Binary files a/public/f.jpg and b/public/f.jpg differ',
    'diff --git a/docs/b.md b/docs/b.md', '--- a/docs/b.md', '+++ /dev/null', '@@ -1 +0,0 @@', '-hapus',
  ].join('\n');
  expect(barisBaruDariDiff(diff)).toEqual([{ jalur: 'src/a.ts', isi: 'const x = 1;' }]);
});
