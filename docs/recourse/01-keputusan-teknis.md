# Recourse: Keputusan Teknis dan Struktur Proyek

- Dokumen induk: `../2026-12-09-ide-a-rancangan.md` (selanjutnya disebut "rancangan")
- Disusun: 9 Desember 2026, dengan bantuan AI (catat di `../lomba/catatan-pemakaian-ai.md`). Bagian 7 dan 9 diperbarui 13 Desember 2026. Basis data diganti dari Neon ke Supabase pada 15 Desember 2026 (K-10).
- Status: **draf untuk ditinjau tim**. Belum ada kode yang ditulis dan belum ada perintah di dokumen ini yang dijalankan.
- Tujuan: menutup sepuluh hal yang oleh rancangan bagian 15 diserahkan ke pembangun, supaya tiap anggota tim menulis kode di atas keputusan yang sama.

Keterangan tanda:
- **[resmi]** = dibaca dari dokumentasi resmi atau registri npm pada 9 Desember 2026. Dibaca, bukan dijalankan.
- **[asumsi]** = keputusan saya yang belum dikonfirmasi tim.
- **[belum diuji]** = masuk akal menurut dokumentasi, tetapi baru terbukti setelah tugas uji model atau tugas terkait dikerjakan.

Bila dokumen ini berbeda dengan rancangan, lihat bagian 10. Di sana semua penajaman dan perubahan terhadap rancangan saya daftar terang-terangan.

## 1. Lima dokumen teknis dan pembacanya

| Dokumen | Isi | Pembaca utama |
|---|---|---|
| `01-keputusan-teknis.md` (ini) | Keputusan, tech stack, struktur folder, variabel lingkungan, peta layar, arah desain | Semua anggota |
| `02-model-data.md` | Tabel, kolom, status dan transisinya, data benih | Simulator dan data, backend |
| `03-kontrak-api.md` | API Recourse, API PasarSim, webhook | Frontend, simulator, backend |
| `04-spesifikasi-agen.md` | Loop, alat, gerbang, mandat, prompt, uji mutu | Agen dan backend |
| `05-aturan-penulisan-kode.md` | Pola aksi, penamaan, TypeScript, uji, commit, PR, definisi selesai | Semua anggota dan agen AI |

Rencana pengerjaan per fase ada di `../superpowers/plans/`. Rencana hanya memuat urutan kerja, berkas, tanda tangan fungsi, dan uji. Isi keputusan ada di `01` sampai `04`, dan cara menulis kodenya di `05`.

## 2. Ringkasan keputusan

Sepuluh hal dari rancangan bagian 15:

| No | Hal | Keputusan | Rincian |
|---|---|---|---|
| 1 | ORM dan migrasi | Drizzle ORM 0.45 dengan `pg` (node-postgres). Migrasi lewat `drizzle-kit generate` lalu `drizzle-kit migrate`, berkas SQL masuk repo | K-01 |
| 2 | Struktur folder | Satu proyek Next.js dengan folder `src/`, dipisah menurut sisi: Recourse, PasarSim, dan bersama | Bagian 5 |
| 3 | Pustaka komponen UI | shadcn/ui di atas Tailwind CSS 4, ikon dari `lucide-react` | Bagian 9 |
| 4 | Bunyi prompt sistem | Draf ada di `04-spesifikasi-agen.md` bagian 9. Tim wajib menguji dan menyuntingnya | |
| 5 | Bentuk persis API PasarSim | `03-kontrak-api.md` bagian B, C, dan D | |
| 6 | Isi data benih | `02-model-data.md` bagian 6 | |
| 7 | Tempat berkas bukti | Kolom `bytea` di PostgreSQL untuk unggahan (maksimal 1 MB per berkas), berkas statis di `public/contoh/` untuk foto contoh | K-02 |
| 8 | Cara masuk akun demo | Cookie berisi token toko. Pengunjung menekan "Coba demo". Juri memakai kode akses yang tercantum di README | K-07 |
| 9 | Ambang hari | `ambang_macet_hari` 1, 3, 5, atau 7 menurut tenggat jasa kirim | `02-model-data.md` bagian 6.1 |
| 10 | Desain visual | Huruf dan warna mengikuti situs contoh pilihan tim (ditetapkan 13 Desember 2026), token dan aturannya di bagian 9. Penerapannya dikerjakan lewat issue berlabel `jalur:frontend` | Bagian 9 |

Keputusan tambahan yang muncul saat merinci:

| Kode | Keputusan | Alasan satu kalimat |
|---|---|---|
| K-03 | Run dijeda bila dan hanya bila giliran model terakhir memuat pemanggilan alat yang belum dijawab | Satu aturan untuk semua jeda: izin, bukti, dan keputusan pasar |
| K-04 | Mode pemanggilan fungsi `ANY`, kasus diakhiri oleh alat, bukan oleh teks | Loop tidak perlu menebak arti teks bebas dari model |
| K-05 | Webhook hanya isyarat. Keadaan selalu diambil ulang lewat API oleh satu fungsi `sinkronkanToko` | Kejadian ganda atau hilang tidak merusak data |
| K-06 | Memakai `generateContent` dengan riwayat yang disimpan sendiri | Jejak dan putar ulang butuh riwayat mentah di basis data kita |
| K-08 | Cache Components Next.js dimatikan saat membuat proyek | Semua halaman bergantung pada cookie pengunjung |
| K-09 | Hanya ada dua lingkungan: lokal dan produksi | PasarSim dipanggil lewat alamat publik, dan deployment pratinjau Vercel berpelindung |
| K-10 | PostgreSQL di Supabase, bukan Neon | Ketua tim yang menyiapkan akunnya belum pernah memakai Neon, dan kode tidak perlu berubah |

## 3. Catatan keputusan

### K-01 ORM dan driver basis data

- **Masalah.** Butuh akses PostgreSQL bertipe untuk TypeScript, migrasi yang bisa diulang juri dari README, transaksi untuk kunci run, dan uji tanpa server basis data.
- **Pilihan.**

| Pilihan | Untung | Rugi |
|---|---|---|
| Drizzle 0.45 dengan `pg` (dipilih) | Mirip SQL sehingga mudah dijelaskan saat tanya jawab. Mendukung `db.transaction`. Jalan di transaction pooler Supabase tanpa setelan tambahan, selama kueri tidak diberi nama [resmi]. Bisa diuji dengan PGlite | Situs dokumentasi Drizzle kini menulis untuk jalur 1.0 `@rc`, jadi ada contoh yang tidak cocok persis |
| Drizzle dengan `postgres` (postgres.js) | Dipakai panduan Drizzle milik Supabase [resmi] | Perlu `prepare: false` di transaction pooler [resmi], dan `pg` sudah terpasang |
| Prisma | Alat migrasi matang | Lebih berat, dan lapisan kliennya lebih jauh dari SQL |

- **Keputusan.** `drizzle-orm@0.45`, `drizzle-kit@0.31`, `pg`, dan `attachDatabasePool` dari `@vercel/functions`. Uji memakai `@electric-sql/pglite` lewat `drizzle-orm/pglite`.
- **Yang dikorbankan.** Jalur 1.0 `@rc`. Alasannya: masih kandidat rilis.
- **Jebakan yang perlu diketahui** [resmi, dari perbandingan paket]: di 0.45 `bytea` belum diekspor (definisikan dengan `customType`), opsi klien bernama `schema` (di 1.0 menjadi `relations`), dan `.array()` masih bisa dirantai. Bila contoh di orm.drizzle.team tidak jalan, buka halaman perbedaan v0 dan v1 di sumber bagian 12.
- **Tinjau ulang bila** Drizzle 1.0 rilis stabil sebelum 16 Desember. Setelah tanggal itu jangan ganti versi mayor.

### K-02 Penyimpanan berkas bukti

- **Masalah.** Foto paket dan foto dari pembeli harus bisa diunggah, ditampilkan, dan dikirim ke Gemini. Rancangan bagian 10 menjanjikan satu-satunya layanan luar adalah Gemini.
- **Pilihan.** (a) `bytea` di PostgreSQL. (b) Vercel Blob atau penyimpanan objek lain. (c) teks base64 di kolom `text`.
- **Keputusan.** (a) untuk unggahan pengunjung, dibatasi 1 MB dan hanya JPEG, PNG, atau WebP. Foto bawaan toko demo tidak disalin per toko: barisnya menunjuk berkas statis di `public/contoh/`.
- **Yang dikorbankan.** Video kemas tidak bisa diunggah. Jenis bukti `video_kemas` tetap ada di tabel aturan sebagai bukti pilihan, tetapi di demo hanya tampil sebagai kotak yang tidak tercentang.
- **Hitungan kasar.** Paket gratis Supabase memberi 500 MB per proyek [resmi]. Dengan batas 1 MB per berkas, itu kira-kira 400 unggahan yang tersimpan bersamaan, sesudah disisihkan untuk data lain. Toko pengunjung dihapus setelah 24 jam, jadi ruang itu cukup. Pantau ukurannya di dashboard Supabase selama masa penjurian. Batas badan permintaan fungsi Vercel juga di atas 1 MB.
- **Tinjau ulang bila** produk dipakai seller sungguhan. Saat itu pindah ke penyimpanan objek.

### K-03 Jeda run sama dengan pemanggilan alat yang belum dijawab

- **Masalah.** Run bisa berhenti karena tiga hal: menunggu izin pemilik, menunggu bukti, dan menunggu keputusan pasar. Aturan Gemini [resmi]: semua `functionCall` dalam satu giliran model harus dijawab oleh `functionResponse` dalam satu giliran `user` berikutnya, dan `contents` tidak boleh berakhir dengan giliran `model`.
- **Keputusan.** Alat yang menjeda tidak langsung dijawab. Jawabannya ditulis belakangan oleh pihak yang ditunggu: API keputusan (pemilik) atau sinkronisasi (pasar). Selama ada pemanggilan yang belum dijawab, model tidak dipanggil.
- **Akibat baiknya.** Riwayat selalu berselang-seling dengan benar tanpa pesan sisipan. Tabel `langkah` hanya ditambah, tidak pernah diubah. Tiap jeda punya satu wujud di layar: kartu persetujuan, permintaan bukti, atau label "menunggu ekspedisi".
- **Yang dikorbankan.** Dari sisi model, `ajukan_klaim` terlihat seperti alat yang lama sekali baru menjawab. Itu tidak masalah karena pemanggilan model bersifat tanpa keadaan.
- Rinciannya ada di `04-spesifikasi-agen.md` bagian 3 dan 4.

### K-04 Mode `ANY` dan alat penutup

- **Masalah.** Dengan mode `AUTO`, model boleh menjawab dengan teks saja. Loop lalu harus menebak: itu tanda selesai, pertanyaan, atau menyerah?
- **Keputusan.** `functionCallingConfig.mode = ANY` dengan `allowedFunctionNames` yang dihitung kode menurut jenis dan status kasus [resmi: kedua parameter ada]. Kasus hanya berakhir lewat alat yang prasyaratnya dicek kode: `selesaikan_kasus`, `tutup_kasus_tanpa_hasil`, atau `tanggapi_retur`.
- **Yang dikorbankan.** Model tidak bisa "berbicara" bebas. Teks untuk pemilik dibawa lewat argumen alat (`buat_rencana`, `susun_klaim`, `alasan` pada alat berpagar, `jawab_pemilik`). Ini sejalan dengan anti-tujuan "agen terlihat seperti chatbot".
- **Tinjau ulang bila** uji model menunjukkan mode `ANY` membuat model sering memanggil alat yang tidak perlu. Gantinya `VALIDATED`.

### K-05 Webhook tipis dan satu fungsi sinkronisasi

- **Masalah.** Kejadian dari PasarSim bisa datang ganda, terlambat, atau hilang. Tombol "periksa sekarang" juga harus menghasilkan keadaan yang sama.
- **Keputusan.** Badan webhook hanya memuat jenis kejadian dan pengenal. Penerima memverifikasi tanda tangan, lalu memanggil `sinkronkanToko(tokoId)`: ambil jam simulasi, pesanan, pencairan, retur, dan status klaim lewat API, jalankan detektor, terapkan transisi, tandai yang lewat tenggat. Tombol "periksa sekarang" memanggil fungsi yang sama.
- **Syaratnya.** Semua langkah di dalamnya idempoten: kasus punya kunci unik `(toko_id, kunci_sumber)`, dan tiap transisi status memakai `UPDATE ... WHERE status = <status lama>`.
- **Yang dikorbankan.** Tiap kejadian memicu beberapa panggilan HTTP dan kueri. Untuk 150 pesanan itu ringan.

### K-06 `generateContent`, bukan Interactions API

- **Fakta** [resmi]: dokumentasi Gemini kini menganjurkan Interactions API untuk kode baru dan memberi label "legacy" pada `generateContent`, tetapi `generateContent` tetap didukung penuh.
- **Keputusan.** Tetap `generateContent` lewat `@google/genai`, dengan `contents` yang kita bangun sendiri dari tabel `langkah`.
- **Alasan.** Jejak, putar ulang tanpa LLM, dan jeda berhari-hari menuntut riwayat mentah ada di basis data kita. Contoh resmi untuk function calling, thought signature, dan keluaran terstruktur yang saya baca semuanya tersedia untuk `generateContent`.
- **Tinjau ulang bila** uji model menemukan perilaku function calling yang tidak bisa diatasi, atau setelah lomba.

### K-07 Identitas tanpa pustaka autentikasi

- **Keputusan.** Tidak ada pendaftaran, email, atau kata sandi. Tiap toko punya `token_sesi` acak yang disimpan di cookie `recourse_sesi` (`HttpOnly`, `SameSite=Lax`, `Secure` di produksi).
  - Pengunjung: "Coba demo" membuat toko baru dan memasang cookie. Toko kedaluwarsa 24 jam kemudian.
  - Juri: halaman `/masuk` menerima satu kode akses. Kode itu milik toko berjenis `tetap` dan dicantumkan di README bagian *demo credentials*. Menambah akun tetap adalah penambahan data, yang oleh guidebook digolongkan perawatan dan boleh dilakukan setelah kode dibekukan.
- **Aturan keras.** Setiap kueri data toko wajib menyaring dengan `toko_id` dari sesi. Kasus milik toko lain dijawab 404, bukan 403.
- **Yang dikorbankan.** Dua juri yang memakai kode akses yang sama melihat toko yang sama. Penangkalnya: README menganjurkan "Coba demo" untuk toko pribadi, dan tombol "reset demo" tersedia.

### K-08 Cache Components dimatikan

- **Fakta** [resmi]: sejak Next.js 16.4, `create-next-app` mengaktifkan Cache Components secara bawaan, dan bisa dimatikan dengan `--no-cache-components`.
- **Keputusan.** Dimatikan. Semua halaman Recourse membaca cookie dan data per toko, jadi tidak ada yang layak di-cache, dan tim tidak perlu mempelajari aturan `use cache` di tengah lomba.

### K-09 Dua lingkungan saja

- **Masalah.** Aplikasi memanggil PasarSim lewat alamat publiknya sendiri. Deployment pratinjau Vercel berpelindung login (dicek 15 Desember 2026: pratinjau `development` dialihkan ke halaman login Vercel), sehingga panggilan ke diri sendiri gagal.
- **Keputusan.** Kerja di lokal, lalu `main` langsung ke produksi. `APP_URL` dan `PASARSIM_URL` diisi alamat produksi. Jangan mengandalkan tautan pratinjau. Cabang `development` (ditambahkan 13 Desember 2026) diuji di lokal dan masuk produksi lewat PR rilis ke `main` (`05-aturan-penulisan-kode.md` bagian 14).

### K-10 Basis data di Supabase

- **Masalah.** Aplikasi di Vercel butuh PostgreSQL dengan paket gratis, yang tetap bisa dibuka juri sampai 19 Januari.
- **Pilihan.**

| Pilihan | Untung | Rugi |
|---|---|---|
| Supabase (dipilih) | Tidak tidur di sela pemakaian, sehingga permintaan pertama tidak menunggu basis data bangun | 500 MB per proyek. Proyek gratis dijeda bila aktivitasnya terlalu sedikit selama seminggu, dan hanya bisa dilanjutkan dengan tangan [resmi] |
| Neon (pilihan awal) | 1 GB per proyek. Bangun sendiri saat ada kueri [resmi] | Tidur setelah 5 menit diam [resmi]. Ketua tim belum pernah memakainya |

- **Keputusan.** Supabase, ditetapkan ketua tim pada 15 Desember 2026. Keduanya PostgreSQL, jadi skema, migrasi, uji PGlite, dan `src/db/klien.ts` tidak berubah. Yang berbeda hanya isi `DATABASE_URL` dan `DATABASE_URL_UNPOOLED` (bagian 6). Auth, Storage, dan Data API Supabase tidak dipakai: K-02 dan K-07 tetap berlaku.
- **Yang dikorbankan.** Separuh ruang penyimpanan, dan basis data yang bangun sendiri.
- **Menjaga proyek tidak dijeda.** Beberapa permintaan nyata per hari biasanya cukup, tetapi tidak dijamin [resmi]. Pengecekan tiap pagi di `../lomba/daftar-periksa-pengumpulan.md` bagian 10 memenuhi itu, jadi tidak perlu tugas terjadwal. Supabase mengirim email ke pemilik akun kira-kira seminggu sebelum menjeda. Bila terlanjur dijeda, buka proyek di dashboard lalu tekan **Resume project**. Datanya tetap utuh.
- **Jebakan yang perlu diketahui:**
  - Matikan Data API saat proyek dibuat. Bila menyala, tabel baru di skema `public` bisa terjangkau lewat REST kalau tidak dilindungi RLS [resmi], dan skema kita tidak memakai RLS.
  - Transaction pooler tidak mendukung *prepared statement* bernama [resmi]. Jangan memakai `.prepare('nama')` dari Drizzle. Kueri biasa dan `db.transaction` tidak memakai nama.
  - Keadaan sesi (`SET`, *advisory lock* tingkat sesi, `LISTEN`) hilang di antara transaksi [resmi]. Kunci run memakai `db.transaction`, jadi aman.
- **Tinjau ulang bila** proyek pernah dijeda sebelum 3 Januari, atau ukuran basis data melewati 400 MB.

## 4. Tech stack dan versi

**Status: ditetapkan tim pada 13 Desember 2026**, sesudah membandingkan dengan Python, Go, dan Rust. Alasannya: waktu tunggu didominasi Gemini dan basis data, bukan bahasa, sedangkan satu bahasa dan satu deploy menghemat waktu empat minggu.

Versi terbaru menurut dokumentasi dan registri npm per 9 Desember 2026 [resmi, belum dipasang]. Saat proyek dibuat, pasang versi terbaru lalu **kunci angka persisnya di `package.json` tanpa tanda `^`**, karena proposal mewajibkan daftar versi.

| Lapisan | Pilihan | Versi per 9 Des 2026 | Catatan |
|---|---|---|---|
| Runtime | Node.js | 24 (minimal 22.12) | Vitest 5 butuh Node 22.12 ke atas, `@google/genai` 3.8 butuh Node 22 ke atas |
| Bahasa | TypeScript, mode `strict` | ikut templat `create-next-app` | Zod 4 butuh TypeScript 5.5 ke atas |
| Aplikasi | Next.js (App Router) | 16.5.1 | Ada rilis keamanan terjadwal 15 Desember 2026, naikkan patch saat itu |
| UI | React | ikut templat | |
| Gaya | Tailwind CSS | 4.3.x | |
| Komponen | shadcn/ui (CLI `shadcn`) | 4.24.1 | Kode komponen disalin ke repo, lisensi MIT |
| Basis data | PostgreSQL di Supabase | paket gratis | 500 MB per proyek, egress 5 GB, 2 proyek aktif, dijeda bila sepi seminggu. Lihat K-10 |
| ORM | `drizzle-orm`, `drizzle-kit` | 0.45.4, 0.31.11 | Lihat K-01 |
| Driver | `pg`, `@vercel/functions` | terbaru | |
| LLM | Gemini lewat `@google/genai` | 3.8.0 | Lihat K-06 |
| Validasi | Zod | 4.6.7 | Impor `import * as z from "zod"` |
| Uji | Vitest, `vite-tsconfig-paths`, `@electric-sql/pglite` | 5.1.2, terbaru, 0.6.3 | Pasang juga `@types/node@24` |
| Skrip | `tsx` | terbaru | Untuk skrip di folder `skrip/` |
| Hosting | Vercel, paket Hobby | | Fluid compute aktif bawaan, batas fungsi 300 detik |

**Model Gemini** [resmi]: ID diisi lewat variabel lingkungan. Kandidat utama `gemini-4-hydrogen` atau `gemini-3.8-flash`, cadangan `gemini-3.5-flash-lite`. Ketiganya mendukung function calling, masukan gambar, dan keluaran terstruktur. Pemilihan akhirnya lewat tugas uji model di fase 1. Catatan: sejak `gemini-3.6-flash` dan `gemini-3.5-flash-lite`, parameter `temperature`, `topP`, dan `topK` diabaikan, jadi jangan mengandalkannya untuk membuat jawaban seragam.

**Perintah pembuatan proyek.** Susunan ini saya rangkai dari tabel flag resmi, tidak tercetak utuh di dokumentasi, dan belum dijalankan:

```bash
npx create-next-app@latest recourse --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --no-cache-components
```

`AGENTS.md` dan `CLAUDE.md` di akar repo ditulis tim pada 13 Desember 2026 dan tetap dipakai. Keduanya menyuruh agen AI membaca dokumen ini sebelum menulis kode.

## 5. Struktur folder

```
recourse/                           akar repo (dibuat oleh create-next-app)
  README.md  LICENSE  .env.example
  package.json  drizzle.config.ts  vitest.config.ts
  docs/                             folder dokumen ini, dipindahkan ke dalam repo
  drizzle/                          berkas migrasi SQL hasil drizzle-kit generate
  public/contoh/                    foto contoh buatan tim sendiri, tanpa data pribadi
  skrip/                            skrip CLI yang dijalankan dengan tsx
  src/
    app/
      (recourse)/                   halaman Recourse: beranda publik, masuk, dasbor, kasus, mandat, bukti, putar ulang
      (pasarsim)/pasarsim/          halaman panel PasarSim
      api/                          API Recourse
      sim/api/v1/                   API seller PasarSim
      sim/panel/                    API panel PasarSim
    db/                             skema.ts, klien.ts, tipe.ts, aturan.ts
    bersama/                        dipakai kedua sisi: aturan klaim, tanda tangan webhook, galat, format
    inti/                           logika Recourse yang murni, tanpa basis data dan tanpa jaringan
    agen/                           loop, pelaksana alat, alat, klien model, prompt
    layanan/                        sisi Recourse yang menyentuh basis data atau jaringan
    sim/                            logika PasarSim
    komponen/                       komponen React (ui/ dari shadcn, sisanya per fitur)
  tests/                            uji Vitest, mengikuti susunan src/
```

Isi tiap folder logika:

| Folder | Berkas utama | Tanggung jawab |
|---|---|---|
| `src/inti/` | `kalkulator.ts`, `detektor.ts`, `gerbang.ts`, `mandat.ts`, `riwayat.ts`, `jejak.ts`, `kartu.ts`, `bukti.ts`, `validator-klaim.ts`, `alat-tersedia.ts`, `tipe.ts` | Fungsi murni: masukan data, keluaran keputusan. Seluruh aturan bisnis yang akan ditanya juri ada di sini |
| `src/agen/` | `majukan-run.ts`, `pelaksana.ts`, `jawab-tertunda.ts`, `katalog-alat.ts`, `alat/*.ts`, `model.ts`, `prompt.ts` | Menghubungkan model, alat, gerbang, dan tabel `langkah` |
| `src/layanan/` | `lingkungan.ts`, `pasar-klien.ts`, `sinkron.ts`, `repo-kasus.ts`, `repo-run.ts`, `repo-persetujuan.ts`, `repo-mandat.ts`, `repo-bukti.ts`, `sesi.ts`, `papan.ts`, `anggaran.ts`, `penerjemah-mandat.ts` | Kueri Drizzle sisi Recourse, klien HTTP ke PasarSim, sesi, dan panggilan LLM di luar loop |
| `src/sim/` | `benih.ts`, `skenario.ts`, `jam.ts`, `keputusan-klaim.ts`, `kejadian.ts`, `webhook-kirim.ts`, `repo-sim.ts`, `otentikasi.ts` | Semua perilaku pasar simulasi |
| `src/bersama/` | `nilai.ts`, `aturan.ts`, `aturan-benih.ts`, `tanda-tangan.ts`, `galat.ts`, `format.ts`, `tipe-pasar.ts` | Hal yang memang harus sama di kedua sisi |

**Aturan batas modul.** Rancangan bagian 8 menuntut PasarSim hanya dipanggil lewat HTTP. Aturannya di kode:

1. Berkas di `src/sim/`, `src/app/sim/`, dan `src/app/(pasarsim)/` tidak boleh mengimpor dari `src/inti/`, `src/agen/`, `src/layanan/`, atau `src/app/api/`.
2. Berkas di `src/inti/`, `src/agen/`, `src/layanan/`, `src/app/api/`, dan `src/app/(recourse)/` tidak boleh mengimpor dari `src/sim/`.
3. Kedua sisi boleh mengimpor `src/bersama/` dan `src/db/`. Sisi Recourse tidak pernah menyentuh tabel berawalan `sim_`, dan sisi PasarSim hanya menyentuh tabel `sim_` ditambah membaca `aturan_klaim`.
4. Satu-satunya tabel yang dibaca kedua sisi adalah `aturan_klaim`, sesuai rancangan bagian 7.6.

Aturan 1 dan 2 dijaga oleh uji otomatis `tests/batas-modul.test.ts` yang memindai pernyataan impor.

## 6. Variabel lingkungan

Semua hanya ada di server. Repo hanya berisi `.env.example` tanpa nilai rahasia.

| Nama | Contoh | Guna |
|---|---|---|
| `DATABASE_URL` | `postgresql://...pooler.supabase.com:6543/postgres?...` | Koneksi aplikasi, lewat *transaction pooler* |
| `DATABASE_URL_UNPOOLED` | `postgresql://...pooler.supabase.com:5432/postgres?...` | Koneksi `drizzle-kit migrate`, lewat *session pooler* |
| `GEMINI_API_KEY` | | Kunci Gemini API |
| `GEMINI_MODEL_UTAMA` | `gemini-4-hydrogen` | Diputuskan di tugas uji model |
| `GEMINI_MODEL_CADANGAN` | `gemini-3.5-flash-lite` | Dipakai bila model utama kena kuota atau galat |
| `APP_URL` | `http://localhost:3000` | Alamat publik aplikasi, dipakai untuk `url_webhook` dan tautan |
| `PASARSIM_URL` | `http://localhost:3000/sim/api/v1` | Alamat dasar API seller PasarSim. Kelak diganti alamat penghubung marketplace asli |
| `PASARSIM_ADMIN_KEY` | acak 32 byte heks | Membuat, mereset, dan menghapus toko simulasi |
| `WEBHOOK_SECRET` | acak 32 byte heks | Rahasia bersama tanda tangan webhook |
| `BATAS_PANGGILAN_LLM_HARIAN` | `2000` | Pagar anggaran global per hari |
| `BATAS_RUN_PER_TOKO_PER_HARI` | `12` | Pagar per toko per hari |
| `BATAS_TOKO_BARU_PER_HARI` | `300` | Pagar jumlah toko pengunjung baru per hari |

Angka tiga pagar terakhir adalah titik awal [asumsi]. Sesuaikan setelah tahu harga per kasus dari tugas uji model.

**Mengisi dua alamat Supabase:**

1. Salin keduanya dari tombol **Connect** di dashboard proyek: *Transaction pooler* (port 6543) dan *Session pooler* (port 5432). Nama host tidak bisa ditebak dari region, jadi jangan diketik sendiri [resmi].
2. Jangan memakai *Direct connection*. Di paket gratis alamat itu hanya bisa dijangkau lewat IPv6 [resmi].
3. Tambahkan `?uselibpqcompat=true&sslmode=require` di ujung keduanya. Tanpa itu `pg` menyambung tanpa enkripsi. Dengan `sslmode=require` saja, `pg` 8 ikut memeriksa sertifikat dan menolak sertifikat Supabase dengan galat `SELF_SIGNED_CERT_IN_CHAIN` (diuji 15 Desember 2026). Pilihan ini mengenkripsi koneksi tanpa memeriksa identitas server.
4. Pakai kata sandi basis data yang hanya berisi huruf dan angka, supaya tidak perlu diubah ke bentuk aman URL.

## 7. Konvensi kode

Dipindahkan ke `05-aturan-penulisan-kode.md` pada 13 Desember 2026, bersama aturan pola aksi, uji, commit, PR, dan definisi selesai.

## 8. Peta layar dan rute

| Rute | Layar | Isi dan aksi |
|---|---|---|
| `/` | Beranda publik | Penjelasan tiga kalimat, label bahwa pasarnya simulasi, tautan putar ulang, tombol "Coba demo", tautan "Masuk akun juri". Wajib terbuka tanpa login karena menjadi tujuan QR poster |
| `/putar-ulang` | Putar ulang publik | Linimasa satu kasus asli yang direkam, bisa dimajukan langkah demi langkah, tanpa memanggil LLM |
| `/masuk` | Masuk akun demo | Satu isian kode akses |
| `/dasbor` | Papan uang | Empat angka uang, hitungan retur, "perlu keputusan Anda", "dikerjakan agen sendiri", antrian kasus, jam simulasi, tombol "Periksa sekarang", tautan ke panel PasarSim |
| `/kasus/[id]` | Detail kasus | Ringkasan dan hitung mundur, rencana agen, kartu persetujuan atau permintaan bukti, jejak, tombol putar ulang, "salin teks klaim", "unduh bukti" |
| `/mandat` | Mandat | Daftar mandat, lima langkah pembuatan (tulis, tafsiran, uji pada kasus lama, aktifkan), tombol matikan |
| `/bukti` | Pustaka bukti | Daftar bukti per pesanan, unggah, "pakai foto contoh" |
| `/pasarsim` | Panel PasarSim | Jam simulasi dan "Maju 1 hari", pesanan dalam pengiriman dengan tombol kejadian, klaim yang menunggu dengan tombol putuskan, retur |

Sketsa papan uang dan kartu persetujuan ada di rancangan bagian 6.3 dan tetap menjadi acuan tata letak.

Halaman adalah Server Component yang membaca data lewat fungsi di `src/layanan/`. Bagian interaktif (kartu persetujuan, pemompa run, panel) adalah Client Component yang memanggil Route Handler lalu `router.refresh()`. Tidak ada pustaka pengambilan data tambahan.

**Pemompa run.** Selama tab dasbor atau halaman kasus terlihat dan masih ada run berstatus `berjalan`, peramban memanggil `POST /api/maju` berulang-ulang. Saat tab disembunyikan pemompa berhenti. Dengan begitu pengunjung yang langsung pergi hampir tidak memakan kuota LLM dan egress basis data.

## 9. Arah desain visual

Ditetapkan tim pada 13 Desember 2026: huruf dan warna mengikuti situs contoh pilihan tim, yaitu templat Signal di 21st.dev (lihat bagian 12). Arah awal (latar netral dengan aksen hijau kebiruan) tidak dipakai lagi. Gambaran lengkapnya ada di Konsep 4 "Hangat" pada kanvas https://claude.ai/artifact/4xvo8DuVxZ8xMPSizUvFMx (masih privat, bagikan dulu bila anggota tim perlu membukanya). Situs contoh hanya dipakai sebagai acuan tampilan. Tidak ada kode yang disalin darinya.

Yang tidak berubah dari rancangan: urutan layar tetap angka uang, lalu antrian keputusan, lalu daftar kasus. Tidak ada gelembung obrolan. Merah hanya untuk tenggat di bawah 24 jam.

### 9.1 Huruf

| Peran | Huruf | Dipakai untuk |
|---|---|---|
| Judul | Instrument Serif 400, tegak dan miring | Judul halaman dan kartu, angka uang besar di papan uang, satu kata miring berwarna jingga untuk penekanan |
| Isi | Geist 400, 500, 600 | Teks isi, tombol, isi tabel |
| Label dan angka sejajar | Geist Mono 400, 500 | Label huruf besar, nomor pesanan, jam, nominal di kolom tabel |

- Muat lewat `next/font/google`. Geist dan Geist Mono sudah dipasang di `src/app/layout.tsx`. Tinggal menambah `Instrument_Serif` dengan `weight: '400'` dan `style: ['normal', 'italic']`.
- Instrument Serif hanya punya satu ketebalan. Penekanan dibuat dengan huruf miring, bukan tebal.
- Nominal yang harus sejajar dalam kolom memakai Geist Mono, karena lebar setiap angkanya sama. Angka uang besar di papan tidak perlu sejajar, jadi boleh memakai Instrument Serif.
- Label memakai Geist Mono 11 px huruf besar dengan jarak huruf 0,14em. Label bagian boleh diawali titik jingga 6 px.
- Templat `create-next-app` menimpa Geist dengan Arial di `body` (`src/app/globals.css`). Hapus baris itu saat token dipasang.

### 9.2 Warna

Nama token mengikuti variabel CSS shadcn supaya komponen langsung memakainya. Kontras dihitung dengan rumus WCAG 2.x terhadap latar yang disebut.

| Token | Hex | Dipakai untuk | Kontras |
|---|---|---|---|
| `--background` | `#F7F5F0` | Latar halaman | dasar |
| `--card` | `#FDFCFA` | Kartu dan panel | dasar |
| `--muted` | `#ECE8E1` | Latar status netral, tab aktif | dasar |
| `--border` | `#DDD7CF` | Garis dan pembatas | hiasan |
| `--foreground` | `#1A1614` | Teks utama, latar tombol utama | 16,5:1 di latar |
| `--muted-foreground` | `#6D655F` | Teks redup | 5,2:1 di latar, 4,7:1 di `--muted` |
| `--sinyal` | `#E84F17` | Garis waktu agen, titik label, kata miring di judul | 3,5:1, hanya untuk hiasan dan teks 24 px ke atas |
| `--sinyal-teks` | `#B93D0D` | Teks jingga ukuran biasa, angka "Kembali" | 5,2:1 di latar, 4,8:1 di `--sinyal-lembut` |
| `--sinyal-lembut` | `#FBEAE2` | Latar sorotan angka "Kembali" | dasar |
| `--destructive` | `#CE2727` | Latar penuh label tenggat di bawah 24 jam, teks putih | 5,3:1 |

Mode gelap tidak wajib untuk demo. Bila dibuat: latar `#0E0B09`, kartu `#171310`, garis `#2C2825`, teks `#F3EFE8` (17,1:1), teks redup `#A69E96` (7,4:1), jingga `#F7733B` (7,0:1).

**Aturan jingga.** Jingga menandai kerja agen dan sorotan uang yang kembali. Jingga tidak dipakai untuk peringatan dan tidak dipakai sebagai latar besar. Tombol utama berwarna `--foreground` dengan teks `--background`, bukan jingga.

### 9.3 Status kasus

Setiap status punya tanda bentuk atau ikon, jadi tidak hanya dibedakan dengan warna.

| Status | Teks dan latar | Tanda | Kontras |
|---|---|---|---|
| Perlu keputusan | `#8A5300` di `#F7EEE1` | Ikon orang | 5,5:1 |
| Agen bekerja | `--foreground` di `--muted` | Titik jingga | 14,7:1 |
| Menunggu ekspedisi | `--muted-foreground` di `--muted` | Lingkaran kosong | 4,7:1 |
| Dana masuk | `#065F46` di `#E3F4EC` | Ikon centang | 6,7:1 |
| Hangus | `--muted-foreground`, tanpa latar | Garis tepi putus-putus | 5,2:1 |
| Sisa di bawah 24 jam | Putih di `--destructive` | Ikon jam | 5,3:1 |

### 9.4 Bentuk dan pola

- Sudut 14 px untuk elemen biasa (`--radius: 0.875rem`) dan 24 px untuk panel besar. Tombol dan label status berbentuk pil.
- Bayangan tipis hanya untuk panel besar, misalnya jendela dasbor dan kartu persetujuan.
- **Kartu persetujuan** berbentuk garis waktu. Langkah agen (PERISTIWA, ALAT, ATURAN) dihubungkan garis `--sinyal`, lalu diakhiri langkah "ANDA" berlatar `#F7EEE1` yang memuat tombol Setujui, Ubah lalu setujui, Tolak, dan Tanya agen. Panel kanan memuat SEKARANG, JIKA DISETUJUI, dan BUKTI. Isinya tetap mengikuti rancangan bagian 6.3.
- **PasarSim** tetap ungu keabu-abuan supaya jelas berbeda dari Recourse: pita `#3E3952` bertuliskan "SIMULASI, bukan marketplace sungguhan" dengan teks putih (11,0:1), latar `#EEECF3`, teks `#4F4964` (7,3:1). Jangan memakai jingga, hijau, atau paduan warna yang mengingatkan pada marketplace tertentu.

### 9.5 Komponen dan aksesibilitas

- **Komponen shadcn yang dipakai:** `button`, `card`, `badge`, `table`, `dialog`, `tabs`, `textarea`, `input`, `alert`, `sonner`. Tambahkan seperlunya, jangan memasang semuanya.
- **Aksesibilitas minimum:** kontras teks 4,5 banding 1 (`--sinyal` hanya untuk teks besar), semua tombol punya label teks, status tidak hanya dibedakan dengan warna.
- **Risiko yang diterima tim:** jingga `#E84F17` dekat dengan warna Shopee. Recourse tidak memakai logo, nama, atau tata letak marketplace mana pun, dan jingga hanya menjadi aksen. Bila juri atau seller mengira Recourse bagian dari Shopee, geser aksen ke arah merah bata tanpa mengubah aturan lainnya.

## 10. Penajaman dan perubahan terhadap rancangan

Daftar ini perlu dibaca tim sebelum menyetujui dokumen teknis.

1. **Dua alat tambahan.** `selesaikan_kasus` (menutup kasus setelah kode memastikan ganti rugi ada di pencairan) dan `jawab_pemilik` (untuk pilihan "tanya agen"). Rancangan bagian 7.3 menyebut nama alat hanya ilustrasi.
2. **`ambil_aturan_klaim`, `hitung_tenggat`, `hitung_nilai_klaim`, dan `ajukan_klaim` tidak menerima jasa kirim, jenis kasus, atau angka dari model.** Semuanya membaca kasus yang sedang dikerjakan. Ini penegakan langsung dari "angka dari kode".
3. **Bukti wajib yang kurang membuat `ajukan_klaim` ditolak, bukan dinaikkan ke manusia.** Ini mengikuti rancangan 7.2 ("ditolak bila bukti wajib belum lengkap"). Yang dinaikkan ke manusia adalah bukti yang lengkap tetapi ditandai meragukan.
4. **Arti "hangus" dipersempit.** Hangus hanya untuk kasus yang masih terbuka saat tenggatnya lewat. Kasus yang diabaikan menurut mandat atau ditutup atas keputusan pemilik punya status sendiri dan tidak masuk angka hangus.
5. **Papan uang memakai jendela 30 hari simulasi terakhir, bukan "bulan ini".** Dengan jam simulasi yang bisa mulai di awal bulan, "bulan ini" bisa kosong. Uji mandat pada kasus lama memakai jendela yang sama.
6. **Banding tidak punya tenggat di simulasi.** Rancangan risiko nomor 3 menyebut tenggat banding belum bersumber. Batas keras "lewat tenggat" berlaku untuk `ajukan_klaim` dan `tanggapi_retur`.
7. **Banding yang ditolak menutup kasus secara otomatis** dengan alasan tercatat, karena tidak ada jalur lain.
8. **Detektor paket macet disederhanakan.** Paket dianggap macet bila belum berstatus terkirim saat jam simulasi mencapai estimasi tiba ditambah `ambang_macet_hari`. Rancangan menulis "pelacakan tidak bergerak". Di data simulasi keduanya sama.
9. **Kasus bernilai Rp0 tidak dibuka.** Contohnya pesanan dengan ongkir Rp0 tanpa asuransi.
10. **Mandat hanya untuk `paket_hilang`.** Kalimat mandat tentang retur ditolak penerjemah dengan penjelasan, sesuai batas keras nomor 1.
11. **Batas `nilai_maks` dan `nilai_min` bersifat inklusif**, dan tafsiran yang ditampilkan ke pemilik dibuat oleh kode dari bentuk terstruktur, bukan oleh LLM. "Di bawah 150 ribu" menjadi `nilai_maks: 149999`.
12. **Tawaran "koreksi menjadi aturan" dibuat oleh templat kode**, lalu melewati lima langkah mandat seperti biasa.
13. **Tidak ada tabel baru di luar daftar rancangan.** Permintaan bukti disimpan di tabel `persetujuan` dengan `jenis = 'permintaan_bukti'`, dan pagar anggaran dihitung dari tabel `langkah`.
14. **Rencana wajib dibuat lebih dulu.** Pada giliran pertama hanya `buat_rencana` yang tersedia, sehingga pemecahan tugas selalu terlihat di jejak.
15. **Penolakan pemilik dibatasi.** Usulan yang ditolak dijawab ke agen beserta alasannya, lalu agen boleh memperbaiki usulan atau mengusulkan aksi lain. Bila pemilik menolak alat yang sama dua kali dalam satu run, run dihentikan dan kasus menunggu pemilik.
16. **Satu jeda per giliran.** Setelah satu pemanggilan alat menjeda run, pemanggilan lain di giliran yang sama tidak dijalankan dan dijawab galat `SATU_JEDA_PER_GILIRAN`. Dengan begitu tiap run hanya menunggu satu hal.
17. **Bukti yang dipakai adalah berkas terbaru tiap jenis.** Tanda "meragukan" juga dibaca dari berkas terbaru, sehingga pemilik bisa menghapus keraguan dengan mengunggah foto baru.

## 11. Yang masih terbuka

| No | Pertanyaan | Dampak | Penanggung jawab |
|---|---|---|---|
| 1 | Bolehkah alat AI ikut menulis kode inti? **Terjawab 13 Des (#3):** boleh, asal dideklarasikan (`docs/lomba/catatan-pemakaian-ai.md` bagian 3) | Menentukan siapa mengerjakan rencana. Sampai ada jawaban, tim menulis sendiri | Ketua tim, tanya panitia |
| 2 | Berapa orang, bisa TypeScript atau tidak, berapa jam per minggu? **Terjawab 13 Des (#2):** empat orang, semua bisa TypeScript, tanpa pemilik jalur tetap (indeks bagian 5 nomor 3). Jam kerja fleksibel, tanpa jumlah jam tetap per minggu | Pembagian tugas tiap fase dan garis potong | Tim |
| 3 | Bersediakah tim mengisi saldo Gemini sekitar US$5 sampai US$10? | Tanpa itu demo publik bergantung pada kuota gratis | Tim |
| 4 | Apakah model cadangan menerima thought signature dari model utama? | Cara pindah model di tengah run | Tugas uji model, fase 1 |
| 5 | Apakah aturan klaim di Seller Centre masih sama dengan artikel 2024? **Terjawab 14 Des (#5):** tidak. Angka diganti dengan halaman resmi publik Shopee dan TikTok Shop (`02-model-data.md` bagian 6.1). Seller Centre sendiri belum dicek. Tidak ada seller yang bisa diwawancarai, dan akun seller milik satu anggota tim belum dipakai untuk mengecek | Isi tabel `aturan_klaim` | Anggota yang mengambil issue #5, paling lambat 15 Desember |
| 6 | Jenis kasus ketiga tetap selisih berat? **Terjawab 16 Des (#22):** tidak. Selisih berat dipotong tanpa pengganti, jadi Recourse hanya menangani paket hilang dan retur (rancangan bagian 6.1) | Fase 4 Task 1 tidak dikerjakan | Tim, dikunci 16 Desember |

## 12. Sumber

Dibaca pada 9 Desember 2026. Halaman dokumentasi sering berubah, jadi buka ulang sebelum mengutip di proposal.

- Next.js, `create-next-app`: https://nextjs.org/docs/app/api-reference/cli/create-next-app
- Next.js, Route Handler: https://nextjs.org/docs/app/api-reference/file-conventions/route
- Next.js, `after`: https://nextjs.org/docs/app/api-reference/functions/after
- Next.js, panduan Vitest: https://nextjs.org/docs/app/guides/testing/vitest
- Vercel, batas fungsi dan Fluid compute: https://vercel.com/docs/functions/limitations dan https://vercel.com/docs/fluid-compute
- Drizzle, perbedaan v0 dan v1: https://orm.drizzle.team/docs/v0-v1-changes
- Drizzle, PGlite: https://orm.drizzle.team/docs/connect-pglite
- Gemini, daftar model: https://aistudio.google.com/docs/models
- Gemini, function calling: https://aistudio.google.com/docs/function-calling
- Gemini, thought signatures: https://aistudio.google.com/docs/thought-signatures
- Gemini, keluaran terstruktur: https://aistudio.google.com/docs/structured-output
- Gemini, galat API: https://aistudio.google.com/docs/api-errors
- SDK `@google/genai`: https://github.com/googleapis/js-genai
- Zod 4: https://zod.dev/
- shadcn/ui untuk Next.js: https://ui.shadcn.com/docs/installation/next
- Vitest: https://vitest.dev/guide/

Ditambahkan 15 Desember 2026 untuk K-10:

- Supabase, cara koneksi: https://supabase.com/docs/guides/database/connecting-to-postgres
- Supabase, panduan Drizzle: https://supabase.com/docs/guides/database/drizzle
- Supabase, *prepared statement*: https://supabase.com/kb/troubleshooting/disabling-prepared-statements-qL8lEL
- Supabase, batas paket gratis: https://supabase.com/docs/guides/platform/billing-on-supabase
- Supabase, jeda proyek gratis: https://supabase.com/docs/guides/platform/free-project-pausing dan https://supabase.com/kb/faqs/platform/free-project-pausing
- Supabase, mematikan Data API: https://supabase.com/docs/guides/api/securing-your-api
- Supabase, region: https://supabase.com/docs/guides/platform/regions
- Neon, paket dan batas (pembanding): https://neon.com/docs/introduction/plans

Ditambahkan 13 Desember 2026 untuk bagian 9:

- Situs contoh, templat Signal di 21st.dev: https://signal-ai-agent-platform-template-with-a-live-gpu--v1.21st.app/
- Instrument Serif di Google Fonts: https://fonts.google.com/specimen/Instrument+Serif
- Geist di Google Fonts: https://fonts.google.com/specimen/Geist
- WCAG 2.2, kontras minimum: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
