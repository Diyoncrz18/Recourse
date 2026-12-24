# Recourse: Keputusan Teknis dan Struktur Proyek

- Dokumen induk: `../2026-12-09-ide-a-rancangan.md` (selanjutnya disebut "rancangan")
- Disusun: 9 Desember 2026, dengan bantuan AI (catat di `../lomba/catatan-pemakaian-ai.md`). Bagian 7 diperbarui 13 Desember 2026, bagian 9 ditulis ulang 23 Desember 2026. Basis data diganti dari Neon ke Supabase pada 15 Desember 2026 (K-10). Sambungan model diganti dari Gemini langsung ke 9router pada 24 Desember 2026 (K-06).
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
| 10 | Desain visual | Konsep "Fokus" (dipilih 23 Desember 2026, menggantikan "Hangat" dari 13 Desember 2026), token dan aturannya di bagian 9. Penerapannya dikerjakan lewat issue berlabel `jalur:frontend` | Bagian 9 |

Keputusan tambahan yang muncul saat merinci:

| Kode | Keputusan | Alasan satu kalimat |
|---|---|---|
| K-03 | Run dijeda bila dan hanya bila giliran model terakhir memuat pemanggilan alat yang belum dijawab | Satu aturan untuk semua jeda: izin, bukti, dan keputusan pasar |
| K-04 | Model wajib memanggil alat (`tool_choice: 'required'`, diperiksa lagi oleh klien), kasus diakhiri oleh alat, bukan oleh teks | Loop tidak perlu menebak arti teks bebas dari model |
| K-05 | Webhook hanya isyarat. Keadaan selalu diambil ulang lewat API oleh satu fungsi `sinkronkanToko` | Kejadian ganda atau hilang tidak merusak data |
| K-06 | Chat Completions lewat 9router, dengan riwayat yang disimpan sendiri | Jejak dan putar ulang butuh riwayat mentah di basis data kita |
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

- **Masalah.** Foto paket dan foto dari pembeli harus bisa diunggah, ditampilkan, dan dikirim ke model. Rancangan bagian 10 menjanjikan satu-satunya layanan luar adalah model, yang dipanggil lewat 9router.
- **Pilihan.** (a) `bytea` di PostgreSQL. (b) Vercel Blob atau penyimpanan objek lain. (c) teks base64 di kolom `text`.
- **Keputusan.** (a) untuk unggahan pengunjung, dibatasi 1 MB dan hanya JPEG, PNG, atau WebP. Foto bawaan toko demo tidak disalin per toko: barisnya menunjuk berkas statis di `public/contoh/`.
- **Yang dikorbankan.** Video kemas tidak bisa diunggah. Jenis bukti `video_kemas` tetap ada di tabel aturan sebagai bukti pilihan, tetapi di demo hanya tampil sebagai kotak yang tidak tercentang.
- **Hitungan kasar.** Paket gratis Supabase memberi 500 MB per proyek [resmi]. Dengan batas 1 MB per berkas, itu kira-kira 400 unggahan yang tersimpan bersamaan, sesudah disisihkan untuk data lain. Toko pengunjung dihapus setelah 24 jam, jadi ruang itu cukup. Pantau ukurannya di dashboard Supabase selama masa penjurian. Batas badan permintaan fungsi Vercel juga di atas 1 MB.
- **Tinjau ulang bila** produk dipakai seller sungguhan. Saat itu pindah ke penyimpanan objek.

### K-03 Jeda run sama dengan pemanggilan alat yang belum dijawab

- **Masalah.** Run bisa berhenti karena tiga hal: menunggu izin pemilik, menunggu bukti, dan menunggu keputusan pasar. Aturan format OpenAI [resmi, dibaca 24 Desember 2026]: setiap pemanggilan di `tool_calls` pesan asisten dijawab satu pesan `tool` dengan `tool_call_id` yang sama, sebelum percakapan dilanjutkan.
- **Keputusan.** Alat yang menjeda tidak langsung dijawab. Jawabannya ditulis belakangan oleh pihak yang ditunggu: API keputusan (pemilik) atau sinkronisasi (pasar). Selama ada pemanggilan yang belum dijawab, model tidak dipanggil.
- **Akibat baiknya.** Riwayat selalu berselang-seling dengan benar tanpa pesan sisipan. Tabel `langkah` hanya ditambah, tidak pernah diubah. Tiap jeda punya satu wujud di layar: kartu persetujuan, permintaan bukti, atau label "menunggu ekspedisi".
- **Yang dikorbankan.** Dari sisi model, `ajukan_klaim` terlihat seperti alat yang lama sekali baru menjawab. Itu tidak masalah karena pemanggilan model bersifat tanpa keadaan.
- Rinciannya ada di `04-spesifikasi-agen.md` bagian 3 dan 4.

### K-04 Wajib memanggil alat dan alat penutup

- **Masalah.** Dengan `tool_choice: 'auto'`, model boleh menjawab dengan teks saja. Loop lalu harus menebak: itu tanda selesai, pertanyaan, atau menyerah?
- **Keputusan.** `tool_choice: 'required'`, dan `tools` hanya berisi alat yang diizinkan kode menurut jenis dan status kasus. 9router tidak meneruskan `tool_choice` ke semua penyedia, jadi klien memeriksa sendiri hasilnya: jawaban tanpa pemanggilan alat atau dengan alat di luar daftar menjadi `GalatModel` 502 yang bisa dicoba lagi. Kasus hanya berakhir lewat alat yang prasyaratnya dicek kode: `selesaikan_kasus`, `tutup_kasus_tanpa_hasil`, atau `tanggapi_retur`.
- **Yang dikorbankan.** Model tidak bisa "berbicara" bebas. Teks untuk pemilik dibawa lewat argumen alat (`buat_rencana`, `susun_klaim`, `alasan` pada alat berpagar, `jawab_pemilik`). Ini sejalan dengan anti-tujuan "agen terlihat seperti chatbot".
- **Tinjau ulang bila** uji model menunjukkan kewajiban ini membuat model sering memanggil alat yang tidak perlu, atau model terpilih terlalu sering menjawab dengan teks.

### K-05 Webhook tipis dan satu fungsi sinkronisasi

- **Masalah.** Kejadian dari PasarSim bisa datang ganda, terlambat, atau hilang. Tombol "periksa sekarang" juga harus menghasilkan keadaan yang sama.
- **Keputusan.** Badan webhook hanya memuat jenis kejadian dan pengenal. Penerima memverifikasi tanda tangan, lalu memanggil `sinkronkanToko(tokoId)`: ambil jam simulasi, pesanan, pencairan, retur, dan status klaim lewat API, jalankan detektor, terapkan transisi, tandai yang lewat tenggat. Tombol "periksa sekarang" memanggil fungsi yang sama.
- **Syaratnya.** Semua langkah di dalamnya idempoten: kasus punya kunci unik `(toko_id, kunci_sumber)`, dan tiap transisi status memakai `UPDATE ... WHERE status = <status lama>`.
- **Yang dikorbankan.** Tiap kejadian memicu beberapa panggilan HTTP dan kueri. Untuk 150 pesanan itu ringan.

### K-06 Chat Completions lewat 9router

- **Masalah.** Dion meminta pada 24 Desember 2026 supaya model bisa diganti lewat tiga masukan saja: URL API, kunci API, dan nama model. Sebelumnya kode memanggil Gemini langsung lewat SDK Google.
- **Keputusan.** Semua panggilan model lewat [9router](https://github.com/decolua/9router), proxy yang dijalankan sendiri, dengan `fetch` ke `/v1/chat/completions` berformat OpenAI dan tanpa SDK. Riwayatnya tetap kita bangun sendiri dari tabel `langkah`.
- **Alasan memakai format OpenAI.** Dibaca dari kode sumber 9router pada 24 Desember 2026, belum dicoba terhadap server yang berjalan [belum diuji]:

| Temuan | Akibat bagi Recourse |
|---|---|
| Pintu format Gemini (`/v1beta/models/...`) hanya meneruskan teks. Alat, jawaban alat, foto, dan skema dibuang | SDK Google tidak bisa dipakai dengan mengganti alamatnya saja |
| `stream` dianggap `true` bila tidak ditulis | Setiap permintaan menulis `stream: false` |
| `tool_choice` dan `response_format` tidak diteruskan ke model Gemini. Untuk Claude, `response_format` diubah menjadi teks di prompt | Pemaksaan alat dan skema tidak bisa dipercaya. Klien memeriksa sendiri hasilnya |
| RTK Token Saver menyala sejak awal dan memadatkan jawaban alat | Dimatikan per permintaan dengan header `X-9Router-Token-Saver: off` |
| Tanda tangan pikiran Gemini dikelola 9router | Kode kita tidak menggantinya saat pindah model |

- **Alasan riwayat disimpan sendiri.** Jejak, putar ulang tanpa LLM, dan jeda berhari-hari menuntut riwayat mentah ada di basis data kita.
- **Yang dikorbankan.** Ada satu layanan lagi yang harus hidup. Vercel tidak bisa menjangkau `localhost`, jadi 9router untuk produksi butuh alamat https publik sampai penjurian selesai (rencana 9router Task 6).
- **Jebakan saat memilih model.** Dokumentasi OpenAI menulis bahwa sebagian model barunya, misalnya GPT-6 Astra, tidak mendukung pemanggilan fungsi lewat Chat Completions [resmi, dibaca 24 Desember 2026].
- **Tinjau ulang bila** uji model menemukan perilaku pemanggilan alat yang tidak bisa diatasi, atau setelah lomba.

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

**Status: ditetapkan tim pada 13 Desember 2026**, sesudah membandingkan dengan Python, Go, dan Rust. Alasannya: waktu tunggu didominasi model dan basis data, bukan bahasa, sedangkan satu bahasa dan satu deploy menghemat waktu empat minggu.

Versi terbaru menurut dokumentasi dan registri npm per 9 Desember 2026 [resmi, belum dipasang]. Saat proyek dibuat, pasang versi terbaru lalu **kunci angka persisnya di `package.json` tanpa tanda `^`**, karena proposal mewajibkan daftar versi.

| Lapisan | Pilihan | Versi per 9 Des 2026 | Catatan |
|---|---|---|---|
| Runtime | Node.js | 24 (minimal 22.12) | Vitest 5 butuh Node 22.12 ke atas |
| Bahasa | TypeScript, mode `strict` | ikut templat `create-next-app` | Zod 4 butuh TypeScript 5.5 ke atas |
| Aplikasi | Next.js (App Router) | 16.5.1 | Ada rilis keamanan terjadwal 15 Desember 2026, naikkan patch saat itu |
| UI | React | ikut templat | |
| Gaya | Tailwind CSS | 4.3.x | |
| Komponen | shadcn/ui (CLI `shadcn`) | 4.24.1 | Kode komponen disalin ke repo, lisensi MIT. Memakai paket `cn` 0.5.2 (buatan shadcn), `class-variance-authority` 0.7.1, `radix-ui` 1.9.1, dan `lucide-react` 1.95.0 |
| Basis data | PostgreSQL di Supabase | paket gratis | 500 MB per proyek, egress 5 GB, 2 proyek aktif, dijeda bila sepi seminggu. Lihat K-10 |
| ORM | `drizzle-orm`, `drizzle-kit` | 0.45.4, 0.31.11 | Lihat K-01 |
| Driver | `pg`, `@vercel/functions` | terbaru | |
| LLM | 9router, format OpenAI Chat Completions, dipanggil dengan `fetch` | [ISI: versi 9router dari hasil uji] | Tanpa pustaka tambahan. Lihat K-06 |
| Validasi | Zod | 4.6.7 | Impor `import * as z from "zod"` |
| Uji | Vitest, `vite-tsconfig-paths`, `@electric-sql/pglite` | 5.1.2, terbaru, 0.6.3 | Pasang juga `@types/node@24` |
| Skrip | `tsx` | terbaru | Untuk skrip di folder `skrip/` |
| Hosting | Vercel, paket Hobby | | Fluid compute aktif bawaan, batas fungsi 300 detik |

**Model.** Nama model diisi lewat `LLM_MODEL` dan `LLM_MODEL_CADANGAN`, persis seperti yang tertulis di 9router. Syaratnya mendukung pemanggilan fungsi, masukan gambar, dan keluaran JSON. Model terpilih: [ISI: model dari hasil uji]. `temperature` dan `top_p` tidak dikirim, karena sebagian model mengabaikannya.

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
    bersama/                        dipakai kedua sisi: aturan klaim, tanda tangan webhook, galat, format, bentuk pesan model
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
| `LLM_URL` | `http://localhost:20128/v1` | Alamat 9router, atau alamat lain berformat OpenAI. Boleh ditulis tanpa `/v1` atau lengkap sampai `/chat/completions`. Di Vercel harus alamat https publik |
| `LLM_API_KEY` | | Kunci API yang dibuat di 9router khusus untuk Recourse |
| `LLM_MODEL` | [ISI: model dari hasil uji] | Model utama. Selama kosong, kolom `run.model` berisi `belum-diisi` |
| `LLM_MODEL_CADANGAN` | [ISI: model dari hasil uji] | Pilihan. Dipakai bila model utama kena kuota atau galat, sejak #23 |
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

Dipilih Dion (ketua tim) pada 23 Desember 2026: konsep 1 "Fokus" di kanvas https://claude.ai/artifact/669815KeWjvY9MGLMordrq (masih privat, bagikan dulu bila anggota tim perlu membukanya). Gagasannya: satu keputusan besar dalam satu layar. Dari gaya "Hangat" yang ditetapkan 13 Desember 2026, hanya hurufnya yang dipertahankan. Aksen jingga dan latar kremnya tidak dipakai lagi.

Yang tidak berubah dari rancangan: urutan layar tetap angka uang, lalu antrian keputusan, lalu daftar kasus. Tidak ada gelembung obrolan. Merah hanya untuk tenggat di bawah 24 jam.

### 9.1 Huruf

Dipilih Dion pada 23 Desember 2026: huruf dari gaya "Hangat" dipakai lagi, dengan warna dan tata letak "Fokus". Kanvas konsep masih memakai Plus Jakarta Sans, jadi untuk huruf ikuti bagian ini. Keduanya dimuat lewat `next/font/google` di `src/app/layout.tsx`.

| Peran | Huruf | Ukuran dan ketebalan |
|---|---|---|
| Nama Recourse di kepala halaman | Instrument Serif | 28 px, 400, `tracking-tight` |
| Judul beranda | Instrument Serif, kata "jangan." miring | 44 sampai 136 px mengikuti lebar layar, 400, `tracking-tight` |
| Judul halaman dan pertanyaan keputusan | Instrument Serif | 42 px di ponsel, 60 px di desktop, 400 |
| Judul bagian dan kartu | Instrument Serif | 30 sampai 36 px, 400 |
| Angka uang di papan | Geist | 23 px di ponsel, 30 px di desktop, 600, `tabular-nums` |
| Isi, tombol | Geist | 16 px, 400 untuk isi, 500 untuk tombol, 600 untuk penekanan |
| Keterangan | Geist | 14 sampai 15 px. Tidak ada teks di bawah 14 px |

- Judul memakai kelas `font-judul`. Instrument Serif hanya punya ketebalan 400, jadi jangan dipasangkan dengan `font-bold` atau `font-semibold`.
- Angka 1 di Instrument Serif mirip huruf l, dan huruf ini tidak punya bentuk angka lain. Nominal atau nomor pesanan yang muncul di judul harus ditulis juga dengan Geist di layar yang sama, dan judul yang memuat angka tidak memakai `tracking-tight`.
- Label ditulis dengan huruf kecil biasa, bukan huruf besar semua.

### 9.2 Warna

Nama token mengikuti variabel CSS shadcn supaya komponen langsung memakainya. Kontras dihitung dengan rumus WCAG 2.x terhadap latar yang disebut.

| Token | Hex | Dipakai untuk | Kontras |
|---|---|---|---|
| `--background` | `#FFFFFF` | Latar halaman dan kartu | dasar |
| `--muted` | `#F2F3EF` | Baris simulasi, bagian tanpa keputusan, kotak teks klaim | dasar |
| `--border` | `#D8DAD5` | Garis tabel dan pembatas | hiasan |
| `--foreground` | `#1B1C1E` | Teks utama, latar tombol utama, garis tepi tombol kedua | 17,1:1 di latar, 15,3:1 di `--muted`, 11,8:1 di `--keputusan` |
| `--muted-foreground` | `#5A5D63` | Teks redup, kasus yang sudah selesai | 6,6:1 di latar, 5,9:1 di `--muted` |
| `--keputusan` | `#FFD23F` | Bidang penuh "giliran Anda" dan label "Perlu keputusan" | dasar |
| `--berhasil-teks` | `#065F46` | Angka "Kembali" bila lebih dari Rp0 | 7,7:1 di latar |
| `--destructive` | `#B3261E` | Latar label tenggat di bawah 24 jam, teks putih | 6,5:1 |
| `--ring` | `#2457D6` | Garis fokus papan ketik, 3 px | 6,2:1 di latar, 4,3:1 di `--keputusan` |

Mode gelap tidak wajib untuk demo dan belum dibuat.

**Aturan kuning.** Di dalam aplikasi, kuning selalu berarti giliran pemilik toko, jadi tidak dipakai untuk hiasan, peringatan, atau kerja agen. Satu-satunya pengecualian adalah beranda, yang memakai bidang kuning di sekitar "Coba demo". Tombol utama berwarna `--foreground` dengan teks putih, bukan kuning.

### 9.3 Status kasus

Setiap status punya teks dan tanda, jadi tidak hanya dibedakan dengan warna.

| Status | Teks dan latar | Tanda | Kontras |
|---|---|---|---|
| Perlu keputusan | `--foreground` di `--keputusan` | Ikon orang | 11,8:1 |
| Agen bekerja | `--foreground`, tanpa latar | Lingkaran terbuka | 17,1:1 |
| Menunggu ekspedisi | `--muted-foreground`, tanpa latar | Lingkaran kosong | 6,6:1 |
| Dana masuk | `#065F46` di `#E3F4EC` | Ikon centang | 6,7:1 |
| Hangus | `--muted-foreground`, tanpa latar | Lingkaran putus-putus | 6,6:1 |
| Sisa di bawah 24 jam | Putih di `--destructive` | Ikon jam | 6,5:1 |

### 9.4 Bentuk dan pola

- Sudut 12 px untuk tombol (`--radius: 0.75rem`), 6 px untuk label status, 20 px untuk kartu contoh di beranda. Tanpa bayangan.
- Isi halaman selebar 1120 px di tengah (`wadah` di `globals.css`), sedangkan latar tiap bagian selebar layar.
- **Dasbor** dibuka dengan kalimat "Rp... masih bisa dikejar" (definisinya di `02-model-data.md` bagian 9) dan empat angka, lalu bidang kuning berisi satu keputusan dengan tombol "Periksa dan putuskan", lalu tabel kasus. Bila tidak ada yang menunggu, bidangnya abu-abu dan mengatakan itu.
- **Alur pemeriksaan** muncul di bawah tombol "Periksa sekarang": lima langkah berurutan, mendatar di layar 1024 px ke atas dan menurun di bawahnya. Tiap langkah menampilkan hasil dari server, bukan animasi. Server biasanya selesai dalam kurang dari satu detik, jadi tiap langkah ditahan 0,5 detik di layar supaya terbaca. Langkah yang gagal memakai tanda silang dan pesan galat, bukan warna merah.
- **Detail kasus** (belum dibuat, menyusul di fase 2) mengikuti artboard `FokusKasus`, `FokusKasusHp`, dan `FokusHangus` di kanvas. Isinya: bidang kuning memuat tenggat, pertanyaan, SEKARANG, dan JIKA DISETUJUI. Di bawahnya alasan agen, bukti, dan teks yang akan dikirim. Tombol Setujui, Ubah lalu setujui, Tolak, dan Tanya agen menempel di tepi bawah layar. Isinya tetap mengikuti rancangan bagian 6.3.
- **PasarSim** tetap ungu keabu-abuan supaya jelas berbeda dari Recourse: pita `#3E3952` bertuliskan "SIMULASI, bukan marketplace sungguhan" dengan teks putih (11,0:1), latar `#EEECF3`, teks utama `#2A2540` (12,5:1), dan teks pendukung `#4F4964` (7,3:1). Jangan memakai kuning, jingga, hijau, atau paduan warna yang mengingatkan pada marketplace tertentu.
- **Panel PasarSim** (`/pasarsim`, dibuat di #19) mengikuti konsep "Peta jalur" yang dipilih Dion: artboard `Rute`, `RuteSesudah`, dan `RuteHp` di kanvas privat https://claude.ai/artifact/Fj59auVQZ91TFd3SFDK6cv. Paket bergerak di jalur utama Gudang, Di jalan, Bekasi, Sampai. Paket hilang turun ke jalur putus-putus Hilang, Klaim, Diputuskan. Bilah putih yang menempel di bawah layar berisi aksi untuk paket atau klaim yang sedang dipilih, dan tombol "Maju 1 hari" ada di kanan atas. Baris judul, tombol itu, dan kabar sesudah aksi menempel di atas layar. Di ponsel jalurnya menurun. Teksnya sesedikit mungkin, dan tiap produk dikenali dari gambar SVG serta nomor pesanannya. Panel memakai `Button` yang sama dengan Recourse. Warnanya dan sudut 14 px diatur kelas `tema-pasarsim` di `globals.css`. Kartu retur menyusul di fase 3.

### 9.5 Komponen dan aksesibilitas

- **Komponen shadcn yang dipakai:** `button`, `card`, `badge`, `table`, `dialog`, `tabs`, `textarea`, `input`, `alert`, `sonner`. Tambahkan seperlunya, jangan memasang semuanya.
- **Aksesibilitas minimum:** kontras teks 4,5 banding 1, tombol setinggi minimal 44 px, semua tombol punya label teks, status tidak hanya dibedakan dengan warna.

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
| 3 | Bersediakah tim mengisi saldo di penyedia model yang dihubungkan ke 9router? Jumlahnya dihitung dari hasil uji model | Tanpa itu demo publik bergantung pada kuota gratis | Tim |
| 4 | Apakah model cadangan bisa melanjutkan riwayat buatan model utama lewat 9router? | Cara pindah model di tengah run | Percobaan 4 di uji model (rencana 9router Task 5) |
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

Ditambahkan 24 Desember 2026 untuk K-06, menggantikan sumber Gemini:

- 9router, kode sumber: https://github.com/decolua/9router
- OpenAI, function calling: https://developers.openai.com/api/docs/guides/function-calling
- OpenAI, Chat Completions: https://developers.openai.com/api/reference/resources/chat
- OpenAI, model penalaran: https://developers.openai.com/api/docs/guides/reasoning

Untuk bagian 9, diperbarui 23 Desember 2026:

- Instrument Serif di Google Fonts: https://fonts.google.com/specimen/Instrument+Serif
- Geist di Google Fonts: https://fonts.google.com/specimen/Geist
- WCAG 2.2, kontras minimum: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
