# Recourse Fase 2: Kasus Paket Hilang Ujung ke Ujung Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> **Catatan aturan lomba.** Sama dengan fase 1: AI boleh ikut menulis kode, termasuk inti, asal dideklarasikan. Tugas bertanda **[inti]** adalah yang paling mungkin ditanya juri. Rencana ini memberi tanda tangan fungsi dan uji, bukan isi fungsi.

**Goal:** Pada 22 Desember 2026, satu kasus paket hilang berjalan dari ditemukan sampai dana masuk di produksi: agen meminta bukti yang kurang, menyusun klaim, gerbang meminta izin, pemilik memutuskan lewat kartu perbandingan, pasar memutuskan, dan seluruh jejaknya bisa dibaca.

**Architecture:** Loop agen dari fase 1 diberi alat sisanya untuk paket hilang. Setiap aksi yang mengubah keadaan melewati satu fungsi gerbang murni, lalu satu fungsi pelaksana yang dipakai dari dua arah (agen dan API keputusan). Jeda run selalu berarti "ada pemanggilan alat yang belum dijawab", dan yang menjawabnya adalah pemilik atau sinkronisasi.

**Tech Stack:** Sama dengan fase 1. Tidak ada dependensi baru.

**Spec:** `docs/2026-12-09-ide-a-rancangan.md` bagian 6 dan 7, dirinci `docs/recourse/02-model-data.md` (bagian 4 dan 8), `03-kontrak-api.md` (bagian A.4 sampai A.6), dan `04-spesifikasi-agen.md` (bagian 3, 4, 6, 7, 10, 12, 14). Bila rencana ini berbeda dengan dokumen itu, dokumen itu yang berlaku.

**Prasyarat:** semua butir "Selesai fase 1" tercentang.

## Global Constraints

- Node.js 24, TypeScript `strict`, versi pustaka terkunci. Tidak ada dependensi baru di fase ini.
- Nama status, alat, kode galat, dan kolom sama persis dengan `02-model-data.md` dan `04-spesifikasi-agen.md`.
- Uang bilangan bulat rupiah. Aksi masih boleh selama `waktu_sim <= tenggat`.
- Tidak ada alat yang menerima rupiah, tenggat, jasa kirim, atau jenis kasus dari model. Skema argumen alat memakai `z.strictObject`, sehingga kunci tambahan ditolak.
- `src/inti/` tetap murni. Aturan batas modul fase 1 tetap berlaku dan ujinya tetap hijau.
- Urutan tulis aksi berpagar: panggil PasarSim dulu (idempoten), lalu satu transaksi yang diawali transisi bersyarat (`UPDATE ... WHERE status = <lama>`).
- Teks dari pihak luar selalu berada di kunci `teks_pihak_luar` saat dikembalikan ke model.
- Uji tidak memanggil Gemini. Berkas uji yang memakai basis data memasang `vi.mock('@/db/klien', ...)` dan `kosongkan(db)` di `beforeEach`.
- Teks antarmuka berbahasa Indonesia tanpa tanda pisah panjang. Commit *conventional* berbahasa Indonesia tanpa trailer alat AI.

## Review Focus

1. **Klik ganda atau dua tab.** "Setujui" ditekan dua kali bersamaan: aksi dijalankan satu kali, satu jawaban 409. Uji di Task 8.
2. **Proses mati di tengah persetujuan, atau PasarSim tidak menjawab.** Kartu harus masih bisa ditekan lagi dan tidak lahir klaim kedua. Uji di Task 8.
3. **Jam melewati tenggat saat kartu menunggu.** Persetujuan atas kartu basi ditolak dengan 409 dan kasus menjadi hangus, bukan diajukan terlambat. Uji di Task 8 dan 9.
4. **Unggahan yang salah.** Bukan gambar, di atas 1 MB, atau untuk pesanan toko lain: ditolak dengan kode yang jelas. Uji di Task 3.
5. **Model bertingkah.** Galat kuota di tengah run, teks klaim berisi angka karangan, dua alat penjeda dalam satu giliran: run tidak rusak dan tidak ada angka dari model yang lolos. Uji di Task 1, 5, dan 6.

---

## Urutan dan ketergantungan

| Task | Butuh | Jalur kerja |
|---|---|---|
| 1 Model cadangan dan bantuan uji alur | fase 1 | agen dan backend |
| 2 Pustaka bukti | fase 1 | simulator dan data |
| 3 API bukti dan halaman bukti | 2 | frontend |
| 4 Alat aturan, hitung, dan bukti | 1, 2 | agen dan backend |
| 5 Jeda dan lanjut dengan `minta_bukti` | 3, 4 | agen dan backend |
| 6 Validator teks klaim dan `susun_klaim` | 1 | agen dan backend |
| 7 Gerbang, kartu, dan `ajukan_klaim` | 5, 6 | agen dan backend |
| 8 Keputusan izin dan kartu perbandingan | 7 | agen dan backend, frontend |
| 9 Tindak lanjut keputusan pasar | 8 | agen dan backend |
| 10 Pemompa dan "Jalankan ulang" | 8 | frontend |
| 11 Jejak, papan lengkap, halaman kasus | 9 | frontend |

---

### Task 1: Model cadangan dan bantuan uji alur

**Files:**
- Modify: `src/agen/majukan-run.ts`, `src/inti/riwayat.ts`
- Create: `tests/bantuan/alur.ts`
- Test: `tests/agen/model-cadangan.test.ts`, `tests/inti/riwayat.test.ts` (tambah)

**Interfaces:**
- Consumes: `majukanRun`, `GalatModel`, `GANTI_TANDA_TANGAN`, `bangunRiwayat`, `tulisLangkah`, `tokoDemoUji`, `sinkronkanToko` (fase 1)
- Produces:

```ts
// src/inti/riwayat.ts
export function perluGantiTandaTangan(langkah: LangkahRingkas[], modelRun: string, aktif: boolean): boolean;

// tests/bantuan/alur.ts
export const RENCANA: Naskah[number];      // [{ nama: 'buat_rencana', argumen: { langkah: ['Cek pesanan', 'Ajukan klaim'] } }]
export const galat503: () => GalatModel;   // status 503, bisaDicobaLagi true
export type KasusUji = {
  l: Lingkungan; toko: BarisToko; simTokoId: string; model: ModelTiruan; kasusId: string;
  maju(): ReturnType<typeof majukanRun>;                 // satu putaran run terbaru, anggaranMs 0
  sinkron(): ReturnType<typeof sinkronkanToko>;
  kasus(): Promise<BarisKasus>;
  run(): Promise<BarisRun>;                              // run terbaru kasus ini
  langkah(): Promise<BarisLangkah[]>;                    // milik run terbaru, urut nomor
  hasilTerakhir(): Promise<BarisLangkah>;                // langkah hasil_alat bernomor terbesar
  kartu(): Promise<BarisPersetujuan | null>;             // persetujuan run terbaru yang berstatus menunggu
  catatanAksi(): Promise<(typeof catatanAksi.$inferSelect)[]>;
  putuskan(badan: unknown): Promise<Response>;           // lihat Task 5
  panel: { majuJam(): Promise<void>; hilangkan(nomor: string): Promise<void>;
           putuskanKlaim(p: { hasil: 'setujui' | 'sebagian' | 'tolak'; nilai?: number; alasan?: string }): Promise<void> };
};
export function kasusUji(nomor: string, naskah?: Naskah): Promise<KasusUji>;
```

`kasusUji` memanggil `tokoDemoUji(naskah)`, lalu `sinkronkanToko`, lalu mencari kasus bernomor itu. Untuk pesanan yang belum hilang (`A1148`, `A1149`, `A1150`) ia memanggil `panel.hilangkan` lebih dulu. Fungsi di `panel` memanggil fungsi `src/sim/` langsung tanpa webhook, jadi uji memanggil `sinkron()` sendiri. Uji menyetel `GEMINI_MODEL_UTAMA = 'utama-uji'` dan `GEMINI_MODEL_CADANGAN = 'cadangan-uji'`.

- [ ] **Step 1: Tulis `tests/bantuan/alur.ts`** sesuai bagian Interfaces. `putuskan` dan `kartu` boleh melempar "belum ada" sampai Task 5.

- [ ] **Step 2: Tulis uji yang gagal di `tests/agen/model-cadangan.test.ts`**

```ts
test('galat 503 pada model utama memindahkan run ke model cadangan', async () => {
  const k = await kasusUji('A1128', [galat503(), RENCANA]);
  await k.maju();
  expect(await k.run()).toMatchObject({ model: 'cadangan-uji', galat_beruntun: 1, status: 'berjalan' });
  expect((await k.langkah()).at(-1)).toMatchObject(
    { jenis: 'catatan', hasil: { pesan: 'Pindah ke model cadangan-uji setelah galat 503.' } });
  await k.maju();
  expect(k.model.permintaan.map((p) => p.model)).toEqual(['utama-uji', 'cadangan-uji']);
  expect(await k.run()).toMatchObject({ galat_beruntun: 0, jumlah_giliran: 1 });
});

test('model cadangan yang ikut gagal menghentikan run pada galat ketiga', async () => {
  const k = await kasusUji('A1128', [galat503(), galat503(), galat503()]);
  for (let i = 0; i < 3; i++) await k.maju();
  expect(await k.run()).toMatchObject({ status: 'gagal', alasan_akhir: 'GALAT_MODEL', model: 'cadangan-uji' });
  expect((await k.langkah()).filter((x) => x.jenis === 'catatan' && String((x.hasil as { pesan: string }).pesan).startsWith('Pindah'))).toHaveLength(1);
});
```

Tambahkan ke `tests/inti/riwayat.test.ts` (memakai `pengantar` dan `model1` yang sudah ada, `model1.meta.model` bernilai `'utama'`):

```ts
test('tanda tangan diganti hanya bila fiturnya aktif dan ada giliran dari model lain', () => {
  expect(perluGantiTandaTangan([pengantar, model1], 'utama', true)).toBe(false);
  expect(perluGantiTandaTangan([pengantar, model1], 'cadangan', true)).toBe(true);
  expect(perluGantiTandaTangan([pengantar, model1], 'cadangan', false)).toBe(false);
});
```

- [ ] **Step 3: Jalankan, pastikan gagal**

Run: `npx vitest run tests/agen/model-cadangan.test.ts tests/inti/riwayat.test.ts`
Expected: FAIL karena run masih memakai model utama dan `perluGantiTandaTangan` belum ada.

- [ ] **Step 4: Ubah `majukanRun`** sesuai tabel "Galat model" di `04-spesifikasi-agen.md` bagian 5, dan panggil `bangunRiwayat(langkah, { gantiTandaTangan: perluGantiTandaTangan(langkah, run.model, GANTI_TANDA_TANGAN) })`.

- [ ] **Step 5: Jalankan, pastikan lulus**

Run: `npm test`
Expected: PASS untuk seluruh berkas uji, termasuk uji fase 1.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(agen): pindah ke model cadangan saat model utama galat"
```

---

### Task 2: Pustaka bukti

**Files:**
- Create: `src/inti/bukti.ts`, `src/layanan/repo-bukti.ts`, `public/contoh/paket-2.jpg`, `paket-3.jpg`, `paket-4.jpg`
- Modify: `src/layanan/sesi.ts`, `src/layanan/sinkron.ts`
- Test: `tests/inti/bukti.test.ts`, `tests/layanan/repo-bukti.test.ts`

**Interfaces:**
- Consumes: `AturanKlaim`, `cariAturan`, `muatAturan`, tabel `bukti`, `KlienPasar`, `buatTokoDemo`, `sinkronkanToko`
- Produces:

```ts
// src/inti/bukti.ts
export type BerkasBukti = { id: string; nomor_pesanan: string; jenis: JenisBukti; nama_berkas: string;
                            catatan_periksa: CatatanPeriksa | null; dibuat_pada: Date };
export type KeadaanBukti = { jenis: JenisBukti; wajib: boolean; ada: boolean; meragukan: boolean;
                             catatan?: string; id_berkas?: string; nama_berkas?: string };
export function keadaanBukti(a: AturanKlaim, berkas: BerkasBukti[]): KeadaanBukti[];   // urut: bukti_wajib, lalu bukti_pilihan
export function buktiLengkap(k: KeadaanBukti[]): boolean;
export function kenaliGambar(byte: Uint8Array): 'image/jpeg' | 'image/png' | 'image/webp' | null;

// src/layanan/repo-bukti.ts
export function tambahBukti(db: Db, b: typeof bukti.$inferInsert): Promise<BarisBukti>;
export function buktiPesanan(db: Db, tokoId: string, nomorPesanan?: string[]): Promise<BarisBukti[]>;   // urut dibuat_pada naik
export function buktiMilik(db: Db, tokoId: string, id: string): Promise<BarisBukti>;                    // GalatApi(404, 'TIDAK_DITEMUKAN')
export function pasangBuktiBawaan(db: Db, tokoId: string, nomorUrut: string[]): Promise<number>;
export function pasangBuktiSistem(db: Db, tokoId: string, p: Pesanan): Promise<void>;                   // resi dan detail_pesanan, idempoten
export function keadaanBuktiKasus(db: Db, k: BarisKasus, a: AturanKlaim): Promise<KeadaanBukti[]>;
```

Aturan bukti bawaan: pesanan ke-k menurut urutan nomor (k mulai 0) memakai `/contoh/paket-<(k mod 4) + 1>.jpg`, kecuali `A1131` dan `A1148` yang tidak diberi foto. Bukti sistem berisi JSON data pesanan: `resi` memuat `{ nomor, resi, jasa_kirim }`, `detail_pesanan` memuat pesanan utuh. Nama berkasnya `resi-<nomor>.json` dan `pesanan-<nomor>.json`.

- [ ] **Step 1: Siapkan empat foto contoh** dengan cara yang sama seperti `paket-1.jpg` di fase 1: buatan sendiri, di bawah 300 KB, tanpa data pribadi.

- [ ] **Step 2: Tulis uji yang gagal di `tests/inti/bukti.test.ts`**

```ts
const jnt = cariAturan(ATURAN_BENIH, 'jnt', 'paket_hilang')!;
const berkas = (jenis: JenisBukti, ubah = {}): BerkasBukti => ({ id: jenis, nomor_pesanan: 'A1128', jenis,
  nama_berkas: `${jenis}.jpg`, catatan_periksa: null, dibuat_pada: new Date('2026-12-01T00:00:00Z'), ...ubah });
const ragu = { pertanyaan: 'p', jawaban: 'j', meragukan: true, alasan_ragu: 'Foto buram.', model: 'm', diperiksa_pada: 'x' };

test('urutan: bukti wajib lalu bukti pilihan, dan lengkap bila semua yang wajib ada', () => {
  const k = keadaanBukti(jnt, [berkas('resi'), berkas('detail_pesanan'), berkas('foto_paket')]);
  expect(k.map((x) => [x.jenis, x.wajib, x.ada])).toEqual(
    [['resi', true, true], ['detail_pesanan', true, true], ['foto_paket', true, true], ['video_kemas', false, false]]);
  expect(buktiLengkap(k)).toBe(true);
});
test('satu bukti wajib yang kurang membuat tidak lengkap', () => {
  expect(buktiLengkap(keadaanBukti(jnt, [berkas('resi'), berkas('detail_pesanan')]))).toBe(false);
});
test('tanda meragukan dibaca dari berkas terbaru jenis itu', () => {
  const lama = berkas('foto_paket', { id: 'lama', catatan_periksa: ragu });
  const baru = berkas('foto_paket', { id: 'baru', dibuat_pada: new Date('2026-12-02T00:00:00Z') });
  const foto = (b: BerkasBukti[]) => keadaanBukti(jnt, b).find((x) => x.jenis === 'foto_paket')!;
  expect(foto([lama, baru])).toMatchObject({ meragukan: false, id_berkas: 'baru' });
  expect(foto([{ ...baru, catatan_periksa: ragu }, { ...lama, catatan_periksa: null }]))
    .toMatchObject({ meragukan: true, catatan: 'Foto buram.', id_berkas: 'baru' });
});
test('jenis berkas dikenali dari byte awal', () => {
  const b = (...n: number[]) => new Uint8Array([...n, ...new Array(16).fill(0)]);
  expect(kenaliGambar(b(0xff, 0xd8, 0xff, 0xe0))).toBe('image/jpeg');
  expect(kenaliGambar(b(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))).toBe('image/png');
  expect(kenaliGambar(new TextEncoder().encode('RIFF\0\0\0\0WEBPVP8 '))).toBe('image/webp');
  expect(kenaliGambar(new TextEncoder().encode('RIFF\0\0\0\0WAVEfmt '))).toBeNull();
  expect(kenaliGambar(new TextEncoder().encode('%PDF-1.7 atau teks biasa'))).toBeNull();
  expect(kenaliGambar(new Uint8Array())).toBeNull();
});
```

- [ ] **Step 3: Tulis uji yang gagal di `tests/layanan/repo-bukti.test.ts`**

```ts
test('toko baru punya foto bawaan untuk 148 pesanan, bergiliran empat berkas', async () => {
  const { toko, l } = await tokoDemoUji();
  const semua = await buktiPesanan(l.db, toko.id);
  expect(semua).toHaveLength(148);
  const aset = (n: string) => semua.find((b) => b.nomor_pesanan === n)?.aset_statis;
  expect([aset('A1001'), aset('A1002'), aset('A1128')]).toEqual(['/contoh/paket-1.jpg', '/contoh/paket-2.jpg', '/contoh/paket-4.jpg']);
  expect([aset('A1131'), aset('A1148')]).toEqual([undefined, undefined]);
  expect(semua.every((b) => b.sumber === 'benih' && b.jenis === 'foto_paket')).toBe(true);
});
test('kasus terbuka dibuatkan resi dan detail pesanan, sekali saja', async () => {
  const k = await kasusUji('A1128');
  await k.sinkron();
  const milik = (await buktiPesanan(k.l.db, k.toko.id, ['A1128'])).filter((b) => b.sumber === 'sistem');
  expect(milik.map((b) => [b.jenis, b.nama_berkas, b.tipe_mime]).sort()).toEqual(
    [['detail_pesanan', 'pesanan-A1128.json', 'application/json'], ['resi', 'resi-A1128.json', 'application/json']]);
  expect(JSON.parse(new TextDecoder().decode(milik.find((b) => b.jenis === 'detail_pesanan')!.isi!)).harga_barang).toBe(185000);
  expect((await buktiPesanan(k.l.db, k.toko.id, ['A1104'])).filter((b) => b.sumber === 'sistem')).toHaveLength(0);   // kasus hangus
});
test('A1128 lengkap, A1131 kurang foto paket', async () => {
  const k = await kasusUji('A1131');
  const aturan = await muatAturan(k.l.db);
  const keadaan = await keadaanBuktiKasus(k.l.db, await k.kasus(), cariAturan(aturan, 'sicepat', 'paket_hilang')!);
  expect(keadaan.filter((x) => x.wajib && !x.ada).map((x) => x.jenis)).toEqual(['foto_paket']);
});
```

- [ ] **Step 4: Jalankan, pastikan gagal**

Run: `npx vitest run tests/inti/bukti.test.ts tests/layanan/repo-bukti.test.ts`
Expected: FAIL karena modul belum ada.

- [ ] **Step 5: Tulis `src/inti/bukti.ts` dan `src/layanan/repo-bukti.ts`**, lalu panggil `pasangBuktiBawaan` di `buatTokoDemo` (langkah 5 di `03-kontrak-api.md` bagian E) dan `pasangBuktiSistem` di langkah 4 sinkronisasi.

- [ ] **Step 6: Jalankan, pastikan lulus**

Run: `npm test`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(bukti): keadaan bukti, bukti bawaan, dan bukti buatan sistem"
```

---

### Task 3: API bukti dan halaman bukti

**Files:**
- Create: `src/app/api/bukti/route.ts`, `src/app/api/bukti/contoh/route.ts`, `src/app/api/bukti/[id]/berkas/route.ts`, `src/app/(recourse)/bukti/page.tsx`, `src/komponen/recourse/unggah-bukti.tsx`
- Test: `tests/app/api/bukti.test.ts`

**Interfaces:**
- Consumes: `kenaliGambar`, `tambahBukti`, `buktiPesanan`, `buktiMilik` (Task 2), `wajibToko`, `KlienPasar.pesanan`, `buatLingkungan`
- Produces: empat endpoint di `03-kontrak-api.md` bagian A.6, dan `BuktiRingkas` (tanpa kolom `isi`)

- [ ] **Step 1: Tulis uji yang gagal di `tests/app/api/bukti.test.ts`**

Pembantu `unggah(nomor, jenis, byte, nama = 'foto.jpg')` menyusun `FormData` dengan `new File([byte], nama, { type: 'image/jpeg' })` dan memanggil `POST`. `PNG` adalah delapan byte tanda PNG ditambah 16 byte nol, `JPEG(n)` adalah `FF D8 FF E0` diisi nol sampai `n` byte.

```ts
test('jenis berkas ditentukan byte awal, bukan nama atau tipe kiriman', async () => {
  const r = await unggah('A1131', 'foto_paket', PNG);
  expect(r.status).toBe(201);
  expect(await r.json()).toMatchObject({ nomor_pesanan: 'A1131', jenis: 'foto_paket', sumber: 'unggahan' });
  expect((await db.select().from(bukti).where(eq(bukti.sumber, 'unggahan')))[0]).toMatchObject({ tipe_mime: 'image/png', ukuran_byte: 24 });
});
test('berkas bukan gambar ditolak walau bernama foto.jpg', async () => {
  const r = await unggah('A1131', 'foto_paket', new TextEncoder().encode('<script>alert(1)</script> ini bukan gambar'));
  expect([r.status, (await r.json()).galat.kode]).toEqual([415, 'JENIS_BERKAS_DITOLAK']);
});
test('tepat 1.048.576 byte diterima, satu byte lebih ditolak', async () => {
  expect((await unggah('A1131', 'foto_paket', JPEG(1_048_576))).status).toBe(201);
  const r = await unggah('A1131', 'foto_paket', JPEG(1_048_577));
  expect([r.status, (await r.json()).galat.kode]).toEqual([413, 'BERKAS_TERLALU_BESAR']);
});
test('pesanan yang bukan milik toko dan jenis yang tidak bisa diunggah ditolak', async () => {
  const a = await unggah('Z9999', 'foto_paket', PNG);
  expect([a.status, (await a.json()).galat.kode]).toEqual([404, 'PESANAN_TIDAK_DITEMUKAN']);
  const b = await unggah('A1131', 'resi', PNG);
  expect([b.status, (await b.json()).galat.kode]).toEqual([422, 'BADAN_TIDAK_SAH']);
});
test('"pakai foto contoh" menunjuk berkas statis', async () => {
  const r = await contoh({ nomor_pesanan: 'A1131', jenis: 'foto_paket' });
  expect(await r.json()).toMatchObject({ sumber: 'contoh', nama_berkas: 'paket-1.jpg' });
});
test('isi berkas dikirim dengan nosniff, dan berkas statis dialihkan', async () => {
  const { id } = await (await unggah('A1131', 'foto_paket', PNG)).json();
  const r = await berkas(id);
  expect([r.status, r.headers.get('content-type'), r.headers.get('x-content-type-options'), r.headers.get('cache-control')])
    .toEqual([200, 'image/png', 'nosniff', 'private']);
  const c = await (await contoh({ nomor_pesanan: 'A1131', jenis: 'foto_paket' })).json();
  const s = await berkas(c.id);
  expect([s.status, s.headers.get('location')]).toEqual([302, '/contoh/paket-1.jpg']);
});
test('bukti toko lain dijawab 404, dan daftar tidak memuat isi berkas', async () => {
  // siapkan: bukti milik toko B, cookie menunjuk toko A
  const r = await berkas(idMilikB);
  expect([r.status, (await r.json()).galat.kode]).toEqual([404, 'TIDAK_DITEMUKAN']);
  const daftar = (await (await GET(new Request('http://uji.local/api/bukti?nomor_pesanan=A1128'))).json()).data;
  expect(daftar).toHaveLength(1);
  expect(daftar[0]).not.toHaveProperty('isi');
});
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run tests/app/api/bukti.test.ts`
Expected: FAIL karena Route Handler belum ada.

- [ ] **Step 3: Tulis tiga Route Handler.** Ukuran dicek sebelum isi dibaca ke memori (`File.size`), lalu jenis dicek dari byte awal. Pesanan dicek lewat `l.pasar.pesanan(nomor)`.

- [ ] **Step 4: Jalankan, pastikan lulus**

Run: `npx vitest run tests/app/api/bukti.test.ts`
Expected: PASS.

- [ ] **Step 5: Tulis halaman `/bukti`**: daftar bukti dikelompokkan per pesanan, formulir unggah (pilih pesanan, jenis, berkas), dan tombol "Pakai foto contoh". Pesan galat dari API ditampilkan apa adanya.

- [ ] **Step 6: Cek dengan tangan.** Unggah satu foto untuk `A1131`, lalu coba unggah berkas `.txt` yang diganti namanya menjadi `.jpg`.
Expected: foto pertama muncul di daftar, berkas kedua ditolak dengan pesan "jenis berkas ditolak".

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(bukti): API unggah bukti berpagar dan halaman pustaka bukti"
```

---

### Task 4: Alat aturan, hitung, dan bukti

**Files:**
- Create: `src/agen/alat/aturan.ts`, `src/agen/alat/bukti.ts`
- Modify: `src/agen/katalog-alat.ts`
- Test: `tests/agen/alat-baca.test.ts`

**Interfaces:**
- Consumes: `DefinisiAlat`, `KATALOG`, `galatAlat`, `KonteksRun` (fase 1), `keadaanBuktiKasus`, `buktiLengkap` (Task 2), `sisaJam`, `sudahLewat`
- Produces: empat alat di `KATALOG`: `ambil_aturan_klaim`, `hitung_tenggat`, `hitung_nilai_klaim`, `cari_bukti`. Keempatnya berskema `z.strictObject({})`.

| Alat | Hasil |
|---|---|
| `ambil_aturan_klaim` | Baris `AturanKlaim` untuk `kasus.jasa_kirim` dan `kasus.jenis` |
| `hitung_tenggat` | `{ tenggat: string \| null, sisa_jam: number \| null, sudah_lewat: boolean }` dari `kasus.tenggat` dan jam simulasi |
| `hitung_nilai_klaim` | `kasus.rincian_nilai` apa adanya |
| `cari_bukti` | `{ lengkap: boolean, bukti: KeadaanBukti[] }` |

- [ ] **Step 1: Tulis uji yang gagal di `tests/agen/alat-baca.test.ts`**

```ts
const EMPAT = ['ambil_aturan_klaim', 'hitung_tenggat', 'hitung_nilai_klaim', 'cari_bukti'].map((nama) => ({ nama, argumen: {} }));
const hasil = async (k: KasusUji) => Object.fromEntries((await k.langkah())
  .filter((x) => x.jenis === 'hasil_alat' && x.giliran === 2).map((x) => [x.nama_alat, x.hasil as Record<string, unknown>]));

test('empat alat membaca kasus yang sedang dikerjakan', async () => {
  const k = await kasusUji('A1128', [RENCANA, EMPAT]);
  await k.maju(); await k.maju();
  const h = await hasil(k);
  expect(h.ambil_aturan_klaim).toMatchObject({ jasa_kirim: 'jnt', jenis: 'paket_hilang', tenggat_hari: 7,
    bukti_wajib: ['resi', 'detail_pesanan', 'foto_paket'], label_sumber: 'asumsi' });
  expect(new Date(h.hitung_tenggat.tenggat as string)).toEqual(new Date('2026-12-03T09:00:00+07:00'));
  expect([h.hitung_tenggat.sisa_jam, h.hitung_tenggat.sudah_lewat]).toEqual([48, false]);
  expect(h.hitung_nilai_klaim).toEqual({ rumus: 'tanpa_asuransi', nilai: 120000, ongkir: 12000, harga_barang: 185000,
    pengali_ongkir: 10, plafon: 1000000, pembatas: 'pengali_ongkir' });
  expect(h.cari_bukti.lengkap).toBe(true);
});
test('cari_bukti menyebut bukti wajib yang kurang', async () => {
  const k = await kasusUji('A1131', [RENCANA, EMPAT]);
  await k.maju(); await k.maju();
  const h = await hasil(k);
  expect(h.cari_bukti.lengkap).toBe(false);
  expect((h.cari_bukti.bukti as KeadaanBukti[]).find((b) => b.jenis === 'foto_paket')).toMatchObject({ wajib: true, ada: false });
});
test('model tidak bisa menyelipkan angka', async () => {
  const k = await kasusUji('A1128', [RENCANA, [{ nama: 'hitung_nilai_klaim', argumen: { nilai: 999999 } }]]);
  await k.maju(); await k.maju();
  expect(await k.hasilTerakhir()).toMatchObject({ status_hasil: 'galat', hasil: { galat: { kode: 'ARGUMEN_TIDAK_SAH' } } });
});
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run tests/agen/alat-baca.test.ts`
Expected: FAIL karena keempat alat dijawab `ALAT_TIDAK_TERSEDIA`.

- [ ] **Step 3: Tulis keempat alat dan daftarkan di `KATALOG`.**

- [ ] **Step 4: Jalankan, pastikan lulus**

Run: `npx vitest run tests/agen`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(agen): alat aturan, tenggat, nilai klaim, dan pencarian bukti"
```

---

### Task 5: Jeda dan lanjut dengan `minta_bukti` [inti]

**Files:**
- Create: `src/agen/jawab-tertunda.ts`, `src/layanan/repo-persetujuan.ts`, `src/layanan/keputusan.ts`, `src/inti/kartu.ts`, `src/app/api/persetujuan/[id]/keputusan/route.ts`
- Modify: `src/agen/alat/bukti.ts`, `src/agen/majukan-run.ts`, `src/bersama/format.ts`, `tests/bantuan/alur.ts`
- Test: `tests/agen/minta-bukti.test.ts`, `tests/app/api/keputusan.test.ts`

**Interfaces:**
- Consumes: `HasilPelaksanaan` (jenis `jeda`), `tulisLangkah`, `panggilanTertunda`, `keadaanBuktiKasus`, `wajibToko`, `GalatApi`, `GalatPasar`
- Produces:

```ts
// src/agen/jawab-tertunda.ts
export function jawabTertunda(l: Lingkungan, runId: string, sasaran: { giliran: number; indeks: number },
  jawaban: { status_hasil: StatusHasil; hasil: unknown }): Promise<boolean>;          // false bila sudah dijawab

// src/layanan/repo-persetujuan.ts
export function buatPersetujuan(tx: Db, p: typeof persetujuan.$inferInsert): Promise<BarisPersetujuan>;
export function persetujuanMilik(db: Db, tokoId: string, id: string): Promise<BarisPersetujuan>;   // GalatApi(404, 'TIDAK_DITEMUKAN')
export function persetujuanMenunggu(db: Db, runId: string): Promise<BarisPersetujuan | null>;
export function tutupPersetujuan(tx: Db, id: string, status: StatusPersetujuan,
  isi?: Partial<BarisPersetujuan>): Promise<boolean>;                                 // UPDATE ... WHERE status = 'menunggu'

// src/layanan/keputusan.ts
export const SkemaKeputusan: z.ZodType<BadanKeputusan>;        // enam bentuk di 03-kontrak-api.md bagian A.5
export type JawabanKeputusan = { persetujuan: { id: string; status: StatusPersetujuan }; kasus: { id: string; status: StatusKasus };
                                 run: { id: string; status: StatusRun }; tawaran_mandat: string | null };
export function putuskan(l: Lingkungan, toko: BarisToko, persetujuanId: string, badan: unknown): Promise<JawabanKeputusan>;

// src/inti/kartu.ts
export function bangunKartuBukti(p: { kasus: Pick<BarisKasus, 'nomor_pesanan' | 'nilai_klaim' | 'tenggat'>; sekarang: Date;
  jenis: JenisBukti[]; alasan: string; bukti: KeadaanBukti[] }): Kartu;

// src/bersama/format.ts
export function namaJenisBukti(j: JenisBukti): string;         // 'foto_paket' menjadi 'foto paket'
```

`putuskan` melempar `GalatApi`. `GalatPasar` yang muncul di dalamnya diubah menjadi `GalatApi(502, 'PASAR_TIDAK_MENJAWAB')`. Di fase ini `putuskan` menangani `dipenuhi` dan `tidak_tersedia`. Tiga keputusan izin ditambahkan di Task 8, dan `tanya` di fase 3. `KasusUji.putuskan(badan)` memanggil `putuskan(k.l, k.toko, <id kartu>, badan)` lalu membungkusnya dengan `jawabJson` atau `jawabGalat`, sehingga uji memakai lingkungan yang sama dengan `maju()`.

Argumen `minta_bukti`: `z.strictObject({ jenis: z.array(z.enum(JENIS_BUKTI)).min(1), alasan: z.string().min(10).max(300) })`.

Templat kartu permintaan bukti:

| Bagian | Isi |
|---|---|
| `judul` | `Agen butuh <jenis, digabung dengan " dan "> untuk pesanan <nomor>` |
| `sekarang` | `Klaim <nilai klaim> belum bisa diajukan`, `Tenggat klaim: <sisaWaktu>` |
| `jika_disetujui` | `Agen melanjutkan klaim dengan bukti yang Anda lengkapi` |
| `alasan_agen` | `argumen.alasan` |

- [ ] **Step 1: Tulis uji yang gagal di `tests/agen/minta-bukti.test.ts`**

```ts
const MINTA = { nama: 'minta_bukti', argumen: { jenis: ['foto_paket'], alasan: 'Foto paket wajib untuk klaim ini.' } };
const LACAK = { nama: 'lacak_resi', argumen: { nomor_pesanan: 'A1131' } };

test('minta_bukti menjeda run, membuat kartu, dan menolak pemanggilan sesudahnya', async () => {
  const k = await kasusUji('A1131', [RENCANA, [MINTA, LACAK]]);
  await k.maju();
  expect((await k.maju()).status).toBe('menunggu_manusia');
  expect(await k.kartu()).toMatchObject({ jenis: 'permintaan_bukti', aksi: 'minta_bukti', alasan_gerbang: 'PERMINTAAN_BUKTI',
    giliran: 2, indeks_panggilan: 0,
    kartu: { judul: 'Agen butuh foto paket untuk pesanan A1131', alasan_agen: 'Foto paket wajib untuk klaim ini.',
             sekarang: ['Klaim Rp64.000 belum bisa diajukan', 'Tenggat klaim: sisa 3 hari'] } });
  const dijawab = (await k.langkah()).filter((x) => x.jenis === 'hasil_alat' && x.giliran === 2);
  expect(dijawab.map((x) => [x.indeks_panggilan, (x.hasil as { galat: { kode: string } }).galat.kode])).toEqual([[1, 'SATU_JEDA_PER_GILIRAN']]);
});
test('run yang menunggu tidak memanggil model', async () => {
  const k = await kasusUji('A1131', [RENCANA, [MINTA]]);
  await k.maju(); await k.maju();
  expect((await k.maju()).terhenti).toBe('TERKUNCI');
  expect(k.model.permintaan).toHaveLength(2);
});
test('"dipenuhi" sebelum berkas ada ditolak, dan kartu tetap menunggu', async () => {
  const k = await kasusUji('A1131', [RENCANA, [MINTA]]);
  await k.maju(); await k.maju();
  const r = await k.putuskan({ keputusan: 'dipenuhi' });
  expect([r.status, (await r.json()).galat.kode]).toEqual([422, 'BUKTI_BELUM_ADA']);
  expect((await k.kartu())!.status).toBe('menunggu');
});
test('setelah foto ada, "dipenuhi" menjawab agen dan run berjalan lagi', async () => {
  const k = await kasusUji('A1131', [RENCANA, [MINTA]]);
  await k.maju(); await k.maju();
  await tambahBukti(k.l.db, { toko_id: k.toko.id, nomor_pesanan: 'A1131', jenis: 'foto_paket', nama_berkas: 'paket-1.jpg',
    tipe_mime: 'image/jpeg', ukuran_byte: 1, aset_statis: '/contoh/paket-1.jpg', sumber: 'contoh' });
  const r = await k.putuskan({ keputusan: 'dipenuhi' });
  expect(await r.json()).toMatchObject({ persetujuan: { status: 'dipenuhi' }, run: { status: 'berjalan' }, kasus: { status: 'terbuka' } });
  expect(await k.hasilTerakhir()).toMatchObject({ nama_alat: 'minta_bukti', status_hasil: 'ok', giliran: 2, indeks_panggilan: 0,
    hasil: { status: 'dipenuhi', bukti: [{ jenis: 'foto_paket', nama_berkas: 'paket-1.jpg' }] } });
});
test('"tidak_tersedia" menjawab agen beserta alasannya', async () => {
  const k = await kasusUji('A1131', [RENCANA, [MINTA]]);
  await k.maju(); await k.maju();
  await k.putuskan({ keputusan: 'tidak_tersedia', alasan: 'Tidak sempat memotret.' });
  expect(await k.hasilTerakhir()).toMatchObject({ status_hasil: 'ok', hasil: { status: 'tidak_tersedia', alasan: 'Tidak sempat memotret.' } });
  expect((await k.run()).status).toBe('berjalan');
});
test('jenis yang tidak bisa diunggah ditolak, dan bukti yang sudah ada tidak menjeda', async () => {
  const a = await kasusUji('A1131', [RENCANA, [{ ...MINTA, argumen: { ...MINTA.argumen, jenis: ['resi'] } }]]);
  await a.maju(); await a.maju();
  expect(await a.hasilTerakhir()).toMatchObject({ status_hasil: 'galat', hasil: { galat: { kode: 'BUKTI_TIDAK_BISA_DIMINTA' } } });
  const b = await kasusUji('A1128', [RENCANA, [MINTA]]);
  await b.maju();
  expect((await b.maju()).status).toBe('berjalan');
  expect(await b.hasilTerakhir()).toMatchObject({ status_hasil: 'ok', hasil: { status: 'sudah_ada' } });
  expect(await b.kartu()).toBeNull();
});
test('satu pemanggilan hanya bisa dijawab sekali', async () => {
  const k = await kasusUji('A1131', [RENCANA, [MINTA]]);
  await k.maju(); await k.maju();
  const jawab = () => jawabTertunda(k.l, (await k.run()).id, { giliran: 2, indeks: 0 }, { status_hasil: 'ok', hasil: { status: 'tidak_tersedia' } });
  const [satu, dua] = [await jawab(), await jawab()];
  expect([satu, dua]).toEqual([true, false]);
  expect((await k.langkah()).filter((x) => x.jenis === 'hasil_alat' && x.giliran === 2)).toHaveLength(1);
});
test('keputusan yang salah jenis dan keputusan kedua ditolak', async () => {
  const k = await kasusUji('A1131', [RENCANA, [MINTA]]);
  await k.maju(); await k.maju();
  const id = (await k.kartu())!.id;
  const salah = await k.putuskan({ keputusan: 'setujui' });
  expect([salah.status, (await salah.json()).galat.kode]).toEqual([422, 'KEPUTUSAN_TIDAK_BERLAKU']);
  await k.putuskan({ keputusan: 'tidak_tersedia' });
  await expect(putuskan(k.l, k.toko, id, { keputusan: 'tidak_tersedia' })).rejects.toMatchObject({ status: 409, kode: 'SUDAH_DIPUTUSKAN' });
});
```

- [ ] **Step 2: Tulis uji yang gagal di `tests/app/api/keputusan.test.ts`**

```ts
test('tanpa sesi dijawab 401, kartu toko lain 404, badan tak dikenal 422', async () => {
  // siapkan: kartu permintaan bukti milik toko A
  kukiTiruan.kosongkan();
  expect((await POST(permintaan(idKartu, { keputusan: 'tidak_tersedia' }), ctx(idKartu))).status).toBe(401);
  masukSebagai(tokoB);
  const lain = await POST(permintaan(idKartu, { keputusan: 'tidak_tersedia' }), ctx(idKartu));
  expect([lain.status, (await lain.json()).galat.kode]).toEqual([404, 'TIDAK_DITEMUKAN']);
  masukSebagai(tokoA);
  const ngawur = await POST(permintaan(idKartu, { keputusan: 'hapus_semua' }), ctx(idKartu));
  expect([ngawur.status, (await ngawur.json()).galat.kode]).toEqual([422, 'BADAN_TIDAK_SAH']);
});
```

- [ ] **Step 3: Jalankan, pastikan gagal**

Run: `npx vitest run tests/agen/minta-bukti.test.ts tests/app/api/keputusan.test.ts`
Expected: FAIL karena modul belum ada.

- [ ] **Step 4: Tulis `jawab-tertunda.ts`, `repo-persetujuan.ts`, `bangunKartuBukti`, dan alat `minta_bukti`.** Aturannya ada di `04-spesifikasi-agen.md` bagian 3, 4, dan catatan argumen bagian 6. `jawabTertunda` menangkap pelanggaran indeks unik `(run_id, giliran, indeks_panggilan)` dan mengembalikan `false`.

- [ ] **Step 5: Ubah `majukanRun`** supaya hasil `jeda` menulis semuanya dalam satu transaksi: baris `persetujuan`, galat `SATU_JEDA_PER_GILIRAN` untuk pemanggilan sesudahnya, dan status run yang baru.

- [ ] **Step 6: Tulis `src/layanan/keputusan.ts` untuk `dipenuhi` dan `tidak_tersedia`, lalu Route Handler-nya.** Urutan: validasi badan, ambil kartu milik toko, cek jenis, cek bukti (untuk `dipenuhi`), lalu satu transaksi yang diawali `tutupPersetujuan`. Bila `tutupPersetujuan` mengembalikan `false`, lempar 409 `SUDAH_DIPUTUSKAN`.

- [ ] **Step 7: Jalankan, pastikan lulus**

Run: `npm test`
Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat(agen): jeda run untuk permintaan bukti dan jawaban pemilik"
```

---

### Task 6: Validator teks klaim dan `susun_klaim` [inti]

**Files:**
- Create: `src/inti/validator-klaim.ts`, `src/agen/alat/klaim.ts`
- Modify: `src/agen/katalog-alat.ts`, `tests/bantuan/alur.ts`
- Test: `tests/inti/validator-klaim.test.ts`, `tests/agen/susun-klaim.test.ts`

**Interfaces:**
- Consumes: `rupiah`, `RincianNilai`, `ubahStatusKasus` atau pembaruan kasus biasa
- Produces:

```ts
// src/inti/validator-klaim.ts
export function validasiTeksKlaim(teks: string, angkaSah: number[], nilaiWajib: number): { sah: boolean; masalah: string[] };
export function angkaSahKasus(k: Pick<BarisKasus, 'nilai_klaim' | 'rincian_nilai'>): number[];

// tests/bantuan/alur.ts
export const TEKS: string;       // teks klaim sah untuk A1128, sama dengan TEKS di uji validator
export const SUSUN: Naskah[number];   // [{ nama: 'susun_klaim', argumen: { teks: TEKS } }]
export function teksKlaim(nomor: string, nilai: number): string;
// 'Paket pesanan <nomor> tidak sampai ke pembeli. Kami mengajukan ganti rugi <rupiah(nilai)> sesuai ketentuan yang berlaku.'
export function susun(nomor: string, nilai: number): Naskah[number];   // susun_klaim dengan teksKlaim(nomor, nilai)
```

Alat `susun_klaim` berargumen `z.strictObject({ teks: z.string() })`. Sukses: menyimpan `kasus.draf_klaim` dan menjawab `{ tersimpan: true }`. Gagal: galat `TEKS_TIDAK_SAH` dengan `pesan` berisi masalah yang digabung dengan spasi.

Kalimat masalah, dalam urutan ini:
1. `Teks harus 50 sampai 1.500 karakter.`
2. `Jumlah <Rp...> tidak berasal dari perhitungan sistem.` (satu per jumlah yang salah)
3. `Nilai klaim <Rp...> tidak disebut.`

- [ ] **Step 1: Tulis uji yang gagal di `tests/inti/validator-klaim.test.ts`**

```ts
const TEKS = 'Paket pesanan A1128 lewat J&T tidak bergerak di gudang Bekasi sejak 27 November 2026. '
  + 'Kami mengajukan ganti rugi Rp120.000 sesuai ketentuan. Harga barang Rp185.000 dan ongkir Rp12.000. Bukti terlampir.';
const SAH = [120000, 185000, 12000];

test('teks yang hanya memuat angka dari kode lolos', () => {
  expect(validasiTeksKlaim(TEKS, SAH, 120000)).toEqual({ sah: true, masalah: [] });
});
test('angka karangan ditolak dan disebut', () => {
  expect(validasiTeksKlaim(TEKS.replace('Rp120.000', 'Rp500.000'), SAH, 120000)).toEqual({ sah: false, masalah: [
    'Jumlah Rp500.000 tidak berasal dari perhitungan sistem.', 'Nilai klaim Rp120.000 tidak disebut.'] });
});
test.each(['Rp120.000', 'Rp 120.000', 'Rp120000', 'rp120.000'])('penulisan %s terbaca sebagai 120000', (tulisan) => {
  expect(validasiTeksKlaim(TEKS.replace('Rp120.000', tulisan), SAH, 120000).sah).toBe(true);
});
test('batas panjang', () => {
  expect(validasiTeksKlaim('Ganti rugi Rp120.000.', SAH, 120000).masalah).toEqual(['Teks harus 50 sampai 1.500 karakter.']);
  expect(validasiTeksKlaim(TEKS + ' x'.repeat(700), SAH, 120000).masalah).toEqual(['Teks harus 50 sampai 1.500 karakter.']);
});
test('angka tanpa Rp tidak diperiksa (batas yang disadari)', () => {
  expect(validasiTeksKlaim(TEKS + ' Nomor rak 5000.', SAH, 120000).sah).toBe(true);
});
test('angka sah diambil dari rincian nilai kasus', () => {
  expect(angkaSahKasus({ nilai_klaim: 120000, rincian_nilai: { rumus: 'tanpa_asuransi', nilai: 120000, ongkir: 12000,
    harga_barang: 185000, pengali_ongkir: 10, plafon: 1000000, pembatas: 'pengali_ongkir' } }).sort()).toEqual([12000, 120000, 185000]);
});
```

- [ ] **Step 2: Tulis uji yang gagal di `tests/agen/susun-klaim.test.ts`**

```ts
test('teks sah disimpan sebagai draf', async () => {
  const k = await kasusUji('A1128', [RENCANA, SUSUN]);
  await k.maju(); await k.maju();
  expect((await k.kasus()).draf_klaim).toBe(TEKS);
  expect(await k.hasilTerakhir()).toMatchObject({ status_hasil: 'ok', hasil: { tersimpan: true } });
});
test('teks berangka karangan ditolak dan draf tidak berubah', async () => {
  const k = await kasusUji('A1128', [RENCANA, [{ nama: 'susun_klaim', argumen: { teks: TEKS.replace('Rp120.000', 'Rp900.000') } }]]);
  await k.maju(); await k.maju();
  expect((await k.kasus()).draf_klaim).toBeNull();
  expect(await k.hasilTerakhir()).toMatchObject({ status_hasil: 'galat', hasil: { galat: { kode: 'TEKS_TIDAK_SAH' } } });
  expect((await k.run()).status).toBe('berjalan');
});
```

- [ ] **Step 3: Jalankan, pastikan gagal**

Run: `npx vitest run tests/inti/validator-klaim.test.ts tests/agen/susun-klaim.test.ts`
Expected: FAIL karena modul belum ada.

- [ ] **Step 4: Tulis validator dan alat `susun_klaim`.** Pola jumlah rupiah: `/rp\s?(\d{1,3}(?:\.\d{3})+|\d+)/gi`.

- [ ] **Step 5: Jalankan, pastikan lulus**

Run: `npx vitest run tests/inti tests/agen`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(inti): validator teks klaim dan alat susun_klaim"
```

---

### Task 7: Gerbang, kartu, dan `ajukan_klaim` [inti]

**Files:**
- Create: `src/inti/gerbang.ts`, `src/layanan/repo-catatan-aksi.ts`
- Modify: `src/inti/tipe.ts`, `src/inti/kartu.ts`, `src/agen/pelaksana.ts`, `src/agen/alat/klaim.ts`, `src/agen/katalog-alat.ts`, `tests/bantuan/alur.ts`
- Test: `tests/inti/gerbang.test.ts`, `tests/inti/kartu.test.ts`, `tests/agen/ajukan-klaim.test.ts`

**Interfaces:**
- Consumes: `KeadaanBukti`, `buktiLengkap`, `sudahLewat`, `AksiBerpagar`, `buatPersetujuan`, `HasilPelaksanaan`, `rupiah`, `namaJasaKirim`
- Produces:

```ts
// src/inti/tipe.ts
export type DrafMandat = { jenis_kasus: 'paket_hilang'[]; aksi_agen: AksiMandat;
                           syarat: Syarat; keputusan: KeputusanMandat };
export type KodeTolak = 'AKSI_TIDAK_SESUAI_TAHAP' | 'TENGGAT_LEWAT' | 'BUKTI_TIDAK_LENGKAP';
export type KodeIzin = 'MENYANGKUT_PEMBELI' | 'BUKTI_MERAGUKAN' | 'TIDAK_BISA_DIMANDATKAN' | 'MANDAT_WAJIB_IZIN' | 'TANPA_MANDAT';

// src/inti/gerbang.ts : tipe KonteksGerbang dan HasilGerbang persis seperti 04-spesifikasi-agen.md bagian 7
export function putuskanGerbang(k: KonteksGerbang): HasilGerbang;

// src/inti/kartu.ts
export function bangunKartu(p: { aksi: AksiBerpagar; sekarang: Date; bukti: KeadaanBukti[];
  kasus: Pick<BarisKasus, 'jenis' | 'nomor_pesanan' | 'jasa_kirim' | 'nilai_klaim' | 'rincian_nilai' | 'nilai_ditawarkan' | 'draf_klaim'>;
  argumen: { alasan: string; teks?: string; keputusan?: 'terima' | 'tolak'; alasan_tanggapan?: string } }): Kartu;

// src/layanan/repo-catatan-aksi.ts (hanya tambah dan baca)
export function catatAksi(tx: Db, b: typeof catatanAksi.$inferInsert): Promise<void>;
export function daftarCatatanAksi(db: Db, tokoId: string, kasusId?: string): Promise<(typeof catatanAksi.$inferSelect)[]>;

// src/agen/pelaksana.ts
export function konteksGerbang(l: Lingkungan, k: KonteksRun, aksi: AksiBerpagar): Promise<KonteksGerbang>;
export function jalankanAksiBerpagar(l: Lingkungan, k: KonteksRun, p: PanggilanAlat, argumenAkhir: unknown,
  pemutus: { oleh: 'pemilik'; persetujuan_id: string } | { oleh: 'mandat'; mandat_id: string }): Promise<HasilPelaksanaan>;

// tests/bantuan/alur.ts
export const AJUKAN: Naskah[number];     // [{ nama: 'ajukan_klaim', argumen: { alasan: 'Pelacakan berhenti 4 hari di gudang Bekasi.' } }]
export function sampaiKartu(nomor: string, lanjutan?: Naskah): Promise<KasusUji>;   // naskah [RENCANA, SUSUN, AJUKAN, ...lanjutan], tiga kali maju
```

Lingkup gerbang di fase ini: pemeriksaan nomor 1, 2, 4, 5, 6, 7, dan 10. Nomor 3, 8, dan 9 (yang membaca `mandatAktif`) ditambahkan di fase 3, dan sampai saat itu `konteksGerbang` mengisi `mandatAktif` dengan larik kosong.

Templat kartu `ajukan_klaim` untuk paket hilang:

| Bagian | Isi |
|---|---|
| `judul` | `Ajukan klaim paket hilang, pesanan <nomor>` |
| `sekarang` | `Barang <harga> tidak sampai`, `Dana ke Anda: Rp0` |
| `jika_disetujui` | `Klaim <nilai> diajukan ke <jasa kirim> lewat PasarSim` |
| `rumus`, pembatas `pengali_ongkir` | `10 x ongkir <ongkir> = <nilai>, lebih rendah daripada harga barang <harga>` |
| `rumus`, pembatas `harga_barang` | `Sebesar harga barang <harga>, lebih rendah daripada 10 x ongkir <ongkir>` |
| `rumus`, pembatas `plafon` | `Dibatasi plafon <plafon>` |
| `rumus`, berasuransi | `Berasuransi: sebesar harga barang <harga>` |
| `teks_klaim` | `argumen.teks` bila ada, selain itu `kasus.draf_klaim` |

- [ ] **Step 1: Tulis uji yang gagal di `tests/inti/gerbang.test.ts`**

```ts
const T = new Date('2026-12-03T09:00:00+07:00');
const ada = (jenis: JenisBukti, wajib = true, ubah = {}): KeadaanBukti => ({ jenis, wajib, ada: true, meragukan: false, ...ubah });
const LENGKAP = [ada('resi'), ada('detail_pesanan'), ada('foto_paket'), ada('video_kemas', false, { ada: false })];
const k = (ubah: Partial<KonteksGerbang> = {}, kasus: Partial<KonteksGerbang['kasus']> = {}): KonteksGerbang => ({
  aksi: 'ajukan_klaim', sekarang: new Date(T.getTime() - 3_600_000), bukti: LENGKAP, mandatAktif: [], ...ubah,
  kasus: { jenis: 'paket_hilang', status: 'terbuka', nilai_klaim: 120000, nilai_ditawarkan: null, tenggat: T, ...kasus } });

test('tanpa mandat, aksi yang sah meminta izin', () => {
  expect(putuskanGerbang(k())).toEqual({ hasil: 'minta_izin', alasan: 'TANPA_MANDAT' });
});
test('tepat di tenggat masih boleh, satu milidetik sesudahnya ditolak', () => {
  expect(putuskanGerbang(k({ sekarang: T })).hasil).toBe('minta_izin');
  expect(putuskanGerbang(k({ sekarang: new Date(T.getTime() + 1) }))).toEqual({ hasil: 'tolak', alasan: 'TENGGAT_LEWAT' });
});
test('bukti wajib yang kurang menolak, bukti pilihan yang kurang tidak', () => {
  const kurang = LENGKAP.map((b) => (b.jenis === 'foto_paket' ? { ...b, ada: false } : b));
  expect(putuskanGerbang(k({ bukti: kurang }))).toEqual({ hasil: 'tolak', alasan: 'BUKTI_TIDAK_LENGKAP' });
  expect(putuskanGerbang(k()).hasil).toBe('minta_izin');     // video_kemas memang tidak ada
});
test('bukti wajib yang meragukan menaikkan ke pemilik', () => {
  const ragu = LENGKAP.map((b) => (b.jenis === 'foto_paket' ? { ...b, meragukan: true } : b));
  expect(putuskanGerbang(k({ bukti: ragu }))).toEqual({ hasil: 'minta_izin', alasan: 'BUKTI_MERAGUKAN' });
});
test.each([
  ['ajukan_klaim', 'paket_hilang', 'diajukan', 'tolak', 'AKSI_TIDAK_SESUAI_TAHAP'],
  ['ajukan_klaim', 'retur', 'terbuka', 'tolak', 'AKSI_TIDAK_SESUAI_TAHAP'],
  ['terima_kompensasi_sebagian', 'paket_hilang', 'terbuka', 'tolak', 'AKSI_TIDAK_SESUAI_TAHAP'],
  ['terima_kompensasi_sebagian', 'paket_hilang', 'ditawar_sebagian', 'minta_izin', 'TANPA_MANDAT'],
  ['ajukan_banding', 'paket_hilang', 'ditolak', 'minta_izin', 'TIDAK_BISA_DIMANDATKAN'],
  ['ajukan_banding', 'paket_hilang', 'terbuka', 'tolak', 'AKSI_TIDAK_SESUAI_TAHAP'],
  ['tutup_kasus_tanpa_hasil', 'paket_hilang', 'ditolak', 'minta_izin', 'TANPA_MANDAT'],
  ['tutup_kasus_tanpa_hasil', 'paket_hilang', 'diajukan', 'tolak', 'AKSI_TIDAK_SESUAI_TAHAP'],
  ['tanggapi_retur', 'retur', 'terbuka', 'minta_izin', 'MENYANGKUT_PEMBELI'],
  ['tanggapi_retur', 'paket_hilang', 'terbuka', 'tolak', 'AKSI_TIDAK_SESUAI_TAHAP'],
] as const)('%s pada %s berstatus %s: %s %s', (aksi, jenis, status, hasil, alasan) => {
  expect(putuskanGerbang(k({ aksi }, { jenis, status }))).toEqual({ hasil, alasan });
});
test('urutan: tahap salah menang atas tenggat lewat, tenggat lewat menang atas bukti kurang', () => {
  const lewat = { sekarang: new Date(T.getTime() + 1), bukti: [] as KeadaanBukti[] };
  expect(putuskanGerbang(k(lewat, { status: 'diajukan' })).alasan).toBe('AKSI_TIDAK_SESUAI_TAHAP');
  expect(putuskanGerbang(k({ ...lewat, bukti: [ada('foto_paket', true, { ada: false })] })).alasan).toBe('TENGGAT_LEWAT');
});
test('tenggat hanya berlaku untuk ajukan_klaim dan tanggapi_retur', () => {
  const lewat = { sekarang: new Date(T.getTime() + 1) };
  expect(putuskanGerbang(k({ ...lewat, aksi: 'tutup_kasus_tanpa_hasil' })).hasil).toBe('minta_izin');
  expect(putuskanGerbang(k({ ...lewat, aksi: 'tanggapi_retur' }, { jenis: 'retur' })).alasan).toBe('TENGGAT_LEWAT');
});
```

- [ ] **Step 2: Tulis uji yang gagal di `tests/inti/kartu.test.ts`**

```ts
test('kartu ajukan_klaim memuat angka dari kode dan alasan dari agen', () => {
  expect(bangunKartu({ aksi: 'ajukan_klaim', sekarang: T0, bukti: LENGKAP, argumen: { alasan: 'Pelacakan berhenti 4 hari di gudang Bekasi.' },
    kasus: { jenis: 'paket_hilang', nomor_pesanan: ['A1128'], jasa_kirim: 'jnt', nilai_klaim: 120000, nilai_ditawarkan: null, draf_klaim: TEKS,
             rincian_nilai: { rumus: 'tanpa_asuransi', nilai: 120000, ongkir: 12000, harga_barang: 185000, pengali_ongkir: 10, plafon: 1000000, pembatas: 'pengali_ongkir' } },
  })).toEqual({
    judul: 'Ajukan klaim paket hilang, pesanan A1128',
    sekarang: ['Barang Rp185.000 tidak sampai', 'Dana ke Anda: Rp0'],
    jika_disetujui: ['Klaim Rp120.000 diajukan ke J&T lewat PasarSim'],
    rumus: '10 x ongkir Rp12.000 = Rp120.000, lebih rendah daripada harga barang Rp185.000',
    bukti: LENGKAP.map(({ jenis, wajib, ada, meragukan }) => ({ jenis, wajib, ada, meragukan })),
    teks_klaim: TEKS, alasan_agen: 'Pelacakan berhenti 4 hari di gudang Bekasi.' });
});
test('rumus pesanan berasuransi', () => {
  // kasus A1124: rumus 'dengan_asuransi', nilai 450000, harga_barang 450000
  expect(kartuA1124.rumus).toBe('Berasuransi: sebesar harga barang Rp450.000');
});
```

- [ ] **Step 3: Tulis uji yang gagal di `tests/agen/ajukan-klaim.test.ts`**

```ts
test('tanpa draf: ditolak sebelum gerbang dipanggil', async () => {
  const k = await kasusUji('A1128', [RENCANA, AJUKAN]);
  await k.maju(); await k.maju();
  expect(await k.hasilTerakhir()).toMatchObject({ status_hasil: 'galat', hasil: { galat: { kode: 'DRAF_BELUM_ADA' } } });
  expect((await k.langkah()).filter((x) => x.gerbang !== null)).toHaveLength(0);
});
test('dengan draf dan tanpa mandat: kartu izin dibuat dan belum ada yang dikirim ke pasar', async () => {
  const k = await sampaiKartu('A1128');
  expect((await k.run()).status).toBe('menunggu_manusia');
  expect((await k.langkah()).at(-1)).toMatchObject({ jenis: 'catatan', giliran: 3, indeks_panggilan: 0,
    gerbang: { hasil: 'minta_izin', alasan: 'TANPA_MANDAT' } });
  expect(await k.kartu()).toMatchObject({ jenis: 'izin', aksi: 'ajukan_klaim', alasan_gerbang: 'TANPA_MANDAT',
    argumen: { alasan: 'Pelacakan berhenti 4 hari di gudang Bekasi.' },
    kartu: { judul: 'Ajukan klaim paket hilang, pesanan A1128', teks_klaim: TEKS } });
  expect(await k.kasus()).toMatchObject({ status: 'terbuka', id_klaim_sim: null });
  expect(await k.catatanAksi()).toEqual([]);
});
test('bukti wajib kurang: ditolak pelaksana dan run tetap berjalan', async () => {
  const k = await kasusUji('A1131', [RENCANA, susun('A1131', 64000), AJUKAN]);   // TEKS memuat angka A1128, jadi tidak sah di sini
  for (let i = 0; i < 3; i++) await k.maju();
  expect((await k.kasus()).draf_klaim).toBe(teksKlaim('A1131', 64000));
  expect(await k.hasilTerakhir()).toMatchObject({ status_hasil: 'ditolak_pelaksana', hasil: { galat: { kode: 'BUKTI_TIDAK_LENGKAP' } } });
  expect((await k.run()).status).toBe('berjalan');
  expect(await k.kartu()).toBeNull();
});
test('model tidak bisa menyelipkan nilai klaim', async () => {
  const k = await kasusUji('A1128', [RENCANA, SUSUN, [{ nama: 'ajukan_klaim', argumen: { alasan: 'Pelacakan berhenti lama.', nilai: 999999 } }]]);
  for (let i = 0; i < 3; i++) await k.maju();
  expect(await k.hasilTerakhir()).toMatchObject({ status_hasil: 'galat', hasil: { galat: { kode: 'ARGUMEN_TIDAK_SAH' } } });
});
```

- [ ] **Step 4: Jalankan, pastikan gagal**

Run: `npx vitest run tests/inti/gerbang.test.ts tests/inti/kartu.test.ts tests/agen/ajukan-klaim.test.ts`
Expected: FAIL karena modul belum ada.

- [ ] **Step 5: Tulis `putuskanGerbang`** mengikuti tabel sepuluh pemeriksaan di `04-spesifikasi-agen.md` bagian 7, berurutan, tanpa nomor 3, 8, dan 9.

- [ ] **Step 6: Tulis `bangunKartu`, `catatAksi`, `konteksGerbang`, dan alat `ajukan_klaim`.** Di `laksanakan`, alat berpagar melewati urutan ini: prasyarat alat (`DRAF_BELUM_ADA`), gerbang, lalu menurut hasilnya: `tolak` dijawab `ditolak_pelaksana`, `minta_izin` menulis catatan gerbang dan kartu lalu menjeda. Cabang `jalankan` dan `abaikan` ditulis di fase 3.

- [ ] **Step 7: Tulis `jalankanAksiBerpagar` untuk `ajukan_klaim`** dengan urutan tulis di `04-spesifikasi-agen.md` bagian 4: `l.pasar.ajukanKlaim` dengan `kunci_idempotensi = "<id kasus>:klaim"`, `nilai_diminta = kasus.nilai_klaim`, teks dari argumen akhir atau draf, bukti berupa berkas terbaru tiap jenis yang ada, lalu satu transaksi (kasus `terbuka` ke `diajukan` dengan `tenggat = null`, `catatan_aksi`, run `menunggu_pihak_luar`). Fungsi ini belum punya pemanggil sampai Task 8.

- [ ] **Step 8: Jalankan, pastikan lulus**

Run: `npm test`
Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat(inti): gerbang aksi, kartu persetujuan, dan alat ajukan_klaim"
```

---

### Task 8: Keputusan izin dan kartu perbandingan [inti]

**Files:**
- Modify: `src/layanan/keputusan.ts`, `tests/bantuan/alur.ts`
- Create: `src/komponen/recourse/kartu-persetujuan.tsx`, `src/komponen/recourse/kartu-bukti.tsx`
- Test: `tests/layanan/keputusan-izin.test.ts`

**Interfaces:**
- Consumes: `putuskan`, `tutupPersetujuan`, `jawabTertunda` (Task 5), `putuskanGerbang`, `konteksGerbang`, `jalankanAksiBerpagar`, `catatAksi` (Task 7), `validasiTeksKlaim`, `angkaSahKasus` (Task 6), `alatDitolakPemilik` (fase 1), `sinkronkanToko`, `akhiriRun`
- Produces:

```ts
// src/layanan/keputusan.ts (tambahan)
export const BISA_DIUBAH: Record<AksiBerpagar, string[]>;   // ajukan_klaim: ['teks'], ajukan_banding: ['teks'],
                                                            // tanggapi_retur: ['keputusan', 'alasan_tanggapan'], dua lainnya: []
// tests/bantuan/alur.ts
export function sampaiDiajukan(nomor: string, lanjutan?: Naskah): Promise<KasusUji>;   // sampaiKartu lalu putuskan({ keputusan: 'setujui' })
```

Urutan kerja `setujui` dan `ubah` (`03-kontrak-api.md` bagian A.5):
1. Untuk `ubah`: tolak 422 `TIDAK_ADA_YANG_BISA_DIUBAH` bila aksinya tidak punya kunci, tolak 422 `BADAN_TIDAK_SAH` bila ada kunci di luar daftar, dan validasi teks (422 `TEKS_TIDAK_SAH`).
2. Panggil gerbang lagi dengan jam simulasi dan bukti saat ini. Hasil `tolak` beralasan `TENGGAT_LEWAT`: kartu menjadi `kedaluwarsa`, `sinkronkanToko` dijalankan, lalu 409 `TENGGAT_LEWAT`. Hasil `tolak` lainnya: kartu `kedaluwarsa`, agen dijawab `ditolak_pelaksana` dengan kode itu, lalu 409 berkode sama.
3. `jalankanAksiBerpagar` dengan pemutus pemilik. Transaksinya diawali `tutupPersetujuan`. Bila itu `false`: batalkan transaksi, 409 `SUDAH_DIPUTUSKAN`.

Urutan kerja `tolak`: satu transaksi berisi `tutupPersetujuan(..., 'ditolak')`, `catatan_aksi` berkeputusan `ditolak_pemilik`, dan jawaban `{ status: 'ditolak_pemilik', alasan }`. Bila alat itu sudah pernah ditolak di run ini (`alatDitolakPemilik` sebelum jawaban baru ditulis), run diakhiri dengan `DIHENTIKAN_PEMILIK`.

- [ ] **Step 1: Tulis uji yang gagal di `tests/layanan/keputusan-izin.test.ts`**

```ts
test('setujui: klaim masuk PasarSim senilai hitungan kode, run pindah menunggu pasar', async () => {
  const k = await sampaiKartu('A1128');
  const r = await k.putuskan({ keputusan: 'setujui' });
  expect(await r.json()).toMatchObject({ persetujuan: { status: 'disetujui' }, kasus: { status: 'diajukan' }, run: { status: 'menunggu_pihak_luar' } });
  const kasus = await k.kasus();
  expect(kasus.tenggat).toBeNull();
  const klaim = (await k.l.pasar.klaim(kasus.id_klaim_sim!))!;
  expect(klaim).toMatchObject({ nilai_diminta: 120000, teks: TEKS, status: 'menunggu', nomor_pesanan: ['A1128'] });
  expect(klaim.bukti.map((b) => b.jenis).sort()).toEqual(['detail_pesanan', 'foto_paket', 'resi']);
  expect(await k.catatanAksi()).toMatchObject([{ aksi: 'ajukan_klaim', keputusan: 'dijalankan', diputuskan_oleh: 'pemilik', hasil: { id_klaim: klaim.id } }]);
  expect(panggilanTertunda(await k.langkah())).toHaveLength(1);        // dijawab pasar di Task 9
});
test('klik ganda: satu berhasil, satu 409, satu catatan aksi', async () => {
  const k = await sampaiKartu('A1128');
  const [a, b] = await Promise.all([k.putuskan({ keputusan: 'setujui' }), k.putuskan({ keputusan: 'setujui' })]);
  expect([a.status, b.status].sort()).toEqual([200, 409]);
  expect(await k.catatanAksi()).toHaveLength(1);
});
test('proses mati setelah PasarSim menerima: tekan lagi tidak melahirkan klaim kedua', async () => {
  const k = await sampaiKartu('A1128');
  const duluan = await k.l.pasar.ajukanKlaim({ kunci_idempotensi: `${k.kasusId}:klaim`, jenis: 'paket_hilang', nomor_pesanan: ['A1128'],
    nilai_diminta: 120000, teks: TEKS, bukti: [{ jenis: 'resi', nama: 'resi-A1128.json' }] });
  expect((await k.putuskan({ keputusan: 'setujui' })).status).toBe(200);
  expect((await k.kasus()).id_klaim_sim).toBe(duluan.id);
});
test('PasarSim tidak menjawab: 502 dan kartu masih bisa ditekan lagi', async () => {
  const k = await sampaiKartu('A1128');
  vi.spyOn(k.l.pasar, 'ajukanKlaim').mockRejectedValueOnce(Object.assign(new GalatPasar('mati'), { status: 502, kode: 'PASAR_TIDAK_MENJAWAB' }));
  const r = await k.putuskan({ keputusan: 'setujui' });
  expect([r.status, (await r.json()).galat.kode]).toEqual([502, 'PASAR_TIDAK_MENJAWAB']);
  expect((await k.kartu())!.status).toBe('menunggu');
  expect((await k.putuskan({ keputusan: 'setujui' })).status).toBe(200);
});
test('ubah dengan angka karangan ditolak, ubah yang sah mengirim teks pemilik', async () => {
  const k = await sampaiKartu('A1128');
  const buruk = await k.putuskan({ keputusan: 'ubah', argumen: { teks: TEKS.replace('Rp120.000', 'Rp999.000') } });
  expect([buruk.status, (await buruk.json()).galat.kode]).toEqual([422, 'TEKS_TIDAK_SAH']);
  expect((await k.kasus()).status).toBe('terbuka');
  const lain = await k.putuskan({ keputusan: 'ubah', argumen: { nilai: 5 } });
  expect([lain.status, (await lain.json()).galat.kode]).toEqual([422, 'BADAN_TIDAK_SAH']);
  const baru = TEKS + ' Mohon diproses segera.';
  expect(await (await k.putuskan({ keputusan: 'ubah', argumen: { teks: baru } })).json()).toMatchObject({ persetujuan: { status: 'diubah' } });
  const kasus = await k.kasus();
  expect([(await k.l.pasar.klaim(kasus.id_klaim_sim!))!.teks, kasus.draf_klaim]).toEqual([baru, baru]);
  expect((await k.catatanAksi())[0].argumen_akhir).toMatchObject({ teks: baru });
});
test('tolak: agen menerima alasan dan run berjalan lagi', async () => {
  const k = await sampaiKartu('A1128');
  const r = await k.putuskan({ keputusan: 'tolak', alasan: 'Nilainya terlalu kecil.' });
  expect(await r.json()).toMatchObject({ persetujuan: { status: 'ditolak' }, kasus: { status: 'terbuka' }, run: { status: 'berjalan' } });
  expect(await k.hasilTerakhir()).toMatchObject({ nama_alat: 'ajukan_klaim', status_hasil: 'ditolak_pemilik',
    hasil: { status: 'ditolak_pemilik', alasan: 'Nilainya terlalu kecil.' } });
  expect(await k.catatanAksi()).toMatchObject([{ keputusan: 'ditolak_pemilik', diputuskan_oleh: 'pemilik' }]);
});
test('penolakan kedua untuk alat yang sama menghentikan run, kasus tetap terbuka', async () => {
  const k = await sampaiKartu('A1128', [AJUKAN]);
  await k.putuskan({ keputusan: 'tolak', alasan: 'Nilainya terlalu kecil.' });
  await k.maju();
  await k.putuskan({ keputusan: 'tolak', alasan: 'Tetap tidak.' });
  expect(await k.run()).toMatchObject({ status: 'selesai', alasan_akhir: 'DIHENTIKAN_PEMILIK' });
  expect((await k.kasus()).status).toBe('terbuka');
});
test('jam melewati tenggat saat kartu menunggu: 409, kartu kedaluwarsa, kasus hangus', async () => {
  const k = await sampaiKartu('A1128');
  for (let i = 0; i < 3; i++) await k.panel.majuJam();              // tenggat A1128 adalah T0 + 48 jam
  const idKartu = (await k.kartu())!.id;
  const r = await k.putuskan({ keputusan: 'setujui' });
  expect([r.status, (await r.json()).galat.kode]).toEqual([409, 'TENGGAT_LEWAT']);
  expect((await persetujuanMilik(k.l.db, k.toko.id, idKartu)).status).toBe('kedaluwarsa');
  expect(await k.kasus()).toMatchObject({ status: 'hangus', id_klaim_sim: null });
  expect(await k.run()).toMatchObject({ status: 'selesai', alasan_akhir: 'TENGGAT_LEWAT' });
  expect(await k.catatanAksi()).toEqual([]);
});
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run tests/layanan/keputusan-izin.test.ts`
Expected: FAIL karena `putuskan` menjawab `KEPUTUSAN_TIDAK_BERLAKU` untuk `setujui`.

- [ ] **Step 3: Tulis cabang `setujui`, `ubah`, dan `tolak` di `putuskan`** mengikuti urutan kerja di bagian Interfaces.

- [ ] **Step 4: Lengkapi langkah 6 sinkronisasi** (`04-spesifikasi-agen.md` bagian 12): saat kasus `terbuka` melewati tenggat, tandai kartu yang menunggu sebagai `kedaluwarsa` dan jawab pemanggilan tertunda dengan `{ galat: { kode: 'TENGGAT_LEWAT' } }` berstatus `ditolak_pelaksana`, sebelum run diakhiri.

- [ ] **Step 5: Jalankan, pastikan lulus**

Run: `npm test`
Expected: PASS.

- [ ] **Step 6: Tulis `kartu-persetujuan.tsx` dan `kartu-bukti.tsx`.** Gaya dan tata letak mengikuti konsep "Fokus" (`01-keputusan-teknis.md` bagian 9.4), isinya mengikuti sketsa rancangan bagian 6.3: dua kolom "Sekarang" dan "Jika disetujui", baris rumus, daftar bukti bercentang, teks klaim, "Kenapa agen yakin", lalu tombol "Setujui", "Ubah lalu setujui" (hanya bila `bisa_diubah` tidak kosong), dan "Tolak" (wajib mengisi alasan). Kartu bukti punya tombol "Unggah foto", "Pakai foto contoh", "Sudah saya lengkapi", dan "Bukti tidak tersedia". Semua tombol memanggil API lalu `router.refresh()`, dan menampilkan `pesan` galat bila ditolak. Pasang kedua kartu sementara di dasbor sampai halaman kasus ada di Task 11.

- [ ] **Step 7: Cek dengan tangan di produksi dengan model sungguhan**

Deploy, "Coba demo", tekan "Majukan agen" sampai kartu `A1128` muncul, lalu "Setujui". Buka panel PasarSim.
Expected: kartu memuat Rp120.000 dan rumus 10 x ongkir, dan klaim senilai Rp120.000 terlihat menunggu di panel. Catat teks klaim buatan model di `docs/recourse/hasil-uji-model.md`.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat(recourse): keputusan pemilik atas kartu izin dan kartu perbandingan"
```

---

### Task 9: Tindak lanjut keputusan pasar [inti]

**Files:**
- Modify: `src/layanan/sinkron.ts`, `src/agen/alat/klaim.ts`, `src/agen/pelaksana.ts`, `src/inti/kartu.ts`, `src/agen/katalog-alat.ts`
- Test: `tests/layanan/sinkron-klaim.test.ts`, `tests/agen/tindak-lanjut.test.ts`

**Interfaces:**
- Consumes: `jawabTertunda`, `ubahStatusKasus`, `akhiriRun`, `runHidup`, `KlienPasar` (`klaim`, `pencairan`, `terimaSebagian`, `ajukanBanding`), `validasiTeksKlaim`, `sampaiDiajukan`
- Produces: langkah 5 dan 7 sinkronisasi, lima alat di `KATALOG` (`cek_status_klaim`, `terima_kompensasi_sebagian`, `tutup_kasus_tanpa_hasil`, `ajukan_banding`, `selesaikan_kasus`), dan cabang `jalankanAksiBerpagar` untuk tiga alat berpagar itu

Skema argumen: `terima_kompensasi_sebagian` dan `tutup_kasus_tanpa_hasil` berargumen `{ alasan }`, `ajukan_banding` berargumen `{ teks, alasan }` dengan `teks` divalidasi validator klaim sebelum gerbang, `cek_status_klaim` dan `selesaikan_kasus` tanpa argumen. `alasan` 10 sampai 300 karakter.

Jawaban yang ditulis sinkronisasi dan pelaksana:

| Kejadian | Akibat pada kasus | Jawaban untuk agen |
|---|---|---|
| Klaim `disetujui` | `diajukan` ke `disetujui` | `{ status: 'disetujui', id_klaim, nilai, teks_pihak_luar: { alasan_keputusan } }` |
| Klaim `ditawar_sebagian` | ke `ditawar_sebagian`, `nilai_ditawarkan` terisi | sama, `status: 'ditawar_sebagian'` |
| Klaim `ditolak` | ke `ditolak`, `ditolak_pada` terisi | sama, `status: 'ditolak'`, `nilai: null` |
| Banding `dikabulkan` | `banding` ke `disetujui` | `{ status_banding: 'dikabulkan', nilai, teks_pihak_luar }` |
| Banding `ditolak` | `banding` ke `ditutup`, `alasan_tutup = 'Banding ditolak pasar.'` | `{ status_banding: 'ditolak', nilai: null, teks_pihak_luar }`, run `selesai` dengan `DITUTUP` |
| `terima_kompensasi_sebagian` dijalankan | `ditawar_sebagian` ke `disetujui` | `{ status: 'diterima', nilai }`, langsung |
| `tutup_kasus_tanpa_hasil` dijalankan | ke `ditutup`, `alasan_tutup = argumen.alasan` | `{ status: 'ditutup' }`, run `selesai` dengan `DITUTUP` |
| `selesaikan_kasus`, dana ada | `disetujui` ke `dana_masuk`, `nilai_kembali` terisi | `{ status: 'dana_masuk', nilai_kembali }`, run `selesai` dengan `DANA_MASUK` |

Templat kartu tambahan:

| Aksi | `judul` | `sekarang` | `jika_disetujui` |
|---|---|---|---|
| `terima_kompensasi_sebagian` | `Terima kompensasi sebagian, pesanan <nomor>` | `Klaim Anda <nilai klaim>`, `Pasar menawarkan <tawaran>` | `Menerima <tawaran> dari klaim <nilai klaim> (<persen>%)`, `Kasus selesai setelah dana tercatat` |
| `ajukan_banding` | `Ajukan banding, pesanan <nomor>` | `Klaim <nilai klaim> ditolak pasar` | `Banding dikirim dengan bukti terbaru` |
| `tutup_kasus_tanpa_hasil` | `Tutup kasus tanpa hasil, pesanan <nomor>` | `Nilai klaim <nilai klaim> belum kembali` | `Kasus ditutup dan tidak dikerjakan lagi` |

Persen dibulatkan ke bawah.

- [ ] **Step 1: Tulis uji yang gagal di `tests/layanan/sinkron-klaim.test.ts`**

```ts
const SELESAI = [{ nama: 'selesaikan_kasus', argumen: {} }];

test('pasar menyetujui: agen dijawab, lalu selesaikan_kasus mencatat dana masuk', async () => {
  const k = await sampaiDiajukan('A1128', [SELESAI]);
  await k.panel.majuJam(); await k.sinkron();
  expect((await k.kasus()).status).toBe('disetujui');
  expect(await k.hasilTerakhir()).toMatchObject({ nama_alat: 'ajukan_klaim', status_hasil: 'ok', hasil: { status: 'disetujui', nilai: 120000 } });
  expect((await k.run()).status).toBe('berjalan');
  await k.maju();
  expect(await k.kasus()).toMatchObject({ status: 'dana_masuk', nilai_kembali: 120000 });
  expect(await k.run()).toMatchObject({ status: 'selesai', alasan_akhir: 'DANA_MASUK' });
  expect((await hitungPapan(k.l, k.toko)).uang).toEqual({ ditemukan: 947000, diajukan: 120000, kembali: 120000, hangus: 313000 });
});
test('sinkronisasi berulang tidak menjawab dua kali', async () => {
  const k = await sampaiDiajukan('A1128');
  await k.panel.majuJam(); await k.sinkron();
  expect(await k.sinkron()).toMatchObject({ kasus_baru: 0, kasus_berubah: 0 });
  expect((await k.langkah()).filter((x) => x.jenis === 'hasil_alat' && x.nama_alat === 'ajukan_klaim')).toHaveLength(1);
});
test('alasan penolakan pasar sampai ke agen sebagai teks pihak luar', async () => {
  const k = await sampaiDiajukan('A1128');
  await k.panel.putuskanKlaim({ hasil: 'tolak', alasan: 'Foto paket tidak jelas.' }); await k.sinkron();
  expect((await k.kasus()).status).toBe('ditolak');
  expect((await k.kasus()).ditolak_pada).not.toBeNull();
  expect(await k.hasilTerakhir()).toMatchObject({ hasil: { status: 'ditolak', nilai: null, teks_pihak_luar: { alasan_keputusan: 'Foto paket tidak jelas.' } } });
});
test('dana yang belum tercatat membuat selesaikan_kasus menunggu, lalu sinkronisasi menuntaskannya', async () => {
  const k = await sampaiDiajukan('A1128', [SELESAI]);
  await k.panel.majuJam(); await k.sinkron();
  const mata = vi.spyOn(k.l.pasar, 'pencairan').mockResolvedValue([]);
  expect((await k.maju()).status).toBe('menunggu_pihak_luar');
  mata.mockRestore();
  await k.sinkron();
  expect(await k.kasus()).toMatchObject({ status: 'dana_masuk', nilai_kembali: 120000 });
  expect(await k.hasilTerakhir()).toMatchObject({ nama_alat: 'selesaikan_kasus', hasil: { status: 'dana_masuk', nilai_kembali: 120000 } });
});
test('kasus disetujui tanpa run hidup tetap ditandai dana masuk', async () => {
  const k = await sampaiDiajukan('A1128');
  await k.panel.majuJam(); await k.sinkron();
  await akhiriRun(k.l.db, (await k.run()).id, 'gagal', 'GALAT_MODEL', 'Dihentikan untuk uji.');
  await k.sinkron();
  expect(await k.kasus()).toMatchObject({ status: 'dana_masuk', nilai_kembali: 120000 });
});
test('tenggat lewat saat menunggu bukti: kartu kedaluwarsa dan agen dijawab TENGGAT_LEWAT', async () => {
  const k = await kasusUji('A1131', [RENCANA, [{ nama: 'minta_bukti', argumen: { jenis: ['foto_paket'], alasan: 'Foto paket wajib untuk klaim ini.' } }]]);
  await k.maju(); await k.maju();
  const idKartu = (await k.kartu())!.id;
  for (let i = 0; i < 4; i++) await k.panel.majuJam();              // tenggat A1131 adalah T0 + 72 jam
  await k.sinkron();
  expect((await persetujuanMilik(k.l.db, k.toko.id, idKartu)).status).toBe('kedaluwarsa');
  expect(await k.hasilTerakhir()).toMatchObject({ status_hasil: 'ditolak_pelaksana', hasil: { galat: { kode: 'TENGGAT_LEWAT' } } });
  expect([(await k.kasus()).status, (await k.run()).alasan_akhir]).toEqual(['hangus', 'TENGGAT_LEWAT']);
});
```

- [ ] **Step 2: Tulis uji yang gagal di `tests/agen/tindak-lanjut.test.ts`**

```ts
const TERIMA = [{ nama: 'terima_kompensasi_sebagian', argumen: { alasan: 'Tawaran separuh nilai klaim.' } }];
const BANDING = [{ nama: 'ajukan_banding', argumen: { teks: TEKS, alasan: 'Foto paket sudah terlampir dan jelas.' } }];
const TUTUP = [{ nama: 'tutup_kasus_tanpa_hasil', argumen: { alasan: 'Bukti tidak tersedia, klaim tidak bisa dilanjutkan.' } }];

test('tawaran sebagian: kartu terima kompensasi, lalu dana masuk senilai tawaran', async () => {
  const k = await sampaiDiajukan('A1128', [TERIMA, [{ nama: 'selesaikan_kasus', argumen: {} }]]);
  await k.panel.putuskanKlaim({ hasil: 'sebagian', nilai: 60000 }); await k.sinkron();
  expect(await k.kasus()).toMatchObject({ status: 'ditawar_sebagian', nilai_ditawarkan: 60000 });
  await k.maju();
  expect(await k.kartu()).toMatchObject({ aksi: 'terima_kompensasi_sebagian', alasan_gerbang: 'TANPA_MANDAT', kartu: {
    judul: 'Terima kompensasi sebagian, pesanan A1128', sekarang: ['Klaim Anda Rp120.000', 'Pasar menawarkan Rp60.000'],
    jika_disetujui: ['Menerima Rp60.000 dari klaim Rp120.000 (50%)', 'Kasus selesai setelah dana tercatat'] } });
  const tak = await k.putuskan({ keputusan: 'ubah', argumen: {} });
  expect([tak.status, (await tak.json()).galat.kode]).toEqual([422, 'TIDAK_ADA_YANG_BISA_DIUBAH']);
  await k.putuskan({ keputusan: 'setujui' });
  expect(await k.hasilTerakhir()).toMatchObject({ nama_alat: 'terima_kompensasi_sebagian', status_hasil: 'ok', hasil: { status: 'diterima', nilai: 60000 } });
  expect([(await k.kasus()).status, (await k.run()).status]).toEqual(['disetujui', 'berjalan']);
  await k.maju();
  expect(await k.kasus()).toMatchObject({ status: 'dana_masuk', nilai_kembali: 60000 });
});
test('ditolak, banding selalu minta izin, lalu banding dikabulkan', async () => {
  const k = await sampaiDiajukan('A1128', [BANDING]);
  await k.panel.putuskanKlaim({ hasil: 'tolak', alasan: 'Foto paket tidak jelas.' }); await k.sinkron();
  await k.maju();
  expect(await k.kartu()).toMatchObject({ aksi: 'ajukan_banding', alasan_gerbang: 'TIDAK_BISA_DIMANDATKAN' });
  await k.putuskan({ keputusan: 'setujui' });
  expect([(await k.kasus()).status, (await k.run()).status]).toEqual(['banding', 'menunggu_pihak_luar']);
  await k.panel.majuJam(); await k.sinkron();
  expect((await k.kasus()).status).toBe('disetujui');
  expect(await k.hasilTerakhir()).toMatchObject({ nama_alat: 'ajukan_banding', hasil: { status_banding: 'dikabulkan', nilai: 120000 } });
});
test('banding yang ditolak menutup kasus dan run', async () => {
  const k = await sampaiDiajukan('A1128', [BANDING]);
  await k.panel.putuskanKlaim({ hasil: 'tolak', alasan: 'Foto paket tidak jelas.' }); await k.sinkron();
  await k.maju(); await k.putuskan({ keputusan: 'setujui' });
  await k.panel.putuskanKlaim({ hasil: 'tolak', alasan: 'Banding tidak diterima.' }); await k.sinkron();
  expect(await k.kasus()).toMatchObject({ status: 'ditutup', alasan_tutup: 'Banding ditolak pasar.' });
  expect(await k.run()).toMatchObject({ status: 'selesai', alasan_akhir: 'DITUTUP' });
});
test('teks banding berangka karangan ditolak sebelum gerbang', async () => {
  const k = await sampaiDiajukan('A1128', [[{ nama: 'ajukan_banding', argumen: { teks: TEKS.replace('Rp120.000', 'Rp777.000'), alasan: 'Foto paket sudah jelas.' } }]]);
  await k.panel.putuskanKlaim({ hasil: 'tolak', alasan: 'Foto paket tidak jelas.' }); await k.sinkron();
  await k.maju();
  expect(await k.hasilTerakhir()).toMatchObject({ status_hasil: 'galat', hasil: { galat: { kode: 'TEKS_TIDAK_SAH' } } });
  expect(await k.kartu()).toBeNull();
});
test('tutup kasus yang disetujui menutup kasus dan run, tanpa menyentuh pasar', async () => {
  const k = await kasusUji('A1131', [RENCANA, TUTUP]);
  await k.maju(); await k.maju();
  await k.putuskan({ keputusan: 'setujui' });
  expect(await k.kasus()).toMatchObject({ status: 'ditutup', alasan_tutup: 'Bukti tidak tersedia, klaim tidak bisa dilanjutkan.', id_klaim_sim: null });
  expect(await k.run()).toMatchObject({ status: 'selesai', alasan_akhir: 'DITUTUP' });
  expect((await hitungPapan(k.l, k.toko)).uang.hangus).toBe(313000);     // ditutup bukan hangus
});
test('cek_status_klaim membaca PasarSim', async () => {
  const k = await sampaiDiajukan('A1128', [[{ nama: 'cek_status_klaim', argumen: {} }]]);
  await k.panel.putuskanKlaim({ hasil: 'sebagian', nilai: 60000 }); await k.sinkron();
  await k.maju();
  expect(await k.hasilTerakhir()).toMatchObject({ nama_alat: 'cek_status_klaim', hasil: { status: 'ditawar_sebagian', nilai_disetujui: 60000 } });
});
```

- [ ] **Step 3: Jalankan, pastikan gagal**

Run: `npx vitest run tests/layanan/sinkron-klaim.test.ts tests/agen/tindak-lanjut.test.ts`
Expected: FAIL karena kasus tetap `diajukan` dan kelima alat belum ada.

- [ ] **Step 4: Tulis langkah 5 dan 7 sinkronisasi** mengikuti tabel di bagian Interfaces. Tiap transisi dan jawabannya berada dalam satu transaksi yang diawali `ubahStatusKasus`. Bila transisi tidak mengenai baris, sisanya dilewati.

- [ ] **Step 5: Tulis lima alat, tiga cabang `jalankanAksiBerpagar`, dan tiga templat kartu.** `selesaikan_kasus` mencari baris `ganti_rugi` ber-`id_klaim` sama dengan `kasus.id_klaim_sim`, dan `nilai_kembali` adalah jumlah baris itu.

- [ ] **Step 6: Jalankan, pastikan lulus**

Run: `npm test`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(recourse): tindak lanjut keputusan pasar sampai dana masuk"
```

---

### Task 10: Pemompa dan "Jalankan ulang"

**Files:**
- Create: `src/komponen/recourse/pemompa.tsx`, `src/app/api/kasus/[id]/jalankan-ulang/route.ts`
- Modify: `src/agen/prompt.ts`, `src/app/(recourse)/dasbor/page.tsx`
- Test: `tests/app/api/jalankan-ulang.test.ts`, `tests/app/api/maju.test.ts`

**Interfaces:**
- Consumes: `kasusMilik`, `runHidup`, `buatRun`, `STATUS_KASUS_AKHIR`, `daftarCatatanAksi`, `POST /api/maju` (fase 1)
- Produces:

```ts
// src/agen/prompt.ts (tanda tangan baru, parameter terakhir pilihan)
export function bangunPengantar(k: BarisKasus, namaToko: string, waktuSim: Date,
  penolakanTerakhir?: { aksi: string; alasan: string }): string;
// src/komponen/recourse/pemompa.tsx
export function Pemompa(p: { aktif: boolean }): null;     // Client Component tanpa tampilan
```

Baris tambahan di pengantar run ulang: `Pemilik menolak <aksi> dengan alasan: <alasan>`.

- [ ] **Step 1: Tulis uji yang gagal di `tests/app/api/jalankan-ulang.test.ts`**

```ts
test('tiga keadaan yang menolak jalankan ulang', async () => {
  // siapkan satu toko: run A1128 masih berjalan, A1104 hangus, A1124 sudah diajukan lalu run-nya diakhiri dengan tangan
  expect(await kode(await ulang(idA1128))).toEqual([409, 'RUN_MASIH_HIDUP']);
  expect(await kode(await ulang(idA1104))).toEqual([409, 'KASUS_SUDAH_SELESAI']);
  expect(await kode(await ulang(idA1124))).toEqual([409, 'MENUNGGU_PASAR']);
});
test('setelah dihentikan pemilik, run baru membawa status kasus dan penolakan terakhir', async () => {
  // siapkan: A1128 ditolak dua kali seperti uji Task 8
  const r = await ulang(idA1128);
  expect(r.status).toBe(201);
  expect((await r.json()).run.status).toBe('berjalan');
  const pengantar = ((await langkahRunTerbaru(idA1128))[0].isi as { parts: { text: string }[] }).parts[0].text;
  expect(pengantar).toContain('Status kasus: terbuka.');
  expect(pengantar).toContain('Pemilik menolak ajukan_klaim dengan alasan: Tetap tidak.');
});
test('kasus toko lain dijawab 404', async () => {
  masukSebagai(tokoB);
  expect(await kode(await ulang(idA1128))).toEqual([404, 'TIDAK_DITEMUKAN']);
});
```

- [ ] **Step 2: Tulis uji yang gagal di `tests/app/api/maju.test.ts`**

```ts
test('tanpa run_id, run bertenggat terdekat yang dimajukan', async () => {
  // toko baru: tenggat A1128 T0+48 jam, A1131 T0+72 jam, A1124 T0+5 hari
  const badan = await (await maju({})).json();
  expect(badan).toMatchObject({ run_id: idRunA1128, ada_lagi: true });
});
test('tanpa run yang berjalan, jawabannya kosong', async () => {
  // siapkan: ketiga run diakhiri
  expect(await (await maju({})).json()).toEqual({ run_id: null, status: null, ada_lagi: false });
});
test('run toko lain dijawab 404', async () => {
  masukSebagai(tokoB);
  expect(await kode(await maju({ run_id: idRunA1128 }))).toEqual([404, 'TIDAK_DITEMUKAN']);
});
```

- [ ] **Step 3: Jalankan, pastikan gagal**

Run: `npx vitest run tests/app/api/jalankan-ulang.test.ts tests/app/api/maju.test.ts`
Expected: FAIL karena Route Handler jalankan ulang belum ada. Uji `maju` yang gagal menunjukkan bagian Route Handler fase 1 yang perlu diperbaiki.

- [ ] **Step 4: Tulis Route Handler jalankan ulang dan parameter baru `bangunPengantar`.** Syarat dan galatnya ada di `03-kontrak-api.md` bagian A.4. Penolakan terakhir dibaca dari `catatan_aksi` berkeputusan `ditolak_pemilik` dan `persetujuan.alasan_pemilik`.

- [ ] **Step 5: Jalankan, pastikan lulus**

Run: `npx vitest run tests/app/api`
Expected: PASS.

- [ ] **Step 6: Tulis `Pemompa`.** Selama `aktif` dan `document.visibilityState === 'visible'`, komponen memanggil `POST /api/maju` berurutan (tidak pernah dua sekaligus). Setelah tiap jawaban ia memanggil `router.refresh()`. Ia berhenti bila `ada_lagi` salah, bila tab disembunyikan, atau bila jawaban 429 (lalu menampilkan pemberitahuan dengan tautan ke `/putar-ulang`). Ia mulai lagi saat tab terlihat kembali. Pasang di dasbor dengan `aktif = papan.ada_run_berjalan`, lalu hapus tombol sementara "Majukan agen".

- [ ] **Step 7: Cek dengan tangan di produksi**

"Coba demo" di tab baru. Tanpa menekan apa pun, tunggu.
Expected: dalam beberapa menit ketiga kasus terbuka berhenti di kartu (`A1128` dan `A1124` kartu izin, `A1131` kartu bukti). Pindah ke tab lain selama satu menit: di log Vercel tidak ada panggilan `/api/maju` selama tab tersembunyi. Catat waktu dari "Coba demo" sampai kartu pertama.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat(recourse): pemompa run di peramban dan jalankan ulang agen"
```

---

### Task 11: Jejak, papan lengkap, dan halaman kasus

**Files:**
- Create: `src/inti/jejak.ts`, `src/layanan/detail-kasus.ts`, `src/app/api/kasus/[id]/route.ts`, `src/app/(recourse)/kasus/[id]/page.tsx`, `src/komponen/recourse/jejak.tsx`, `src/komponen/recourse/papan-uang.tsx`
- Modify: `src/layanan/papan.ts`, `src/app/(recourse)/dasbor/page.tsx`
- Test: `tests/inti/jejak.test.ts`, `tests/app/api/kasus.test.ts`, `tests/layanan/papan.test.ts`

**Interfaces:**
- Consumes: `BarisLangkah`, `BarisPersetujuan`, `daftarCatatanAksi`, `buktiPesanan`, `BISA_DIUBAH`, `rupiah`, `namaJenisBukti`, tipe `Papan`, `DetailKasus`, `ButirJejak` (`03-kontrak-api.md` bagian A.4)
- Produces:

```ts
// src/inti/jejak.ts
export function bangunJejak(p: { langkah: BarisLangkah[]; persetujuan: BarisPersetujuan[];
                                nomorMandat: Record<string, number> }): ButirJejak[];   // urut waktu, lalu nomor langkah
// src/layanan/detail-kasus.ts
export function detailKasus(l: Lingkungan, toko: BarisToko, kasusId: string): Promise<DetailKasus>;
```

Judul butir jejak:

| Sumber | `jenis` | Judul |
|---|---|---|
| Hasil `buat_rencana` | `rencana` | `Agen menyusun rencana (<n> langkah)` |
| Hasil `perbarui_rencana` | `rencana` | `Agen memperbarui rencana` |
| Hasil alat lain berstatus `ok` | `alat` | `Agen membaca detail pesanan`, `Agen membaca pencairan`, `Agen melacak resi`, `Agen membaca aturan klaim`, `Agen menghitung tenggat`, `Agen menghitung nilai klaim`, `Agen memeriksa kelengkapan bukti`, `Agen menyusun teks klaim`, `Agen mengecek status klaim` |
| Kartu `permintaan_bukti` dibuat | `alat` | `Agen meminta bukti: <jenis>` |
| Hasil berstatus `galat` atau `ditolak_pelaksana` | `alat` | `Ditolak sistem: <KODE>` |
| Catatan gerbang `minta_izin` | `gerbang` | `TANPA_MANDAT`: `Gerbang: perlu izin Anda karena belum ada mandat`. `BUKTI_MERAGUKAN`: `Gerbang: perlu izin Anda karena ada bukti yang meragukan`. `TIDAK_BISA_DIMANDATKAN`: `Gerbang: banding selalu perlu izin Anda`. `MENYANGKUT_PEMBELI`: `Gerbang: menyangkut pembeli, selalu Anda yang memutuskan`. `MANDAT_WAJIB_IZIN`: `Gerbang: mandat no. <n> mewajibkan izin Anda` |
| Catatan gerbang `jalankan` dan `abaikan` | `gerbang` | `Gerbang: dijalankan sendiri menurut mandat no. <n>`, `Gerbang: diabaikan menurut mandat no. <n>` |
| Persetujuan diputuskan | `pemilik` | `Anda menyetujui`, `Anda mengubah lalu menyetujui`, `Anda menolak`, `Anda bertanya`, `Anda melengkapi bukti`, `Anda menyatakan bukti tidak tersedia` |
| Persetujuan `kedaluwarsa` | `catatan` | `Kartu kedaluwarsa karena tenggat lewat` |
| Jawaban `ajukan_klaim` dari pasar | `pasar` | `Pasar menyetujui klaim <nilai>`, `Pasar menawarkan <nilai>`, `Pasar menolak klaim` |
| Jawaban `ajukan_banding` dari pasar | `pasar` | `Banding dikabulkan`, `Banding ditolak` |
| Hasil `selesaikan_kasus` berisi `dana_masuk` | `pasar` | `Dana <nilai> tercatat masuk` |
| Catatan lain | `catatan` | Isi `hasil.pesan` |

`rincian` tiap butir berisi argumen dan hasil alat apa adanya, supaya halaman kasus bisa membukanya.

- [ ] **Step 1: Tulis uji yang gagal di `tests/inti/jejak.test.ts`**

Uji memakai kasus sungguhan dari basis data uji supaya bentuk langkahnya tidak dikarang:

```ts
test('jejak satu kasus dari rencana sampai dana masuk', async () => {
  const k = await sampaiDiajukan('A1128', [[{ nama: 'selesaikan_kasus', argumen: {} }]]);
  await k.panel.majuJam(); await k.sinkron(); await k.maju();
  const jejak = bangunJejak({ langkah: await k.langkah(), nomorMandat: {},
    persetujuan: await k.l.db.select().from(persetujuan).where(eq(persetujuan.kasus_id, k.kasusId)) });
  expect(jejak.map((b) => [b.jenis, b.judul])).toEqual([
    ['rencana', 'Agen menyusun rencana (2 langkah)'],
    ['alat', 'Agen menyusun teks klaim'],
    ['gerbang', 'Gerbang: perlu izin Anda karena belum ada mandat'],
    ['pemilik', 'Anda menyetujui'],
    ['pasar', 'Pasar menyetujui klaim Rp120.000'],
    ['pasar', 'Dana Rp120.000 tercatat masuk'],
  ]);
  expect(jejak.map((b) => b.nomor)).toEqual([1, 2, 3, 4, 5, 6]);
});
test('penolakan sistem dan permintaan bukti terbaca di jejak', async () => {
  const k = await kasusUji('A1131', [RENCANA, [{ nama: 'lacak_resi', argumen: { nomor_pesanan: 'A1001' } }],
    [{ nama: 'minta_bukti', argumen: { jenis: ['foto_paket'], alasan: 'Foto paket wajib untuk klaim ini.' } }]]);
  for (let i = 0; i < 3; i++) await k.maju();
  await k.putuskan({ keputusan: 'tidak_tersedia' });
  const judul = bangunJejak({ langkah: await k.langkah(), nomorMandat: {},
    persetujuan: await k.l.db.select().from(persetujuan).where(eq(persetujuan.kasus_id, k.kasusId)) }).map((b) => b.judul);
  expect(judul.slice(1)).toEqual(['Ditolak sistem: BUKAN_PESANAN_KASUS', 'Agen meminta bukti: foto paket', 'Anda menyatakan bukti tidak tersedia']);
});
```

- [ ] **Step 2: Tulis uji yang gagal di `tests/app/api/kasus.test.ts` dan `tests/layanan/papan.test.ts`**

```ts
test('detail kasus memuat kartu yang menunggu beserta kunci yang bisa diubah', async () => {
  // siapkan: A1128 sampai kartu izin, cookie toko itu
  const d = await (await GET(permintaan, ctx(idA1128))).json();
  expect(d.kasus).toMatchObject({ nomor_pesanan: ['A1128'], nilai_klaim: 120000, status: 'terbuka', status_run: 'menunggu_manusia', draf_klaim: TEKS });
  expect(d.persetujuan).toMatchObject({ jenis: 'izin', aksi: 'ajukan_klaim', bisa_diubah: ['teks'] });
  expect(d.run.rencana).toHaveLength(2);
  expect(d.bukti.map((b: { jenis: string }) => b.jenis).sort()).toEqual(['detail_pesanan', 'foto_paket', 'resi']);
  expect(d.jejak.at(-1).judul).toBe('Gerbang: perlu izin Anda karena belum ada mandat');
  expect([d.tanya_jawab, d.tawaran_mandat]).toEqual([[], null]);
});
test('kasus toko lain dijawab 404', async () => {
  masukSebagai(tokoB);
  expect(await kode(await GET(permintaan, ctx(idA1128)))).toEqual([404, 'TIDAK_DITEMUKAN']);
});
```

```ts
test('antrian keputusan urut tenggat terdekat dan memakai judul kartu', async () => {
  // siapkan satu toko: A1124 (tenggat T0+5 hari) dan A1128 (T0+48 jam) sama-sama sampai kartu izin
  const p = await hitungPapan(l, toko);
  expect(p.perlu_keputusan.map((x) => x.judul)).toEqual(
    ['Ajukan klaim paket hilang, pesanan A1128', 'Ajukan klaim paket hilang, pesanan A1124']);
  expect(p.ada_run_berjalan).toBe(true);                      // run A1131 masih berjalan
  expect(p.kasus.find((x) => x.nomor_pesanan[0] === 'A1128')!.status_run).toBe('menunggu_manusia');
  expect(p.dikerjakan_sendiri).toEqual([]);
});
```

- [ ] **Step 3: Jalankan, pastikan gagal**

Run: `npx vitest run tests/inti/jejak.test.ts tests/app/api/kasus.test.ts tests/layanan/papan.test.ts`
Expected: FAIL karena modul belum ada.

- [ ] **Step 4: Tulis `bangunJejak`, `detailKasus`, Route Handler kasus, dan lengkapi `hitungPapan`** sesuai tipe `Papan` (`dikerjakan_sendiri` tetap kosong sampai fase 3).

- [ ] **Step 5: Jalankan, pastikan lulus**

Run: `npm test`
Expected: PASS.

- [ ] **Step 6: Tulis halaman `/kasus/[id]` dan rapikan dasbor.** Halaman kasus memuat: ringkasan dan hitung mundur (merah bila di bawah 24 jam), rencana agen bercentang, kartu yang menunggu, jejak yang tiap butirnya bisa dibuka, tombol "Putar ulang" yang menampilkan butir satu per satu tanpa memanggil server, tombol "Jalankan ulang agen" bila run terakhir berhenti dan kasus belum selesai, serta "Salin teks klaim" dan "Unduh bukti" bila kasus sudah diajukan. Dasbor mengikuti sketsa rancangan bagian 6.3 dengan gaya `01-keputusan-teknis.md` bagian 9: papan uang, "Perlu keputusan Anda" (`perlu-keputusan.tsx` sudah ada sejak #17 dan muncul begitu `perlu_keputusan` diisi), "Dikerjakan agen sendiri", antrian kasus. Kartu tidak lagi ditampilkan di dasbor. Label status untuk pemilik: `menunggu_manusia` menjadi "menunggu Anda", `berjalan` menjadi "agen bekerja", `menunggu_pihak_luar` menjadi "menunggu ekspedisi".

- [ ] **Step 7: Cek dengan tangan di produksi: adegan pertama demo**

Jalankan alur ini dengan model sungguhan dan catat hasilnya di `docs/recourse/hasil-uji-model.md`:
1. "Coba demo". Buka panel, "Hilangkan paket" `A1148`.
2. Agen meminta foto paket. Tekan "Pakai foto contoh", lalu "Sudah saya lengkapi".
3. Kartu perbandingan muncul. "Setujui".
4. Di panel, "Maju 1 hari". Kembali ke dasbor.

Expected: angka Kembali naik Rp120.000, kasus `A1148` berstatus dana masuk, dan jejaknya memuat rencana, permintaan bukti, gerbang, persetujuan, keputusan pasar, dan dana masuk. Ulangi untuk skenario 4, 7, dan 8 di `04-spesifikasi-agen.md` bagian 15.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat(recourse): jejak agen, papan uang lengkap, dan halaman kasus"
```

---

## Selesai fase 2 bila

- [ ] `npm test`, `npm run typecheck`, dan `npm run lint` bersih.
- [ ] Di produksi dengan model sungguhan: skenario 1, 3, 4, 7, dan 8 dari `04-spesifikasi-agen.md` bagian 15 mencapai akhir yang diharapkan, dijalankan dengan tangan.
- [ ] Tidak ada baris `catatan_aksi` berkeputusan `dijalankan` tanpa `persetujuan_id` (di fase ini belum ada mandat).
- [ ] Waktu dari kasus dibuka sampai kartu pertama tercatat, dan di bawah 3 menit.
- [ ] Prompt sistem sudah disunting tim berdasarkan hasil lima skenario itu, dan minimal dua anggota tim bisa menjelaskan tiap kalimatnya.

## Pekerjaan nonkode minggu ini

- [ ] Ambil tangkapan layar dasbor, kartu perbandingan, dan jejak untuk lampiran proposal (boleh diganti versi akhir nanti).
- [ ] Bila panitia sudah menjawab soal AI, catat jawabannya di `docs/lomba/catatan-pemakaian-ai.md` dan sesuaikan cara kerja fase 3.
- [x] Sintesis wawancara seller selesai, dan keputusannya dicatat (jenis kasus ketiga, risiko nomor 5 rancangan). Wawancara tidak terlaksana: jenis kasus ketiga diteruskan ke #22 dan #44, dan risiko nomor 5 ditulis sebagai keterbatasan (`docs/lomba/sintesis-wawancara.md` bagian 4).
