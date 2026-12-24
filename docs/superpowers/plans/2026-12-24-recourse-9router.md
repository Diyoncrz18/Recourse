# Recourse: Klien Model lewat 9router Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> **Catatan aturan lomba.** Issue #15 berlabel `inti`. AI boleh ikut menulis kodenya asal dideklarasikan (`docs/lomba/catatan-pemakaian-ai.md` bagian 3), dan Dion harus bisa menjelaskan setiap baris.

**Goal:** Semua panggilan model Recourse lewat 9router, dengan tiga masukan: URL API, kunci API, dan nama model.

**Architecture:** `KlienModel` tetap menjadi satu-satunya pintu ke model, jadi loop agen di #21 tidak perlu tahu soal 9router. Isinya diganti dari SDK Google menjadi `fetch` ke `/v1/chat/completions` berformat OpenAI. Bentuk pesan yang disimpan di `langkah.isi` ikut berubah dari `Content` Gemini menjadi pesan OpenAI.

**Tech Stack:** `fetch` bawaan Node.js 24, Zod 4.6.7, Vitest. Tanpa dependensi baru, dan `@google/genai` dihapus.

**Spec:** permintaan Dion pada 24 Desember 2026, ditambah `docs/recourse/04-spesifikasi-agen.md` bagian 2 dan 11. Rencana ini menggantikan Task 10 di rencana fase 1 untuk hal yang bertentangan.

**Issue:** #15. Cabang `issue-15-uji-model`, PR ke `development`.

## Kenapa format OpenAI

Dibaca dari kode sumber `decolua/9router` pada 24 Desember 2026, belum dicoba terhadap server yang berjalan:

| Temuan | Akibat bagi Recourse |
|---|---|
| Pintu format Gemini (`/v1beta/models/...`) hanya meneruskan teks. Alat, jawaban alat, foto, dan skema dibuang | SDK `@google/genai` tidak bisa dipakai dengan mengganti alamatnya saja |
| `stream` dianggap `true` bila tidak ditulis | Setiap permintaan menulis `stream: false` |
| `tool_choice` dan `response_format` tidak diteruskan ke model Gemini. Untuk Claude, `response_format` diubah menjadi teks di prompt | Pemaksaan alat dan skema tidak bisa dipercaya. Klien memeriksa sendiri hasilnya |
| RTK Token Saver menyala sejak awal dan memadatkan jawaban alat | Dimatikan per permintaan dengan header `X-9Router-Token-Saver: off` |
| Tanda tangan pikiran dikelola 9router | `gantiTandaTangan` dan `GANTI_TANDA_TANGAN` tidak dibutuhkan lagi |

## Global Constraints

- **Nama variabel:** `LLM_URL`, `LLM_API_KEY`, `LLM_MODEL`, dan `LLM_MODEL_CADANGAN` (pilihan, dipakai #23). Awalan `LLM_` mengikuti `BATAS_PANGGILAN_LLM_HARIAN`. Karena formatnya OpenAI, alamat lain yang cocok bisa dipakai tanpa mengubah kode.
- **Ketiga masukan hanya di variabel lingkungan server.** Tidak ada formulir di aplikasi, karena demo ini publik dan kuncinya rahasia.
- **Tanpa migrasi.** `langkah.isi` sudah `jsonb`. Tanpa dependensi baru.
- **Uji tidak memanggil jaringan.** Model sungguhan hanya dipanggil `skrip/uji-model.ts` dan `skrip/eval-*.ts`.
- **Kunci tidak pernah muncul** di pesan galat, log, keluaran skrip, atau dokumen.
- Bahasa Indonesia, tanpa tanda pisah panjang atau sedang. Commit `<jenis>(<ruang>): <ringkasan>` tanpa atribusi AI (`05` bagian 13). Commit, push, dan PR hanya atas permintaan Dion. Selama belum diminta, langkah commit dilewati dan perubahannya dibiarkan di folder kerja.
- `.env.local` di folder utama menunjuk ke Supabase produksi. Jangan dibaca, dicetak, atau dipakai untuk `npm run dev`.

## Review Focus

1. URL diketik dalam bentuk berbeda (tanpa `/v1`, dengan garis miring di ujung, atau lengkap sampai `/chat/completions`): semuanya sampai ke alamat yang benar. URL tanpa `http://` atau `https://`, misalnya `localhost:20128/v1`, ditolak dengan `Error` biasa saat klien dibuat, bukan 503 yang dicoba lagi. Uji di Task 2.
2. Model menjawab teks biasa, bukan memanggil alat: `GalatModel` yang bisa dicoba lagi, bukan giliran kosong. Uji di Task 2.
3. Model memanggil alat di luar daftar yang diizinkan: ditolak klien sebelum sampai ke loop. Uji di Task 2.
4. Server menjawab 200 dengan isi yang bukan JSON, misalnya halaman HTML dari tunnel: `GalatModel` 502, bukan `SyntaxError`. Uji di Task 2.
5. `arguments` kosong atau terpotong: kosong dibaca dan disimpan sebagai `{}`, terpotong menjadi `GalatModel` 502. Uji di Task 1 dan 2.

---

### Task 1: Bentuk pesan dan riwayat percakapan [inti]

**Files:**
- Create: `src/bersama/pesan-model.ts`, `tests/bersama/pesan-model.test.ts`
- Modify: `src/inti/riwayat.ts`, `src/layanan/repo-run.ts:24`
- Test: `tests/inti/riwayat.test.ts`, `tests/layanan/sinkron.test.ts:183`

**Interfaces:**
- Produces:

```ts
// src/bersama/pesan-model.ts
export type PanggilanFungsi = { id: string; type: 'function'; function: { name: string; arguments: string } };
export type BagianPesan = { type: 'text'; text: string } | { type: 'image_url'; image_url: { url: string } };
export type PesanAsisten = { role: 'assistant'; content?: string | null; tool_calls?: PanggilanFungsi[] };
export type Pesan =
  | { role: 'system'; content: string }
  | { role: 'user'; content: string | BagianPesan[] }
  | PesanAsisten
  | { role: 'tool'; tool_call_id: string; content: string };
export type DeklarasiAlat = { type: 'function'; function: { name: string; description: string; parameters: Record<string, unknown> } };
export function bacaArgumen(teks: string): unknown;   // '' menjadi {}, JSON rusak melempar SyntaxError

// src/inti/riwayat.ts
export type PanggilanAlat = { giliran: number; indeks: number; id: string; nama: string; argumen: unknown };
export function bangunRiwayat(langkah: LangkahRingkas[]): Pesan[];   // parameter opsi dihapus
```

- [x] **Step 1: Tulis uji `bacaArgumen`.** `bacaArgumen('{"a":1}')` sama dengan `{ a: 1 }`, `bacaArgumen('')` sama dengan `{}`, dan `bacaArgumen('{"a":')` melempar.

- [x] **Step 2: Ubah `tests/inti/riwayat.test.ts` ke bentuk baru.**

```ts
const panggil = (id: string, name: string, args: unknown) => ({ id, type: 'function', function: { name, arguments: JSON.stringify(args) } });
const pengantar: LangkahRingkas = { ...dasar, nomor: 1, jenis: 'pengantar', giliran: 0, isi: { role: 'user', content: 'KASUS' } };
const model1: LangkahRingkas = { ...dasar, nomor: 2, jenis: 'model', giliran: 1, meta: { model: 'utama' }, isi: {
  role: 'assistant', content: null, reasoning_details: [{ id: 'r1' }],
  tool_calls: [panggil('a', 'ambil_detail_pesanan', { nomor_pesanan: 'A1128' }), panggil('b', 'lacak_resi', { nomor_pesanan: 'A1128' })] } };

test('riwayat: pesan asisten dikirim balik utuh, dan tiap jawaban alat menjadi satu pesan urut indeks', () => {
  const r = bangunRiwayat([pengantar, model1, jawab(4, 1, 1, 'b', 'lacak_resi', { y: 2 }), jawab(3, 1, 0, 'a', 'ambil_detail_pesanan', { x: 1 })]);
  expect(r).toEqual([pengantar.isi, model1.isi,
    { role: 'tool', tool_call_id: 'a', content: '{"x":1}' },
    { role: 'tool', tool_call_id: 'b', content: '{"y":2}' }]);
});
```

  Uji lain yang memuat `parts` diterjemahkan ke bentuk yang sama dengan harapan yang setara. Untuk dua giliran, urutan `role` menjadi `['user', 'assistant', 'tool', 'tool', 'assistant', 'tool']`. Hapus uji `gantiTandaTangan` dan uji `pemanggilan tanpa id`, karena Task 2 menjamin setiap pemanggilan punya id.

- [x] **Step 3: Di `tests/layanan/sinkron.test.ts:183`**, baca teks pengantar dari `(x.isi as { content: string }).content`.

- [x] **Step 4: Jalankan, pastikan gagal.** Run: `npx vitest run tests/bersama/pesan-model.test.ts tests/inti/riwayat.test.ts tests/layanan/sinkron.test.ts`. Expected: FAIL.

- [x] **Step 5: Tulis `pesan-model.ts`, ubah `riwayat.ts` dan `repo-run.ts`.** `tool_call_id` diambil dari `tool_calls[indeks_panggilan].id` milik pesan asisten giliran itu, bukan dari `id_panggilan`, supaya pasangannya selalu cocok. `content` pesan `tool` adalah `JSON.stringify(hasil ?? {})`. Pengantar disimpan sebagai `{ role: 'user', content: pengantar }`. Fungsi `gantiTandaTangan` dan impor `@google/genai` dihapus.

- [x] **Step 6: Jalankan perintah Step 4 dan `npm run typecheck`.** Expected: PASS dan bersih.

- [x] **Step 7: Commit** `refactor(inti): simpan riwayat agen dalam format pesan OpenAI`. Digabung dalam satu commit atas permintaan Dion.

---

### Task 2: Klien model lewat 9router [inti]

**Files:**
- Modify: `src/agen/model.ts` (ditulis ulang), `src/layanan/lingkungan.ts:26-42`, `tests/bantuan/model-tiruan.ts`, `.env.example`, `package.json`, `package-lock.json`
- Create: `tests/layanan/lingkungan.test.ts`
- Test: `tests/agen/model.test.ts` (ditulis ulang)

**Interfaces:**
- Consumes: semua tipe `pesan-model.ts` dan `bacaArgumen` (Task 1), `MetaLangkah`
- Produces:

```ts
// src/agen/model.ts
export interface KlienModel {
  giliran(p: { model: string; sistem: string; riwayat: Pesan[]; alat: DeklarasiAlat[]; alatDiizinkan: string[] }):
    Promise<{ isi: PesanAsisten; panggilan: { id: string; nama: string; argumen: unknown }[]; meta: MetaLangkah }>;
  terstruktur<T>(p: { model: string; sistem: string; bagian: BagianPesan[]; skema: z.ZodType<T> }): Promise<T>;
}
export class GalatModel extends Error { status: number; bisaDicobaLagi: boolean }   // tidak berubah
export type KonfigurasiModel = { url: string; kunci: string };
export function alamatObrolan(url: string): string;
export function buatKlienModel(k: KonfigurasiModel, ambil?: typeof fetch): KlienModel;   // bawaan: fetch global

// src/layanan/lingkungan.ts
export const modelUtama: () => string;   // LLM_MODEL, atau 'belum-diisi'
```

- [x] **Step 1: Tulis ulang `tests/agen/model.test.ts`.**

```ts
const k = { url: 'http://localhost:20128', kunci: 'sk-uji' };
const jawab = (badan: unknown, status = 200) => vi.fn<typeof fetch>(async () => Response.json(badan, { status }));
const isi = { role: 'assistant', content: null, reasoning_details: [{ id: 'r1' }],
  tool_calls: [{ id: 'p1', type: 'function', function: { name: 'buat_rencana', arguments: '{"langkah":["a","b"]}' } }] };
const alat = (name: string) => ({ type: 'function' as const, function: { name, description: name, parameters: {} } });
const permintaan = { model: 'm', sistem: 's', riwayat: [{ role: 'user' as const, content: 'KASUS' }],
  alat: [alat('buat_rencana'), alat('lacak_resi')], alatDiizinkan: ['buat_rencana'] };
const kirimanDari = (ambil: ReturnType<typeof jawab>) => {
  const [url, opsi] = ambil.mock.calls[0];
  return { url, header: new Headers(opsi!.headers), badan: JSON.parse(opsi!.body as string) };
};

test.each([
  ['http://localhost:20128', 'http://localhost:20128/v1/chat/completions'],
  ['http://localhost:20128/', 'http://localhost:20128/v1/chat/completions'],
  ['https://router.contoh.id/v1/', 'https://router.contoh.id/v1/chat/completions'],
  ['https://router.contoh.id/v1/chat/completions', 'https://router.contoh.id/v1/chat/completions'],
  ['https://contoh.id/v1beta/openai', 'https://contoh.id/v1beta/openai/chat/completions'],
])('alamat %s menjadi %s', (masuk, keluar) => expect(alamatObrolan(masuk)).toBe(keluar));

test('permintaan giliran: hanya alat yang diizinkan, wajib memanggil alat, tanpa stream dan tanpa penghemat token', async () => {
  const ambil = jawab({ choices: [{ message: isi }] });
  await buatKlienModel(k, ambil).giliran(permintaan);
  const { header, badan } = kirimanDari(ambil);
  expect(header.get('authorization')).toBe('Bearer sk-uji');
  expect(header.get('x-9router-token-saver')).toBe('off');
  expect(badan).toEqual({ model: 'm', stream: false, tool_choice: 'required', tools: [alat('buat_rencana')],
    messages: [{ role: 'system', content: 's' }, { role: 'user', content: 'KASUS' }] });
});
```

  Uji lain, satu per baris, dengan harapan persis:
  - Giliran mengembalikan `isi` utuh termasuk `reasoning_details`, `panggilan` sama dengan `[{ id: 'p1', nama: 'buat_rencana', argumen: { langkah: ['a', 'b'] } }]`, dan `meta` memuat `token_masuk: 10` serta `token_keluar: 5` dari `usage: { prompt_tokens: 10, completion_tokens: 5 }`.
  - `tool_calls` tanpa `id`: klien mengisi id, dan id di `isi.tool_calls[0]` sama dengan id di `panggilan[0]`.
  - Jawaban teks tanpa `tool_calls`, alat `lacak_resi` yang tidak diizinkan, `arguments: '{"a":'`, dan `choices` yang hilang: masing-masing `GalatModel` dengan `status: 502` dan `bisaDicobaLagi: true`.
  - Jawaban 200 berisi `<html>`: `GalatModel` 502.
  - Status 408, 429, dan 503 bisa dicoba lagi. Status 400, 401, 402, 403, dan 404 tidak.
  - `ambil` melempar `new TypeError('fetch failed')`: `GalatModel` 503 yang bisa dicoba lagi.
  - Kunci `sk-uji` tidak ada di `pesan` maupun `cause` dari galat berstatus 401.
  - `terstruktur` dengan `z.object({ meragukan: z.boolean() })`: jawaban `{"meragukan":true}` dan jawaban yang sama di dalam pagar ` ```json ` diterima. `{"meragukan":"ya"}`, `{"meragukan":`, dan `content: null` melempar `GalatModel` 502.
  - `terstruktur` mengirim `response_format.type` `'json_schema'`, dan pesan `system` memuat teks `"meragukan"` dari skemanya.

- [x] **Step 2: Tambah uji lingkungan.** Tanpa `LLM_MODEL`, `modelUtama()` menjawab `'belum-diisi'`. Mengakses `buatLingkungan(...).model` tanpa `LLM_URL` melempar `LLM_URL belum diisi.`, dan tanpa `LLM_API_KEY` melempar `LLM_API_KEY belum diisi.` Membuat lingkungan tanpa ketiganya tidak melempar.

- [x] **Step 3: Jalankan, pastikan gagal.** Run: `npx vitest run tests/agen/model.test.ts tests/layanan/lingkungan.test.ts`. Expected: FAIL.

- [x] **Step 4: Tulis ulang `src/agen/model.ts`.** Keputusan yang tidak terlihat dari uji:
  - `alamatObrolan`: buang garis miring di ujung dan akhiran `/chat/completions`. Bila jalurnya kosong, tambahkan `/v1`.
  - Opsi `fetch` sama dengan `src/layanan/pasar-klien.ts`: `cache: 'no-store'` dan `AbortSignal.timeout(45_000)`. Header `Accept: application/json`. Bedanya `redirect: 'manual'`, bukan `'error'`: di Node 24.12, `'error'` membuat batas waktu tidak menghentikan jawaban yang macet di tengah badan sesudah pengumpul sampah berjalan (ditemukan peninjau, direproduksi dengan server lokal).
  - Isi jawaban diperiksa dengan `z.looseObject`, supaya kolom tambahan di pesan asisten ikut tersimpan.
  - `terstruktur` menambahkan kalimat ini di ujung prompt sistem, lalu skemanya: `Jawab hanya dengan satu objek JSON yang sesuai skema berikut, tanpa teks lain.`
  - `cause` galat HTTP memuat paling banyak 300 karakter pertama isi jawaban server.

- [x] **Step 5: Sesuaikan `lingkungan.ts`, `model-tiruan.ts`, dan `.env.example`.** `model-tiruan` menghasilkan `isi` berbentuk `PesanAsisten` dengan `tool_calls`. Di `.env.example`, bagian `# Gemini` diganti:

```bash
# Model lewat 9router (atau alamat lain berformat OpenAI). Di Vercel, LLM_URL harus alamat https publik, bukan localhost.
LLM_URL=http://localhost:20128/v1
LLM_API_KEY=
LLM_MODEL=
LLM_MODEL_CADANGAN=
```

- [x] **Step 6: Hapus SDK.** Run: `npm uninstall @google/genai`, lalu `git grep -n "@google/genai\|GEMINI_" -- src tests skrip package.json .env.example`. Expected: hanya `skrip/uji-model.ts`, yang ditulis ulang di Task 3.

- [x] **Step 7: Jalankan perintah Step 3.** Expected: PASS. `npm run typecheck` boleh gagal hanya di `skrip/uji-model.ts`. Commit bersama Task 3.

---

### Task 3: Skrip uji model untuk 9router

**Files:**
- Modify: `skrip/uji-model.ts`

**Interfaces:**
- Consumes: `buatKlienModel`, `GalatModel` (Task 2)
- Produces: `npx tsx --env-file=.env.local skrip/uji-model.ts [model ...]`. Tanpa argumen, kandidatnya `LLM_MODEL` dan `LLM_MODEL_CADANGAN` yang terisi.

- [x] **Step 1: Ubah skripnya.**
  - Klien dibuat dengan `buatKlienModel({ url, kunci }, ambilTercatat)`. `ambilTercatat` membungkus `fetch` untuk mencatat token dan lama tiap panggilan dari `usage`.
  - Percobaan 1 sampai 3 tetap. Foto dikirim sebagai `{ type: 'image_url', image_url: { url: 'data:image/jpeg;base64,...' } }`.
  - Percobaan 4 hanya jalan bila kandidatnya dua atau lebih. Pengulangan dengan tanda tangan yang diganti dihapus.
  - Status 429 dicatat di kolom terpisah `kena_batas` dan tidak dihitung sebagai kegagalan model.
  - Variabel yang kosong menghentikan skrip dengan pesan yang menyebut namanya, dan kode keluar 1.

- [x] **Step 2: Uji dengan server tiruan.** Jalankan server `node:http` sementara di folder scratchpad yang menjawab format OpenAI, arahkan `LLM_URL` ke sana, dan jalankan skrip dengan dua model. Skenarionya: satu model lulus semua, satu model menjawab teks tanpa memanggil alat, dan satu jawaban 429. Expected: tabel menampilkan ketiganya dengan benar, dan kuncinya tidak tercetak. Server tiruan tidak di-commit.

- [x] **Step 3: Jalankan semua pemeriksaan.** Run: `npm run test:cakupan`, `npm run typecheck`, `npm run lint`, dan `npm run build`. Expected: semuanya bersih.

- [x] **Step 4: Commit** `feat(agen): panggil model lewat 9router dengan format OpenAI`. Digabung dalam satu commit atas permintaan Dion.

---

### Task 4: Dokumen

**Files:** Modify semua berkas di bawah. Catatan lama di log AI, `docs/tinjauan/`, dan catatan progres per issue tidak diubah, karena itu riwayat.

- [x] **Step 1: Dokumen teknis.**
  - `01`: K-06 ditulis ulang menjadi "Chat Completions lewat 9router", dengan tabel "Kenapa format OpenAI" di atas sebagai alasannya. Tabel ringkas K-06, K-04 (mode `ANY` menjadi `tool_choice: 'required'` ditambah pemeriksaan klien), tabel dependensi, paragraf "Model Gemini", tabel variabel di bagian 6, bagian 11 nomor 3 dan 4, serta sumber di bagian 12 ikut disesuaikan.
  - `02` baris 154, 156, dan 160: `isi` adalah pesan OpenAI utuh, `id_panggilan` adalah `tool_calls[].id`, dan `hasil` adalah isi pesan `tool`.
  - `03` baris 488: "Gemini gagal dihubungi" menjadi "Model gagal dihubungi". Kode dan statusnya tidak berubah.
  - `04` bagian 1, 2, 11, dan 15: ikuti Interfaces Task 1 sampai 3. Paragraf "Data ke Google" menjadi "Data ke penyedia model": yang dikirim tetap hanya data simulasi, dan data melewati 9router lalu penyedia yang dipilih di sana.
  - `05` bagian 10: "Uji tidak pernah memanggil Gemini" menjadi "Uji tidak pernah memanggil model".

- [x] **Step 2: Rencana fase.** Beri catatan "Diganti 24 Desember 2026, lihat `2026-12-24-recourse-9router.md`" di fase 1 Task 10 dan Task 14. Sesuaikan bagian yang belum dikerjakan: fase 1 Task 15 (`DeklarasiAlat`, tanpa `GANTI_TANDA_TANGAN`), fase 2 Task 1 (`perluGantiTandaTangan` dan ujinya dihapus) serta baris 1231, fase 3 baris 245, 520, 767, 871, dan 922, serta fase 4 baris 421 dan 534.

- [x] **Step 3: Dokumen lomba dan indeks.** `kerangka-proposal.md` baris 97 dan 200, `daftar-periksa-pengumpulan.md` baris 114 dan 140, `catatan-pemakaian-ai.md` baris 18, 147, 151, dan 160, rancangan bagian teknologi, serta indeks (daftar dokumen, bagian 5 nomor 4 dan 6, bagian 6). Nama model ditulis `[ISI: model dari hasil uji]` sampai Task 5 selesai.

- [x] **Step 4: Catatan progres dan log AI.** Bagian 1 `progres-pengerjaan.md` menyebut variabel baru dan sisa Task 5 dan 6. Satu baris log AI, kolom peninjau `[ISI: dibaca Dion, bisa dijelaskan per baris]`.

- [x] **Step 5: Periksa sisa.** Run: `git grep -n "GEMINI_\|GANTI_TANDA_TANGAN\|gantiTandaTangan\|@google/genai"`. Expected: hanya riwayat yang sengaja dipertahankan, bagian fase 1 yang bertanda "Diganti", dan rencana ini.

- [x] **Step 6: Commit** `docs: pindahkan klien model ke 9router`. Digabung dalam satu commit atas permintaan Dion.

---

### Task 5: Uji dengan model sungguhan (butuh Dion)

- [ ] **Step 1 (Dion): Siapkan 9router.** Jalankan 9router, hubungkan penyedia, buat satu kunci khusus untuk Recourse, lalu isi `LLM_URL`, `LLM_API_KEY`, dan `LLM_MODEL` di `.env.local`. Simpan foto `public/contoh/paket-1.jpg` (fase 1 Task 10 Step 1).

- [ ] **Step 2: Jalankan** `npx tsx --env-file=.env.local skrip/uji-model.ts`. Lulus bila percobaan 1 sampai 3 masing-masing 5 dari 5. Bila percobaan 1 gagal karena model menjawab teks, coba model lain, karena pemaksaan alat tidak diteruskan ke semua penyedia.

- [ ] **Step 3: Tulis `docs/recourse/hasil-uji-model.md`**: tanggal, versi 9router, model, tabel hasil, dan perkiraan biaya per kasus (token rata-rata per giliran dikali 10 giliran dikali harga model). Untuk model Gemini, 9router memasukkan token pikiran ke `prompt_tokens`, padahal ditagih sebagai token keluar (`04` bagian 11), jadi hitung biayanya dengan `completion_tokens_details.reasoning_tokens`. Isi semua `[ISI: model dari hasil uji]` dari Task 4.

- [ ] **Step 4: Buka PR** dengan `Closes #15`, hanya atas permintaan Dion.

### Task 6: 9router untuk produksi (butuh Dion, sebelum #21 dirilis)

Vercel tidak bisa menjangkau `localhost`, jadi 9router harus punya alamat https publik yang hidup terus sampai penjurian selesai pada 19 Januari 2027.

- [ ] **Step 1 (Dion): Pilih tempatnya.** Disarankan VPS dengan image Docker `decolua/9router`. Tunnel Cloudflare bawaan 9router dari laptop lebih murah, tetapi demo mati setiap kali laptop mati atau tidur.
- [ ] **Step 2 (Dion): Amankan sebelum dibuka ke internet.** Ganti kata sandi dashboard (bawaannya `123456`), isi `JWT_SECRET` dan `API_KEY_SECRET` dengan nilai acak, nyalakan kewajiban kunci API, dan jangan buka dashboard ke publik.
- [ ] **Step 3 (Dion): Pakai penyedia lewat kunci API resmi.** Akun langganan yang dihubungkan lewat OAuth umumnya hanya untuk pemakaian pribadi di aplikasi penyedianya. Memakainya untuk demo publik bisa melanggar ketentuan dan membuat akunnya diblokir di tengah penjurian.
- [ ] **Step 4 (Dion): Isi `LLM_URL`, `LLM_API_KEY`, dan `LLM_MODEL` di Vercel Production**, lalu Redeploy.
