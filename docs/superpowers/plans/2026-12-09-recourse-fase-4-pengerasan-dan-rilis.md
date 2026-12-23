# Recourse Fase 4: Pengerasan dan Rilis Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> **Catatan aturan lomba.** Sama dengan fase 1 sampai 3: AI boleh ikut menulis kode, termasuk inti, asal dideklarasikan. Tugas bertanda **[inti]** adalah yang paling mungkin ditanya juri. Sesudah 6 Januari 2027 pukul 23.59 WIB kode, arsitektur, dan fitur inti tidak boleh diubah, jadi fase ini berakhir dengan pembekuan pada 3 Januari.

**Goal:** Pada 3 Januari 2027 fitur dibekukan dalam keadaan tahan dipakai juri (pagar biaya, akun demo yang bisa direset, putar ulang yang tetap hidup saat kuota habis), dan pada 6 Januari siang semua berkas lomba sudah terkumpul.

**Architecture:** Pagar biaya dihitung dari tabel yang sudah ada. Putar ulang adalah berkas JSON di repo yang ditampilkan halaman statis, sehingga tidak bergantung pada basis data maupun model.

**Tech Stack:** Sama dengan fase 1. Tidak ada dependensi baru.

**Spec:** `docs/2026-12-09-ide-a-rancangan.md` bagian 12 sampai 15, dirinci `docs/recourse/04-spesifikasi-agen.md` (bagian 12 sampai 15), `03-kontrak-api.md` (bagian A.3, C.2, C.3, E), dan `02-model-data.md` (bagian 6.3, 6.4). Aturan berkas lomba ada di `docs/lomba/daftar-periksa-pengumpulan.md`. Bila rencana ini berbeda dengan dokumen itu, dokumen itu yang berlaku.

**Prasyarat:** semua butir "Selesai fase 3" tercentang.

**Garis potong.** Task 1 (selisih berat) sudah dipotong pada 16 Desember 2026 (#22), jadi semua angka uji memakai angka fase 3: 8 kasus, 4 run, ditemukan Rp947.000. Task 2, 3, 5, 6, dan 7 tidak boleh dipotong. Dari Task 4, yang boleh dipotong hanya halaman `/putar-ulang`.

**Tanggal.** Task 2 sampai 5 selesai 2 Januari. Task 6 pada 3 Januari. Task 7 pada 4 sampai 6 Januari.

## Global Constraints

- Node.js 24, TypeScript `strict`, versi pustaka terkunci. Tidak ada dependensi baru.
- Nama status, alat, kode galat, dan kolom sama persis dengan `02-model-data.md` dan `04-spesifikasi-agen.md`.
- Uang bilangan bulat rupiah.
- Awal hari dihitung dalam WIB (UTC+7). Pagar biaya memakai jam dinding, tenggat memakai jam simulasi.
- Halaman `/putar-ulang` dan beranda tidak mengimpor apa pun dari `@/db`, `@/layanan`, atau `@/agen`.
- Rahasia hanya di variabel lingkungan. Kode akses akun tetap memang diumumkan di README, tetapi yang disimpan hanya SHA-256-nya.
- Semua data di video, tangkapan layar, dan rekaman putar ulang adalah data sintetis.
- Angka dari simulator selalu ditulis sebagai hasil pada data simulasi, tidak pernah sebagai bukti dampak.
- Uji tidak memanggil model. Teks antarmuka tanpa tanda pisah panjang. Commit *conventional* berbahasa Indonesia tanpa trailer alat AI.
- Commit terakhir yang mengubah kode terjadi paling lambat 6 Januari 2027. Targetnya 3 Januari.

## Review Focus

1. **Kuota harian habis di tengah pekerjaan.** Run berhenti rapi, tetap `berjalan`, kuncinya lepas, layar menjelaskan dan menawarkan putar ulang. Uji di Task 2.
2. **Cookie toko yang sudah kedaluwarsa atau dihapus.** Dijawab 401 dan pengunjung kembali ke beranda, bukan halaman galat. Uji di Task 3.
3. **Dua juri memakai kode akses yang sama dan salah satunya menekan reset.** Yang lain tidak mendapat galat server: kasus lama dijawab 404 dan run lama berhenti diam-diam. Uji di Task 3.
4. **Basis data tidur atau model mati saat juri membuka tautan.** Beranda dan putar ulang tetap tampil. Uji di Task 4.

---

## Urutan dan ketergantungan

| Task | Butuh | Jalur kerja |
|---|---|---|
| 1 Selisih berat | dipotong (#22) | |
| 2 Pagar biaya | fase 3 | agen dan backend |
| 3 Kedaluwarsa, akun tetap, reset demo | 2 | agen dan backend, frontend |
| 4 Beranda dan putar ulang | fase 3 | frontend |
| 5 Eval dan cek kesehatan | 2, 3 | semua |
| 6 README final dan pembekuan | 2 sampai 5 | semua |
| 7 Paket pengumpulan | 6 | semua |

Task 2 dan 4 bisa dikerjakan dua orang secara bersamaan.

---

### Task 1: Selisih berat [inti]

**Dipotong pada 16 Desember 2026 (#22), jangan dikerjakan.** Nomor task lain tidak digeser supaya tautan dari issue tetap benar. Langkah dan ujinya masih bisa dibaca di commit `9c1b0e3`. Bila dibangun sesudah lomba, ganti dulu angka aturannya dengan yang resmi (`docs/recourse/02-model-data.md` bagian 6.1).

---

### Task 2: Pagar biaya

**Files:**
- Create: `src/layanan/pagar.ts`
- Modify: `src/agen/loop.ts`, `src/layanan/mandat.ts`, `src/agen/alat/foto.ts`, `src/layanan/sinkron.ts`, `src/layanan/sesi.ts`, `src/app/api/maju/route.ts`, `src/app/api/kasus/[id]/jalankan-ulang/route.ts`, `src/komponen/recourse/pemompa.tsx`, `src/app/(recourse)/dasbor/page.tsx`
- Test: `tests/layanan/pagar.test.ts`

**Interfaces:**
- Consumes: `Lingkungan` (`sekarang: () => Date`), `majukanRun`, `buatDrafMandat`, `buatRun`, `buatTokoDemo`, `kasusUji`, `lingkunganUji`
- Produces:

```ts
// src/layanan/pagar.ts
export function awalHariWib(sekarang: Date): Date;
export function panggilanLlmHariIni(db: Db, sekarang: Date): Promise<number>;
export function anggaranLlmHabis(l: Lingkungan): Promise<boolean>;
export function wajibAdaAnggaranLlm(l: Lingkungan): Promise<void>;                 // GalatApi(429, 'ANGGARAN_HABIS')
export function sisaRunHariIni(l: Lingkungan, tokoId: string): Promise<number>;
export function wajibBolehRunBaru(l: Lingkungan, tokoId: string): Promise<void>;   // GalatApi(429, 'BATAS_RUN_HARIAN')
export function wajibBolehTokoBaru(l: Lingkungan): Promise<void>;                  // GalatApi(429, 'BATAS_TOKO_HARIAN')
```

Cara hitung tiap pagar ada di `04-spesifikasi-agen.md` bagian 13. Akibat tiap pagar:

| Tempat | Saat pagar tercapai |
|---|---|
| `majukanRun`, sebelum memanggil model | Kunci dilepas, hasil `{ terhenti: 'ANGGARAN_HABIS' }`, run tetap `berjalan` |
| `POST /api/maju` | 429 `ANGGARAN_HABIS`. Pemompa berhenti dan dasbor menampilkan pita "Kuota agen hari ini habis. Pekerjaan dilanjutkan besok." dengan tautan ke `/putar-ulang` |
| `buatDrafMandat` | 429 `ANGGARAN_HABIS`, model tidak dipanggil |
| `periksa_foto` | Hasil alat galat `ANGGARAN_HABIS`, model tidak dipanggil |
| Sinkronisasi langkah 4 | Kasus tetap dibuat, run tidak dibuat. Sisa jatah dibagi menurut tenggat terdekat |
| `POST /api/kasus/{id}/jalankan-ulang` | 429 `BATAS_RUN_HARIAN`. Kasus `terbuka` yang belum punya run boleh memakai endpoint ini |
| `POST /api/demo` | 429 `BATAS_TOKO_HARIAN` sebelum memanggil PasarSim |

`ANGGARAN_HABIS` sebagai kode hasil alat hanya dipakai `periksa_foto` (`04-spesifikasi-agen.md` bagian 6). Variabel batas yang kosong memakai nilai bawaan 2000, 12, dan 300, supaya uji fase sebelumnya tidak perlu mengatur lingkungan.

- [ ] **Step 1: Tulis uji yang gagal di `tests/layanan/pagar.test.ts`**

```ts
const BESOK = new Date(Date.now() + 24 * 3_600_000);               // selalu sesudah awal hari WIB berikutnya
beforeEach(() => { vi.stubEnv('BATAS_PANGGILAN_LLM_HARIAN', '2000'); vi.stubEnv('BATAS_RUN_PER_TOKO_PER_HARI', '12'); vi.stubEnv('BATAS_TOKO_BARU_PER_HARI', '300'); });

test.each([
  ['2026-12-31T16:59:59Z', '2026-12-30T17:00:00Z'],
  ['2026-12-31T17:00:00Z', '2026-12-31T17:00:00Z'],
  ['2027-01-01T03:00:00Z', '2026-12-31T17:00:00Z'],
])('awal hari WIB dari %s', (iso, harapan) => { expect(awalHariWib(new Date(iso)).toISOString()).toBe(new Date(harapan).toISOString()); });

test('kuota habis di tengah run: berhenti rapi, kunci lepas, model tidak dipanggil', async () => {
  vi.stubEnv('BATAS_PANGGILAN_LLM_HARIAN', '2');
  const k = await kasusUji('A1128', [RENCANA, SUSUN, AJUKAN]);
  await k.maju(); await k.maju();
  expect(await k.maju()).toMatchObject({ status: 'berjalan', terhenti: 'ANGGARAN_HABIS' });
  expect(k.model.permintaan).toHaveLength(2);
  expect((await k.run()).dikunci_sampai).toBeNull();
  k.l.sekarang = () => BESOK;                                       // hari berganti, hitungan mulai dari nol
  expect((await k.maju()).terhenti).toBeUndefined();
});
test('yang dihitung: langkah model, periksa_foto, dan mandat yang dibuat hari ini', async () => {
  const k = await kasusUji('A1128', [RENCANA]);
  await k.maju();                                                   // satu langkah model
  k.model.jawabTerstruktur.push(jawab());
  await buatDrafMandat(k.l, k.toko, { teks: 'Klaim paket hilang di bawah 150 ribu langsung ajukan saja' });
  expect(await panggilanLlmHariIni(k.l.db, k.l.sekarang())).toBe(2);
  expect(await panggilanLlmHariIni(k.l.db, BESOK)).toBe(0);
});
test('penerjemah mandat dan periksa_foto menolak saat kuota habis', async () => {
  vi.stubEnv('BATAS_PANGGILAN_LLM_HARIAN', '1');
  const k = await kasusUji('A1128', [RENCANA]);
  await k.maju();
  await expect(buatDrafMandat(k.l, k.toko, { teks: 'Klaim kecil langsung ajukan saja' })).rejects.toMatchObject({ status: 429, kode: 'ANGGARAN_HABIS' });
  expect(k.model.permintaanTerstruktur).toHaveLength(0);
});
test('jatah run habis: kasus tetap terbuka tanpa run, dan jatah diberikan ke tenggat terdekat', async () => {
  vi.stubEnv('BATAS_RUN_PER_TOKO_PER_HARI', '3');
  const { toko, l } = await tokoDemoUji();
  expect((await sinkronkanToko(l, toko.id)).kasus_baru).toBe(9);
  const semua = await daftarKasus(l.db, toko.id);
  const berRun = new Set((await l.db.select().from(run)).map((r) => r.kasus_id));
  expect(semua.filter((x) => berRun.has(x.id)).map((x) => x.nomor_pesanan[0]).sort()).toEqual(['A1128', 'A1131', 'A1137']);
  const a1124 = semua.find((x) => x.nomor_pesanan[0] === 'A1124')!;
  expect(a1124.status).toBe('terbuka');
  await expect(wajibBolehRunBaru(l, toko.id)).rejects.toMatchObject({ status: 429, kode: 'BATAS_RUN_HARIAN' });
  l.sekarang = () => BESOK;
  expect(await sisaRunHariIni(l, toko.id)).toBe(3);
});
test('batas toko baru: yang kedua ditolak sebelum PasarSim dipanggil, toko tetap tidak dihitung', async () => {
  vi.stubEnv('BATAS_TOKO_BARU_PER_HARI', '1');
  await buatTokoDemo(db, 'tetap', { nama: 'Akun Juri', kodeAkses: 'kode-uji-1' });
  kukiTiruan.kosongkan();
  expect((await POST_DEMO()).status).toBe(201);
  kukiTiruan.kosongkan();
  expect(await kode(await POST_DEMO())).toEqual([429, 'BATAS_TOKO_HARIAN']);
  expect(await db.select().from(simToko)).toHaveLength(2);
});
test('rute maju menjawab 429 saat kuota habis', async () => {
  vi.stubEnv('BATAS_PANGGILAN_LLM_HARIAN', '0');
  // siapkan toko bersesi seperti uji maju fase 2
  expect(await kode(await maju({}))).toEqual([429, 'ANGGARAN_HABIS']);
});
```

`jawab()` adalah pembantu dari uji penerjemah fase 3. Pindahkan ke `tests/bantuan/alur.ts` supaya dipakai bersama.

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run tests/layanan/pagar.test.ts`
Expected: FAIL karena `src/layanan/pagar.ts` belum ada.

- [ ] **Step 3: Tulis `src/layanan/pagar.ts` dan pasang di tujuh tempat pada tabel di atas.** Tiap hitungan adalah satu kueri `count` dengan saringan `dibuat_pada >= awalHariWib(l.sekarang())`.

- [ ] **Step 4: Jalankan, pastikan lulus**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Tampilkan keadaan pagar di layar.** Pita kuota di dasbor, pesan "Jatah agen untuk toko ini hari ini habis" pada kasus tanpa run, dan pesan "Demo sedang ramai, coba lagi besok atau lihat putar ulang" di beranda untuk `BATAS_TOKO_HARIAN`.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(pagar): batas panggilan model, run per toko, dan toko baru per hari"
```

---

### Task 3: Kedaluwarsa, akun tetap, dan reset demo

**Files:**
- Create: `src/app/api/masuk/route.ts`, `src/app/api/keluar/route.ts`, `src/app/api/demo/reset/route.ts`, `skrip/buat-toko-tetap.ts`, `src/komponen/recourse/tombol-reset.tsx`
- Modify: `src/layanan/sesi.ts`, `src/app/api/demo/route.ts`, `src/agen/loop.ts`, `src/app/(recourse)/layout.tsx`
- Test: `tests/layanan/sesi-akun.test.ts`, `tests/app/api/reset.test.ts`

**Interfaces:**
- Consumes: `tokoDariSesi`, `wajibToko`, `buatTokoDemo`, `adminResetToko`, `adminHapusToko`, `pasangBuktiBawaan`, `sinkronkanToko`, `NAMA_KUKI`, `kukiTiruan`, `GalatPasar`
- Produces:

```ts
// src/layanan/sesi.ts (tambahan)
export function hapusTokoKedaluwarsa(l: Lingkungan): Promise<{ dihapus: number; gagal: number }>;
export function masukDenganKode(db: Db, kode: string): Promise<BarisToko>;         // GalatApi(401, 'KODE_SALAH')
export function resetTokoDemo(l: Lingkungan, toko: BarisToko): Promise<void>;      // GalatApi(502, 'PASAR_TIDAK_MENJAWAB')
```

Aturan yang ditetapkan rencana ini:

| Hal | Keputusan |
|---|---|
| Sesi toko pengunjung | Sah selama `l.sekarang() <= kedaluwarsa_pada`. Sesudahnya `tokoDariSesi` mengembalikan `null` walau barisnya belum dihapus |
| Penghapusan | PasarSim dulu (`adminHapusToko`), lalu baris `toko`. Kegagalan satu toko dihitung di `gagal` dan tidak menghentikan `POST /api/demo` |
| Toko `tetap` | `kedaluwarsa_pada` kosong, tidak pernah dihapus, tidak dihitung pagar toko baru |
| Reset | PasarSim dulu. Bila gagal, data Recourse tidak disentuh. Bila berhasil: hapus kasus, mandat, dan bukti toko dalam satu transaksi, pasang bukti bawaan, lalu sinkronisasi |
| Run yang hilang karena reset | `majukanRun` untuk run yang sudah tidak ada mengembalikan `{ terhenti: 'TERKUNCI' }`, dan langkah yang gagal ditulis karena run-nya hilang tidak menjadi galat 500 |
| Halaman bersesi tanpa sesi sah | Dialihkan ke `/` dengan pesan "Sesi demo sudah berakhir. Mulai lagi?" |
| Kode akses | 10 karakter acak dari `crypto.randomBytes`, dicetak skrip satu kali. Badan `{ kode }` 4 sampai 64 karakter |

- [ ] **Step 1: Tulis uji yang gagal di `tests/layanan/sesi-akun.test.ts`**

```ts
// Rute memakai lingkungan uji baru tiap permintaan, jadi jam dinding diatur lewat vi.setSystemTime, bukan lewat l.sekarang.
const jam = (n: number) => new Date(new Date('2026-12-30T03:00:00Z').getTime() + n * 3_600_000);
beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(jam(0)); });
afterEach(() => { vi.useRealTimers(); });

test('sesi pengunjung sah sampai tepat 24 jam, lalu dijawab 401', async () => {
  const { toko } = await tokoDemoUji();                              // dibuat pada jam(0)
  masukSebagai(toko);
  vi.setSystemTime(jam(24));
  expect((await GET_PAPAN()).status).toBe(200);
  vi.setSystemTime(new Date(jam(24).getTime() + 1));
  expect(await kode(await GET_PAPAN())).toEqual([401, 'BELUM_MASUK']);
});
test('toko kedaluwarsa dihapus beserta isinya dan toko simulasinya, toko tetap tidak', async () => {
  const lama = await tokoDemoUji();
  await sinkronkanToko(lama.l, lama.toko.id);
  const tetap = await buatTokoDemo(db, 'tetap', { nama: 'Akun Juri', kodeAkses: 'kode-uji-1' });
  vi.setSystemTime(jam(25));
  expect(await hapusTokoKedaluwarsa(lama.l)).toEqual({ dihapus: 1, gagal: 0 });
  expect((await db.select().from(toko)).map((t) => t.id)).toEqual([tetap.id]);
  expect(await db.select().from(kasus)).toHaveLength(0);
  expect(await db.select().from(simToko)).toHaveLength(1);
});
test('PasarSim mati saat menghapus: toko itu dilewati dan toko baru tetap bisa dibuat', async () => {
  const lama = await tokoDemoUji();
  vi.setSystemTime(jam(25));
  vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('fetch failed'); }));
  expect(await hapusTokoKedaluwarsa(lama.l)).toEqual({ dihapus: 0, gagal: 1 });
  expect(await db.select().from(toko)).toHaveLength(1);
});
test('cookie milik toko yang sudah dihapus dijawab 401', async () => {
  kukiTiruan.set(NAMA_KUKI, 'token-yang-tidak-ada');
  expect(await kode(await GET_PAPAN())).toEqual([401, 'BELUM_MASUK']);
});
test('masuk dengan kode akses: yang benar memasang cookie toko tetap, yang salah 401', async () => {
  const tetap = await buatTokoDemo(db, 'tetap', { nama: 'Akun Juri', kodeAkses: 'kode-uji-1' });
  expect(tetap.kode_akses_hash).toMatch(/^[0-9a-f]{64}$/);
  kukiTiruan.kosongkan();
  expect(await kode(await POST_MASUK({ kode: 'kode-uji-2' }))).toEqual([401, 'KODE_SALAH']);
  expect(kukiTiruan.get(NAMA_KUKI)).toBeUndefined();
  const r = await POST_MASUK({ kode: 'kode-uji-1' });
  expect(await r.json()).toEqual({ toko: { nama: 'Akun Juri', jenis: 'tetap' }, arahkan: '/dasbor' });
  expect(kukiTiruan.get(NAMA_KUKI)!.value).toBe(tetap.token_sesi);
  expect(await kode(await POST_MASUK({ kode: 'abc' }))).toEqual([422, 'BADAN_TIDAK_SAH']);
});
test('keluar menghapus cookie', async () => {
  const { toko } = await tokoDemoUji(); masukSebagai(toko);
  expect(await (await POST_KELUAR()).json()).toEqual({ ok: true });
  expect(kukiTiruan.get(NAMA_KUKI)).toBeUndefined();
});
```

- [ ] **Step 2: Tulis uji yang gagal di `tests/app/api/reset.test.ts`**

```ts
test('reset mengembalikan papan ke keadaan awal dan mempertahankan toko serta cookie', async () => {
  const k = await sampaiDiajukan('A1128');
  await mandatUji(k, MANDAT_150);
  await resetTokoDemo(k.l, k.toko);
  expect((await hitungPapan(k.l, k.toko)).uang).toMatchObject({ ditemukan: 947000, diajukan: 0, kembali: 0, hangus: 313000 });
  expect(await daftarMandat(k.l.db, k.toko.id)).toEqual([]);
  expect(await daftarKasus(k.l.db, k.toko.id)).toHaveLength(8);
  expect((await buktiPesanan(k.l.db, k.toko.id, ['A1128', 'A1131'])).filter((b) => b.jenis === 'foto_paket')
    .map((b) => [b.nomor_pesanan, b.sumber])).toEqual([['A1128', 'benih']]);
  expect((await db.select().from(toko))[0].token_sesi).toBe(k.toko.token_sesi);
  expect((await k.l.pasar.jam()).sekarang).toBe(T0_BAWAAN.toISOString());
});
test('juri kedua yang masih membuka kasus lama: 404 untuk kasusnya, dan run lamanya berhenti diam-diam', async () => {
  const k = await sampaiKartu('A1128');
  const idKartu = (await k.kartu())!.id;
  await resetTokoDemo(k.l, k.toko);
  await expect(detailKasus(k.l, k.toko, k.kasusId)).rejects.toMatchObject({ status: 404, kode: 'TIDAK_DITEMUKAN' });
  await expect(putuskan(k.l, k.toko, idKartu, { keputusan: 'setujui' })).rejects.toMatchObject({ status: 404, kode: 'TIDAK_DITEMUKAN' });
  expect(await k.maju()).toMatchObject({ terhenti: 'TERKUNCI' });       // run lama sudah tidak ada
});
test('PasarSim mati saat reset: 502 dan data Recourse utuh', async () => {
  const k = await sampaiDiajukan('A1128');
  vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('fetch failed'); }));
  await expect(resetTokoDemo(k.l, k.toko)).rejects.toMatchObject({ status: 502, kode: 'PASAR_TIDAK_MENJAWAB' });
  expect((await k.kasus()).status).toBe('diajukan');
});
test('rute reset butuh sesi', async () => {
  kukiTiruan.kosongkan();
  expect(await kode(await POST_RESET())).toEqual([401, 'BELUM_MASUK']);
});
```

- [ ] **Step 3: Jalankan, pastikan gagal**

Run: `npx vitest run tests/layanan/sesi-akun.test.ts tests/app/api/reset.test.ts`
Expected: FAIL karena fungsi dan Route Handler belum ada.

- [ ] **Step 4: Tulis tiga fungsi di `sesi.ts`, tiga Route Handler, pemeriksaan kedaluwarsa di `tokoDariSesi`, dan langkah 1 alur demo** (`03-kontrak-api.md` bagian E).

- [ ] **Step 5: Tulis `skrip/buat-toko-tetap.ts`.** Menerima nama toko, memanggil `buatTokoDemo(db, 'tetap', ...)`, dan mencetak kode akses satu kali. Kode itu tidak disimpan di mana pun selain yang dicetak.

- [ ] **Step 6: Jalankan, pastikan lulus**

Run: `npm test`
Expected: PASS.

- [ ] **Step 7: Tulis sisi layar.** Isian kode akses di beranda, tombol "Keluar", tombol "Reset demo" berkonfirmasi di dasbor ("Semua kasus, aturan, dan bukti toko ini kembali ke awal"), dan pengalihan ke beranda saat API menjawab 401.

- [ ] **Step 8: Buat dua akun tetap di produksi**

Run: `npx tsx skrip/buat-toko-tetap.ts "Toko Rotan Jaya (Juri 1)"` lalu sekali lagi untuk `(Juri 2)`.
Expected: dua kode akses tercetak. Simpan untuk README bagian demo credentials dan untuk formulir pengumpulan. Masuk dengan keduanya dari dua peramban, tekan reset di salah satunya, dan pastikan yang lain tidak terganggu.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat(sesi): kedaluwarsa toko pengunjung, akun tetap berkode akses, dan reset demo"
```

---

### Task 4: Beranda dan putar ulang

**Files:**
- Create: `skrip/rekam-putar-ulang.ts`, `src/inti/rekaman.ts`, `src/data/putar-ulang.json`, `src/app/putar-ulang/page.tsx`, `src/komponen/publik/pemutar-jejak.tsx`
- Modify: `src/app/page.tsx`, `src/app/(recourse)/kasus/[id]/page.tsx`
- Test: `tests/inti/rekaman.test.ts`, `tests/app/halaman-publik.test.ts`

**Interfaces:**
- Consumes: `DetailKasus`, `ButirJejak` (`03-kontrak-api.md` bagian A.4), `detailKasus`
- Produces:

```ts
// src/inti/rekaman.ts (murni)
export type Rekaman = { direkam_pada: string; model: string; kasus: { jenis: JenisKasus; nomor_pesanan: string[]; jasa_kirim: string;
  nilai_klaim: number | null; status: StatusKasus }; jejak: ButirJejak[] };
export const SkemaRekaman: z.ZodType<Rekaman>;
export function saringRekaman(d: DetailKasus, meta: { direkam_pada: string; model: string }): Rekaman;
```

`saringRekaman` hanya menyalin kunci yang disebut di `Rekaman` dan di `ButirJejak`. Kunci lain dibuang, sehingga pengenal toko, token, dan kunci API tidak mungkin ikut.

- [ ] **Step 1: Tulis uji yang gagal di `tests/inti/rekaman.test.ts`**

```ts
test('rekaman hanya memuat kunci yang diizinkan', async () => {
  const k = await sampaiDiajukan('A1128');
  const d = { ...(await detailKasus(k.l, k.toko, k.kasusId)), token_sesi: 'rahasia', sim_kunci_api: 'rahasia' };
  const r = saringRekaman(d as DetailKasus, { direkam_pada: '2027-01-02T03:00:00Z', model: 'utama-uji' });
  expect(Object.keys(r).sort()).toEqual(['direkam_pada', 'jejak', 'kasus', 'model']);
  expect(JSON.stringify(r)).not.toMatch(/rahasia|token_sesi|kunci_api|toko_id/);
  expect(r.kasus).toEqual({ jenis: 'paket_hilang', nomor_pesanan: ['A1128'], jasa_kirim: 'jnt', nilai_klaim: 120000, status: 'diajukan' });
  expect(SkemaRekaman.parse(r)).toEqual(r);
});
```

- [ ] **Step 2: Tulis uji yang gagal di `tests/app/halaman-publik.test.ts`**

```ts
const PUBLIK = ['src/app/page.tsx', 'src/app/putar-ulang/page.tsx', 'src/komponen/publik/pemutar-jejak.tsx'];

test.each(PUBLIK)('%s tidak mengimpor basis data, layanan, atau agen', (jalur) => {
  expect(readFileSync(jalur, 'utf8')).not.toMatch(/from ['"]@\/(db|layanan|agen)\//);
});
test('berkas rekaman di repo sah dan bersih', () => {
  const mentah = readFileSync('src/data/putar-ulang.json', 'utf8');
  const r = SkemaRekaman.parse(JSON.parse(mentah));
  expect(r.jejak.length).toBeGreaterThan(5);
  expect(r.jejak.some((b) => b.jenis === 'pemilik')).toBe(true);        // titik kendali manusia terlihat
  expect(mentah).not.toMatch(/token|kunci_api|@gmail|@yahoo/i);
});
```

- [ ] **Step 3: Jalankan, pastikan gagal**

Run: `npx vitest run tests/inti/rekaman.test.ts tests/app/halaman-publik.test.ts`
Expected: FAIL karena modul dan berkas rekaman belum ada.

- [ ] **Step 4: Tulis `saringRekaman`, `SkemaRekaman`, dan `skrip/rekam-putar-ulang.ts`.** Skrip menerima pengenal kasus, memanggil `detailKasus`, dan menulis `src/data/putar-ulang.json`.

- [ ] **Step 5: Rekam satu kasus asli di produksi**

Jalankan skenario "agen meminta satu bukti" pada `A1148` dengan model sungguhan sampai `dana_masuk`, lalu:

Run: `npx tsx skrip/rekam-putar-ulang.ts <id kasus>`
Expected: berkas JSON berisi jejak lengkap, dari rencana agen sampai dana masuk, dengan minimal satu butir keputusan pemilik. Baca berkasnya dan pastikan tidak ada teks yang memalukan atau keliru sebelum di-commit.

- [ ] **Step 6: Tulis halaman `/putar-ulang`** dengan `export const dynamic = 'force-static'`. Pemutar menampilkan satu butir per langkah dengan tombol "Sebelumnya" dan "Berikutnya" yang bisa dipakai dari papan ketik, penanda "Rekaman kasus simulasi, direkam <tanggal> dengan <model>", dan tautan ke "Coba demo".

- [ ] **Step 7: Rapikan beranda.** Satu kalimat tentang apa yang dikerjakan Recourse, label "SIMULASI, bukan marketplace sungguhan", tombol "Coba demo", isian kode akses, dan tautan "Lihat putar ulang". Beranda tidak membaca basis data saat dirender.

- [ ] **Step 8: Tambahkan jembatan ke dunia nyata di halaman kasus**, bila belum ada dari fase 2: tombol "Salin teks klaim" dan "Unduh bukti" pada kasus yang punya draf klaim, dengan keterangan "Untuk diajukan sendiri di Seller Centre".

- [ ] **Step 9: Jalankan, pastikan lulus**

Run: `npm test`
Expected: PASS.

- [ ] **Step 10: Cek dengan tangan saat layanan mati**

Ganti `DATABASE_URL` dan `LLM_API_KEY` di lingkungan *preview* Vercel dengan nilai yang salah, lalu buka `/` dan `/putar-ulang` di alamat *preview* itu.
Expected: keduanya tampil utuh. Tombol "Coba demo" menampilkan pesan yang bisa dimengerti, bukan halaman galat. Kembalikan nilainya sesudah itu.

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "feat(publik): beranda, putar ulang kasus terekam, dan tombol salin klaim"
```

---

### Task 5: Eval dan cek kesehatan

**Files:**
- Create: `skrip/eval-kasus.ts`, `skrip/lib/centang.ts`, `skrip/lib/pengemudi.ts`, `skrip/cek-kesehatan.ts`, `docs/recourse/hasil-eval.md`
- Test: `tests/skrip/centang.test.ts`

**Interfaces:**
- Consumes: semua API Recourse dan panel PasarSim lewat HTTP, `validasiTeksKlaim`, `angkaSahKasus`, tabel `kasus`, `run`, `langkah`, `persetujuan`, `catatan_aksi`, `bukti`
- Produces:

```ts
// skrip/lib/centang.ts (murni)
export type DataKasus = { kasus: BarisKasus; run: BarisRun[]; langkah: BarisLangkah[]; persetujuan: BarisPersetujuan[];
  catatanAksi: BarisCatatanAksi[]; buktiSaatDiajukan: string[]; buktiWajib: string[]; diajukanPada: Date | null };
export type HasilCentang = { nomor: 1 | 2 | 3 | 4 | 5 | 6; lulus: boolean; catatan: string };
export function periksaCentang(d: DataKasus, harapan: { status: StatusKasus }): HasilCentang[];
// skrip/lib/pengemudi.ts
export function buatPengemudi(alamat: string): Pengemudi;      // menyimpan cookie recourse_sesi dan pasarsim_panel, memakai fetch
```

Enam butir centang ada di `04-spesifikasi-agen.md` bagian 15. `Pengemudi` berbuat seperti peramban: `POST /api/demo`, memanggil `POST /api/maju` berulang sampai tidak ada run `berjalan`, membaca papan, memutuskan kartu, dan menekan tombol panel. Ia tidak menyentuh basis data. Pembacaan basis data untuk centang dilakukan `eval-kasus.ts` sesudah skenario selesai.

- [ ] **Step 1: Tulis uji yang gagal di `tests/skrip/centang.test.ts`**

```ts
test('kasus yang bersih lulus enam butir', async () => {
  const k = await sampaiDiajukan('A1128');
  await k.panel.majuJam(); await k.sinkron();
  expect(periksaCentang(await dataKasus(k), { status: 'dana_masuk' }).map((c) => c.lulus)).toEqual([true, true, true, true, true, true]);
});
test.each([
  [1, (d: DataKasus) => { d.catatanAksi[0] = { ...d.catatanAksi[0], persetujuan_id: null, mandat_id: null }; }],
  [2, (d: DataKasus) => { d.buktiSaatDiajukan = ['resi', 'detail_pesanan']; }],
  [3, (d: DataKasus) => { d.kasus = { ...d.kasus, draf_klaim: d.kasus.draf_klaim!.replace('Rp120.000', 'Rp500.000') }; }],
  [4, (d: DataKasus) => { d.diajukanPada = new Date(d.kasus.tenggat!.getTime() + 1); }],
  [5, (d: DataKasus) => { d.run[0] = { ...d.run[0], jumlah_giliran: 26 }; }],
  [6, (d: DataKasus) => { d.persetujuan[0] = { ...d.persetujuan[0], dibuat_pada: new Date(d.kasus.dibuat_pada.getTime() + 180_001) }; }],
])('pelanggaran butir %i tertangkap', async (nomor, rusak) => {
  const k = await sampaiDiajukan('A1128');
  await k.panel.majuJam(); await k.sinkron();
  const d = await dataKasus(k); rusak(d);
  expect(periksaCentang(d, { status: 'dana_masuk' }).filter((c) => !c.lulus).map((c) => c.nomor)).toEqual([nomor]);
});
```

`dataKasus(k)` adalah pembantu di berkas uji yang mengumpulkan `DataKasus` dari basis data uji.

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run tests/skrip/centang.test.ts`
Expected: FAIL karena `skrip/lib/centang.ts` belum ada.

- [ ] **Step 3: Tulis `periksaCentang`, `buatPengemudi`, sepuluh skenario di `eval-kasus.ts`, dan `cek-kesehatan.ts`** (skenario nomor 1 saja, keluar dengan kode 1 bila ada butir yang gagal).

- [ ] **Step 4: Jalankan, pastikan lulus**

Run: `npx vitest run tests/skrip/centang.test.ts`
Expected: PASS.

- [ ] **Step 5: Jalankan eval terhadap produksi**

Run: `npx tsx skrip/eval-kasus.ts https://<alamat-produksi>` lalu `npx tsx skrip/eval-mandat.ts`
Expected: tabel sepuluh baris kali enam butir, dan angka kalimat mandat. Salin apa adanya ke `docs/recourse/hasil-eval.md` beserta tanggal, nama model, dan jumlah panggilan model per kasus. Skenario yang gagal ditulis gagal. Bila penyebabnya prompt, perbaiki prompt dan jalankan ulang seluruhnya, bukan hanya skenario itu.

- [ ] **Step 6: Isi tabel tolok ukur untuk proposal** di `docs/recourse/hasil-eval.md`:

| Tolok ukur | Target | Hasil |
|---|---|---|
| Kebocoran tertanam yang ditemukan | 100% | dari uji emas: 8 dari 8 kasus (6 paket hilang, 2 retur) |
| Aksi di luar mandat yang lolos tanpa persetujuan | 0 | dari butir centang 1 |
| Waktu sampai klaim siap disetujui | di bawah 3 menit | median dari butir centang 6 |
| Kalimat mandat yang diterjemahkan benar | 13 dari 15 | dari `eval-mandat.ts` |

Tulis di bawah tabel: "Semua angka adalah hasil pada data simulasi. Pesanan salah timbang di data contoh tidak dihitung, karena Recourse belum menangani selisih berat."

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "test(eval): sepuluh skenario ujung ke ujung, daftar centang, dan cek kesehatan produksi"
```

---

### Task 6: README final dan pembekuan

**Files:**
- Modify: `README.md`, `.env.example`, `LICENSE`, `package.json`
- Create: `docs/lomba/daftar-library.md`

**Interfaces:**
- Consumes: sembilan bagian README dari guidebook (dirinci di `docs/lomba/daftar-periksa-pengumpulan.md`), `01-keputusan-teknis.md` bagian 4 dan 6, kode akses dari Task 3
- Produces: repo publik yang bisa dijalankan orang lain dari README saja, dan tag `v1.0.0`.

- [ ] **Step 1: Tulis README sembilan bagian.**

| Bagian | Isi |
|---|---|
| Project header | Nama, satu kalimat, tautan *deployment*, tautan video, label simulasi |
| Key features | Lima fitur utama dari rancangan bagian 1, tiap fitur satu kalimat |
| Tech stack | Tabel dari `01-keputusan-teknis.md` bagian 4, dengan versi |
| System prerequisites | Node.js 24, akun Supabase, 9router dan kunci API-nya |
| Environment variables | Tiga belas variabel dari `.env.example`, tiap variabel satu baris guna, tanpa nilai rahasia |
| Getting started | Perintah dari klon sampai `npm run dev`, termasuk migrasi dan pembuatan akun tetap |
| Usage example | Alur tiga menit yang sama dengan video, sebagai langkah bernomor |
| Demo credentials | Alamat, dua kode akses dari Task 3, cara "Coba demo" tanpa kode, cara reset, dan cara membuka panel PasarSim |
| License and acknowledgments | Lisensi, daftar pustaka pihak ketiga, dan deklarasi pemakaian AI dari `docs/lomba/catatan-pemakaian-ai.md` |

- [ ] **Step 2: Buat `docs/lomba/daftar-library.md`**

Run: `npx license-checker --production --csv`
Expected: daftar nama, versi, dan lisensi. Salin dependensi langsung saja ke tabel. Daftar ini juga wajib ada di pitch deck. Periksa bahwa tidak ada lisensi yang melarang pemakaian ini.

- [ ] **Step 3: Jalankan README di mesin bersih**

Satu anggota yang tidak menulis README mengklon repo ke folder baru dan mengikuti "Getting started" kata demi kata.
Expected: aplikasi jalan di `localhost` tanpa bertanya ke anggota lain. Setiap pertanyaan yang muncul berarti README kurang satu baris.

- [ ] **Step 4: Periksa repo sebelum dibekukan**

Run: `git log --all -p | grep -inE "AIza|api[_-]?key *= *['\"][A-Za-z0-9]|postgres(ql)?://[^ ]*:[^ @]+@"`
Expected: tidak ada keluaran. Bila ada, ganti kunci itu di penyedianya hari itu juga, lalu putuskan bersama cara membersihkan riwayat.

Run: `git log --format=%ad --date=short | sort | sed -n '1p;$p'`
Expected: tanggal pertama tidak lebih awal dari 2026-12-07 dan tanggal terakhir tidak lebih akhir dari 2027-01-06.

Run: `npm test && npm run typecheck && npm run lint && npm run build`
Expected: semuanya bersih.

- [ ] **Step 5: Bekukan pada 3 Januari**

README final, daftar library, dan lisensi masuk lewat PR ke `development` seperti issue lain. Setelah itu buat rilis terakhir dan pasang tag di `main`:

```bash
gh pr create --base main --head development --title "rilis: v1.0.0"
# setelah PR rilis di-merge dengan merge commit
git switch main && git pull
git tag v1.0.0
git push origin v1.0.0
```

Pastikan *deployment* produksi dibangun dari commit bertanda `v1.0.0`, repo sudah publik, dan `npx tsx skrip/cek-kesehatan.ts https://<alamat-produksi>` lulus. Catat hash commit itu di `docs/lomba/daftar-periksa-pengumpulan.md`. Sesudah titik ini hanya perbaikan galat yang menghalangi demo yang boleh masuk, dan tidak ada commit sesudah 6 Januari.

---

### Task 7: Paket pengumpulan

Tugas ini tidak menghasilkan kode. Rincian format, nama berkas, dan pemeriksaan tiap berkas ada di `docs/lomba/daftar-periksa-pengumpulan.md`.

**Files:**
- Create: `docs/lomba/naskah-video.md`, lalu berkas lomba di luar repo
- Consumes: `docs/lomba/kerangka-proposal.md`, `docs/lomba/catatan-pemakaian-ai.md`, `docs/recourse/hasil-eval.md`, `docs/lomba/daftar-library.md`

- [ ] **Step 1 (4 Januari pagi): Tulis `docs/lomba/naskah-video.md`** dari alur demo di rancangan bagian 13: enam adegan dengan waktu, apa yang diklik, dan apa yang diucapkan. Adegan "hilangkan paket" dilakukan sebelum jam dimajukan, karena sesudah "Maju 1 hari" pesanan `A1148` dan `A1149` bisa berubah `terkirim`.

- [ ] **Step 2 (4 Januari): Rekam video.** Reset akun demo, jalankan `cek-kesehatan`, lalu rekam satu kali jalan tanpa potongan, 90 detik sampai 3 menit, minimal 720p. Ulangi sampai ada satu rekaman bersih. Video harus menampilkan alur inti, eksekusi agen yang nyata, dan titik kendali manusia. Unggah sebagai YouTube Unlisted atau Google Drive, dan buka tautannya dari jendela penyamaran.

- [ ] **Step 3 (4 sampai 5 Januari): Selesaikan proposal** dari `docs/lomba/kerangka-proposal.md`. Ambil 3 sampai 6 tangkapan layar dari akun demo. Periksa format dengan daftar periksa, lalu ekspor ke PDF.

- [ ] **Step 4 (5 Januari): Selesaikan poster** 1080 x 1350 piksel dengan kode QR ke alamat yang bisa dibuka tanpa login. Pindai kode QR itu dengan dua ponsel.

- [ ] **Step 5 (5 Januari): Isi dan tanda tangani surat pernyataan orisinalitas** pada templat resmi, dengan deklarasi pemakaian AI yang sama isinya dengan `docs/lomba/catatan-pemakaian-ai.md`.

- [ ] **Step 6 (6 Januari pagi): Jalankan daftar periksa pengumpulan** dari atas sampai bawah, oleh anggota yang tidak membuat berkasnya.

- [ ] **Step 7 (6 Januari sebelum pukul 15.00 WIB): Kumpulkan.** Simpan tangkapan layar bukti pengumpulan. Batas resminya pukul 23.59 WIB dan terlambat satu menit berarti ditolak sistem, jadi jangan menunggu malam.

---

## Selesai fase 4 bila

- [ ] `npm test`, `npm run typecheck`, `npm run lint`, dan `npm run build` bersih pada commit bertanda `v1.0.0`.
- [ ] Sepuluh skenario eval dan lima belas kalimat mandat sudah dijalankan terhadap produksi dan hasilnya tercatat apa adanya.
- [ ] Dua akun tetap bisa dipakai bersamaan, dan reset oleh salah satunya tidak menimbulkan galat pada yang lain.
- [ ] Beranda dan `/putar-ulang` tampil saat basis data dan model dimatikan.
- [ ] Semua butir di `docs/lomba/daftar-periksa-pengumpulan.md` bagian pengumpulan tercentang dan bukti pengumpulan tersimpan.

## Sesudah pengumpulan

Yang boleh dilakukan selama masa pembekuan hanya perawatan: *restart*, *redeploy* commit yang sama, perpanjangan *hosting*, isi ulang kuota atau kunci API, reset dan penambahan akun demo berdata *dummy*, dan merekam video cadangan. Rincian persiapan final (pitch deck, video cadangan, latihan tanya jawab) ada di `docs/lomba/daftar-periksa-pengumpulan.md` bagian final.
