# Recourse: Aturan Penulisan Kode

- Disusun: 13 Desember 2026, dengan bantuan AI (dicatat di `../lomba/catatan-pemakaian-ai.md`)
- Status: **draf untuk ditinjau tim** lewat issue #1
- Untuk: setiap anggota tim dan setiap agen AI yang membantu. `AGENTS.md` di akar repo menunjuk ke sini.
- Isi: cara menulis kode, uji, commit, dan PR. Apa yang dibangun ada di `01` sampai `04`. Urutan dan isi tiap tugas ada di rencana fase.

Dokumen ini menggantikan bagian 7 `01-keputusan-teknis.md`. Semua butir di sana dipindahkan ke sini tanpa diubah artinya.

## 1. Urutan rujukan

Bila dua sumber berbeda, yang lebih atas berlaku:

1. Guidebook lomba dan jawaban tertulis panitia
2. Rancangan dan dokumen teknis `01` sampai `04`: apa yang dibangun
3. Rencana fase: urutan, berkas, tanda tangan fungsi, dan uji
4. Dokumen ini: cara menulisnya
5. Gaya berkas di sekitarnya

Pertentangan yang ditemukan ditulis sebagai komentar di issue yang sedang dikerjakan, lalu pekerjaan mengikuti sumber yang lebih atas. Bila rencana fase ternyata salah, perbaiki rencananya di PR yang sama dan tulis alasannya.

## 2. Prinsip

- **Kecil dan lengkap.** Tulis yang diminta issue dan rencana, sampai tuntas termasuk uji dan pemanggilnya. Fitur, opsi, dan abstraksi "untuk nanti" menunggu sampai ada issue-nya (YAGNI).
- **Satu tanggung jawab.** Satu berkas satu urusan, satu fungsi satu pekerjaan. Fungsi yang perlu kata "dan" di namanya biasanya dua fungsi.
- **Gagal cepat di batas.** Data dari luar divalidasi begitu masuk. Kode di dalam boleh percaya pada tipenya.
- **Eksplisit.** Nama yang panjang tetapi jelas lebih baik daripada singkatan. Kode yang perlu ditebak bukan kode yang pendek.
- **Bisa dijelaskan.** Setiap baris yang di-commit bisa dijelaskan penulisnya kepada juri tanpa membuka catatan. Ini juga aturan tim di `catatan-pemakaian-ai.md` bagian 2.

## 3. Lapisan dan pola aksi

Recourse memakai **pola aksi** (*action pattern*): setiap kasus pakai, misalnya "periksa toko sekarang" atau "setujui kartu", ditulis sebagai satu fungsi aksi. Pintu masuk seperti Route Handler, webhook, dan alat agen hanya menerjemahkan permintaan lalu memanggil aksi. Dengan begitu satu aturan bisnis punya satu tempat, dan aksi yang sama bisa dipanggil dari beberapa pintu. Contohnya `sinkronkanToko` dipanggil oleh tombol "Periksa sekarang" dan oleh penerima webhook (keputusan K-05).

### 3.1 Empat lapisan

| Lapisan | Tempat | Isinya |
|---|---|---|
| Pintu masuk | `src/app/**/route.ts`, `src/app/**/page.tsx`, `src/agen/alat/*.ts` | Otentikasi, validasi Zod, satu panggilan aksi, lalu mengubah hasil menjadi jawaban HTTP, tampilan, atau hasil alat |
| Aksi | `src/layanan/*.ts` di sisi Recourse, `src/sim/*.ts` di sisi PasarSim | Satu kasus pakai: membaca lewat repo, memutuskan lewat fungsi murni, lalu menulis lewat repo |
| Repo | `src/layanan/repo-*.ts`, `src/sim/repo-sim.ts` | Kueri Drizzle untuk satu tabel atau satu kelompok tabel yang selalu berubah bersama |
| Inti | `src/inti/*.ts`, `src/bersama/*.ts` | Fungsi murni: masukan data, keluaran keputusan. Seluruh aturan bisnis yang akan ditanya juri |

Impor selalu mengarah ke dalam: pintu masuk mengimpor aksi, aksi mengimpor repo dan inti, inti hanya mengimpor inti dan `bersama`. Aturan batas antara sisi Recourse dan sisi PasarSim di `01-keputusan-teknis.md` bagian 5 tetap berlaku dan dijaga `tests/batas-modul.test.ts`.

### 3.2 Aturan aksi

1. **Nama** berupa kata kerja dan objek, misalnya `sinkronkanToko`, `putuskan`, `hitungPapan`. Satu aksi diekspor dari berkas bernama kata benda urusannya, misalnya `sinkron.ts` dan `keputusan.ts`.
2. **Parameter pertama adalah dependensi**: `l: Lingkungan` (berisi `db`, `pasar`, `model`, dan `sekarang`) atau `db: Db` bila aksi hanya butuh basis data. Aksi menerima dependensinya dan tidak membuatnya sendiri. Pembacaan `process.env` hanya ada di `src/layanan/lingkungan.ts`. Inilah yang membuat uji bisa memberi PGlite, klien pasar tiruan, model tiruan, dan jam tetap.
3. **Masukan sudah bertipe.** Pintu masuk memvalidasi bentuk data dengan Zod. Aksi memeriksa aturan bisnis: kepemilikan toko, status yang sah, dan tenggat.
4. **Keluaran berupa data biasa.** Kegagalan yang memang diharapkan dilempar sebagai `GalatApi(status, KODE, pesan)` dengan kode dari `03-kontrak-api.md`. Pintu masuk mengubahnya menjadi jawaban lewat `jawabGalat`.
5. **Penulisan ke lebih dari satu baris atau tabel** dijalankan dalam satu `db.transaction`. Aksi yang bisa terpanggil dua kali bersamaan dibuat idempoten sesuai kontraknya, misalnya lewat kunci idempotensi atau pembaruan bersyarat `ubahStatusKasus(db, id, dari, ke)`.
6. **Letak berkas mengikuti rencana fase.** Bila rencana sudah menyebut berkas dan nama fungsinya, itu yang dipakai. Pola aksi menentukan bentuk fungsinya, rencana menentukan letaknya.

### 3.3 Bentuk pintu masuk dan aksi

Contoh di bawah hanya menunjukkan bentuk. Isi sebenarnya mengikuti rencana fase 1 Task 11.

```ts
// src/app/api/periksa/route.ts
import { jawabGalat, jawabJson } from '@/bersama/galat';
import { buatLingkungan } from '@/layanan/lingkungan';
import { wajibToko } from '@/layanan/sesi';
import { sinkronkanToko } from '@/layanan/sinkron';

export async function POST() {
  try {
    const toko = await wajibToko();                                     // otentikasi
    return jawabJson(await sinkronkanToko(buatLingkungan(toko), toko.id)); // satu aksi
  } catch (e) {
    return jawabGalat(e);                                               // GalatApi jadi 4xx, sisanya 500
  }
}
```

```ts
// src/layanan/sinkron.ts
export async function sinkronkanToko(l: Lingkungan, tokoId: string): Promise<HasilSinkron> {
  // baca: repo dan l.pasar
  // putuskan: fungsi murni di src/inti/, waktu dari l.sekarang() atau jam simulasi
  // tulis: repo, dalam satu transaksi
}
```

Route Handler dengan badan permintaan memvalidasinya dulu dengan `SkemaBadan.safeParse(await req.json())`. Badan yang tidak sah dijawab 422 `BADAN_TIDAK_SAH` (`03-kontrak-api.md`). Badan yang sah diteruskan ke aksi sebagai data bertipe.

### 3.4 Server Actions Next.js tidak dipakai

Pola aksi di sini adalah fungsi TypeScript biasa, bukan fitur *Server Actions* (`'use server'`). Semua perubahan data lewat Route Handler yang tercantum di `03-kontrak-api.md`, karena pemompa run, webhook, dan uji memanggil endpoint yang sama dengan `Request` biasa. Client Component memanggil Route Handler dengan `fetch`, lalu `router.refresh()` (`01-keputusan-teknis.md` bagian 8).

## 4. Penamaan

| Hal | Bentuk | Contoh |
|---|---|---|
| Istilah domain | Bahasa Indonesia, sama persis dengan rancangan dan `02-model-data.md` | `kasus`, `mandat`, `paket_hilang` |
| Istilah kerangka kerja | Tetap bahasa Inggris | `route.ts`, `params`, `useState`, `GET` |
| Variabel dan fungsi | camelCase, fungsi diawali kata kerja | `hitungNilaiKlaim`, `ambilKasus` |
| Nilai benar atau salah | Diawali `sudah`, `bisa`, `ada`, atau kata sifat | `sudahLewat`, `buktiLengkap` |
| Tipe dan komponen React | PascalCase | `BarisKasus`, `KartuPersetujuan` |
| Konstanta tingkat modul | UPPER_SNAKE_CASE | `T0_BAWAAN`, `KATALOG`, `BISA_DIUBAH` |
| Kode galat | UPPER_SNAKE_CASE, terdaftar di `03-kontrak-api.md` | `TIDAK_DITEMUKAN`, `TENGGAT_LEWAT` |
| Berkas dan folder | huruf kecil dengan tanda hubung | `majukan-run.ts`, `kartu-persetujuan.tsx` |
| Tabel, kolom, nama alat | snake_case, dipetakan eksplisit di skema Drizzle | `catatan_aksi`, `ajukan_klaim` |
| Berkas uji | jalur sama dengan `src/`, akhiran `.test.ts` | `tests/inti/kalkulator.test.ts` |

## 5. TypeScript

- **Mode `strict` tetap aktif.** `@ts-expect-error` hanya boleh di uji, dengan alasan satu baris di atasnya.
- **Nilai yang belum dikenal bertipe `unknown`**, lalu dipersempit dengan Zod atau pemeriksaan tipe. Tipe `any` tidak dipakai.
- **Tipe diturunkan dari sumbernya**: `z.infer<typeof Skema>` untuk data dari luar, `typeof tabel.$inferSelect` untuk baris basis data. Bentuk data yang sama tidak ditulis dua kali.
- **Status dan jenis memakai union literal**, misalnya `'terbuka' | 'diajukan'`, bukan `enum`. `switch` atas union diakhiri cabang `default` yang memeriksa `never`, supaya status baru yang lupa ditangani gagal saat typecheck.
- **Ekspor bernama.** `export default` hanya untuk berkas yang diwajibkan Next.js dan alat konfigurasi: `page`, `layout`, `error`, `loading`, `not-found`, dan berkas `*.config.*`.
- **Impor langsung dari berkasnya** lewat alias `@/`, tanpa berkas `index.ts` pengumpul. Impor yang hanya tipe ditulis `import type`.
- **Fungsi pendek dengan kembali lebih awal.** Periksa syarat gagal di atas, lalu jalur utama tanpa sarang `if` yang dalam. Fungsi dengan lebih dari tiga parameter menerima satu objek.
- **`const` sebagai bawaan**, `let` hanya untuk nilai yang memang berubah.
- **Setiap Promise di-`await` atau dikembalikan.** Pekerjaan yang saling bebas dijalankan dengan `Promise.all`.
- **Tanda `!` (non-null assertion) hanya di uji.** Di kode aplikasi, kemungkinan `null` ditangani terang-terangan.
- **Format mengikuti berkas di sekitarnya.** Berkas baru memakai indentasi 2 spasi, kutip tunggal, dan titik koma, seperti kode di rencana fase. Berkas bawaan `create-next-app` dibiarkan.

## 6. Aturan domain

Bagian ini pindahan dari `01-keputusan-teknis.md` bagian 7.

- **Uang** selalu bilangan bulat rupiah bertipe `integer`. Tidak ada pecahan dan tidak ada `float`. Penjumlahan di SQL di-cast ke `bigint` lalu dibaca sebagai `number`. Tampilan memakai `rupiah()` dari `src/bersama/format.ts`.
- **Angka dari kode.** Nilai uang, tenggat, dan tanggal yang dipakai untuk bertindak selalu dihitung kode, tidak pernah diambil dari teks model (`04-spesifikasi-agen.md`).
- **Dua sumbu waktu.** Jam simulasi untuk semua hal bisnis: tenggat, waktu acuan, kapan klaim diajukan. Jam dinding untuk hal teknis: kunci run, pagar anggaran, kedaluwarsa toko, `dibuat_pada`. Di `02-model-data.md` tiap kolom waktu bertanda [sim] atau [nyata].
- **Waktu sebagai parameter.** Fungsi di `src/inti/` menerima waktu sebagai argumen dan tidak memanggil `new Date()` tanpa argumen. Aksi mengambil jam dinding dari `l.sekarang()`.
- **Hitungan hari.** Satu hari sama dengan 24 jam tepat. `tenggat = waktu_acuan + tenggat_hari x 24 jam`. Aksi masih boleh selama `waktu_sim <= tenggat`.
- **Teks dari luar** (alasan pembeli, alasan penolakan dari pasar, keterangan pelacakan) selalu ditaruh di kunci `teks_pihak_luar` saat dikembalikan ke model. Isinya data, tidak pernah dibaca sebagai perintah.
- **Tanggal** berupa objek `Date` di dalam kode dan string ISO 8601 di JSON.

## 7. Validasi, galat, dan log

- **Validasi di batas.** Setiap badan permintaan API, argumen alat dari model, badan webhook, dan keluaran terstruktur LLM divalidasi dengan Zod sebelum dipakai. Impor Zod: `import * as z from 'zod'`.
- **Satu bentuk galat API**: `{ "galat": { "kode": "KODE_KAPITAL", "pesan": "kalimat untuk pengguna" } }` dengan status HTTP yang sesuai. Jawaban sukses mengembalikan data langsung tanpa pembungkus.
- **Galat tak terduga** dicatat dengan `console.error` di `jawabGalat`, lalu klien menerima 500 dengan pesan umum. Isi galat asli, kueri SQL, dan alamat koneksi tetap di server.
- **Setiap `catch` melakukan sesuatu yang terlihat**: menjawab galat, mencatat lalu melempar ulang, atau menjalankan jalur cadangan yang tertulis di dokumen, misalnya model cadangan. `catch` kosong tidak ada.
- **Pesan galat untuk pengguna** berbahasa Indonesia, menyebut apa yang terjadi dan apa yang bisa dilakukan: "Tenggat klaim sudah lewat. Kasus ditutup sebagai hangus."
- **Log** tidak memuat kunci API, kode akses, isi cookie, atau data pribadi. `console.log` sisa debugging dihapus sebelum commit.

## 8. Basis data

- **Skema** ada di `src/db/skema.ts`. Perubahan skema selalu lewat `drizzle-kit generate`, dan berkas migrasi baru ikut di-commit. Migrasi yang sudah dijalankan di Supabase tidak diedit. Perbaikannya berupa migrasi baru.
- **Setiap kueri sisi Recourse disaring `toko_id` dari sesi**, bukan dari badan permintaan atau parameter URL. Data toko lain dijawab 404, bukan 403, supaya keberadaannya tidak bocor.
- **Kolom yang dibaca disebut** bila tabelnya punya kolom besar seperti `isi` di `langkah` atau berkas bukti.
- **Kueri di dalam perulangan** diganti satu kueri dengan `inArray` atau join, kecuali jumlahnya pasti kecil dan tetap.

## 9. Antarmuka (Next.js dan React)

- **Server Component sebagai bawaan.** `'use client'` hanya untuk komponen daun yang butuh state atau penangan kejadian: kartu persetujuan, pemompa run, tombol aksi, dan panel PasarSim.
- **Halaman membaca data di server** lewat aksi atau repo `src/layanan/`. Client Component tidak mengimpor `src/db/` atau `src/layanan/`.
- **`params`, `searchParams`, `cookies()`, dan `headers()` di-`await`**, karena di Next.js 16 semuanya Promise.
- **Tiga keadaan.** Setiap tampilan yang membaca data menangani keadaan ada isi, kosong, dan galat. Keadaan kosong memberi tahu langkah berikutnya, misalnya tombol "Periksa sekarang".
- **Warna dan huruf dari token** di `src/app/globals.css` sesuai `01-keputusan-teknis.md` bagian 9. Kode warna heks hanya ditulis di berkas token.
- **Komponen**: shadcn di `src/komponen/ui/`, komponen sendiri per sisi di `src/komponen/recourse/` dan `src/komponen/pasarsim/`. Satu komponen utama per berkas.
- **Aksesibilitas**: kontras teks minimal 4,5 banding 1, setiap tombol punya label teks, status tidak hanya dibedakan warna, fokus papan ketik terlihat, `<button>` untuk aksi dan `<Link>` untuk pindah halaman, gambar punya `alt`.
- **Teks antarmuka** berbahasa Indonesia dengan kalimat pendek. Tombol berupa kata kerja: "Setujui", "Tolak", "Periksa sekarang".

## 10. Agen dan LLM

Rinciannya di `04-spesifikasi-agen.md`. Yang paling sering terlewat saat menulis kode:

- **Satu alat satu berkas** di `src/agen/alat/`, didaftarkan di `KATALOG` (`src/agen/katalog-alat.ts`) bersama skema Zod argumennya.
- **Lima alat berpagar** (`ajukan_klaim`, `terima_kompensasi_sebagian`, `tutup_kasus_tanpa_hasil`, `ajukan_banding`, `tanggapi_retur`) selalu dijalankan lewat gerbang. Hanya keputusan gerbang yang membuka jalan ke PasarSim.
- **Prompt hanya di `src/agen/prompt.ts`.**
- **Uji tidak pernah memanggil model.** Uji memakai `tests/bantuan/model-tiruan.ts`. Pemanggilan model sungguhan hanya di skrip `skrip/uji-model.ts` dan `skrip/eval-*.ts`.

## 11. Keamanan

- **Rahasia hanya di variabel lingkungan.** `.env.local` tidak di-commit. Variabel baru ditambahkan ke `.env.example` tanpa nilai dan ke tabel di `01-keputusan-teknis.md` bagian 6.
- **Tanda tangan webhook** dibandingkan dengan `crypto.timingSafeEqual` setelah panjangnya diperiksa.
- **Foto contoh** di `public/contoh/` buatan tim sendiri, tanpa wajah, nama, alamat, atau nomor telepon asli.
- **Dependensi baru** hanya bila tidak bisa ditulis dalam beberapa baris dengan yang sudah terpasang. Versinya terkunci tanpa `^` (`.npmrc` sudah `save-exact=true`), dan alasannya ditulis di badan PR.

## 12. Uji

- **Uji dulu.** Setiap langkah kode di rencana fase mengikuti urutan: tulis uji, lihat gagal, tulis kode secukupnya, lihat lulus, rapikan, commit (indeks dokumen bagian 7).
- **Letak** di `tests/` dengan jalur yang sama seperti `src/`. Fungsi di `src/inti/` diuji tanpa basis data. Uji yang butuh basis data memakai PGlite lewat `tests/bantuan/db.ts`.
- **Nama uji** berupa kalimat bahasa Indonesia yang menyebut perilaku dan hasilnya: `'tepat di tenggat disetujui, satu milidetik sesudahnya ditolak'`.
- **Satu uji satu perilaku**, dengan susunan siapkan, jalankan, periksa. Angka di pernyataan diambil dari dokumen, bukan disalin dari keluaran kode.
- **Batas diuji di kedua sisi**: tepat di batas dan satu satuan sesudahnya.
- **Setiap perbaikan bug** dimulai dengan uji yang mereproduksi bug-nya.
- **Uji bebas urutan**: tiap uji menyiapkan datanya sendiri dan tidak bergantung pada uji lain atau jam dinding.

## 13. Komentar

- Komentar menjelaskan **alasan** yang tidak terlihat dari kode, satu baris, berbahasa Indonesia.
- Fungsi ekspor di `src/inti/` yang aturannya berasal dari dokumen diberi satu baris rujukan: `// 04-spesifikasi-agen.md bagian 7`.
- Kode yang tidak dipakai dihapus. Riwayatnya ada di git.
- Pekerjaan yang ditunda ditulis `// TODO(#27): ...` dengan nomor issue yang sudah ada.
- Jalan pintas yang disengaja ditulis `// jalan pintas: <batasnya>, <kapan diganti>`.

## 14. Git dan PR

- **Dua cabang tetap.**
  - `development` adalah cabang integrasi. Semua PR issue menuju ke sini.
  - `main` adalah versi produksi yang di-deploy Vercel (keputusan K-09), dan hanya menerima PR dari `development`.
- **Cabang kerja** `issue-<nomor>-<ringkas>` dibuat dari `development` terbaru, misalnya `issue-8-aturan-klaim`. Perubahan kode selalu masuk lewat PR ke `development`. Perubahan dokumen tanpa issue memakai cabang `dok-<ringkas>` dan PR berjudul `docs: ...`. Tidak ada commit langsung ke `development` atau `main`.
- **Pesan commit** mengikuti *Conventional Commits* berbahasa Indonesia: `<jenis>(<ruang>): <ringkasan>`.
  - Jenis: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `build`.
  - Ruang: `inti`, `agen`, `layanan`, `sim`, `db`, `api`, `ui`, `bersama`.
  - Ringkasan berupa kalimat perintah huruf kecil tanpa titik, paling panjang 72 karakter: `feat(inti): hitung nilai klaim paket hilang`.
  - Badan commit, bila perlu, menjelaskan alasan perubahan.
  - Tanpa trailer alat AI. Pemakaian AI dicatat di `catatan-pemakaian-ai.md`.
- **Commit kecil**, satu per siklus uji atau per langkah rencana. Setiap commit di `development` dan `main` lulus uji.
- **PR** berjudul seperti pesan commit, dengan badan berisi `Closes #<nomor>`, ringkasan perubahan, cara mengujinya, dan daftar definisi selesai (bagian 15) yang dicentang.
- **Tinjauan.** Setiap PR dibaca minimal satu anggota lain sebelum di-merge. PR berlabel `inti` dibaca sampai peninjaunya bisa menjelaskan isinya, supaya setiap bagian inti bisa dijelaskan minimal oleh dua orang kepada juri. Yang diperiksa peninjau ada di bagian "Untuk peninjau" di `.github/pull_request_template.md`.
- **Gerbang CI.** Ruleset di `.github/rulesets/` menahan merge sampai semua syarat ini terpenuhi:
  - `periksa-kode`, `periksa-alur`, dan `uji-asap` lulus.
  - Cabangnya sudah memuat `development` terbaru. Syarat ini tidak berlaku untuk PR rilis ke `main`.
  - Semua percakapan tinjauan selesai.
  - Satu anggota lain yang bukan pengirim commit terakhir menyetujuinya. Persetujuan gugur bila ada commit baru.
  - PR yang mengubah `.github/` atau `skrip/ci/` juga disetujui salah satu pemilik di `.github/CODEOWNERS`.
  - Label `tanpa-uji` hanya dipasang peninjau.
- **Merge ke `development`** dengan *squash and merge*, lalu cabang kerjanya dihapus.
- **Menutup issue.** `Closes #<nomor>` baru menutup issue otomatis saat perubahannya masuk ke cabang default, yaitu `main`. Karena antrean issue bergantung pada issue yang sudah ditutup, tutup issue begitu PR-nya di-merge ke `development`: `gh issue close <nomor> --comment "Selesai lewat #<PR>"`. Langkah manual ini hilang bila pemilik repo menjadikan `development` cabang default. Issue yang masih punya butir untuk dicek sesudah merge, misalnya cek produksi, baru ditutup sesudah butir itu lulus. Pesan commit dan pesan *squash*-nya tidak memuat `Closes #<nomor>`, supaya rilis ke `main` tidak menutupnya lebih dulu.
- **Rilis ke `main`** lewat PR dari `development` ke `main` berjudul `rilis: <isi singkat>`, di-merge dengan *create a merge commit* supaya commit tiap issue tetap terbaca di `main`.
  - Rilis dibuat setiap kali sebuah issue perlu dicek di produksi, dan paling lambat di akhir setiap milestone.
  - Pembekuan 3 Januari adalah rilis terakhir, dan tag `v1.0.0` dipasang di `main` sesudahnya.

## 15. Definisi selesai

PR sebuah issue kode siap di-merge bila semua ini benar. Issue-nya selesai sesudah butir yang ditunda ikut lulus.

- [ ] Semua butir "Selesai bila" di issue tercentang, kecuali yang baru bisa dicek sesudah merge. Butir itu ditulis di "Yang belum dicek", dan issue tetap terbuka sampai butir itu lulus
- [ ] Langkah task di rencana fase tercentang, dengan pengecualian yang sama. Bila berbeda dari rencana, rencananya diperbarui dengan alasan
- [ ] Uji baru pernah gagal sebelum kodenya ditulis, dan sekarang lulus
- [ ] `npm test`, `npm run typecheck`, `npm run lint`, dan `npm run build` bersih
- [ ] Dokumen `02`, `03`, atau `04` ikut diperbarui bila perilaku yang dijelaskannya berubah
- [ ] Tidak ada rahasia, data pribadi, `console.log` sisa, atau kode yang tidak dipakai
- [ ] Pemakaian AI hari itu tercatat di `catatan-pemakaian-ai.md`
- [ ] Catatan issue ditulis di `docs/progres-pengerjaan.md` bagian 3, dan bagian 1 berkas itu ditulis ulang
- [ ] Penulis bisa menjelaskan setiap baris tanpa membuka catatan

## 16. Aturan menulis teks

Berlaku untuk dokumen, komentar, pesan commit, judul dan badan PR, issue, dan teks antarmuka.

- Bahasa Indonesia dengan kalimat pendek, satu gagasan per kalimat.
- Tanpa tanda pisah panjang (em dash, U+2014) dan tanda pisah sedang (en dash, U+2013). Gantinya titik, koma, titik dua, atau kurung. Rentang ditulis dengan "sampai": "10 sampai 15 Desember".
- Uang ditulis `Rp120.000`, tanggal ditulis "13 Desember 2026".
- Klaim tentang dunia nyata (aturan marketplace, harga, versi) diberi sumber dan tanggal dibaca, seperti tanda [resmi] di `01-keputusan-teknis.md`.

## 17. Rujukan

- Conventional Commits 1.0.0: https://www.conventionalcommits.org/en/v1.0.0/
- Format `AGENTS.md`: https://agents.md/
- Dokumentasi Next.js yang sesuai versi terpasang: `node_modules/next/dist/docs/`
- Praktik Next.js App Router (Server Component sebagai bawaan, validasi Route Handler dengan Zod) diambil dari skill `nextjs-best-practices`. Cara menyusun `AGENTS.md` dan `CLAUDE.md` diambil dari skill `writing-for-agents`.
