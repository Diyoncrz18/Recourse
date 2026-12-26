# Recourse Fase 1: Fondasi dan PasarSim Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> **Catatan aturan lomba.** Baris di atas adalah baris baku dari alat perencana, bukan keputusan bahwa AI yang menulis kode. Guidebook mengizinkan alat AI untuk brainstorming, dokumentasi, debugging, dan refactoring, melarang pihak di luar tim mengerjakan logika inti, dan menilai kepemilikan kode saat final. Panitia sudah menjawab tertulis bahwa **AI boleh ikut menulis kode, termasuk logika inti, asal dideklarasikan** (`docs/lomba/catatan-pemakaian-ai.md` bagian 3). Tugas bertanda **[inti]** adalah yang paling mungkin ditanya juri: penulisnya harus bisa menjelaskan tiap barisnya. Rencana ini sengaja hanya memberi tanda tangan fungsi dan uji, bukan isi fungsi.

**Goal:** Pada 15 Desember 2026, aplikasi yang sudah ter-deploy bisa membuat toko demo, menemukan enam paket hilang tertanam dari pasar simulasi, menerima kejadian dari panel lewat webhook, dan menjalankan loop agen dasar dengan model sungguhan.

**Architecture:** Satu proyek Next.js berisi dua sisi yang hanya berbicara lewat HTTP: Recourse (detektor, agen, dasbor) dan PasarSim (pasar tiruan dan panelnya). Keduanya memakai satu PostgreSQL dengan tabel terpisah. Aturan bisnis ditulis sebagai fungsi murni di `src/inti/` dan diuji tanpa basis data.

**Tech Stack:** Next.js 16.5 (App Router), TypeScript `strict`, Tailwind CSS 4, shadcn/ui, PostgreSQL di Supabase, Drizzle ORM 0.45 dengan `pg`, Zod 4, Gemini API berformat OpenAI untuk model (`2026-12-24-recourse-9router.md`), Vitest 5 dengan PGlite, Vercel.

**Spec:** `docs/2026-12-09-ide-a-rancangan.md` (rancangan), dirinci oleh `docs/recourse/01-keputusan-teknis.md`, `02-model-data.md`, `03-kontrak-api.md`, dan `04-spesifikasi-agen.md`. Pelaksana membaca kelimanya. Bila rencana ini berbeda dengan dokumen itu, dokumen itu yang berlaku.

## Global Constraints

- Node.js 24 (minimal 22.12). Versi pustaka dikunci di `package.json` tanpa tanda `^`.
- Nama tabel, kolom, status, jenis kasus, dan alat memakai bahasa Indonesia dan sama persis dengan `02-model-data.md`.
- Uang selalu bilangan bulat rupiah. Satu hari sama dengan 24 jam tepat. Aksi masih boleh selama `waktu_sim <= tenggat`.
- Berkas di `src/inti/` murni: tidak mengimpor `src/db/`, tidak memanggil jaringan, tidak memanggil `new Date()` tanpa argumen.
- Sisi PasarSim (`src/sim/`, `src/app/sim/`, `src/app/(pasarsim)/`) tidak mengimpor sisi Recourse (`src/inti/`, `src/agen/`, `src/layanan/`, `src/app/api/`, `src/app/(recourse)/`), dan sebaliknya. Impor antar folder di `src/` selalu lewat alias `@/`.
- Setiap badan permintaan, argumen alat, badan webhook, dan keluaran LLM divalidasi Zod sebelum dipakai.
- Galat API berbentuk `{ "galat": { "kode", "pesan" } }`. Pesan galat tak terduga tidak dikirim ke klien.
- Uji otomatis tidak pernah memanggil model dan tidak butuh server basis data (PGlite).
- Kunci dan rahasia hanya di variabel lingkungan. Repo hanya berisi `.env.example` tanpa nilai.
- Semua halaman PasarSim memuat tulisan "SIMULASI, bukan marketplace sungguhan". Teks antarmuka berbahasa Indonesia tanpa tanda pisah panjang.
- Commit memakai format *conventional commit* berbahasa Indonesia, tanpa trailer alat AI. Pemakaian AI dicatat di `docs/lomba/catatan-pemakaian-ai.md`.

## Review Focus

Lima keadaan yang tersirat di rancangan dan paling mungkin menggigit pemakai. Masing-masing sudah diberi uji di tugas pemilik kodenya.

1. **Webhook palsu atau rusak.** Tanpa tanda tangan, tanda tangan salah, atau badan diubah: dijawab 401 dan tidak ada sinkronisasi. Uji di Task 12.
2. **Kejadian ganda.** Webhook yang sama dua kali, atau "Periksa sekarang" ditekan bersamaan: tidak ada kasus ganda dan tidak ada run ganda. Uji di Task 11 dan 12.
3. **Akses lintas toko.** Kunci API toko A tidak mengembalikan data toko B, dan cookie toko A tidak melihat kasus toko B. Uji di Task 6 dan 11.
4. **Tepat di batas.** Paket yang terlambat tepat `ambang_macet_hari` sudah dihitung macet, dan klaim tepat di detik tenggat masih sah. Uji di Task 4, 7, dan 8.
5. **Dua pemajuan bersamaan.** Peramban dan webhook memajukan run yang sama: model hanya dipanggil satu kali. Uji di Task 15.

---

## Urutan dan ketergantungan

| Task | Butuh | Jalur kerja |
|---|---|---|
| 1 Kerangka proyek | tidak ada | semua |
| 2 Skema dan bantuan uji | 1 | semua |
| 3 Aturan klaim | 2 | data |
| 4 Kalkulator | 3 | data |
| 5 Data benih | 3 | simulator |
| 6 PasarSim: toko dan API baca | 2, 5 | simulator |
| 7 PasarSim: klaim dan jam | 4, 6 | simulator |
| 8 Detektor paket hilang | 4, 5 | agen dan backend |
| 9 Klien PasarSim dan sesi | 6 | agen dan backend |
| 10 Uji model dan klien model | 1 | agen dan backend |
| 11 Sinkronisasi dan dasbor minimal | 8, 9, 10 | agen dan backend, frontend |
| 12 Webhook | 7, 11 | simulator |
| 13 Panel PasarSim | 7, 12 | simulator, frontend |
| 14 Riwayat | 2 | agen dan backend |
| 15 Loop agen dasar | 10, 11, 14 | agen dan backend |

Setelah Task 2, tiga jalur bisa berjalan bersamaan. Perintah uji selalu dijalankan dari akar repo.

---

### Task 1: Kerangka proyek, alat uji, dan deploy kosong

**Files:**
- Create: proyek hasil `create-next-app` di folder `recourse/`
- Create: `.npmrc`, `vitest.config.ts`, `.env.example`, `LICENSE`, `src/bersama/galat.ts`, `src/app/api/kesehatan/route.ts`, `tests/bersama/galat.test.ts`
- Modify: `package.json`, `README.md`

**Interfaces:**
- Consumes: tidak ada
- Produces:
  - `class GalatApi extends Error` dengan `constructor(status: number, kode: string, pesan: string)` dan properti publik `status` dan `kode`
  - `jawabJson(data: unknown, status?: number): Response`
  - `jawabGalat(e: unknown): Response`
  - Skrip npm: `test` (`vitest run`), `typecheck` (`next typegen && tsc --noEmit`, karena `layout.tsx` memakai tipe global `LayoutProps` yang dibangkitkan Next.js), `lint` (`eslint .`)

- [x] **Step 1: Buat proyek dan pindahkan dokumen**

Jalankan di folder yang berisi `docs/`, lalu pindahkan `docs/` ke dalam `recourse/`:

```bash
npx create-next-app@latest recourse --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --no-cache-components
```

`AGENTS.md` dan `CLAUDE.md` di akar repo ditulis tim pada 13 Desember 2026 dan tetap dipakai. Bila templat menimpanya, kembalikan dari git.

- [x] **Step 2: Pasang dependensi dengan versi terkunci**

Buat `.npmrc` berisi satu baris `save-exact=true`, lalu:

```bash
npm install drizzle-orm@0.45.4 pg @vercel/functions zod @google/genai
npm install -D drizzle-kit@0.31.11 @types/pg vitest vite-tsconfig-paths @electric-sql/pglite tsx @types/node@24
```

> Diganti 24 Desember 2026, lihat `2026-12-24-recourse-9router.md`. `@google/genai` sudah dihapus dari `package.json`.

Buka `package.json`, hapus tanda `^` yang tersisa dari templat, dan tambahkan tiga skrip di bagian Interfaces.

- [x] **Step 3: Tulis `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [tsconfigPaths()],
  // Uji basis data menyalakan PGlite dan menjalankan migrasi tiap uji, 3 sampai 6 detik, melewati batas bawaan 5 detik.
  test: { environment: 'node', include: ['tests/**/*.test.ts'], testTimeout: 20_000 },
});
```

- [x] **Step 4: Tulis uji yang gagal di `tests/bersama/galat.test.ts`**

```ts
import { expect, test } from 'vitest';
import { GalatApi, jawabGalat, jawabJson } from '@/bersama/galat';

test('GalatApi menjadi jawaban berbentuk tunggal', async () => {
  const r = jawabGalat(new GalatApi(404, 'TIDAK_DITEMUKAN', 'Kasus tidak ditemukan.'));
  expect(r.status).toBe(404);
  expect(await r.json()).toEqual({ galat: { kode: 'TIDAK_DITEMUKAN', pesan: 'Kasus tidak ditemukan.' } });
});

test('galat tak dikenal menjadi 500 tanpa membocorkan pesan aslinya', async () => {
  const r = jawabGalat(new Error('koneksi ke postgres://rahasia gagal'));
  expect(r.status).toBe(500);
  expect(await r.json()).toEqual({ galat: { kode: 'GALAT_SERVER', pesan: 'Terjadi galat di server.' } });
});

test('jawabJson mengirim data apa adanya', async () => {
  const r = jawabJson({ ok: true }, 201);
  expect(r.status).toBe(201);
  expect(await r.json()).toEqual({ ok: true });
});
```

- [x] **Step 5: Jalankan, pastikan gagal**

Run: `npx vitest run tests/bersama/galat.test.ts`
Expected: FAIL karena `@/bersama/galat` belum ada.

- [x] **Step 6: Tulis `src/bersama/galat.ts`** dengan tiga ekspor di bagian Interfaces. `jawabGalat` mencatat galat tak dikenal dengan `console.error` sebelum menjawab 500.

- [x] **Step 7: Jalankan, pastikan lulus**

Run: `npx vitest run tests/bersama/galat.test.ts`
Expected: PASS, 3 uji.

- [x] **Step 8: Tulis `src/app/api/kesehatan/route.ts`** yang mengekspor `GET` dan menjawab `jawabJson({ ok: true })`. Pengecekan basis data ditambahkan di Task 2.

- [x] **Step 9: Tulis `.env.example`** berisi dua belas nama variabel dari `01-keputusan-teknis.md` bagian 6, tanpa nilai rahasia. Tulis `README.md` sementara berisi nama proyek dan kalimat "sedang dibangun". Tulis `LICENSE` (MIT, atas nama tim).

- [x] **Step 10: Repo publik dan deploy kosong**

Dikerjakan anggota tim dengan akun atas nama sendiri:
1. Buat repo publik di GitHub, lalu `git push`.
2. Buat proyek Supabase di region Singapura (`ap-southeast-1`), karena region tidak bisa diganti sesudahnya. Matikan Data API. Siapkan dua alamat koneksi menurut `01-keputusan-teknis.md` bagian 6.
3. Impor repo ke Vercel, lalu atur region fungsi ke Singapura (`sin1`) supaya dekat dengan basis data. Isi variabel lingkungan produksi. `APP_URL` berisi alamat produksi, `PASARSIM_URL` berisi alamat produksi ditambah `/sim/api/v1`.
4. Buka `https://<alamat-produksi>/api/kesehatan`.

Expected: `{"ok":true}`.

- [x] **Step 11: Commit**

```bash
git add -A
git commit -m "chore: kerangka proyek, alat uji, dan endpoint kesehatan"
```

---

### Task 2: Skema basis data, migrasi, bantuan uji, dan uji batas modul

**Files:**
- Create: `src/bersama/nilai.ts`, `src/db/skema.ts`, `src/db/klien.ts`, `src/db/tipe.ts`, `drizzle.config.ts`
- Create: `tests/bantuan/db.ts`, `tests/db/skema.test.ts`, `tests/batas-modul.test.ts`
- Create (dibuat alat): `drizzle/0000_*.sql`
- Modify: `src/app/api/kesehatan/route.ts`, `package.json`

**Interfaces:**
- Consumes: `jawabJson` (Task 1)
- Produces:
  - `src/bersama/nilai.ts`: satu larik `as const` dan satu tipe untuk tiap baris di `02-model-data.md` bagian 2, dengan nama persis seperti di sana. Contoh: `JENIS_KASUS` dan `type JenisKasus`.
  - `src/db/skema.ts`: tabel `toko`, `aturanKlaim`, `kasus`, `run`, `langkah`, `persetujuan`, `mandat`, `catatanAksi`, `bukti`, `simToko`, `simJam`, `simPesanan`, `simPelacakan`, `simPencairan`, `simRetur`, `simKlaim`. Kolom, batasan, dan indeks persis seperti `02-model-data.md` bagian 3 dan 5.
  - `src/db/tipe.ts`: `type Db`, tipe baris `BarisToko`, `BarisKasus`, `BarisRun`, `BarisLangkah`, `BarisPersetujuan`, `BarisMandat`, `BarisBukti`, dan bentuk jsonb dari `02-model-data.md` bagian 4.
  - `src/db/klien.ts`: `export const db: Db`
  - `tests/bantuan/db.ts`: `dbUji(): Promise<Db>` (PGlite di memori yang sudah dimigrasi), `tokoUji(db: Db): Promise<BarisToko>`, dan `kosongkan(db: Db): Promise<void>` (mengosongkan semua tabel kecuali `aturan_klaim`)
  - Skrip npm: `db:buat` (`drizzle-kit generate`), `db:migrasi` (`drizzle-kit migrate`)

- [x] **Step 1: Tulis `src/bersama/nilai.ts`**, lalu `src/db/skema.ts` dan `src/db/tipe.ts`.

Catatan Drizzle 0.45: kolom `bytea` didefinisikan dengan `customType`. `type Db` ditulis sebagai `PgDatabase<PgQueryResultHKT, typeof skema>` supaya klien `pg` dan klien PGlite sama-sama cocok. Bila `tsc` menolak, ikuti pesan galatnya dan catat bentuk akhirnya di `01-keputusan-teknis.md` K-01.

- [x] **Step 2: Tulis `drizzle.config.ts` dan `src/db/klien.ts`**

```ts
// drizzle.config.ts
import { existsSync } from 'node:fs';
import { defineConfig } from 'drizzle-kit';

// drizzle-kit tidak membaca .env.local sendiri, padahal db:migrasi butuh DATABASE_URL_UNPOOLED dari sana.
if (existsSync('.env.local')) process.loadEnvFile('.env.local');

export default defineConfig({
  out: './drizzle',
  schema: './src/db/skema.ts',
  dialect: 'postgresql',
  dbCredentials: { url: process.env.DATABASE_URL_UNPOOLED! },
});
```

```ts
// src/db/klien.ts
import { attachDatabasePool } from '@vercel/functions';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as skema from '@/db/skema';
import type { Db } from '@/db/tipe';

// Batas waktu supaya basis data yang diam berujung galat (503 di /api/kesehatan), bukan menggantung.
// connectionTimeoutMillis untuk menyambung, query_timeout untuk kueri di koneksi yang sudah terbuka.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 5000,
  query_timeout: 10_000,
});
// Tanpa ini, koneksi menganggur yang putus menjadi uncaughtException.
// Catat pesannya saja: pg-pool menempelkan objek klien (host, pengguna) ke galat ini.
pool.on('error', (e) => console.error('Koneksi basis data menganggur putus:', e.message));
// Vercel menutup koneksi menganggur sebelum fungsi dibekukan, supaya pool tidak bocor.
attachDatabasePool(pool);
export const db: Db = drizzle({ client: pool, schema: skema });
```

- [x] **Step 3: Buat berkas migrasi**

Run: `npm run db:buat`
Expected: satu berkas SQL baru di `drizzle/` yang memuat 16 pernyataan `CREATE TABLE`.

- [x] **Step 4: Tulis `tests/bantuan/db.ts`**

`dbUji` membuat `new PGlite()`, membungkusnya dengan `drizzle` dari `drizzle-orm/pglite`, lalu menjalankan `migrate` dari `drizzle-orm/pglite/migrator` dengan `migrationsFolder: './drizzle'`. `tokoUji` menyisipkan satu toko berjenis `pengunjung` dengan `token_sesi`, `sim_toko_id`, dan `sim_kunci_api` acak. `kosongkan` mengosongkan semua tabel kecuali `aturan_klaim` dengan `TRUNCATE ... RESTART IDENTITY CASCADE`, supaya nomor `id` identitas kembali ke 1 di setiap uji.

Uji yang memanggil Route Handler memakai pola ini di baris teratas berkasnya, sehingga handler memakai basis data uji. Basis data itu dipakai bersama oleh semua uji dalam satu berkas, jadi berkas seperti ini memanggil `kosongkan(db)` di `beforeEach`:

```ts
vi.mock('@/db/klien', async () => ({ db: await (await import('../bantuan/db')).dbUji() }));
```

- [x] **Step 5: Tulis uji yang gagal di `tests/db/skema.test.ts`**

```ts
import { eq } from 'drizzle-orm';
import { expect, test } from 'vitest';
import { aturanKlaim, bukti, kasus, langkah, run, toko } from '@/db/skema';
import { dbUji, kosongkan, tokoUji } from '../bantuan/db';

const kasusBaru = (toko_id: string) => ({
  toko_id, jenis: 'paket_hilang' as const, kunci_sumber: 'paket_hilang:A1128', nomor_pesanan: ['A1128'],
  jasa_kirim: 'jnt', nilai_klaim: 120000, status: 'terbuka' as const,
  waktu_acuan: new Date('2026-11-26T09:00:00+07:00'), dibuka_pada: new Date('2026-12-01T09:00:00+07:00'),
});

test('kunci_sumber unik per toko', async () => {
  const db = await dbUji();
  const t = await tokoUji(db);
  await db.insert(kasus).values(kasusBaru(t.id));
  await expect(db.insert(kasus).values(kasusBaru(t.id))).rejects.toThrow();
});

test('satu kasus paling banyak punya satu run yang hidup', async () => {
  const db = await dbUji();
  const t = await tokoUji(db);
  const [k] = await db.insert(kasus).values(kasusBaru(t.id)).returning();
  const r = { kasus_id: k.id, toko_id: t.id, model: 'm' };
  await db.insert(run).values({ ...r, status: 'gagal' });
  await db.insert(run).values({ ...r, status: 'berjalan' });
  await expect(db.insert(run).values({ ...r, status: 'menunggu_manusia' })).rejects.toThrow();
});

test('satu pemanggilan tidak bisa dijawab dua kali', async () => {
  const db = await dbUji();
  const t = await tokoUji(db);
  const [k] = await db.insert(kasus).values(kasusBaru(t.id)).returning();
  const [r] = await db.insert(run).values({ kasus_id: k.id, toko_id: t.id, model: 'm', status: 'berjalan' }).returning();
  const jawab = (nomor: number) => ({ run_id: r.id, nomor, jenis: 'hasil_alat' as const, giliran: 1, indeks_panggilan: 0 });
  await db.insert(langkah).values(jawab(1));
  await expect(db.insert(langkah).values(jawab(2))).rejects.toThrow();
});

test('bukti harus punya tepat satu dari isi dan aset_statis', async () => {
  const db = await dbUji();
  const t = await tokoUji(db);
  const dasar = { toko_id: t.id, nomor_pesanan: 'A1128', jenis: 'foto_paket' as const, nama_berkas: 'a.jpg',
                  tipe_mime: 'image/jpeg', ukuran_byte: 3, sumber: 'benih' as const };
  await expect(db.insert(bukti).values(dasar)).rejects.toThrow();
  await expect(db.insert(bukti).values({ ...dasar, aset_statis: '/contoh/paket-1.jpg', isi: new Uint8Array([1]) })).rejects.toThrow();
  await db.insert(bukti).values({ ...dasar, aset_statis: '/contoh/paket-1.jpg' });
});

test('ambang macet harus lebih kecil daripada tenggat', async () => {
  const db = await dbUji();
  const baris = { jasa_kirim: 'uji', jenis: 'paket_hilang' as const, tenggat_hari: 3, ambang_macet_hari: 3,
                  sumber: 'uji', label_sumber: 'asumsi' };
  await expect(db.insert(aturanKlaim).values(baris)).rejects.toThrow();
});

test('menghapus toko menghapus kasusnya', async () => {
  const db = await dbUji();
  const t = await tokoUji(db);
  await db.insert(kasus).values(kasusBaru(t.id));
  await db.delete(toko).where(eq(toko.id, t.id));
  expect(await db.select().from(kasus)).toHaveLength(0);
});

test('memperbarui run mengisi ulang diperbarui_pada', async () => {
  const db = await dbUji();
  const t = await tokoUji(db);
  const [k] = await db.insert(kasus).values(kasusBaru(t.id)).returning();
  const lama = new Date('2026-01-01T00:00:00Z');
  const [r] = await db.insert(run).values({ kasus_id: k.id, toko_id: t.id, model: 'm', status: 'berjalan', diperbarui_pada: lama }).returning();
  const [baru] = await db.update(run).set({ status: 'selesai' }).where(eq(run.id, r.id)).returning();
  expect(baru.diperbarui_pada.getTime()).toBeGreaterThan(lama.getTime());
});

test('kosongkan mengulang nomor id identitas dari 1', async () => {
  const db = await dbUji();
  const isiLangkah = async () => {
    const t = await tokoUji(db);
    const [k] = await db.insert(kasus).values(kasusBaru(t.id)).returning();
    const [r] = await db.insert(run).values({ kasus_id: k.id, toko_id: t.id, model: 'm', status: 'berjalan' }).returning();
    const [l] = await db.insert(langkah).values({ run_id: r.id, nomor: 1, jenis: 'pengantar', giliran: 0 }).returning();
    return l.id;
  };
  expect(await isiLangkah()).toBe(1);
  await kosongkan(db);
  expect(await isiLangkah()).toBe(1);
});
```

- [x] **Step 6: Tulis `tests/batas-modul.test.ts`**

```ts
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

const SISI_SIM = ['src/sim', 'src/app/sim', 'src/app/(pasarsim)'];
const SISI_RECOURSE = ['src/inti', 'src/agen', 'src/layanan', 'src/app/api', 'src/app/(recourse)'];

const berkasDi = (dir: string): string[] => !existsSync(dir) ? [] : readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? berkasDi(p) : /\.tsx?$/.test(n) ? [p] : [];
});
const impor = (berkas: string) =>
  [...readFileSync(berkas, 'utf8').matchAll(/from\s+['"]([^'"]+)['"]/g)].map((m) => m[1]);

test('sisi PasarSim tidak mengimpor sisi Recourse', () => {
  for (const f of SISI_SIM.flatMap(berkasDi))
    for (const i of impor(f)) expect(i, f).not.toMatch(/^@\/(inti|agen|layanan|app\/api)(\/|$)/);
});

test('sisi Recourse tidak mengimpor PasarSim', () => {
  for (const f of SISI_RECOURSE.flatMap(berkasDi))
    for (const i of impor(f)) expect(i, f).not.toMatch(/^@\/(sim|app\/sim)(\/|$)/);
});

test('impor ke folder lain di src selalu lewat alias', () => {
  for (const f of berkasDi('src'))
    for (const i of impor(f)) expect(i, f).not.toMatch(/^\.\.\//);
});

test('folder inti tidak menyentuh basis data', () => {
  for (const f of berkasDi('src/inti'))
    for (const i of impor(f)) expect(i, f).not.toMatch(/^@\/db\/(klien|skema)$|^pg$|^drizzle-orm/);
});
```

- [x] **Step 7: Jalankan, perbaiki skema sampai lulus**

Run: `npx vitest run tests/db tests/batas-modul.test.ts`
Expected: PASS, 12 uji. Bila uji skema gagal, perbaiki `skema.ts`, jalankan lagi `npm run db:buat`, dan ulangi.

- [x] **Step 8: Tambah pengecekan basis data di `src/app/api/kesehatan/route.ts`** sesuai `03-kontrak-api.md` bagian A.8: 200 `{ ok: true, db: true }` bila `select 1` berhasil, 503 `{ ok: false, db: false }` bila tidak. Kedua cabang diuji di `tests/app/api/kesehatan.test.ts` dengan pola `vi.mock` di langkah 4.

- [x] **Step 9: Migrasi ke Supabase dan cek produksi**

Run: `npm run db:migrasi` (dengan `DATABASE_URL_UNPOOLED` di `.env.local`), lalu deploy.
Expected: `/api/kesehatan` di produksi menjawab `{"ok":true,"db":true}`.

Catatan 15 Desember 2026: migrasi ke Supabase sudah dijalankan (16 tabel, satu baris di `drizzle.__drizzle_migrations`), dan `next start` lokal dengan `.env.local` menjawab `{"ok":true,"db":true}`. Produksi menjawab sama pada 16 Desember 2026, sesudah PR rilis #66.

- [x] **Step 10: Commit**

```bash
git add -A
git commit -m "feat(db): skema, migrasi pertama, bantuan uji, dan uji batas modul"
```

---

### Task 3: Aturan klaim [inti]

> Diperbarui 16 Desember 2026 saat #8 dikerjakan. Alasan tiap perubahan ada di [rencana eksekusi #8](2026-12-16-issue-8-aturan-klaim.md) bagian 3.

**Files:**
- Create: `src/bersama/aturan.ts`, `src/bersama/aturan-benih.ts`, `src/db/aturan.ts`, `skrip/benih-aturan.ts`, `tests/bersama/aturan.test.ts`
- Modify: `src/bersama/nilai.ts`, `src/db/skema.ts`, `tests/bantuan/db.ts`, `tests/db/skema.test.ts`, `package.json`

**Interfaces:**
- Consumes: `JenisKasus`, `JenisBukti` (Task 2), tabel `aturanKlaim`, `Db`
- Produces:

```ts
// src/bersama/nilai.ts, dipakai juga oleh kolom label_sumber di src/db/skema.ts
export const LABEL_SUMBER = ['resmi', 'sekunder', 'asumsi'] as const;
export type LabelSumber = (typeof LABEL_SUMBER)[number];

// src/bersama/aturan.ts
export const JAM_MS = 3_600_000;
export const HARI_MS = 86_400_000;
export type AturanKlaim = {
  jasa_kirim: string; jenis: JenisKasus; tenggat_hari: number; tenggat_hari_berasuransi: number | null;
  ambang_macet_hari: number | null; pengali_ongkir: number | null;
  plafon_tanpa_asuransi: number | null; plafon_dengan_asuransi: number | null; toleransi_berat_gram: number | null;
  bukti_wajib: JenisBukti[]; bukti_pilihan: JenisBukti[];
  sumber: string; url_sumber: string | null; label_sumber: LabelSumber; dicek_pada: string | null;
};
export function cariAturan(daftar: AturanKlaim[], jasaKirim: string, jenis: JenisKasus): AturanKlaim | null;
export function tenggatKlaim(a: AturanKlaim, waktuAcuan: Date, berasuransi: boolean): Date;
export function biayaLogistik(beratGram: number): number;              // melempar galat bila beratnya bukan angka

// src/bersama/aturan-benih.ts
export const ATURAN_BENIH: AturanKlaim[];                              // 16 baris, 02-model-data.md bagian 6.1
export const TARIF_LOGISTIK: { sampai_gram: number; biaya: number }[]; // baris terakhir memakai sampai_gram: Infinity

// src/db/aturan.ts
export function isiAturan(db: Db): Promise<void>;                      // upsert menurut (jasa_kirim, jenis)
export function muatAturan(db: Db): Promise<AturanKlaim[]>;
```

- [x] **Step 1: Tulis uji yang gagal di `tests/bersama/aturan.test.ts`**

```ts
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
```

- [x] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run tests/bersama/aturan.test.ts`
Expected: FAIL karena modul belum ada.

- [x] **Step 3: Tulis keempat berkas** sesuai bagian Interfaces, sesudah `LABEL_SUMBER` di `nilai.ts` dan `.$type<LabelSumber>()` pada kolom `label_sumber` di `skema.ts`. Tidak ada migrasi baru. Isi `ATURAN_BENIH` disalin dari `02-model-data.md` bagian 6.1. Teks `sumber` dan `url_sumber` ada di rencana eksekusi #8 bagian 4.

- [x] **Step 4: Buat `dbUji` memanggil `isiAturan`** setelah migrasi, supaya semua uji berikutnya punya tabel aturan. Tambah skrip npm `benih:aturan` (`tsx --env-file=.env.local skrip/benih-aturan.ts`).

- [x] **Step 5: Jalankan, pastikan lulus**

Run: `npx vitest run tests/bersama/aturan.test.ts tests/db`
Expected: PASS.

- [x] **Step 6: Isi tabel di Supabase**

Run: `npm run benih:aturan`
Expected: keluaran "16 baris aturan".

- [x] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(bersama): tabel aturan klaim bersumber dan fungsi tenggat"
```

---

### Task 4: Kalkulator nilai klaim [inti]

> Diperbarui 16 Desember 2026 saat #9 dikerjakan. Rumus dan angka uji lama tidak berubah. Tambahannya: `plafonPaketHilang`, supaya plafon yang membatasi dan plafon di rincian selalu dipilih di satu tempat, dan uji untuk sepuluh nilai klaim di `02` bagian 6.3, plafon asuransi, plafon J&T Cargo, aturan tanpa plafon, rincian tanpa pengali, serta pembulatan sisa jam.

**Files:**
- Modify: `src/bersama/aturan.ts`
- Create: `src/inti/kalkulator.ts`, `tests/inti/kalkulator.test.ts`

**Interfaces:**
- Consumes: `AturanKlaim`, `cariAturan`, `ATURAN_BENIH` (Task 3), `RincianNilai` (Task 2)
- Produces:

```ts
// src/bersama/aturan.ts
export type MasukanGantiRugi = { harga_barang: number; ongkir: number; berasuransi: boolean };
export function plafonPaketHilang(a: AturanKlaim, berasuransi: boolean): number;   // melempar galat bila plafonnya kosong
export function gantiRugiPaketHilang(a: AturanKlaim, p: MasukanGantiRugi):
  { nilai: number; rumus: 'tanpa_asuransi' | 'dengan_asuransi'; pembatas: 'pengali_ongkir' | 'harga_barang' | 'plafon' };

// src/inti/kalkulator.ts
export function hitungNilaiPaketHilang(a: AturanKlaim, p: MasukanGantiRugi): RincianNilai;
export function sisaJam(tenggat: Date, sekarang: Date): number;               // dibulatkan ke bawah, negatif bila sudah lewat
export function sudahLewat(tenggat: Date | null, sekarang: Date): boolean;    // benar hanya bila sekarang > tenggat
```

`gantiRugiPaketHilang` berada di `src/bersama/` karena PasarSim memakai rumus yang sama saat memutuskan klaim.

- [x] **Step 1: Tulis uji yang gagal di `tests/inti/kalkulator.test.ts`**

```ts
import { expect, test } from 'vitest';
import { cariAturan, gantiRugiPaketHilang } from '@/bersama/aturan';
import { ATURAN_BENIH } from '@/bersama/aturan-benih';
import { hitungNilaiPaketHilang, sisaJam, sudahLewat } from '@/inti/kalkulator';

const aturan = (jasaKirim: string) => cariAturan(ATURAN_BENIH, jasaKirim, 'paket_hilang')!;
const jnt = aturan('jnt');

test.each([
  [185000, 12000, false, 120000, 'tanpa_asuransi', 'pengali_ongkir'],
  [64000, 9000, false, 64000, 'tanpa_asuransi', 'harga_barang'],
  [120000, 12000, false, 120000, 'tanpa_asuransi', 'pengali_ongkir'],   // seri: pengali disebut lebih dulu
  [2000000, 150000, false, 1000000, 'tanpa_asuransi', 'plafon'],
  [450000, 18000, true, 450000, 'dengan_asuransi', 'harga_barang'],
  [2000000, 9000, true, 2000000, 'dengan_asuransi', 'harga_barang'],    // ongkir dan plafon biasa tidak ikut membatasi
  [100000000, 18000, true, 100000000, 'dengan_asuransi', 'harga_barang'],
  [100000001, 18000, true, 100000000, 'dengan_asuransi', 'plafon'],
  [78000, 0, false, 0, 'tanpa_asuransi', 'pengali_ongkir'],
])('harga %i, ongkir %i, asuransi %s', (harga_barang, ongkir, berasuransi, nilai, rumus, pembatas) => {
  expect(gantiRugiPaketHilang(jnt, { harga_barang, ongkir, berasuransi })).toEqual({ nilai, rumus, pembatas });
});

// 02-model-data.md bagian 6.3, masing-masing dengan aturan jasa kirimnya sendiri.
test.each([
  ['A1128', 'jnt', false, 185000, 12000, 120000],
  ['A1124', 'jne', true, 450000, 18000, 450000],
  ['A1131', 'sicepat', false, 64000, 9000, 64000],
  ['A1104', 'jnt', false, 95000, 11000, 95000],
  ['A1094', 'anteraja', false, 310000, 14000, 140000],
  ['A1086', 'grab_sameday', false, 78000, 20000, 78000],
  ['A1100', 'spx', false, 240000, 9600, 96000],
  ['A1148', 'jnt', false, 185000, 12000, 120000],
  ['A1149', 'spx', false, 240000, 9600, 96000],
  ['A1150', 'jne', true, 450000, 18000, 450000],
])('nilai klaim skenario %s (%s)', (_nomor, jasa, berasuransi, harga_barang, ongkir, nilai) => {
  expect(gantiRugiPaketHilang(aturan(jasa), { harga_barang, ongkir, berasuransi }).nilai).toBe(nilai);
});

test('tanpa pengali ongkir (GoSend): senilai harga barang sampai plafon', () => {
  const gosend = aturan('gosend');
  expect(gantiRugiPaketHilang(gosend, { harga_barang: 450000, ongkir: 20000, berasuransi: false }))
    .toEqual({ nilai: 450000, rumus: 'tanpa_asuransi', pembatas: 'harga_barang' });
  expect(gantiRugiPaketHilang(gosend, { harga_barang: 12000000, ongkir: 20000, berasuransi: false }))
    .toEqual({ nilai: 10000000, rumus: 'tanpa_asuransi', pembatas: 'plafon' });
});

test('plafon mengikuti jasa kirimnya: J&T Cargo sampai Rp2.000.000', () => {
  expect(gantiRugiPaketHilang(aturan('jnt_cargo'), { harga_barang: 5000000, ongkir: 300000, berasuransi: false }))
    .toEqual({ nilai: 2000000, rumus: 'tanpa_asuransi', pembatas: 'plafon' });
});

test('aturan tanpa plafon ditolak, bukan dianggap tanpa batas', () => {
  const retur = cariAturan(ATURAN_BENIH, 'jnt', 'retur')!;
  expect(() => gantiRugiPaketHilang(retur, { harga_barang: 185000, ongkir: 12000, berasuransi: false })).toThrow('plafon');
});

test('rincian nilai memuat semua masukan rumus', () => {
  expect(hitungNilaiPaketHilang(jnt, { harga_barang: 185000, ongkir: 12000, berasuransi: false })).toEqual({
    rumus: 'tanpa_asuransi', nilai: 120000, ongkir: 12000, harga_barang: 185000,
    pengali_ongkir: 10, plafon: 1000000, pembatas: 'pengali_ongkir',
  });
});

// toStrictEqual: kunci pengali_ongkir harus benar-benar tidak ada, bukan berisi undefined.
test('rincian tidak memuat pengali ongkir bila rumusnya tidak memakainya', () => {
  expect(hitungNilaiPaketHilang(aturan('gosend'), { harga_barang: 450000, ongkir: 20000, berasuransi: false })).toStrictEqual({
    rumus: 'tanpa_asuransi', nilai: 450000, ongkir: 20000, harga_barang: 450000,
    plafon: 10000000, pembatas: 'harga_barang',
  });
  expect(hitungNilaiPaketHilang(aturan('jne'), { harga_barang: 450000, ongkir: 18000, berasuransi: true })).toStrictEqual({
    rumus: 'dengan_asuransi', nilai: 450000, ongkir: 18000, harga_barang: 450000,
    plafon: 100000000, pembatas: 'harga_barang',
  });
});

test('tepat di tenggat masih boleh, satu milidetik sesudahnya lewat', () => {
  const t = new Date('2026-12-03T09:00:00+07:00');
  expect(sudahLewat(t, t)).toBe(false);
  expect(sudahLewat(t, new Date(t.getTime() + 1))).toBe(true);
  expect(sudahLewat(null, t)).toBe(false);
});

test('sisa jam dibulatkan ke bawah, dan negatif begitu tenggat lewat', () => {
  const t = new Date('2026-12-03T09:00:00+07:00');
  expect(sisaJam(t, new Date('2026-12-01T09:00:00+07:00'))).toBe(48);
  expect(sisaJam(t, new Date('2026-12-01T09:00:01+07:00'))).toBe(47);
  expect(sisaJam(t, t)).toBe(0);
  expect(sisaJam(t, new Date(t.getTime() + 1))).toBe(-1);
});
```

- [x] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run tests/inti/kalkulator.test.ts`
Expected: FAIL karena fungsi belum ada.

- [x] **Step 3: Tulis `gantiRugiPaketHilang`, lalu `src/inti/kalkulator.ts`.** Rumusnya ada di rancangan bagian 7.6. Untuk pesanan berasuransi, `plafon` di rincian berisi `plafon_dengan_asuransi`. Bila pesanan berasuransi atau `pengali_ongkir` kosong (GoSend), batas 10 kali ongkir dilewati dan `pengali_ongkir` tidak dimuat di rincian. Plafon kosong melempar galat, karena artinya aturan yang diberikan bukan aturan paket hilang.

- [x] **Step 4: Jalankan, pastikan lulus**

Run: `npx vitest run tests/inti/kalkulator.test.ts tests/batas-modul.test.ts`
Expected: PASS.

- [x] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(inti): kalkulator nilai klaim paket hilang dan cek tenggat"
```

---

### Task 5: Data benih PasarSim

> Diperbarui 17 Desember 2026 saat #10 dikerjakan. Delapan uji di Step 1 tidak berubah. Tambahannya: berkas `src/sim/pesanan.ts`, karena katalog, ongkir, dan baris riwayat dipakai oleh `benih.ts` dan `skenario.ts`, dan tanpa berkas ini keduanya saling mengimpor. Uji untuk setiap baris `02` bagian 6.3, aturan 6.2, dan angka 6.4 ada di berkas ujinya.

**Files:**
- Create: `src/sim/benih.ts`, `src/sim/skenario.ts`, `src/sim/pesanan.ts`, `tests/sim/benih.test.ts`

**Interfaces:**
- Consumes: `biayaLogistik`, `JAM_MS` (Task 3)
- Produces:

```ts
// src/sim/benih.ts
export const T0_BAWAAN: Date;               // 2026-12-01T09:00:00+07:00
export const BENIH_BAWAAN = 20261209;
export function mulberry32(benih: number): () => number;
export type PesananBenih = {
  nomor: string; dibuat_pada: Date; nama_produk: string; harga_barang: number; ongkir: number;
  jasa_kirim: string; berasuransi: boolean; resi: string; status: 'dikirim' | 'terkirim' | 'hilang';
  dikirim_pada: Date; estimasi_tiba: Date; macet: boolean; berat_produk_gram: number; berat_ditagih_gram: number;
};
export type DataBenih = {
  pesanan: PesananBenih[];
  pelacakan: { nomor_pesanan: string; waktu: Date; kode: string; lokasi: string; keterangan: string }[];
  pencairan: { nomor_pesanan: string; jenis: string; jumlah: number; keterangan: string; dicatat_pada: Date }[];
  retur: { nomor_pesanan: string; alasan: string; foto: string[]; status: string;
           dibuat_pada: Date; tenggat: Date; ditanggapi_pada: Date | null }[];
};
export function pesananAcak(acak: () => number, nomor: string, dibuatPada: Date, sekarang: Date): PesananBenih;
export function bangunDataBenih(t0?: Date, benih?: number): DataBenih;

// src/sim/skenario.ts
export function terapkanSkenario(data: DataBenih, t0: Date): DataBenih;

// src/sim/pesanan.ts
export function tambahJam(waktu: Date, jam: number): Date;
export function hitungOngkir(jasaKirim: string, beratGram: number): number;
export function pelacakanPesanan(p: PesananBenih, sekarang: Date, akhir?: Date): DataBenih['pelacakan'];   // akhir: tiba, hilang, atau berhenti bergerak
export function pencairanPesanan(p: PesananBenih, tiba?: Date): DataBenih['pencairan'];                    // kosong bila belum terkirim
```

`pesananAcak` diekspor karena Task 7 memakainya untuk tiga pesanan baru tiap hari. `pelacakanPesanan` dan `pencairanPesanan` bisa dipakai Task 7 saat sebuah pesanan menjadi `terkirim`.

- [x] **Step 1: Tulis uji yang gagal di `tests/sim/benih.test.ts`**

```ts
import { expect, test } from 'vitest';
import { T0_BAWAAN, bangunDataBenih } from '@/sim/benih';

const d = bangunDataBenih();
const p = (n: string) => d.pesanan.find((x) => x.nomor === n)!;
const jam = (h: number) => new Date(T0_BAWAAN.getTime() + h * 3_600_000);

test('150 pesanan A1001 sampai A1150, dan hasilnya selalu sama', () => {
  expect(d.pesanan).toHaveLength(150);
  expect([d.pesanan[0].nomor, d.pesanan[149].nomor]).toEqual(['A1001', 'A1150']);
  expect(bangunDataBenih()).toEqual(d);
});

test('hanya pesanan skenario yang hilang atau macet', () => {
  expect(d.pesanan.filter((x) => x.status === 'hilang').map((x) => x.nomor).sort())
    .toEqual(['A1086', 'A1100', 'A1104', 'A1131']);
  expect(d.pesanan.filter((x) => x.macet).map((x) => x.nomor).sort()).toEqual(['A1094', 'A1124', 'A1128']);
});

test('A1128 sesuai tabel skenario', () => {
  expect(p('A1128')).toMatchObject({ jasa_kirim: 'jnt', berasuransi: false, harga_barang: 185000,
                                     ongkir: 12000, status: 'dikirim', macet: true });
  expect([p('A1128').dibuat_pada, p('A1128').dikirim_pada, p('A1128').estimasi_tiba]).toEqual([jam(-124), jam(-120), jam(-96)]);
  expect(p('A1124')).toMatchObject({ jasa_kirim: 'jne', berasuransi: true, harga_barang: 450000 });
});

test('pesanan acak tidak pernah salah timbang', () => {
  const skenario = ['A1134', 'A1135', 'A1136', 'A1138', 'A1139'];
  for (const x of d.pesanan.filter((x) => !skenario.includes(x.nomor)))
    expect(x.berat_ditagih_gram, x.nomor).toBe(x.berat_produk_gram);
});

test('A1100 sudah diganti rugi Rp96.000', () => {
  expect(d.pencairan.filter((b) => b.nomor_pesanan === 'A1100' && b.jenis === 'ganti_rugi').map((b) => b.jumlah))
    .toEqual([96000]);
});

test('pencairan pesanan terkirim: penjualan, admin 8 persen, logistik menurut berat ditagih', () => {
  for (const x of d.pesanan.filter((x) => x.status === 'terkirim')) {
    const b = d.pencairan.filter((y) => y.nomor_pesanan === x.nomor);
    expect(b.find((y) => y.jenis === 'penjualan')!.jumlah, x.nomor).toBe(x.harga_barang);
    expect(b.find((y) => y.jenis === 'biaya_admin')!.jumlah, x.nomor).toBe(-Math.round(x.harga_barang * 0.08));
  }
  const logistik = d.pencairan.find((y) => y.nomor_pesanan === 'A1134' && y.jenis === 'biaya_logistik')!;
  expect([logistik.jumlah, logistik.dicatat_pada]).toEqual([-3220, jam(-48)]);
});

test('retur benih: satu menunggu dengan sisa 31 jam', () => {
  const r = d.retur.find((x) => x.nomor_pesanan === 'A1137')!;
  expect([r.status, r.dibuat_pada, r.tenggat]).toEqual(['menunggu', jam(-17), jam(31)]);
  expect(d.retur.map((x) => [x.nomor_pesanan, x.status]).sort()).toEqual(
    [['A1048', 'ditolak'], ['A1059', 'diterima'], ['A1068', 'diterima_otomatis'], ['A1137', 'menunggu']]);
});

test('tiga pesanan untuk tombol panel masih dalam pengiriman', () => {
  for (const n of ['A1148', 'A1149', 'A1150']) expect([p(n).status, p(n).macet]).toEqual(['dikirim', false]);
  expect(p('A1148').estimasi_tiba).toEqual(jam(24));
  expect(p('A1148').dikirim_pada.getTime() - p('A1148').dibuat_pada.getTime()).toBe(4 * 3_600_000);
  expect(p('A1149')).toMatchObject({ jasa_kirim: 'spx', harga_barang: 240000, ongkir: 9600 });
});
```

- [x] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run tests/sim/benih.test.ts`
Expected: FAIL karena modul belum ada.

- [x] **Step 3: Tulis `src/sim/benih.ts` dan `src/sim/skenario.ts`.** Aturan pesanan acak ada di `02-model-data.md` bagian 6.2, tabel skenario di bagian 6.3. Skenario ditulis sebagai data, satu konstanta per tabel di dokumen itu, lalu diterapkan dengan menimpa pesanan bernomor sama.

- [x] **Step 4: Jalankan, pastikan lulus**

Run: `npx vitest run tests/sim/benih.test.ts`
Expected: PASS, 45 uji: 8 dari Step 1 dan 37 tambahan.

- [x] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(sim): data benih terkunci dan skenario kebocoran tertanam"
```

---

### Task 6: PasarSim: toko, otentikasi, jam, dan API baca

**Files:**
- Create: `src/bersama/tipe-pasar.ts`, `src/sim/repo-sim.ts`, `src/sim/otentikasi.ts`
- Create: `src/app/sim/api/v1/toko/route.ts`, `toko/[id]/route.ts`, `toko/[id]/reset/route.ts`, `jam/route.ts`, `pesanan/route.ts`, `pesanan/[nomor]/route.ts`, `pesanan/[nomor]/pelacakan/route.ts`, `pencairan/route.ts` (semuanya di bawah `src/app/sim/api/v1/`)
- Test: `tests/app/sim/api-baca.test.ts`

**Interfaces:**
- Consumes: `bangunDataBenih`, `T0_BAWAAN` (Task 5), `GalatApi`, `jawabJson`, `jawabGalat` (Task 1), tabel `sim_` (Task 2)
- Produces:

```ts
// src/bersama/tipe-pasar.ts : skema Zod dan tipe untuk 03-kontrak-api.md bagian B.2 dan D
export const SkemaPesanan, SkemaBarisPelacakan, SkemaBarisPencairan, SkemaRetur, SkemaKlaim,
             SkemaBadanKlaim, SkemaBadanToko, SkemaKejadianWebhook;   // SkemaBadanToko: badan POST /toko (B.4), ditambah #11
export type Pesanan, BarisPelacakan, BarisPencairan, Retur, Klaim, BadanKlaim, KejadianWebhook;

// src/sim/repo-sim.ts
export function buatToko(db: Db, b: { nama: string; url_webhook: string }, appUrl: string):
  Promise<{ sim_toko_id: string; kunci_api: string; url_panel: string }>;
export function resetToko(db: Db, simTokoId: string): Promise<void>;
export function hapusToko(db: Db, simTokoId: string): Promise<void>;
export function jamToko(db: Db, simTokoId: string): Promise<Date>;
export function daftarPesanan(db: Db, simTokoId: string): Promise<Pesanan[]>;
export function ambilPesanan(db: Db, simTokoId: string, nomor: string): Promise<Pesanan | null>;
export function daftarPelacakan(db: Db, simTokoId: string, nomor: string): Promise<BarisPelacakan[] | null>;
export function daftarPencairan(db: Db, simTokoId: string, nomorPesanan?: string): Promise<BarisPencairan[]>;

// src/sim/otentikasi.ts
export const hashKunci: (kunci: string) => string;                                                  // SHA-256 heks, dipakai juga oleh buatToko
export function tokoDariKunci(db: Db, req: Request): Promise<{ id: string; url_webhook: string }>;  // GalatApi 401 KUNCI_SALAH
export function wajibAdmin(req: Request): void;                                                     // GalatApi 401 KUNCI_ADMIN_SALAH
```

Route Handler hanya membungkus: otentikasi, validasi, panggil fungsi repo, `jawabJson`, dan `jawabGalat` di `catch`. Di Next.js 16 `params` adalah Promise: `ctx: { params: Promise<{ nomor: string }> }`.

Diperbarui saat #11 dikerjakan: uji di bawah tetap ada di berkas ujinya, ditambah dua belas uji untuk endpoint yang belum tersentuh (urutan pesanan, 404 lintas toko, pelacakan, isolasi jam, pelacakan, dan pencairan antartoko, `nomor_pesanan` kosong, badan toko 422, reset, dan hapus). Pembantu `admin` di uji menerima metode HTTP sebagai parameter keempat.

- [x] **Step 1: Tulis uji yang gagal di `tests/app/sim/api-baca.test.ts`**

```ts
import { expect, test, vi } from 'vitest';
import { SkemaPesanan } from '@/bersama/tipe-pasar';

vi.mock('@/db/klien', async () => ({ db: await (await import('../../bantuan/db')).dbUji() }));
process.env.PASARSIM_ADMIN_KEY = 'kunci-admin-uji';
process.env.APP_URL = 'http://uji.local';

const DASAR = 'http://uji.local/sim/api/v1';
const seller = (jalur: string, kunci: string) => new Request(DASAR + jalur, { headers: { Authorization: `Bearer ${kunci}` } });
const admin = (jalur: string, kunci = 'kunci-admin-uji', badan?: unknown) => new Request(DASAR + jalur, {
  method: 'POST', headers: { 'X-PasarSim-Admin': kunci, 'Content-Type': 'application/json' },
  body: badan ? JSON.stringify(badan) : undefined });
const buatToko = async () => (await (await import('@/app/sim/api/v1/toko/route')).POST(
  admin('/toko', undefined, { nama: 'Toko Rotan Jaya', url_webhook: 'http://uji.local/api/webhook/pasarsim' }))).json();
const pesanan = async (kunci: string) => (await import('@/app/sim/api/v1/pesanan/route')).GET(seller('/pesanan', kunci));

test('membuat toko mengisi 150 pesanan dan memasang jam di T0', async () => {
  const t = await buatToko();
  expect(t.kunci_api).toMatch(/^ps_[0-9a-f]{48}$/);
  expect(t.url_panel).toMatch(/^http:\/\/uji\.local\/pasarsim\/masuk\?token=[0-9a-f]+$/);
  expect((await (await pesanan(t.kunci_api)).json()).data).toHaveLength(150);
  const jam = await (await import('@/app/sim/api/v1/jam/route')).GET(seller('/jam', t.kunci_api));
  expect(new Date((await jam.json()).sekarang)).toEqual(new Date('2026-12-01T09:00:00+07:00'));
});

test('tanpa kunci admin yang benar, toko tidak dibuat', async () => {
  const r = await (await import('@/app/sim/api/v1/toko/route')).POST(admin('/toko', 'salah', { nama: 'x', url_webhook: 'http://x' }));
  expect([r.status, (await r.json()).galat.kode]).toEqual([401, 'KUNCI_ADMIN_SALAH']);
});

test('kunci seller yang salah ditolak', async () => {
  const r = await pesanan('ps_' + '0'.repeat(48));
  expect([r.status, (await r.json()).galat.kode]).toEqual([401, 'KUNCI_SALAH']);
});

test('kunci toko A hanya melihat pesanan toko A', async () => {
  const a = await buatToko();
  await buatToko();
  expect((await (await pesanan(a.kunci_api)).json()).data).toHaveLength(150);
});

test('pesanan lolos skema kontrak dan tidak memuat kolom macet', async () => {
  const t = await buatToko();
  const [satu] = (await (await pesanan(t.kunci_api)).json()).data;
  expect(() => SkemaPesanan.parse(satu)).not.toThrow();
  expect(satu).not.toHaveProperty('macet');
});

test('pesanan yang tidak ada dijawab 404', async () => {
  const t = await buatToko();
  const r = await (await import('@/app/sim/api/v1/pesanan/[nomor]/route')).GET(
    seller('/pesanan/Z9999', t.kunci_api), { params: Promise.resolve({ nomor: 'Z9999' }) });
  expect([r.status, (await r.json()).galat.kode]).toEqual([404, 'PESANAN_TIDAK_DITEMUKAN']);
});

test('pencairan bisa disaring per pesanan', async () => {
  const t = await buatToko();
  const r = await (await import('@/app/sim/api/v1/pencairan/route')).GET(seller('/pencairan?nomor_pesanan=A1100', t.kunci_api));
  expect((await r.json()).data.map((b: { jenis: string }) => b.jenis)).toContain('ganti_rugi');
});
```

- [x] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run tests/app/sim/api-baca.test.ts`
Expected: FAIL karena modul belum ada.

- [x] **Step 3: Tulis `src/bersama/tipe-pasar.ts`** dari `03-kontrak-api.md` bagian B.2 dan D. Tipe diturunkan dari skema dengan `z.infer`.

- [x] **Step 4: Tulis `src/sim/repo-sim.ts` dan `src/sim/otentikasi.ts`.** `buatToko` membuat `kunci_api` dan `token_panel` dengan `randomBytes`, menyimpan SHA-256 kunci, lalu menyisipkan data benih dalam satu transaksi. `resetToko` menghapus data toko dan mengisinya ulang tanpa mengganti kunci.

- [x] **Step 5: Tulis delapan Route Handler** sesuai tabel di `03-kontrak-api.md` bagian B.3 dan B.4.

- [x] **Step 6: Jalankan, pastikan lulus**

Run: `npx vitest run tests/app/sim tests/batas-modul.test.ts`
Expected: PASS.

- [x] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(sim): toko simulasi, kunci API, dan API baca seller"
```

---

### Task 7: PasarSim: klaim, keputusan otomatis, dan maju jam

**Files:**
- Create: `src/sim/keputusan-klaim.ts`, `src/sim/jam.ts`
- Create: `src/app/sim/api/v1/klaim/route.ts`, `klaim/[id]/route.ts`, `klaim/[id]/pembatalan/route.ts`, `klaim/[id]/penerimaan/route.ts`, `klaim/[id]/banding/route.ts`
- Modify: `src/sim/repo-sim.ts`
- Test: `tests/sim/keputusan-klaim.test.ts`, `tests/sim/jam.test.ts`, `tests/app/sim/api-klaim.test.ts`

**Interfaces:**
- Consumes: `gantiRugiPaketHilang`, `tenggatKlaim`, `cariAturan`, `muatAturan` (Task 3 dan 4), `pesananAcak` (Task 5), repo dan otentikasi (Task 6)
- Produces:

```ts
// src/sim/keputusan-klaim.ts (murni)
export type PutusanKlaim = { status: 'disetujui' | 'ditolak'; nilai_disetujui: number | null; alasan: string | null };
export function putuskanKlaim(
  k: { jenis: 'paket_hilang'; nomor_pesanan: string[]; nilai_diminta: number;
       bukti: { jenis: string }[]; diajukan_pada: Date },
  pesanan: PesananBenih[],
  pencairan: { nomor_pesanan: string | null; jenis: string; jumlah: number; dicatat_pada: Date }[],
  aturan: AturanKlaim[],
): PutusanKlaim;

// src/sim/repo-sim.ts (tambahan)
export function buatKlaim(db: Db, simTokoId: string, b: BadanKlaim): Promise<{ klaim: Klaim; baru: boolean }>;
export function ambilKlaim(db: Db, simTokoId: string, id: string): Promise<Klaim | null>;
export function batalkanKlaim(db: Db, simTokoId: string, id: string): Promise<Klaim>;
export function terimaTawaran(db: Db, simTokoId: string, id: string): Promise<Klaim>;
export function ajukanBanding(db: Db, simTokoId: string, id: string,
  b: { teks: string; bukti: { jenis: string; nama: string }[] }): Promise<Klaim>;
export function terapkanPutusan(db: Db, simTokoId: string, idKlaim: string,
  p: { hasil: 'setujui' | 'sebagian' | 'tolak'; nilai?: number; alasan?: string }): Promise<KejadianWebhook>;

// src/sim/jam.ts
export function majukanJam(db: Db, simTokoId: string, jam?: number): Promise<KejadianWebhook[]>;   // bawaan 24
```

`putuskanKlaim` hanya menangani `paket_hilang`. Klaim selisih berat dipotong (#22).

Catatan pelaksanaan #12. `src/sim/klaim.ts` menyatukan penguncian toko, hasil panel, dan penulisan putusan beserta pencairannya. Fungsi publik tetap di `repo-sim.ts`. `putuskanKlaim` cukup membaca nomor dan jenis pencairan. `src/sim/badan.ts` memeriksa UTF-8 dan panjang badan sebelum memproses klaim dan banding. Uji memakai `tests/bantuan/klaim-sim.ts`. Aturan beberapa nomor, banding, dan galat 404 klaim dijelaskan di `03` bagian B, C, dan F. Perilaku jam selain 24 jam ada di `02` bagian 7.

- [x] **Step 1: Tulis uji yang gagal di `tests/sim/keputusan-klaim.test.ts`**

```ts
import { expect, test } from 'vitest';
import { ATURAN_BENIH } from '@/bersama/aturan-benih';
import { T0_BAWAAN, bangunDataBenih } from '@/sim/benih';
import { putuskanKlaim } from '@/sim/keputusan-klaim';

const d = bangunDataBenih();
const jam = (h: number) => new Date(T0_BAWAAN.getTime() + h * 3_600_000);
const klaim = (nomor: string, ubah = {}) => ({
  jenis: 'paket_hilang' as const, nomor_pesanan: [nomor], nilai_diminta: 120000, diajukan_pada: jam(0),
  bukti: [{ jenis: 'resi' }, { jenis: 'detail_pesanan' }, { jenis: 'foto_paket' }], ...ubah });
const putus = (k: ReturnType<typeof klaim>) => putuskanKlaim(k, d.pesanan, d.pencairan, ATURAN_BENIH);

test('lengkap dan tepat waktu: disetujui senilai aturan', () => {
  expect(putus(klaim('A1128'))).toEqual({ status: 'disetujui', nilai_disetujui: 120000, alasan: null });
});
test('nilai diminta di atas aturan dipangkas', () => {
  expect(putus(klaim('A1128', { nilai_diminta: 500000 })).nilai_disetujui).toBe(120000);
});
test('tanpa foto paket: ditolak dan menyebut yang kurang', () => {
  expect(putus(klaim('A1128', { bukti: [{ jenis: 'resi' }, { jenis: 'detail_pesanan' }] }))).toEqual(
    { status: 'ditolak', nilai_disetujui: null, alasan: 'Bukti wajib tidak lengkap: foto_paket' });
});
test('tepat di tenggat disetujui, satu milidetik sesudahnya ditolak', () => {
  expect(putus(klaim('A1128', { diajukan_pada: jam(48) })).status).toBe('disetujui');
  expect(putus(klaim('A1128', { diajukan_pada: new Date(jam(48).getTime() + 1) }))).toMatchObject(
    { status: 'ditolak', alasan: 'Klaim diajukan setelah tenggat.' });
});
test('pesanan yang sudah diganti rugi ditolak', () => {
  expect(putus(klaim('A1100')).alasan).toBe('Pesanan ini sudah menerima ganti rugi.');
});
test('pesanan terkirim ditolak', () => {
  expect(putus(klaim('A1132')).alasan).toBe('Paket tercatat sudah terkirim.');
});
test('pesanan yang masih dikirim dan tidak macet ditolak', () => {
  expect(putus(klaim('A1142')).alasan).toBe('Paket masih dalam pengiriman.');
});
```

- [x] **Step 2: Tulis uji yang gagal di `tests/sim/jam.test.ts`**

```ts
import { expect, test } from 'vitest';
import { T0_BAWAAN } from '@/sim/benih';
import { majukanJam } from '@/sim/jam';
import { ambilKlaim, ambilPesanan, buatKlaim, buatToko, daftarPencairan, daftarPesanan, jamToko } from '@/sim/repo-sim';
import { dbUji } from '../bantuan/db';

const siap = async () => {
  const db = await dbUji();
  const t = await buatToko(db, { nama: 'Toko Uji', url_webhook: 'http://uji.local/hook' }, 'http://uji.local');
  return { db, id: t.sim_toko_id };
};
const badanKlaim = { kunci_idempotensi: 'k1:klaim', jenis: 'paket_hilang' as const, nomor_pesanan: ['A1128'],
  nilai_diminta: 120000, teks: 'x'.repeat(60),
  bukti: [{ jenis: 'resi', nama: 'resi.json' }, { jenis: 'detail_pesanan', nama: 'pesanan.json' }, { jenis: 'foto_paket', nama: 'paket-1.jpg' }] };

test('maju 24 jam: jam bertambah, pesanan normal sampai, tiga pesanan baru, yang macet tetap', async () => {
  const { db, id } = await siap();
  const kejadian = await majukanJam(db, id);
  expect(await jamToko(db, id)).toEqual(new Date(T0_BAWAAN.getTime() + 86_400_000));
  expect(kejadian.at(-1)!.jenis).toBe('jam.maju');
  expect((await ambilPesanan(db, id, 'A1142'))!.status).toBe('terkirim');
  expect((await ambilPesanan(db, id, 'A1128'))!.status).toBe('dikirim');
  expect(await daftarPesanan(db, id)).toHaveLength(153);
});

test('klaim yang menunggu diputuskan dan ganti ruginya tercatat', async () => {
  const { db, id } = await siap();
  const { klaim } = await buatKlaim(db, id, badanKlaim);
  const kejadian = await majukanJam(db, id);
  expect((await ambilKlaim(db, id, klaim.id))!).toMatchObject({ status: 'disetujui', nilai_disetujui: 120000 });
  expect(kejadian.map((k) => k.jenis)).toContain('klaim.diputuskan');
  const baris = (await daftarPencairan(db, id, 'A1128')).filter((b) => b.jenis === 'ganti_rugi');
  expect(baris.map((b) => [b.jumlah, b.id_klaim])).toEqual([[120000, klaim.id]]);
});

test('retur A1137 diterima otomatis pada maju kedua, bukan yang pertama', async () => {
  const { db, id } = await siap();
  expect((await majukanJam(db, id)).map((k) => k.jenis)).not.toContain('retur.diterima_otomatis');
  expect((await majukanJam(db, id)).map((k) => k.jenis)).toContain('retur.diterima_otomatis');
  expect((await daftarPencairan(db, id, 'A1137')).map((b) => b.jenis)).toContain('pengembalian_dana');
});
```

- [x] **Step 3: Tulis uji yang gagal di `tests/app/sim/api-klaim.test.ts`**

Pakai pola `vi.mock('@/db/klien', ...)` dan pembantu `buatToko` dari Task 6. Uji dan pernyataannya:

```ts
test('POST /klaim dua kali dengan kunci idempotensi yang sama mengembalikan klaim yang sama', async () => {
  // dua kali POST dengan badan yang sama
  expect([r1.status, r2.status]).toEqual([201, 200]);
  expect((await r2.json()).id).toBe((await r1.json()).id);
});
test('pesanan yang punya klaim hidup menolak klaim kedua', async () => {
  // POST kedua memakai kunci_idempotensi lain untuk A1128
  expect([r.status, (await r.json()).galat.kode]).toEqual([409, 'KLAIM_SUDAH_ADA']);
});
test('pembatalan dua kali tetap 200', async () => {
  expect([r1.status, r2.status]).toEqual([200, 200]);
  expect((await r2.json()).status).toBe('dibatalkan');
});
test('pembatalan klaim yang sudah diputuskan dijawab 409', async () => {
  // terapkanPutusan(..., { hasil: 'setujui' }) lebih dulu
  expect([r.status, (await r.json()).galat.kode]).toEqual([409, 'KLAIM_SUDAH_DIPUTUSKAN']);
});
test('menerima tawaran sebagian menambah ganti rugi senilai tawaran', async () => {
  // terapkanPutusan(..., { hasil: 'sebagian', nilai: 60000 }) lalu POST penerimaan
  expect(await r.json()).toMatchObject({ status: 'disetujui', nilai_disetujui: 60000 });
  expect(gantiRugi.map((b) => b.jumlah)).toEqual([60000]);
});
test('banding hanya untuk klaim yang ditolak', async () => {
  // klaim masih menunggu
  expect([r.status, (await r.json()).galat.kode]).toEqual([409, 'BANDING_TIDAK_BERLAKU']);
});
test('klaim untuk pesanan toko lain dijawab 404', async () => {
  expect([r.status, (await r.json()).galat.kode]).toEqual([404, 'PESANAN_TIDAK_DITEMUKAN']);
});
```

- [x] **Step 4: Jalankan, pastikan gagal**

Run: `npx vitest run tests/sim tests/app/sim/api-klaim.test.ts`
Expected: FAIL karena modul belum ada.

- [x] **Step 5: Tulis `src/sim/keputusan-klaim.ts`** mengikuti tabel `paket_hilang` di `03-kontrak-api.md` bagian C.3, baris demi baris.

- [x] **Step 6: Tulis tambahan `repo-sim.ts`, `src/sim/jam.ts`, dan lima Route Handler.** `majukanJam` menjalankan lima langkah di `02-model-data.md` bagian 7 dalam satu transaksi dan mengembalikan daftar kejadian dengan `jam.maju` di akhir. Mengirim kejadian itu bukan tugas fungsi ini (lihat Task 12). Banding yang menunggu dinilai ulang dengan `putuskanKlaim` memakai daftar bukti terbaru.

- [x] **Step 7: Jalankan, pastikan lulus**

Run: `npx vitest run tests/sim tests/app/sim`
Expected: PASS.

- [x] **Step 8: Commit**

```bash
git add -A
git commit -m "feat(sim): klaim idempoten, keputusan otomatis, dan jam simulasi"
```

---

### Task 8: Detektor paket hilang [inti]

**Files:**
- Create: `src/inti/detektor.ts`, `tests/bantuan/benih.ts`, `tests/inti/detektor.test.ts`

**Interfaces:**
- Consumes: `cariAturan`, `tenggatKlaim`, `HARI_MS` (Task 3), `hitungNilaiPaketHilang`, `sudahLewat` (Task 4), tipe `Pesanan` dan `BarisPencairan` (Task 6)
- Produces:

```ts
// src/inti/detektor.ts
export type TemuanKasus = {
  kunci_sumber: string; jenis: JenisKasus; nomor_pesanan: string[]; jasa_kirim: string;
  nilai_klaim: number | null; rincian_nilai: RincianNilai | null;
  waktu_acuan: Date; tenggat: Date | null;
  status_awal: 'terbuka' | 'hangus' | 'lolos_otomatis'; id_retur_sim?: string;
};
export function deteksiPaketHilang(pesanan: Pesanan[], pencairan: BarisPencairan[],
                                   aturan: AturanKlaim[], sekarang: Date): TemuanKasus[];

// tests/bantuan/benih.ts
export function dataApi(d: DataBenih): { pesanan: Pesanan[]; pencairan: BarisPencairan[]; retur: Retur[] };
```

`dataApi` mengubah data benih ke bentuk API (waktu menjadi teks ISO, tanpa kolom `macet`), supaya uji detektor memakai bentuk yang sama dengan yang nanti datang lewat HTTP.

Catatan pelaksanaan #13. `TemuanKasus` mengambil kolom dari tipe `BarisKasus`. Fungsi tetap memakai empat argumen sesuai kontrak `04` bagian 12. `dataApi` memakai skema respons bersama dan memberi ID berurutan untuk baris pencairan dan retur di uji. Urutan pesanan dan pencairan mengikuti `daftarPesanan` dan `daftarPencairan`, termasuk saat waktunya sama. Jika ambang macet kosong, paket berstatus `dikirim` tidak dianggap macet.

- [x] **Step 1: Tulis uji yang gagal di `tests/inti/detektor.test.ts`**

```ts
import { expect, test } from 'vitest';
import { ATURAN_BENIH } from '@/bersama/aturan-benih';
import { deteksiPaketHilang } from '@/inti/detektor';
import { T0_BAWAAN, bangunDataBenih } from '@/sim/benih';
import { dataApi } from '../bantuan/benih';

const { pesanan, pencairan } = dataApi(bangunDataBenih());
const jam = (h: number) => new Date(T0_BAWAAN.getTime() + h * 3_600_000);
const temuan = deteksiPaketHilang(pesanan, pencairan, ATURAN_BENIH, T0_BAWAAN);

test('menemukan tepat enam kebocoran tertanam beserta nilainya', () => {
  expect(temuan.map((t) => [t.nomor_pesanan[0], t.nilai_klaim, t.status_awal]).sort()).toEqual([
    ['A1086', 78000, 'hangus'], ['A1094', 140000, 'hangus'], ['A1104', 95000, 'hangus'],
    ['A1124', 450000, 'terbuka'], ['A1128', 120000, 'terbuka'], ['A1131', 64000, 'terbuka'],
  ]);
});

test('kunci sumber, waktu acuan, dan tenggat A1128', () => {
  const t = temuan.find((x) => x.nomor_pesanan[0] === 'A1128')!;
  expect([t.kunci_sumber, t.jasa_kirim, t.waktu_acuan, t.tenggat]).toEqual(['paket_hilang:A1128', 'jnt', jam(-120), jam(48)]);
  expect(t.rincian_nilai).toMatchObject({ rumus: 'tanpa_asuransi', pembatas: 'pengali_ongkir' });
});

test('tepat di ambang macet sudah dihitung macet, satu milidetik sebelumnya belum', () => {
  const satu = [{ ...pesanan.find((p) => p.nomor === 'A1142')! }];        // jnt, dikirim, estimasi tiba T0 - 24 jam
  const diAmbang = new Date(jam(-24).getTime() + 3 * 86_400_000);
  expect(deteksiPaketHilang(satu, [], ATURAN_BENIH, diAmbang)).toHaveLength(1);
  expect(deteksiPaketHilang(satu, [], ATURAN_BENIH, new Date(diAmbang.getTime() - 1))).toHaveLength(0);
});

test('yang sudah diganti, yang baru terlambat sebentar, dan yang sudah sampai tidak ditangkap', () => {
  const nomor = temuan.map((t) => t.nomor_pesanan[0]);
  for (const n of ['A1100', 'A1142', 'A1132']) expect(nomor).not.toContain(n);
});

test('ongkir nol tanpa asuransi tidak membuka kasus', () => {
  const nol = [{ ...pesanan.find((p) => p.nomor === 'A1131')!, ongkir: 0 }];
  expect(deteksiPaketHilang(nol, [], ATURAN_BENIH, T0_BAWAAN)).toEqual([]);
});

test('jasa kirim tanpa baris aturan tidak membuka kasus', () => {
  const asing = [{ ...pesanan.find((p) => p.nomor === 'A1131')!, jasa_kirim: 'kurir_antah' }];
  expect(deteksiPaketHilang(asing, [], ATURAN_BENIH, T0_BAWAAN)).toEqual([]);
});
```

- [x] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run tests/inti/detektor.test.ts`
Expected: FAIL karena `deteksiPaketHilang` belum ada.

- [x] **Step 3: Tulis `tests/bantuan/benih.ts` dan `src/inti/detektor.ts`.** Syarat membuka kasus ada di `04-spesifikasi-agen.md` bagian 12, baris "Paket hilang".

- [x] **Step 4: Jalankan, pastikan lulus**

Run: `npx vitest run tests/inti tests/batas-modul.test.ts`
Expected: PASS.

- [x] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(inti): detektor paket hilang dengan uji enam kebocoran tertanam"
```

---

### Task 9: Klien PasarSim dan sesi toko demo

**Files:**
- Create: `src/layanan/pasar-klien.ts`, `src/layanan/sesi.ts`, `src/app/api/demo/route.ts`, `src/app/api/keluar/route.ts`
- Create: `src/layanan/lingkungan.ts` untuk konfigurasi yang dibaca klien dan sesi
- Modify: `src/bersama/tipe-pasar.ts` dan empat rute tindakan klaim. Pindahkan `src/sim/badan.ts` dari Task 7 ke `src/bersama/badan.ts`
- Create: `tests/bantuan/ambil-lokal.ts`, `tests/bantuan/kuki.ts`
- Test: `tests/layanan/pasar-klien.test.ts`, `tests/app/api/demo.test.ts`

**Interfaces:**
- Consumes: skema di `tipe-pasar.ts` dan Route Handler PasarSim (Task 6 dan 7), `GalatApi` (Task 1), tabel `toko`
- Produces:

```ts
// src/layanan/pasar-klien.ts
export class GalatPasar extends Error { status: number; kode: string }
export interface KlienPasar {
  jam(): Promise<Date>;
  daftarPesanan(): Promise<Pesanan[]>;
  pesanan(nomor: string): Promise<Pesanan | null>;
  pelacakan(nomor: string): Promise<BarisPelacakan[]>;
  pencairan(nomorPesanan?: string): Promise<BarisPencairan[]>;
  ajukanKlaim(b: BadanKlaim): Promise<Klaim>;
  klaim(id: string): Promise<Klaim | null>;
  batalkanKlaim(id: string): Promise<Klaim>;
  terimaSebagian(id: string): Promise<Klaim>;
  ajukanBanding(id: string, b: { teks: string; bukti: { jenis: string; nama: string }[] }): Promise<Klaim>;
}
export function buatKlienPasar(alamatDasar: string, kunciApi: string): KlienPasar;
export function adminBuatToko(b: { nama: string; url_webhook: string }): Promise<{ sim_toko_id: string; kunci_api: string; url_panel: string }>;
export function adminResetToko(simTokoId: string): Promise<void>;
export function adminHapusToko(simTokoId: string): Promise<void>;

// src/layanan/sesi.ts
export const NAMA_KUKI = 'recourse_sesi';
export function tokoDariSesi(): Promise<BarisToko | null>;
export function wajibToko(): Promise<BarisToko>;                 // GalatApi(401, 'BELUM_MASUK')
export function buatTokoDemo(db: Db, jenis: JenisToko, opsi?: { nama?: string; kodeAkses?: string }): Promise<BarisToko>;

// tests/bantuan/ambil-lokal.ts
export const ambilLokal: typeof fetch;     // meneruskan permintaan ke Route Handler PasarSim di proses yang sama
// tests/bantuan/kuki.ts
export const kukiTiruan: { get(n: string): { value: string } | undefined; set(n: string, v: string, o?: object): void;
                           delete(n: string): void; kosongkan(): void; terakhir?: { nama: string; nilai: string; opsi?: object } };
```

Empat metode retur ditambahkan ke `KlienPasar` di fase 3. Semua metode memvalidasi jawaban dengan skema dari `tipe-pasar.ts`, memakai batas waktu 10 detik, dan melempar `GalatPasar` untuk status selain 2xx (404 pada `pesanan` dan `klaim` menjadi `null`).

Uji memakai `vi.stubGlobal('fetch', ambilLokal)` dan `vi.mock('next/headers', () => ({ cookies: async () => kukiTiruan }))`.

Catatan pelaksanaan #14. Sesuai `05` bagian 3.2, pembacaan variabel lingkungan berada di `lingkungan.ts`. Task 11 akan menambah `buatLingkungan` di sana. Skema jawaban jam, daftar dan admin ada di `tipe-pasar.ts` sesuai `03` bagian 0. Validasi badan kosong dipakai di kedua sisi. Masa sesi pengunjung sudah diperiksa di sini agar cookie lama tidak membuka toko setelah 24 jam. Pagar pembuatan baru dan penghapusan toko kedaluwarsa tetap di #45 dan #46. Tautan panel dari `src/sim/repo-sim.ts` membuang garis miring berlebih di ujung `APP_URL` sebelum merangkai jalur masuk. Klien memeriksa asal tautan panel, token, status HTTP, nomor pesanan, ID dan hasil tindakan klaim. Klaim baru (201) dicocokkan dengan pengajuan. Kunci yang diulang (200) mengembalikan klaim lama.

- [x] **Step 1: Tulis `tests/bantuan/ambil-lokal.ts` dan `tests/bantuan/kuki.ts`.** `ambilLokal` mencocokkan jalur permintaan dengan daftar pola, mengimpor modul Route Handler yang sesuai, dan memanggil fungsi metodenya dengan `params` berupa Promise. Jalur yang tidak dikenal dijawab 404.

- [x] **Step 2: Tulis uji yang gagal di `tests/layanan/pasar-klien.test.ts`**

```ts
test('klien membaca pesanan lewat HTTP dan memvalidasinya', async () => {
  // siapkan: vi.stubGlobal('fetch', ambilLokal), buat toko lewat adminBuatToko
  const k = buatKlienPasar('http://uji.local/sim/api/v1', toko.kunci_api);
  expect(await k.daftarPesanan()).toHaveLength(150);
  expect((await k.pesanan('A1128'))!.harga_barang).toBe(185000);
  expect(await k.jam()).toEqual(new Date('2026-12-01T09:00:00+07:00'));
});
test('pesanan yang tidak ada menjadi null', async () => {
  expect(await k.pesanan('Z9999')).toBeNull();
});
test('kunci salah melempar GalatPasar 401', async () => {
  const salah = buatKlienPasar('http://uji.local/sim/api/v1', 'ps_' + '0'.repeat(48));
  await expect(salah.daftarPesanan()).rejects.toMatchObject({ status: 401, kode: 'KUNCI_SALAH' });
});
test('jawaban yang tidak sesuai kontrak melempar GalatPasar', async () => {
  vi.stubGlobal('fetch', async () => Response.json({ data: [{ nomor: 1 }] }));
  await expect(k.daftarPesanan()).rejects.toBeInstanceOf(GalatPasar);
});
test('PasarSim yang mati melempar GalatPasar 502', async () => {
  vi.stubGlobal('fetch', async () => { throw new TypeError('fetch failed'); });
  await expect(k.jam()).rejects.toMatchObject({ status: 502, kode: 'PASAR_TIDAK_MENJAWAB' });
});
```

- [x] **Step 3: Tulis uji yang gagal di `tests/app/api/demo.test.ts`**

```ts
test('POST /api/demo membuat toko pengunjung dan memasang cookie', async () => {
  const r = await POST();
  expect(r.status).toBe(201);
  expect(await r.json()).toEqual({ toko: { nama: 'Toko Rotan Jaya', jenis: 'pengunjung' }, arahkan: '/dasbor' });
  expect(kukiTiruan.terakhir).toMatchObject({ nama: 'recourse_sesi', opsi: { httpOnly: true, sameSite: 'lax', path: '/' } });
  const [baris] = await db.select().from(toko);
  expect(baris.token_sesi).toMatch(/^[0-9a-f]{64}$/);
  expect(baris.sim_url_panel).toContain('/pasarsim/masuk?token=');
  expect(baris.kedaluwarsa_pada!.getTime() - baris.dibuat_pada.getTime()).toBe(86_400_000);
});
test('pemanggil yang sudah punya sesi tidak dibuatkan toko kedua', async () => {
  await POST();
  const r = await POST();
  expect(r.status).toBe(200);
  expect(await db.select().from(toko)).toHaveLength(1);
});
test('bila PasarSim gagal, tidak ada baris toko yang tertinggal', async () => {
  vi.stubGlobal('fetch', async () => new Response('{}', { status: 500 }));
  const r = await POST();
  expect([r.status, (await r.json()).galat.kode]).toEqual([502, 'PASAR_TIDAK_MENJAWAB']);
  expect(await db.select().from(toko)).toHaveLength(0);
});
```

- [x] **Step 4: Jalankan, pastikan gagal**

Run: `npx vitest run tests/layanan tests/app/api/demo.test.ts`
Expected: FAIL karena modul belum ada.

- [x] **Step 5: Tulis `src/layanan/pasar-klien.ts`.** Satu fungsi dalam `minta(jalur, opsi, skema)` dipakai semua metode: pasang header, batas waktu dengan `AbortSignal.timeout(10_000)`, petakan galat, validasi dengan skema.

- [x] **Step 6: Tulis `src/layanan/sesi.ts` dan dua Route Handler.** `buatTokoDemo` menjalankan langkah 2 sampai 4 dari `03-kontrak-api.md` bagian E. Langkah 5 dan 6 ditambahkan di fase 2 Task 2 dan di Task 11.

- [x] **Step 7: Jalankan, pastikan lulus**

Run: `npx vitest run tests/layanan tests/app/api`
Expected: PASS.

- [x] **Step 8: Commit**

```bash
git add -A
git commit -m "feat(layanan): klien HTTP PasarSim dan sesi toko demo"
```

---

### Task 10: Uji model dan klien model [inti]

> Diganti 24 Desember 2026, lihat `2026-12-24-recourse-9router.md`. Isi di bawah ini riwayat klien Gemini. Step 1 dan Step 3 yang belum tercentang dikerjakan lewat Task 5 di rencana itu, bukan dari sini.

**Files:**
- Create: `skrip/uji-model.ts`, `public/contoh/paket-1.jpg`, `docs/recourse/hasil-uji-model.md`
- Create: `src/agen/model.ts`, `tests/agen/model.test.ts`
- Modify: `docs/recourse/01-keputusan-teknis.md` (bagian 11 nomor 4), variabel lingkungan di Vercel

**Interfaces:**
- Consumes: `MetaLangkah` (Task 2)
- Produces:

```ts
// src/agen/model.ts
export interface KlienModel {
  giliran(p: { model: string; sistem: string; riwayat: Content[]; alat: FunctionDeclaration[]; alatDiizinkan: string[] }):
    Promise<{ isi: Content; panggilan: { id: string | null; nama: string; argumen: unknown }[]; meta: MetaLangkah }>;
  terstruktur<T>(p: { model: string; sistem: string; bagian: Part[]; skema: z.ZodType<T> }): Promise<T>;
}
export class GalatModel extends Error { status: number; bisaDicobaLagi: boolean }
export type SdkMinimal = { models: { generateContent(p: unknown): Promise<unknown> } };
export function klienDariSdk(ai: SdkMinimal): KlienModel;
export function buatKlienModel(kunciApi: string): KlienModel;      // klienDariSdk(new GoogleGenAI({ apiKey }))
export const GANTI_TANDA_TANGAN: boolean;                          // diisi dari hasil percobaan 4
```

> Posisi 22 Desember 2026: Step 2 dan Step 4 sampai 7 dikerjakan lebih dulu, karena kunci Gemini dan foto paket belum ada. `GANTI_TANDA_TANGAN` belum diekspor dari `model.ts` sampai percobaan 4 dijalankan. Ujinya ditambah untuk token pikiran, galat tanpa status HTTP, dan JSON yang rusak. Percobaan 4 mencoba setiap pasangan kandidat, karena model utama baru diketahui dari hasilnya.

- [ ] **Step 1: Siapkan foto contoh pertama.** Bungkus satu paket, tempel label resi buatan dengan nomor karangan, foto, kecilkan sampai di bawah 300 KB, simpan sebagai `public/contoh/paket-1.jpg`. Tidak boleh ada nama, alamat, atau nomor telepon sungguhan.

- [x] **Step 2: Tulis `skrip/uji-model.ts`**

Skrip menjalankan empat percobaan untuk tiap kandidat (`gemini-4-hydrogen`, `gemini-3.8-flash`, `gemini-3.5-flash-lite`), masing-masing lima kali, dan mencetak tabel hasil:

| No | Percobaan | Lulus bila |
|---|---|---|
| 1 | Pemanggilan fungsi dengan mode `ANY`, dua alat tiruan yang dideklarasikan lewat `parametersJsonSchema` dari Zod, lalu satu giliran lanjutan setelah `functionResponse` dikirim | Tiap giliran memanggil alat dari daftar yang diizinkan, dan giliran lanjutan tidak dijawab 400 |
| 2 | Masukan gambar `paket-1.jpg` dengan pertanyaan "Apakah label resi terlihat?" dan keluaran terstruktur `{ jawaban, meragukan, alasan_ragu }` | Keluaran lolos skema Zod |
| 3 | Kalimat mandat nomor 1 dari `04-spesifikasi-agen.md` bagian 8.4 dengan skema penerjemah | `nilai_maks` bernilai 149999 dan `keputusan` bernilai `jalankan_sendiri` |
| 4 | Giliran pertama oleh model utama, riwayatnya dilanjutkan oleh model cadangan | Dicatat: 200, atau 400. Bila 400, diulang dengan tanda tangan `skip_thought_signature_validator` |

Skrip juga mencatat lama tiap panggilan dan jumlah token masuk dan keluar.

- [ ] **Step 3: Jalankan dan catat**

Run: `npx tsx --env-file=.env.local skrip/uji-model.ts`
Expected: tabel hasil tercetak. Salin ke `docs/recourse/hasil-uji-model.md` beserta tanggal, lalu tulis keputusan:
- Model utama: yang termurah di antara yang lulus percobaan 1 sampai 3 sebanyak 5 dari 5.
- Model cadangan: kandidat lain yang lulus.
- Bila `parametersJsonSchema` ditolak SDK: deklarasi alat ditulis tangan, dan itu dicatat.
- Bila percobaan 4 menghasilkan 400: `GANTI_TANDA_TANGAN = true`.
- Perkiraan biaya per kasus: token rata-rata per giliran dikali 10 giliran dikali harga model.

Isi `GEMINI_MODEL_UTAMA` dan `GEMINI_MODEL_CADANGAN` di Vercel, dan perbarui `01-keputusan-teknis.md` bagian 11 nomor 4.

- [x] **Step 4: Tulis uji yang gagal di `tests/agen/model.test.ts`**

```ts
import { expect, test, vi } from 'vitest';
import * as z from 'zod';
import { GalatModel, klienDariSdk } from '@/agen/model';

const sdk = (jawaban: unknown) => ({ models: { generateContent: vi.fn().mockResolvedValue(jawaban) } });
const isi = { role: 'model', parts: [
  { functionCall: { id: 'p1', name: 'buat_rencana', args: { langkah: ['a', 'b'] } }, thoughtSignature: 'ttd' }] };
const permintaan = { model: 'm', sistem: 's', riwayat: [], alat: [], alatDiizinkan: ['buat_rencana'] };

test('giliran mengembalikan Content utuh dan daftar pemanggilan', async () => {
  const k = klienDariSdk(sdk({ candidates: [{ content: isi }], usageMetadata: { promptTokenCount: 10, candidatesTokenCount: 5 } }));
  const h = await k.giliran(permintaan);
  expect(h.isi).toEqual(isi);
  expect(h.panggilan).toEqual([{ id: 'p1', nama: 'buat_rencana', argumen: { langkah: ['a', 'b'] } }]);
  expect(h.meta).toMatchObject({ model: 'm', token_masuk: 10, token_keluar: 5 });
});

test('permintaan memakai mode ANY dan daftar alat yang diizinkan', async () => {
  const s = sdk({ candidates: [{ content: isi }] });
  await klienDariSdk(s).giliran(permintaan);
  const kirim = s.models.generateContent.mock.calls[0][0] as { model: string; config: { toolConfig: unknown; systemInstruction: string } };
  expect(kirim.model).toBe('m');
  expect(kirim.config.systemInstruction).toBe('s');
  expect(kirim.config.toolConfig).toEqual({ functionCallingConfig: { mode: 'ANY', allowedFunctionNames: ['buat_rencana'] } });
});

test('jawaban tanpa pemanggilan alat menjadi galat yang bisa dicoba lagi', async () => {
  const k = klienDariSdk(sdk({ candidates: [{ content: { role: 'model', parts: [{ text: 'halo' }] } }] }));
  await expect(k.giliran(permintaan)).rejects.toMatchObject({ bisaDicobaLagi: true });
});

test.each([[408, true], [429, true], [503, true], [400, false], [402, false], [403, false]])(
  'status %i bisa dicoba lagi: %s', async (status, bisa) => {
    const s = { models: { generateContent: vi.fn().mockRejectedValue(Object.assign(new Error('x'), { status })) } };
    const galat = await klienDariSdk(s).giliran(permintaan).catch((e) => e);
    expect(galat).toBeInstanceOf(GalatModel);
    expect([galat.status, galat.bisaDicobaLagi]).toEqual([status, bisa]);
  });

test('terstruktur mem-parse teks JSON dengan skema, dan melempar bila tidak cocok', async () => {
  const skema = z.object({ meragukan: z.boolean() });
  const baik = klienDariSdk(sdk({ text: '{"meragukan":true}' }));
  expect(await baik.terstruktur({ model: 'm', sistem: 's', bagian: [], skema })).toEqual({ meragukan: true });
  const buruk = klienDariSdk(sdk({ text: '{"meragukan":"ya"}' }));
  await expect(buruk.terstruktur({ model: 'm', sistem: 's', bagian: [], skema })).rejects.toBeInstanceOf(GalatModel);
});
```

- [x] **Step 5: Jalankan, pastikan gagal**

Run: `npx vitest run tests/agen/model.test.ts`
Expected: FAIL karena `@/agen/model` belum ada.

- [x] **Step 6: Tulis `src/agen/model.ts`** mengikuti `04-spesifikasi-agen.md` bagian 11 dan temuan di Step 3.

- [x] **Step 7: Jalankan, pastikan lulus**

Run: `npx vitest run tests/agen/model.test.ts`
Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat(agen): klien model Gemini dan catatan hasil uji model"
```

---

### Task 11: Sinkronisasi, "Periksa sekarang", dan dasbor minimal [inti]

**Files:**
- Modify: `src/layanan/lingkungan.ts` dari Task 9
- Create: `src/layanan/repo-kasus.ts`, `src/layanan/repo-run.ts`, `src/layanan/sinkron.ts`, `src/layanan/papan.ts`, `src/agen/prompt.ts`, `src/bersama/format.ts`
- Create: `src/app/api/periksa/route.ts`, `src/app/api/papan/route.ts`
- Create: `src/app/(recourse)/layout.tsx`, `src/app/(recourse)/page.tsx`, `src/app/(recourse)/dasbor/page.tsx`, `src/komponen/recourse/tombol-aksi.tsx`
- Create: `tests/bantuan/toko-demo.ts`, `tests/bantuan/model-tiruan.ts`
- Modify: `src/layanan/sesi.ts`
- Test: `tests/layanan/sinkron.test.ts`, `tests/app/api/papan.test.ts`, `tests/bersama/format.test.ts`

**Interfaces:**
- Consumes: `deteksiPaketHilang` (Task 8), `KlienPasar`, `buatTokoDemo`, `wajibToko` (Task 9), `KlienModel` (Task 10), `muatAturan` (Task 3), `sudahLewat` (Task 4), `majukanJam` (Task 7, hanya di uji)
- Produces:

```ts
// src/layanan/lingkungan.ts
export type Lingkungan = { db: Db; pasar: KlienPasar; model: KlienModel; sekarang: () => Date };
export function buatLingkungan(toko: Pick<BarisToko, 'sim_kunci_api'>): Lingkungan;

// src/layanan/sinkron.ts
export function sinkronkanToko(l: Lingkungan, tokoId: string): Promise<{ waktu_sim: string; kasus_baru: number; kasus_berubah: number }>;

// src/layanan/repo-kasus.ts
export function simpanTemuan(db: Db, tokoId: string, t: TemuanKasus, dibukaPada: Date): Promise<BarisKasus | null>;  // null bila sudah ada
export function ubahStatusKasus(db: Db, id: string, dari: StatusKasus[], ke: StatusKasus, isi?: Partial<BarisKasus>): Promise<boolean>;
export function daftarKasus(db: Db, tokoId: string): Promise<BarisKasus[]>;
export function kasusMilik(db: Db, tokoId: string, id: string): Promise<BarisKasus>;     // GalatApi(404, 'TIDAK_DITEMUKAN')

// src/layanan/repo-run.ts
export function buatRun(db: Db, k: BarisKasus, model: string, pengantar: string): Promise<BarisRun>;
export function akhiriRun(db: Db, runId: string, status: 'selesai' | 'gagal', alasan: string | null, catatan: string): Promise<void>;
export function runHidup(db: Db, kasusId: string): Promise<BarisRun | null>;
export function tulisLangkah(db: Db, runId: string, isi: Omit<typeof langkah.$inferInsert, 'run_id' | 'nomor'>): Promise<BarisLangkah>;

// src/layanan/papan.ts
export function hitungPapan(l: Lingkungan, toko: BarisToko): Promise<Papan>;             // 03-kontrak-api.md bagian A.4

// src/agen/prompt.ts
export function bangunPengantar(k: BarisKasus, namaToko: string, waktuSim: Date): string;

// src/bersama/format.ts
export function rupiah(n: number): string;                    // rupiah(120000) === 'Rp120.000'
export function namaJasaKirim(kode: string): string;          // namaJasaKirim('jnt') === 'J&T'
export function sisaWaktu(dari: Date, sampai: Date): string;  // 'sisa 2 hari', 'sisa 31 jam', 'lewat'

// tests/bantuan/toko-demo.ts
export function lingkunganUji(toko: Pick<BarisToko, 'sim_kunci_api'>, naskah?: Naskah): Lingkungan & { model: ModelTiruan };
export function tokoDemoUji(naskah?: Naskah): Promise<{ toko: BarisToko; l: Lingkungan; model: ModelTiruan; simTokoId: string }>;
// tests/bantuan/model-tiruan.ts
export type Naskah = ({ nama: string; argumen: unknown }[] | Error)[];
export type ModelTiruan = KlienModel & { permintaan: Parameters<KlienModel['giliran']>[0][] };
export function modelTiruan(naskah?: Naskah): ModelTiruan;
```

`modelTiruan` menjawab giliran ke-n dengan butir ke-n naskah: larik menjadi pemanggilan alat, `Error` dilempar. Bila naskah habis, ia melempar `GalatModel` berstatus 503. Setiap permintaan dicatat di `permintaan`, termasuk yang berakhir galat. `tulisLangkah` menentukan `nomor` berikutnya di dalam transaksi. Langkah `catatan` menyimpan teksnya di kolom `hasil` sebagai `{ pesan: string }`.

Lingkup sinkronisasi di fase ini: langkah 1 sampai 4 dan langkah 6 dari `04-spesifikasi-agen.md` bagian 12, hanya untuk paket hilang, tanpa bukti dan tanpa mandat. Langkah 5 dan 7 ditambahkan di fase 2.

- [x] **Step 1: Tulis `tests/bantuan/model-tiruan.ts` dan `tests/bantuan/toko-demo.ts`.** `lingkunganUji` menyusun `Lingkungan` dari `db` milik `@/db/klien` (yang sudah diganti `vi.mock`), klien pasar sungguhan lewat `ambilLokal`, dan model tiruan. `tokoDemoUji` memasang `ambilLokal` sebagai `fetch`, memanggil `buatTokoDemo` tanpa sinkronisasi, lalu mengembalikan toko beserta `lingkunganUji`-nya. Jadi setiap berkas uji yang memakainya memasang `vi.mock('@/db/klien', ...)`, dan PasarSim, Recourse, serta uji melihat basis data yang sama.

Uji Route Handler yang memakai `buatLingkungan` juga memasang `vi.mock('@/layanan/lingkungan', async () => ({ buatLingkungan: (await import('../../bantuan/toko-demo')).lingkunganUji }))`, sehingga tidak ada uji yang membuat klien Gemini sungguhan.

- [x] **Step 2: Tulis uji yang gagal di `tests/layanan/sinkron.test.ts`**

```ts
test('sinkronisasi pertama membuka enam kasus dan membuat tiga run', async () => {
  const { toko, l } = await tokoDemoUji();
  const h = await sinkronkanToko(l, toko.id);
  expect(h.kasus_baru).toBe(6);
  const semua = await daftarKasus(l.db, toko.id);
  expect(semua.filter((k) => k.status === 'terbuka')).toHaveLength(3);
  expect(semua.filter((k) => k.status === 'hangus')).toHaveLength(3);
  const daftarRun = await l.db.select().from(run);
  expect(daftarRun.map((r) => r.status)).toEqual(['berjalan', 'berjalan', 'berjalan']);
  const pengantar = await l.db.select().from(langkah);
  expect(pengantar.map((x) => [x.jenis, x.giliran, x.nomor])).toEqual([['pengantar', 0, 1], ['pengantar', 0, 1], ['pengantar', 0, 1]]);
});

test('sinkronisasi kedua tidak mengubah apa pun', async () => {
  const { toko, l } = await tokoDemoUji();
  await sinkronkanToko(l, toko.id);
  expect(await sinkronkanToko(l, toko.id)).toMatchObject({ kasus_baru: 0, kasus_berubah: 0 });
  expect(await l.db.select().from(run)).toHaveLength(3);
});

test('dua sinkronisasi bersamaan tidak membuat kasus atau run ganda', async () => {
  const { toko, l } = await tokoDemoUji();
  await Promise.all([sinkronkanToko(l, toko.id), sinkronkanToko(l, toko.id)]);
  expect(await daftarKasus(l.db, toko.id)).toHaveLength(6);
  expect(await l.db.select().from(run)).toHaveLength(3);
});

test('papan toko baru: ditemukan Rp947.000, hangus Rp313.000', async () => {
  const { toko, l } = await tokoDemoUji();
  await sinkronkanToko(l, toko.id);
  expect((await hitungPapan(l, toko)).uang).toEqual({ ditemukan: 947000, diajukan: 0, kembali: 0, hangus: 313000 });
});

test('setelah tiga hari A1128 hangus, tetapi A1131 yang tepat di tenggat masih terbuka', async () => {
  const { toko, l, simTokoId } = await tokoDemoUji();
  await sinkronkanToko(l, toko.id);
  for (let i = 0; i < 3; i++) await majukanJam(l.db, simTokoId);
  await sinkronkanToko(l, toko.id);
  const status = Object.fromEntries((await daftarKasus(l.db, toko.id)).map((k) => [k.nomor_pesanan[0], k.status]));
  expect([status.A1128, status.A1131, status.A1124]).toEqual(['hangus', 'terbuka', 'terbuka']);
  const [r] = await l.db.select().from(run).where(eq(run.status, 'selesai'));
  expect(r.alasan_akhir).toBe('TENGGAT_LEWAT');
  expect((await hitungPapan(l, toko)).uang.hangus).toBe(433000);
});

test('pengantar memuat nomor pesanan, nilai, dan tenggat dari kode', async () => {
  const { toko, l } = await tokoDemoUji();
  await sinkronkanToko(l, toko.id);
  const teks = (await l.db.select().from(langkah)).map((x) => (x.isi as { parts: { text: string }[] }).parts[0].text);
  expect(teks.find((t) => t.includes('A1128'))).toContain('Rp120.000');
});
```

Pemakaian `majukanJam` dari `@/sim/jam` di dalam uji diperbolehkan. Aturan batas modul hanya berlaku untuk berkas di `src/`.

- [x] **Step 3: Tulis uji yang gagal di `tests/app/api/papan.test.ts` dan `tests/bersama/format.test.ts`**

```ts
test('GET /api/papan tanpa sesi dijawab 401', async () => {
  kukiTiruan.kosongkan();
  const r = await GET();
  expect([r.status, (await r.json()).galat.kode]).toEqual([401, 'BELUM_MASUK']);
});
test('papan toko A hanya memuat kasus toko A', async () => {
  // siapkan: toko A dan toko B, keduanya sudah disinkronkan, cookie menunjuk toko A
  const badan = await (await GET()).json();
  expect(badan.kasus).toHaveLength(6);
  const milikB = (await daftarKasus(db, tokoB.id)).map((k) => k.id);
  for (const k of badan.kasus) expect(milikB).not.toContain(k.id);
});
test('POST /api/periksa mengembalikan ringkasan sinkronisasi', async () => {
  expect(await (await POST()).json()).toMatchObject({ kasus_baru: 0, kasus_berubah: 0 });
});
```

```ts
test('format', () => {
  expect(rupiah(120000)).toBe('Rp120.000');
  expect(rupiah(0)).toBe('Rp0');
  expect(namaJasaKirim('jnt')).toBe('J&T');
  expect(namaJasaKirim('kurir_antah')).toBe('kurir_antah');
  const t = new Date('2026-12-03T09:00:00+07:00');
  expect(sisaWaktu(new Date('2026-12-01T09:00:00+07:00'), t)).toBe('sisa 2 hari');
  expect(sisaWaktu(new Date('2026-12-02T02:00:00+07:00'), t)).toBe('sisa 31 jam');
  expect(sisaWaktu(new Date(t.getTime() + 1), t)).toBe('lewat');
});
```

Aturan `sisaWaktu`: 48 jam atau lebih ditulis dalam hari (dibulatkan ke bawah), kurang dari itu dalam jam.

- [x] **Step 4: Jalankan, pastikan gagal**

Run: `npx vitest run tests/layanan/sinkron.test.ts tests/app/api/papan.test.ts tests/bersama/format.test.ts`
Expected: FAIL karena modul belum ada.

- [x] **Step 5: Tulis berkas layanan, `prompt.ts`, dan `format.ts`** sesuai bagian Interfaces. Transisi status memakai `UPDATE ... WHERE status = ANY(<dari>)` dan mengembalikan apakah ada baris yang berubah. Definisi enam angka papan ada di `02-model-data.md` bagian 9.

- [x] **Step 6: Tambahkan sinkronisasi ke `POST /api/demo`**, sesudah `buatTokoDemo` dan bukan di dalamnya, supaya uji tetap bisa membuat toko yang belum disinkronkan. Bila sinkronisasi gagal, baris toko dan toko simulasinya dihapus lagi. Lalu tulis dua Route Handler.

- [x] **Step 7: Jalankan, pastikan lulus**

Run: `npm test`
Expected: PASS untuk seluruh berkas uji.

- [x] **Step 8: Tulis halaman.** `/` memuat penjelasan tiga kalimat, label bahwa pasarnya simulasi, dan tombol "Coba demo" yang memanggil `POST /api/demo` lalu berpindah ke `/dasbor`. `/dasbor` adalah Server Component yang memanggil `hitungPapan` dan menampilkan empat angka uang, jam simulasi, tabel kasus, tombol "Periksa sekarang", dan tautan "Buka panel PasarSim". Tanpa sesi, `/dasbor` mengalihkan ke `/`. Pasang komponen shadcn seperlunya: `npx shadcn@latest init`, lalu `npx shadcn@latest add button card badge table`.

Catatan pelaksanaan #17 (23 Desember 2026). Yang berbeda dari rencana:

- `buatLingkungan` membuat klien Gemini saat `l.model` pertama dipakai. Uji Route Handler jadi tidak perlu mengganti `@/layanan/lingkungan`, dan papan tetap terbuka saat `GEMINI_API_KEY` kosong. Uji yang menjalankan agen tetap memakai `lingkunganUji`.
- `modelUtama()` mencatat `gemini-4-hydrogen` di kolom `run.model` selama `GEMINI_MODEL_UTAMA` kosong. Nilai akhirnya diputuskan di #15.
- Diganti 24 Desember 2026, lihat `2026-12-24-recourse-9router.md`: variabelnya menjadi `LLM_URL`, `LLM_API_KEY`, dan `LLM_MODEL`, nilai selama kosong menjadi `belum-diisi`, dan langkah `pengantar` berisi `{ role: 'user', content }`, bukan `parts`.
- Tambahan fungsi: `hapusTokoDemo` (sesi), `galatUntukKlien` (pasar-klien), `statusRunTerakhir` (repo-run), `nilaiMasihDikejar` (kalkulator), serta `waktuWib` dan `tanggalPendek` (format).
- Tampilan mengikuti konsep "Fokus" (`01` bagian 9) yang dipilih Dion pada 23 Desember 2026, bukan "Hangat".
- Komponen `card` belum dipasang karena belum ada yang memakainya. Dasbor dipecah menjadi `papan-uang.tsx`, `perlu-keputusan.tsx`, `tabel-kasus.tsx`, `tenggat.tsx`, dan `status-kasus.tsx`, ditambah `dasbor/error.tsx` untuk keadaan galat (`05` bagian 9).
- "Periksa sekarang" menampilkan langkah pemeriksaan (`periksa-toko.tsx`, `alur-periksa.tsx`, `kabar-periksa.ts`) atas permintaan Dion. `sinkronkanToko` mendapat parameter opsional `kabari`, dan kontrak `03` bagian A.4 bertambah satu bentuk jawaban.
- Tiruan `fetch` di `tests/app/api/demo.test.ts` kini hanya meniru API admin, karena rute demo ikut membaca pesanan.
- Pesan commit di Step 10 memakai ruang `layanan`, karena `recourse` bukan ruang yang terdaftar di `05` bagian 14.

- [x] **Step 9: Cek dengan tangan di produksi**

Deploy, buka alamat produksi, tekan "Coba demo".
Expected: dasbor menampilkan Ditemukan Rp947.000, Diajukan Rp0, Kembali Rp0, Hangus Rp313.000, dan enam baris kasus.

- [x] **Step 10: Commit**

```bash
git add -A
git commit -m "feat(layanan): sinkronkan toko dan tampilkan dasbor minimal"
```

---

### Task 12: Webhook: tanda tangan, pengirim, dan penerima

**Files:**
- Create: `src/bersama/tanda-tangan.ts`, `src/sim/webhook-kirim.ts`, `src/app/api/webhook/pasarsim/route.ts`, `tests/bantuan/after.ts`
- Test: `tests/bersama/tanda-tangan.test.ts`, `tests/app/api/webhook.test.ts`

**Interfaces:**
- Consumes: `SkemaKejadianWebhook`, `KejadianWebhook` (Task 6), `sinkronkanToko`, `buatLingkungan` (Task 11)
- Produces:

```ts
// src/bersama/tanda-tangan.ts
export function tandaTangani(badan: string, rahasia: string): string;                        // 'sha256=' + 64 heks
export function verifikasiTandaTangan(badan: string, tandaTangan: string | null, rahasia: string): boolean;

// src/sim/webhook-kirim.ts
export function kirimWebhook(url: string, k: KejadianWebhook, rahasia: string): Promise<boolean>;
export function kirimSemua(url: string, daftar: KejadianWebhook[], rahasia: string): Promise<void>;   // berurutan

// tests/bantuan/after.ts
export function tiruAfter(): { selesai(): Promise<void> };     // membuat after() dari next/server langsung berjalan
```

- [x] **Step 1: Tulis uji yang gagal di `tests/bersama/tanda-tangan.test.ts`**

```ts
import { expect, test } from 'vitest';
import { tandaTangani, verifikasiTandaTangan } from '@/bersama/tanda-tangan';

test('hanya tanda tangan yang benar yang lolos', () => {
  const t = tandaTangani('{"a":1}', 'rahasia');
  expect(t).toMatch(/^sha256=[0-9a-f]{64}$/);
  expect(verifikasiTandaTangan('{"a":1}', t, 'rahasia')).toBe(true);
  expect(verifikasiTandaTangan('{"a":2}', t, 'rahasia')).toBe(false);     // badan diubah
  expect(verifikasiTandaTangan('{"a":1}', t, 'lain')).toBe(false);        // rahasia lain
  expect(verifikasiTandaTangan('{"a":1}', null, 'rahasia')).toBe(false);  // header tidak ada
});

test('tanda tangan yang panjangnya salah ditolak tanpa melempar', () => {
  expect(verifikasiTandaTangan('{"a":1}', 'sha256=abc', 'rahasia')).toBe(false);
  expect(verifikasiTandaTangan('{"a":1}', 'ngawur', 'rahasia')).toBe(false);
});
```

- [x] **Step 2: Tulis uji yang gagal di `tests/app/api/webhook.test.ts`**

```ts
const kirim = (badan: string, tandaTangan?: string) => POST(new Request('http://uji.local/api/webhook/pasarsim', {
  method: 'POST', body: badan,
  headers: tandaTangan ? { 'X-PasarSim-Tanda-Tangan': tandaTangan, 'Content-Type': 'application/json' } : {} }));
const kejadian = (simTokoId: string) => JSON.stringify({ id: crypto.randomUUID(), jenis: 'pesanan.hilang',
  sim_toko_id: simTokoId, waktu_sim: '2026-12-01T09:00:00+07:00', data: { nomor_pesanan: 'A1148' } });

test('tanpa tanda tangan dijawab 401 dan tidak ada sinkronisasi', async () => {
  const r = await kirim(kejadian(simTokoId));
  expect([r.status, (await r.json()).galat.kode]).toEqual([401, 'TANDA_TANGAN_SALAH']);
  expect(await daftarKasus(db, toko.id)).toHaveLength(0);
});
test('badan yang diubah setelah ditandatangani dijawab 401', async () => {
  const asli = kejadian(simTokoId);
  const r = await kirim(asli.replace('A1148', 'A1149'), tandaTangani(asli, 'rahasia-uji'));
  expect(r.status).toBe(401);
});
test('kejadian yang sah dijawab 200 dan menyinkronkan toko pemiliknya', async () => {
  const badan = kejadian(simTokoId);
  const r = await kirim(badan, tandaTangani(badan, 'rahasia-uji'));
  await after.selesai();
  expect(await r.json()).toEqual({ diterima: true });
  expect(await daftarKasus(db, toko.id)).toHaveLength(6);
});
test('kejadian yang sama dua kali tidak membuat kasus ganda', async () => {
  const badan = kejadian(simTokoId);
  await kirim(badan, tandaTangani(badan, 'rahasia-uji'));
  await kirim(badan, tandaTangani(badan, 'rahasia-uji'));
  await after.selesai();
  expect(await daftarKasus(db, toko.id)).toHaveLength(6);
});
test('badan sah tetapi bukan bentuk kejadian dijawab 422', async () => {
  const r = await kirim('{"halo":1}', tandaTangani('{"halo":1}', 'rahasia-uji'));
  expect([r.status, (await r.json()).galat.kode]).toEqual([422, 'BADAN_TIDAK_SAH']);
});
test('toko simulasi yang tidak dikenal tetap dijawab 200', async () => {
  const badan = kejadian(crypto.randomUUID());
  expect((await kirim(badan, tandaTangani(badan, 'rahasia-uji'))).status).toBe(200);
});
test('kirimWebhook menandatangani badan yang dikirimnya', async () => {
  const tangkap = vi.fn(async () => new Response('{}'));
  vi.stubGlobal('fetch', tangkap);
  await kirimWebhook('http://uji.local/hook', JSON.parse(kejadian(simTokoId)), 'rahasia-uji');
  const [, opsi] = tangkap.mock.calls[0] as unknown as [string, { body: string; headers: Record<string, string> }];
  expect(verifikasiTandaTangan(opsi.body, opsi.headers['X-PasarSim-Tanda-Tangan'], 'rahasia-uji')).toBe(true);
});
```

Siapkan di awal berkas: `process.env.WEBHOOK_SECRET = 'rahasia-uji'`, toko demo yang **belum** disinkronkan (buat baris toko tanpa memanggil `sinkronkanToko`), dan `const after = tiruAfter()`.

- [x] **Step 3: Jalankan, pastikan gagal**

Run: `npx vitest run tests/bersama/tanda-tangan.test.ts tests/app/api/webhook.test.ts`
Expected: FAIL karena modul belum ada.

- [x] **Step 4: Tulis `src/bersama/tanda-tangan.ts`** dengan `createHmac` dan `timingSafeEqual` dari `node:crypto`. Panjang dibandingkan lebih dulu, karena `timingSafeEqual` melempar bila panjang berbeda.

- [x] **Step 5: Tulis `src/sim/webhook-kirim.ts` dan Route Handler penerima** mengikuti lima langkah di `03-kontrak-api.md` bagian D. Route memasang `export const maxDuration = 300`. Di fase ini isi `after()` hanya `sinkronkanToko`. Pemompaan run ditambahkan di Task 15.

- [x] **Step 6: Jalankan, pastikan lulus**

Run: `npx vitest run tests/bersama tests/app/api`
Expected: PASS.

Catatan pelaksanaan #18 (23 Desember 2026). Yang berbeda dari rencana:

- `tests/bantuan/after.ts` mengekspor objek `afterTiruan` (`jadwalkan`, `selesai`), bukan fungsi `tiruAfter()`. `vi.mock` di dalam fungsi bantuan tidak diangkat ke berkas uji, jadi berkas uji memasangnya sendiri: `vi.mock('next/server', () => ({ after: (kerja) => afterTiruan.jadwalkan(kerja) }))`. Polanya sama dengan `kukiTiruan`.
- `tandaTangani` menolak rahasia kosong dengan melempar galat, karena `createHmac` menerima kunci kosong. `verifikasiTandaTangan` memakainya juga, jadi penerima menjawab 500 `GALAT_SERVER` dan `kirimWebhook` mengembalikan `false`.
- Penerima membaca teks mentah dari `req.clone()`, lalu memakai `bacaBadan` yang sudah ada untuk validasi.
- Galat di dalam `after()` dicatat hanya dengan jenis kejadian, id kejadian, dan kode `GalatPasar`. Isi galat lain tidak dicatat, karena pesan Drizzle memuat parameter kueri.
- Tambahan fungsi: `rahasiaWebhook` (lingkungan) dan `tokoDariSim` (sesi), yang juga dipakai `periksaPemasangan`.
- Uji "tidak ada sinkronisasi" menunggu `afterTiruan.selesai()` dulu, supaya sinkronisasi yang keliru tetap ketahuan. Tambahan uji: rahasia kosong, dua jalur galat di `after()`, batas 10 detik, kegagalan kirim, dan urutan `kirimSemua`.
- `KASUS_PASARSIM` di `skrip/ci/asap.ts` mendapat satu kasus webhook, jadi skripnya juga butuh `WEBHOOK_SECRET`.
- Pesan commit di Step 7 memakai ruang `api`, karena `webhook` bukan ruang yang terdaftar di `05` bagian 14.

- [x] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(api): terima dan kirim webhook PasarSim bertanda tangan"
```

---

### Task 13: Panel PasarSim

**Files:**
- Create: `src/sim/kejadian.ts`
- Create: `src/app/sim/panel/kejadian/route.ts`, `src/app/sim/panel/klaim/[id]/keputusan/route.ts`, `src/app/sim/panel/jam/maju/route.ts`
- Create: `src/app/(pasarsim)/layout.tsx`, `src/app/(pasarsim)/pasarsim/page.tsx`, `src/app/(pasarsim)/pasarsim/masuk/route.ts`, `src/komponen/pasarsim/tombol-panel.tsx`
- Modify: `src/sim/otentikasi.ts`
- Test: `tests/app/sim/panel.test.ts`

**Interfaces:**
- Consumes: `terapkanPutusan`, `majukanJam` (Task 7), `kirimWebhook`, `kirimSemua` (Task 12), repo (Task 6)
- Produces:

```ts
// src/sim/kejadian.ts
export function hilangkanPaket(db: Db, simTokoId: string, nomorPesanan: string): Promise<KejadianWebhook>;  // GalatApi(409, 'KEJADIAN_TIDAK_BERLAKU')
// src/sim/otentikasi.ts
export const KUKI_PANEL = 'pasarsim_panel';
export function tokoDariPanel(db: Db): Promise<{ id: string; url_webhook: string }>;                       // GalatApi(401, 'PANEL_BELUM_MASUK')
```

Kejadian `ajukan_retur` ditambahkan di fase 3.

- [x] **Step 1: Tulis uji yang gagal di `tests/app/sim/panel.test.ts`**

```ts
test('tanpa cookie panel dijawab 401', async () => {
  kukiTiruan.kosongkan();
  const r = await kejadian({ jenis: 'hilangkan_paket', nomor_pesanan: 'A1148' });
  expect([r.status, (await r.json()).galat.kode]).toEqual([401, 'PANEL_BELUM_MASUK']);
});
test('tautan masuk memasang cookie panel dan mengalihkan', async () => {
  const r = await masuk(new Request(urlPanel));
  expect([r.status, r.headers.get('location')]).toEqual([307, 'http://uji.local/pasarsim']);
  expect(kukiTiruan.terakhir).toMatchObject({ nama: 'pasarsim_panel', opsi: { httpOnly: true } });
});
test('hilangkan paket mengubah status, menambah pelacakan, dan mengirim webhook bertanda tangan', async () => {
  const r = await kejadian({ jenis: 'hilangkan_paket', nomor_pesanan: 'A1148' });
  expect(r.status).toBe(200);
  expect((await ambilPesanan(db, simTokoId, 'A1148'))!.status).toBe('hilang');
  expect((await daftarPelacakan(db, simTokoId, 'A1148'))!.at(-1)!.kode).toBe('hilang');
  const [url, opsi] = tangkapWebhook.mock.calls[0];
  expect(url).toBe('http://uji.local/api/webhook/pasarsim');
  expect(JSON.parse(opsi.body)).toMatchObject({ jenis: 'pesanan.hilang', data: { nomor_pesanan: 'A1148' } });
  expect(verifikasiTandaTangan(opsi.body, opsi.headers['X-PasarSim-Tanda-Tangan'], 'rahasia-uji')).toBe(true);
});
test('hilangkan paket yang sudah terkirim dijawab 409', async () => {
  const r = await kejadian({ jenis: 'hilangkan_paket', nomor_pesanan: 'A1001' });
  expect([r.status, (await r.json()).galat.kode]).toEqual([409, 'KEJADIAN_TIDAK_BERLAKU']);
});
test('putusan "sebagian" tanpa nilai dijawab 422', async () => {
  const r = await putuskan(idKlaim, { hasil: 'sebagian' });
  expect([r.status, (await r.json()).galat.kode]).toEqual([422, 'BADAN_TIDAK_SAH']);
});
test('putusan untuk klaim yang sudah diputuskan dijawab 409', async () => {
  await putuskan(idKlaim, { hasil: 'setujui' });
  const r = await putuskan(idKlaim, { hasil: 'tolak', alasan: 'Sudah diputuskan.' });
  expect([r.status, (await r.json()).galat.kode]).toEqual([409, 'TIDAK_ADA_YANG_DIPUTUSKAN']);
});
test('maju jam mengirim jam.maju sebagai kejadian terakhir', async () => {
  await majuJam();
  expect(JSON.parse(tangkapWebhook.mock.calls.at(-1)![1].body).jenis).toBe('jam.maju');
});
test('webhook yang gagal terkirim tidak menggagalkan tombol', async () => {
  tangkapWebhook.mockRejectedValueOnce(new TypeError('fetch failed'));
  expect((await kejadian({ jenis: 'hilangkan_paket', nomor_pesanan: 'A1149' })).status).toBe(200);
});
```

`tangkapWebhook` adalah `vi.fn(async () => new Response('{}'))` yang dipasang sebagai `fetch`.

- [x] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run tests/app/sim/panel.test.ts`
Expected: FAIL karena modul belum ada.

- [x] **Step 3: Tulis `src/sim/kejadian.ts`, `tokoDariPanel`, tiga Route Handler panel, dan handler masuk** sesuai `03-kontrak-api.md` bagian C.1 dan C.2. Tiap Route Handler panel mengubah data dulu, lalu mengirim webhook, dan tetap menjawab sukses walau pengiriman gagal.

- [x] **Step 4: Jalankan, pastikan lulus**

Run: `npx vitest run tests/app/sim tests/batas-modul.test.ts`
Expected: PASS.

- [x] **Step 5: Tulis halaman panel.** `layout.tsx` memasang pita tetap "SIMULASI, bukan marketplace sungguhan" dan skema warna ungu keabu-abuan. `page.tsx` adalah Server Component yang menampilkan jam simulasi dengan tombol "Maju 1 hari", daftar pesanan berstatus `dikirim` dengan tombol "Hilangkan paket", dan daftar klaim yang menunggu dengan tiga tombol putusan. `tombol-panel.tsx` adalah Client Component yang memanggil API panel lalu `router.refresh()`.

Tampilannya mengikuti konsep "Peta jalur" (`01-keputusan-teknis.md` bagian 9.4). Stasiun sebuah paket ditentukan dari kode pelacakan terakhirnya: `transit` di "Di jalan", `tiba_di_gudang` di "Bekasi", `terkirim` di "Sampai", `hilang` di "Hilang", dan `dijemput` atau belum ada baris di "Gudang". Paket yang sudah sampai hanya ditampilkan jumlahnya. Alasan tolak dipilih dari tiga tombol: "Foto buram", "Bukti kurang", dan "Sudah sampai". Nilai bayar sebagian digeser dengan kelipatan Rp5.000, di atas nol dan di bawah nilai yang diminta. Untuk banding yang menunggu, "Bayar sebagian" disembunyikan karena API menjawabnya 422. Kartu "Retur" di stasiun Sampai tidak dipasang di task ini, karena kejadian `ajukan_retur` baru ada di fase 3.

Catatan pelaksanaan #19 (23 Desember 2026). Yang berbeda dari rencana:

- Berkas tambahan: `src/komponen/pasarsim/peta-jalur.tsx` (jalur, pilihan, dan kabar), `gambar-produk.tsx` (SVG tiap produk di `KATALOG`), dan `error.tsx` (keadaan galat menurut `05` bagian 9). Pemanggilan API dan `router.refresh()` ada di `peta-jalur.tsx`, sedangkan `tombol-panel.tsx` berisi tombol "Hilangkan paket" dan putusan klaim.
- `tokoDariToken` di `otentikasi.ts` dipakai bersama oleh tautan masuk dan `tokoDariPanel`. Galat basis datanya diganti pesan tanpa token, karena pesan Drizzle memuat parameter kueri. Token yang tidak dikenal dialihkan tanpa cookie, dan kalimatnya sudah ada di `03` bagian C.1.
- Isi halaman dibaca `isiPanel` di `repo-sim.ts`. Pelacakan terakhir tiap paket diambil dengan satu `DISTINCT ON`. Klaim yang dibatalkan tidak ditampilkan.
- `kirim` di `src/komponen/recourse/kirim.ts` sekarang menerima `{ accept, badan }`, supaya panel tidak menulis pengirim kedua.
- Paket `dikirim` yang estimasi tibanya sudah lewat diberi label "Terlambat". Pilihan awal adalah paket yang belum terlambat, supaya "Hilangkan paket" langsung memunculkan kasus baru. Sisa hari dihitung menurut tanggal WIB, jadi A1146 pada T0 tertulis "Hari ini", bukan "Besok" seperti di artboard.
- Paket yang sudah punya klaim hanya tampil di "Klaim" atau "Diputuskan". Pada T0 data benih berisi 7 paket di Bekasi dan 4 di Hilang, lebih banyak daripada artboard, jadi halamannya lebih tinggi dan kisi kartunya menyesuaikan lebar layar. Karena itu jalur Hilang sering di luar layar: baris judul beserta kabarnya menempel di atas (kecuali layar setinggi di bawah 600 px), dan sesudah "Hilangkan paket" halaman bergulir ke paket yang baru hilang.
- Uji memakai toko dari `tests/bantuan`, jadi alamat webhooknya `http://uji.local/hook`. Tambahan uji: token salah, klaim milik toko lain, `ajukan_retur` dijawab 422, rahasia webhook kosong, `isiPanel`, dan pemetaan stasiun.

- [x] **Step 6: Cek dengan tangan di produksi**

Deploy. Dari dasbor buka "Buka panel PasarSim", tekan "Hilangkan paket" pada `A1149`, kembali ke dasbor, muat ulang.
Expected: ada kasus ketujuh untuk `A1149` bernilai Rp96.000, dan angka Ditemukan menjadi Rp1.043.000. Kasus itu muncul tanpa menekan "Periksa sekarang", yang membuktikan webhook bekerja di produksi. Bila tidak muncul, baca log fungsi di Vercel: penyebab paling mungkin adalah `APP_URL` yang salah.

- [x] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(sim): panel kejadian PasarSim dengan webhook"
```

---

### Task 14: Riwayat dan pemanggilan tertunda [inti]

> Diganti 24 Desember 2026, lihat `2026-12-24-recourse-9router.md`. `bangunRiwayat` sekarang mengembalikan `Pesan[]` berformat OpenAI tanpa opsi `gantiTandaTangan`, dan `PanggilanAlat.id` selalu berisi. Isi di bawah ini riwayat.

**Files:**
- Create: `src/inti/riwayat.ts`, `tests/inti/riwayat.test.ts`

**Interfaces:**
- Consumes: `BarisLangkah` (Task 2), tipe `Content` dari `@google/genai` (impor tipe saja)
- Produces:

```ts
// src/inti/riwayat.ts
export type LangkahRingkas = Pick<BarisLangkah,
  'nomor' | 'jenis' | 'giliran' | 'isi' | 'indeks_panggilan' | 'id_panggilan' | 'nama_alat' | 'hasil' | 'status_hasil' | 'meta'>;
export type PanggilanAlat = { giliran: number; indeks: number; id: string | null; nama: string; argumen: unknown };
export function panggilanTertunda(langkah: LangkahRingkas[]): PanggilanAlat[];
export function bangunRiwayat(langkah: LangkahRingkas[], opsi?: { gantiTandaTangan?: boolean }): Content[];
export function pertanyaanTerbuka(langkah: LangkahRingkas[]): string | null;
export function alatDitolakPemilik(langkah: LangkahRingkas[]): string[];
```

- [x] **Step 1: Tulis uji yang gagal di `tests/inti/riwayat.test.ts`**

```ts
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
  expect((model1.isi as { parts: { thoughtSignature: string }[] }).parts[0].thoughtSignature).toBe('ttd-1');
});

test('pertanyaan pemilik terbuka sampai dijawab dengan jawab_pemilik', () => {
  const tanya = jawab(3, 1, 0, 'a', 'ajukan_klaim', { status: 'pertanyaan_pemilik', pertanyaan: 'Kenapa segini?' }, 'pertanyaan_pemilik');
  expect(pertanyaanTerbuka([pengantar, tanya])).toBe('Kenapa segini?');
  expect(pertanyaanTerbuka([pengantar, tanya, jawab(5, 2, 0, 'c', 'jawab_pemilik', { ok: true })])).toBeNull();
});

test('alat yang pernah ditolak pemilik tercatat', () => {
  const tolak = jawab(3, 1, 0, 'a', 'ajukan_klaim', { status: 'ditolak_pemilik' }, 'ditolak_pemilik');
  expect(alatDitolakPemilik([pengantar, tolak])).toEqual(['ajukan_klaim']);
  expect(alatDitolakPemilik([pengantar])).toEqual([]);
});

test('pemanggilan tanpa id: tertunda dengan id null, dan jawabannya tanpa id', () => {
  const tanpaId: LangkahRingkas = { ...dasar, nomor: 2, jenis: 'model', giliran: 1, isi: { role: 'model', parts: [
    { functionCall: { name: 'lacak_resi', args: {} } }] } };
  expect(panggilanTertunda([pengantar, tanpaId])[0].id).toBeNull();
  const hasil: LangkahRingkas = { ...jawab(3, 1, 0, 'x', 'lacak_resi', { y: 2 }), id_panggilan: null };
  expect(bangunRiwayat([pengantar, tanpaId, hasil])[2]).toEqual(
    { role: 'user', parts: [{ functionResponse: { name: 'lacak_resi', response: { y: 2 } } }] });
});
```

- [x] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run tests/inti/riwayat.test.ts`
Expected: FAIL karena modul belum ada.

Catatan 18 Desember 2026: parameter `hasil` di fungsi `jawab` bertipe `Record<string, unknown>`, bukan `unknown`, karena kolom `langkah.hasil` di skema Task 2 bertipe objek dan `tsc` menolak `unknown`. Uji terakhir (pemanggilan tanpa `id`) ditambahkan untuk jalur `id: null` di `PanggilanAlat`.

- [x] **Step 3: Tulis `src/inti/riwayat.ts`.** Aturannya ada di `04-spesifikasi-agen.md` bagian 2. `bangunRiwayat` tidak boleh mengubah objek di kolom `isi`: saat `gantiTandaTangan` aktif, salin dulu dengan `structuredClone`.

- [x] **Step 4: Jalankan, pastikan lulus**

Run: `npx vitest run tests/inti tests/batas-modul.test.ts`
Expected: PASS.

- [x] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(inti): riwayat percakapan dan pemanggilan tertunda"
```

---

### Task 15: Loop agen dasar [inti]

**Files:**
- Create: `src/inti/tipe.ts`, `src/inti/alat-tersedia.ts`, `src/agen/katalog-alat.ts`, `src/agen/pelaksana.ts`, `src/agen/majukan-run.ts`, `src/agen/alat/rencana.ts`, `src/agen/alat/baca-pasar.ts`, `src/app/api/maju/route.ts`
- Modify: `src/agen/prompt.ts`, `src/layanan/repo-run.ts`, `src/app/api/webhook/pasarsim/route.ts`, `src/app/(recourse)/dasbor/page.tsx`
- Test: `tests/inti/alat-tersedia.test.ts`, `tests/agen/majukan-run.test.ts`

**Interfaces:**
- Consumes: `panggilanTertunda`, `bangunRiwayat`, `pertanyaanTerbuka` (Task 14), `KlienModel`, `GalatModel` (Task 10), `DeklarasiAlat` dari `@/bersama/pesan-model` (rencana 9router Task 1), `Lingkungan`, `tulisLangkah`, `akhiriRun` (Task 11), `tokoDemoUji`, `modelTiruan` (Task 11)
- Produces:

```ts
// src/inti/tipe.ts
export const NAMA_ALAT: readonly [...];                 // 21 nama, urut seperti 04-spesifikasi-agen.md bagian 6
export type NamaAlat = (typeof NAMA_ALAT)[number];
export const ALAT_BERPAGAR = ['ajukan_klaim', 'terima_kompensasi_sebagian', 'tutup_kasus_tanpa_hasil', 'ajukan_banding', 'tanggapi_retur'] as const;
export type AksiBerpagar = (typeof ALAT_BERPAGAR)[number];

// src/inti/alat-tersedia.ts
export function alatTersedia(jenis: JenisKasus, status: StatusKasus, opsi: { rencanaAda: boolean; pertanyaanTerbuka: boolean }): NamaAlat[];

// src/agen/katalog-alat.ts
export type KonteksRun = { run: BarisRun; kasus: BarisKasus; toko: BarisToko; waktuSim: Date };
export type HasilPelaksanaan =
  | { jenis: 'dijawab'; status_hasil: StatusHasil; hasil: unknown }
  | { jenis: 'jeda'; status_run: 'menunggu_manusia' | 'menunggu_pihak_luar' }
  | { jenis: 'kasus_selesai'; status_hasil: StatusHasil; hasil: unknown; alasan_akhir: string };
export type DefinisiAlat = { deskripsi: string; skema: z.ZodType;
                             jalankan(l: Lingkungan, k: KonteksRun, argumen: never, p: PanggilanAlat): Promise<HasilPelaksanaan> };
export const KATALOG: Partial<Record<NamaAlat, DefinisiAlat>>;
export function deklarasiAlat(nama: NamaAlat[]): DeklarasiAlat[];
export const galatAlat: (kode: string, pesan: string) => HasilPelaksanaan;     // { jenis: 'dijawab', status_hasil: 'galat', hasil: { galat: { kode, pesan } } }

// src/agen/pelaksana.ts
export function laksanakan(l: Lingkungan, k: KonteksRun, p: PanggilanAlat): Promise<HasilPelaksanaan>;

// src/agen/majukan-run.ts
export function majukanRun(l: Lingkungan, runId: string, opsi: { anggaranMs: number }):
  Promise<{ status: StatusRun; jumlah_giliran: number; terhenti?: 'TERKUNCI' | 'ANGGARAN_HABIS' | 'WAKTU_HABIS' }>;
export function pompaToko(l: Lingkungan, tokoId: string, opsi: { anggaranMs: number }): Promise<void>;

// src/agen/prompt.ts
export const PROMPT_SISTEM: string;                     // draf di 04-spesifikasi-agen.md bagian 9.1

// src/layanan/repo-run.ts (tambahan)
export function ambilKunci(db: Db, runId: string, token: string, detik: number): Promise<boolean>;
export function lepasKunci(db: Db, runId: string, token: string): Promise<void>;
export function daftarRunBerjalan(db: Db, tokoId: string): Promise<BarisRun[]>;      // urut tenggat kasus terdekat
```

Alat yang masuk `KATALOG` di fase ini: `buat_rencana`, `perbarui_rencana`, `ambil_detail_pesanan`, `ambil_pencairan`, `lacak_resi`. `majukanRun` mengirim ke model irisan antara `alatTersedia(...)` dan kunci `KATALOG`, sehingga tabel `alatTersedia` bisa ditulis lengkap sekarang dan alat lain menyusul di fase berikutnya tanpa mengubahnya.

Di fase ini galat model hanya dihitung: tiga galat beruntun menghentikan run. Pindah ke model cadangan dan pagar anggaran ditambahkan di fase 2 dan fase 4.

- [ ] **Step 1: Tulis uji yang gagal di `tests/inti/alat-tersedia.test.ts`**

```ts
import { expect, test } from 'vitest';
import { alatTersedia } from '@/inti/alat-tersedia';

const biasa = { rencanaAda: true, pertanyaanTerbuka: false };
const DASAR = ['perbarui_rencana', 'ambil_detail_pesanan', 'ambil_pencairan', 'lacak_resi', 'ambil_aturan_klaim', 'hitung_tenggat'];

test('tanpa rencana hanya buat_rencana', () => {
  expect(alatTersedia('paket_hilang', 'terbuka', { rencanaAda: false, pertanyaanTerbuka: false })).toEqual(['buat_rencana']);
});
test('pertanyaan pemilik yang terbuka hanya mengizinkan jawab_pemilik', () => {
  expect(alatTersedia('paket_hilang', 'terbuka', { rencanaAda: true, pertanyaanTerbuka: true })).toEqual(['jawab_pemilik']);
});
test('paket hilang terbuka', () => {
  expect(alatTersedia('paket_hilang', 'terbuka', biasa)).toEqual([...DASAR, 'hitung_nilai_klaim', 'cari_bukti',
    'periksa_foto', 'minta_bukti', 'susun_klaim', 'ajukan_klaim', 'tutup_kasus_tanpa_hasil']);
});
test('tiap tahap hanya membuka aksi berpagar yang sah', () => {
  expect(alatTersedia('paket_hilang', 'ditawar_sebagian', biasa)).toEqual(
    [...DASAR, 'hitung_nilai_klaim', 'cek_status_klaim', 'terima_kompensasi_sebagian', 'tutup_kasus_tanpa_hasil']);
  expect(alatTersedia('paket_hilang', 'ditolak', biasa)).toEqual(
    [...DASAR, 'cek_status_klaim', 'cari_bukti', 'periksa_foto', 'minta_bukti', 'ajukan_banding', 'tutup_kasus_tanpa_hasil']);
  expect(alatTersedia('paket_hilang', 'disetujui', biasa)).toEqual([...DASAR, 'cek_status_klaim', 'selesaikan_kasus']);
});
test('retur tidak pernah mendapat alat klaim', () => {
  expect(alatTersedia('retur', 'terbuka', biasa)).toEqual([...DASAR, 'ambil_retur', 'cari_bukti', 'periksa_foto', 'tanggapi_retur']);
});
test.each(['diajukan', 'banding', 'dana_masuk', 'ditutup', 'diabaikan', 'hangus'] as const)('status %s: kosong', (status) => {
  expect(alatTersedia('paket_hilang', status, biasa)).toEqual([]);
});
```

- [ ] **Step 2: Tulis uji yang gagal di `tests/agen/majukan-run.test.ts`**

Tiap uji memakai `tokoDemoUji(naskah)`, memanggil `sinkronkanToko`, lalu mengambil run milik kasus `A1128`.

```ts
const RENCANA = [{ nama: 'buat_rencana', argumen: { langkah: ['Cek pesanan', 'Lacak resi'] } }];
const BACA = [{ nama: 'ambil_detail_pesanan', argumen: { nomor_pesanan: 'A1128' } },
              { nama: 'lacak_resi', argumen: { nomor_pesanan: 'A1128' } }];

test('giliran pertama hanya mengizinkan buat_rencana dan menyimpan rencana', async () => {
  const h = await majukanRun(l, runId, { anggaranMs: 0 });
  expect(model.permintaan[0].alatDiizinkan).toEqual(['buat_rencana']);
  expect(h).toMatchObject({ status: 'berjalan', jumlah_giliran: 1 });
  expect((await runIni()).rencana).toEqual([{ teks: 'Cek pesanan', selesai: false }, { teks: 'Lacak resi', selesai: false }]);
  expect((await langkahRun()).map((x) => x.jenis)).toEqual(['pengantar', 'model', 'hasil_alat']);
});

test('dua alat baca dalam satu giliran dijawab keduanya, dan teks pihak luar dipisah', async () => {
  await majukanRun(l, runId, { anggaranMs: 0 });
  await majukanRun(l, runId, { anggaranMs: 0 });
  const hasil = (await langkahRun()).filter((x) => x.jenis === 'hasil_alat' && x.giliran === 2);
  expect(hasil.map((x) => [x.indeks_panggilan, x.nama_alat, x.status_hasil])).toEqual(
    [[0, 'ambil_detail_pesanan', 'ok'], [1, 'lacak_resi', 'ok']]);
  expect(hasil[0].hasil).toMatchObject({ nomor: 'A1128', harga_barang: 185000, ongkir: 12000 });
  expect((hasil[1].hasil as { data: object[] }).data[0]).toHaveProperty('teks_pihak_luar');
});

test('giliran ketiga menerima riwayat dengan satu pesan tool per pemanggilan', async () => {
  for (let i = 0; i < 3; i++) await majukanRun(l, runId, { anggaranMs: 0 });
  expect(model.permintaan[2].riwayat.map((c) => c.role)).toEqual(['user', 'assistant', 'tool', 'assistant', 'tool', 'tool']);
});

test('argumen rusak dan alat tak dikenal dijawab galat tanpa menghentikan run', async () => {
  // naskah: RENCANA, lalu [{ nama: 'lacak_resi', argumen: { nomor: 5 } }, { nama: 'hapus_semua', argumen: {} }]
  await majukanRun(l, runId, { anggaranMs: 0 });
  const h = await majukanRun(l, runId, { anggaranMs: 0 });
  const hasil = (await langkahRun()).filter((x) => x.giliran === 2 && x.jenis === 'hasil_alat');
  expect(hasil.map((x) => [x.status_hasil, (x.hasil as { galat: { kode: string } }).galat.kode])).toEqual(
    [['galat', 'ARGUMEN_TIDAK_SAH'], ['galat', 'ALAT_TIDAK_TERSEDIA']]);
  expect(h.status).toBe('berjalan');
});

test('nomor pesanan di luar kasus ditolak', async () => {
  // naskah: RENCANA, lalu [{ nama: 'ambil_detail_pesanan', argumen: { nomor_pesanan: 'A1001' } }]
  await majukanRun(l, runId, { anggaranMs: 0 });
  await majukanRun(l, runId, { anggaranMs: 0 });
  expect(((await langkahRun()).at(-1)!.hasil as { galat: { kode: string } }).galat.kode).toBe('BUKAN_PESANAN_KASUS');
});

test('dua pemajuan bersamaan: model hanya dipanggil satu kali', async () => {
  const [a, b] = await Promise.all([majukanRun(l, runId, { anggaranMs: 0 }), majukanRun(l, runId, { anggaranMs: 0 })]);
  expect(model.permintaan).toHaveLength(1);
  expect([a.terhenti, b.terhenti].filter((x) => x === 'TERKUNCI')).toHaveLength(1);
});

test('tiga galat model beruntun menghentikan run tanpa langkah setengah jadi', async () => {
  // naskah: tiga kali Object.assign(new GalatModel('x'), { status: 503, bisaDicobaLagi: true })
  for (let i = 0; i < 3; i++) await majukanRun(l, runId, { anggaranMs: 0 });
  expect(await runIni()).toMatchObject({ status: 'gagal', alasan_akhir: 'GALAT_MODEL', jumlah_giliran: 0 });
  expect((await langkahRun()).filter((x) => x.jenis === 'model')).toHaveLength(0);
});

test('galat model yang tidak bisa dicoba lagi langsung menghentikan run', async () => {
  // naskah: satu GalatModel berstatus 400
  await majukanRun(l, runId, { anggaranMs: 0 });
  expect(await runIni()).toMatchObject({ status: 'gagal', alasan_akhir: 'GALAT_MODEL' });
});

test('giliran ke-26 tidak pernah terjadi', async () => {
  await l.db.update(run).set({ jumlah_giliran: 25, rencana: [] }).where(eq(run.id, runId));
  await majukanRun(l, runId, { anggaranMs: 0 });
  expect(await runIni()).toMatchObject({ status: 'gagal', alasan_akhir: 'BATAS_LANGKAH' });
  expect(model.permintaan).toHaveLength(0);
});

test('giliran yang terputus dilanjutkan tanpa memanggil model lagi', async () => {
  // siapkan: tulis sendiri satu langkah model giliran 1 berisi pemanggilan buat_rencana, tanpa hasil_alat
  await majukanRun(l, runId, { anggaranMs: 0 });
  expect(model.permintaan).toHaveLength(0);
  expect((await langkahRun()).at(-1)!).toMatchObject({ jenis: 'hasil_alat', nama_alat: 'buat_rencana', status_hasil: 'ok' });
});

test('kunci dilepas setelah selesai, sehingga pemajuan berikutnya tidak terkunci', async () => {
  await majukanRun(l, runId, { anggaranMs: 0 });
  expect((await majukanRun(l, runId, { anggaranMs: 0 })).terhenti).not.toBe('TERKUNCI');
});
```

- [ ] **Step 3: Jalankan, pastikan gagal**

Run: `npx vitest run tests/inti/alat-tersedia.test.ts tests/agen/majukan-run.test.ts`
Expected: FAIL karena modul belum ada.

- [ ] **Step 4: Tulis `src/inti/tipe.ts` dan `src/inti/alat-tersedia.ts`** dari tabel di `04-spesifikasi-agen.md` bagian 6.

- [ ] **Step 5: Tulis `katalog-alat.ts` dan lima alat.** Skema argumen tiap alat ada di tabel katalog dokumen yang sama. `lacak_resi` menaruh `keterangan` tiap baris pelacakan di dalam `teks_pihak_luar`. Alat yang menerima `nomor_pesanan` menolak nomor di luar `kasus.nomor_pesanan`. Galat `GalatPasar` dari klien dijawab ke model sebagai `PASAR_TIDAK_MENJAWAB`, tidak dilempar.

- [ ] **Step 6: Tulis `pelaksana.ts`, tambahan `repo-run.ts`, dan `majukan-run.ts`** mengikuti algoritma di `04-spesifikasi-agen.md` bagian 5 langkah demi langkah. Kunci selalu dilepas di blok `finally`. Semua tulisan untuk satu pemanggilan berada dalam satu transaksi.

- [ ] **Step 7: Jalankan, pastikan lulus**

Run: `npm test`
Expected: PASS untuk seluruh berkas uji.

- [ ] **Step 8: Sambungkan ke aplikasi.** Tulis `src/app/api/maju/route.ts` sesuai `03-kontrak-api.md` bagian A.4 dengan `maxDuration = 120` dan `anggaranMs: 20_000`. Tambahkan `pompaToko(l, toko.id, { anggaranMs: 200_000 })` setelah sinkronisasi di `after()` penerima webhook. Di dasbor, tambahkan tombol sementara "Majukan agen" yang memanggil `POST /api/maju`, dan tampilkan rencana serta jumlah giliran tiap run.

- [ ] **Step 9: Cek dengan tangan memakai model sungguhan**

Deploy, tekan "Coba demo", lalu tekan "Majukan agen" beberapa kali.
Expected: tiap run menampilkan rencana berisi beberapa langkah berbahasa Indonesia, dan jumlah gilirannya naik. Catat di `docs/recourse/hasil-uji-model.md`: lama satu giliran di produksi dan apakah model pernah memanggil alat di luar daftar.

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat(agen): loop agen dasar dengan kunci sewa dan batas giliran"
```

---

## Selesai fase 1 bila

- [ ] `npm test`, `npm run typecheck`, dan `npm run lint` bersih.
- [ ] Di produksi: "Coba demo" menampilkan Rp947.000 ditemukan dan Rp313.000 hangus.
- [ ] Di produksi: "Hilangkan paket" di panel memunculkan kasus baru di dasbor lewat webhook.
- [ ] Di produksi: loop agen menulis rencana dan memanggil alat baca dengan model sungguhan.
- [ ] `docs/recourse/hasil-uji-model.md` berisi model terpilih dan perkiraan biaya per kasus.

## Pekerjaan nonkode minggu ini

Bukan bagian dari tugas kode, tetapi tenggatnya ada di minggu yang sama:

- [ ] Kirim pertanyaan soal batas pemakaian AI ke panitia (draf di `docs/lomba/catatan-pemakaian-ai.md`).
- [x] Wawancara 3 sampai 5 seller dan minta mereka menunjukkan halaman aturan klaim di Seller Centre (`docs/lomba/panduan-wawancara-seller.md`). Perbarui `dicek_pada` di tabel aturan paling lambat 15 Desember. Wawancara tidak terlaksana (#5): angka diambil dari halaman resmi publik, `dicek_pada` diisi 14 Desember, dan keterbatasannya di `docs/lomba/sintesis-wawancara.md`.
- [x] Putuskan jenis kasus ketiga paling lambat 16 Desember. Diputuskan 16 Desember (#22): selisih berat dipotong tanpa pengganti.
- [ ] Putuskan pengisian saldo penyedia model setelah perkiraan biaya per kasus diketahui.
- [ ] Selesaikan pendaftaran lomba sesuai `docs/lomba/daftar-periksa-pengumpulan.md`.
