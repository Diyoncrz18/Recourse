# Catatan Pemakaian AI

Untuk: ketua tim dan seluruh anggota. Diperbarui setiap kali alat AI dipakai, sampai final.
Guna: bahan deklarasi di Surat Pernyataan Orisinalitas, proposal, README, dan pitch deck.

## 1. Kenapa catatan ini ada

Guidebook Tech League 2026 mengizinkan alat AI "untuk keperluan brainstorming, dokumentasi, debugging, dan refactoring (wajib dideklarasikan pada Surat Pernyataan Orisinalitas)". Pemakaian AI tanpa deklarasi termasuk pelanggaran besar yang berujung diskualifikasi. Guidebook juga melarang melibatkan pihak di luar anggota tim "untuk mengerjakan logika inti, rancangan antarmuka utama, atau arsitektur sistem", dan rubrik final menilai kepemilikan kode sumber.

Deklarasi yang ditulis dari ingatan pada 5 Januari hampir pasti tidak lengkap. Catatan yang diisi sambil jalan tidak.

## 2. Aturan tim

1. Setiap pemakaian alat AI dicatat di bagian 4, hari itu juga, oleh orang yang memakainya.
2. AI boleh ikut menulis kode, termasuk kode inti: loop agen, pelaksana alat, gerbang, mandat, detektor, validator teks, dan sinkronisasi (tugas bertanda **[inti]** di rencana tiap fase). Bagian inti yang ikut ditulis AI disebut di kolom "Yang dihasilkan AI" pada log bagian 4, supaya deklarasi tidak kurang dari kenyataan.
3. Tidak ada kode yang masuk repo tanpa dibaca dan dimengerti orang yang meng-commit. Ukurannya: ia bisa menjelaskan tiap baris kepada juri tanpa melihat catatan.
4. Pesan commit tidak memuat trailer alat AI. Pemakaian AI dinyatakan di catatan ini dan di deklarasi, bukan disembunyikan.
5. Agen AI di dalam produk (panggilan ke Gemini saat aplikasi berjalan) adalah fitur, bukan alat bantu pengerjaan. Ia tetap disebut di deklarasi supaya tidak ada yang merasa disembunyikan.

Dasar butir 2 adalah jawaban tertulis panitia di bagian 3. Butir 3 tetap berlaku untuk kode yang ikut ditulis AI.

## 3. Pertanyaan untuk panitia

Ketua tim sudah menanyakan batas AI kepada panitia lewat WhatsApp sebelum 13 Desember 2026, dan panitia menjawab tertulis: AI boleh ikut menulis kode, termasuk logika inti, asal dideklarasikan. Karena itu draf di bawah tidak dikirim. Jawaban untuk pertanyaan 3 dan 4 belum tercatat, jadi pakai draf ini bila keduanya perlu ditanyakan ke narahubung bidang Software Development (guidebook halaman 13).

Tangkapan layar pesan dan jawaban disimpan di folder bersama tim, bukan di repo, karena memuat nomor telepon.

> Selamat siang, Kak. Kami tim "git push --force", peserta Software Development Tech League 2026. Mohon penegasan soal pemakaian alat AI:
>
> 1. Guidebook mengizinkan AI untuk brainstorming, dokumentasi, debugging, dan refactoring. Apakah AI coding assistant juga boleh dipakai untuk menulis sebagian kode aplikasi, selama dideklarasikan dan tim memahami serta bisa menjelaskan kodenya?
> 2. Guidebook melarang pihak di luar tim mengerjakan logika inti, rancangan antarmuka utama, atau arsitektur sistem. Apakah alat AI dihitung sebagai pihak di luar tim untuk ketiga bagian itu?
> 3. Dokumen perancangan dan rencana kerja kami disusun dengan bantuan AI lalu kami tinjau dan sunting. Apakah cukup dideklarasikan di Surat Pernyataan Orisinalitas, atau perlu juga ditulis di proposal?
> 4. Seberapa rinci deklarasi yang diharapkan: nama alat saja, atau juga bagian mana yang dibantu?
>
> Terima kasih, Kak.

| Tanggal dikirim | Lewat | Jawaban | Tanggal jawaban |
|---|---|---|---|
| [ISI: dari tangkapan layar], sebelum 13 Des 2026 | WhatsApp, oleh ketua tim | AI boleh ikut menulis kode, termasuk logika inti, asal dideklarasikan. Tangkapan layar: [ISI: disimpan di folder tim] | [ISI: dari tangkapan layar] |

## 4. Log pemakaian

Satu baris per sesi kerja. Kolom "Peran AI" memakai kata dari guidebook bila cocok: brainstorming, dokumentasi, debugging, refactoring. Bila tidak cocok, tulis apa adanya.

| Tanggal | Anggota | Alat dan model | Peran AI | Yang dihasilkan AI | Yang dikerjakan tim sesudahnya | Berkas |
|---|---|---|---|---|---|---|
| 9 Des 2026 | [ISI: nama] | Claude (Anthropic) lewat Claude Code | Brainstorming | Analisis guidebook dan enam calon ide (A sampai F) beserta perbandingannya | [ISI: memilih ide, alasan tim sendiri]. PDF brainstorming dihapus 12 Des sesudah Ide A ditetapkan | PDF brainstorming (sudah dihapus) |
| 9 Des 2026 | [ISI: nama] | Claude (Anthropic) lewat Claude Code | Brainstorming, dokumentasi | Rancangan Ide A (nama awal "Pulih", kini Recourse) dan Ide D "Lintas", masing-masing dalam Markdown dan PDF, serta dua gambar alur proses | [ISI: ditinjau, bagian yang diubah]. Rancangan Ide D dihapus 11 Des sesudah tim menetapkan Ide A | `docs/2026-12-09-ide-a-rancangan.md` dan PDF-nya |
| 9 Des 2026 | [ISI: nama] | Claude (Anthropic) lewat Claude Code | Dokumentasi | Empat dokumen teknis: keputusan teknis, model data, kontrak API, spesifikasi agen | [ISI: ditinjau, keputusan yang diubah tim] | `docs/recourse/01` sampai `04` |
| 9 Des 2026 | [ISI: nama] | Claude (Anthropic) lewat Claude Code | Dokumentasi | Empat rencana pengerjaan per fase, berisi daftar tugas, tanda tangan fungsi, dan uji. Isi fungsi tidak ditulis AI | [ISI: ditinjau, tugas yang diubah] | `docs/superpowers/plans/` |
| 9 Des 2026 | [ISI: nama] | Claude (Anthropic) lewat Claude Code | Dokumentasi | Panduan wawancara, kerangka proposal, daftar periksa pengumpulan, dan catatan ini | [ISI] | `docs/lomba/` |
| 13 Des 2026 | [ISI: nama] | Claude (Anthropic) lewat Claude Code | Penyiapan proyek | Menjalankan `create-next-app` (kode templat Next.js, bukan tulisan AI), memasang dependensi dengan versi terkunci, menulis `vitest.config.ts`, `.env.example`, dan README sementara, lalu initial commit dan push. Belum ada logika aplikasi | [ISI: ditinjau] | Repo `recourse/`, commit `0ff2aa3` |
| 13 Des 2026 | [ISI: nama] | Claude (Anthropic) lewat Claude Code | Brainstorming | Empat konsep desain visual di kanvas Claude: Tenang, Tegas, Resmi, dan Hangat. Hangat menyalin huruf dan warna dari situs contoh pilihan tim (templat Signal di 21st.dev: Instrument Serif, Geist, Geist Mono, krem hangat, aksen jingga). Bahan pilihan, bukan desain akhir | [ISI: konsep yang dipilih dan diubah anggota frontend] | Kanvas artifact "Recourse: tiga konsep desain visual" |
| 13 Des 2026 | [ISI: nama] | Claude (Anthropic) lewat Claude Code | Dokumentasi | Menulis ulang bagian 9 `docs/recourse/01-keputusan-teknis.md` (huruf, token warna, status, pola) sesuai pilihan tim memakai huruf dan warna situs contoh | [ISI: ditinjau anggota frontend] | Commit perubahan dokumen |
| 13 Des 2026 | [ISI: nama] | Claude (Anthropic) lewat Claude Code | Dokumentasi | Menyusun `docs/2026-12-13-rencana-issue-github.md`: 52 issue berurutan dari empat rencana fase, label, milestone, dan garis potong | [ISI: ditinjau tim] | Rencana issue. Atas permintaan tim, 52 issue, 5 milestone, dan 10 label dibuat di GitHub lewat skrip `gh api` |
| 13 Des 2026 | [ISI: nama] | Claude (Anthropic) lewat Claude Code | Dokumentasi | Menyusun `docs/recourse/05-aturan-penulisan-kode.md` (pola aksi, penamaan, uji, commit, PR, definisi selesai), `AGENTS.md`, dan `CLAUDE.md`, lalu memindahkan bagian 7 `01-keputusan-teknis.md` ke dokumen itu | [ISI: ditinjau tim] | Aturan penulisan kode dan berkas petunjuk agen |
| 13 Des 2026 | [ISI: nama] | Claude (Anthropic) lewat Claude Code | Dokumentasi | Menyusun `docs/progres-pengerjaan.md` (posisi sekarang dan format catatan per issue) dan mewajibkan agen membacanya di awal sesi serta menulisnya setiap issue selesai | [ISI: ditinjau tim] | Ingatan bersama antarsesi |
| 13 Des 2026 | [ISI: nama] | Claude (Anthropic) lewat Claude Code | Dokumentasi | Pra-tinjau issue #1 tahap A: inventaris dan waktu baca, delapan pemeriksaan silang pada indeks, rancangan, `01` sampai `05`, dan rencana fase 1 sampai 4, 64 temuan (12 salah, 25 selisih, 12 basi, 15 asumsi), dan lembar tinjauan. Dokumen yang ditinjau tidak diubah | [ISI: ditinjau dan diputuskan tim di tahap B] | `docs/tinjauan/2026-12-13-tinjauan-dokumen.md` |
| 13 Des 2026 | [ISI: nama] | Claude (Anthropic) lewat Claude Code | Dokumentasi | Menulis alur cabang `development` dan `main` (cabang kerja, rilis, penutupan issue, tag) di `05` bagian 14, `AGENTS.md`, rencana issue, K-09, dan rencana fase 4 | [ISI: ditinjau tim] | Penyelarasan aturan cabang |
| 13 Des 2026 | Dion | Claude (Anthropic) lewat Claude Code | Dokumentasi | Menyusun rencana eksekusi issue #2 (susunan tim dan aturan mengambil issue) dari jawaban ketua tim, menulis catatan progres #1, dan membuat issue #54 untuk tahap B dan C tinjauan | [ISI: ditinjau tim] | Rencana issue #2 |
| 13 Des 2026 | Dion | Claude (Anthropic) lewat Claude Code | Dokumentasi | Menulis keputusan susunan tim dan aturan mengambil issue (tahap C issue #2) ke indeks, `01`, rencana issue, `AGENTS.md`, `05`, kerangka proposal, rancangan, dan rencana fase 2, lalu mengganti daftar "Selesai bila" issue #2 | [ISI: ditinjau tim] | Keputusan issue #2 |
| 13 Des 2026 | Dion | Claude (Anthropic) lewat Claude Code | Dokumentasi | Menulis keputusan jam kerja fleksibel ke indeks, `01`, catatan progres, dan rencana issue #2, lalu merge PR #55 dan menutup issue #2 | [ISI: ditinjau tim] | Penutupan issue #2 |
| 13 Des 2026 | Dion | Claude (Anthropic) lewat Claude Code | Dokumentasi | Menyusun daftar cek pendaftaran untuk ketua (issue #4), lalu menulis jawabannya (status, nama tim, ketua, anggota, asal institusi) ke indeks, daftar periksa pengumpulan, kerangka proposal, dan catatan progres. Bukti pendaftaran tidak dibaca AI | [ISI: ditinjau tim] | Pencatatan issue #4 |
| 13 Des 2026 | Dion | Claude (Anthropic) lewat Claude Code | Dokumentasi | Merapikan pesan ke panitia (issue #3), menulis konfirmasi asumsi kode inti, lalu menerapkan jawaban tertulis panitia (AI boleh ikut menulis kode inti) ke aturan tim, `AGENTS.md`, indeks, rancangan, `01`, `04`, rencana issue, rencana fase 1 sampai 4, dan catatan progres | [ISI: ditinjau tim] | Issue #3 |
| 13 Des 2026 | Dion | Claude (Anthropic) lewat Claude Code | Dokumentasi | Issue #5 tahap A: membaca halaman resmi Shopee Indonesia dan TikTok Shop by Tokopedia untuk aturan klaim (hasilnya tabel URL, belum ditulis ke `02`), menulis pesan ajakan seller, menambah kalimat persetujuan soal AI di panduan wawancara, menyusun daftar cek pencocokan URL untuk tahap B, dan memetakan dampak perubahan aturan klaim ke skenario dan rencana fase | Tahap B dinyatakan selesai oleh ketua tim pada 14 Desember 2026, tanpa catatan pencocokan per URL | `docs/lomba/panduan-wawancara-seller.md` |
| 14 Des 2026 | Dion | Claude (Anthropic) lewat Claude Code | Dokumentasi | Issue #5 tahap C sebelum hasil tahap B: menulis aturan klaim resmi ke `02` bagian 6.1, memindah titik hitung tenggat paket hilang ke `dikirim_pada` di `02`, `03`, `04`, dan rancangan, menggeser skenario 6.3, menyesuaikan uji rencana fase 1 dan 2, serta menyusun draf komentar #5 dan #22 | Tahap B dinyatakan selesai oleh ketua tim pada 14 Desember 2026, tanpa catatan pencocokan per URL. Isi dokumen ditinjau lewat PR | Aturan klaim resmi |
| 15 Des 2026 | Adriel | Claude Opus 5.5 (Anthropic) lewat Claude Code | Penulisan kode, debugging | Issue #6 langkah 4 sampai 9: uji `galat.test.ts`, `src/bersama/galat.ts`, endpoint `/api/kesehatan`, `LICENSE`, menghapus `passWithNoTests`, dan mengubah skrip `typecheck` menjadi `next typegen && tsc --noEmit` karena typecheck gagal di clone tanpa `.next` | [ISI: ditinjau Adriel, deploy Neon dan Vercel langkah 10] | `src/bersama/galat.ts`, `src/app/api/kesehatan/route.ts` |
| 15 Des 2026 | Dion | Claude (Anthropic) lewat Claude Code | Brainstorming, dokumentasi | Membandingkan Neon dan Supabase dari dokumentasi resmi, lalu mengganti basis data ke Supabase di `01` (K-10), `05`, rancangan, rencana issue, rencana fase 1 dan 4, daftar periksa, catatan progres, dan `.env.example` | Ketua tim memilih Supabase, walau AI menyarankan Neon, karena belum pernah memakai Neon. [ISI: ditinjau tim] | Keputusan K-10 |
| 15 Des 2026 | Dion | Claude (Anthropic) lewat Claude Code | Dokumentasi | Issue #5 tahap E: menulis `docs/lomba/sintesis-wawancara.md` sebagai catatan keterbatasan (0 wawancara), menjalankan atau meneruskan keputusan panduan bagian 8, dan menyesuaikan rancangan, kerangka proposal, indeks, `01`, daftar periksa, serta rencana fase 1 sampai 3 supaya tidak menunggu data wawancara | Ketua tim memutuskan wawancara diganti keterbatasan karena tidak ada seller yang bisa diwawancarai. Isi dokumen ditinjau lewat PR | Sintesis wawancara |
| 15 Des 2026 | Adriel | Claude Opus 5.5 (Anthropic) lewat Claude Code | Penulisan kode, debugging | Issue #7 langkah 1 sampai 8: `nilai.ts`, skema 16 tabel, `tipe.ts`, `klien.ts`, `drizzle.config.ts`, migrasi pertama, bantuan uji PGlite, uji skema dan batas modul dari rencana, uji kesehatan, dan pemeriksaan basis data di `/api/kesehatan` | [ISI: ditinjau Adriel, migrasi ke Neon langkah 9] | `src/db/`, `src/bersama/nilai.ts`, `tests/bantuan/db.ts`, `drizzle/` |
| 15 Des 2026 | Adriel | Claude Opus 5.5 (Anthropic) lewat Claude Code | Debugging, penulisan kode | Issue #7 sesudah PR #61: review PR #61 (dua temuan diperbaiki di commit `68a9ef6`), `connectionTimeoutMillis` dan penangan `error` pada `Pool` di `klien.ts` sesuai komentar ketua tim di #7, uji 503 dalam 5 detik dengan alamat basis data yang tidak menjawab, `testTimeout` 20 detik karena uji PGlite kadang melewati 5 detik, migrasi pertama ke Supabase, dan cek `/api/kesehatan` lokal dengan Supabase | [ISI: ditinjau Adriel] | `src/db/klien.ts`, `vitest.config.ts`, migrasi Supabase |
| 16 Des 2026 | Adriel | Claude Opus 5.5 (Anthropic) lewat Claude Code | Debugging | Memvalidasi review ketua tim di PR #64 terhadap kode `pg-pool` dan `pg`, menerapkan sarannya (`query_timeout` 10 detik, log galat pool tanpa data koneksi), mengujinya dengan server PostgreSQL tiruan lewat uji sementara yang lalu dihapus, dan menghapus #22 dari daftar siap di progres | [ISI: ditinjau Adriel] | `src/db/klien.ts` |
| 18 Des 2026 | Adriel | Claude Opus 5.5 (Anthropic) lewat Claude Code | Penulisan kode | Issue #20 (rencana fase 1 Task 14): uji dari rencana, `src/inti/riwayat.ts` (`panggilanTertunda`, `bangunRiwayat`, `pertanyaanTerbuka`, `alatDitolakPemilik`), memperbaiki tipe `hasil` di uji rencana, dan menambah uji pemanggilan tanpa `id` | [ISI: ditinjau Adriel, bisa dijelaskan per baris] | `src/inti/riwayat.ts` |
| 18 Des 2026 | Adriel | Codex | Dokumentasi, pengujian | Memeriksa PR #69 dan issue #20 di GitHub. Menyelesaikan konflik dengan `development` di cabang lokal dan memeriksa keutuhan catatan #9 dan #20. Semua 86 uji lulus. `typecheck`, `lint`, dan `build` berhasil. | [ISI: tindak lanjut Adriel] | `docs/progres-pengerjaan.md`, `docs/lomba/catatan-pemakaian-ai.md` |
| 15 Des 2026 | Dion | Claude Opus 5.5 (Anthropic) lewat Claude Code | Dokumentasi, pengecekan | Issue #6 langkah 10: memandu pembuatan proyek Supabase dan Vercel, menguji koneksi Supabase dan `/api/kesehatan` di produksi, membuka dan me-merge PR rilis #63, memeriksa lalu me-merge PR #61, menulis usulan perbaikan `klien.ts` di #7, dan menulis catatan #6 | Dion membuat proyek Supabase dan Vercel dengan akun sendiri, mengisi variabel, mengatur region, dan menyetujui setiap merge. [ISI: PR #61 dibaca anggota tim] | PR #61 dan #63, catatan #6 |
| 16 Des 2026 | Dion | Claude Opus 5.5 (Anthropic) lewat Claude Code | Brainstorming, dokumentasi | Issue #22: membandingkan tiga pilihan untuk jenis kasus ketiga (dipotong, tetap, diganti) dari jadwal dan data demo, menyarankan selisih berat dipotong, lalu menyesuaikan rancangan, `01` sampai `04`, rencana fase 1 sampai 4, rencana issue, indeks, kerangka proposal, dan catatan progres | Ketua tim memutuskan selisih berat dipotong. [ISI: ditinjau tim] | Keputusan #22 |
| 16 Des 2026 | Dion | Claude Opus 5.5 (Anthropic) lewat Claude Code | Pengecekan | Meninjau PR #64: mencoba batas waktu dan log galat pada server PostgreSQL tiruan, menulis tiga temuan dan saran kodenya, mengecek ulang perbaikannya, lalu me-merge PR itu | Dion menyetujui pengiriman tinjauan dan merge | Tinjauan PR #64 |
| 16 Des 2026 | Dion | Claude Opus 5.5 (Anthropic) lewat Claude Code | Penulisan kode (issue `inti`), dokumentasi | Issue #8: rencana eksekusinya, lalu seluruh kode dan ujinya ditulis AI. Isinya 16 baris aturan klaim dan tarif logistik, fungsi `cariAturan`, `tenggatKlaim`, dan `biayaLogistik`, pengisian dan pembacaan tabel `aturan_klaim`, skrip `benih:aturan`, tipe `LabelSumber`, dan pengisian aturan di `dbUji`. AI juga mencocokkan ke-16 baris dengan `02` bagian 6.1, mencoba skrip benih di PostgreSQL lokal sementara, dan menyesuaikan `01`, `02`, rencana fase 1 dan 2, serta catatan progres | [ISI: dibaca dan ditinjau Dion sebelum commit] | `src/bersama/aturan.ts`, `src/bersama/aturan-benih.ts`, `src/db/aturan.ts`, `skrip/benih-aturan.ts`, `tests/bersama/aturan.test.ts` |
| 16 Des 2026 | Dion | Claude Opus 5.5 (Anthropic) lewat Claude Code | Debugging, dokumentasi | Perbaikan PR #65: menambahkan halaman asuransi Shopee sebagai sumber batas Rp100.000.000 di 14 baris paket hilang beserta ujinya, lalu mencocokkan ulang 12 baris resmi dengan halaman klaim Shopee versi 15 Desember 2026. Hanya tenggat `jne` yang berbeda, lalu diubah dari 30 menjadi 14 hari di kode, uji, dan dokumen | Dion memilih kedua perubahan masuk ke PR. [ISI: dicocokkan Dion ke halaman Shopee] | `src/bersama/aturan-benih.ts`, `tests/bersama/aturan.test.ts`, `02` bagian 6.1 |
| 16 Des 2026 | Dion | Claude Opus 5.5 (Anthropic) lewat Claude Code | Pengecekan, dokumentasi | Me-merge PR #65, mengisi tabel `aturan_klaim` di Supabase dengan `npm run benih:aturan`, membuat dan me-merge PR rilis #66, mengecek `/api/kesehatan` di produksi, lalu menulis catatan penutup #7 dan #8 | Dion menyetujui tiap merge, pengisian tabel, dan penutupan issue | Penutupan #7 dan #8 |
| 16 Des 2026 | Dion | Claude Opus 5.5 (Anthropic) lewat Claude Code | Penulisan kode (issue `inti`), dokumentasi | Issue #9: seluruh kode dan uji tambahannya ditulis AI. Isinya rumus ganti rugi paket hilang (`gantiRugiPaketHilang`, `plafonPaketHilang`) serta rincian nilai, sisa jam, dan cek tenggat (`hitungNilaiPaketHilang`, `sisaJam`, `sudahLewat`). AI juga mencocokkan uji dengan `02` bagian 6.1 dan 6.3, merusak kode dengan delapan cara untuk memastikan ujinya gagal, memperbarui Task 4 rencana fase 1 dan catatan progres, serta menjelaskan tiap fungsi beserta contoh pertanyaan juri | [ISI: dibaca dan ditinjau siapa, kapan] | `src/bersama/aturan.ts`, `src/inti/kalkulator.ts`, `tests/inti/kalkulator.test.ts` |
| 17 Des 2026 | Dion | Claude Opus 5.5 (Anthropic) lewat Claude Code | Penulisan kode, dokumentasi | Issue #10: seluruh kode data benih PasarSim dan uji tambahannya ditulis AI. Isinya pembangkit acak mulberry32, 150 pesanan beserta pelacakan dan pencairannya, serta skenario paket hilang, salah timbang, dan retur. AI juga mencocokkan setiap baris `02` bagian 6.3 dengan hasil kode, merusak kode dengan sengaja di 177 tempat untuk memastikan ujinya gagal, menetapkan rincian yang belum ditulis di `02`, dan memperbarui Task 5 rencana fase 1 serta catatan progres | [ISI: dibaca dan ditinjau siapa, kapan] | `src/sim/benih.ts`, `src/sim/skenario.ts`, `src/sim/pesanan.ts`, `tests/sim/benih.test.ts` |
| 18 Des 2026 | Dion | Claude Opus 5.5 (Anthropic) lewat Claude Code | Pengecekan, dokumentasi | Meninjau PR #67 dalam sesi terpisah: membaca kode dan dokumen yang dirujuk, menjalankan uji, typecheck, lint, dan build, serta merusak kode dengan 16 cara untuk memastikan ujinya gagal. Sesudah tidak ada temuan, AI me-merge PR itu dan menutup #9, lalu menyelesaikan bentrok dokumen PR #68 dengan `development` | Dion meminta merge sesudah tinjauan AI, sebelum Jordan memberi review. [ISI: dibaca Jordan] | Tinjauan PR #67, bentrok PR #68 |
| 18 Des 2026 | Dion | Claude Opus 5.5 (Anthropic) lewat Claude Code | Pengecekan, penulisan uji (issue `inti`), dokumentasi | Meninjau PR #68 dan PR #69 dalam sesi terpisah (uji, typecheck, lint, build, dan kode yang dirusak sementara untuk memastikan ujinya gagal), me-merge PR #68 dan menutup #10, menyelesaikan bentrok PR #69 dengan `development`, lalu menambah uji dua giliran model dan kasus yang tidak boleh terhitung di `tests/inti/riwayat.test.ts` sesuai temuan tinjauan PR #69. Sesudahnya membuat dan me-merge PR rilis #70, mengecek `/api/kesehatan` di produksi, dan memperbarui catatan progres | Dion meminta merge sesudah tinjauan AI, memilih uji ditambahkan di sesinya, dan meminta rilis. [ISI: dibaca Adriel] | `tests/inti/riwayat.test.ts`, tinjauan PR #68 dan #69 |
| 19 Des 2026 | Dion | Claude Opus 5.5 (Anthropic) lewat Claude Code | Penulisan kode, dokumentasi | Issue #11 (rencana fase 1 Task 6), dikerjakan sesi pelaksana yang diarahkan sesi utama: seluruh kode dan ujinya ditulis AI. Isinya skema Zod kontrak `03` bagian B dan D, repo dan otentikasi PasarSim, delapan Route Handler API seller dan admin, uji dari rencana ditambah dua belas uji, serta pembaruan Task 6 rencana fase 1 dan catatan progres. AI juga meninjau PR #71 terhadap `03` bagian B dan merusak saringan toko di tiga tempat untuk memastikan uji isolasi gagal | [ISI: dibaca dan ditinjau siapa, kapan] | `src/bersama/tipe-pasar.ts`, `src/sim/repo-sim.ts`, `src/sim/otentikasi.ts`, `src/app/sim/api/v1/`, `tests/app/sim/api-baca.test.ts` |
| 20 Des 2026 | Dion | Claude Opus 5.5 (Anthropic) lewat Claude Code | Penulisan kode, dokumentasi | Issue #73 (rencana CI/CD ketat Task 2) dalam sesi pelaksana: seluruh kode dan ujinya ditulis AI. Isinya 13 aturan alur PR sebagai fungsi murni di `skrip/ci/alur.ts`, pelari `skrip/ci/periksa-alur.ts`, workflow `alur-pr.yml`, templat PR, dan label `tanpa-uji`. AI juga mencoba pelari dengan event palsu, menutup celah fork bernama `development` dari tinjauan keamanan otomatis, membatasi aturan TODO ke `src/` atas keputusan sesi utama, membuka PR #77, dan menulis catatan progres | [ISI: dibaca dan ditinjau siapa, kapan] | `skrip/ci/`, `tests/skrip/ci/alur.test.ts`, `.github/` |
| 20 Des 2026 | Dion | Claude Opus 5.5 (Anthropic) lewat Claude Code | Dokumentasi | Rencana CI/CD ketat: empat task (gerbang kode dengan ambang cakupan, gerbang alur PR yang menegakkan `05` bagian 14 dan 15, uji asap di atas PostgreSQL, ruleset `development` dan `main`), beserta uji dan templat PR yang harus dipakai pelaksana. Eksekusinya diserahkan ke sesi pelaksana terpisah | [ISI: rencana dibaca dan disetujui Dion] | `docs/superpowers/plans/2026-12-20-recourse-cicd-ketat.md`, `docs/00-indeks-dokumen.md` |
| 20 Des 2026 | Dion | Claude Opus 5.5 (Anthropic) lewat Claude Code | Penulisan kode, dokumentasi | Issue #74 (rencana CI/CD ketat Task 3) dikerjakan sesi pelaksana AI: `skrip/ci/asap.ts`, workflow `Uji asap` (build produksi di atas `postgres:17`, lalu endpoint dipanggil) dan `Asap produksi`, percobaan gagal ke `127.0.0.1:9`, uji, typecheck, lint, build, PR #76, serta catatan progres. `KASUS_PASARSIM` dibiarkan kosong karena PR #71 belum di-merge | [ISI: dibaca dan ditinjau siapa, kapan] | `skrip/ci/asap.ts`, `.github/workflows/asap.yml`, `.github/workflows/asap-produksi.yml` |
| 20 Des 2026 | Dion | Claude Opus 5.5 (Anthropic) lewat Claude Code | Penulisan konfigurasi CI, pengecekan | Issue #72 (Task 1 rencana CI/CD ketat) dikerjakan sesi pelaksana: memasang `@vitest/coverage-v8`, mengukur cakupan lalu memasang ambangnya di `vitest.config.ts`, melarang `console.log` di `src/` lewat `eslint.config.mjs`, menulis `.github/workflows/ci.yml` dengan job `periksa-kode`, dan membuktikan ambang cakupan, `no-console`, serta pemeriksaan migrasi gagal saat sengaja dilanggar sebelum dikembalikan. Lalu membuka PR #78 | [ISI: dibaca dan ditinjau siapa, kapan] | `.github/workflows/ci.yml`, `vitest.config.ts`, `eslint.config.mjs`, `package.json` |
| 21 Des 2026 | Dion | Claude Opus 5.5 (Anthropic) lewat Claude Code | Pengecekan, penulisan kode, dokumentasi | Meninjau dan me-merge PR #71, PR #76, PR #78, dan PR #77 berurutan: rebase ke `development`, menyelesaikan bentrok catatan progres dan log ini, menjalankan uji, cakupan, typecheck, lint, dan build, lalu menunggu CI hijau. AI juga menulis `KASUS_PASARSIM` di `skrip/ci/asap.ts` sesudah PR #71 masuk, mengukur ulang ambang cakupan di `vitest.config.ts` menjadi 96, 91, 94, dan 98 karena kode PasarSim menurunkannya, mencentang kotak "Penulis bisa menjelaskan" di PR #77 atas pernyataan Dion, dan menutup #11, #72, #73, dan #74 | Dion meminta setiap merge dan penutupan issue, dan menyatakan bisa menjelaskan isi PR #77. [ISI: PR #71, #76, #77, dan #78 dibaca anggota lain] | `skrip/ci/asap.ts`, `vitest.config.ts`, PR #71, #76, #77, dan #78 |
| 22 Des 2026 | Jordan | Codex (GPT-6) | Pemetaan proyek dan pengujian | Merangkum tujuan Recourse, batas kewenangan agen, dan alur klaim PasarSim. Mencocokkan rencana fase 1 dengan kode dan issue GitHub, termasuk ketergantungan #14 pada #12. Memeriksa hasil CI di `development` dan menjalankan 132 uji di `main`, semuanya lulus. | Belum ada issue yang diambil dalam sesi ini. | Ringkasan di percakapan dan log ini. Kode aplikasi tidak berubah. |
| 22 Des 2026 | Jordan | Codex (GPT-6) | Penulisan kode, pengujian, dokumentasi dan tinjauan | Menulis keputusan klaim, jam, lima rute dan uji untuk #12. Menguji API Next.js dengan PostgreSQL 17 lokal dan memperbaiki konflik transaksi, pembagian dana per nomor, banding, serta validasi setelah tinjauan sebelum PR. Tinjauan kedua menemukan UTF-8 rusak dan badan berisi BOM yang lolos. Menambahkan empat uji regresi dan memperbaiki pembacaan badan serta parameter fungsi. | Tinjauan anggota tim belum tercatat. | Issue #12, PR #79 |
| 22 Des 2026 | Jordan | Codex (GPT-6) | Penulisan kode, pengujian, dokumentasi dan tinjauan | Menulis fungsi inti `deteksiPaketHilang`, tipe temuan, bantuan uji `dataApi`, uji batas dan dokumen #13. Memeriksa enam kasus beserta nilai dan tenggat dengan data HTTP, pencairan dan reset di dua toko lokal. Memperbaiki urutan pesanan dan pencairan di data uji setelah tinjauan awal. | Tinjauan anggota tim belum tercatat. | Issue #13, PR #80 |
| 22 Des 2026 | Jordan | Codex (GPT-6) | Penulisan kode, pengujian, dokumentasi dan tinjauan | Menulis klien HTTP PasarSim, skema respons, sesi, rute demo dan keluar, bantuan uji serta dokumentasi #14. Menguji semua metode dengan HTTP dan PostgreSQL lokal, termasuk kegagalan simpan, serta isolasi dan atribut cookie melalui Chromium. Menangani konfirmasi transaksi yang hilang dan memperketat validasi jawaban PasarSim setelah tinjauan awal. Menindaklanjuti tinjauan PR dengan memeriksa hasil tindakan klaim dan asal tautan panel serta mencegah parameter kueri pembuatan toko tercatat di log. | Tinjauan anggota tim belum tercatat. | Issue #14, PR #81 |
| 22 Des 2026 | Dion | Claude Opus 5.6 (Anthropic) lewat Claude Code | Penulisan konfigurasi CI, dokumentasi | Issue #75 (rencana CI/CD ketat Task 4) langkah 1 sampai 5: berkas ruleset `development` dan `main`, `CODEOWNERS`, serta aturan gerbang CI di `05`, `AGENTS.md`, dan rencana issue. AI menemukan bahwa syarat cabang terbaru di `main` akan menahan semua PR rilis, lalu memperbaiki rencananya. Ruleset belum dipasang | [ISI: dibaca Dion, pemilik kedua CODEOWNERS disetujui] | `.github/rulesets/`, `.github/CODEOWNERS` |
| 23 Des 2026 | Dion | Claude Opus 5.6 (Anthropic) lewat Claude Code | Debugging, dokumentasi | Mencari sebab `periksa-alur` merah di PR #82 dan #83, lalu mengecualikan butir yang baru bisa dicek sesudah merge dari Definisi selesai di `05`, templat PR, `AGENTS.md`, dan rencana CI/CD. Kode pemeriksanya tidak berubah | [ISI: dibaca Dion] | Issue #75, PR #82 |
| | | | | | | |

Catatan untuk baris 9 Desember: nama model yang persis bisa dilihat di aplikasi yang dipakai. Tulis apa yang tertera di sana.

Contoh baris untuk minggu-minggu berikutnya:

| Tanggal | Anggota | Alat dan model | Peran AI | Yang dihasilkan AI | Yang dikerjakan tim sesudahnya | Berkas |
|---|---|---|---|---|---|---|
| 18 Des 2026 | Rani | [alat] | Debugging | Menunjukkan bahwa kunci run tidak dilepas saat model melempar galat | Rani menulis perbaikannya dan menambah uji | `src/agen/loop.ts` |
| 20 Des 2026 | Bima | [alat] | Refactoring | Usul memecah `pelaksana.ts` menjadi tiga fungsi | Bima memecahnya sendiri, dua dari tiga usul dipakai | `src/agen/pelaksana.ts` |

## 5. Yang tidak dikerjakan AI

Daftar ini sama pentingnya dengan log, karena juri akan bertanya bagian mana yang benar-benar milik tim. Isi dengan jujur dan perbarui tiap akhir fase.

| Bagian | Ditulis oleh | Catatan |
|---|---|---|
| Loop agen, jeda, dan lanjut | [ISI] | |
| Gerbang dan mandat | [ISI] | |
| Detektor dan rumus | [ISI] | |
| Simulator pasar | [ISI] | |
| Antarmuka | [ISI] | |
| Prompt sistem dan instruksi penerjemah | [ISI] | Draf awal ada di spesifikasi agen. Catat perubahan tim |
| Wawancara seller | [ISI] | Sepenuhnya oleh tim |
| Data benih | AI (Claude) dalam sesi Dion | Kode dan ujinya ditulis AI di #10. Seluruh isinya sintetis |
| Foto contoh | [ISI] | Buatan tim, sintetis |

## 6. Draf teks deklarasi

Sesuaikan dengan isi log sebelum dipakai. Jangan menulis lebih sedikit daripada yang tercatat di log.

### Untuk Surat Pernyataan Orisinalitas

Pakai templat resmi panitia. Kalimat deklarasinya kira-kira:

> Dalam pengerjaan karya ini kami memakai alat kecerdasan buatan sebagai berikut: [NAMA ALAT DAN MODEL] untuk brainstorming ide, penyusunan dokumen perancangan dan rencana kerja, [debugging], dan [refactoring]. [Sebutkan bila ada pemakaian lain, sesuai log.] Seluruh keluaran alat tersebut kami tinjau, sunting, dan pahami. Logika inti, arsitektur sistem, dan rancangan antarmuka utama [ditulis dan] diputuskan oleh anggota tim. Aplikasi kami juga memanggil model Gemini dari Google saat berjalan, sebagai bagian dari fitur agen. Catatan pemakaian yang lebih rinci tersedia di repositori pada `docs/lomba/catatan-pemakaian-ai.md`.

### Untuk proposal (bagian G atau catatan kaki di bagian D)

> Deklarasi pemakaian AI. Dokumen perancangan dan rencana kerja disusun dengan bantuan [NAMA ALAT], lalu ditinjau dan disunting tim. [Kalimat tentang kode, sesuai log.] Model Gemini dipakai di dalam produk sebagai penggerak agen.

### Untuk README (bagian license and acknowledgments)

> **Pemakaian AI.** Proyek ini memakai [NAMA ALAT] untuk brainstorming, dokumentasi, [debugging, dan refactoring]. Rinciannya ada di `docs/lomba/catatan-pemakaian-ai.md`. Saat berjalan, aplikasi memanggil Gemini API untuk agen kasus, penerjemah mandat, dan pemeriksaan foto.

### Untuk pitch deck (satu slide, wajib bila lolos final)

Guidebook mewajibkan pitch deck memuat daftar library beserta lisensinya dan deklarasi AI.

| Di slide | Isi |
|---|---|
| Alat bantu pengerjaan | [NAMA ALAT]: brainstorming, dokumentasi, [debugging, refactoring] |
| AI di dalam produk | Gemini API: agen kasus, penerjemah mandat, pemeriksaan foto |
| Yang ditulis tim | Loop agen, gerbang, mandat, detektor, simulator, antarmuka |
| Library | Tabel dari `docs/lomba/daftar-library.md` |

## 7. Sebelum mengumpulkan

- [ ] Log bagian 4 lengkap sampai hari pengumpulan, dan tiap anggota sudah membacanya.
- [ ] Tidak ada penanda `[ISI]` yang tersisa di berkas ini.
- [ ] Isi deklarasi di surat, proposal, README, dan pitch deck tidak saling bertentangan.
- [ ] Jawaban panitia, bila ada, tersimpan sebagai tangkapan layar.
- [ ] Tiap anggota bisa menjelaskan bagian kode yang tercatat atas namanya di bagian 5.
