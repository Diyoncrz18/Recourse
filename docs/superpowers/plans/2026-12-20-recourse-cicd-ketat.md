# Recourse: CI/CD Ketat Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> **Catatan aturan lomba.** AI boleh ikut menulis kode asal dideklarasikan (`docs/lomba/catatan-pemakaian-ai.md` bagian 3). Rencana ini tidak menyentuh logika inti. Setiap PR dari rencana ini menambah satu baris log pemakaian AI.

**Goal:** Sebelum pembekuan fitur 3 Januari 2027, tidak ada perubahan yang masuk ke `development` atau `main` tanpa tiga pemeriksaan otomatis yang lulus dan persetujuan satu anggota lain.

**Architecture:** Tiga workflow GitHub Actions menghasilkan tiga pemeriksaan wajib:
- `periksa-kode`: lint, tipe, uji dengan ambang cakupan, build, dan keselarasan migrasi.
- `periksa-alur`: aturan cabang, judul, issue, definisi selesai, commit, dan catatan dari `05` bagian 14 dan 15. Aturannya ditulis sebagai fungsi murni yang diuji.
- `uji-asap`: build produksi dijalankan di atas PostgreSQL sungguhan, lalu endpoint-nya dipanggil.

Ruleset GitHub di `development` dan `main` mewajibkan ketiganya ditambah satu persetujuan. Sesudah rilis, workflow terpisah memeriksa kesehatan produksi.

**Tech Stack:** GitHub Actions (`ubuntu-latest`, Node.js 24), Vitest 5.1.2 dengan `@vitest/coverage-v8` 5.1.2, `tsx`, `gh` CLI, layanan `postgres:17`, ruleset GitHub lewat REST API.

**Spec:** permintaan Dion pada 20 Desember 2026: setiap PR wajib ditinjau dulu apakah alurnya sesuai, dan setiap fungsi dipastikan berjalan dengan baik. Aturan yang ditegakkan berasal dari `docs/recourse/05-aturan-penulisan-kode.md` bagian 8, 11, 12, 13, 14, 15, dan 16. Bila rencana ini berbeda dengan `05`, yang berlaku adalah `05`, kecuali bagian yang diubah Task 4.

## Issue

| Task | Issue | Butuh |
|---|---|---|
| 1. Gerbang kode | #72 | |
| 2. Gerbang alur PR | #73 | |
| 3. Uji asap | #74 | |
| 4. Ruleset cabang dan aturan tertulis | #75 | #72, #73, #74 |

Task 1 sampai 3 tidak saling bergantung dan menyentuh berkas yang berbeda. Pengecualiannya tiga berkas catatan: `progres-pengerjaan.md`, `catatan-pemakaian-ai.md`, dan rencana ini. PR yang di-merge belakangan me-rebase ke `development` dan menyelesaikan konflik di ketiga berkas itu.

## Global Constraints

- **Node.js 24** di semua job (`engines` meminta minimal 22.12). Dependensi dipasang dengan `npm ci`.
- **Satu dependensi baru saja:** `@vitest/coverage-v8@5.1.2`, yang versinya harus sama dengan `vitest`. Butuh dependensi lain berarti berhenti dan melapor.
- **Event dan izin workflow.** Workflow memakai event `pull_request`, tidak pernah `pull_request_target`. Izin bawaannya `contents: read`, ditambah hanya izin yang dibutuhkan job.
- **Tanpa rahasia repo.** Kunci yang dibutuhkan uji asap dibuat acak di dalam job.
- **Aksi dikunci.** Setiap `uses:` dikunci ke SHA commit penuh rilis terbaru, diberi komentar versi, misalnya `uses: actions/checkout@<sha> # v5.0.0`.
- **Batas waktu dan konkurensi.** Setiap job punya `timeout-minutes: 15` dan grup `concurrency` per PR dengan `cancel-in-progress: true`.
- **Tanpa filter `paths` di workflow wajib.** Pemeriksaan wajib yang tidak jalan membuat PR tertahan selamanya.
- **Nama job persis** `periksa-kode`, `periksa-alur`, dan `uji-asap`, karena ruleset Task 4 mewajibkan nama itu.
- **Batas basis data.**
  - Uji tidak memanggil Gemini.
  - Uji asap produksi hanya membaca.
  - Uji asap tidak pernah dijalankan ke server lokal yang memuat `.env.local`, karena isinya basis data produksi.
- **Bahasa.** Teks (komentar, pesan galat, dokumen, judul PR) berbahasa Indonesia, tanpa tanda pisah panjang (U+2014) maupun tanda pisah sedang (U+2013).
- **Alur git.** Cabang, commit, dan PR mengikuti `05` bagian 14: cabang `issue-<nomor>-<ringkas>` dari `development`, PR ke `development`, tanpa trailer alat AI.
- **Pengaturan repo.** Pengaturan repo GitHub hanya diubah di Task 4 langkah 7, sesudah Dion menyetujuinya.

## Review Focus

1. **Badan PR diedit sesudah pemeriksaan jalan.** `periksa-alur` harus jalan lagi, supaya kotak yang baru dicentang membuka PR. Workflow Task 2 memakai tipe event `edited`, dan langkah 8 Task 2 membuktikannya.
2. **PR rilis `development` ke `main`.** PR ini tidak punya issue maupun definisi selesai, dan harus lolos dengan judul `rilis: ...`. Uji "PR rilis development ke main berjudul rilis lolos" di Task 2.
3. **Perubahan dokumen saja.** Sesudah Task 4, commit langsung ke `development` tertutup. Cabang `dok-<ringkas>` harus lolos tanpa issue, uji, dan catatan progres, asal hanya mengubah dokumen. Uji `dok-` di Task 2.
4. **Commit merge dari `development`** di cabang kerja yang di-rebase atau di-merge tidak boleh ditolak. Uji "commit merge dari development lolos" di Task 2.
5. **Berkas biner, terhapus, dan berganti nama di diff** tidak boleh merusak pemeriksaan tanda pisah atau migrasi. Uji pengurai diff dan name-status di Task 2.

---

### Task 1: Gerbang kode (`periksa-kode`)

**Files:**
- Create: `.github/workflows/ci.yml`
- Modify: `vitest.config.ts`, `package.json` (skrip `test:cakupan`, devDependency), `package-lock.json`, `eslint.config.mjs`

**Interfaces:**
- Produces: job `periksa-kode` (dipakai Task 4) dan skrip npm `test:cakupan`.

- [x] **Step 1: Pasang dependensi cakupan.** Jalankan `npm i -D @vitest/coverage-v8@5.1.2`.
  Run: `npm ls vitest @vitest/coverage-v8`
  Expected: keduanya `5.1.2`, dan `package.json` menulisnya tanpa `^`.

- [x] **Step 2: Atur cakupan di `vitest.config.ts`.**
  - `test.coverage`: `provider: 'v8'`, `include: ['src/**/*.ts']`, `exclude: ['src/db/klien.ts']` (pool `pg` produksi, uji memakai PGlite), `reporter: ['text-summary', 'text']`.
  - Tambah skrip `"test:cakupan": "vitest run --coverage"`. Skrip `test` tidak berubah.

- [x] **Step 3: Ukur cakupan sekarang.**
  Run: `npm run test:cakupan`
  Expected: semua uji lulus. Catat empat angka global (lines, functions, branches, statements) dan empat angka untuk `src/inti/`.

- [x] **Step 4: Pasang ambang di `test.coverage.thresholds`.**
  - Global: angka langkah 3 dibulatkan ke bawah.
  - `'src/inti/**'`: 90 untuk keempat ukuran. Bila angka sekarang di bawah 90, pakai angka sekarang dibulatkan ke bawah, lalu tulis alasannya di catatan progres.
  - Tambah satu baris komentar: ambang hanya boleh naik.

- [x] **Step 5: Pastikan ambang menggigit.** Naikkan sementara ambang `lines` global ke 100.
  Run: `npm run test:cakupan`
  Expected: GAGAL dengan pesan cakupan `lines` di bawah ambang. Kembalikan angkanya, lalu jalankan lagi. Expected: lulus.

- [x] **Step 6: Larang `console.log` di `src/`.**
  - Di `eslint.config.mjs`, tambah blok `{ files: ['src/**/*.{ts,tsx}'], rules: { 'no-console': ['error', { allow: ['error', 'warn'] }] } }`.
  - Run: `npm run lint`. Expected: bersih.
  - Tambah sementara `console.log(1);` di `src/inti/kalkulator.ts`, lalu jalankan `npm run lint`. Expected: GAGAL dengan `no-console`.
  - Kembalikan berkasnya.

- [x] **Step 7: Periksa keselarasan skema dan migrasi.**
  - Run: `npx drizzle-kit generate`. Expected: tidak ada perubahan skema, dan `git status --porcelain -- drizzle` kosong.
  - Bila perintah itu menuntut `DATABASE_URL_UNPOOLED`, isi nilai palsu `postgres://ci:ci@localhost:5432/ci` di `env` job. Perintah `generate` tidak menyambung ke basis data.
  - Uji gagalnya sekali: tambah kolom sementara di `src/db/skema.ts`, jalankan `generate`. Expected: berkas baru muncul di `drizzle/`.
  - Hapus berkas baru itu dan kembalikan skemanya.

- [x] **Step 8: Tulis `.github/workflows/ci.yml`.**
  - `name: CI`.
  - Pemicu: `pull_request` ke `development` dan `main`, serta `push` ke `development` dan `main`.
  - Job `periksa-kode` menjalankan langkah ini berurutan:
    1. checkout
    2. setup-node (versi 24, `cache: npm`)
    3. `npm ci`
    4. `npm run lint`
    5. `npm run typecheck`
    6. `npm run test:cakupan`
    7. `npm run build`
    8. `npx drizzle-kit generate`, lalu `git status --porcelain -- drizzle` harus kosong. Bila tidak kosong, cetak `::error::Skema berubah tanpa migrasi. Jalankan npm run db:buat lalu commit berkas di drizzle/.` dan keluar dengan kode 1.
    9. `npx drizzle-kit check`
  - `npm run build` berjalan tanpa rahasia. Bila build menuntut variabel, isi nilai palsu yang bukan rahasia di `env` job dan tulis alasannya di komentar.

- [x] **Step 9: Jalankan semua pemeriksaan di lokal.**
  Run: `npm run lint && npm run typecheck && npm run test:cakupan && npm run build`
  Expected: semuanya bersih.

- [x] **Step 10: Tulis catatan.** Ini meliputi catatan issue di `docs/progres-pengerjaan.md` bagian 3, bagian 1 yang ditulis ulang, satu baris log di `catatan-pemakaian-ai.md`, dan centang langkah ini.

- [x] **Step 11: Commit, push, dan buka PR ke `development`.**
  - Judul: `build: gerbang kode di GitHub Actions`.
  - Badan memuat `Closes #72`, daftar definisi selesai, dan bagian `## Dependensi baru` yang menjelaskan `@vitest/coverage-v8` (`05` bagian 11).

- [x] **Step 12: Periksa hasil di GitHub.**
  Run: `gh pr checks <nomor PR>`
  Expected: `periksa-kode` lulus. Bila gagal, baca `gh run view <id> --log-failed`, perbaiki, lalu push lagi.

### Task 2: Gerbang alur PR (`periksa-alur`)

**Files:**
- Create: `skrip/ci/alur.ts`, `skrip/ci/periksa-alur.ts`, `.github/workflows/alur-pr.yml`, `.github/pull_request_template.md`
- Test: `tests/skrip/ci/alur.test.ts`

**Interfaces:**
- Produces: job `periksa-alur` (dipakai Task 4), templat PR, label `tanpa-uji`, dan modul berikut:

```ts
// skrip/ci/alur.ts : fungsi murni, tanpa jaringan dan tanpa git
export type BerkasPr = { jalur: string; status: 'A' | 'M' | 'D' | 'R'; jalurLama?: string };
export type Paket = { dependencies?: Record<string, string>; devDependencies?: Record<string, string> };
export type DataPr = {
  judul: string; badan: string; dasar: string; kepala: string; label: string[];
  pesanCommit: string[]; berkas: BerkasPr[]; barisBaru: { jalur: string; isi: string }[];
  paket: Paket; paketDasar: Paket;
};
export type KodeAlur = 'CABANG' | 'JUDUL' | 'ISSUE' | 'DEFINISI_SELESAI' | 'COMMIT' | 'TANDA_PISAH' | 'PROGRES'
  | 'UJI' | 'MIGRASI' | 'BERKAS_RAHASIA' | 'VERSI_DEPENDENSI' | 'ALASAN_DEPENDENSI' | 'TODO';
export type Pelanggaran = { kode: KodeAlur; pesan: string };   // pesan: satu kalimat cara memperbaikinya
export function nomorIssueDariCabang(kepala: string): number | null;
export function berkasDariNameStatus(keluaran: string): BerkasPr[];                // `git diff --name-status -M`
export function barisBaruDariDiff(diff: string): { jalur: string; isi: string }[];  // `git diff -U0 --no-color`
export function periksaAlur(pr: DataPr): Pelanggaran[];
```

**Aturan `periksaAlur`.** Jenis PR ditentukan dari cabangnya:
- **`issue`:** dasar `development`, kepala `^issue-(\d+)-[a-z0-9-]+$`.
- **`dok`:** dasar `development`, kepala `^dok-[a-z0-9-]+$`.
- **`rilis`:** dasar `main`.

| Kode | Jenis PR | Aturan (`05` bagian) |
|---|---|---|
| `CABANG` | semua | Dasar harus `development` atau `main`. Ke `development`, kepala harus berpola `issue` atau `dok`. PR `dok` hanya boleh mengubah berkas di `docs/` atau berkas berakhiran `.md`. Ke `main`, kepala harus `development` (14) |
| `JUDUL` | semua | PR `rilis`: `^rilis: \S`. PR lain: `^(feat\|fix\|refactor\|test\|docs\|chore\|build)(\((inti\|agen\|layanan\|sim\|db\|api\|ui\|bersama)\))?: `, lalu ringkasan 1 sampai 72 karakter yang diawali huruf kecil atau angka, tanpa titik di akhir. PR `dok` wajib berjenis `docs` (14) |
| `ISSUE` | `issue` | Badan memuat `Closes #<n>` (huruf besar kecil bebas), dengan `n` sama dengan nomor di cabang (14) |
| `DEFINISI_SELESAI` | `issue` | Badan punya judul `## Definisi selesai`. Di bagian itu (sampai judul `## ` berikutnya) tidak ada `- [ ]`, dan ada minimal 9 `- [x]`, sejumlah butir `05` bagian 15 |
| `COMMIT` | `issue`, `dok` | Baris pertama setiap commit cocok dengan pola `JUDUL`, atau diawali `Merge branch ` atau `Merge remote-tracking branch `. Tidak boleh ada baris `Co-authored-by:` yang menyebut claude, anthropic, copilot, openai, codex, chatgpt, gemini, atau cursor (huruf besar kecil bebas), dan tidak boleh ada `Generated with` (14) |
| `TANDA_PISAH` | semua | Judul, badan, dan setiap baris baru tidak memuat U+2014 atau U+2013 (16) |
| `PROGRES` | `issue` | Bila ada berkas `src/` yang berubah, `docs/progres-pengerjaan.md` harus ikut berubah (15) |
| `UJI` | `issue` | Bila ada berkas `src/**/*.ts` berstatus A, M, atau R, harus ada berkas `tests/` yang ikut berubah, kecuali PR berlabel `tanpa-uji` (12) |
| `MIGRASI` | `issue`, `dok` | Berkas `drizzle/*.sql` atau `drizzle/meta/*_snapshot.json` tidak boleh berstatus M, D, atau R. `drizzle/meta/_journal.json` boleh berubah (8) |
| `BERKAS_RAHASIA` | `issue`, `dok` | Tidak boleh ada berkas yang namanya diawali `.env`, kecuali `.env.example` (11) |
| `VERSI_DEPENDENSI` | `issue`, `dok` | Setiap versi di `paket` cocok dengan `^\d+\.\d+\.\d+(-[0-9A-Za-z.]+)?$` (11) |
| `ALASAN_DEPENDENSI` | `issue`, `dok` | Setiap nama di `paket` yang tidak ada di `paketDasar` harus disebut di bagian `## Dependensi baru` di badan (11) |
| `TODO` | `issue`, `dok` | Baris baru di berkas `src/**/*.ts` atau `src/**/*.tsx` yang memuat `TODO` harus berbentuk `TODO(#<nomor>)` (13). Uji dan skrip tidak diperiksa, karena di sana TODO bisa berupa data. |

PR `rilis` hanya diperiksa `CABANG`, `JUDUL`, dan `TANDA_PISAH` pada judul dan badannya, karena isinya kumpulan PR yang sudah lolos.

- [x] **Step 1: Tulis uji yang gagal di `tests/skrip/ci/alur.test.ts`.**

```ts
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
```

- [x] **Step 2: Jalankan uji dan lihat gagal.**
  Run: `npx vitest run tests/skrip/ci/alur.test.ts`
  Expected: GAGAL karena `skrip/ci/alur` belum ada.

- [x] **Step 3: Tulis `skrip/ci/alur.ts`.** Isinya keempat fungsi dan semua tipe di Interfaces, dengan aturan dari tabel di atas.
  - Jumlah butir definisi selesai disimpan sebagai konstanta `JUMLAH_BUTIR_DEFINISI = 9`, dengan komentar rujukan ke `05` bagian 15.
  - Setiap `pesan` adalah satu kalimat yang menyebut cara memperbaikinya, misalnya `Badan PR belum memuat Closes #11.`

- [x] **Step 4: Jalankan uji dan lihat lulus.**
  Run: `npx vitest run tests/skrip/ci/alur.test.ts`
  Expected: semua uji lulus.

- [x] **Step 5: Tulis pelari `skrip/ci/periksa-alur.ts`.** Pelari tidak punya logika aturan sendiri.
  - Baca `pull_request` dari berkas `GITHUB_EVENT_PATH`: `title`, `body` (null menjadi `''`), `base.ref`, `head.ref`, `labels[].name`, `base.sha`, dan `head.sha`.
  - Kumpulkan data git lewat `execFileSync`:
    - `git diff --name-status -M <base>...<head>`
    - `git diff -U0 --no-color <base>...<head>`
    - `git log --format=%B%x1e <base>..<head>`, dipecah per `\x1e`
    - `git show <sha>:package.json` untuk dasar dan kepala
  - Panggil `periksaAlur`.
  - Untuk PR `issue`, jalankan `gh issue view <n> --json state --jq .state`. Hasil yang bukan `OPEN`, termasuk galat, ditambahkan sebagai pelanggaran `ISSUE`.
  - Cetak setiap pelanggaran sebagai `::error title=<kode>::<pesan>`, tulis daftarnya ke `GITHUB_STEP_SUMMARY`, lalu keluar dengan kode 1 bila ada pelanggaran.

- [x] **Step 6: Tulis `.github/workflows/alur-pr.yml` dan buat label.**
  - `name: Alur PR`.
  - Pemicu: `pull_request` ke `development` dan `main`, dengan tipe `opened`, `edited`, `synchronize`, `reopened`, `labeled`, `unlabeled`.
  - Izin: `contents: read`, `issues: read`, `pull-requests: read`.
  - Job `periksa-alur`: checkout dengan `fetch-depth: 0`, setup-node 24, `npm ci`, lalu `npx tsx skrip/ci/periksa-alur.ts` dengan `GH_TOKEN: ${{ github.token }}`.
  - Buat label `tanpa-uji`: `gh label create tanpa-uji --description "Perubahan src tanpa uji, disetujui peninjau" --color BFD4F2`.

- [x] **Step 7: Tulis `.github/pull_request_template.md` persis seperti ini.** Judul bagiannya dibaca `periksaAlur`, dan butir definisi selesainya disalin dari `05` bagian 15.

```markdown
Closes #

## Isi

## Cara menguji

Perintah yang dijalankan beserta hasilnya.

## Beda dari rencana

## Yang belum dicek

## Definisi selesai

- [ ] Semua butir "Selesai bila" di issue tercentang, kecuali yang baru bisa dicek sesudah merge. Butir itu ditulis di "Yang belum dicek", dan issue tetap terbuka sampai butir itu lulus
- [ ] Langkah task di rencana fase tercentang, dengan pengecualian yang sama. Bila berbeda dari rencana, rencananya diperbarui dengan alasan
- [ ] Uji baru pernah gagal sebelum kodenya ditulis, dan sekarang lulus
- [ ] `npm test`, `npm run typecheck`, `npm run lint`, dan `npm run build` bersih
- [ ] Dokumen `02`, `03`, atau `04` ikut diperbarui bila perilaku yang dijelaskannya berubah
- [ ] Tidak ada rahasia, data pribadi, `console.log` sisa, atau kode yang tidak dipakai
- [ ] Pemakaian AI hari itu tercatat di `catatan-pemakaian-ai.md`
- [ ] Catatan issue ditulis di `docs/progres-pengerjaan.md` bagian 3, dan bagian 1 berkas itu ditulis ulang
- [ ] Penulis bisa menjelaskan setiap baris tanpa membuka catatan

## Untuk peninjau

- Alur sesuai task rencana dan dokumen `02`, `03`, atau `04` yang disentuh.
- Setiap fungsi baru punya uji, dan angka di uji berasal dari dokumen, bukan dari keluaran kode.
- Kueri sisi Recourse disaring `toko_id` dari sesi, dan kueri PasarSim disaring per toko.
- Tidak ada rahasia atau data pribadi.
- PR berlabel `inti`: peninjau bisa menjelaskan isinya tanpa bantuan penulis.

<!-- PR yang menambah dependensi menambah bagian "## Dependensi baru" berisi nama dan alasannya (05 bagian 11). -->
```

- [x] **Step 8: Coba di PR ini sendiri.**
  - Buka PR (langkah 10). Pastikan `periksa-alur` jalan.
  - Selama kotak "Penulis bisa menjelaskan" belum dicentang, `periksa-alur` diharapkan gagal dengan kode `DEFINISI_SELESAI` saja.
  - Edit badan PR dengan perubahan kecil di luar daftar centang. Expected: `gh pr checks <nomor>` menunjukkan `periksa-alur` jalan lagi.

- [x] **Step 9: Jalankan semua pemeriksaan dan tulis catatan.**
  - Jalankan `npm test`, `npm run typecheck`, `npm run lint`, dan `npm run build`. Expected: semuanya bersih.
  - Tulis catatan progres, log AI, dan centang langkah.

- [x] **Step 10: Commit, push, dan buka PR ke `development`.**
  - Judul: `build: gerbang alur PR sesuai aturan cabang dan definisi selesai`.
  - Badan memakai templat langkah 7 dan memuat `Closes #73`.

### Task 3: Uji asap (`uji-asap`)

**Files:**
- Create: `skrip/ci/asap.ts`, `.github/workflows/asap.yml`, `.github/workflows/asap-produksi.yml`

**Interfaces:**
- Produces: job `uji-asap` (dipakai Task 4) dan skrip berikut:

```ts
// skrip/ci/asap.ts : npx tsx skrip/ci/asap.ts <alamat dasar>
export type KasusAsap = { nama: string; jalankan: (dasar: string) => Promise<void> };  // melempar Error berisi alasan
export const KASUS_BACA: KasusAsap[];       // aman untuk produksi
export const KASUS_PASARSIM: KasusAsap[];   // butuh PASARSIM_ADMIN_KEY, membuat toko simulasi lalu menghapusnya
export async function jalankanAsap(dasar: string, kasus: KasusAsap[]): Promise<{ nama: string; galat?: string }[]>;
```

Bila dijalankan langsung, skrip memakai `KASUS_BACA`, ditambah `KASUS_PASARSIM` bila `PASARSIM_ADMIN_KEY` terisi.
- Setiap kasus dicetak sebagai `lulus  <nama>` atau `GAGAL  <nama>: <galat>`.
- Skrip keluar dengan kode 1 bila ada yang gagal.
- Setiap `fetch` memakai `AbortSignal.timeout(10_000)`.

- [x] **Step 1: Tulis `KASUS_BACA`.**
  - `GET /api/kesehatan` dijawab 200 dengan badan `{ ok: true, db: true }`.
  - `GET /` dijawab 200.

- [x] **Step 2: Tulis `KASUS_PASARSIM`, bila PR #71 sudah di-merge ke `development`.** Isinya satu kasus "PasarSim: buat, baca, hapus toko simulasi", berurutan. Angkanya dari `02` bagian 6:
  1. `POST /sim/api/v1/toko` dengan `X-PasarSim-Admin` dijawab 201. `kunci_api` cocok dengan `^ps_[0-9a-f]{48}$`.
  2. `GET /sim/api/v1/jam` dengan kunci itu menjawab `sekarang` yang sama dengan `2026-12-01T09:00:00+07:00`.
  3. `GET /sim/api/v1/pesanan` berisi 150 baris.
  4. `GET /sim/api/v1/pesanan/A1128/pelacakan` berisi kode `dijemput`, `transit`, `tiba_di_gudang`.
  5. `GET /sim/api/v1/pencairan?nomor_pesanan=A1100` memuat baris berjenis `ganti_rugi`.
  6. `DELETE /sim/api/v1/toko/{id}` dijawab 204.
  7. Langkah 2 diulang dengan kunci yang sama, dan dijawab 401.

  Bila PR #71 belum di-merge, `KASUS_PASARSIM` berisi daftar kosong. Tulis hal itu sebagai sisa di catatan progres.

  Dikerjakan 21 Desember 2026 di PR #76 sesudah PR #71 di-merge, sebagai satu kasus berurutan dengan ketujuh pemeriksaan di atas.

- [x] **Step 3: Pastikan skrip gagal tanpa server.**
  Run: `npx tsx skrip/ci/asap.ts http://127.0.0.1:9`
  Expected: keluar dengan kode 1, dan setiap kasus tercetak `GAGAL`.

- [x] **Step 4: Tulis `.github/workflows/asap.yml`.**
  - `name: Uji asap`, pemicunya sama dengan `ci.yml`.
  - Job `uji-asap` memakai layanan `postgres:17` (`POSTGRES_PASSWORD: postgres`, `POSTGRES_DB: recourse`, port 5432, opsi `--health-cmd pg_isready`).
  - Variabel job:
    - `DATABASE_URL` dan `DATABASE_URL_UNPOOLED`: `postgres://postgres:postgres@localhost:5432/recourse`
    - `APP_URL`: `http://localhost:3000`
    - `PASARSIM_URL`: `http://localhost:3000/sim/api/v1`
  - Langkah, berurutan:
    1. checkout, setup-node 24, `npm ci`
    2. `PASARSIM_ADMIN_KEY` dan `WEBHOOK_SECRET` diisi `openssl rand -hex 32`, lalu ditulis ke `GITHUB_ENV`
    3. `npm run db:migrasi`
    4. `npx tsx skrip/benih-aturan.ts`
    5. `npm run build`
    6. `npm run start > server.log 2>&1 &`
    7. Tunggu sampai `curl -sf http://localhost:3000/api/kesehatan` berhasil, paling lama 60 kali dengan jeda 1 detik.
    8. `npx tsx skrip/ci/asap.ts http://localhost:3000`
    9. Dengan `if: failure()`, cetak `server.log`.

- [x] **Step 5: Tulis `.github/workflows/asap-produksi.yml`.** Pemeriksaan ini tidak wajib di ruleset.
  - `name: Asap produksi`.
  - Pemicu:
    - `push` ke `main`
    - `workflow_dispatch`
    - `schedule` dengan cron `0 1 * * *` (08.00 WIB), supaya produksi tetap terpantau selama penjurian sampai 19 Januari 2027
  - Job `asap-produksi` membaca `vars.URL_PRODUKSI`. Bila kosong, cetak `::error::Variabel repo URL_PRODUKSI belum diisi (rencana CI/CD Task 4 langkah 7).` lalu gagal.
  - Pada `push`, tunggu sampai `/api/kesehatan` dijawab 200, paling lama 10 kali dengan jeda 30 detik, karena Vercel butuh waktu untuk deploy.
  - Lalu jalankan `npx tsx skrip/ci/asap.ts "$URL_PRODUKSI"` tanpa `PASARSIM_ADMIN_KEY`, jadi hanya `KASUS_BACA` yang jalan.
  - Tambah komentar `# jalan pintas: belum memastikan deploy yang diperiksa adalah commit ini, ganti bila /api/kesehatan memuat versi`.

- [x] **Step 6: Jalankan semua pemeriksaan dan tulis catatan.**
  - Jalankan `npm test`, `npm run typecheck`, `npm run lint`, dan `npm run build`. Expected: semuanya bersih.
  - Tulis catatan progres, log AI, dan centang langkah. Di "Yang belum dicek", tulis bahwa `asap-produksi` baru bisa dicoba sesudah rilis ke `main` dan sesudah `URL_PRODUKSI` diisi.

- [x] **Step 7: Commit, push, dan buka PR ke `development`.**
  - Judul: `build: uji asap build produksi di atas PostgreSQL`.
  - Badan memuat `Closes #74`.

- [x] **Step 8: Periksa hasil di GitHub.**
  Run: `gh pr checks <nomor PR>`
  Expected: `uji-asap` lulus. Bila gagal, baca `gh run view <id> --log-failed` (termasuk isi `server.log`), perbaiki, lalu push lagi.

### Task 4: Ruleset cabang dan aturan tertulis

**Files:**
- Create: `.github/rulesets/development.json`, `.github/rulesets/main.json`, `.github/CODEOWNERS`
- Modify:
  - `docs/recourse/05-aturan-penulisan-kode.md` bagian 14
  - `AGENTS.md`, bagian "Selesai" dan "Batas tindakan"
  - `docs/2026-12-13-rencana-issue-github.md` bagian 3 butir 2

**Interfaces:**
- Consumes: job `periksa-kode`, `periksa-alur`, dan `uji-asap` dari Task 1 sampai 3, serta cabang `dok-` dari Task 2.

- [x] **Step 1: Tulis `.github/rulesets/development.json` persis seperti ini.**
  - `15368` adalah id aplikasi GitHub Actions, supaya status dengan nama sama dari sumber lain tidak dihitung.
  - `require_code_owner_review` menegakkan `.github/CODEOWNERS` dari langkah 2.

```json
{
  "name": "development: gerbang PR",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["refs/heads/development"], "exclude": [] } },
  "bypass_actors": [],
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    { "type": "pull_request", "parameters": {
      "required_approving_review_count": 1,
      "dismiss_stale_reviews_on_push": true,
      "require_code_owner_review": true,
      "require_last_push_approval": true,
      "required_review_thread_resolution": true,
      "allowed_merge_methods": ["squash"] } },
    { "type": "required_status_checks", "parameters": {
      "strict_required_status_checks_policy": true,
      "do_not_enforce_on_create": false,
      "required_status_checks": [
        { "context": "periksa-kode", "integration_id": 15368 },
        { "context": "periksa-alur", "integration_id": 15368 },
        { "context": "uji-asap", "integration_id": 15368 } ] } }
  ]
}
```

- [x] **Step 2: Tulis `.github/rulesets/main.json` dan `.github/CODEOWNERS`.**
  - `main.json` sama dengan langkah 1, dengan empat beda:
    - `"name": "main: gerbang rilis"`
    - `"include": ["refs/heads/main"]`
    - `"allowed_merge_methods": ["merge"]`
    - `"strict_required_status_checks_policy": false`. Diubah 22 Desember 2026: merge commit rilis di `main` tidak pernah masuk ke `development`, yang hanya menerima squash. Dengan `true`, PR rilis selalu dianggap tertinggal dan tidak bisa di-merge.
  - **Alasan `CODEOWNERS`:** event `pull_request` menjalankan workflow dan skrip dari cabang PR itu sendiri. Akibatnya PR yang mengubah `.github/` atau `skrip/ci/` bisa melemahkan pemeriksaannya sendiri dan tetap lulus.
  - Dengan `CODEOWNERS`, perubahan di dua folder itu wajib disetujui salah satu pemiliknya. GitHub membaca berkas ini dari cabang tujuan, jadi PR tidak bisa mencoret pemiliknya sendiri.
  - **Pemilik kedua dipilih Dion** sebelum langkah 6, dari anggota yang punya akses tulis.
    - Pemilik kedua wajib ada, karena GitHub tidak menghitung persetujuan dari penulis PR.
    - Tanpa pemilik kedua, PR Dion sendiri, termasuk yang ditulis AI atas akun Dion, tidak akan pernah bisa di-merge.
  - Isi `CODEOWNERS` persis seperti ini, dengan `<anggota-kedua>` diganti:

```
# Gerbang CI: perubahan di sini bisa melemahkan pemeriksaan PR yang membawanya,
# jadi wajib disetujui salah satu pemilik (rencana CI/CD Task 4 langkah 2).
/.github/ @Diyoncrz18 @<anggota-kedua>
/skrip/ci/ @Diyoncrz18 @<anggota-kedua>
```

- [x] **Step 3: Perbarui `05` bagian 14.**
  - Ganti kalimat "Perubahan dokumen kecil boleh langsung di-commit ke `development`." dengan: "Perubahan dokumen tanpa issue memakai cabang `dok-<ringkas>` dan PR berjudul `docs: ...`. Tidak ada commit langsung ke `development` atau `main`."
  - Tambah butir **Gerbang CI**: PR baru bisa di-merge bila syarat ini terpenuhi:
    - `periksa-kode`, `periksa-alur`, dan `uji-asap` lulus
    - cabangnya sudah memuat `development` terbaru
    - semua percakapan tinjauan selesai
    - satu anggota lain yang bukan pengirim commit terakhir menyetujuinya
    - Persetujuan gugur bila ada commit baru.
    - Label `tanpa-uji` hanya dipasang peninjau.
    - PR yang mengubah `.github/` atau `skrip/ci/` juga wajib disetujui salah satu pemilik di `.github/CODEOWNERS`.
  - Di butir **Tinjauan**, rujuk bagian "Untuk peninjau" di templat PR.
  - Ditambahkan 23 Desember 2026: butir 1 dan 2 di `05` bagian 15 dan templat PR (Task 2) mengecualikan yang baru bisa dicek sesudah merge. Tanpa ini, `periksa-alur` tidak akan pernah lulus dengan jujur untuk issue yang menuntut cek produksi (#17, #19, #21, #30, #33, #38, #50) dan untuk #75 sendiri. Sesudah ruleset dipasang, PR-nya tertahan selamanya. Jumlah kotaknya tetap 9, jadi `skrip/ci/alur.ts` tidak berubah.

- [x] **Step 4: Perbarui `AGENTS.md`.**
  - Di "Selesai", tambahkan bahwa PR baru dilaporkan siap ditinjau bila ketiga pemeriksaan CI lulus. `periksa-alur` boleh gagal hanya karena kotak "Penulis bisa menjelaskan", yang hanya dicentang penulisnya sendiri.
  - Di "Batas tindakan", tambahkan bahwa ruleset dan variabel repo GitHub hanya diubah pemilik repo.

- [x] **Step 5: Perbarui `docs/2026-12-13-rencana-issue-github.md` bagian 3 butir 2.** Tambahkan bahwa PR hanya bisa di-merge sesudah tiga pemeriksaan CI lulus dan disetujui satu anggota lain (`05` bagian 14).

- [x] **Step 6: Tulis catatan, lalu commit, push, dan buka PR ke `development`.**
  - Judul: `chore: ruleset development dan main serta aturan gerbang CI`.
  - Badan memuat `Closes #75`.
  - PR ini di-merge sesudah PR Task 1 sampai 3.

- [ ] **Step 7: Terapkan pengaturan, hanya dengan persetujuan Dion di chat dan sesudah PR Task 1 sampai 4 di-merge ke `development`.** Kedua ruleset dipasang lebih dulu, supaya aturan `deletion` sudah melindungi `development` saat penghapusan cabang otomatis dinyalakan.
  - `gh api -X POST repos/Diyoncrz18/Recourse/rulesets --input .github/rulesets/development.json`
  - `gh api -X POST repos/Diyoncrz18/Recourse/rulesets --input .github/rulesets/main.json`
  - `gh repo edit Diyoncrz18/Recourse --delete-branch-on-merge`
  - `gh variable set URL_PRODUKSI --body "https://recourse-lemon.vercel.app"` (sudah dijalankan 24 Desember 2026, tiga perintah di atasnya belum)

- [ ] **Step 8: Verifikasi.**
  - Run: `gh api repos/Diyoncrz18/Recourse/rules/branches/development --jq '[.[].type]'`
    Expected: memuat `deletion`, `non_fast_forward`, `pull_request`, dan `required_status_checks`. Ulangi untuk `main`.
  - Run: `gh api repos/Diyoncrz18/Recourse/rules/branches/development --jq '.[] | select(.type=="pull_request") | .parameters.require_code_owner_review'`
    Expected: `true`. Ulangi untuk `main`.
  - Run: `gh api repos/Diyoncrz18/Recourse/codeowners/errors --jq '.errors | length'`
    Expected: `0`. Bila lebih, nama pemilik salah atau pemilik tidak punya akses tulis.
  - Buka PR uji dari cabang `dok-uji-ruleset` yang mengubah satu kalimat di `docs/`.
    Run: `gh pr view <nomor> --json mergeStateStatus --jq .mergeStateStatus`
    Expected: `BLOCKED` sebelum ada persetujuan.
  - Tutup PR uji itu dan hapus cabangnya.
  - Sesudah rilis pertama ke `main`, pastikan cabang `development` masih ada.
  - PR yang masih terbuka, misalnya #71, sekarang juga butuh ketiga pemeriksaan dan satu persetujuan.
