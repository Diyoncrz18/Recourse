# Recourse: Progres Pengerjaan

Ingatan bersama proyek. Setiap anggota tim dan setiap agen AI membaca berkas ini di awal sesi, dan menulisnya setiap kali menutup issue. Dengan begitu sesi berikutnya, termasuk sesi AI yang tidak ingat percakapan sebelumnya, tahu posisi terakhir tanpa menebak.

Status issue sendiri (terbuka, tertutup, siapa yang memegang) dibaca langsung dari GitHub. Berkas ini mencatat yang **tidak** terlihat di GitHub dan git: apa yang sekarang berfungsi, keputusan yang diambil saat mengerjakan, beda dari rencana, jebakan, dan sisa pekerjaan.

## 1. Posisi sekarang

Diperbarui terakhir: 26 Desember 2026. Posisi setelah rilis PR #86 ke `main`, serta #17 dan #19 ditutup sesudah dicek di produksi. #75 masih terbuka.

- **Milestone aktif:** M1 MVP 1. Dari M0 tinggal #54 (keputusan) yang terbuka
- **Jenis kasus dikunci (16 Desember, #22):** hanya paket hilang dan retur. Selisih berat dipotong, jadi jangan ditulis kodenya. #22, #44, dan #48 sudah ditutup
- **Issue terakhir ditutup:** #17 lewat PR #83 dan #19 lewat PR #85, keduanya pada 24 Desember sesudah cek produksi lulus. Sebelumnya #18 lewat PR #84, #14 lewat PR #81, #13 lewat PR #80, #12 lewat PR #79, #73 lewat PR #77, #72 lewat PR #78 dan #74 lewat PR #76. Semuanya sudah dirilis ke `main` lewat PR #86. Riwayat per issue ada di bagian 3.
- **Issue yang siap dikerjakan:** #54 (keputusan). Seluruh sisa jalur kode MVP tertahan oleh #15: #21 tinggal menunggu itu, dan #23 sampai #33 menunggu #21. Periksa ulang assignee dan prasyarat di GitHub sebelum mulai.
- **Aturan AI:** panitia menjawab tertulis bahwa AI boleh ikut menulis kode, termasuk issue `inti`, asal dideklarasikan (`docs/lomba/catatan-pemakaian-ai.md` bagian 2 dan 3)
- **Basis data:** Supabase, bukan Neon (ketua tim, 15 Desember). Alasan, cara mengisi alamat koneksi, dan cara mencegah proyek dijeda ada di `docs/recourse/01-keputusan-teknis.md` K-10 dan bagian 6. Nama variabel dan kode tidak berubah
- **Produksi:** https://recourse-lemon.vercel.app, di-deploy Vercel dari `main` dengan region fungsi Singapura (`sin1`). Isinya sesuai PR rilis #86 (23 Desember): beranda dengan "Coba demo", dasbor, panel PasarSim, dan webhook. Pada 23 Desember `/api/kesehatan` sempat menjawab 503 karena Supabase menjeda proyeknya. Dion menekan **Resume project**, dan produksi pulih dalam beberapa menit. Proyek Supabase ada di Singapura, berisi 16 tabel dari migrasi pertama (15 Desember) dan 16 baris `aturan_klaim` (16 Desember)
- **Sedang diselesaikan:** #75 (ruleset) sudah masuk lewat PR #82, sisanya langkah 7 dan 8 rencana CI/CD Task 4, yaitu memasangnya di GitHub dengan persetujuan Dion. #15 **belum selesai** dan dilanjutkan Dion di cabang `issue-15-uji-model`. Model dipanggil langsung ke Gemini dengan format OpenAI, tanpa SDK dan tanpa 9router (diputuskan Dion 26 Desember, alasannya di `01` K-06). Task 1 sampai 4 rencana `docs/superpowers/plans/2026-12-24-recourse-9router.md` sudah dikerjakan: bentuk pesan di `src/bersama/pesan-model.ts`, riwayat, klien di `src/agen/model.ts`, skrip `skrip/uji-model.ts`, dan dokumennya. Uji terhadap Gemini sungguhan sudah dicatat di `docs/recourse/hasil-uji-model.md`: model utama `gemini-3.5-flash-lite`, cadangan `gemini-3.1-flash-lite`. Sisanya uji foto dengan foto paket asli (Task 5) dan variabel di Vercel (Task 6)
- **CI:** job `periksa-kode` (`.github/workflows/ci.yml`), `uji-asap` (`.github/workflows/asap.yml`), dan `periksa-alur` (`.github/workflows/alur-pr.yml`) jalan di setiap PR dan push ke `development` dan `main`, tetapi belum wajib sampai ruleset di `.github/rulesets/` dipasang (#75 langkah 7). Ambang cakupan ada di `vitest.config.ts` dan hanya boleh naik. Workflow `Asap produksi` memantau produksi tiap pukul 08.00 WIB. Variabel repo `URL_PRODUKSI` diisi pada 24 Desember atas izin Dion, dan jalan pertamanya sesudah itu lulus
- **Tinjauan kode:** PR #65 digabung sebelum dibaca anggota lain, jadi tinjauan Adriel atas kode `inti` #8 masih ditunggu. PR #67, PR #68, dan PR #69 digabung atas permintaan ketua tim sesudah ditinjau sesi AI, sebelum dibaca anggota lain. Kode `inti` #9 masih perlu dibaca Jordan, kode #10 perlu dibaca satu anggota lain: [ISI: nama peninjau], dan kode `inti` #20 perlu dibaca satu anggota selain Adriel: [ISI: nama peninjau]. PR #71 (#11), PR #76 (#74), PR #78 (#72), dan PR #77 (#73) digabung atas permintaan ketua tim sesudah ditinjau sesi AI, sebelum dibaca anggota lain, dan masih perlu dibaca satu anggota lain: [ISI: nama peninjau]. Kotak "Penulis bisa menjelaskan" di PR #77 dicentang sesi AI atas pernyataan Dion, sedangkan di PR #71, #76, dan #78 masih kosong. PR #82 (#75), PR #83 (#17, `inti`), PR #84 (#18), dan PR #85 (#19) juga digabung atas permintaan ketua tim sesudah ditinjau sesi AI, dan masih perlu dibaca satu anggota lain: [ISI: nama peninjau]. Kotak "Penulis bisa menjelaskan" di PR #84 dan #85 dicentang sesi AI atas pernyataan Dion
- **Yang sudah ada di repo:**
  - Kerangka Next.js 16 dengan dependensi berversi terkunci, `vitest.config.ts`, `.env.example`, dan README sementara (commit `0ff2aa3`). Dari #6 lewat PR #59: `LICENSE`, `src/bersama/galat.ts` beserta ujinya, dan endpoint `/api/kesehatan`.
  - Dari #7 lewat PR #61 dan PR #64: skema 16 tabel, migrasi pertama, `klien.ts`, `nilai.ts`, bantuan uji PGlite, dan pemeriksaan basis data di `/api/kesehatan`
  - Dari #8 lewat PR #65: aturan klaim (`src/bersama/aturan.ts`, `aturan-benih.ts`), pengisian dan pembacaan tabelnya (`src/db/aturan.ts`), dan skrip `npm run benih:aturan`. `dbUji` sudah berisi 16 baris aturan
  - Dari #9 lewat PR #67: rumus ganti rugi paket hilang di `src/bersama/aturan.ts` (dipakai Recourse dan PasarSim), serta rincian nilai, sisa jam, dan cek tenggat di `src/inti/kalkulator.ts`
  - Dari #10 lewat PR #68: data benih PasarSim di `src/sim/` (`benih.ts`, `skenario.ts`, `pesanan.ts`). Sejak #11 data ini ditulis ke tabel `sim_` setiap kali toko simulasi dibuat atau di-reset
  - Dari #11 lewat PR #71: API seller PasarSim (`GET /sim/api/v1/jam`, `pesanan`, `pesanan/{nomor}`, `pesanan/{nomor}/pelacakan`, `pencairan`) dan API admin (`POST /toko`, `POST /toko/{id}/reset`, `DELETE /toko/{id}`), skema Zod kontrak `03` bagian B dan D di `src/bersama/tipe-pasar.ts`, serta `src/sim/repo-sim.ts` dan `src/sim/otentikasi.ts`
  - Dari #12 lewat PR #79 tersedia lima rute `/sim/api/v1/klaim`, keputusan otomatis dan manual, serta `majukanJam`. Hasil pemajuan berupa daftar kejadian. Pengirim webhooknya ada sejak #18, dan tombol panel yang memakainya sejak #19.
  - Dari #13 lewat PR #80 tersedia `deteksiPaketHilang` dan `TemuanKasus` di `src/inti/detektor.ts`. `tests/bantuan/benih.ts` menyiapkan data sesuai bentuk respons API seller.
  - Dari #14 lewat PR #81 tersedia 10 metode seller dan 3 fungsi admin di `src/layanan/pasar-klien.ts`, `tokoDariSesi`, `wajibToko`, `buatTokoDemo` serta `POST /api/demo` dan `POST /api/keluar`. Konfigurasi Recourse mulai dibaca di `src/layanan/lingkungan.ts`.
  - Dari #20 lewat PR #69: `src/inti/riwayat.ts`, yang membangun riwayat percakapan (format OpenAI sejak 24 Desember) dari tabel `langkah` dan mencari pemanggilan alat yang belum dijawab. Belum dipakai, karena pemakai pertamanya loop agen di #21
  - Dari #72 lewat PR #78: workflow `CI` dengan job `periksa-kode`, skrip `npm run test:cakupan` dengan ambang cakupan, dan larangan `console.log` di `src/` lewat lint
  - Dari #74 lewat PR #76: `skrip/ci/asap.ts`, workflow `Uji asap` (job `uji-asap`), dan workflow `Asap produksi`. `KASUS_PASARSIM` membuat, membaca, dan menghapus toko simulasi di setiap PR, dan sejak #18 juga memeriksa penerima webhook
  - Dari #73 lewat PR #77: job `periksa-alur` (workflow "Alur PR") yang menilai setiap PR ke `development` dan `main` dengan aturan `05` bagian 8 dan 11 sampai 16 (`skrip/ci/alur.ts`, `skrip/ci/periksa-alur.ts`), templat PR `.github/pull_request_template.md`, dan label `tanpa-uji`. Belum wajib sampai ruleset #75 dipasang
  - Dokumen rancangan, `01` sampai `05`, empat rencana fase, rencana CI/CD ketat (`docs/superpowers/plans/2026-12-20-recourse-cicd-ketat.md`), rencana 52 issue, `AGENTS.md`, dan `CLAUDE.md`
  - Cabang `development` sebagai tujuan semua PR issue, dengan alurnya di `05` bagian 14
  - Susunan tim (Dion sebagai ketua, Jordan, Adit, Adriel) di indeks bagian 5 nomor 3, dan aturan mengambil issue di rencana issue bagian 3 butir 1
  - Pendaftaran lomba diterima. Nama tim dan nama ketua yang persis ada di `docs/lomba/daftar-periksa-pengumpulan.md`, dan identitas tim untuk sampul di kerangka proposal bagian A
  - Aturan klaim dari halaman resmi Shopee dan TikTok Shop di `02-model-data.md` bagian 6.1, dengan titik hitung tenggat paket hilang di `dikirim_pada`. Rencana fase 1 Task 3 sampai 5 sudah memakai angka ini
  - `docs/lomba/sintesis-wawancara.md`: wawancara seller tidak terlaksana, dan kalimat keterbatasannya untuk proposal
  - 64 temuan tinjauan dokumen di `docs/tinjauan/2026-12-13-tinjauan-dokumen.md`, menunggu keputusan tim di #54
  - Dari #17: beranda dengan "Coba demo", dasbor (papan uang, tabel kasus, "Periksa sekarang"), `sinkronkanToko`, `hitungPapan`, repo kasus dan run, `GET /api/papan`, dan `POST /api/periksa`. Tampilannya memakai konsep "Fokus" (`01` bagian 9), dengan token di `src/app/globals.css`
  - Dari #18 lewat PR #84: `POST /api/webhook/pasarsim` memeriksa tanda tangan HMAC lalu menjalankan `sinkronkanToko` di dalam `after()`, serta `kirimWebhook` dan `kirimSemua` di `src/sim/webhook-kirim.ts`. Pengirimnya dipanggil tombol panel sejak #19
  - Dari #19 lewat PR #85: panel PasarSim di `/pasarsim` dengan konsep Peta jalur, `GET /pasarsim/masuk`, tiga endpoint `/sim/panel/`, serta `hilangkanPaket` di `src/sim/kejadian.ts`. Kejadian `ajukan_retur` menyusul di #39
- **Belum ada:** loop agen (#21). Karena itu belum ada klaim yang diajukan sendiri, jadi stasiun Klaim di panel masih kosong. Label "Agen bekerja" berasal dari status run yang belum dikerjakan apa pun sampai #21
- **Penghalang terbuka:** #15, yang menahan loop agen, menunggu dari Dion: foto `public/contoh/paket-1.jpg`, dan `LLM_URL`, `LLM_API_KEY`, `LLM_MODEL` di `.env.local` yang diarahkan ke Gemini. Sesudah itu saldo Gemini (#16) dan variabel `LLM_*` di Vercel sebelum #21 dirilis
- **Jebakan model untuk #21 dan #23:** kira-kira 7% panggilan paket gratis ditolak `503`, jadi loop agen harus mencoba lagi galat yang `bisaDicobaLagi`. Untuk #37, batas nilai mandat dihitung kode, bukan model (`docs/recourse/hasil-uji-model.md` bagian 3)
- **Jebakan untuk #21:** run yang dibuat di produksi sebelum PR #15 dirilis menyimpan langkah `pengantar` berbentuk `parts` milik Gemini, bukan `{ role, content }`. Run yang dibuat sebelum `LLM_MODEL` diisi menyimpan `belum-diisi` di `run.model`. Keduanya tidak bisa dilanjutkan loop agen, jadi coba dengan toko demo yang dibuat sesudah keduanya beres
- **Variabel di Vercel Production:** `APP_URL`, `PASARSIM_ADMIN_KEY`, dan `WEBHOOK_SECRET` wajib terisi. `LLM_URL`, `LLM_API_KEY`, dan `LLM_MODEL` menyusul sebelum #21 dirilis. Sampai diisi, kolom `run.model` berisi `belum-diisi`. Perubahannya baru berlaku sesudah **Redeploy**. Tanpa kunci admin atau dengan alamat yang salah, "Coba demo" menjawab "PasarSim tidak menjawab" walau `/api/kesehatan` sehat
- **Risiko jadwal:** M1 ditargetkan 15 Desember. M1 belum selesai pada 17 Desember, sehingga rencana mengarahkan tim untuk memakai garis potong (`2026-12-13-rencana-issue-github.md` bagian 8)

## 2. Cara menulis

**Kapan:** setiap kali sebuah issue selesai, di PR yang sama dengan pekerjaannya, sebelum PR di-merge. Issue nonkode dan issue keputusan juga dicatat. Issue yang dipotong dicatat dengan alasannya.

**Yang ditulis:**

1. Satu catatan baru di bagian 3, paling atas, memakai format di bawah.
2. Bagian 1 ditulis ulang supaya sesuai keadaan setelah issue ini ditutup. Issue yang siap dikerjakan dihitung ulang dari kolom "Butuh" di `2026-12-13-rencana-issue-github.md`.

**Format catatan:**

```markdown
### #<nomor> <judul issue> (<tanggal selesai>)

- **PR:** #<nomor PR>, dikerjakan oleh <nama>, dengan bantuan AI: <ya, untuk apa / tidak>
- **Sekarang berfungsi:** <satu sampai tiga kalimat, dilihat dari luar: endpoint, halaman, perintah, atau uji yang lulus>
- **Keputusan saat mengerjakan:** <pilihan yang tidak tertulis di rencana, beserta alasannya. "Tidak ada" bila semua mengikuti rencana>
- **Beda dari rencana:** <nama fungsi, berkas, atau angka uji yang berubah, dan bagian rencana yang sudah ikut diperbarui. "Tidak ada" bila sama>
- **Jebakan:** <hal yang menghabiskan waktu dan akan menjebak orang berikutnya: perilaku pustaka, galat yang menyesatkan, urutan perintah>
- **Sisa:** <pekerjaan yang sengaja belum dikerjakan, masing-masing dengan nomor issue tujuannya. "Tidak ada" bila tuntas>
```

**Ukuran:** paling banyak sepuluh baris per catatan. Rincian yang lebih panjang ditaruh di PR, lalu catatan cukup menautkannya.

**Di tengah issue:** posisi terakhir terbaca dari langkah yang tercentang di rencana fase. Centang setiap langkah begitu selesai, supaya sesi yang terputus bisa dilanjutkan dari langkah pertama yang belum tercentang.

**Bentrok saat merge:** simpan semua catatan dari kedua sisi, lalu tulis ulang bagian 1 dari keadaan issue di GitHub (`gh issue list --state all`).

## 3. Catatan per issue

Terbaru di atas.

### #19 Panel PasarSim (24 Desember 2026)

- **PR:** #85, dikerjakan oleh Dion, dengan bantuan AI: ya, seluruh kode, uji, dan dokumentasi
- **Sekarang berfungsi:** "Buka panel PasarSim" membuka `/pasarsim`. "Hilangkan paket" pada A1149 memunculkan kasus ketujuh Rp96.000 di dasbor dan Ditemukan menjadi Rp1.043.000, tanpa "Periksa sekarang". Dicek di produksi pada 24 Desember. Tiga putusan klaim, putusan banding, dan "Maju 1 hari" juga berjalan, tetapi baru dicek di `next start` dengan PostgreSQL 18 lokal.
- **Keputusan saat mengerjakan:** disetujui Dion sebelum ditulis: label "Terlambat", pilihan awal paket yang belum terlambat, kabar yang hanya menyebut hal yang pasti, retur tidak ditampilkan, dan token salah dialihkan tanpa cookie (`03` bagian C.1).
- **Beda dari rencana:** ditulis di catatan pelaksanaan Task 13, terutama `peta-jalur.tsx`, `isiPanel`, dan `kirim` yang menerima badan.
- **Jebakan:** ukuran ikon di dalam `Button` harus ditulis di ikonnya (`size-5`). Aturan `[&_svg]:size-5` di tombol kalah oleh aturan bawaan `Button`. Tangkapan layar `fullPage` menaruh bilah lengket di tengah gambar, jadi tinggikan viewport setinggi halaman. `dbUji()` di `beforeEach` melewati batas 10 detik saat mesin penuh, jadi nyalakan sekali di `beforeAll` dengan batas 20 detik seperti `tests/sim/jam.test.ts`. `tests/db/skema.test.ts` masih menyalakannya tiap uji dan pernah gagal sekali karena itu.
- **Sisa:** `ajukan_retur` dan kartu retur menyusul di #39. Klaim di panel baru datang dari agen sesudah fase 2.

### #18 Webhook: tanda tangan, pengirim, dan penerima (23 Desember 2026)

- **PR:** #84, dikerjakan oleh Dion, dengan bantuan AI: ya, seluruh kode, uji, dan dokumentasi
- **Sekarang berfungsi:** kejadian bertanda tangan sah dijawab 200 lalu menyinkronkan toko pemiliknya. Yang palsu atau diubah dijawab 401 tanpa kerja lain. Dicek di `next start` dengan PostgreSQL 18 lokal: enam kasus yang dihapus muncul lagi sesudah satu webhook. Belum terlihat di layar sampai #19.
- **Keputusan saat mengerjakan:** #18 dikerjakan atas keputusan Dion walau #17 masih terbuka, karena kode #17 sudah ada di `development` dan sisanya hanya cek produksi. Rahasia kosong ditolak di `tandaTangani`, karena HMAC menerima kunci kosong. Galat di `after()` dicatat tanpa isi pesannya, kecuali kode dari PasarSim.
- **Beda dari rencana:** ditulis di catatan pelaksanaan Task 12, terutama `afterTiruan` yang menggantikan `tiruAfter()`.
- **Jebakan:** `vi.mock` di dalam fungsi bantuan tidak diangkat ke berkas uji. Uji "tidak ada sinkronisasi" harus menunggu `afterTiruan.selesai()` dulu, kalau tidak ia lulus walau sinkronisasinya berjalan.
- **Sisa:** `WEBHOOK_SECRET` harus terisi di Vercel sebelum #19 dirilis. #19 memanggil pengirimnya dari tombol panel dan membuktikannya di produksi. #21 menambah pemajuan run di dalam `after()`.

### #17 Sinkronisasi, "Periksa sekarang", dan dasbor minimal (24 Desember 2026)

- **PR:** #83, dikerjakan oleh Dion, dengan bantuan AI: ya, seluruh kode, uji, dan dokumentasi
- **Sekarang berfungsi:** "Coba demo" membuat toko dan membuka dasbor berisi Rp947.000 ditemukan, Rp313.000 hangus, dan enam kasus. "Periksa sekarang" membuka kasus baru dan menghanguskan kasus yang tenggatnya lewat. Dicek di produksi pada 24 Desember: angkanya cocok, dan "Periksa sekarang" menyelesaikan lima langkah tanpa kasus ganda. Kasus yang menjadi hangus baru dicek dengan PostgreSQL lokal.
- **Keputusan saat mengerjakan:** semua tulisan satu sinkronisasi berada dalam satu transaksi, jadi kasus terbuka tidak pernah tersimpan tanpa run. Kasus yang langsung hangus diberi `ditutup_pada` sama dengan `dibuka_pada`. Angka "Kembali" baru berwarna hijau bila lebih dari Rp0.
- **Desain diganti di tengah issue:** Dion memilih konsep "Fokus" pada 23 Desember, menggantikan "Hangat". Beranda dan dasbor sudah memakainya, dengan huruf Instrument Serif dan Geist pilihan Dion (bukan Plus Jakarta Sans seperti di kanvas). Angka 1 di Instrument Serif mirip huruf l, jadi ikuti aturan nominal di `01` bagian 9.1. Bidang kuning "Perlu keputusan Anda" (`perlu-keputusan.tsx`) sudah ada dan diuji, tetapi baru muncul setelah `perlu_keputusan` diisi di fase 2. Halaman detail kasus belum dibuat, dan artboard acuannya ada di `01` bagian 9.4.
- **Alur pemeriksaan:** "Periksa sekarang" menampilkan lima langkah yang berjalan di server. `POST /api/periksa` mendapat jawaban bertahap (`03` bagian A.4), jawaban lamanya tetap. Langkah baru di `sinkronkanToko`, misalnya retur atau status klaim, perlu ditambahkan ke `kabar-periksa.ts` dan `alur-periksa.tsx`.
- **Beda dari rencana:** ditulis di catatan pelaksanaan Task 11, terutama klien Gemini yang baru dibuat saat dipakai.
- **Jebakan:** `next dev` menulis blok berbahasa Inggris ke `AGENTS.md`, sekarang dimatikan di `next.config.ts`. CLI shadcn tidak memasang `class-variance-authority` yang diimpor komponennya. `npm run dev` di folder ber-`.env.local` produksi akan menulis ke Supabase. `Promise.all` atas dua sinkronisasi berjalan bergantian di PGlite, jadi balapan dipaksa lewat `balapan()` di `tests/layanan/sinkron.test.ts`. Bila halaman di `npm run dev` tampil dengan Arial, unduhan Google Fonts tersimpan kosong (0 byte) di `.next/dev`. Matikan server, hapus `.next/dev`, lalu nyalakan lagi. Build produksi tidak terpengaruh.
- **Sisa:** kartu persetujuan menyusul di fase 2, hitungan retur dan mandat di fase 3, pagar jumlah toko dan run di #45.

### #75 Ruleset development dan main serta aturan gerbang CI (22 Desember 2026, belum dipasang)

- **PR:** #82, dikerjakan oleh Dion, dengan bantuan AI: ya, berkas dan dokumennya ditulis AI
- **Sekarang berfungsi:** berkas `.github/rulesets/development.json`, `.github/rulesets/main.json`, dan `.github/CODEOWNERS` siap dipasang. Aturan tertulisnya ada di `05` bagian 14. Selama belum dipasang, merge belum tertahan.
- **Keputusan saat mengerjakan:** `URL_PRODUKSI` diisi alamat produksi yang sudah tercatat di bagian 1. Pemilik kedua `CODEOWNERS`: Jordan.
- **Pengecualian Definisi selesai (23 Desember, disetujui Dion):** butir "Selesai bila" dan langkah rencana yang baru bisa dicek sesudah merge tidak menahan PR. Butir itu ditulis di "Yang belum dicek", dan issue tetap terbuka sampai lulus. Sebelumnya PR yang issue-nya menuntut cek produksi tidak bisa membuat `periksa-alur` hijau dengan jujur.
- **Beda dari rencana:** `main.json` memakai `strict_required_status_checks_policy: false`. Merge commit rilis di `main` tidak pernah masuk ke `development`, jadi dengan `true` setiap PR rilis tertinggal dan tidak bisa di-merge. Rencananya sudah diperbarui.
- **Jebakan:** di PR rilis, pengirim commit terakhir adalah orang yang terakhir me-merge ke `development`. Penyetujunya harus orang lain, dan bukan pembuat PR rilis. Setelah ruleset dipasang, catatan susulan juga harus lewat PR `dok-<ringkas>`.
- **Sisa:** langkah 7 (pasang ruleset dan hapus cabang otomatis; `URL_PRODUKSI` sudah diisi 24 Desember) dan langkah 8 (verifikasi dengan PR uji), keduanya di #75.

### #14 Klien PasarSim dan sesi toko demo (22 Desember 2026)

- **PR:** #81, dikerjakan oleh Jordan dengan bantuan AI untuk kode, uji, dokumentasi dan tinjauan
- **Sekarang berfungsi:** `POST /api/demo` membuat sepasang toko dan memasang cookie. Sesi sah mendapat 200 tanpa membuat toko lain. `POST /api/keluar` menghapus cookie sesi aktif. Uji HTTP memakai PostgreSQL 17 dan dua profil Chromium lokal.
- **Keputusan saat mengerjakan:** waktu pembuatan dan batas 24 jam memakai satu pembacaan jam dinding. Server menolak sesi yang lewat batas. Jika konfirmasi transaksi hilang, periksa ulang pasangan dan token sesi. Hapus toko simulasi baru hanya bila penulisan gagal dan tidak ada pemilik.
- **Beda dari rencana:** Task 9 memulai `lingkungan.ts` untuk variabel konfigurasi dan memindahkan pembaca badan ke `src/bersama/badan.ts`. Rute pengajuan, banding dan klien memeriksa UTF-8 dengan pembaca yang sama. Skema respons ditambahkan di `tipe-pasar.ts`.
- **Jebakan:** galat kueri Drizzle dapat memuat token dan kunci. Layanan sesi dan pembuatan toko simulasi mengganti pesan sebelum mencatatnya. Pembuatan toko lewat HTTP tidak ikut batal ketika kueri lokal gagal. Uji kegagalan simpan memastikan jumlah toko di kedua sisi tetap.
- **Sisa:** #17 menambah sinkronisasi di rute demo sebelum memasang cookie. #24 memasang bukti bawaan. #45 membatasi jumlah toko baru. #46 menghapus toko kedaluwarsa dan menambah login akun tetap serta reset. Tinjauan anggota tim lain belum tercatat.

### #13 Detektor paket hilang (22 Desember 2026)

- **PR:** #80, dikerjakan oleh Jordan dengan bantuan AI untuk kode, uji, dokumentasi dan tinjauan
- **Sekarang berfungsi:** dari 150 pesanan di T0, detektor menemukan tiga kasus terbuka senilai Rp634.000 dan tiga kasus hangus senilai Rp313.000. Totalnya Rp947.000 sesuai `02` bagian 6.4.
- **Keputusan saat mengerjakan:** detektor menyusun himpunan nomor yang sudah mendapat ganti rugi. Paket dengan status `hilang` tidak perlu menunggu ambang macet. Nilai dan tenggat memakai aturan bersama.
- **Beda dari rencana:** tipe temuan mengambil kolom dari `BarisKasus` lewat impor tipe. Bantuan uji memakai skema Zod respons agar penanda internal `macet` dan daftar foto tidak ikut. Urutan pesanan dan pencairan mengikuti API sesuai catatan Task 8.
- **Jebakan:** ambang macet dihitung sejak estimasi tiba, tenggat sejak waktu kirim. Tepat di ambang sudah macet, tepat di tenggat masih terbuka. Menguji data HTTP dua toko dengan PostgreSQL 17 membuktikan pembayaran A1128 menyisakan lima temuan di toko pertama. Toko kedua tetap enam. Reset mengembalikan enam temuan awal.
- **Sisa:** #17 menyimpan temuan lewat sinkronisasi. Detektor retur menyusul di #39. Tinjauan kode inti oleh anggota tim lain belum tercatat.

### #12 PasarSim, klaim dan jam simulasi (22 Desember 2026)

- **PR:** #79, dikerjakan oleh Jordan dengan bantuan AI untuk kode, uji, dokumentasi dan tinjauan
- **Sekarang berfungsi:** pengajuan, pembacaan, pembatalan, penerimaan tawaran, dan banding. Saat jam maju, PasarSim memutuskan klaim, mencatat pembayaran dan retur kedaluwarsa, lalu memperbarui pengiriman dan pesanan.
- **Keputusan saat mengerjakan:** satu transaksi mengunci baris toko dulu, baru membaca jam. Penilaian banding memakai waktu pengajuan asli. Klaim gabungan mencairkan nilai per nomor seperti di `03` bagian C.3.
- **Beda dari rencana:** fungsi transaksi dan pembayaran bersama dipisahkan ke `src/sim/klaim.ts`. Galat 404 klaim dan aturan beberapa nomor diperjelas di `03`. Tiga pesanan ditambahkan per hari simulasi penuh.
- **Jebakan:** mengunci jam sebelum baris toko memicu 40P01 saat penghapusan toko berimpit dengan pencairan. Terbukti di PostgreSQL 17 dengan dua koneksi. Uji HTTP lokal juga menjalankan delapan permintaan serentak per tindakan tanpa pembayaran ganda. Periksa bita permintaan sebelum membaca teks. `req.json()` menyamakan kunci yang rusak dengan karakter pengganti dan `req.text()` menyembunyikan BOM.
- **Sisa:** pengiriman kejadian di #18, tombol panel di #19. Pengujian memakai basis data lokal terpisah dari produksi. Tinjauan oleh anggota tim lain belum tercatat.

### #73 Gerbang alur PR sesuai aturan cabang dan definisi selesai (20 Desember 2026)

- **PR:** #77, dikerjakan oleh Dion, dengan bantuan AI: ya, seluruh kode dan ujinya ditulis AI dalam sesi pelaksana Claude Code
- **Sekarang berfungsi:** setiap PR ke `development` atau `main` menjalankan job `periksa-alur` (workflow "Alur PR"), juga saat badan PR diedit atau labelnya berubah. Job itu menilai 13 aturan dari `05` bagian 8 dan 11 sampai 16, mencetak tiap pelanggaran beserta cara memperbaikinya, dan gagal bila ada pelanggaran. 36 uji di `tests/skrip/ci/alur.test.ts` lulus.
- **Keputusan saat mengerjakan:** event GitHub dan `package.json` divalidasi dengan Zod. Galat `gh issue view` dicatat sebagai pelanggaran `ISSUE`. Cabang dari fork dinilai sebagai `pemilik:cabang`, jadi fork bernama `development` tidak lolos sebagai PR rilis, dan PR dari fork gagal di `CABANG`. Berkas `.env*` yang dihapus tidak dianggap `BERKAS_RAHASIA`, karena menghapusnya justru perbaikan. Berkas berganti nama dinilai dari jalur lama dan barunya.
- **Beda dari rencana:** aturan `TODO` hanya memeriksa `src/**/*.ts` dan `src/**/*.tsx` (keputusan sesi utama). Uji dari rencana dan `alur.ts` sendiri memuat kata TODO sebagai data, jadi dengan aturan lama `periksa-alur` di PR ini akan selalu gagal. Tabel aturan Task 2 sudah diperbarui.
- **Jebakan:** event `pull_request` menjalankan skrip dan workflow dari PR itu sendiri, jadi PR yang mengubah `skrip/ci/` atau `.github/` bisa melemahkan pemeriksaannya sendiri. Penahannya persetujuan wajib di #75, jadi peninjau perlu membaca perubahan di dua folder itu. `periksa-alur` sengaja merah sampai penulis mencentang "Penulis bisa menjelaskan".
- **Sisa:** pemeriksaan ini belum wajib sampai ruleset #75 dipasang. PR cabang `dok-` dan PR rilis ke `main` baru dicoba lewat uji, belum lewat PR sungguhan.

### #72 CI: gerbang kode (20 Desember 2026)

- **PR:** #78, dikerjakan oleh Dion, dengan bantuan AI: ya, seluruh konfigurasi ditulis sesi AI pelaksana
- **Sekarang berfungsi:** setiap PR dan push ke `development` dan `main` menjalankan job `periksa-kode`: lint, typecheck, `npm run test:cakupan` dengan ambang, build, lalu keselarasan `src/db/skema.ts` dengan `drizzle/`. `console.log` di `src/` ditolak lint, `console.error` dan `console.warn` tetap boleh.
- **Keputusan saat mengerjakan:** ambang global statements 96, branches 91, functions 94, lines 98, dari angka 21 Desember sesudah PR #71 masuk (96,54, 91,71, 94,26, 98,71). Angka 20 Desember (97, 92, 93, 99) diukur sebelum kode PasarSim #11 ada, dan menggagalkan `development` begitu PR ini di-rebase: jalur galat rute dan `repo-sim.ts` dari #11 belum teruji. Ambang `src/inti/**` 90, kecuali branches 86: angka sekarang 86,66%, karena cabang cadangan `??` di `riwayat.ts` belum terjangkau uji. Checkout memakai `persist-credentials: false`.
- **Beda dari rencana:** `ci.yml` tanpa `env` palsu, karena `drizzle-kit generate` dan `npm run build` jalan tanpa variabel apa pun.
- **Jebakan:** ambang global ketat. Satu berkas `src/**/*.ts` baru satu baris tanpa uji sudah menjatuhkan keempat ambang (lines 98,56%), jadi tulis ujinya di PR yang sama. Berkas `.tsx` tidak dihitung. Ambang hanya boleh naik.
- **Sisa:** `periksa-kode` baru wajib sesudah ruleset #75. Ambang global bisa naik lagi bila jalur galat rute PasarSim dan `repo-sim.ts` dari #11 diuji, tanpa issue tujuan. Ambang branches `src/inti/**` bisa naik ke 90 bila cabang `??` di `riwayat.ts` diuji, tanpa issue tujuan.

### #74 Uji asap build produksi di atas PostgreSQL (20 Desember 2026)

- **PR:** #76, dikerjakan oleh Dion, dengan bantuan AI: ya, skrip, workflow, dan catatannya ditulis sesi pelaksana AI
- **Sekarang berfungsi:** job `uji-asap` menjalankan build produksi di atas `postgres:17` sementara, lalu `npx tsx skrip/ci/asap.ts <alamat>` memanggil `/api/kesehatan`, `/`, dan siklus toko PasarSim (buat, jam T0, 150 pesanan, pelacakan A1128, ganti rugi A1100, hapus, lalu kunci lama ditolak 401). Workflow `Asap produksi` memanggil kasus baca yang sama ke `URL_PRODUKSI` sesudah push ke `main`, lewat `workflow_dispatch`, dan setiap hari pukul 08.00 WIB.
- **Keputusan saat mengerjakan:** alamat disusun dengan `new URL(jalur, dasar)`, supaya garis miring di akhir alamat dasar tidak menghasilkan `//`. Galat `fetch` dicetak beserta `cause`-nya, karena pesan utamanya hanya "fetch failed". Aksi dikunci ke `actions/checkout` v7.0.1 dan `actions/setup-node` v7.2.0.
- **Beda dari rencana:** tidak ada. `KASUS_PASARSIM` (langkah 2 Task 3) ditulis saat PR #76 di-rebase sesudah PR #71 di-merge (21 Desember).
- **Jebakan:** port 9 ada di daftar port yang diblokir `fetch` Node, jadi `asap.ts http://127.0.0.1:9` gagal dengan `bad port` tanpa mencoba menyambung. `asap.ts` dijalankan `tsx` sebagai CommonJS, jadi pintu masuknya `require.main === module`. Jangan jalankan uji asap ke server lokal yang memuat `.env.local`, karena isinya basis data produksi.
- **Sisa:** tidak ada. `asap-produksi` lulus di `main` pada 24 Desember sesudah `URL_PRODUKSI` diisi. Pemicu `schedule` hanya jalan dari cabang default.

### #11 PasarSim: toko, otentikasi, jam, dan API baca (19 Desember 2026)

- **PR:** #71, dikerjakan oleh Dion, dengan bantuan AI: ya, seluruh kode dan ujinya ikut ditulis AI
- **Sekarang berfungsi:** `POST /sim/api/v1/toko` dengan kunci admin membuat toko simulasi berisi 150 pesanan benih dan jam di T0. Kunci `ps_...` toko itu membaca jam, pesanan, pelacakan, dan pencairannya sendiri. Reset dan hapus toko juga jalan. Kesembilan belas uji di `tests/app/sim/api-baca.test.ts` lulus.
- **Keputusan saat mengerjakan:** `GET /pencairan` mengembalikan semua baris apa adanya, termasuk sembilan baris `A1143` sampai `A1145` yang bertanggal sesudah T0 (sisa #10), karena menyaringnya berarti mengubah kontrak `03`. Urutan: pesanan `dibuat_pada` lalu `nomor` menurun, pelacakan `waktu` lalu `id` naik, pencairan `dicatat_pada` lalu `id` naik. Kunci admin dibandingkan lewat SHA-256 dan `timingSafeEqual`. `url_webhook` harus `http` atau `https`. `?nomor_pesanan=` yang kosong berarti tanpa saringan. `APP_URL` yang kosong membuat `POST /toko` menjawab 500, bukan menyimpan tautan panel yang rusak.
- **Beda dari rencana:** skema tambahan `SkemaBadanToko` di `tipe-pasar.ts`, karena `03` bagian 0 meminta semua skema bagian B ada di sana, dan `hashKunci` diekspor dari `otentikasi.ts` untuk `buatToko`. Dua belas uji tambahan untuk endpoint yang tidak disentuh uji rencana. Dua di antaranya ditambah sesudah tinjauan PR terhadap `03` bagian B: isolasi jam, pelacakan, dan pencairan antartoko, serta parameter kosong. Task 6 fase 1 sudah diperbarui.
- **Jebakan:** repo mengubah baris tabel ke bentuk API lewat `SkemaPesanan.parse`, dan `parse` itulah yang membuang kolom `macet`. Jangan ubah skemanya menjadi `z.looseObject`, karena `macet` akan bocor (dijaga satu uji). `Response.json(null, { status: 204 })` melempar galat, jadi jawaban 204 memakai `new Response(null, { status: 204 })`. Data benih setiap toko sama, jadi uji isolasi antartoko harus mengubah data salah satu toko dulu. Tanpa itu, saringan toko yang hilang tidak tertangkap.
- **Sisa:** reset untuk `id` yang tidak dikenal berujung 500 `GALAT_SERVER` (pelanggaran FK), karena `03` bagian F belum punya kode 404 untuk API admin. `id` yang bukan UUID juga berujung 500, baik di reset maupun di hapus. Kode itu dan pilihan menyaring pencairan yang belum terjadi menunggu keputusan ketua tim: [ISI: nomor issue bila dibuat]. Recourse mulai memakai API ini di #14, yang perlu menambah skema jawaban `GET /jam` dan `POST /toko` di `tipe-pasar.ts`, bukan di `pasar-klien.ts` (`03` bagian 0).

### #20 Riwayat dan pemanggilan tertunda (18 Desember 2026)

- **PR:** #69, dikerjakan oleh Adriel, dengan bantuan AI: ya, untuk kode dan uji
- **Sekarang berfungsi:** `src/inti/riwayat.ts` berisi `panggilanTertunda`, `bangunRiwayat`, `pertanyaanTerbuka`, dan `alatDitolakPemilik` sesuai `04` bagian 2. Sebelas uji di `tests/inti/riwayat.test.ts` lulus tanpa basis data.
- **Keputusan saat mengerjakan:** `indeks` dihitung dari urutan bagian `functionCall` saja, bukan semua bagian `Content`. Jawaban alat untuk pemanggilan tanpa `id` dikirim tanpa `id`. `gantiTandaTangan` hanya mengganti tanda tangan yang sudah ada. Pertanyaan pemilik dianggap terjawab hanya bila `jawab_pemilik` berstatus `ok`.
- **Beda dari rencana:** parameter `hasil` di uji bertipe `Record<string, unknown>` karena tipe kolomnya objek, dan ada satu uji tambahan untuk pemanggilan tanpa `id`. Sesudah tinjauan PR, ditambah uji dua giliran model serta kasus yang tidak boleh terhitung di `pertanyaanTerbuka`, `alatDitolakPemilik`, dan `gantiTandaTangan`. Rencana fase 1 Task 14 sudah ikut diperbarui.
- **Jebakan:** kolom `isi` dikirim balik ke Gemini apa adanya, termasuk *thought signature*, jadi jangan mengubah objeknya. Salin dulu dengan `structuredClone`.
- **Sisa:** tidak ada. Fungsi ini dipakai pertama kali di #21.

### #10 Data benih PasarSim (17 Desember 2026)

- **PR:** #68, dikerjakan oleh Dion, dengan bantuan AI: ya, seluruh kode dan ujinya ikut ditulis AI
- **Sekarang berfungsi:** `bangunDataBenih()` menghasilkan 150 pesanan beserta pelacakan, pencairan, dan empat retur, selalu sama setiap kali dipanggil. Setiap baris skenario `02` bagian 6.3 dan nilai uang 6.4 (Rp947.000 ditemukan, Rp313.000 hangus) cocok dengan hasil kode.
- **Keputusan saat mengerjakan:** hal yang tidak disebut `02` ditetapkan dan ditulis di sana: waktu kejadian terakhir lima paket, resi `SIM-<nomor>`, dan baris `pengembalian_dana` untuk `A1068` serta `A1059`. `A1134` sampai `A1136` tiba pada T0-3 hari supaya pencairannya tercatat T0-2 hari.
- **Beda dari rencana:** berkas tambahan `src/sim/pesanan.ts`, supaya `benih.ts` dan `skenario.ts` tidak saling mengimpor, dan 37 uji tambahan. Task 5 fase 1 sudah diperbarui.
- **Jebakan:** urutan pemanggilan `acak()` di `pesananAcak` menentukan seluruh isi toko. Menambah satu pemanggilan mengubah semua pesanan acak sesudahnya.
- **Sisa:** sembilan baris pencairan (`A1143` sampai `A1145`) bertanggal 10 sampai 24 jam sesudah T0, karena `02` mencatatnya 24 jam sesudah tiba. #11 perlu memutuskan apakah `GET /pencairan` menyembunyikan baris yang waktunya belum sampai. `diantar` dan `terkirim` berwaktu sama, jadi urutkan pelacakan menurut `waktu` lalu `id` (#11). Rumus nilai klaim di uji benih bisa diganti `gantiRugiPaketHilang` sesudah #9 digabung.

### #9 Kalkulator nilai klaim (16 Desember 2026)

- **PR:** #67, dikerjakan oleh Dion, dengan bantuan AI: ya, seluruh kode dan ujinya ikut ditulis AI walau issue ini berlabel `inti`
- **Sekarang berfungsi:** `gantiRugiPaketHilang` menghitung nilai klaim beserta batas yang menentukannya, dan `hitungNilaiPaketHilang` memberi rincian untuk kolom `kasus.rincian_nilai`. `sisaJam` dan `sudahLewat` menghitung tenggat. Kesepuluh nilai klaim di `02` bagian 6.3 cocok dengan hasil kode.
- **Keputusan saat mengerjakan:** aturan yang plafonnya kosong, misalnya baris retur, melempar galat dan tidak dianggap klaim tanpa batas. Rincian pesanan berasuransi tidak memuat `pengali_ongkir`, karena rumusnya tidak memakai angka itu. `sisaJam` bernilai negatif begitu tenggat lewat, sehingga tandanya selalu sejalan dengan `sudahLewat`.
- **Beda dari rencana:** fungsi tambahan `plafonPaketHilang` dan tipe `MasukanGantiRugi`, serta uji untuk skenario 6.3, plafon asuransi, J&T Cargo, dan pembulatan jam. Task 4 fase 1 sudah diperbarui.
- **Jebakan:** Vitest tidak memeriksa tipe. Versi pertama `hitungNilaiPaketHilang` lulus semua uji tetapi gagal di `npm run typecheck`, jadi jalankan keduanya.
- **Sisa:** kalimat kartu di fase 2 Task 7 (#29) untuk pembatas `harga_barang` selalu menyebut "lebih rendah daripada 10 x ongkir". Untuk GoSend tanpa asuransi kalimat itu keliru, karena rinciannya tidak punya `pengali_ongkir`. Data demo tidak memakai GoSend.

### #8 Aturan klaim (16 Desember 2026)

- **PR:** #65, dikerjakan oleh Dion, dengan bantuan AI: ya, seluruh kode dan ujinya ikut ditulis AI walau issue ini berlabel `inti`
- **Sekarang berfungsi:** 16 baris aturan klaim tersedia sebagai `ATURAN_BENIH` dan bisa diisi ke tabel lewat `npm run benih:aturan`. `cariAturan`, `tenggatKlaim`, dan `biayaLogistik` lulus uji, dan setiap `dbUji` sudah berisi tabel aturan.
- **Keputusan saat mengerjakan:** dikerjakan sebelum #7 ditutup atas permintaan ketua tim, karena kode yang dipakai sudah ada di `development`. Upsert memperbarui semua kolom selain kunci dan `id`, jadi mengubah `ATURAN_BENIH` lalu menjalankan skrip lagi sudah cukup. Tenggat `jne` diubah dari 30 menjadi 14 hari mengikuti halaman Shopee versi 15 Desember, jadi tenggat `A1124` menjadi T0+5 hari. Cocokkan halaman itu sekali lagi sebelum pengumpulan, karena isinya bisa berubah.
- **Beda dari rencana:** tipe `LabelSumber` di `nilai.ts`, `--env-file=.env.local` di skrip npm, uji tenggat untuk keempat belas jasa kirim, dan uji untuk berat `NaN` serta isi `dbUji`. Task 3 fase 1 sudah diperbarui. Uji Task 4 fase 2 kini mengharapkan label `asumsi` untuk `jnt`.
- **Jebakan:** skrip benih baru selesai sekitar 10 detik setelah mencetak hasil, karena menunggu koneksi `pg` ditutup. Baris yang dihapus dari `ATURAN_BENIH` tidak ikut terhapus dari tabel. `aturan-benih.ts` mengimpor `aturan.ts` dan sebaliknya, jadi impor di `aturan-benih.ts` harus tetap `import type`.
- **Sisa:** tabel di Supabase sudah terisi 16 baris (16 Desember). PR digabung atas permintaan ketua tim sebelum ditinjau, jadi Adriel dan Dion masih perlu membaca kodenya sampai bisa menjelaskannya. Anggota tim juga belum mencocokkan halaman Shopee sendiri. Temuan tinjauan 22 dan 63 sudah terjawab di sini, tinggal dicatat di #54.

### #7 Skema basis data, migrasi, bantuan uji, dan uji batas modul (16 Desember 2026)

- **PR:** #61 dan #64, dikerjakan oleh Adriel, lalu rilis #66 oleh Dion, dengan bantuan AI: ya, untuk kode, uji, tinjauan, dan pengecekan produksi
- **Sekarang berfungsi:** https://recourse-lemon.vercel.app/api/kesehatan menjawab `{"ok":true,"db":true}` dari `sin1`, jadi Vercel sudah tersambung ke Supabase. Skema 16 tabel sudah dimigrasi, dan `dbUji` memberi setiap uji PostgreSQL di memori dengan migrasi yang sama.
- **Keputusan saat mengerjakan:** menyambung dibatasi 5 detik dan kueri 10 detik, supaya basis data yang diam berujung 503, bukan menggantung. Penangan galat pool hanya mencatat pesannya, karena objek galatnya membawa data koneksi.
- **Beda dari rencana:** batas waktu dan penangan galat itu menyusul lewat PR #64, dan `testTimeout` Vitest menjadi 20 detik.
- **Jebakan:** tanpa penangan `error` pada `Pool`, koneksi menganggur yang putus menjadi `uncaughtException`, dan skrip Node biasa langsung mati.
- **Sisa:** tidak ada.

### #22 Kunci jenis kasus ketiga, beserta #44 dan #48 yang dipotong (16 Desember 2026)

- **PR:** tidak ada, hanya dokumen dan langsung ke `development`. Diputuskan oleh Dion, dengan bantuan AI: ya, untuk menghitung dampak, memberi saran, dan menyesuaikan dokumen
- **Sekarang berfungsi:** jenis kasus dikunci menjadi paket hilang dan retur. Selisih berat dipotong tanpa pengganti, jadi #44 dan #48 ikut ditutup. Alasan: M1 baru selesai 1 dari 17 issue, nilainya Rp4.140 dari Rp951.140 (sekitar 0,4%) di data demo, dan angka aturannya masih `asumsi`.
- **Keputusan saat mengerjakan:** mandat hanya menerima `paket_hilang`. Kalimat mandat tentang selisih berat ditolak (kalimat uji 5). Nilai enum, kolom, baris aturan, dan data contoh salah timbang dibiarkan (`02` bagian 2 dan 6.3).
- **Beda dari rencana:** angka uji memakai angka fase 3 sampai akhir: 8 kasus, 4 run, ditemukan Rp947.000. Isi Task 1 fase 4 dihapus dan masih ada di commit `9c1b0e3`. Tombol "Salah timbang", unggah `foto_timbangan`, dan webhook `pencairan.dipotong` ikut hilang dari `03`.
- **Jebakan:** kolom `mandat.jenis_kasus` di `skema.ts` bertipe `JenisKasus[]`, lebih luas daripada `DrafMandat`. Sempitkan saat mengerjakan #35.
- **Sisa:** aturan resmi Shopee dan TikTok Shop untuk selisih berat masuk saran pengembangan di proposal bagian G (#52). Bagian B (#34) hanya menyebut dua masalah, tanpa potongan yang keliru.

### #6 Lengkapi kerangka: galat API, endpoint kesehatan, LICENSE, proyek Supabase, dan deploy Vercel (15 Desember 2026)

- **PR:** #59 (kode, oleh Adriel) dan PR rilis #63. Proyek Supabase dan Vercel disiapkan Dion, dengan bantuan AI: ya, untuk kode langkah 4 sampai 9, panduan deploy, dan pengecekan
- **Sekarang berfungsi:** https://recourse-lemon.vercel.app/api/kesehatan menjawab `{"ok":true}` dari region `sin1`. Kedua alamat Supabase bisa disambung dari lokal (PostgreSQL 17.12), dan transaksi Drizzle lewat port 6543 berhasil.
- **Keputusan saat mengerjakan:** basis data memakai Supabase, bukan Neon (K-10, PR #62). Adriel mengerjakan #7 di lokal sebelum deploy selesai.
- **Beda dari rencana:** skrip `typecheck` menjadi `next typegen && tsc --noEmit`. Deploy pertama lewat PR rilis, karena `main` hanya menerima rilis.
- **Jebakan:** region bawaan fungsi Vercel adalah Washington (`iad1`). Paket Hobby hanya boleh satu region, jadi hilangkan centang `iad1` dulu, simpan, lalu redeploy. Region dicek dari kepala `x-vercel-id`: kode kedua adalah region fungsi. Perubahan variabel juga baru berlaku setelah redeploy. Region Supabase tidak bisa diganti setelah proyek dibuat.
- **Sisa:** koneksi basis data dari Vercel belum teruji dan dicek di #7. Isi variabel di Vercel dan Data API yang dimatikan dikonfirmasi Dion, tidak dicek lewat alat. Variabel Gemini menyusul di #15 dan #16. Temuan 60 terjawab (pratinjau Vercel memakai login), tinggal dicatat di #54.

### #5 Wawancara 3 sampai 5 seller dan cocokkan aturan klaim (15 Desember 2026)

- **PR:** #58 (aturan klaim, `Refs #5`) dan PR #60 (`Closes #5`), dikerjakan oleh Dion, dengan bantuan AI: ya, untuk membaca halaman resmi, menulis aturan ke dokumen, dan menulis sintesis
- **Sekarang berfungsi:** `02` bagian 6.1 memuat tenggat, rumus, dan URL resmi per jasa kirim, dengan `dicek_pada = 2026-12-14` pada baris `resmi`. `sintesis-wawancara.md` mencatat bahwa wawancara tidak terlaksana, dugaan yang belum tervalidasi, dan kalimat keterbatasan untuk proposal bagian G.
- **Keputusan saat mengerjakan:** tenggat paket hilang dihitung sejak `dikirim_pada`, mengikuti sumber. `jnt` dan `ninja` tetap dipakai dengan label `asumsi`. Tahap B dinyatakan selesai ketua tim tanpa catatan pencocokan per URL. Wawancara diganti keterbatasan karena tidak ada seller yang bisa diwawancarai.
- **Beda dari rencana:** seller tidak dihubungi dan tahap D tidak dijalankan, jadi tidak ada catatan S1 sampai S5 atau kalimat mandat dari seller. Skenario 6.3 digeser supaya tenggat A1128 dan A1131 relatif T0 tetap, sedangkan A1124 menjadi T0+21 hari. Kolom baru `dikirim_pada` di `sim_pesanan` dan tipe `Pesanan`.
- **Jebakan:** angka lama di 6.1 salah di hampir semua baris, padahal rancangan, kerangka proposal, dan uji rencana fase menyalinnya. Bila aturan klaim berubah lagi, cari dulu dengan `git grep -n "tenggat_hari\|estimasi_tiba"`. Halaman Seller Centre tidak pernah dicek, hanya halaman publik.
- **Sisa:** jenis kasus ketiga diputuskan di #22 (16 Desember) dan #44 (29 Desember). Selisih berat versi tim (7 hari, 200 g) tetap `asumsi` sampai #44, padahal halaman resmi menyebut 30 hari dan 300 g untuk Shopee. Tinjauan nomor 57 dan 62 tetap `asumsi` (#54).

### #3 Kirim pertanyaan batas AI ke panitia dan konfirmasi asumsi kode inti (13 Desember 2026)

- **PR:** #57, dikerjakan oleh Dion, dengan bantuan AI: ya, untuk merapikan pesan dan menulis jawaban panitia ke dokumen
- **Sekarang berfungsi:** jawaban tertulis panitia tercatat di `catatan-pemakaian-ai.md` bagian 3: AI boleh ikut menulis kode, termasuk logika inti, asal dideklarasikan. `AGENTS.md`, aturan tim, indeks, rancangan, `01`, `04`, rencana issue, kepala rencana fase 1 sampai 4, dan deskripsi label `inti` di GitHub sudah mengikutinya.
- **Keputusan saat mengerjakan:** ketua tim mengonfirmasi asumsi kode inti lebih dulu, lalu jawaban panitia melonggarkannya. Butir 3 aturan tim (setiap baris dipahami orang yang meng-commit) tetap berlaku.
- **Beda dari rencana:** pesan dari #3 tidak dikirim, karena ketua tim sudah menanyakannya lewat WhatsApp sebelum #3 dan mendapat jawaban tertulis. Tahap B dilewati, dan tahap C serta D dikerjakan bersamaan. Selain empat tempat di tabel tahap D, rancangan, `01`, `04`, dan rencana fase 1 sampai 4 ikut diubah supaya tidak bertentangan.
- **Jebakan:** tabel tahap D di rencana #3 hanya menyebut empat tempat, padahal aturan lama juga tertulis di rancangan, `01`, `04`, kepala rencana fase 1 sampai 4, tabel label di rencana issue, dan label di GitHub. Bila aturan AI berubah lagi, cari dulu dengan `git grep -i "ditulis anggota tim sendiri"`.
- **Sisa:** tanggal tanya dan jawab, serta tangkapan layar jawaban di folder tim, menunggu Dion (penanda `[ISI]` di `catatan-pemakaian-ai.md` bagian 3). Jawaban untuk pertanyaan 3 dan 4 (letak dan rincian deklarasi) belum tercatat.

### #4 Selesaikan pendaftaran lomba (13 Desember 2026)

- **PR:** #56, dikerjakan oleh Dion, dengan bantuan AI: ya, untuk daftar cek dan menulis jawaban ketua ke dokumen
- **Sekarang berfungsi:** status "diterima" tercatat di indeks bagian 5 nomor 5. Nama tim, nama ketua, dan contoh nama berkas lengkap ada di `daftar-periksa-pengumpulan.md`. Identitas tim untuk sampul ada di kerangka proposal bagian A.
- **Keputusan saat mengerjakan:** bukti pendaftaran (tangkapan layar, tanda terima, dokumen persyaratan) disimpan di folder tim, subfolder Pendaftaran, dan tidak masuk repo karena memuat data pribadi.
- **Beda dari rencana:** jawaban ketua tidak menyebut tanggal diterima, jadi yang ditulis tanggal dicek. `[NAMA TIM]` di `catatan-pemakaian-ai.md` bagian 3 tidak diisi di sini, karena #3 mengisinya di cabangnya sendiri.
- **Jebakan:** nama tim `git push --force` berhuruf kecil semua. Pengolah kata bisa mengubah `--` menjadi tanda pisah atau `git` menjadi `Git`, jadi salin nama berkas dari daftar periksa dan cek ulang sebelum mengunggah.
- **Sisa:** tidak ada

### #2 Tetapkan susunan tim dan pemilik tiap jalur (13 Desember 2026)

- **PR:** #55, dikerjakan oleh Dion, dengan bantuan AI: ya, untuk menyusun rencana dan menulis keputusan ke dokumen
- **Sekarang berfungsi:** susunan tim dan aturan mengambil issue tertulis di indeks bagian 5 dan rencana issue bagian 3 butir 1. `AGENTS.md` langkah 3 mengusulkan issue siap, lalu meng-assign user setelah ia setuju.
- **Keputusan saat mengerjakan:** tidak ada pemilik jalur tetap. Setiap anggota mengambil issue siap bernomor terkecil dan meng-assign dirinya sendiri, supaya tidak ada yang menunggu orang lain. Label jalur hanya penanda bagian kode. Jam kerja fleksibel, tanpa jumlah jam tetap per minggu.
- **Beda dari rencana:** "Selesai bila" #2 tidak lagi meminta nama pemilik tiga jalur. Tinjauan PR `inti` di `05` bagian 14 tidak lagi memakai "anggota dari jalur lain", dan penanggung jawab aturan klaim menjadi pengambil #5.
- **Jebakan:** anggota yang belum menerima undangan repo tidak bisa di-assign. `--search "no:assignee"` hanya menyaring assign, jadi kolom "Butuh" tetap dicek sendiri.
- **Sisa:** undangan repo Jordan, Adit, dan Adriel belum diterima.

### #1 Tinjau rancangan, dokumen teknis, dan rencana fase (13 Desember 2026)

- **PR:** #53, dikerjakan oleh Dion, dengan bantuan AI: ya, untuk pra-tinjau dokumen dan penulisan alur cabang
- **Sekarang berfungsi:** 64 temuan tinjauan (12 salah, 25 selisih, 12 basi, 15 asumsi) dan lembar tinjauan per anggota ada di `docs/tinjauan/`. Alur cabang `development` dan `main` tertulis di `05` bagian 14.
- **Keputusan saat mengerjakan:** cabang `development` dibuat dari `main` sebagai tujuan semua PR. Issue ditutup manual setelah merge karena `development` bukan cabang default.
- **Beda dari rencana:** rencana #1 menutup issue setelah tahap C. Ketua tim menutupnya setelah tahap A, dan tahap B serta C dipindah ke #54.
- **Jebakan:** `Closes #n` tidak menutup issue lewat PR ke `development`. Kolom "Butuh" fase 1 belum lengkap untuk #13, #14, #15, dan #17 (temuan 1), jadi cek juga baris "Consumes" di task rencananya sebelum mengambil issue itu.
- **Sisa:** keputusan atas 64 temuan dan persetujuan dokumen (#54)
